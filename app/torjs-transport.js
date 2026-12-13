// Every backend request of the page, and of its workers, in one place. Stage: private testnet,
// for the invite-only clearnet edition (docs/records/RECORD-torjs-vs-nym-2026-12-13.md).
//
//   backendFetch(path, init, { journey }) -> Response
//
// Which way, first match wins:
//   1. the page is on the onion itself (its host ends in .onion): the browser's fetch(path, init),
//      exactly as before; the onion edition is unchanged;
//   2. `window.P00rNative` exists (the Android test app's WebView interface): the phone's own Tor
//      (Arti) reaches the onion with no gateway (the native mode, below);
//   3. config.json has a `torjs` block: tor-js in the tab (the clearnet edition, below);
//   4. otherwise the browser's fetch(path, init), as before.
//
// The native mode's contract: the page calls P00rNative.request(id, method, path, headersJson,
// bodyBase64, isolationKey) with a backend path ("/zc/v1/info"; the app puts the onion in front),
// and the app answers with window.__p00rNativeReply(id, status, headersJson, bodyBase64, error).
// P00rNative.ready() returns "1" once its Tor has bootstrapped; until then the page waits and
// sends nothing, as with tor-js. The page then comes from the app's own assets (an
// appassets.androidplatform.net or file: origin), so paths are taken relative to /app/, not to
// the page's origin.
//
// With config.json's `torjs: { onion, gateways }` on any other host (the clearnet edition), the
// tab runs its own Tor client (tor-js 0.4.4, arti in WASM, served from our own files) and every
// backend path goes to `onion + path` over it. The tab reaches Tor through a tor-js gateway over
// WebRTC; the gateway sees the visitor's IP address, not where the traffic goes nor what it says.
// Tor is not post-quantum; the intent channel keeps its own hybrid seal (transport.js) inside it.
//
// - Never a direct request: before Tor is ready a request waits for it; after a failed start it
//   fails with the reason, until the visitor presses "try again" (torRetry). Only backend paths
//   are accepted (BACKEND below); anything else is refused, so nothing per-visitor leaves the tab
//   on the clearnet. The page's own files (config.json, the modules, the WASM) are not backend
//   requests: they are the same bytes for every visitor, from the static host.
// - Circuits are isolated per journey, not per request (a fresh circuit costs about 2 s more):
//   one random isolation key per tab, and a fresh one with each new or restored set of words
//   (newJourney). Two sets of words never share a key.
// - One Tor client per tab. A worker's backend requests travel to the page over a MessagePort
//   (torWorker on the page, takeRelay in the worker) and go out on the page's client, with the
//   journey key the worker was given.
// - Tor's state lives in the tab's memory only (MemoryStorage): no guard or consensus is kept
//   between visits, so nothing stored identifies the visitor next time. Every visit starts cold.
// - Errors never carry the gateway's address or the isolation key: they reach the tab report.

const PREFIXES = ['/zc/', '/intent/', '/poolrelay/', '/swapdesk/', '/swap/', '/faucet/', '/receivers/'];
const EXACT = ['/rpc', '/p00l/snapshot.json'];
const STARTUP_MS = 180000;
const NATIVE_POLL_MS = 250;
const NATIVE_STARTUP_MS = 300000;
const APP_BASE = 'http://p00rtal.invalid/app/'; // where the page sits on the onion: /app/
const ONION_RX = /^http:\/\/[a-z2-7]{56}\.onion$/;

/** Is this same-origin path one of the backend's (Caddy's routes on box C)? */
export function backendPath(pathname) {
  return EXACT.includes(pathname) || /^\/rpc\/\d+$/.test(pathname) || PREFIXES.some((p) => pathname.startsWith(p));
}

const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const freshKey = () => 'j-' + hex(crypto.getRandomValues(new Uint8Array(16)));

const T = {
  mode: 'direct', // 'direct' (the onion edition), 'tor' (tor-js in the tab), 'native' (the app's Tor) or 'relay' (a worker)
  native: null,
  nativeWait: new Map(),
  onion: null,
  gateways: [],
  load: null,
  lib: null,
  client: null,
  starting: null,
  journey: freshKey(),
  st: { state: 'off' },
  listeners: new Set(),
  relay: null,
  pending: new Map(),
  seq: 0,
};

const onOnion = (loc) => !!(loc && /\.onion$/i.test(loc.hostname || ''));

/** The Android test app's interface, when the page runs inside it (and not on the onion). */
export function nativeWanted(loc = globalThis.location, g = globalThis) {
  return !onOnion(loc) && !!(g && g.P00rNative && typeof g.P00rNative.request === 'function');
}

/** Should this page use tor-js in the tab? config.json has a well-formed torjs block and the page
 *  is neither on the onion nor in the app. */
export function torWanted(cfg, loc = globalThis.location) {
  const t = cfg && cfg.torjs;
  if (!t || !ONION_RX.test(String(t.onion || '')) || !Array.isArray(t.gateways) || !t.gateways.length) return false;
  return !onOnion(loc);
}

/** A fresh isolation key: call it when a set of words is made or restored. */
export function newJourney() {
  T.journey = freshKey();
}

/** The error with the gateway addresses taken out (they would reach the tab report). */
function clean(e) {
  let msg = String((e && e.message) || e);
  for (const g of T.gateways) if (g) msg = msg.split(String(g)).join('<gateway>');
  msg = msg.replace(/\b\d{1,3}(\.\d{1,3}){3}(:\d+)?(:u[A-Za-z0-9_-]+)?/g, '<address>').replace(/\bu[A-Za-z0-9_-]{40,}/g, '<certhash>');
  const x = new Error(msg);
  if (e && e.name) x.name = e.name;
  return x;
}

function setState(s) {
  T.st = { ...s, t0: T.st.t0 };
  if (s.t0) T.st.t0 = s.t0;
  for (const cb of T.listeners) {
    try {
      cb(T.st);
    } catch {}
  }
}

/** Calls `cb(state)` now and on every change: {state: 'off' | 'starting' | 'ready' | 'failed',
 *  t0, step, ms, error}. Returns the unsubscribe function. */
export function onTorStatus(cb) {
  T.listeners.add(cb);
  cb(T.st);
  return () => T.listeners.delete(cb);
}

// The start-up's stages, from tor-js's own log lines (only the stage is kept, never the line).
const STEPS = [
  [/bootstrap|snapshot/i, 'loading the Tor directory'],
  [/consensus|microdesc|netdir|directory/i, 'reading the Tor directory'],
  [/guard|channel|connect/i, 'reaching a guard relay'],
  [/circuit/i, 'building circuits'],
  [/ready/i, 'almost ready'],
];

/** The page's tor-js, loaded from our own files with its WASM checked against the pin
 *  (torjs/pins.js, written by build.py --clearnet) before init. */
async function defaultLoad() {
  const { TORJS_PINS } = await import('./torjs/pins.js');
  const lib = await import('./torjs/index.js');
  const path = 'torjs/tor_js_bg.wasm';
  const bytes = await (await fetch(path)).arrayBuffer();
  const got = hex(await crypto.subtle.digest('SHA-256', bytes));
  if (got !== TORJS_PINS[path]) throw new Error(`${path}: SHA-256 ${got} is not the pinned ${TORJS_PINS[path] || '(none)'}; not loaded`);
  lib.setWasmUrl(new Uint8Array(bytes)); // the checked bytes themselves, not a URL fetched again
  return lib;
}

/** Picks the way out (see the top) and starts Tor at once, while the visitor reads. Returns
 *  'direct', 'native' or 'tor'. `load`, `loc` and `g` are for the tests. */
export function torConfigure(cfg, { load = defaultLoad, loc = globalThis.location, g = globalThis } = {}) {
  if (onOnion(loc)) {
    T.mode = 'direct';
    return T.mode;
  }
  if (nativeWanted(loc, g)) {
    T.mode = 'native';
    T.native = g.P00rNative;
    g.__p00rNativeReply = nativeReply;
    torStart().catch(() => {});
    return T.mode;
  }
  if (!torWanted(cfg, loc)) {
    T.mode = 'direct';
    return T.mode;
  }
  T.mode = 'tor';
  T.onion = cfg.torjs.onion;
  T.gateways = cfg.torjs.gateways.map(String);
  T.load = load;
  torStart().catch(() => {});
  return T.mode;
}

/** The app's Tor: polls P00rNative.ready() until "1". */
async function nativeStart(t0) {
  setState({ state: 'starting', via: 'app', step: 'waiting for the app\'s Tor' });
  for (;;) {
    let ok = false;
    try {
      ok = String(T.native.ready()) === '1';
    } catch {}
    if (ok) return;
    if (Date.now() - t0 > NATIVE_STARTUP_MS) throw new Error(`the app's Tor did not connect in ${NATIVE_STARTUP_MS / 1000} s`);
    await new Promise((r) => setTimeout(r, NATIVE_POLL_MS));
  }
}

/** Starts the tab's Tor client (once; again after a failure). */
export function torStart() {
  if (T.mode !== 'tor' && T.mode !== 'native') return Promise.resolve();
  if (T.starting) return T.starting;
  const t0 = Date.now();
  const via = T.mode === 'native' ? 'app' : 'tab';
  setState({ state: 'starting', via, t0, step: via === 'app' ? 'waiting for the app\'s Tor' : 'loading tor-js' });
  let client = null;
  let timer = null;
  T.starting = (async () => {
    if (T.mode === 'native') {
      await nativeStart(t0);
      T.client = { fetch: nativeFetch };
      setState({ state: 'ready', via, ms: Date.now() - t0 });
      return;
    }
    if (!T.lib) T.lib = await T.load();
    const lib = T.lib;
    const log = lib.Log
      ? new lib.Log({
          rawLog: (level, ...args) => {
            const s = args.map(String).join(' ');
            const hit = STEPS.find(([rx]) => rx.test(s));
            if (hit && T.st.state === 'starting' && T.st.step !== hit[1]) setState({ state: 'starting', via, step: hit[1] });
          },
        })
      : undefined;
    setState({ state: 'starting', via, step: 'reaching the gateway' });
    client = new lib.TorClient({ gateway: T.gateways, storage: new lib.storage.MemoryStorage(), log, logLevel: 'info' });
    await Promise.race([
      client.ready(),
      new Promise((_, j) => {
        timer = setTimeout(() => j(new Error(`no Tor connection in ${STARTUP_MS / 1000} s`)), STARTUP_MS);
      }),
    ]);
    clearTimeout(timer);
    T.client = client;
    setState({ state: 'ready', via, ms: Date.now() - t0 });
  })().catch((e) => {
    clearTimeout(timer);
    if (client) {
      try {
        client.close();
      } catch {}
    }
    T.starting = null;
    const c = clean(e);
    setState({ state: 'failed', via, error: c.message });
    throw c;
  });
  return T.starting;
}

/** The status's "try again" button. */
export function torRetry() {
  return T.st.state === 'failed' ? torStart() : T.starting || Promise.resolve();
}

/** The path as this site's backend path ('/rpc', '../faucet/v1/x' from /app/ → '/faucet/v1/x'),
 *  or an error: on Tor, nothing else may leave the tab. */
function backendOf(path) {
  const here = globalThis.location;
  // In the app (an asset or file: origin) and in a relaying worker under it, paths are the
  // onion's: relative to /app/, never another origin.
  const asApp = T.mode === 'native' || !here || !/^https?:$/.test(here.protocol);
  if (asApp && /^[a-z][a-z0-9+.-]*:|^\/\//i.test(String(path))) throw new Error('not this site\'s backend: an absolute URL; not sent');
  const u = new URL(String(path), asApp ? APP_BASE : here.href);
  if (!asApp && u.origin !== here.origin) throw new Error(`not this site's backend: ${u.origin}; not sent`);
  if (!backendPath(u.pathname)) throw new Error(`not a backend path: ${u.pathname}; not sent`);
  return u.pathname + u.search;
}

async function bodyOf(b) {
  if (b === undefined || b === null || typeof b === 'string' || b instanceof Uint8Array || b instanceof ArrayBuffer) return b ?? undefined;
  if (ArrayBuffer.isView(b)) return new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  if (typeof Blob !== 'undefined' && b instanceof Blob) return new Uint8Array(await b.arrayBuffer());
  if (typeof URLSearchParams !== 'undefined' && b instanceof URLSearchParams) return b.toString();
  throw new Error('a request body of this kind is not sent over Tor');
}

function headersOf(h) {
  const o = {};
  if (h) new Headers(h).forEach((v, k) => (o[k] = v));
  return o;
}

const abortErr = () => Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });

/** Waits for the tab's Tor client; never sends meanwhile. */
async function ready(signal) {
  if (signal && signal.aborted) throw abortErr();
  if (T.client && T.st.state === 'ready') return T.client;
  if (T.st.state === 'failed' || !T.starting) throw new Error(`not connected over Tor (${T.st.error || 'not started'}); nothing was sent`);
  const wait = T.starting.then(() => T.client);
  if (!signal) return wait;
  return Promise.race([wait, new Promise((_, j) => signal.addEventListener('abort', () => j(abortErr()), { once: true }))]);
}

async function torFetch(p, init, key) {
  const client = await ready(init && init.signal);
  const i = init || {};
  try {
    return await client.fetch((T.mode === 'native' ? '' : T.onion) + p, {
      method: i.method || 'GET',
      headers: headersOf(i.headers),
      body: await bodyOf(i.body),
      signal: i.signal,
      anonOptions: { isolationKey: key },
    });
  } catch (e) {
    throw clean(e);
  }
}

/** Every backend request. On the onion edition: fetch(path, init), unchanged. */
export async function backendFetch(path, init, { journey } = {}) {
  if (T.mode === 'direct') return init === undefined ? fetch(path) : fetch(path, init);
  const p = backendOf(path);
  if (T.mode === 'relay') return relayFetch(p, init);
  return torFetch(p, init, journey || T.journey);
}

// ---- the native mode (the Android test app)

const b64of = (u8) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
};
const bytesOf = (b64) => Uint8Array.from(atob(b64 || ''), (c) => c.charCodeAt(0));

/** P00rNative.request for one request; the answer comes back through nativeReply. */
function nativeFetch(path, init) {
  const id = 'n' + ++T.seq;
  const body = init.body === undefined ? null : typeof init.body === 'string' ? new TextEncoder().encode(init.body) : new Uint8Array(init.body);
  return new Promise((resolve, reject) => {
    T.nativeWait.set(id, { resolve, reject });
    if (init.signal) {
      init.signal.addEventListener('abort', () => {
        if (T.nativeWait.delete(id)) reject(abortErr());
      }, { once: true });
    }
    try {
      T.native.request(id, init.method, path, JSON.stringify(init.headers || {}), body ? b64of(body) : '', init.anonOptions.isolationKey);
    } catch (e) {
      T.nativeWait.delete(id);
      reject(e);
    }
  });
}

/** window.__p00rNativeReply: the app's answer to one request. */
function nativeReply(id, status, headersJson, bodyBase64, error) {
  const q = T.nativeWait.get(String(id));
  if (!q) return;
  T.nativeWait.delete(String(id));
  if (error) return q.reject(new Error(String(error)));
  let headers = {};
  try {
    headers = JSON.parse(headersJson || '{}');
  } catch {}
  const s = Number(status);
  q.resolve(new Response([101, 204, 205, 304].includes(s) ? null : bytesOf(bodyBase64), { status: s, headers }));
}

// ---- workers: one Tor client per tab, the worker's requests relayed to the page

/** On the page, right after `new Worker(...)`: gives the worker a port to the page's Tor client
 *  (tor-js or the app's), on this journey (or `journey`). Does nothing in the direct mode. */
export function torWorker(w, { journey } = {}) {
  if (T.mode !== 'tor' && T.mode !== 'native') return w;
  const key = journey || T.journey;
  const ch = new MessageChannel();
  const aborts = new Map();
  ch.port1.onmessage = async (e) => {
    const d = e.data || {};
    if (d.cancel) {
      const a = aborts.get(d.cancel);
      if (a) a.abort();
      return;
    }
    const ac = new AbortController();
    aborts.set(d.id, ac);
    try {
      const r = await torFetch(d.path, { ...(d.init || {}), signal: ac.signal }, key);
      const body = await r.arrayBuffer();
      ch.port1.postMessage({ id: d.id, status: r.status, statusText: r.statusText, headers: [...r.headers], body }, [body]);
    } catch (err) {
      ch.port1.postMessage({ id: d.id, error: String((err && err.message) || err), name: (err && err.name) || 'Error' });
    } finally {
      aborts.delete(d.id);
    }
  };
  w.postMessage({ torjs: 'relay', port: ch.port2 }, [ch.port2]);
  return w;
}

/** In a worker, first in its onmessage: takes the page's port (and returns true) or ignores the
 *  message (false). After it, the worker's backend requests go to the page's Tor client only. */
export function takeRelay(e) {
  const d = e && e.data;
  if (!d || d.torjs !== 'relay' || !d.port) return false;
  T.mode = 'relay';
  T.relay = d.port;
  T.relay.onmessage = (m) => {
    const r = m.data || {};
    const q = T.pending.get(r.id);
    if (!q) return;
    T.pending.delete(r.id);
    if (r.error) return q.reject(Object.assign(new Error(r.error), { name: r.name || 'Error' }));
    const nullBody = [101, 204, 205, 304].includes(r.status);
    q.resolve(new Response(nullBody ? null : r.body, { status: r.status, statusText: r.statusText, headers: r.headers }));
  };
  return true;
}

async function relayFetch(p, init) {
  const i = init || {};
  if (i.signal && i.signal.aborted) throw abortErr();
  const plain = { method: i.method || 'GET', headers: headersOf(i.headers), body: await bodyOf(i.body) };
  const id = ++T.seq;
  return new Promise((resolve, reject) => {
    T.pending.set(id, { resolve, reject });
    if (i.signal) {
      i.signal.addEventListener('abort', () => {
        if (!T.pending.delete(id)) return;
        T.relay.postMessage({ cancel: id });
        reject(abortErr());
      }, { once: true });
    }
    T.relay.postMessage({ id, path: p, init: plain });
  });
}

// The hidden admin menu: invite codes made from the founder's own device. Stage: private testnet.
//
// Opened by tapping the stage badge 7 times within 3 s, or with #admin in the address. That is
// obscurity only: what lets a request through is the admin key, pinned in the faucet's config
// (crates/p00r-faucet/src/server/admin.rs). The key is made here, in WASM memory
// (crates/p00r-sdk-wasm, AdminKey: ML-DSA-65 alongside Ed25519), and never sent anywhere.
//
// - The page stores nothing (build.py --check refuses storage), so the admin key leaves the tab
//   only sealed under a passphrase (Argon2id, 64 MiB, then ChaCha20-Poly1305): the founder keeps
//   that text outside the device's screenshots and pastes it back, with the passphrase, to unlock.
// - The public key (and its fingerprint) is what the faucet pins.
// - "make N codes" signs {v, n, slots, ts, nonce, pub} and posts it through backendFetch (onion
//   direct, tor-js or the Android app's Tor), on a circuit of its own.
// - The codes are shown once, in this panel only: never in the tab report, never logged, never
//   stored. Closing the menu drops them and the key.
//
// No I/O but `post`; Node tests drive it with a stand-in DOM (web/app/test-admin.mjs).

export const TAPS = 7;
export const TAP_WINDOW_MS = 3000;
export const MAX_N = 20;
export const DEFAULT_N = 5;
export const ROLE = 'light';
export const MIN_PASSPHRASE = 12;
export const ISSUE_PATH = '/v1/admin/issue';

/** The faucet's refusals, in words. */
export const ADMIN_SAYS = {
  unknown_admin_key: 'the faucet does not have this admin key pinned: give its public key to the main session first',
  bad_signature: 'the faucet did not accept the signature',
  stale_ts: 'this device\'s clock is more than two minutes off; set it and try again',
  replayed_request: 'the faucet saw this request already; try again',
  admin_daily_cap: 'this key has made all the codes it may make today (UTC)',
  bad_n: 'the faucet takes 1 to 20 codes a request (or fewer, as its config says)',
  role_not_allowed: 'the faucet does not issue codes for this role from an admin key',
  not_found: 'this faucet has no admin key pinned, or is older than this page',
  run_ended: 'the demo\'s run has ended: the faucet makes no new codes',
  busy: 'the faucet is busy; try again in a minute',
  store_unavailable: 'the faucet could not write its invite list; no code was made, try again',
};

/** Calls `open` when `target` is tapped `TAPS` times within `TAP_WINDOW_MS`. */
export function badgeTaps(target, open, now = () => Date.now()) {
  let taps = [];
  target.addEventListener('click', () => {
    const t = now();
    taps = taps.filter((x) => t - x <= TAP_WINDOW_MS);
    taps.push(t);
    if (taps.length >= TAPS) {
      taps = [];
      open();
    }
  });
}

/** The menu's logic, no page: `sdk` (AdminKey), `post(path, body) -> {status, json}`, `now()`
 *  in unix seconds. The key lives here and nowhere else. */
export function adminCore({ sdk, post, now = () => Math.floor(Date.now() / 1000) }) {
  let key = null;
  const st = { sealed: '', publicKey: '', fingerprint: '' };
  const hold = (k) => {
    if (key) key.free();
    key = k;
    st.publicKey = k.publicKey();
    st.fingerprint = k.fingerprint();
  };
  const passOk = (p) => {
    if (typeof p !== 'string' || p.length < MIN_PASSPHRASE) throw new Error(`the passphrase must be at least ${MIN_PASSPHRASE} characters`);
  };
  return {
    state: st,
    unlocked: () => !!key,
    /** A new key, sealed under `pass` (typed twice). Returns the sealed text to keep. */
    make(pass, again) {
      passOk(pass);
      if (pass !== again) throw new Error('the two passphrases differ');
      const k = sdk.AdminKey.generate();
      st.sealed = k.seal(pass);
      hold(k);
      return st.sealed;
    },
    /** Unlocks a sealed key (pasted) with its passphrase. */
    unlock(sealed, pass) {
      passOk(pass);
      const text = String(sealed || '').trim();
      if (!text.startsWith('p00r-admin-sk-v1:')) throw new Error('paste the sealed admin key: it starts with p00r-admin-sk-v1:');
      hold(sdk.AdminKey.open(text, pass));
      st.sealed = text;
    },
    /** `n` codes from the faucet (the reply's codes, returned to the caller only). */
    async issue(n) {
      if (!key) throw new Error('unlock the admin key first');
      const k = Number(n);
      if (!Number.isInteger(k) || k < 1 || k > MAX_N) throw new Error(`make 1 to ${MAX_N} codes at a time`);
      const body = key.issueBody(k, ROLE, now());
      let r;
      try {
        r = await post(ISSUE_PATH, body);
      } catch {
        throw new Error('the faucet is not reachable from this page');
      }
      const j = r.json;
      if (r.status !== 200 || !j || !Array.isArray(j.codes)) {
        const code = j && /^[a-z_]{1,40}$/.test(j.error || '') ? j.error : 'unknown';
        throw new Error(ADMIN_SAYS[code] || `the faucet refused (${code}, HTTP ${r.status})`);
      }
      const codes = j.codes.filter((c) => typeof c === 'string' && /^p00r-[0-9a-f]{32}$/.test(c));
      if (codes.length !== j.codes.length) throw new Error('the faucet answered something that is not a code');
      return codes;
    },
    /** Drops the key from memory. */
    lock() {
      if (key) key.free();
      key = null;
      st.sealed = st.publicKey = st.fingerprint = '';
    },
  };
}

/** The menu in `host` (an element of `doc`). `post` as for adminCore; `faucet`: whether this
 *  build has a faucet. Returns { open, close, core }. */
export function adminView({ doc, host, sdk, post, faucet = true, now }) {
  const core = adminCore({ sdk, post, now });
  const mk = (tag, text, attrs = {}) => {
    const e = doc.createElement(tag);
    if (text !== undefined && text !== null) e.textContent = text;
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  const button = (text, f, attrs = {}) => {
    const b = mk('button', text, { type: 'button', ...attrs });
    b.addEventListener('click', () => {
      Promise.resolve().then(f).catch((e) => say(e.message, 'err'));
    });
    return b;
  };
  const copyBtn = (value, label, text = 'copy') => mk('button', text, { type: 'button', class: 'cp', 'data-v': value, 'aria-label': label });
  let out;
  let codesBox;
  const say = (t, cls = 'out') => {
    if (!out) return;
    out.textContent = t;
    out.setAttribute('class', cls);
  };

  function field(label, { tag = 'input', ...attrs }) {
    return [mk('label', label, { for: attrs.id }), mk(tag, null, attrs)];
  }

  function render() {
    host.replaceChildren();
    host.append(mk('h2', 'admin: invite codes', { id: 'h-admin' }));
    host.append(mk('p', 'Codes for the private testnet, made by the faucet for an admin key it has pinned. The key is made and kept in this tab\'s memory; nothing here is stored or sent but the signed request.', { class: 'note' }));
    out = mk('p', '', { class: 'out', id: 'admin-out', 'aria-live': 'polite' });
    if (!faucet) {
      host.append(mk('p', 'This build has no faucet.', { class: 'why' }), button('close', close));
      return;
    }
    if (!core.unlocked()) {
      const [lp, p1] = field('passphrase (12 characters or more)', { id: 'admin-pass', type: 'password', autocomplete: 'new-password' });
      const [lq, p2] = field('the passphrase again', { id: 'admin-pass2', type: 'password', autocomplete: 'new-password' });
      const make = button('make an admin key', () => {
        say('making the key and sealing it (about a second)…', 'wait');
        const v1 = p1.value;
        const v2 = p2.value;
        p1.value = p2.value = '';
        core.make(v1, v2);
        render();
        say('Made. Copy the sealed key and keep it outside this device\'s screenshots: with the passphrase it unlocks the key next time. Give the public key to the main session to pin.');
      }, { id: 'admin-make' });
      const [ls, sealed] = field('sealed admin key (p00r-admin-sk-v1:…)', { id: 'admin-sealed', tag: 'textarea', rows: '3', spellcheck: 'false', autocomplete: 'off' });
      const [lu, pu] = field('its passphrase', { id: 'admin-unlock-pass', type: 'password', autocomplete: 'current-password' });
      const unlock = button('unlock with passphrase', () => {
        say('unlocking (about a second)…', 'wait');
        const v = pu.value;
        pu.value = '';
        core.unlock(sealed.value, v);
        sealed.value = '';
        render();
        say('Unlocked, in this tab\'s memory until the menu closes.');
      }, { id: 'admin-unlock' });
      host.append(mk('h3', 'make an admin key'), lp, p1, lq, p2, make, mk('h3', 'or import one'), ls, sealed, lu, pu, unlock, out, button('close', close, { id: 'admin-close' }));
      return;
    }
    const s = core.state;
    host.append(mk('h3', 'admin key, unlocked'));
    host.append(mk('p', `fingerprint ${s.fingerprint}`, { id: 'admin-fp', class: 'addr' }));
    host.append(mk('p', 'public key (give it to the main session to pin in the faucet\'s admin_keys):', { class: 'note' }));
    host.append(mk('textarea', null, { id: 'admin-pub', readonly: '', rows: '3', spellcheck: 'false' }));
    host.lastChild.value = s.publicKey;
    host.append(copyBtn(s.publicKey, 'copy the public key', 'copy public key'));
    if (s.sealed) {
      host.append(mk('p', 'sealed key (keep it outside this device\'s screenshots; with the passphrase it unlocks this key):', { class: 'note' }));
      host.append(mk('textarea', null, { id: 'admin-sealed-out', readonly: '', rows: '2', spellcheck: 'false' }));
      host.lastChild.value = s.sealed;
      host.append(copyBtn(s.sealed, 'copy the sealed key', 'copy sealed key'));
    }
    const [ln, num] = field('codes to make (1 to 20)', { id: 'admin-n', type: 'number', min: '1', max: String(MAX_N), step: '1', inputmode: 'numeric' });
    num.value = String(DEFAULT_N);
    const go = button('make codes', async () => {
      go.disabled = true;
      say('asking the faucet over Tor…', 'wait');
      try {
        const codes = await core.issue(Number(num.value));
        showCodes(codes);
        say(`${codes.length} codes made.`);
      } finally {
        go.disabled = false;
      }
    }, { id: 'admin-go' });
    codesBox = mk('div', null, { id: 'admin-codes' });
    host.append(ln, num, go, out, codesBox);
    host.append(mk('p', 'Codes are shown once; store them outside this device\'s screenshots. They are not in the tab report and the page keeps none of them.', { class: 'note' }));
    host.append(button('lock and close', close, { id: 'admin-close' }));
  }

  function showCodes(codes) {
    codesBox.replaceChildren();
    const ul = mk('ul', null, { class: 'admin-codes' });
    for (const c of codes) {
      const li = mk('li');
      li.append(mk('code', c), copyBtn(c, 'copy this code'));
      ul.append(li);
    }
    codesBox.append(ul, copyBtn(codes.join('\n'), 'copy all codes', 'copy all'), button('clear the codes', () => codesBox.replaceChildren(), { id: 'admin-clear' }));
  }

  function open() {
    render();
    host.hidden = false;
    const h = host.querySelector && host.querySelector('#h-admin');
    if (h && h.focus) {
      h.setAttribute('tabindex', '-1');
      h.focus();
    }
  }

  function close() {
    core.lock();
    host.replaceChildren();
    host.hidden = true;
    out = codesBox = null;
  }

  return { open, close, core };
}

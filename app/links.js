// Transaction ids and addresses the page shows, as links to a public block explorer with a copy
// button (the founder's request of 2026-12-12). Stage: private testnet.
//
// A value is shortened on the page (0x1234ab…cdef12). An EVM transaction id or address on a chain
// with a known explorer becomes a link that opens it in a new tab (target _blank, rel noopener
// noreferrer, and the page's no-referrer policy): a navigation the visitor starts by a click. The
// page itself never requests the explorer: nothing loaded ahead, no image, no fetch; build.py --check allows
// the explorer's URLs in this file only. A Zcash txid (our own test chain) and a value on a chain
// with no known explorer (a local anvil, the hub) get no link, only the copy button. The full value
// lives in the link's href and the button's data-v, never in the text, so a line read back by
// textContent (the tab's report) holds only the shortened value, which redact() masks.
//
// Lines are plain strings with markers in them (tx(), addr(), ztx() below), so the code that writes
// a step's lines stays as it is; fill() turns a box's text into text and link nodes, and plain()
// turns the markers back into the shortened value where only text can go.

/** The explorers this page knows, by chain id: Base Sepolia, and Arbitrum Sepolia (the multichain
 *  card's other spoke). Navigations only; config.json's `explorer` overrides the page's own chain. */
export const EXPLORERS = Object.freeze({
  84532: 'https://base-sepolia.blockscout.com',
  421614: 'https://arbitrum-sepolia.blockscout.com',
});

export const NOTE = 'Links open the Base Sepolia explorer (Blockscout) in a new tab; this page loads nothing from it.';

const BASES = new Map(); // chain id -> base URL, set from config.json (setExplorers)
let home = null; // the page's own chain id: a marker without a chain is on it

const OK_BASE = /^https:\/\/[a-z0-9.-]+(?::\d{1,5})?$/i;
const TX = /^0x[0-9a-f]{64}$/i;
const ADDR = /^0x[0-9a-f]{40}$/i;

/** The explorers from config.json: `cfg.explorer` (a base URL, https only) for `cfg.chainId`, else
 *  EXPLORERS' entry for it; `extra` [{chainId, explorer?}] for other chains the page shows (the
 *  multichain spokes). A chain with neither has no links. */
export function setExplorers(cfg, extra = []) {
  BASES.clear();
  home = cfg && cfg.chainId !== undefined ? Number(cfg.chainId) : null;
  for (const c of [cfg || {}, ...extra]) {
    if (c.chainId === undefined) continue;
    const id = Number(c.chainId);
    const base = typeof c.explorer === 'string' ? c.explorer.replace(/\/+$/, '') : EXPLORERS[id];
    if (base && OK_BASE.test(base) && !BASES.has(id)) BASES.set(id, base);
  }
}

/** The explorer's base URL for a chain (the page's own when `chain` is omitted), or null. */
export const explorerOf = (chain = home) => BASES.get(Number(chain)) || null;

/** 0x1234ab…cdef12: the first 6 and last 6 hex digits; a Zcash txid 1234abcd…cdef12. */
export function shortHex(v) {
  const s = String(v);
  if (s.length <= 16) return s;
  return `${s.slice(0, 8)}…${s.slice(-6)}`;
}

/** The explorer URL of a transaction ('tx') or an address ('address') on `chain`, or null: no
 *  explorer for the chain, or not a well-formed EVM value (a Zcash txid is never linked). */
export function explorerUrl(kind, value, chain = home) {
  const base = explorerOf(chain);
  if (!base) return null;
  if (kind === 'tx' && TX.test(value)) return `${base}/tx/${value}`;
  if (kind === 'address' && ADDR.test(value)) return `${base}/address/${value}`;
  return null;
}

// ---- markers in a line's text: U+E000, the kind and the chain, U+E002, the value, U+E001 (private use)
const OPEN = '\uE000';
const SEP = '\uE002';
const CLOSE = '\uE001';
const MARK = /\uE000([tazl])(\d*)\uE002([^\uE001]*)\uE001/g;
const mark = (k, v, chain) => (v ? `${OPEN}${k}${chain === undefined || chain === null ? '' : Number(chain)}${SEP}${v}${CLOSE}` : String(v));

/** An EVM transaction id in a line (on the page's chain unless `chain` is given). */
export const tx = (h, chain) => mark('t', h, chain);
/** An EVM address in a line. */
export const addr = (a, chain) => mark('a', a, chain);
/** A Zcash txid in a line: shortened, copyable, never linked. */
export const ztx = (h) => mark('z', h);

/** Many EVM transaction ids in a line, shown as "N transactions" with the links in a <details>. */
export const txs = (hs, chain) => mark('l', hs.join(','), chain);

/** A line's parts: strings, and {kind: 'tx'|'address'|'zcash'|'txs', chain, value}. */
export function parts(text) {
  const out = [];
  let at = 0;
  const s = String(text);
  for (const m of s.matchAll(MARK)) {
    if (m.index > at) out.push(s.slice(at, m.index));
    out.push({ kind: { t: 'tx', a: 'address', z: 'zcash', l: 'txs' }[m[1]], chain: m[2] ? Number(m[2]) : home, value: m[3] });
    at = m.index + m[0].length;
  }
  if (at < s.length) out.push(s.slice(at));
  return out;
}

/** The line as text only: each marked value shortened (where no link can go). */
export const plain = (text) => parts(text).map((p) => (typeof p === 'string' ? p : p.kind === 'txs' ? count(p.value.split(',').length) : shortHex(p.value))).join('');
const count = (n) => `${n} transaction${n === 1 ? '' : 's'}`;

/** The text in a box as fill() was last given it (markers kept), else its textContent. */
const RAW = new WeakMap();
export const rawOf = (box) => (RAW.has(box) ? RAW.get(box) : box.textContent);

/** One value: its link (or a code element where there is none) and its copy button. */
export function valueNode(doc, p) {
  const span = doc.createElement('span');
  span.setAttribute('class', 'hx');
  const url = p.kind === 'zcash' ? null : explorerUrl(p.kind, p.value, p.chain);
  let v;
  if (url) {
    v = doc.createElement('a');
    v.setAttribute('href', url);
    v.setAttribute('target', '_blank');
    v.setAttribute('rel', 'noopener noreferrer');
    v.setAttribute('referrerpolicy', 'no-referrer');
  } else {
    v = doc.createElement('code');
  }
  v.textContent = shortHex(p.value);
  const b = doc.createElement('button');
  b.setAttribute('type', 'button');
  b.setAttribute('class', 'cp');
  b.setAttribute('data-v', p.value);
  b.setAttribute('aria-label', p.kind === 'address' ? 'copy the full address' : 'copy the full transaction id');
  b.textContent = 'copy';
  span.append(v, ' ', b);
  return span;
}

/** Puts `text` (lines with markers) into `box` as text and value nodes. */
export function fill(box, text) {
  const doc = box.ownerDocument;
  RAW.set(box, String(text));
  // A stand-in element with no DOM (the node tests' plain objects): the text, values shortened.
  if (!doc || !box.replaceChildren) {
    box.textContent = plain(text);
    return box;
  }
  const nodes = [];
  for (const p of parts(text)) nodes.push(typeof p === 'string' ? p : p.kind === 'txs' ? txList(doc, p.value.split(','), p.chain) : valueNode(doc, p));
  box.replaceChildren(...nodes);
  return box;
}

/** A <details> listing many transaction ids, its summary "N transactions". */
export function txList(doc, hashes, chain) {
  const d = doc.createElement('details');
  d.setAttribute('class', 'txs');
  const s = doc.createElement('summary');
  s.textContent = count(hashes.length);
  const ol = doc.createElement('ol');
  for (const h of hashes) {
    const li = doc.createElement('li');
    li.append(valueNode(doc, { kind: 'tx', chain: chain === undefined ? home : chain, value: h }));
    ol.append(li);
  }
  d.append(s, ol);
  return d;
}

/** The copy button's press (one listener on the document): the full value to the clipboard, the
 *  button says "copied" for 1.5 s; without a clipboard, a read-only field with the value selected
 *  takes the button's place for the visitor to copy. */
export async function onCopy(e, clip = globalThis.navigator && globalThis.navigator.clipboard) {
  const b = e.target && e.target.closest ? e.target.closest('button.cp[data-v]') : null;
  if (!b) return false;
  const v = b.getAttribute('data-v');
  try {
    if (!clip || !clip.writeText) throw new Error('no clipboard');
    await clip.writeText(v);
    b.textContent = 'copied';
    b.setAttribute('aria-live', 'polite');
    setTimeout(() => (b.textContent = 'copy'), 1500);
  } catch {
    const doc = b.ownerDocument;
    const f = doc.createElement('input');
    f.setAttribute('readonly', '');
    f.setAttribute('class', 'cpf');
    f.setAttribute('aria-label', b.getAttribute('aria-label'));
    f.value = v;
    b.replaceWith(f);
    if (f.select) {
      f.focus();
      f.select();
    }
  }
  return true;
}

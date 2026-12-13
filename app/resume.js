// The bridge back's resume, and two guards the page's buttons share. Stage: private testnet.
// Pure functions, no page and no network, so web/app/test-resume.mjs runs them in Node.
//
// A tab keeps nothing between loads (no storage: build.py --check refuses it). A bridge back
// that was reserved, or reserved and paid, in a tab that was then reloaded (or restored from the
// words in another) is found again from the chain only:
// - the escrow's fills for this key (FillReserved with this beneficiary), read with the orders;
// - the tab's wallet scan: each spent note names the transaction that spent it (`spentTx`, the
//   compact block's txid). Those spent from the reserve on, up to the fill's pay-by height, are
//   the candidates (payCandidates); the wallet then fetches each one and tries its outgoing
//   viewing key on it, held to the fill's memo (the escrow's fillBinding), receiver and amount
//   (crates/p00r-zweb lanep::recover_fill_payment). A match is the payment, ready to prove.

/** Blocks below the fill's reserve height a payment may still be found at: the reserve reads
 *  the Zcash tip from the light client, which can be a little ahead of the tab's own scan. */
export const PAY_LOOKBACK = 20;

/** The transactions that may hold the payment of fill `f` (getFill decoded: reserveTip, hPay):
 *  the distinct `spentTx` of the wallet's notes spent from `reserveTip - PAY_LOOKBACK` up to
 *  `hPay`, the latest first (a payment is made just after the reserve; newer is likelier). */
export function payCandidates(notes, f) {
  const lo = Number(f.reserveTip) - PAY_LOOKBACK;
  const hi = Number(f.hPay);
  const seen = new Map();
  for (const n of notes || []) {
    if (n.spent === null || n.spent === undefined || !n.spentTx) continue;
    if (n.spent < lo || n.spent > hi) continue;
    if (!seen.has(n.spentTx)) seen.set(n.spentTx, n.spent);
  }
  return [...seen].map(([tx, height]) => ({ tx, height })).sort((a, b) => b.height - a.height);
}

/** What the bridge back does with an entry fill of this key, after a reload:
 *  - null: nothing (not reserved any more: settled or released; the activity list says which);
 *  - 'claimed': a claim is posted already; the page follows it (front or settle), no signing;
 *  - 'prove': paid from this key's wallet (the payment was found): prove it (Lane P) and claim;
 *  - 'pay': not paid, and the pay window is open: offer "pay the LP from this tab";
 *  - 'lapsed': not paid, and the pay-by height is reached (or claims closed): nothing to do; the
 *    reservation lapses;
 *  - 'closed': paid, but claims on the fill closed before one was posted: nothing can claim it.
 *  `zTip`: our chain's height the wallet has scanned to. A payment needs its expiry (the pay-by
 *  height) above the next block (p00r-zweb pay_fill), hence `zTip + 1 < hPay`. `sold`: the
 *  payout's holder is not this key (an early front bought it: the house proves from the opening
 *  it holds), counted as 'claimed'. `closed`: the escrow's claimsClosed(fillId). */
export function resumeDecision(f, { paid, zTip, sold = false, closed = false }) {
  if (!f || f.status !== 'Reserved') return null;
  if ((f.claimStatus && f.claimStatus !== 'None') || sold) return 'claimed';
  if (paid) return closed ? 'closed' : 'prove';
  return !closed && Number(zTip) + 1 < Number(f.hPay) ? 'pay' : 'lapsed';
}

/** The tracker's words for a resumed bridge back at `decision`. */
export function resumeWords(decision, f) {
  switch (decision) {
    case 'prove': return '[x] reserved   [x] paid   [>] proven   [ ] received';
    case 'pay': return `[x] reserved   [>] paid: pay the LP by Zcash height ${f.hPay}   [ ] proven   [ ] received`;
    case 'lapsed': return `[x] reserved   [ ] not paid by Zcash height ${f.hPay}: the reservation lapses`;
    case 'closed': return '[x] reserved   [x] paid   [ ] claims closed before a claim: the fill is released';
    case 'claimed': return '[x] reserved   [x] paid   [x] proven   [>] received';
    default: return '';
  }
}

/** An entry fill's state in words, for the activity list, while it is reserved with no claim
 *  (else null: the caller's words). Past its pay-by height with no payment found it has lapsed:
 *  a payment can no longer be made (its expiry must be above the next block, as resumeDecision),
 *  and the escrow releases the reservation by `expireFill`, which anyone may call once claims on
 *  the fill close (the founder's 2026-12-08 list said "Reserved: pay by Zcash height 8880" at
 *  tip 9300). `zTip`: our chain's height (the wallet's scan or the light-server bridge's tip),
 *  null when unknown; `paid`: this tab found the fill's payment. */
export function entryFillState(f, { zTip = null, paid = false } = {}) {
  if (!f || f.status !== 'Reserved' || (f.claimStatus && f.claimStatus !== 'None')) return null;
  if (zTip !== null && zTip !== undefined && !paid && Number(zTip) + 1 >= Number(f.hPay)) {
    return `lapsed: not paid by Zcash height ${f.hPay}; the reservation is released when anyone calls expireFill, once claims on the fill close`;
  }
  return `Reserved: pay by Zcash height ${f.hPay}`;
}

/** Seconds the tab leaves the house executor (the fill's sponsor) to claim with the kit it was
 *  just handed, even when the sponsor's head start has already ended. The head start runs from
 *  the first final checkpoint above the fill's hProof (the escrow's fallbackOpensAt), not from
 *  the kit: a resumed fill (the founder's fill 189, 2026-12-08) or a slow proof hands the kit
 *  after it ended, and the tab fell back at once, 0 s after the kit, while the house claimed it
 *  on its next round; the fallback then reverted BadStatus(). The executor claims on its next
 *  round (INTERVAL 5 s, plus a Base block and the Tor round trips); 180 s is the margin. */
export const KIT_WAIT_S = 180;

/** The claim step's next move after the kit is handed, from the fill as read now (getFill
 *  decoded), `opens` (the escrow's fallbackOpensAt, chain seconds; 0 before a final checkpoint
 *  above hProof), `chainNow` (the chain's time) and `sinceKit` (seconds since the kit left):
 *  - 'claimed': a claim is posted (or the fill is no longer reserved): never a fallback;
 *  - 'wait': the head start is on, or the house has had the kit under KIT_WAIT_S;
 *  - 'fallback': the head start ended and the house held the kit KIT_WAIT_S with no claim. */
export function claimStep(f, { opens, chainNow, sinceKit }) {
  if (!f || f.status !== 'Reserved' || (f.claimStatus && f.claimStatus !== 'None')) return 'claimed';
  const o = BigInt(opens || 0);
  if (o === 0n || BigInt(chainNow) < o || Number(sinceKit) < KIT_WAIT_S) return 'wait';
  return 'fallback';
}

/** What the tab says when the house claimed for the visitor (no fallback): `windowS`, the
 *  escrow's challengeWindow in seconds. */
export function claimedWords(windowS) {
  return `the house claimed for you; it settles after the challenge window (~${Math.max(1, Math.ceil(Number(windowS) / 60))} min)`;
}

/** BadStatus(): the escrow's refusal of a claim on a fill that is no longer claimable (a claim
 *  posted, or not reserved), as an executor's "would revert" carries it. */
export const BAD_STATUS = '0x5c975bda';
export const isBadStatus = (e) => String((e && e.message) || e || '').includes(BAD_STATUS);

/** The bridge back's line when no open order has room for `amount` (zat), said at once (never a
 *  silent wait): `offers`, the open orders the tab could reserve from ({available, minFill}),
 *  `refillMin` the house keeper's refill period in minutes (config entryKeep.refillMin; null when
 *  no keeper runs), `fmt` the amount formatter. The largest amount on offer is the largest
 *  `available` whose order takes it (minFill at most that). */
export function noOrderLine(amount, offers, { refillMin = null, fmt = String } = {}) {
  let most = 0n;
  for (const o of offers || []) {
    const a = BigInt(o.available);
    if (a > most && BigInt(o.minFill) <= a) most = a;
  }
  const refill = refillMin ? `; the house refills its offer every ${refillMin} min` : '';
  const smaller = most === 0n ? '; nothing smaller is on offer either, so wait'
    : most < BigInt(amount) ? `; try a smaller amount up to ${fmt(most)}, or wait` : '; the orders on offer take larger fills only, so wait';
  return `no provider has ${fmt(amount)} test zZEC on offer right now${refill}${smaller}`;
}

/** One run at a time (as names.js and pools.js do): a second press while one is in flight gets
 *  the same promise back, and `onBusy` is told, so nothing is signed twice. */
export function oneAtATime() {
  let cur = null;
  return (run, onBusy = () => {}) => {
    if (cur) {
      onBusy();
      return cur;
    }
    cur = Promise.resolve().then(run).finally(() => {
      cur = null;
    });
    return cur;
  };
}

/** Backoff for an executor that could not reach the chain (a 503 chain_unavailable: a transient
 *  RPC failure on the house's side, often over Tor): the same signed item again after 2, 4, 8,
 *  16 and 30 s (60 s in all, as the CLI's escrow.rs SEND_RETRY_UNITS), then the stop. */
export const RETRY_DELAYS_S = [2, 4, 8, 16, 30];
export const RETRY_LINE = 'the house\'s connection to the chain dropped; trying again';

/** Whether an executor refusal is worth sending the same item again: chain_unavailable (or a
 *  503 with no reason), never a refusal about the item itself. */
export function retryable(e) {
  if (e && e.gaveUp) return false; // retried already (an inner withRetry): not again around it
  const msg = String((e && e.message) || e || '');
  return (e && e.status === 503) || /\bchain_unavailable\b/.test(msg);
}

/** Runs `fn` (one send of the same signed item); on a retryable failure waits RETRY_DELAYS_S[i]
 *  and runs it again, telling `onRetry(attempt, seconds, error)` first. Throws the last error
 *  with the retries said in it. */
export async function withRetry(fn, { delays = RETRY_DELAYS_S, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), onRetry = () => {} } = {}) {
  for (let i = 0; ; i++) {
    try {
      return await fn(i);
    } catch (e) {
      if (!retryable(e)) throw e;
      if (i >= delays.length) {
        const err = new Error(`${e.message}; tried ${delays.length + 1} times over ${delays.reduce((a, b) => a + b, 0)} s: the house cannot reach the chain just now, try again in a few minutes`);
        err.status = e.status;
        err.gaveUp = true;
        throw err;
      }
      onRetry(i + 1, delays[i], e);
      await sleep(delays[i] * 1000);
    }
  }
}

// ---- the faucet step (2026-12-12, the private testnet's launch day). The founder's Tor test: the
// proof of work ended at 1:06, then the p00l module loaded and made the gift's 6 notes for 287 s
// with the line still on "proof of work … 1:06"; a second press mid-run redeemed the spent code
// again, its unknown_code stopped the step and the code's shielded test ZEC was never asked for.

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** One faucet run at a time: a press while one runs returns at once (false) and changes nothing;
 *  `onChange(true|false)` is told when a run starts and ends (ended or stopped), so the page greys
 *  the button for exactly that long. `guard.busy` says whether one runs. */
export function onlyOne(onChange = () => {}) {
  let on = false;
  const guard = async (run) => {
    if (on) return false;
    on = true;
    onChange(true);
    try {
      await run();
      return true;
    } finally {
      on = false;
      onChange(false);
    }
  };
  Object.defineProperty(guard, 'busy', { get: () => on });
  return guard;
}

/** Calls `draw(seconds since the start)` now and every `ms` until the returned stop is called, so
 *  a line that waits on something slow never sits still. */
export function ticker(draw, ms = 1000, now = Date.now) {
  const t0 = now();
  const tick = () => draw((now() - t0) / 1000);
  tick();
  const h = setInterval(tick, ms);
  return () => clearInterval(h);
}

/** The line while the claim waits for the p00l gift's notes after the proof of work: `powS` its
 *  seconds, `at` the notes' progress ({phase: 'module'|'notes', k, n}), `s` seconds waited. */
export function p00lNotesLine(powS, at, s) {
  const head = `proof of work done in ${clock(powS)}; `;
  return at && at.phase === 'notes'
    ? `${head}making your p00l gift notes: ${Math.min(at.k + 1, at.n)} of ${at.n} · ${clock(s)}`
    : `${head}loading the p00l module (the first time in a tab, over Tor, it can take a few minutes) · ${clock(s)}`;
}

/** The line while this tab's p00l wallet looks for the gift's notes after the coins came; `zec`:
 *  the code's shielded test ZEC is asked for next. */
export function p00lWaitLine(evmLine, zec, s) {
  const next = zec ? '. Your shielded test ZEC comes next: keep this tab open' : '';
  return `${evmLine}\nyour p00l notes were deposited with your coins; your p00l wallet in this tab is reading the p00l for them${next} · ${clock(s)}`;
}

/** What a faucet stop does to the step's state. `redeemed`: the faucet took this run's code;
 *  `zecOwed`: the code's shielded test ZEC is still to ask for (F.zec), which needs no code.
 *  `clearCode`: only an unknown_code from a run that redeemed nothing, with nothing owed, clears
 *  the code (and its field); the owed claim (F.zec) and the line about the coins (F.evmLine) are
 *  never cleared by a stop. `hint`: the line's last words, when the next press asks for the ZEC. */
export function faucetStop(e, { redeemed, zecOwed, inZec = false }) {
  const clearCode = !!(e && e.code === 'unknown_code') && !redeemed && !zecOwed;
  const hint = zecOwed && !inZec ? '\npress "ask the faucet" again for your shielded test ZEC: the same code\'s claim, no code to enter' : '';
  return { clearCode, hint };
}

// ---- the history scan (2026-12-12): restored words have no birth block, so "what these words
// hold" read the escrow's logs from the deploy (~1.67M blocks, 334 ranges of 5,000 at ~1.3 s each
// over Tor, one batch at a time: about 7 min) before it showed any balance.

/** The logs of blocks [from, to] in ranges of `n`, `par` ranges in flight at once (a new one starts
 *  as soon as one ends); `got(logs, end)` in block order only, so a stop keeps what came before it.
 *  `get(lo, hi)` reads one range (its own retries); the first error stops the scan and is thrown. */
export async function scanRanges(from, to, n, par, get, got) {
  const ranges = [];
  for (let b = from; b <= to; b += n) ranges.push([b, Math.min(b + n - 1, to)]);
  const res = new Map();
  let next = 0;
  let emit = 0;
  let failed = null;
  const flush = () => {
    while (res.has(emit)) {
      got(res.get(emit), ranges[emit][1]);
      res.delete(emit++);
    }
  };
  const lane = async () => {
    while (next < ranges.length && !failed) {
      const i = next++;
      try {
        res.set(i, await get(ranges[i][0], ranges[i][1]));
      } catch (e) {
        failed ||= e;
        return;
      }
      flush(); // after a stop too: the prefix before the failed range is kept
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(par, ranges.length)) }, lane));
  if (failed) throw failed;
}

/** The history scan's line: {from, at, to} (blocks; `at` the last read), `s` seconds so far. */
export function historyLine(p, s) {
  const all = Math.max(1, p.to - p.from + 1);
  const done = Math.min(all, Math.max(0, p.at - p.from + 1));
  return `reading your history: block ${p.at.toLocaleString('en')} of ${p.to.toLocaleString('en')} (${Math.floor((done / all) * 100)}%) · ${clock(s)}`;
}

// ---- the p00l scan (2026-12-12): "open the p00ls" read the p00l's logs from its deploy block
// one range after another (~1.39M blocks, 278 ranges of 5,000 at ~1.3 s each over Tor: about
// 6 min) and showed no balance and no progress until the last range was in the wallet.

/** The p00l's logs of blocks [from, to], read as scanRanges reads them (`par` ranges in flight,
 *  results in block order), handed to `ingest(logs, end)` in block order and one call at a time:
 *  the ranges that land while a call runs go together in the next, so the wallet (which takes its
 *  logs in chain order, each once, and rebuilds its tree for each state) gets few calls. `ingest`
 *  resolves with the wallet's state, or null when it had nothing to take. `prog({from, at, to,
 *  state})` after each range lands (`at` its last block) and after each call (`state` the latest).
 *  Resolves with the latest state (null when no call returned one). A stopped read or a failed
 *  call is thrown after the calls for the ranges before it have ended. */
export async function scanIngest({ from, to, n, par, get, ingest, prog = () => {} }) {
  let buf = [];
  let end = from - 1;
  let at = from - 1;
  let state = null;
  let queued = false;
  let bad = null;
  let chain = Promise.resolve();
  const take = async () => {
    queued = false;
    const logs = buf;
    buf = [];
    try {
      const st = await ingest(logs, end);
      if (st) state = st;
    } catch (e) {
      bad ||= e;
      throw e;
    }
    prog({ from, at, to, state });
  };
  let stopped = null;
  try {
    await scanRanges(from, to, n, par, (lo, hi) => {
      if (bad) throw bad; // the wallet refused a call: no more reads
      return get(lo, hi);
    }, (logs, e) => {
      buf.push(...logs);
      end = at = e;
      prog({ from, at, to, state });
      if (!queued) {
        queued = true;
        chain = chain.then(take);
        chain.catch(() => {}); // awaited below; not an unhandled rejection meanwhile
      }
    });
  } catch (e) {
    stopped = e;
  }
  await chain; // a failed call is thrown first: it is the cause
  if (stopped) throw stopped;
  return state;
}

/** Whether a refused eth_getLogs asked for too much at once (an HTTP 413 "request too large", or
 *  the provider's words for a range or a result over its cap), so half the range may pass. */
export const tooLarge = (e) => !!e && (e.status === 413 || /too large|too many|too big|range|limit|exceed|more than/i.test(String(e.message || '')));

/** `get(lo, hi)` for blocks [from, to]; a range refused as too large (tooLarge) is read again in
 *  two halves, one after the other, down to one block; results in block order. The /rpc proxy's
 *  upstreams answered 413 and 429 under load on 2026-12-12: 429 stays with `get`'s own retries. */
export async function splitLarge(get, from, to) {
  try {
    return await get(from, to);
  } catch (e) {
    if (to <= from || !tooLarge(e)) throw e;
    const mid = from + Math.floor((to - from) / 2);
    return [...(await splitLarge(get, from, mid)), ...(await splitLarge(get, mid + 1, to))];
  }
}

/** The p00l scan's line: {from, at, to, notes} (blocks, `at` the last read; the notes found so
 *  far), `s` seconds so far. */
export function p00lScanLine(p, s) {
  if (p.snap) return p00lSnapLine(p.snap, s);
  const all = Math.max(1, p.to - p.from + 1);
  const done = Math.min(all, Math.max(0, p.at - p.from + 1));
  return `reading the p00l: block ${p.at.toLocaleString('en')} of ${p.to.toLocaleString('en')} (${Math.floor((done / all) * 100)}%), notes found ${p.notes || 0} · ${clock(s)}`;
}

/** The p00l scan's line while the site's snapshot of the p00l's logs (/p00l/snapshot.json) is
 *  fetched and read: {to, notes} (its last block, the p00l's notes in it), each null until known. */
export function p00lSnapLine(p, s) {
  const to = p.to == null ? '' : ` to block ${p.to.toLocaleString('en')}`;
  const notes = p.notes == null ? '' : ` (${p.notes.toLocaleString('en')} notes)`;
  return `reading the p00l: the site's snapshot${to}${notes} · ${clock(s)}`;
}

/** After a read that started from the site's snapshot: the root computed in the tab is the pool's. */
export const P00L_SNAP_OK = 'checked against the p00l\'s root on chain';
/** ... and when it is not: the snapshot is dropped and the p00l read from the chain alone. */
export const P00L_SNAP_BAD = 'the site\'s p00l snapshot did not match the chain; reading the p00l from the chain instead';

/** The p00l wallet's line before its scan: the module's fetch and its check against the pin. */
export const p00lLoadLine = (s) => `loading the p00l module and checking it against its pin · ${clock(s)}`;

// ---- bridge out and back, steps 6 and 7 (2026-12-12). The founder's live run: the faucet's
// 0.1 shielded test ZEC arrived after an exit of 0.001 was locked, and the exit's watcher, which
// waited for the wallet's total to rise by the locked amount, marked the exit "paid on the Zcash
// side: 0.10000000". The wallet's state names no receiver per note (crates/p00r-zweb web.rs
// state_json: height, value, change, spent), so a note is the exit's payment only when it is new
// since the lock, received (not change), and of a fill's exact amount: the LP pays each fill of
// the exit its amount to one of the exit's receivers (p00r-cli bridge.rs, pay_fill(amount)).

/** A note's key for telling the notes before a moment from those after: its height, value and
 *  whether it is change (the state lists notes in the order the scan found them; spends change
 *  only `spent`). */
const noteKey = (n) => `${n.height}|${n.value}|${n.change ? 1 : 0}`;

/** The received (not change) notes of `now` that were not in `before`, as a multiset. */
export function newNotes(before, now) {
  const had = new Map();
  for (const n of before || []) had.set(noteKey(n), (had.get(noteKey(n)) || 0) + 1);
  const out = [];
  for (const n of now || []) {
    const k = noteKey(n);
    if (had.get(k)) {
      had.set(k, had.get(k) - 1);
      continue;
    }
    if (!n.change) out.push(n);
  }
  return out;
}

/** The part of `values` (zat) that pays `expected` (the exit's fill amounts, zat), each expected
 *  amount matched by one value equal to it, each value used once: { got, paid } with `paid` once
 *  `got` reaches `locked`. Any other value (a faucet's claim, a payment from someone else) counts
 *  for nothing. */
export function matchPayment(values, expected, locked) {
  const pool = (values || []).map((v) => BigInt(v));
  let got = 0n;
  for (const e of expected || []) {
    const want = BigInt(e);
    const i = pool.indexOf(want);
    if (i < 0) continue;
    pool.splice(i, 1);
    got += want;
  }
  return { got, paid: got > 0n && got >= BigInt(locked) };
}

/** Whether exit `locked` (zat) is paid by the notes the scan holds now: the received notes new
 *  since `before` (the notes at the lock), matched to `fills` (the amounts of the exit's fills read
 *  on chain; none read yet: the house LP's one fill of the whole amount). */
export function exitPayment(before, now, fills, locked) {
  const expected = fills && fills.length ? fills : [locked];
  return matchPayment(newNotes(before, now).map((n) => n.value), expected, locked);
}

/** The same from one look at the mempool (`seen`: [{txid, value, change}]). */
export function exitSeen(seen, fills, locked) {
  const expected = fills && fills.length ? fills : [locked];
  return matchPayment((seen || []).filter((n) => !n.change).map((n) => n.value), expected, locked);
}

/** `a` rounded down to a multiple of `step`. */
const down = (a, step) => (a / step) * step;

/** Step 6's amounts, from the test zZEC balance `bal` and the open's largest fee `maxFee` (the fee
 *  is paid on top of the amount): `max`, the balance less the fee, at most `hi` (the house LP's
 *  largest fill), rounded down to `step`; `def`, the same at most `pref`. Both null below `lo` (the
 *  LP's smallest fill), with `why` saying so. */
export function exitAmounts({ bal, maxFee, lo, hi = null, pref = null, step = 10000n }) {
  let a = BigInt(bal) - BigInt(maxFee);
  if (hi !== null && a > BigInt(hi)) a = BigInt(hi);
  a = a > 0n ? down(a, step) : 0n;
  if (a < BigInt(lo)) return { max: null, def: null, why: 'low' };
  const def = pref !== null && a > BigInt(pref) ? BigInt(pref) : a;
  return { max: a, def, why: null };
}

/** Step 7's amounts, from the wallet's notes: the payment comes from one note (the wallet's
 *  pick: unspent, not pending, worth the amount and the network fee `fee`), so `max` is the
 *  largest such note less the fee, at most `hi` (the house's largest entry order), rounded down to
 *  `step`; `def` the same at most `pref`. `note`: that largest note. Both null below `lo`, with
 *  `why`: 'none' (no spendable note), 'low' (the largest is too small). */
export function backAmounts({ notes, fee, lo, hi = null, pref = null, step = 10000n }) {
  const free = (notes || []).filter((n) => n.spent === null && !n.pending);
  const note = free.reduce((m, n) => (BigInt(n.value) > m ? BigInt(n.value) : m), 0n);
  if (note === 0n) return { max: null, def: null, note, why: 'none' };
  let a = note - BigInt(fee);
  if (hi !== null && a > BigInt(hi)) a = BigInt(hi);
  a = a > 0n ? down(a, step) : 0n;
  if (a < BigInt(lo)) return { max: null, def: null, note, why: 'low' };
  const def = pref !== null && a > BigInt(pref) ? BigInt(pref) : a;
  return { max: a, def, note, why: null };
}

/** A stopped strip's line: "stopped: " and the reason's first sentence, 240 characters at most
 *  (the founder's run of 2026-12-12: "stopped: the reason is below", with nothing below). */
export function haltLine(why) {
  const w = String(why || '').replace(/^Stopped: /i, '').replace(/\s+/g, ' ').trim();
  if (!w) return 'stopped: the step\'s log below says why';
  const one = /^(.+?\.)\s/.exec(`${w} `);
  const t = one ? one[1] : w;
  return `stopped: ${t.length > 240 ? `${t.slice(0, 239)}…` : t}`;
}

/** The strips an action's button drives: a stop halts those only. A strip moved by a watcher of
 *  another step (the exit's wait for its LP or for the escrow to settle, which outlives the press
 *  that made it) is never halted by an unrelated stop (2026-12-12: a p00l deposit's refusal
 *  halted the exit's strip at "received", the reason printed in the p00ls view). */
const STRIPS_OF = { 'b-exit': ['trip-exit'], 'g-out': ['trip-exit'], 'b-entry': ['trip-entry'], 'g-back': ['trip-entry'], 'b-zcpay': ['trip-entry'] };
export function stripsOf(id) {
  if (STRIPS_OF[id]) return STRIPS_OF[id];
  return /^(b-p|g-p)/.test(id) ? ['pool-trip'] : [];
}

/** Step 7's labels while a bridge back of this tab is on its way, before any fill is known. */
export const ENTRY_PASSING = new Set(['finding an LP', 'waiting for an order from a provider', 'signing the reserve', 'reserving on Base']);

/** Step 7 from the newest entry fill of this key (`fill`: { fillId, said, status, sold }), when no
 *  bridge back runs in this tab (`running`) and the step's `label` is still a passing phase:
 *  { state, words, strip } (strip: the done strip's result, only while the strip still waits,
 *  `waiting`), else null. 2026-12-12: guided listed "entry fill 958: paid to you" while advanced
 *  step 7 still said "finding an LP". */
export function entryStepOf(fill, { label, running, waiting }) {
  if (!fill || running || !ENTRY_PASSING.has(label)) return null;
  const end = !!fill.sold || fill.status === 'Settled';
  return { state: end ? 'done' : 'wait', words: `fill ${fill.fillId}: ${fill.said}`, strip: end && waiting ? `fill ${fill.fillId}, ${fill.said}` : null };
}

/** The p00ls card's reason about the amount (`why`), when the action just `done` used that very
 *  amount: it is about the next press of the card's `tab` ('deposit' | 'send' | 'withdraw' |
 *  'swap'), said as such. 2026-12-12: "50 pUSD is more than the 9.5 pUSD you hold in this p00l"
 *  sat beside "done: 50 pUSD for 0.00103338 pBTC", the 9.5 being that very swap's change. */
export function nextPressWhy(why, { done, tab }) {
  if (!why || !done) return why;
  const kind = { withdraw: 'withdrawal', swap: 'swap', deposit: 'deposit' }[tab] || 'send';
  return `That ${kind} is done (above). Another ${kind} of this amount: ${why[0].toLowerCase()}${why.slice(1)}`;
}

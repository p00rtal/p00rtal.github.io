/* @ts-self-types="./p00r_zweb.d.ts" */

/**
 * The explorer's viewing-key check (roadmap X2; DECISIONS 2026-12-06): a scan with a unified
 * full viewing key pasted into the tab. It finds the notes and spends the key's wallet finds,
 * and holds no spending key, so it cannot pay. Memory only, like `ZWallet`.
 */
export class ZView {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ZViewFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_zview_free(ptr, 0);
    }
    /**
     * The key's unified address (`utest1…`), the one its wallet shows.
     * @returns {string}
     */
    address() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zview_address(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * As `ZWallet::check_root`.
     * @param {number} height
     * @param {string} ironwood_tree_hex
     * @returns {boolean}
     */
    check_root(height, ironwood_tree_hex) {
        const ptr0 = passStringToWasm0(ironwood_tree_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zview_check_root(this.__wbg_ptr, height, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * `ufvk`: a unified full viewing key (testnet or regtest) with an Ironwood part.
     * @param {string} ufvk
     */
    constructor(ufvk) {
        const ptr0 = passStringToWasm0(ufvk, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zview_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ZViewFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * As `ZWallet::next_height`.
     * @returns {number}
     */
    next_height() {
        const ret = wasm.zview_next_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * As `ZWallet::scan`.
     * @param {Uint8Array} chunk
     * @returns {string}
     */
    scan(chunk) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passArray8ToWasm0(chunk, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.zview_scan(this.__wbg_ptr, ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * As `ZWallet::start`.
     * @param {number} tree_height
     * @param {string} ironwood_tree_hex
     */
    start(tree_height, ironwood_tree_hex) {
        const ptr0 = passStringToWasm0(ironwood_tree_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zview_start(this.__wbg_ptr, tree_height, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * As `ZWallet::state`.
     * @param {number} depth
     * @returns {string}
     */
    state(depth) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zview_state(this.__wbg_ptr, depth);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
}
if (Symbol.dispose) ZView.prototype[Symbol.dispose] = ZView.prototype.free;

/**
 * The visitor's Zcash wallet in this instance: the spending key from the seed, the scan
 * (`crate::scan`), and payments from the notes it finds. Memory only; dropping it (or the
 * worker) forgets everything.
 */
export class ZWallet {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ZWalletFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_zwallet_free(ptr, 0);
    }
    /**
     * The unified address (`utest1…`, one Ironwood receiver).
     * @returns {string}
     */
    address() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zwallet_address(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Whether the scanned root after `height` equals the light server's tree state there.
     * @param {number} height
     * @param {string} ironwood_tree_hex
     * @returns {boolean}
     */
    check_root(height, ironwood_tree_hex) {
        const ptr0 = passStringToWasm0(ironwood_tree_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zwallet_check_root(this.__wbg_ptr, height, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * C3: 256 fresh one-time receivers of this account for an exit (bridge out), as the house
     * user makes its Lane P receivers: diversified addresses at a random order sequence, a random
     * salt each. Returns `{"root":"0x…","file":{"lane":"P","leaves":[…]}}`: `root` goes in the
     * order as `recvRoot`, `file` to the executor with the sealed open intent, for the LP. The
     * scan already finds notes to them (the account's incoming viewing key).
     * @returns {string}
     */
    exit_receivers() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.zwallet_exit_receivers(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * The height of the block holding the fill payment, once scanned (−1 before).
     * @returns {number}
     */
    fill_mined() {
        const ret = wasm.zwallet_fill_mined(this.__wbg_ptr);
        return ret;
    }
    /**
     * W5: the Lane P claim of the fill payment, anchored at the final checkpoint at
     * `anchor_height` whose `ironwoodRoot` is `anchor_root_hex` (little-endian, as the light
     * client stores it). Refused unless our scan's root there is that root. Returns
     * `{data, tag, key_ms, prove_ms, proof_bytes}`.
     * @param {number} anchor_height
     * @param {string} anchor_root_hex
     * @returns {string}
     */
    lane_p_claim(anchor_height, anchor_root_hex) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(anchor_root_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_lane_p_claim(this.__wbg_ptr, anchor_height, ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Read only: the notes to this account in the light server's mempool (bridge
     * `/zc/v1/mempool`), trial-decrypted here; the wallet's notes and balance are not changed.
     * `{"txs","ironwood","ms","seen":[{"txid","value","change"}]}` (txid in internal byte order,
     * as `spentTx`; values in zatoshi).
     * @param {Uint8Array} data
     * @returns {string}
     */
    mempool_seen(data) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_mempool_seen(this.__wbg_ptr, ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * `seed`: 64 bytes (a BIP 39 seed); ZIP 32 account 0, coin type 1. The caller wipes it.
     * @param {Uint8Array} seed
     */
    constructor(seed) {
        const ptr0 = passArray8ToWasm0(seed, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zwallet_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ZWalletFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * The next height to scan (−1 before `start`).
     * @returns {number}
     */
    next_height() {
        const ret = wasm.zwallet_next_height(this.__wbg_ptr);
        return ret;
    }
    /**
     * Builds, proves and signs a payment of `amount` zatoshi to `to` (a unified address with an
     * Ironwood receiver) with the fill memo of `binding_hex` (32 bytes), from one scanned note,
     * anchored at the scanned tip, for the next block, expiring `expiry_delta` blocks later.
     * The note is then held as pending. Returns the raw transaction and timings as JSON.
     * @param {string} to
     * @param {number} amount
     * @param {string} binding_hex
     * @param {number} expiry_delta
     * @returns {string}
     */
    pay(to, amount, binding_hex, expiry_delta) {
        let deferred4_0;
        let deferred4_1;
        try {
            const ptr0 = passStringToWasm0(to, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(binding_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_pay(this.__wbg_ptr, ptr0, len0, amount, ptr1, len1, expiry_delta);
            var ptr3 = ret[0];
            var len3 = ret[1];
            if (ret[3]) {
                ptr3 = 0; len3 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred4_0 = ptr3;
            deferred4_1 = len3;
            return getStringFromWasm0(ptr3, len3);
        } finally {
            wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
        }
    }
    /**
     * W5: pays an LP's fill. `receivers_json` is the order's published receivers, refused
     * unless they open `recv_root` (the order's, from the escrow); the payment goes to receiver
     * `leaf` with the fill memo of `binding_hex` (the escrow's `fillBinding`), expires at
     * `expiry_height` (the fill's `hPay`), and its output is tracked for the claim.
     * @param {string} receivers_json
     * @param {string} recv_root
     * @param {number} leaf
     * @param {number} amount
     * @param {string} binding_hex
     * @param {number} expiry_height
     * @returns {string}
     */
    pay_fill(receivers_json, recv_root, leaf, amount, binding_hex, expiry_height) {
        let deferred5_0;
        let deferred5_1;
        try {
            const ptr0 = passStringToWasm0(receivers_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(recv_root, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ptr2 = passStringToWasm0(binding_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len2 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_pay_fill(this.__wbg_ptr, ptr0, len0, ptr1, len1, leaf, amount, ptr2, len2, expiry_height);
            var ptr4 = ret[0];
            var len4 = ret[1];
            if (ret[3]) {
                ptr4 = 0; len4 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred5_0 = ptr4;
            deferred5_1 = len4;
            return getStringFromWasm0(ptr4, len4);
        } finally {
            wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
        }
    }
    /**
     * Resume (a tab reloaded or restored from its words after paying a fill): finds the fill
     * payment in `raw`, a transaction this account sent (mined at `height`, fetched from the
     * bridge's `/zc/v1/tx/<hex>` by the id the scan saw spend one of its notes), with the
     * account's outgoing viewing key, held to the memo rule for `binding_hex`, receiver `leaf`
     * of the order's receivers (checked against `recv_root`) and `amount`. When found, it is
     * this tab's fill payment for `lane_p_claim`, and its output is tracked: rescan from a height
     * at or below the one it was mined at so the scan keeps its path. Returns `{"found":false}`
     * or the fields `pay_fill` returns for the claim and the front (no raw transaction).
     * @param {Uint8Array} raw
     * @param {number} height
     * @param {string} receivers_json
     * @param {string} recv_root
     * @param {number} leaf
     * @param {number} amount
     * @param {string} binding_hex
     * @returns {string}
     */
    recover_fill(raw, height, receivers_json, recv_root, leaf, amount, binding_hex) {
        let deferred6_0;
        let deferred6_1;
        try {
            const ptr0 = passArray8ToWasm0(raw, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(receivers_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ptr2 = passStringToWasm0(recv_root, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len2 = WASM_VECTOR_LEN;
            const ptr3 = passStringToWasm0(binding_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len3 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_recover_fill(this.__wbg_ptr, ptr0, len0, height, ptr1, len1, ptr2, len2, leaf, amount, ptr3, len3);
            var ptr5 = ret[0];
            var len5 = ret[1];
            if (ret[3]) {
                ptr5 = 0; len5 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred6_0 = ptr5;
            deferred6_1 = len5;
            return getStringFromWasm0(ptr5, len5);
        } finally {
            wasm.__wbindgen_free(deferred6_0, deferred6_1, 1);
        }
    }
    /**
     * Scans one chunk (bridge `/zc/v1/blocks/<k>`); returns what it did and took, as JSON.
     * @param {Uint8Array} chunk
     * @returns {string}
     */
    scan(chunk) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passArray8ToWasm0(chunk, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.zwallet_scan(this.__wbg_ptr, ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Starts the scan after block `tree_height` from its Ironwood tree state (bridge `/zc/v1/tree/<k>`).
     * @param {number} tree_height
     * @param {string} ironwood_tree_hex
     */
    start(tree_height, ironwood_tree_hex) {
        const ptr0 = passStringToWasm0(ironwood_tree_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.zwallet_start(this.__wbg_ptr, tree_height, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * The balance and notes as JSON (values in zatoshi). `depth`: blocks before a note counts
     * as spendable (1 = mined).
     * @param {number} depth
     * @returns {string}
     */
    state(depth) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zwallet_state(this.__wbg_ptr, depth);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The unified full viewing key (`uviewtest1…`, roadmap X2): sees every note and spend of
     * this account, cannot spend.
     * @returns {string}
     */
    ufvk() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zwallet_ufvk(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The unified incoming viewing key (`uivktest1…`): what this account received only.
     * @returns {string}
     */
    uivk() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.zwallet_uivk(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
}
if (Symbol.dispose) ZWallet.prototype[Symbol.dispose] = ZWallet.prototype.free;

/**
 * W4's bench: one Lane P proof of a random note (the key built first if needed), timed.
 * @returns {string}
 */
export function bench_lane_p() {
    let deferred2_0;
    let deferred2_1;
    try {
        const ret = wasm.bench_lane_p();
        var ptr1 = ret[0];
        var len1 = ret[1];
        if (ret[3]) {
            ptr1 = 0; len1 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred2_0 = ptr1;
        deferred2_1 = len1;
        return getStringFromWasm0(ptr1, len1);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * Builds the action proving key (once per instance); returns the milliseconds it took.
 * @returns {number}
 */
export function build_key() {
    const ret = wasm.build_key();
    return ret;
}

/**
 * Builds the Lane P proving key (once per instance); returns the milliseconds it took.
 * @returns {number}
 */
export function build_lane_p_key() {
    const ret = wasm.build_lane_p_key();
    return ret;
}

/**
 * One payment, built in this instance. `seed`: 64 bytes (a BIP 39 seed).
 * @param {Uint8Array} seed
 * @returns {string}
 */
export function spike(seed) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passArray8ToWasm0(seed, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.spike(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_getRandomValues_436a51d0629d84e1: function() { return handleError(function (arg0, arg1) {
            globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
        }, arguments); },
        __wbg_now_aa4ccb83129e9e55: function() {
            const ret = Date.now();
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./p00r_zweb_bg.js": import0,
    };
}

const ZViewFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_zview_free(ptr, 1));
const ZWalletFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_zwallet_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('p00r_zweb_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };

/* @ts-self-types="./p00r_sdk_wasm.d.ts" */

/**
 * The founder's admin key (`p00r_faucet::admin`; stage: private testnet): it signs
 * `POST /v1/admin/issue` with ML-DSA-65 alongside Ed25519. Held in WASM memory only; the page
 * keeps nothing, so the key leaves the tab only sealed under a passphrase ([`AdminKey::seal`])
 * and comes back with [`AdminKey::open`]. `free()` it when the menu closes.
 */
export class AdminKey {
    static __wrap(ptr) {
        const obj = Object.create(AdminKey.prototype);
        obj.__wbg_ptr = ptr;
        AdminKeyFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        AdminKeyFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_adminkey_free(ptr, 0);
    }
    /**
     * The short fingerprint, `xxxx-xxxx-xxxx-xxxx`.
     * @returns {string}
     */
    fingerprint() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.adminkey_fingerprint(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * A new key from `crypto.getRandomValues`.
     * @returns {AdminKey}
     */
    static generate() {
        const ret = wasm.adminkey_generate();
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return AdminKey.__wrap(ret[0]);
    }
    /**
     * The signed body (JSON text) of `POST /v1/admin/issue`: `n` codes (1-20) of one `role`
     * slot each, `ts` unix seconds (the faucet allows ±120 s), a fresh nonce.
     * @param {number} n
     * @param {string} role
     * @param {number} ts
     * @returns {string}
     */
    issueBody(n, role, ts) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(role, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.adminkey_issueBody(this.__wbg_ptr, n, ptr0, len0, ts);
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
     * The key from its sealed text and passphrase (Argon2id, 64 MiB: about a second).
     * @param {string} sealed
     * @param {string} passphrase
     * @returns {AdminKey}
     */
    static open(sealed, passphrase) {
        const ptr0 = passStringToWasm0(sealed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(passphrase, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ret = wasm.adminkey_open(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return AdminKey.__wrap(ret[0]);
    }
    /**
     * The public key the faucet pins (`p00r-admin-v1:` + hex).
     * @returns {string}
     */
    publicKey() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.adminkey_publicKey(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The sealed text to keep outside the tab (`p00r-admin-sk-v1:` + hex).
     * @param {string} passphrase
     * @returns {string}
     */
    seal(passphrase) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(passphrase, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.adminkey_seal(this.__wbg_ptr, ptr0, len0);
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
}
if (Symbol.dispose) AdminKey.prototype[Symbol.dispose] = AdminKey.prototype.free;

/**
 * A key made in the tab for one faucet code: it redeems the code, asks for the challenge and
 * signs the claim. Held in WASM memory only; dropped (`free()`) after the claim.
 */
export class FaucetKey {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        FaucetKeyFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_faucetkey_free(ptr, 0);
    }
    /**
     * @returns {Hex}
     */
    address() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.faucetkey_address(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * @param {string} info
     * @param {string} kind
     * @param {number} ts
     * @returns {string}
     */
    challengeBody(info, kind, ts) {
        let deferred4_0;
        let deferred4_1;
        try {
            const ptr0 = passStringToWasm0(info, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(kind, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ret = wasm.faucetkey_challengeBody(this.__wbg_ptr, ptr0, len0, ptr1, len1, ts);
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
     * The claim body; `nonce` is [`FaucetMiner::step`]'s answer (a decimal string).
     * @param {string} info
     * @param {string} challenge
     * @param {string} nonce
     * @param {string} kind
     * @param {string} to
     * @returns {string}
     */
    claimBody(info, challenge, nonce, kind, to) {
        let deferred7_0;
        let deferred7_1;
        try {
            const ptr0 = passStringToWasm0(info, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(challenge, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ptr2 = passStringToWasm0(nonce, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len2 = WASM_VECTOR_LEN;
            const ptr3 = passStringToWasm0(kind, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len3 = WASM_VECTOR_LEN;
            const ptr4 = passStringToWasm0(to, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len4 = WASM_VECTOR_LEN;
            const ret = wasm.faucetkey_claimBody(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4);
            var ptr6 = ret[0];
            var len6 = ret[1];
            if (ret[3]) {
                ptr6 = 0; len6 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred7_0 = ptr6;
            deferred7_1 = len6;
            return getStringFromWasm0(ptr6, len6);
        } finally {
            wasm.__wbindgen_free(deferred7_0, deferred7_1, 1);
        }
    }
    /**
     * A fresh key from `crypto.getRandomValues`.
     */
    constructor() {
        const ret = wasm.faucetkey_new();
        this.__wbg_ptr = ret;
        FaucetKeyFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * The redeem body (JSON text) for `role`; `ts` is unix seconds (the faucet allows ±120 s).
     * @param {string} info
     * @param {string} code
     * @param {string} role
     * @param {number} ts
     * @returns {string}
     */
    redeemBody(info, code, role, ts) {
        let deferred5_0;
        let deferred5_1;
        try {
            const ptr0 = passStringToWasm0(info, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ptr1 = passStringToWasm0(code, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            const ptr2 = passStringToWasm0(role, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len2 = WASM_VECTOR_LEN;
            const ret = wasm.faucetkey_redeemBody(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, ts);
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
}
if (Symbol.dispose) FaucetKey.prototype[Symbol.dispose] = FaucetKey.prototype.free;

/**
 * The proof of work for one challenge, mined a slice at a time. The parameters are held to the
 * worker's hard bounds (`pow::CLIENT_BOUNDS`: at most 64 MiB, 4 passes, 16 bits, 2^28 KiB-passes)
 * before any memory is taken, so a hostile faucet can neither exhaust the tab's memory nor make
 * it mine for ever; it gives up after `pow::attempt_limit` tries (32× the expected count).
 */
export class FaucetMiner {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        FaucetMinerFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_faucetminer_free(ptr, 0);
    }
    /**
     * True once the attempt limit is reached without a valid nonce (do not retry this challenge).
     * @returns {boolean}
     */
    exhausted() {
        const ret = wasm.faucetminer_exhausted(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * The expected number of hashes: 2^difficulty.
     * @returns {number}
     */
    expected() {
        const ret = wasm.faucetminer_expected(this.__wbg_ptr);
        return ret;
    }
    /**
     * From the challenge reply (JSON text). Throws if its parameters are outside the bounds.
     * @param {string} challenge
     */
    constructor(challenge) {
        const ptr0 = passStringToWasm0(challenge, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.faucetminer_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        FaucetMinerFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Tries up to `n` nonces (one Argon2id hash each); the valid nonce, or `undefined`.
     * @param {number} n
     * @returns {string | undefined}
     */
    step(n) {
        const ret = wasm.faucetminer_step(this.__wbg_ptr, n);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * Hashes tried so far.
     * @returns {number}
     */
    tried() {
        const ret = wasm.faucetminer_tried(this.__wbg_ptr);
        return ret;
    }
}
if (Symbol.dispose) FaucetMiner.prototype[Symbol.dispose] = FaucetMiner.prototype.free;

/**
 * A key made in the tab, held in WASM memory only and wiped when freed. It has no export.
 */
export class TabKey {
    static __wrap(ptr) {
        const obj = Object.create(TabKey.prototype);
        obj.__wbg_ptr = ptr;
        TabKeyFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        TabKeyFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_tabkey_free(ptr, 0);
    }
    /**
     * @returns {Hex}
     */
    address() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.tabkey_address(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * From 32 bytes of `crypto.getRandomValues`. The array is zeroed on return, and so is the
     * copy in WASM memory.
     * @param {Uint8Array} entropy
     * @returns {TabKey}
     */
    static fromEntropy(entropy) {
        var ptr0 = passArray8ToWasm0(entropy, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.tabkey_fromEntropy(ptr0, len0, entropy);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return TabKey.__wrap(ret[0]);
    }
    /**
     * From the seed words at BIP-44 `m/44'/60'/0'/0/index` (index below 2^31): another 0x
     * address of the same words. The web app uses index 1 for the 0x it suggests registering
     * for p00ls (`P00lKeyRegistry`), so that address is not the trip key's.
     * @param {string} words
     * @param {number} index
     * @returns {TabKey}
     */
    static fromSeedWordsAt(words, index) {
        const ptr0 = passStringToWasm0(words, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.tabkey_fromSeedWordsAt(ptr0, len0, index);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return TabKey.__wrap(ret[0]);
    }
    /**
     * From the seed words: BIP-44 `m/44'/60'/0'/0/0`, the first account a standard EVM wallet
     * derives from the same words (one backup for both sides).
     * @param {string} words
     * @returns {TabKey}
     */
    static fromSeedWords(words) {
        const ptr0 = passStringToWasm0(words, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.tabkey_fromSeedWords(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return TabKey.__wrap(ret[0]);
    }
    /**
     * Signs an intent into an envelope (canonical JSON text).
     * @param {IntentType} primary
     * @param {SignRequest} request
     * @returns {string}
     */
    signEnvelope(primary, request) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(primary, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.tabkey_signEnvelope(this.__wbg_ptr, ptr0, len0, request);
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
     * Signs an EIP-1559 transaction of this key (the multichain card's own sends: the visitor's
     * deposit, exit and claim, each spend in two parts): `{raw, hash}`.
     * @param {Tx1559} tx
     * @returns {{ raw: Hex; hash: Hex }}
     */
    signTx(tx) {
        const ret = wasm.tabkey_signTx(this.__wbg_ptr, tx);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * Signs a request of any of the signed types; returns the 65-byte signature as hex.
     * @param {PrimaryType} primary
     * @param {SignRequest} request
     * @returns {Hex}
     */
    signTypedData(primary, request) {
        const ptr0 = passStringToWasm0(primary, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.tabkey_signTypedData(this.__wbg_ptr, ptr0, len0, request);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) TabKey.prototype[Symbol.dispose] = TabKey.prototype.free;

/**
 * The bytes an admin request signs (hex), from a body's fields: for tests and for reading a
 * body back. `body` is the JSON text [`AdminKey::issue_body`] returns.
 * @param {string} body
 * @returns {string}
 */
export function adminSignedMessage(body) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(body, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.adminSignedMessage(ptr0, len0);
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
 * Whether `body`'s two signatures both verify under the public key `public` (`p00r-admin-v1:`).
 * @param {string} _public
 * @param {string} body
 * @returns {boolean}
 */
export function adminVerify(_public, body) {
    const ptr0 = passStringToWasm0(_public, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(body, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.adminVerify(ptr0, len0, ptr1, len1);
    return ret !== 0;
}

/**
 * Calldata of any other call or read, by name: `args` holds its arguments by their ABI names
 * (`orderId`, `owner`, `fillId`, …; signatures as hex; `order` and `auth` as objects).
 * @param {CallName} name
 * @param {Record<string, unknown>} args
 * @returns {Hex}
 */
export function calldata(name, args) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.calldata(ptr0, len0, args);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The words checked (wordlist, checksum, 24 of them) and normalized; throws what is wrong.
 * @param {string} words
 * @returns {string}
 */
export function checkSeedWords(words) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(words, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.checkSeedWords(ptr0, len0);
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
 * An address in its EIP-55 form (the form every SDK output uses).
 * @param {string} address
 * @returns {Hex}
 */
export function checksumAddress(address) {
    const ptr0 = passStringToWasm0(address, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.checksumAddress(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} answer
 * @returns {Hex}
 */
export function decodeAddress(answer) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeAddress(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} answer
 * @returns {Hex}
 */
export function decodeBytes32(answer) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeBytes32(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} answer
 * @returns {FillState}
 */
export function decodeFill(answer) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeFill(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * One escrow or token log, decoded; `undefined` for a kind the SDK does not decode.
 * @param {string[]} topics
 * @param {string} data
 * @returns {DecodedEvent | undefined}
 */
export function decodeLog(topics, data) {
    const ptr0 = passArrayJsValueToWasm0(topics, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.decodeLog(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} answer
 * @param {number} now
 * @returns {OrderState}
 */
export function decodeOrder(answer, now) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeOrder(ptr0, len0, now);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A private pool or `DepositRelay` log (`Deposited`, `Transacted`, `RootFolded`,
 * `RelayedDeposit`), or `undefined` for any other.
 * @param {string[]} topics
 * @param {string} data
 * @returns {PoolEvent | undefined}
 */
export function decodePoolLog(topics, data) {
    const ptr0 = passArrayJsValueToWasm0(topics, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.decodePoolLog(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * One word as an integer of at most `bits` (≤ 53) bits.
 * @param {string} answer
 * @param {number} bits
 * @returns {number}
 */
export function decodeSmall(answer, bits) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeSmall(ptr0, len0, bits);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return ret[0];
}

/**
 * One word as a decimal `uint256`.
 * @param {string} answer
 * @returns {Uint}
 */
export function decodeWord(answer) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeWord(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A return of several static words (a tuple of uints, bools, bytes32), each as `0x` + 64 hex.
 * @param {string} answer
 * @returns {Hex[]}
 */
export function decodeWords(answer) {
    const ptr0 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.decodeWords(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v2;
}

/**
 * The envelope (canonical JSON text) for a request a wallet signed: refused unless `sig` is
 * `signer`'s over the SDK's digest and `signer` is the one the action names. `v` 0/1 is taken.
 * @param {IntentType} primary
 * @param {SignRequest} request
 * @param {string} signer
 * @param {string} sig
 * @returns {string}
 */
export function envelopeFromSignature(primary, request, signer, sig) {
    let deferred5_0;
    let deferred5_1;
    try {
        const ptr0 = passStringToWasm0(primary, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ptr1 = passStringToWasm0(signer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len1 = WASM_VECTOR_LEN;
        const ptr2 = passStringToWasm0(sig, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len2 = WASM_VECTOR_LEN;
        const ret = wasm.envelopeFromSignature(ptr0, len0, request, ptr1, len1, ptr2, len2);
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
 * @param {number} chain_id
 * @param {string} escrow
 * @returns {Hex}
 */
export function escrowDomainSeparator(chain_id, escrow) {
    const ptr0 = passStringToWasm0(escrow, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.escrowDomainSeparator(chain_id, ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} text
 * @returns {string | undefined}
 */
export function faucetCode(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.faucetCode(ptr0, len0);
    let v2;
    if (ret[0] !== 0) {
        v2 = getStringFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    }
    return v2;
}

/**
 * The escrow's L1 fee cap (`feeCapFor` with the cap on).
 * @param {number} gas
 * @param {Uint} wei_per_gas
 * @param {number} rung
 * @param {number} share_bps
 * @returns {Uint}
 */
export function feeCap(gas, wei_per_gas, rung, share_bps) {
    const ptr0 = passStringToWasm0(wei_per_gas, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.feeCap(gas, ptr0, len0, rung, share_bps);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The gas each action is priced at.
 * @returns {FeeGas}
 */
export function feeGas() {
    const ret = wasm.feeGas();
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The executor's default price (the worker's model) for `gas` at `weiPerGas`: its want, the
 * rung to sign, and the `maxFee` to sign capped at `cap` (`null`: no executor would take it).
 * @param {number} gas
 * @param {Uint} wei_per_gas
 * @param {number} share_bps
 * @param {Uint} cap
 * @returns {FeeQuote}
 */
export function feeQuote(gas, wei_per_gas, share_bps, cap) {
    const ptr0 = passStringToWasm0(wei_per_gas, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(cap, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.feeQuote(gas, ptr0, len0, share_bps, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The `invalidateNonces` calls that cancel `nonces`.
 * @param {string[]} nonces
 * @returns {{ wordPos: Uint; mask: Uint }[]}
 */
export function invalidateMasks(nonces) {
    const ptr0 = passArrayJsValueToWasm0(nonces, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.invalidateMasks(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * keccak256 of `0x` hex bytes (a claim's `dataHash`).
 * @param {string} data
 * @returns {Hex}
 */
export function keccak256(data) {
    const ptr0 = passStringToWasm0(data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.keccak256(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The `recvRoot` of an order's 256 Lane T receivers at one t-address; `orderSalt` fresh per order.
 * @param {string} taddr
 * @param {string} order_salt
 * @returns {Hex}
 */
export function laneTRoot(taddr, order_salt) {
    const ptr0 = passStringToWasm0(taddr, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(order_salt, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.laneTRoot(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Calldata of a journey's call or read by name. `deposit` {assetId, amount, p, ciphertext? (absent or "zero": the zero ciphertext)};
 * `push` {destChainId, beneficiary, gasLimit}; `forward` {message: the receiveFromL2 calldata,
 * forwarder, gasLimit, maxSubmissionCost, maxFeePerGas}; `opFinalizeExternal` {withdrawal,
 * submitter}; `arbExecute` {proof, message}; reads by their ABI argument names.
 * @param {McCallName} name
 * @param {Record<string, unknown>} args
 * @returns {Hex}
 */
export function mcCalldata(name, args) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.mcCalldata(ptr0, len0, args);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The carry fee of an exit at `permille` (the pilot's default: 1).
 * @param {Uint} value
 * @param {Uint} permille
 * @returns {Uint}
 */
export function mcCarryFee(value, permille) {
    const ptr0 = passStringToWasm0(value, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(permille, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcCarryFee(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The wallet module's spend (`PoolSession.exit` / `claim` output) checked against the SDK's ABI
 * and public values for this chain and p00l, before anything is sent; throws on a mismatch.
 * @param {Record<string, unknown>} out
 * @param {number} chain_id
 * @param {Hex} pool
 * @returns {McChecked}
 */
export function mcCheckSpend(out, chain_id, pool) {
    const ptr0 = passStringToWasm0(pool, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.mcCheckSpend(out, chain_id, ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A pilot log (outbox, messengers real or mocked, p00l), or `undefined` for another.
 * @param {string[]} topics
 * @param {Hex} data
 * @returns {McEvent | undefined}
 */
export function mcDecodeLog(topics, data) {
    const ptr0 = passArrayJsValueToWasm0(topics, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcDecodeLog(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A read's `eth_call` answer, decoded (the reads of `mcCalldata`).
 * @param {McCallName} name
 * @param {Hex} answer
 * @returns {any}
 */
export function mcDecodeReturn(name, answer) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(answer, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcDecodeReturn(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A journey's derived digest (decimal): deposit `p` ("deposit/p", 0), route-note `pB` ("exit/pB", 0).
 * @param {Hex} seed
 * @param {string} label
 * @param {number} index
 * @returns {Uint}
 */
export function mcDerive(seed, label, index) {
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(label, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcDerive(ptr0, len0, ptr1, len1, index);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A claim's rootIndex: FOREIGN_FLAG | route << 128 | slot.
 * @param {number} route
 * @param {number} slot
 * @returns {Uint}
 */
export function mcForeignRootIndex(route, slot) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.mcForeignRootIndex(route, slot);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * The hub's key of a pushed message (`receiveFromL2` calldata).
 * @param {Hex} data
 * @returns {Hex}
 */
export function mcMsgHash(data) {
    const ptr0 = passStringToWasm0(data, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.mcMsgHash(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The deployed pilot: chains, addresses, topics and the measured waits. `chains`: a local run's
 * three addresses-<id>.json objects ([hub, spoke, spoke]) instead.
 * @param {unknown[] | undefined} chains
 * @returns {McPilot}
 */
export function mcPilot(chains) {
    const ret = wasm.mcPilot(chains);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Both parts of a spend (exit, claim, withdrawal) with the stand-in proof: send part1, then
 * part2 from the same address within the p00l's lock window.
 * @param {McSpendParams} params
 * @returns {McSpendPlan}
 */
export function mcPlanSpend(params) {
    const ret = wasm.mcPlanSpend(params);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A spend's nullifiers, commitments and stand-in part 1 at `attempt`.
 * @param {Hex} seed
 * @param {string} what
 * @param {number} attempt
 * @returns {{ nullifiers: [Uint, Uint]; commitments: [Uint, Uint]; part1: Hex }}
 */
export function mcSpendKeys(seed, what, attempt) {
    const ptr0 = passStringToWasm0(seed, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(what, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcSpendKeys(ptr0, len0, ptr1, len1, attempt);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Where a journey stands, who acts next, the earliest time and its source.
 * @param {McReads} reads
 * @returns {McStatus}
 */
export function mcStatus(reads) {
    const ret = wasm.mcStatus(reads);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Part 2 of a split spend with the state filled in: `state` is `part1State`'s answer, decoded
 * (`mcDecodeReturn("part1State", …)`); the wallet module leaves it empty.
 * @param {Hex} part2
 * @param {Hex} state
 * @returns {Hex}
 */
export function mcWithState(part2, state) {
    const ptr0 = passStringToWasm0(part2, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(state, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.mcWithState(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * ENSIP-9 / ENSIP-11 `addr(coinType)` of a resolution: 60 or 0x80000000|chainId → evm; 133 →
 * the shielded Zcash address, the transparent one only if no shielded one exists.
 * @param {NamesResolution} resolution
 * @param {number} coin_type
 * @returns {string | null}
 */
export function namesAddr(resolution, coin_type) {
    const ret = wasm.namesAddr(resolution, coin_type);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * p00rnames: the registry's labelhash of `label` (its cheap filter, then keccak256); throws the
 * filter's refusal in words. Not a normalizer: the page lower-cases ASCII before it asks.
 * @param {string} label
 * @returns {Hex}
 */
export function namesLabelhash(label) {
    const ptr0 = passStringToWasm0(label, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.namesLabelhash(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Where to pay a resolution: the first of `priority` (default p00l > zcashShielded >
 * zcashTransparent > evm) the name offers and the wallet `supports` (default all). `public` and
 * `skippedPrivate` must be shown before paying.
 * @param {NamesResolution} resolution
 * @param {{ priority?: NamesTarget[]; supports?: NamesTarget[] } | undefined} opts
 * @returns {NamesChoice | null}
 */
export function namesPayTo(resolution, opts) {
    const ret = wasm.namesPayTo(resolution, opts);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Step 3: `{name, endings, recordOf, ownerOf, logs, renewals?}` → the checked resolution. Throws
 * `code: reason` (not_claimed, expired, inconsistent, event_mismatch, malformed). Step 4, when its
 * `ownerCheck` is "pending": the `renewalFilter`'s logs up to the block the two calls were made
 * at, as `renewals`, again (`transfers`, the key before, is read as more `renewals`).
 * @param {{ name: string; endings: string[]; recordOf: Hex; ownerOf: Hex; logs?: { topics: Hex[]; data: Hex }[] | null; renewals?: { topics: Hex[]; data: Hex }[] | null; transfers?: { topics: Hex[]; data: Hex }[] | null }} input
 * @returns {NamesResolution}
 */
export function namesResolveFinish(input) {
    const ret = wasm.namesResolveFinish(input);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Step 2: the `eth_getLogs` filter of the record's `RecordSet` (add the registry as `address`),
 * or `null` when the name does not resolve. Make every read at one block.
 * @param {Hex} labelhash
 * @param {Hex} record_of
 * @param {Hex} owner_of
 * @returns {NamesLogFilter | null}
 */
export function namesResolveLogs(labelhash, record_of, owner_of) {
    const ptr0 = passStringToWasm0(labelhash, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(record_of, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passStringToWasm0(owner_of, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len2 = WASM_VECTOR_LEN;
    const ret = wasm.namesResolveLogs(ptr0, len0, ptr1, len1, ptr2, len2);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * p00rnames resolver, step 1: parse `name` against the registry's `endings` and say which two
 * `eth_call`s to make. Throws `code: reason` (bad_name, unknown_ending, needs_normalizer).
 * @param {string} name
 * @param {Hex} registry
 * @param {string[]} endings
 * @returns {NamesResolveStart}
 */
export function namesResolveStart(name, registry, endings) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(registry, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.namesResolveStart(ptr0, len0, ptr1, len1, endings);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A record's `resolverRef` bytes → its v1 entries (or a legacy URL: version 255).
 * @param {Hex} b
 * @returns {any}
 */
export function namesResolverRefDecode(b) {
    const ptr0 = passStringToWasm0(b, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.namesResolverRefDecode(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * `{resolverUrl?, contenthash?, onion?, pin?, zcashTransparent?}` → `resolverRef` v1 bytes.
 * Publishing `zcashTransparent` links the name to every payment to it: warn first.
 * @param {any} entries
 * @returns {Hex}
 */
export function namesResolverRefEncode(entries) {
    const ret = wasm.namesResolverRefEncode(entries);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {number} chain_id
 * @param {string} escrow
 * @param {Order} order
 * @returns {Hex}
 */
export function orderId(chain_id, escrow, order) {
    const ptr0 = passStringToWasm0(escrow, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.orderId(chain_id, ptr0, len0, order);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * @param {string} line
 * @returns {{ claimAddress: Hex; salt: Hex; commitment: Hex }}
 */
export function parseTicket(line) {
    const ptr0 = passStringToWasm0(line, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parseTicket(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * A free nonce in word `wordPos` of the signer's bitmap, skipping `pending`; `undefined` when
 * the word is full.
 * @param {Uint} word_pos
 * @param {Uint} word
 * @param {string[]} pending
 * @returns {Uint | undefined}
 */
export function pickNonce(word_pos, word, pending) {
    const ptr0 = passStringToWasm0(word_pos, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(word, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passArrayJsValueToWasm0(pending, wasm.__wbindgen_malloc);
    const len2 = WASM_VECTOR_LEN;
    const ret = wasm.pickNonce(ptr0, len0, ptr1, len1, ptr2, len2);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The signer of `digest`.
 * @param {string} digest
 * @param {string} sig
 * @returns {Hex}
 */
export function recover(digest, sig) {
    const ptr0 = passStringToWasm0(digest, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(sig, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.recover(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The R10 rung a price of `zatPerEth` signs.
 * @param {Uint} zat_per_eth
 * @returns {number}
 */
export function rungFor(zat_per_eth) {
    const ptr0 = passStringToWasm0(zat_per_eth, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.rungFor(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return ret[0];
}

/**
 * The SDK core's version.
 * @returns {string}
 */
export function sdkVersion() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.sdkVersion();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * PQ4: `message` (UTF-8) sealed to a receiver's published hybrid key (X25519 + ML-KEM-768,
 * `p00r-hybrid-kem`'s sealed box; `public` in hex, 1,217 bytes) for `context`, with 64 bytes of
 * `crypto.getRandomValues`, zeroed on return. The box is the request body
 * (`application/octet-stream`): only the receiver's secret opens it, if either X25519 or
 * ML-KEM-768 holds, whatever TLS negotiated.
 * @param {string} _public
 * @param {string} context
 * @param {string} message
 * @param {Uint8Array} random
 * @returns {Uint8Array}
 */
export function sealFor(_public, context, message, random) {
    const ptr0 = passStringToWasm0(_public, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(context, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passStringToWasm0(message, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len2 = WASM_VECTOR_LEN;
    var ptr3 = passArray8ToWasm0(random, wasm.__wbindgen_malloc);
    var len3 = WASM_VECTOR_LEN;
    const ret = wasm.sealFor(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, random);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v5 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v5;
}

/**
 * A published seal key's id (8 bytes, hex): what a box names as its receiver.
 * @param {string} _public
 * @returns {string}
 */
export function sealKeyId(_public) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(_public, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.sealKeyId(ptr0, len0);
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
 * The 64-byte BIP-39 seed (empty passphrase), for the Zcash builder's ZIP 32 keys. The caller
 * wipes the array after use.
 * @param {string} words
 * @returns {Uint8Array}
 */
export function seedBytes(words) {
    const ptr0 = passStringToWasm0(words, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.seedBytes(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * 24 seed words (BIP-39, English) for 32 bytes of `crypto.getRandomValues`. The array is zeroed
 * on return. The words are the visitor's one backup: the Zcash seed and the tab's EVM key.
 * @param {Uint8Array} entropy
 * @returns {string}
 */
export function seedWords(entropy) {
    let deferred3_0;
    let deferred3_1;
    try {
        var ptr0 = passArray8ToWasm0(entropy, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.seedWords(ptr0, len0, entropy);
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
 * Calldata an executor sends for an envelope, asking `fee` (at most its `maxFee`). `hPay`:
 * the Zcash payment height, for a reserve only.
 * @param {string} envelope
 * @param {Uint} fee
 * @param {number | null} [h_pay]
 * @returns {Hex}
 */
export function submitCalldata(envelope, fee, h_pay) {
    const ptr0 = passStringToWasm0(envelope, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(fee, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.submitCalldata(ptr0, len0, ptr1, len1, isLikeNone(h_pay) ? Number.MAX_SAFE_INTEGER : (h_pay) >>> 0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The printed backup of a hidden registration, and its commitment.
 * @param {string} claim_address
 * @param {string} salt
 * @returns {Ticket}
 */
export function ticketLine(claim_address, salt) {
    const ptr0 = passStringToWasm0(claim_address, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(salt, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.ticketLine(ptr0, len0, ptr1, len1);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * The `eth_signTypedData_v4` document (a JSON string, as wallets take it) for `request`.
 * @param {PrimaryType} primary
 * @param {SignRequest} request
 * @returns {string}
 */
export function typedData(primary, request) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(primary, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.typedData(ptr0, len0, request);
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
 * The EIP-712 digest of `request` (what the contract recovers the signer from).
 * @param {PrimaryType} primary
 * @param {SignRequest} request
 * @returns {Hex}
 */
export function typedDataDigest(primary, request) {
    const ptr0 = passStringToWasm0(primary, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.typedDataDigest(ptr0, len0, request);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * Reads an envelope and checks it at `now` for the deployment the caller means.
 * @param {string} envelope
 * @param {number} chain_id
 * @param {string} escrow
 * @param {number} now
 * @returns {CheckedEnvelope}
 */
export function verifyEnvelope(envelope, chain_id, escrow, now) {
    const ptr0 = passStringToWasm0(envelope, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(escrow, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.verifyEnvelope(ptr0, len0, chain_id, ptr1, len1, now);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_copy_to_typed_array_88899a52af046901: function(arg0, arg1, arg2) {
            new Uint8Array(arg2.buffer, arg2.byteOffset, arg2.byteLength).set(getArrayU8FromWasm0(arg0, arg1));
        },
        __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
            const ret = typeof(arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_null_e343b7d08827ba72: function(arg0) {
            const ret = arg0 === null;
            return ret;
        },
        __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
            const val = arg0;
            const ret = typeof(val) === 'object' && val !== null;
            return ret;
        },
        __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
            const ret = typeof(arg0) === 'string';
            return ret;
        },
        __wbg___wbindgen_is_undefined_8865fb403f8fe9d8: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_call_187d372bd5fdd4aa: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_crypto_38df2bab126b63dc: function(arg0) {
            const ret = arg0.crypto;
            return ret;
        },
        __wbg_getRandomValues_c44a50d8cfdaebeb: function() { return handleError(function (arg0, arg1) {
            arg0.getRandomValues(arg1);
        }, arguments); },
        __wbg_length_7f3c00c40364105e: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_msCrypto_bd5a034af96bcba6: function(arg0) {
            const ret = arg0.msCrypto;
            return ret;
        },
        __wbg_new_with_length_3da0ad195f6f63ba: function(arg0) {
            const ret = new Uint8Array(arg0 >>> 0);
            return ret;
        },
        __wbg_node_84ea875411254db1: function(arg0) {
            const ret = arg0.node;
            return ret;
        },
        __wbg_parse_0fc53dead14b3b42: function() { return handleError(function (arg0, arg1) {
            const ret = JSON.parse(getStringFromWasm0(arg0, arg1));
            return ret;
        }, arguments); },
        __wbg_process_44c7a14e11e9f69e: function(arg0) {
            const ret = arg0.process;
            return ret;
        },
        __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_randomFillSync_6c25eac9869eb53c: function() { return handleError(function (arg0, arg1) {
            arg0.randomFillSync(arg1);
        }, arguments); },
        __wbg_require_b4edbdcf3e2a1ef0: function() { return handleError(function () {
            const ret = module.require;
            return ret;
        }, arguments); },
        __wbg_static_accessor_GLOBAL_266715b9d96ba635: function() {
            const ret = typeof global === 'undefined' ? null : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_THIS_10fb7dc1ae063179: function() {
            const ret = typeof globalThis === 'undefined' ? null : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_0b583911f537483a: function() {
            const ret = typeof self === 'undefined' ? null : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_d7f903d1508cbdc4: function() {
            const ret = typeof window === 'undefined' ? null : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_stringify_52ff602c1cc4fbb6: function() { return handleError(function (arg0) {
            const ret = JSON.stringify(arg0);
            return ret;
        }, arguments); },
        __wbg_subarray_002b94d5e13d1411: function(arg0, arg1, arg2) {
            const ret = arg0.subarray(arg1 >>> 0, arg2 >>> 0);
            return ret;
        },
        __wbg_versions_276b2795b1c6a219: function(arg0) {
            const ret = arg0.versions;
            return ret;
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(U8)) -> NamedExternref("Uint8Array")`.
            const ret = getArrayU8FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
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
        "./p00r_sdk_wasm_bg.js": import0,
    };
}

const AdminKeyFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_adminkey_free(ptr, 1));
const FaucetKeyFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_faucetkey_free(ptr, 1));
const FaucetMinerFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_faucetminer_free(ptr, 1));
const TabKeyFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_tabkey_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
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

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayJsValueToWasm0(array, malloc) {
    const ptr = malloc(array.length * 4, 4) >>> 0;
    for (let i = 0; i < array.length; i++) {
        const add = addToExternrefTable0(array[i]);
        getDataViewMemory0().setUint32(ptr + 4 * i, add, true);
    }
    WASM_VECTOR_LEN = array.length;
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
    cachedDataViewMemory0 = null;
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
        module_or_path = new URL('p00r_sdk_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };

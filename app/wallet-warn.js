// The confirm step before a browser wallet extension (window.ethereum, EIP-6963) is connected.
// Stage: private testnet. Every edition: the onion, the clearnet edition over tor-js and the
// Android app (which has no window.ethereum, so no wallet is listed there and this never shows).
//
// An extension sends its own requests to its own servers, outside this tab's Tor. The confirm
// says so before the page sends the extension anything; its default is making keys in this tab.
// "connect anyway" is remembered for this tab only, in memory (the page stores nothing).
//
// No page state of its own beyond that choice; Node tests drive it with a stand-in DOM
// (web/app/test-wallet-warn.mjs).

export const WARN = {
  title: 'A wallet extension is not private',
  body: 'Your wallet extension sends its own requests (balances, your address, your transactions) to its own servers. That traffic does not go through this tab\'s Tor, so they can see your IP address and link it to your address. In Tor windows (Tor Browser, Brave\'s private window with Tor) many extensions can\'t send transactions at all. Making keys in this tab keeps everything over Tor.',
  instead: 'make keys in this tab instead',
  anyway: 'connect anyway, at my own risk',
};

let accepted = false;

/** Whether "connect anyway" was chosen in this tab. */
export function walletAccepted() {
  return accepted;
}

/** Forgets the choice (tests). */
export function walletChoiceReset() {
  accepted = false;
}

/** Shows the confirm in `host` (an element of `doc`); resolves 'tab' or 'connect'. Escape and
 *  the default button both choose 'tab'. */
export function walletConfirm(doc, host) {
  return new Promise((resolve) => {
    const mk = (tag, text, attrs = {}) => {
      const e = doc.createElement(tag);
      if (text) e.textContent = text;
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      return e;
    };
    const box = mk('div', null, { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'wallet-warn-h', 'aria-describedby': 'wallet-warn-p', class: 'wallet-warn', id: 'wallet-warn' });
    const instead = mk('button', WARN.instead, { type: 'button', class: 'primary', id: 'wallet-warn-tab' });
    const anyway = mk('button', WARN.anyway, { type: 'button', id: 'wallet-warn-connect' });
    const done = (choice) => {
      box.remove();
      resolve(choice);
    };
    instead.addEventListener('click', () => done('tab'));
    anyway.addEventListener('click', () => done('connect'));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') done('tab');
    });
    box.append(mk('h2', WARN.title, { id: 'wallet-warn-h' }), mk('p', WARN.body, { id: 'wallet-warn-p' }), instead, anyway);
    host.append(box);
    instead.focus();
  });
}

/** Connects wallet `w` only after the confirm (once per tab): `connect(w)` on "connect anyway",
 *  `instead()` otherwise. Nothing is asked of the extension before the choice. */
export async function guardedConnect(w, { doc, host, connect, instead }) {
  if (!accepted) {
    const choice = await walletConfirm(doc, host);
    if (choice !== 'connect') return instead();
    accepted = true;
  }
  return connect(w);
}

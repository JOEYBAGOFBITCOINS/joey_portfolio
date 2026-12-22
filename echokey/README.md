# EchoKey Quantum by B7

A browser-based simulation of split-signal approval for four native assets. Try Bitcoin (BTC), Ethereum (ETH), BNB Smart Chain (BNB) or Avalanche C-Chain (AVAX). The network choice controls the asset, decimal precision, example recipient, fee and applicable rules. Transfers stay on one simulated network. No bridges or token contracts are involved.

## Quick start

Open the deployed site or serve this directory with `python3 -m http.server 3141 --bind 127.0.0.1` and visit http://127.0.0.1:3141/.

1. Select a network and an amount. Keep **Normal transfer** for the first run.
2. Select **Run simulation** and review the transfer details. Use the six-digit demo code within five minutes.
3. For a Bitcoin hybrid transfer, keep both P-521 and SHRINCS checked. Select **Verify transfer**.
4. Repeat with **Recipient changed**, **Expired code** or **Missing approval**. Compare the results under **Activity**. Export the filtered results to CSV or clear local activity.
5. In **Waystone Lab**, vary the supplied labels and carry a policy into a new Bitcoin simulation. Try a hybrid request with only one label to see why matching both EchoKey channels is insufficient for that policy.

## Boundaries

Both channels run in one tab for demonstration. All wallet names, fees, amounts and codes are fictional. Never use real credentials. The Simulator uses labels and codes. The Vault tab uses disposable keys and a local Ethereum VM. There are no real wallet connections or broadcasts. No financial protection or quantum resistance is provided. New results live only in memory until reload. Previously stored logs and downloaded exports are separate.

The Bitcoin lab models three proposed single-path policies through label checks. It does not model alternate paths, address creation, key recovery or consensus activation. There is no automatic Tripwire. See the [Waystone proposal](https://delvingbitcoin.org/t/waystone-bitcoin-cryptography-upgrade-proposal/3789) and [BIP 360](https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki).

## Verification and deployment

Run `node engine.test.cjs` with Node 22 or newer. For browser checks, provide Playwright with Chromium, start the local server above and run `node browser.test.cjs`. Set CHROMIUM to a system Chromium executable if needed. SITE overrides the base URL. The browser test uses isolated contexts.

All runtime assets are static and use relative URLs. GitHub Pages can serve the root of the main branch. There is no build step. Inter is bundled under the SIL Open Font License in Inter-LICENSE.txt.

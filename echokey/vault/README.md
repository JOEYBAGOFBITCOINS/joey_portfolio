# EchoKey vault experiment by B7

Local proof of concept only. The Vault tab runs a separate browser build of this contract. Requires Node 24.6+ with ML-DSA support (tested with 24.22.3). In this folder run:

```
npm install --ignore-scripts --no-audit
npm test
```

The lab compiles the Solidity contract, starts an ephemeral Ganache Ethereum chain with ID 31337, and funds a new vault at deployment with one test ETH. No external RPC or credentials are needed. Ganache may report a fallback to its JavaScript transport on Node 24. The test uses in-process calls only.

The owner requests a payment. A second role signs the exact request digest using Node's ML-DSA-65. A service checks that signature and submits the withdrawal with its own Ethereum account. The contract checks the service address, digest and expiry. The digest binds the chain, vault, owner, service, recipient, amount, nonce and deadline. A new request supersedes the old one.

The lab checks rejections with EVM simulations and mines one rejected owner withdrawal. It confirms balances before and after one authorized withdrawal. Keys are disposable. All roles run in one process. No separate device or human review is implemented.

**Trust boundary:** The service could approve a pending request without checking ML-DSA. The contract does not verify post-quantum signatures and relies on two conventional accounts. This does not protect against a quantum attacker able to forge both. It does not protect funds outside the vault. There is no recovery, rotation, token support, or production infrastructure. Losing either signer can lock funds. No audit has been performed. Never use with real funds.

## Browser build

Run npm run build in this directory to regenerate ../vault-lab.js. The Vault tab runs each case on a fresh EthereumJS VM. It supplies simulated caller identities to the VM directly and verifies actual ML-DSA-65 signatures with @noble/post-quantum outside the contract. The demo cases are immediate. The Node lab separately tests expiry with a time advance. Neither implementation has independent hardware, on-chain post-quantum verification or recovery.

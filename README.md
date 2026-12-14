# Pi Neural 4D Observatory

A focused visualization portal for Pi Network telemetry, transaction flow and measurable circulation indicators. It must not infer mining origin, P2P context, wallet identity or restriction status from an ordinary public transaction.

## Scope
- 4D X/Y/Z/T transaction and heartbeat visualization
- Source-backed Mainnet and isolated Testnet telemetry
- Velocity metrics with explicit formula and observation window
- Interactive pause, replay, filters and 2D accessible fallback
- Unknown provenance stays neutral; no identity clustering

## Network isolation
The portal has separate `PI_MAINNET_API_BASE_URL` and `PI_TESTNET_API_BASE_URL` settings. Selecting one network never falls back to the other. No cross-network copying of user, payment, entitlement, wallet or ledger rows is permitted.

## Local development
```bash
npm install
npm test
npm run lint
npm run build
```

Copy `.env.example` to `.env.local` and provide only approved server-side values. No private key or Pi Wallet seed belongs in this repository.

## Safety status
This is the isolated portal foundation. Features requiring user authorization, security review, Pi policy approval or a live provider contract remain disabled until their acceptance tests pass.

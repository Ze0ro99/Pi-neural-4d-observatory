# Pi Neural 4D Observatory — model and evidence contract

## Axes and phase model
- X: DETECT → AUDIT → INVESTIGATE → SOLVE.
- Y: bounded risk heuristic from source-backed aggregate telemetry (0–1).
- Z: perspective depth / display layer; graphical threads are not transactions.
- T: elapsed browser time and, only after two healthy indexed ledger samples, a measured mean ledger-close interval.

## Source integrity
A provider contributes only when status is `live` or `cached` and it has a positive observed record count. Unknown/unavailable sources do not contribute synthetic data. The model labels its risk as `heuristic-not-calibrated`; it is not a real-world event probability or causal proof.

## Pi heartbeat
The copied heartbeat normalizer requires a connected response, healthy indexer rows, complete resource coverage, and a sufficiently fresh sync timestamp. A pulse frequency is derived only from two healthy samples with a positive sequence delta and valid time gap. Otherwise the renderer must label the pulse as a proxy or unavailable.

## Transaction-flow rules
The bounded Pi native payment graph includes only successful native payment operations with two distinct valid endpoints. It caps visible accounts and edges. The gold overlay is only available when a transaction hash exactly matches a server-verified app receipt set. This code does not identify mining origin, P2P origin, real-world wallet owners, or blacklist status.

## Safety
Neural 4D agent and Soroban concepts are `draft_only`. No signing, payment, transfer, contract deployment, automated defense action, or external agent execution is performed. The graph must never be presented as a transaction-by-transaction live network until a separately verified indexer is connected and its data freshness and coverage are shown.

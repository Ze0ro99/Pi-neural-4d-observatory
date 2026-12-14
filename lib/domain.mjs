const COLORS = Object.freeze({
  verified_app_receipt: "turquoise",
  verified_mining_origin: "violet",
  verified_wallet_transfer: "green",
  verified_foresight_receipt: "gold",
  authoritative_restriction: "red",
  unknown: "neutral"
});

export function flowColor(provenance, evidence = {}) {
  const known = Object.hasOwn(COLORS, provenance) && provenance !== "unknown";
  if (!known || evidence.verified !== true || typeof evidence.sourceUrl !== "string" || !evidence.sourceUrl.startsWith("https://")) return COLORS.unknown;
  return COLORS[provenance];
}

export function transactionPoint(tx) {
  if (!tx || typeof tx.id !== "string" || !tx.id.trim()) return null;
  return {
    id: tx.id,
    observedAt: typeof tx.observedAt === "string" ? tx.observedAt : null,
    amount: typeof tx.amount === "string" ? tx.amount : null,
    provenance: "unknown",
    color: COLORS.unknown
  };
}

import { createHmac } from "node:crypto";

function shortAlias(address, salt) {
  return "W-" + createHmac("sha256", salt).update(String(address)).digest("hex").slice(0, 16).toUpperCase();
}

/**
 * Produces a per-response pseudonymized view of a bounded Pi-native payment graph.
 * The random salt must be unique to this response. Raw account addresses and
 * transaction hashes are intentionally excluded from every output field.
 */
export function pseudonymizePiFlowNetwork(graph, salt) {
  if (!Buffer.isBuffer(salt) || salt.length < 16) throw new TypeError("A fresh 128-bit response salt is required.");
  const records = Array.isArray(graph?.accounts) ? graph.accounts : [];
  const pairs = Array.isArray(graph?.edges) ? graph.edges : [];
  const aliases = new Map(records.map(item => [item.address, shortAlias(item.address, salt)]));
  const accounts = records.map(item => ({
    id: aliases.get(item.address),
    sentOperations: item.sentOperations,
    receivedOperations: item.receivedOperations,
    sentPi: item.sentPi,
    receivedPi: item.receivedPi,
    lastActivityAt: item.lastActivityAt
  }));
  const edges = pairs.map((item,index) => {
    const from = aliases.get(item.from);
    const to = aliases.get(item.to);
    if (!from || !to || from === to) return null;
    return {
      id: "flow-" + String(index + 1).padStart(3,"0") + "-" + from + "-" + to,
      from,
      to,
      operationCount: item.operationCount,
      transactionCount: item.transactionCount,
      nativePiVolume: item.nativePiVolume,
      amountRecords: item.amountRecords,
      latestCreatedAt: item.latestCreatedAt,
      verifiedAppOperationCount: item.verifiedAppOperationCount,
      provenance: item.verifiedAppOperationCount > 0 ? "verified_app_receipt" : "verified_wallet_transfer"
    };
  }).filter(Boolean);
  return { accounts, edges };
}

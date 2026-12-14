import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { buildPiNativePaymentNetwork } from "@/lib/pi-transaction-flow.mjs";
import { pseudonymizePiFlowNetwork } from "@/lib/pi-flow-public-view.mjs";
import { getPiHorizonBase } from "@/lib/pi-horizon.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

export async function GET(request: NextRequest) {
  const network = request.nextUrl.searchParams.get("network");
  const base = getPiHorizonBase(network, process.env);
  if (!base) return NextResponse.json({ status: "unavailable", error: "An explicit valid Pi network is required." }, { status: 400 });

  try {
    const response = await fetch(base + "/operations?order=desc&limit=200", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("Horizon HTTP " + response.status);
    const payload = await response.json() as { _embedded?: { records?: Array<Record<string, unknown>> } };
    const records = Array.isArray(payload._embedded?.records) ? payload._embedded?.records ?? [] : [];
    const rows = records.map(record => ({
      operation_type: record.type,
      asset_type: record.asset_type,
      transaction_successful: record.transaction_successful === true,
      from_account: typeof record.from === "string" ? record.from : (typeof record.source_account === "string" ? record.source_account : ""),
      to_account: typeof record.to === "string" ? record.to : "",
      amount: record.amount,
      transaction_hash: record.transaction_hash,
      created_at: record.created_at,
      ledger_sequence: record.ledger ?? null
    }));
    const graph = buildPiNativePaymentNetwork(rows, {
      maxAccounts: 28,
      maxEdges: 44,
      verifiedAppReceiptHashes: new Set()
    });
    const publicView = pseudonymizePiFlowNetwork(graph, randomBytes(16));
    const { accounts, edges } = publicView;
    return NextResponse.json({
      status: "connected",
      source: "Pi Horizon public operations",
      network,
      fetchedAtUtc: new Date().toISOString(),
      sampleLimit: 200,
      sampledRows: graph.sampledRows,
      successfulNativePaymentOperations: graph.successfulNativePaymentOperations,
      uniqueTransactions: graph.uniqueTransactions,
      nativePaymentVolumePi: graph.nativePaymentVolumePi,
      displayedAccounts: accounts.length,
      displayedPairs: edges.length,
      verifiedAppReceiptOperations: 0,
      accounts,
      edges,
      coverageNote: "Bounded sample of the newest 200 Horizon operations. This is not a complete network archive. Mining origin, P2P origin and restriction status are not exposed by this feed; unknown provenance remains neutral."
    }, { headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=5" } });
  } catch (error) {
    return NextResponse.json({
      status: "unavailable",
      source: "Pi Horizon public operations",
      network,
      fetchedAtUtc: new Date().toISOString(),
      accounts: [],
      edges: [],
      coverageNote: error instanceof Error ? error.message : "Horizon operations unavailable"
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

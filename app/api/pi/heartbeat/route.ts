import { NextRequest, NextResponse } from "next/server";
import { getPiHorizonBase } from "@/lib/pi-horizon.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 10;

export async function GET(request: NextRequest) {
  const network = request.nextUrl.searchParams.get("network");
  const base = getPiHorizonBase(network, process.env);
  if (!base) {
    return NextResponse.json({ status: "unavailable", error: "An explicit valid Pi network is required." }, { status: 400 });
  }
  try {
    const response = await fetch(base + "/ledgers?order=desc&limit=1", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(7000)
    });
    if (!response.ok) throw new Error("Horizon HTTP " + response.status);
    const payload = await response.json() as { _embedded?: { records?: Array<Record<string, unknown>> } };
    const ledger = payload._embedded?.records?.[0];
    if (!ledger || !Number.isSafeInteger(Number(ledger.sequence)) || typeof ledger.closed_at !== "string") {
      throw new Error("Latest ledger head was incomplete");
    }
    return NextResponse.json({
      source: "pi-horizon-head",
      status: "connected",
      network,
      fetchedAtUtc: new Date().toISOString(),
      data: {
        ledger: {
          sequence: Number(ledger.sequence),
          closed_at: ledger.closed_at,
          base_fee_in_stroops: Number.isSafeInteger(Number(ledger.base_fee_in_stroops)) ? Number(ledger.base_fee_in_stroops) : null,
          protocol_version: Number.isSafeInteger(Number(ledger.protocol_version)) ? Number(ledger.protocol_version) : null,
          successful_transaction_count: Number.isSafeInteger(Number(ledger.successful_transaction_count)) ? Number(ledger.successful_transaction_count) : null,
          operation_count: Number.isSafeInteger(Number(ledger.operation_count)) ? Number(ledger.operation_count) : null
        }
      }
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({
      source: "pi-horizon-head",
      status: "unavailable",
      network,
      fetchedAtUtc: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Horizon unavailable"
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

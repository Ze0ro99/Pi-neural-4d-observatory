import { NextResponse } from "next/server";

// This isolated repository has no paired SoloHost secret or authenticated
// device heartbeat configured yet. Never infer a local pairing from an app
// installation or an arbitrary browser request.
export async function GET() {
  return NextResponse.json({
    status: "unavailable",
    paired: false,
    lastSeenAt: null,
    heartbeatAgeSeconds: null,
    reason: "No signed SoloHost heartbeat is configured for this portal."
  }, { headers: { "Cache-Control": "no-store" } });
}

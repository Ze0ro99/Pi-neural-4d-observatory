"use client";

import { useMemo, useState } from "react";
import Neural4DEngine from "@/components/observatory/Neural4DEngine";
import PiTransactionFlowGraph from "@/components/observatory/PiTransactionFlowGraph";
import { resolveDefaultPiNetwork } from "@/lib/pi-horizon.mjs";
import type { ObservatoryTelemetry } from "@/lib/obsidian/canvas-mapper";

export default function Home(){
 const [network,setNetwork]=useState<"mainnet"|"testnet">(
  resolveDefaultPiNetwork(process.env.NEXT_PUBLIC_PI_NETWORK)
 );
 const telemetry=useMemo<ObservatoryTelemetry>(()=>({
  sources:{usgs:0,nasaEonet:0,nasaFirms:0,gdacs:0,gdelt:0,cisaKev:0,who:0,cneos:0},
  sourceStatus:{usgs:"unknown",nasaEonet:"unknown",nasaFirms:"unknown",gdacs:"unknown",gdelt:"unknown",cisaKev:"unknown",who:"unknown",cneos:"unknown"},
  piNetwork:{sdkConnected:false,premiumActive:false,hermesPaired:false,localModel:"not reported"},
  metrics:{analysisRecords:0,evidenceDocumented:0,evidenceDisputed:0,evidenceSymbolic:0,phiPi:0,entropyHpi:0,rNext:0,disinfoPeak:0,impactBps:0,resilienceScore:0,activeAgents:0,draftContracts:0,pfoBalanceReadOnly:0},
  metricAvailability:{activeAgents:"unknown",draftContracts:"unknown",pfoBalanceReadOnly:"unknown",rNext:"unknown"},
  scenarios:{chronicFragility:null,digitalFragmentation:null,structuralAdaptation:null,cyberEscalation:null},
  coverageNote:"This 4D view is driven by the selected Pi Horizon public ledger feed. Global source counts and calibrated risk values are not connected to this portal yet."
 }),[]);
 return <main className="page">
  <div className="top">FORESIGHT PATHS · PI NEURAL 4D OBSERVATORY</div>
  <section className="card">
   <p>READ-ONLY PI NETWORK TELEMETRY</p>
   <h1>Pi Neural 4D Observatory</h1>
   <p>Live ledger heartbeat and a bounded, pseudonymized sample of successful native Pi payment operations. The 4D strands are render cues; the separate transaction graph uses only Horizon payment records returned for the selected network.</p>
   <Neural4DEngine telemetry={telemetry} network={network} onNetworkChange={setNetwork}/>
   <PiTransactionFlowGraph network={network}/>
  </section>
 </main>;
}

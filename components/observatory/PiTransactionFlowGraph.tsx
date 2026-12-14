"use client";

import { useEffect, useMemo, useState } from "react";

type Edge = {
  id:string;from:string;to:string;operationCount:number;transactionCount:number;
  nativePiVolume:number;amountRecords:number;latestCreatedAt:string|null;
  verifiedAppOperationCount:number;provenance:"unknown"|"verified_app_receipt"|"verified_wallet_transfer";
};
type FlowPayload={
  status:"connected"|"unavailable";source?:string;network:string;fetchedAtUtc:string|null;
  sampleLimit?:number;sampledRows?:number;successfulNativePaymentOperations?:number;
  uniqueTransactions?:number;nativePaymentVolumePi?:number;displayedAccounts?:number;
  displayedPairs?:number;verifiedAppReceiptOperations?:number;
  accounts:Array<{id:string;sentOperations:number;receivedOperations:number;sentPi:number;receivedPi:number;lastActivityAt:string|null}>;
  edges:Edge[];coverageNote?:string;
};
type Props={network:"mainnet"|"testnet"};

export default function PiTransactionFlowGraph({network}:Props){
 const [data,setData]=useState<FlowPayload|null>(null);
 const [loading,setLoading]=useState(true);
 const [selected,setSelected]=useState<Edge|null>(null);
 const [error,setError]=useState("");
 useEffect(()=>{
  let active=true;
  const refresh=async()=>{
   try{
    const response=await fetch("/api/pi/flow?network="+network,{cache:"no-store",signal:AbortSignal.timeout(9000)});
    const payload=await response.json() as FlowPayload;
    if(!response.ok||payload.status!=="connected")throw new Error(payload.coverageNote??"Horizon feed unavailable");
    if(active){setData(payload);setError("");}
   }catch(e){if(active)setError(e instanceof Error?e.message:"Horizon unavailable");}
   finally{if(active)setLoading(false);}
  };
  void refresh();
  const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh();},15000);
  const onVisibility=()=>{if(document.visibilityState==="visible")void refresh();};
  document.addEventListener("visibilitychange",onVisibility);
  return()=>{active=false;window.clearInterval(timer);document.removeEventListener("visibilitychange",onVisibility);};
 },[network]);

 const layout=useMemo(()=>{
  if(!data)return {nodes:[],edges:[]};
  const count=data.accounts.length;
  const nodes=data.accounts.map((item,index)=>{
   const angle=(Math.PI*2*index)/Math.max(1,count)-Math.PI/2;
   return {...item,x:360+Math.cos(angle)*270,y:155+Math.sin(angle)*112};
  });
  const positions=new Map(nodes.map(node=>[node.id,node]));
  return {nodes,edges:data.edges.map(edge=>({edge,from:positions.get(edge.from),to:positions.get(edge.to)})).filter(item=>item.from&&item.to)};
 },[data]);

 return <section className="flow-panel">
  <div className="flow-head"><div><p className="flow-eyebrow">PI {network.toUpperCase()} · HORIZON SAMPLE</p><h2>Transaction Flow Observatory</h2></div><span className={"flow-state "+(data?"live":"warn")}>{loading?"CONNECTING":data?"LIVE SAMPLE":"UNAVAILABLE"}</span></div>
  <div className="flow-stats">
   <div><small>Sampled operations</small><strong>{data?.sampledRows??"—"}</strong></div>
   <div><small>Successful native payments</small><strong>{data?.successfulNativePaymentOperations??"—"}</strong></div>
   <div><small>Unique transactions</small><strong>{data?.uniqueTransactions??"—"}</strong></div>
   <div><small>Native Pi volume (sample)</small><strong>{typeof data?.nativePaymentVolumePi==="number"?data.nativePaymentVolumePi.toFixed(4)+" Pi":"—"}</strong></div>
  </div>
  {data?.edges.length?<svg className="flow-svg" viewBox="0 0 720 310" role="img" aria-label="Pseudonymized sampled Pi native payment flows">
   <defs><filter id="flow-glow"><feGaussianBlur stdDeviation="2.4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
   {layout.edges.map(({edge,from,to})=>{
    const mid=(from!.x+to!.x)/2;
    const path="M "+from!.x+" "+from!.y+" C "+mid+" "+(from!.y-26)+", "+mid+" "+(to!.y+26)+", "+to!.x+" "+to!.y;
    const verifiedApp=edge.verifiedAppOperationCount>0;
    const verifiedTransfer=edge.provenance==="verified_wallet_transfer" && edge.operationCount>0;
    const stroke=verifiedApp?"#f5b942":verifiedTransfer?"#4ade80":"#8190a5";
     const particle=verifiedApp?"#f5b942":verifiedTransfer?"#4ade80":"#a7b2c2";
    return <g key={edge.id} onClick={()=>setSelected(edge)} className="flow-edge">
     <path id={"edge-"+layout.edges.indexOf(layout.edges.find(x=>x.edge.id===edge.id)!)} d={path} stroke={stroke} strokeWidth={verifiedApp?2.5:verifiedTransfer?1.8:1.3} strokeOpacity={verifiedApp?0.95:verifiedTransfer?0.75:0.35} fill="none" strokeDasharray={verifiedApp?"5 4":verifiedTransfer?"":"3 7"} filter={verifiedApp?"url(#flow-glow)":undefined}/>
     <circle r={verifiedApp?3.4:verifiedTransfer?2.8:2.2} fill={particle} opacity=".9"><animateMotion dur={(3+edge.operationCount%5)+"s"} repeatCount="indefinite" path={path}/></circle>
    </g>;
   })}
   {layout.nodes.map(node=><g key={node.id}><circle cx={node.x} cy={node.y} r="7" fill="#101b2c" stroke="#91a2b9" strokeWidth="1.5"/><text x={node.x} y={node.y+18} textAnchor="middle" fill="#b7c6d9" fontSize="9">{node.id}</text></g>)}
  </svg>:<div className="flow-empty">{loading?"Reading the selected Pi Horizon…":error||"No successful native payment operations were returned in this sample."}</div>}
  <div className="flow-legend"><span><i className="flow-dot transfer"/> Verified native Pi payment</span><span><i className="flow-dot app"/> Verified Foresight app receipt (none connected yet)</span><span><i className="flow-dot neutral"/> Mining/P2P/restriction provenance unavailable</span></div>
  {selected&&<div className="flow-selected"><strong>{selected.from} → {selected.to}</strong><span>{selected.operationCount} operations · {selected.transactionCount} transactions · {selected.nativePiVolume.toFixed(6)} Pi</span><button onClick={()=>setSelected(null)}>Close</button></div>}
  <p className="flow-coverage">{data?.coverageNote??"The selected network feed is read-only. Mainnet and Testnet requests are separated by an explicit network parameter. This sample does not identify miners, P2P transfers, real-world users or restricted wallets."}</p>
 </section>;
}

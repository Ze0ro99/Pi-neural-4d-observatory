import test from "node:test";
import assert from "node:assert/strict";
import { pseudonymizePiFlowNetwork } from "../lib/pi-flow-public-view.mjs";

const rawFrom="GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const rawTo="GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB";
const txHash="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

test("public view removes account addresses and raw transaction hashes from node and edge IDs",()=>{
 const graph={
  accounts:[
   {address:rawFrom,sentOperations:1,receivedOperations:0,sentPi:5,receivedPi:0,lastActivityAt:"2026-12-14T18:00:00Z"},
   {address:rawTo,sentOperations:0,receivedOperations:1,sentPi:0,receivedPi:5,lastActivityAt:"2026-12-14T18:00:00Z"}
  ],
  edges:[{id:"payment-"+txHash+"-"+rawFrom+"-"+rawTo,from:rawFrom,to:rawTo,operationCount:1,transactionCount:1,nativePiVolume:5,amountRecords:1,latestCreatedAt:"2026-12-14T18:00:00Z",verifiedAppOperationCount:0}]
 };
 const output=pseudonymizePiFlowNetwork(graph,Buffer.alloc(16,7));
 const serialized=JSON.stringify(output);
 assert.equal(serialized.includes(rawFrom),false);
 assert.equal(serialized.includes(rawTo),false);
 assert.equal(serialized.includes(txHash),false);
 assert.match(output.edges[0].id,/^flow-001-W-[A-F0-9]{16}-W-[A-F0-9]{16}$/);
 assert.equal(output.edges[0].provenance,"verified_wallet_transfer");
});

test("fresh response salt changes aliases so wallets cannot be linked across refreshes",()=>{
 const graph={accounts:[{address:rawFrom,sentOperations:1,receivedOperations:0,sentPi:1,receivedPi:0,lastActivityAt:null}],edges:[]};
 const a=pseudonymizePiFlowNetwork(graph,Buffer.alloc(16,1));
 const b=pseudonymizePiFlowNetwork(graph,Buffer.alloc(16,2));
 assert.notEqual(a.accounts[0].id,b.accounts[0].id);
});

test("malformed response salt fails closed",()=>{
 assert.throws(()=>pseudonymizePiFlowNetwork({accounts:[],edges:[]},Buffer.alloc(8)),/128-bit/);
});


test("public flow route disables shared and browser caching for per-response pseudonyms", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../app/api/pi/flow/route.ts", import.meta.url), "utf8");
  assert.match(source, /Cache-Control["']?\s*:\s*["']private, no-store["']/);
  assert.doesNotMatch(source, /s-maxage|stale-while-revalidate/);
});

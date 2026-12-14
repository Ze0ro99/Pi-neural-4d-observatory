import test from "node:test";
import assert from "node:assert/strict";
import { flowColor, transactionPoint } from "../lib/domain.mjs";
import { getPiApiBase } from "../lib/portal-contract.mjs";

test("flow colors require verified source evidence", () => {
  assert.equal(flowColor("verified_mining_origin"), "neutral");
  assert.equal(flowColor("verified_mining_origin", {verified:true,sourceUrl:"https://pi.example/source"}), "violet");
  assert.equal(flowColor("authoritative_restriction", {verified:true,sourceUrl:"https://pi.example/list"}), "red");
  assert.equal(flowColor("verified_wallet_transfer", {verified:true,sourceUrl:"https://pi.example/tx"}), "green");
});
test("ordinary transaction IDs remain neutral", () => {
  const point = transactionPoint({id:"tx-1",amount:"5",observedAt:"2026-12-14T00:00:00Z"});
  assert.equal(point.color, "neutral");
  assert.equal(point.provenance, "unknown");
});
test("Mainnet and Testnet telemetry endpoints do not cross-fallback", () => {
  const env = {PI_MAINNET_API_BASE_URL:"https://main.example",PI_TESTNET_API_BASE_URL:"https://test.example"};
  assert.equal(getPiApiBase("mainnet",env),"https://main.example");
  assert.equal(getPiApiBase("testnet",env),"https://test.example");
  assert.equal(getPiApiBase("testnet",{PI_MAINNET_API_BASE_URL:env.PI_MAINNET_API_BASE_URL}),null);
});

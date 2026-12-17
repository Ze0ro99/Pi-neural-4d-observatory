import test from "node:test";
import assert from "node:assert/strict";
import { flowColor, transactionPoint } from "../lib/domain.mjs";
import { getPiApiBase } from "../lib/portal-contract.mjs";
import { resolveDefaultPiNetwork, getPiHorizonBase } from "../lib/pi-horizon.mjs";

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
test("default UI network follows the explicit deployment setting and otherwise stays Mainnet", () => {
  assert.equal(resolveDefaultPiNetwork("testnet"), "testnet");
  assert.equal(resolveDefaultPiNetwork("mainnet"), "mainnet");
  assert.equal(resolveDefaultPiNetwork(undefined), "mainnet");
  assert.equal(resolveDefaultPiNetwork("sandbox"), "mainnet");
});
test("Pi Horizon network URLs remain strictly pinned to their network hosts", () => {
  assert.equal(getPiHorizonBase("testnet", {
    PI_TESTNET_HORIZON_URL:"https://api.testnet.minepi.com"
  }), "https://api.testnet.minepi.com");
  assert.equal(getPiHorizonBase("testnet", {
    PI_TESTNET_HORIZON_URL:"https://api.mainnet.minepi.com"
  }), null);
});

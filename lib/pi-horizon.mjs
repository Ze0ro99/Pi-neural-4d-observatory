const HOSTS = Object.freeze({
  mainnet: "api.mainnet.minepi.com",
  testnet: "api.testnet.minepi.com"
});

export function resolveDefaultPiNetwork(value) {
  return value === "testnet" ? "testnet" : "mainnet";
}

export function getPiHorizonBase(network, env = {}) {
  if (network !== "mainnet" && network !== "testnet") return null;
  const expectedHost = HOSTS[network];
  const key = network === "mainnet" ? "PI_MAINNET_HORIZON_URL" : "PI_TESTNET_HORIZON_URL";
  const configured = String(env[key] ?? "").trim();
  const candidate = configured || ("https://" + expectedHost);
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" || url.hostname !== expectedHost || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== "/" && url.pathname !== "") return null;
    return url.origin;
  } catch {
    return null;
  }
}

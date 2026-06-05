import { SignerEthBuilder } from "@ledgerhq/device-signer-kit-ethereum";
import { dmk } from "../dmk.js";

// Signer Ethereum DMK pour une session donnée.
export function buildEthSigner(sessionId: string) {
  return new SignerEthBuilder({
    dmk,
    sessionId,
    originToken: "ledger-agent-stack-demo",
  }).build();
}

export const DERIVATION_PATH =
  process.env.ETH_DERIVATION_PATH ?? "44'/60'/0'/0/0";

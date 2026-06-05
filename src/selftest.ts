// Vérifie le pipeline tx : on signe avec une clé jetable (à la place de
// l'appareil), on réassemble la tx signée, et on vérifie que l'adresse
// récupérée correspond au signataire.
//   npm run selftest
import assert from "node:assert/strict";
import { Wallet, Transaction } from "ethers";
import { buildTransaction, unsignedBytes, attachSignature } from "./lib/eth-tx.js";

function main() {
  const wallet = Wallet.createRandom();
  const intent = {
    to: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    amountEth: "0.001",
    nonce: 3,
  };

  const tx = buildTransaction(intent);
  assert.ok(unsignedBytes(tx).length > 0, "unsignedBytes vides");

  const sig = wallet.signingKey.sign(tx.unsignedHash);
  const signedHex = attachSignature(tx, { r: sig.r, s: sig.s, v: sig.v });

  const parsed = Transaction.from(signedHex);
  assert.equal(parsed.from, wallet.address, "signataire récupéré incorrect");
  assert.equal(parsed.to, intent.to, "destinataire incorrect");
  assert.equal(parsed.nonce, intent.nonce, "nonce incorrect");

  console.log("✅ self-test OK");
  console.log("   signataire attendu  :", wallet.address);
  console.log("   signataire récupéré :", parsed.from);
  console.log("   tx signée (hex)     :", signedHex.slice(0, 40) + "…");
}

main();

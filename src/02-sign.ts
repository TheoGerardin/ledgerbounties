// Construit une transaction et la fait signer par l'appareil (clear signing).
//   npm run sign
// Diffuse la tx si RPC_URL est défini et que le compte est financé.
import { JsonRpcProvider } from "ethers";
import { dmk } from "./dmk.js";
import { connectFirstDevice } from "./lib/connect.js";
import { awaitDeviceAction } from "./lib/device-action.js";
import { buildEthSigner, DERIVATION_PATH } from "./lib/signer.js";
import {
  attachSignature,
  buildTransaction,
  unsignedBytes,
  type TxIntent,
} from "./lib/eth-tx.js";

const intent: TxIntent = {
  to: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  amountEth: "0.001",
};

export async function signIntent(intent: TxIntent) {
  const sessionId = await connectFirstDevice();
  const signerEth = buildEthSigner(sessionId);

  const tx = buildTransaction(intent);
  console.log(
    `✍️  Demande de signature : envoyer ${intent.amountEth} ETH → ${intent.to}`,
  );
  console.log("   👉 Confirme sur l'écran de l'appareil (http://localhost:5000)");

  const signature = await awaitDeviceAction(
    signerEth.signTransaction(DERIVATION_PATH, unsignedBytes(tx)),
  );
  console.log("🖊️  Signature reçue :", signature);

  const signedTx = attachSignature(tx, signature);
  console.log("📦 Transaction signée (hex) :", signedTx);

  if (process.env.RPC_URL) {
    const provider = new JsonRpcProvider(process.env.RPC_URL);
    const res = await provider.broadcastTransaction(signedTx);
    console.log("📡 Diffusée ! hash :", res.hash);
  } else {
    console.log("ℹ️  RPC_URL non défini → pas de diffusion (signature seule).");
  }

  await dmk.disconnect({ sessionId });
  return signedTx;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  signIntent(intent)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

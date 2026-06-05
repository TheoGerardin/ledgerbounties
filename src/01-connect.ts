// Connexion à l'appareil + dérivation de l'adresse Ethereum du compte 0.
//   npm run connect
import { dmk } from "./dmk.js";
import { connectFirstDevice } from "./lib/connect.js";
import { awaitDeviceAction } from "./lib/device-action.js";
import { buildEthSigner, DERIVATION_PATH } from "./lib/signer.js";

async function main() {
  const sessionId = await connectFirstDevice();
  const signerEth = buildEthSigner(sessionId);

  console.log(`📭 Dérivation de l'adresse sur ${DERIVATION_PATH} ...`);
  const { address } = await awaitDeviceAction(
    signerEth.getAddress(DERIVATION_PATH, { checkOnDevice: false }),
  );
  console.log("🏠 Adresse Ethereum :", address);

  await dmk.disconnect({ sessionId });
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { filter, firstValueFrom, map } from "rxjs";
import { dmk } from "../dmk.js";

// Connecte le premier appareil disponible et renvoie son sessionId.
export async function connectFirstDevice(): Promise<string> {
  console.log("🔎 Recherche d'un appareil (Speculos)...");

  const device = await firstValueFrom(
    dmk.listenToAvailableDevices({}).pipe(
      filter((devices) => devices.length > 0),
      map((devices) => devices[0]),
    ),
  );

  console.log(`🔌 Connexion à : ${device.deviceModel.model} (${device.id})`);
  const sessionId = await dmk.connect({ device });
  console.log(`✅ Connecté. sessionId = ${sessionId}`);

  return sessionId;
}

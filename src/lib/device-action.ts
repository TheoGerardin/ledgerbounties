import {
  DeviceActionStatus,
  type DeviceActionState,
} from "@ledgerhq/device-management-kit";
import { filter, firstValueFrom, tap } from "rxjs";

// Exécute une device action DMK et résout avec son résultat (ou rejette).
export async function awaitDeviceAction<Output>(action: {
  observable: import("rxjs").Observable<
    DeviceActionState<Output, unknown, unknown>
  >;
  cancel: () => void;
}): Promise<Output> {
  const finalState = await firstValueFrom(
    action.observable.pipe(
      tap((s) => console.log(`   … état: ${s.status}`)),
      filter(
        (s) =>
          s.status === DeviceActionStatus.Completed ||
          s.status === DeviceActionStatus.Error,
      ),
    ),
  );

  if (finalState.status === DeviceActionStatus.Completed) {
    return finalState.output;
  }
  throw finalState.status === DeviceActionStatus.Error
    ? finalState.error
    : new Error("Device action terminée sans résultat");
}

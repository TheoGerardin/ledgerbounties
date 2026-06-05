import {
  ConsoleLogger,
  DeviceManagementKitBuilder,
} from "@ledgerhq/device-management-kit";
import { speculosTransportFactory } from "@ledgerhq/device-transport-kit-speculos";

// Instance DMK partagée, branchée sur l'émulateur Speculos.
const SPECULOS_URL = process.env.SPECULOS_URL ?? "http://localhost:5000";

export const dmk = new DeviceManagementKitBuilder()
  .addLogger(new ConsoleLogger())
  .addTransport(speculosTransportFactory(SPECULOS_URL))
  .build();

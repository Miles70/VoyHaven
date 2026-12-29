import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";

import { startBookingReconciliation } from "./services/bookingReconciliation.js";

import { startHotelConfirmationCodeSync } from "./services/hotelConfirmationCodeSync.js";
import { startHotelConfirmationEmails } from "./services/hotelConfirmationEmail.js";

const port = Number(process.env.PORT) || 5000;
const app = createApp();
import { startDirectMonitor } from './services/directMonitor.js';
let stopDirectMonitor;
let server;
let stopReconciliation;
let stopConfirmationEmails;
let stopConfirmationCodeSync;

async function startServer() {
  await connectDatabase();

  stopDirectMonitor = startDirectMonitor();
  stopReconciliation = startBookingReconciliation();
  stopConfirmationEmails = startHotelConfirmationEmails();
  stopConfirmationCodeSync = startHotelConfirmationCodeSync();
  server = app.listen(port, () => {
    console.log(`VoyHaven Travel API running on http://localhost:${port}`);
  });
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);

  stopDirectMonitor?.();
  stopReconciliation?.();
  stopConfirmationEmails?.();
  stopConfirmationCodeSync?.();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer().catch((error) => {
  console.error("Server could not start:", error);
  process.exit(1);
});

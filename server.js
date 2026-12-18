import { createServer } from "node:http";
import { Server } from "socket.io";
import { attachRealtime, createApp, isSameOrigin } from "./src/app.js";
import { sessionStore } from "./src/session-store.js";
import { validateProductionEnv, isDemoWalletEnabled } from "./src/config.js";
import { initOperatorControls, flushOperatorWrites } from "./src/operator-controls.js";

const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const host = process.env.HOST ?? "0.0.0.0";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

if (process.env.APPLET_ID && process.env.REQUIRE_ADMIN_TOKEN !== "1") {
  delete process.env.ADMIN_TOKEN;
}

// Production startup validation: require SESSION_SECRET and ADMIN_TOKEN before binding port.
let startupBlocked = false;
if (process.env.NODE_ENV === "production") {
  const problems = validateProductionEnv();
  if (problems.length > 0) {
    const missing = problems
      .map((p) => (p.missing ? `${p.name} (not set)` : `${p.name} (too short)`))
      .join(", ");
    console.error(
      `Production requires valid environment variables: ${missing}. Set SESSION_SECRET and ADMIN_TOKEN (32+ chars each).`,
    );
    process.exitCode = 1;
    startupBlocked = true;
    Promise.resolve(sessionStore.close()).catch(() => {});
  } else if (!isDemoWalletEnabled()) {
    console.warn(
      "Demo wallet endpoints are disabled in production. Set ENABLE_DEMO_WALLET=true to enable the Cashier Wallet simulation.",
    );
  }
}

if (!startupBlocked) {
  const server = createServer(createApp());

  const io = new Server(server, {
    serveClient: true,
    maxHttpBufferSize: 1024,
    transports: ["polling", "websocket"],
    allowUpgrades: true,
    pingTimeout: 20000,
    pingInterval: 25000,
    connectTimeout: 45000,
    allowRequest: (request, callback) => callback(null, isSameOrigin(request)),
  });

  io.engine.on("headers", (headers) => {
    headers["Content-Security-Policy"] =
      "default-src 'self'; manifest-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self' ws: wss:; img-src 'self' data: blob:; base-uri 'none'; form-action 'self'; frame-ancestors 'self' https:";
    headers["X-Content-Type-Options"] = "nosniff";
    headers["Referrer-Policy"] = "no-referrer";
  });
  attachRealtime(io);

  server.listen(port, host, async () => {
    console.log(`BajaCasino.com is running at http://${host}:${port}`);
    if (typeof sessionStore.databaseHealth === "function") {
      try {
        await sessionStore.databaseHealth();
      } catch {
        // Health check failures are surfaced via /api/health, not startup.
      }
    }
    await initOperatorControls().catch(() => {});
  });
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(
        `Cannot start BajaCasino.com: http://${host}:${port} is already in use. Stop the existing server or choose another PORT.`,
      );
    } else {
      console.error("The game server could not start:", error);
    }
    Promise.resolve(sessionStore.close()).catch(() => {});
    process.exitCode = 1;
  });

  let stopping = false;
  function stopServer(signal) {
    if (stopping) return;
    stopping = true;
    console.log(`Received ${signal}. Stopping...`);

    io.close(() => {
      server.close(async () => {
        await flushOperatorWrites().catch(() => {});
        await Promise.resolve(sessionStore.close()).catch(() => {});
        console.log("Game server stopped.");
      });
    });

    const forceStopTimer = setTimeout(() => {
      console.error("Server did not stop in time; forcing process exit.");
      process.exit(1);
    }, 5000);
    forceStopTimer.unref();
  }

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => stopServer(signal));
  }
}

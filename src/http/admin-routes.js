import { CURRENCY_CONFIG, getSlotConfiguration } from "../rng/slots.js";
import {
  createDeal,
  getAdminConfig,
  getPublicLobbyConfig,
  reviewSupportTicket,
  setGameDisabled,
  setMaintenanceMode,
  setRuntimeMode,
  setSlotWeights,
  setWarningBanner,
  toggleDeal,
} from "../operator-controls.js";
import { normalizeIdentifier } from "../auth.js";

/**
 * Handles /api/admin/* routes.
 * Returns true when the request was handled (response sent), false otherwise.
 */
export function createAdminHandler({
  store,
  isSameOrigin,
  cookieValue,
  sessionCookie = "lucky_session",
  checkAdminRateLimit,
  checkRateLimit: checkRateLimitRaw,
  clientIpKey,
  readJsonBody,
  readJson,
  sendJson,
  validAdminToken,
  isAdminTokenEnvValid,
  hasShortAdminTokenEnv,
  getActiveSocketCount = () => 0,
  broadcastLobbyEvent = () => {},
  operatorControls,
}) {
  const rateLimit = checkAdminRateLimit || ((request) => {
    const fn = checkRateLimitRaw;
    if (typeof fn !== "function") return true;
    return fn(`admin:${clientIpKey(request)}`);
  });
  const readBody = readJsonBody || readJson;
  const controls = {
    createDeal,
    getAdminConfig,
    getPublicLobbyConfig,
    reviewSupportTicket,
    setGameDisabled,
    setMaintenanceMode,
    setRuntimeMode,
    setSlotWeights,
    setWarningBanner,
    toggleDeal,
    ...(operatorControls || {}),
  };

  return async function handleAdminRequest(request, response, url) {
    if (!url.pathname.startsWith("/api/admin/")) {
      return false;
    }

    if (hasShortAdminTokenEnv()) {
      sendJson(response, 503, {
        error:
          "Admin controls are disabled. Configure an ADMIN_TOKEN of at least 32 characters.",
      });
      return true;
    }

    const tokenConfigured = isAdminTokenEnvValid();
    const suppliedTokenHeader = request.headers["x-admin-token"];
    const hasValidToken = tokenConfigured && validAdminToken(request);
    const sessionId =
      typeof cookieValue === "function" ? cookieValue(request, sessionCookie) : null;
    const session = sessionId && typeof store?.get === "function" ? await store.get(sessionId) : null;
    const isAdminSession = Boolean(session?.account && session.account.role === "admin");

    if (tokenConfigured && suppliedTokenHeader !== undefined && !hasValidToken) {
      sendJson(response, 401, {
        error: "Admin token is missing or invalid.",
      });
      return true;
    }

    if (!hasValidToken && !isAdminSession) {
      if (session?.account) {
        sendJson(response, 403, {
          error: "Administrator privileges are required.",
        });
      } else {
        sendJson(response, 401, {
          error: tokenConfigured
            ? "Sign in as an administrator or provide a valid admin token."
            : "Sign in with an administrator account to access operator controls.",
        });
      }
      return true;
    }

    if (
      !hasValidToken &&
      !["GET", "HEAD"].includes(request.method) &&
      typeof isSameOrigin === "function" &&
      !isSameOrigin(request)
    ) {
      sendJson(response, 403, {
        error: "Cross-origin requests are not allowed.",
      });
      return true;
    }

    if (!rateLimit(request)) {
      sendJson(response, 429, {
        error: "Too many admin requests. Please wait a moment.",
      });
      return true;
    }

    if (request.method === "GET" && url.pathname === "/api/admin/metrics") {
      sendJson(response, 200, {
        activeSockets: getActiveSocketCount(),
        ...await store.aggregateGameExposure(),
        stats: await store.aggregateGameStats(),
        currencies: CURRENCY_CONFIG,
        controls: controls.getAdminConfig(),
        slots: getSlotConfiguration(),
        capturedAt: new Date().toISOString(),
      });
      return true;
    }

    if (request.method === "GET" && url.pathname === "/api/admin/health") {
      const memory = process.memoryUsage();
      const database = await store.databaseHealth();
      sendJson(response, 200, {
        ok: database.ok,
        database,
        server: {
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          activeSockets: getActiveSocketCount(),
          rssBytes: memory.rss,
          heapUsedBytes: memory.heapUsed,
        },
        capturedAt: new Date().toISOString(),
      });
      return true;
    }

    if (request.method === "GET" && url.pathname === "/api/admin/users") {
      sendJson(response, 200, {
        users: await store.adminUsers(url.searchParams.get("search") ?? ""),
        adjustments: await store.listAdminCreditAdjustments(25),
      });
      return true;
    }

    if (request.method === "GET" && url.pathname === "/api/admin/credits/history") {
      sendJson(response, 200, {
        adjustments: await store.listAdminCreditAdjustments(50),
      });
      return true;
    }

    if (request.method === "POST" && url.pathname === "/api/admin/credits") {
      const input = await readBody(request, 8192);
      const note = typeof input?.note === "string" ? input.note.trim() : "";
      const rawLookup = typeof input?.identifier === "string" ? input.identifier : input?.email;
      const normalizedLookup = normalizeIdentifier(rawLookup);
      if (
        !normalizedLookup ||
        !Number.isSafeInteger(input?.amount) ||
        input.amount < 1 ||
        input.amount > 100000 ||
        note.length > 120
      ) {
        sendJson(response, 400, {
          error:
            "Provide a valid player username or email, 1–100,000 whole credits, and an optional note of up to 120 characters.",
        });
        return true;
      }
      const result = await store.adminAddUserCredits({
        identifier: normalizedLookup,
        amount: input.amount,
        note: note || null,
      });
      if (result.error) {
        sendJson(response, 404, { error: result.error });
        return true;
      }
      sendJson(response, 200, { adjustment: result });
      return true;
    }

    if (request.method === "PUT" && url.pathname === "/api/admin/slot-weights") {
      const input = await readBody(request);
      try {
        sendJson(response, 200, {
          slots: controls.setSlotWeights(input?.weights),
        });
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return true;
    }

    if (request.method === "GET" && url.pathname === "/api/admin/controls") {
      sendJson(response, 200, controls.getAdminConfig());
      return true;
    }

    if (request.method === "PUT" && url.pathname === "/api/admin/game-toggle") {
      const input = await readBody(request);
      try {
        const disabledGames = controls.setGameDisabled(input?.game, input?.disabled);
        broadcastLobbyEvent(
          "game-toggle",
          `${input?.game || "Game"} ${input?.disabled ? "paused" : "enabled"}`,
          "info",
        );
        sendJson(response, 200, { disabledGames });
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return true;
    }

    if (request.method === "PUT" && url.pathname === "/api/admin/maintenance") {
      const input = await readBody(request, 8192);
      const maintenance = controls.setMaintenanceMode(input ?? {});
      broadcastLobbyEvent(
        "maintenance",
        maintenance.enabled
          ? `${maintenance.title}: ${maintenance.message}`
          : "Maintenance mode ended",
        maintenance.enabled ? "critical" : "info",
      );
      sendJson(response, 200, { maintenance });
      return true;
    }

    if (request.method === "PUT" && url.pathname === "/api/admin/banner") {
      const input = await readBody(request, 8192);
      const banner = controls.setWarningBanner(input ?? {});
      if (banner.enabled && banner.text) {
        broadcastLobbyEvent("banner", banner.text, banner.severity || "info");
      } else {
        const io = globalThis.__luckyLoungeIo;
        io?.emit("lobby_config_updated", controls.getPublicLobbyConfig());
      }
      sendJson(response, 200, { banner });
      return true;
    }

    if (request.method === "POST" && url.pathname === "/api/admin/deals") {
      const input = await readBody(request, 8192);
      try {
        const deal = controls.createDeal(input ?? {});
        broadcastLobbyEvent(
          "deal",
          `New deal: ${deal.title}${Number(deal.bonusCredits || 0) > 0 ? ` (+${Number(deal.bonusCredits).toLocaleString()} credits)` : ""}`,
          "info",
        );
        sendJson(response, 201, { deal, deals: controls.getAdminConfig().deals });
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return true;
    }

    if (request.method === "PATCH" && /^\/api\/admin\/deals\/[^/]+$/.test(url.pathname)) {
      const dealId = url.pathname.split("/").pop();
      const input = await readBody(request);
      try {
        const deal = controls.toggleDeal(dealId, input?.active);
        broadcastLobbyEvent(
          "deal",
          `Deal "${deal.title}" ${deal.active ? "activated" : "paused"}`,
          "info",
        );
        sendJson(response, 200, { deal, deals: controls.getAdminConfig().deals });
      } catch (error) {
        sendJson(response, 404, { error: error.message });
      }
      return true;
    }

    if (request.method === "POST" && /^\/api\/admin\/tickets\/[^/]+\/review$/.test(url.pathname)) {
      const parts = url.pathname.split("/");
      const ticketId = parts[parts.length - 2];
      const input = await readBody(request, 8192);
      try {
        const ticket = controls.reviewSupportTicket(ticketId, input ?? {});
        sendJson(response, 200, { ticket, tickets: controls.getAdminConfig().tickets });
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return true;
    }

    if (request.method === "PUT" && url.pathname === "/api/admin/mode") {
      const input = await readBody(request);
      try {
        const mode = controls.setRuntimeMode(input?.mode);
        sendJson(response, 200, { mode, controls: controls.getAdminConfig() });
      } catch (error) {
        sendJson(response, 403, { error: error.message });
      }
      return true;
    }

    sendJson(response, 404, { error: "Admin API route not found." });
    return true;
  };
}

import { createSupportTicket } from "../operator-controls.js";
import { BACCARAT_CHOICES, CRAPS_CHOICES, THREECARD_CHOICES } from "../table-games.js";
import {
  CURRENCY_CONFIG,
  getSlotConfiguration as getSlotConfigDefault,
} from "../rng/slots.js";
import { commandScope } from "../application/game-idempotency.js";

/**
 * HTTP API route handler extracted from src/app.js.
 * Returns true when the request was handled.
 */
export function createApiRoutesHandler({
  slotHeatByScope = new Map(),
  activeSocketCount = 0,
  maxBet: MAX_BET = 100,
  store,
  sessionCookie: SESSION_COOKIE = "lucky_session",
  cookieValue,
  setSessionCookie,
  getOrCreateSession,
  checkRateLimit,
  clientIpKey,
  readJsonBody,
  readJson,
  sendJson,
  getActiveSocketCount,
  getPublicLobbyConfig,
  getSlotConfiguration: getSlotConfigParam,
  normalizeCurrency,
  requestIdFrom,
  playForSession,
  randomBytes,
  normalizeEmail,
  validateCredentials,
  validDisplayName,
  hashPassword,
  verifyPassword,
  loginRateLimitKey,
  publicAccount,
  accountScopeKey = (userId) => (userId ? String(userId).slice(0, 16) : "guest"),
  disconnectSessionSockets = () => {},
  resolveAccountCurrency,
  safeUserError,
  normalizeCountry,
  normalizePreferredCurrency,
  startingBalance: STARTING_BALANCE = 1000,
  dailyReward: DAILY_REWARD = 100,
  achievementsCatalog = [],
}) {
  const readBody = readJsonBody || readJson;
  const getSlotConfiguration = getSlotConfigParam || getSlotConfigDefault;

  return async function handleApiRoutes(request, response, url, storeOverride = store) {
    const activeStore = storeOverride || store;

        if (request.method === "GET" && url.pathname === "/api/health") {
          const database = activeStore.databaseHealth();
          sendJson(response, database.ok ? 200 : 503, {
            ok: database.ok,
            database,
          });
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/lobby-config") {
          sendJson(response, 200, getPublicLobbyConfig());
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/architecture/spec") {
          const database = activeStore.databaseHealth();
          const slots = getSlotConfiguration();
          sendJson(response, 200, {
            capturedAt: new Date().toISOString(),
            runtime: {
              nodeVersion: process.version,
              uptimeSeconds: Math.floor(process.uptime()),
              activeSockets: activeSocketCount,
            },
            database,
            slots,
            routes: [
              { path: "/", name: "Lounge Lobby", kind: "showcase" },
              { path: "/table-room", name: "Table Room", kind: "realtime" },
              { path: "/arcade", name: "Arcade Vault", kind: "multi-theme" },
              { path: "/slots-club", name: "VIP Slots Club", kind: "slots-club" },
              { path: "/architecture", name: "Architecture Studio", kind: "visualizer" },
              { path: "/wallet", name: "Cashier Wallet", kind: "wallet" },
              { path: "/admin", name: "Operator Console", kind: "admin" },
            ],
            engines: [
              { id: "slots", name: "Lucky Slots", transport: "Socket.IO + HTTP", paylines: slots.paylineCount, maxBet: 10 },
              { id: "blackjack", name: "Blackjack", transport: "Stateful Socket.IO", actions: ["hit", "stand", "split", "double"], maxBet: MAX_BET },
              { id: "baccarat", name: "Baccarat", transport: "Socket.IO + HTTP", choices: BACCARAT_CHOICES, maxBet: MAX_BET },
              { id: "poker", name: "Video Poker", transport: "Stateful Socket.IO", actions: ["deal", "hold", "draw"], maxBet: MAX_BET },
              { id: "threecard", name: "Three Card Poker", transport: "Socket.IO + HTTP", choices: THREECARD_CHOICES, maxBet: MAX_BET },
              { id: "roulette", name: "European Roulette", transport: "Socket.IO + HTTP", pockets: 37, maxBet: MAX_BET },
              { id: "craps", name: "Craps", transport: "Socket.IO + HTTP", choices: CRAPS_CHOICES, maxBet: MAX_BET },
              { id: "dice", name: "Dice Roll", transport: "Socket.IO + HTTP", faces: 6, maxBet: MAX_BET },
              { id: "coin", name: "Coin Toss", transport: "Socket.IO + HTTP", sides: 2, maxBet: MAX_BET },
            ],
          });
          return true;
        }

                if (request.method === "POST" && url.pathname === "/api/tickets") {
          const input = await readBody(request);
          try {
            const ticket = createSupportTicket(input ?? {});
            sendJson(response, 201, { ticket, message: "Support ticket received." });
          } catch (error) {
            sendJson(response, 400, { error: error.message });
          }
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/leaderboard") {
          if (
            !checkRateLimit(
              `leaderboard:${request.socket.remoteAddress ?? "unknown"}`,
            )
          ) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return true;
          }
          sendJson(response, 200, { entries: activeStore.leaderboard(10) });
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/state") {
          const session = getOrCreateSession(request, response, activeStore);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return true;
          }
          const statePayload = {
            balance: session.balance,
            maxBet: MAX_BET,
            authenticated: Boolean(session.account),
          };
          if (session.account) {
            statePayload.scopeKey = accountScopeKey(session.userId);
            if (session.account.displayName) {
              statePayload.displayName = session.account.displayName;
            }
            statePayload.country = session.account.country || "US";
            statePayload.preferredCurrency = session.account.preferredCurrency ?? null;
            statePayload.currency = resolveAccountCurrency(session.account);
          }
          sendJson(response, 200, statePayload);
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/slots/progress") {
          const session = getOrCreateSession(request, response, activeStore);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return true;
          }
          const scopeId = commandScope(session);
          sendJson(response, 200, {
            balance: session.balance,
            currencies: CURRENCY_CONFIG,
            ...(session.account
              ? {
                  scopeKey: accountScopeKey(session.userId),
                  country: session.account.country || "US",
                  currency: resolveAccountCurrency(session.account),
                }
              : {}),
            slotProgress: slotHeatByScope.get(scopeId) ?? { streak: 0, freeSpins: 0 },
          });
          return true;
        }

        if (request.method === "GET" && url.pathname === "/api/account") {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session || !session.account) {
            sendJson(response, 200, { authenticated: false });
            return true;
          }
          sendJson(response, 200, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
          });
          return true;
        }

        if (
          url.pathname === "/api/demo-wallet" &&
          ["GET", "POST"].includes(request.method)
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to use the demo wallet.",
            });
            return true;
          }
          if (!checkRateLimit(`demo-wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many demo wallet requests. Please wait a moment.",
            });
            return true;
          }
          if (request.method === "GET") {
            sendJson(response, 200, {
              balance: session.balance,
              transactions: activeStore.demoWalletHistory(session.id),
            });
            return true;
          }
          const input = await readBody(request);
          if (
            !input ||
            !["deposit", "withdrawal"].includes(input.kind) ||
            !["paypal", "bank"].includes(input.method) ||
            !Number.isSafeInteger(input.amount) ||
            input.amount < 1 ||
            input.amount > 10000 ||
            !requestIdFrom(input)
          ) {
            sendJson(response, 400, {
              error:
                "Choose a simulated operation and method, 1–10,000 whole credits, and a valid request ID.",
            });
            return true;
          }
          const result = activeStore.demoWalletTransfer(session.id, input);
          if (result.error) {
            sendJson(response, 409, { error: result.error });
            return true;
          }
          sendJson(response, 200, result);
          return true;
        }

        if (
          request.method === "GET" &&
          url.pathname === "/api/wallet"
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to open your Cashier Wallet.",
            });
            return true;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return true;
          }
          sendJson(response, 200, {
            ...activeStore.walletSummary(session.id),
            currencies: CURRENCY_CONFIG,
            account: publicAccount(session),
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
          });
          return true;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/wallet/methods"
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to link a card or bank account.",
            });
            return true;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return true;
          }
          const input = await readBody(request);
          const type = input?.type;
          const allowedBrands = {
            card: ["Visa", "Mastercard", "Amex"],
            bank: ["Checking", "Savings", "SPEI"],
            paypal: ["PayPal"],
          };
          const brand = typeof input?.brand === "string" ? input.brand.trim() : "";
          const holderName = typeof input?.holderName === "string" ? input.holderName.trim() : "";
          const rawLast4 = typeof input?.last4 === "string" ? input.last4.trim() : "";
          const rawLabel = typeof input?.label === "string" ? input.label.trim() : "";
          const expiry = typeof input?.expiry === "string" ? input.expiry.trim() : "";

          if (!["card", "bank", "paypal"].includes(type)) {
            sendJson(response, 400, { error: "Choose card, bank account, or PayPal." });
            return true;
          }
          if (!allowedBrands[type].includes(brand)) {
            sendJson(response, 400, { error: "Choose a supported card network or bank type." });
            return true;
          }
          if (holderName.length < 2 || holderName.length > 60) {
            sendJson(response, 400, { error: "Enter an account or cardholder name (2–60 characters)." });
            return true;
          }

          let normalizedLast4 = rawLast4;
          let normalizedExpiry = null;
          if (type === "paypal") {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawLast4) || rawLast4.length > 80) {
              sendJson(response, 400, { error: "Enter a valid PayPal email address." });
              return true;
            }
            const [localPart, domain] = rawLast4.split("@");
            const maskedLocal = localPart.length <= 2
              ? `${localPart[0] ?? "*"}••`
              : `${localPart.slice(0, 2)}•••`;
            normalizedLast4 = `${maskedLocal}@${domain}`;
          } else {
            if (!/^\d{4}$/.test(rawLast4)) {
              sendJson(response, 400, {
                error: "Enter only the last 4 digits (never enter a full card or account number).",
              });
              return true;
            }
            if (type === "card") {
              if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
                sendJson(response, 400, { error: "Enter card expiry as MM/YY." });
                return true;
              }
              normalizedExpiry = expiry;
            }
          }

          const label = rawLabel.length >= 2 && rawLabel.length <= 40
            ? rawLabel
            : type === "paypal"
              ? `PayPal (${normalizedLast4})`
              : `${brand} •••• ${normalizedLast4}`;

          const added = activeStore.addPaymentMethod(session.id, {
            methodId: randomBytes(12).toString("hex"),
            type,
            brand,
            label,
            holderName,
            last4: normalizedLast4,
            expiry: normalizedExpiry,
            setDefault: input?.setDefault === true,
          });
          if (added.error) {
            sendJson(response, added.status ?? 400, { error: added.error });
            return true;
          }
          sendJson(response, 201, added);
          return true;
        }

        if (
          request.method === "PATCH" &&
          /^\/api\/wallet\/methods\/[a-f0-9]+\/default$/i.test(url.pathname)
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, { error: "Sign in to manage payment methods." });
            return true;
          }
          const methodId = url.pathname.split("/")[4];
          const updated = activeStore.setDefaultPaymentMethod(session.id, methodId);
          if (updated.error) {
            sendJson(response, updated.status ?? 404, { error: updated.error });
            return true;
          }
          sendJson(response, 200, updated);
          return true;
        }

        if (
          request.method === "DELETE" &&
          /^\/api\/wallet\/methods\/[a-f0-9]+$/i.test(url.pathname)
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, { error: "Sign in to manage payment methods." });
            return true;
          }
          const methodId = url.pathname.split("/").pop();
          const removed = activeStore.deletePaymentMethod(session.id, methodId);
          if (removed.error) {
            sendJson(response, removed.status ?? 404, { error: removed.error });
            return true;
          }
          sendJson(response, 200, removed);
          return true;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/wallet/transfer"
        ) {
          const session = activeStore.get(cookieValue(request, SESSION_COOKIE));
          if (!session?.account) {
            sendJson(response, 401, {
              error: "Sign in to refill or withdraw from your wallet.",
            });
            return true;
          }
          if (!checkRateLimit(`wallet:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many wallet requests. Please wait a moment.",
            });
            return true;
          }
          const input = await readBody(request);
          const kind = input?.kind;
          const amount = input?.amount;
          const currency = normalizeCurrency(input?.currency ?? "USD");
          const methodId = typeof input?.methodId === "string" && input.methodId.trim()
            ? input.methodId.trim()
            : null;
          const methodType = typeof input?.methodType === "string" ? input.methodType.trim() : "";

          if (
            !["deposit", "withdrawal"].includes(kind) ||
            !Number.isSafeInteger(amount) ||
            amount < 1 ||
            amount > 10000 ||
            !requestIdFrom(input)
          ) {
            sendJson(response, 400, {
              error: "Choose deposit or withdrawal, 1–10,000 whole credits, and a valid request ID.",
            });
            return true;
          }
          if (!methodId && !["card", "bank", "paypal"].includes(methodType)) {
            sendJson(response, 400, {
              error: "Select a saved card, bank account, or PayPal destination.",
            });
            return true;
          }

          const fallbackLabels = {
            card: "Instant Card",
            bank: "Bank Transfer",
            paypal: "PayPal",
          };
          const result = activeStore.walletTransfer(session.id, {
            requestId: requestIdFrom(input),
            referenceCode: `LL-${randomBytes(3).toString("hex").toUpperCase()}`,
            kind,
            methodId,
            methodType: methodType || "card",
            methodLabel: fallbackLabels[methodType] ?? "Instant Card",
            amount,
            currency,
          });
          if (result.error) {
            sendJson(response, result.status ?? 409, { error: result.error });
            return true;
          }
          sendJson(response, 200, result);
          return true;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/auth/register"
        ) {
          if (!checkRateLimit(loginRateLimitKey(request))) {
            sendJson(response, 429, {
              error: "Too many account requests. Please wait a moment.",
            });
            return true;
          }
          const input = await readBody(request);
          const validationError = validateCredentials(input ?? {});
          if (validationError) {
            sendJson(response, 400, { error: validationError });
            return true;
          }
          if (!validDisplayName(input.displayName)) {
            sendJson(response, 400, {
              error: "Choose a display name between 3 and 20 characters.",
            });
            return true;
          }
          const anonymousSession = getOrCreateSession(request, response, activeStore);
          if (anonymousSession.account) {
            sendJson(response, 409, { error: "You are already signed in." });
            return true;
          }

          const country = normalizeCountry(input.country, "US");
          const preferredCurrency =
            input.preferredCurrency !== undefined
              ? normalizePreferredCurrency(input.preferredCurrency)
              : null;

          const password = await hashPassword(input.password);
          const sessionId = randomBytes(32).toString("base64url");
          let session;
          try {
            session = activeStore.register({
              anonymousSessionId: anonymousSession.id,
              sessionId,
              userId: randomBytes(16).toString("hex"),
              email: normalizeEmail(input.email),
              passwordSalt: password.salt,
              passwordHash: password.hash,
              displayName: input.displayName.trim(),
              leaderboardOptIn: input.leaderboardOptIn === true,
              country,
              preferredCurrency,
              createdAt: Date.now(),
            });
          } catch (error) {
            const message = safeUserError(error);
            sendJson(response, 409, { error: message });
            return true;
          }
          disconnectSessionSockets(anonymousSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 201, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            currency: resolveAccountCurrency(session.account),
            dailyRewardAvailable: true,
            emailVerified: false,
          });
          return true;
        }

        if (request.method === "POST" && url.pathname === "/api/auth/login") {
          const rateKey = loginRateLimitKey(request);
          if (!checkRateLimit(rateKey)) {
            sendJson(response, 429, {
              error: "Too many account requests. Please wait a moment.",
            });
            return true;
          }
          const input = await readBody(request);
          if (
            !input ||
            typeof input.email !== "string" ||
            typeof input.password !== "string" ||
            input.password.length > 128 ||
            !normalizeEmail(input.email)
          ) {
            sendJson(response, 400, {
              error: "Enter your email and password.",
            });
            return true;
          }
          const loginCountry = normalizeCountry(input.country, null);
          const user = activeStore.getByEmail(normalizeEmail(input.email));
          if (
            !user ||
            !(await verifyPassword(
              input.password,
              user.password_salt,
              user.password_hash,
            ))
          ) {
            sendJson(response, 401, {
              error: "Email or password is incorrect.",
            });
            return true;
          }

          const currentSession = getOrCreateSession(request, response, activeStore);
          const sessionId = randomBytes(32).toString("base64url");
          const session = activeStore.createLoginSession({
            currentSessionId: currentSession.id,
            sessionId,
            userId: user.id,
            country: loginCountry,
            createdAt: Date.now(),
          });
          disconnectSessionSockets(currentSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 200, {
            authenticated: true,
            account: publicAccount(session),
            balance: session.balance,
            currency: resolveAccountCurrency(session.account),
            dailyRewardAvailable:
              session.account.lastDailyRewardDay !==
              new Date().toISOString().slice(0, 10),
            emailVerified: false,
          });
          return true;
        }

        if (request.method === "POST" && url.pathname === "/api/auth/logout") {
          const currentSession = activeStore.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession) {
            sendJson(response, 200, { authenticated: false });
            return true;
          }
          const sessionId = randomBytes(32).toString("base64url");
          const guest = activeStore.createGuestAfterLogout({
            currentSessionId: currentSession.id,
            sessionId,
            balance: STARTING_BALANCE,
            createdAt: Date.now(),
          });
          disconnectSessionSockets(currentSession.id);
          setSessionCookie(request, response, sessionId);
          sendJson(response, 200, {
            authenticated: false,
            balance: guest.balance,
          });
          return true;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/account/profile"
        ) {
          const currentSession = activeStore.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession?.account) {
            sendJson(response, 401, {
              error: "Sign in to update your profile.",
            });
            return true;
          }
          const input = await readBody(request);
          if (
            !validDisplayName(input?.displayName) ||
            typeof input?.leaderboardOptIn !== "boolean"
          ) {
            sendJson(response, 400, {
              error: "Provide a valid display name and leaderboard preference.",
            });
            return true;
          }
          const country =
            input.country !== undefined
              ? normalizeCountry(input.country, currentSession.account.country || "US")
              : undefined;
          const preferredCurrency =
            input.preferredCurrency !== undefined
              ? normalizePreferredCurrency(input.preferredCurrency)
              : undefined;
          try {
            const updated = activeStore.updateProfile(currentSession.id, {
              displayName: input.displayName.trim(),
              leaderboardOptIn: input.leaderboardOptIn,
              country,
              preferredCurrency,
            });
            sendJson(response, 200, {
              account: publicAccount(updated),
              balance: updated.balance,
              currency: resolveAccountCurrency(updated.account),
            });
          } catch (error) {
            const message = safeUserError(error);
            sendJson(response, 409, { error: message });
          }
          return true;
        }

        if (
          request.method === "POST" &&
          url.pathname === "/api/rewards/daily"
        ) {
          const currentSession = activeStore.get(
            cookieValue(request, SESSION_COOKIE),
          );
          if (!currentSession?.account) {
            sendJson(response, 401, {
              error: "Sign in to claim the daily demo-credit grant.",
            });
            return true;
          }
          const reward = activeStore.claimDailyReward(currentSession.id, {
            amount: DAILY_REWARD,
            day: new Date().toISOString().slice(0, 10),
          });
          if (reward.error) {
            sendJson(response, 409, { error: reward.error });
            return true;
          }
          sendJson(response, 200, {
            amount: reward.amount,
            balance: reward.session.balance,
            account: publicAccount(reward.session),
            dailyRewardAvailable: false,
          });
          return true;
        }

        if (request.method === "POST" && url.pathname === "/api/guest/refill") {
          const session = getOrCreateSession(request, response, activeStore);
          if (!checkRateLimit(`guest-refill:${session.id}`)) {
            sendJson(response, 429, {
              error: "Too many demo refill requests. Please wait a moment.",
            });
            return true;
          }
          if (session.account) {
            sendJson(response, 400, {
              error: "Signed-in players use Cashier Wallet or Daily Rewards to add credits.",
            });
            return true;
          }
          if (session.balance >= 100) {
            sendJson(response, 409, {
              error: "Guest demo refills unlock once your demo credits drop below 100.",
            });
            return true;
          }
          const updated = activeStore.resetGuestBalance(session.id, STARTING_BALANCE);
          sendJson(response, 200, {
            balance: updated?.balance ?? STARTING_BALANCE,
            authenticated: false,
          });
          return true;
        }

        if (request.method === "POST" && url.pathname === "/api/play") {
          const session = getOrCreateSession(request, response, activeStore);
          if (!checkRateLimit(session.id)) {
            sendJson(response, 429, {
              error: "Too many requests. Please wait a moment.",
            });
            return true;
          }
          const input = await readBody(request);
          const gameResponse = playForSession(activeStore, session.id, input);
          if (gameResponse.error) {
            sendJson(response, gameResponse.status ?? 400, {
              error: gameResponse.error,
              ...(gameResponse.code ? { code: gameResponse.code } : {}),
            });
            return true;
          }
          sendJson(response, 200, gameResponse);
          return true;
        }

    sendJson(response, 404, { error: "API route not found." });
    return true;
  };
}

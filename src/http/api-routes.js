import {
  assertGamePlayable,
  createSupportTicket,
} from '../operator-controls.js';
import {
  BACCARAT_CHOICES,
  CRAPS_CHOICES,
  THREECARD_CHOICES,
} from '../table-games.js';
import {
  CURRENCY_CONFIG,
  THEMED_SLOT_IDS,
  THEMED_SLOT_MACHINES,
  getSlotCatalogEntries,
  getSlotConfiguration as getSlotConfigDefault,
  getSlotPaylineCount,
  isSlotGameId,
} from '../rng/slots.js';
import { playGame } from '../games.js';
import {
  commandScope,
  hashInstantGameCommand,
} from '../application/game-idempotency.js';
import os from 'node:os';
import { timingSafeEqual } from 'node:crypto';

const HTTP = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

const TIME = {
  MS_PER_SECOND: 1000,
  SECONDS_PER_MINUTE: 60,
  LOCKOUT_MINUTES: 15,
  ISO_DATE_LENGTH: 10,
};

const LOGIN_LOCKOUT_WINDOW_MS =
  TIME.LOCKOUT_MINUTES * TIME.SECONDS_PER_MINUTE * TIME.MS_PER_SECOND;
const FAILED_LOGIN_LIMIT = 5;
const PRUNE_LOGIN_FAILURES_THRESHOLD = 500;
const MIN_ADMIN_TOKEN_LENGTH = 32;

const LIMITS = {
  ACCOUNT_SCOPE_PREFIX: 16,
  MAX_BODY_BYTES: 8192,
  MAX_EMAIL_LENGTH: 254,
  MAX_IDENTIFIER_LENGTH: 254,
  MAX_PASSWORD_LENGTH: 128,
  MIN_DISPLAY_NAME: 3,
  MAX_DISPLAY_NAME: 20,
  MIN_HOLDER_NAME: 2,
  MAX_HOLDER_NAME: 60,
  MAX_PAYPAL_EMAIL_LENGTH: 80,
  PAYPAL_MASK_THRESHOLD: 2,
  PAYPAL_MASK_PREFIX: 2,
  MIN_LABEL_LENGTH: 2,
  MAX_LABEL_LENGTH: 40,
  CARD_LAST4_LENGTH: 4,
  EXPIRY_MONTH_BASE: 10,
  EXPIRY_MAX_MONTH: 12,
  LEADERBOARD_LIMIT: 10,
  MIN_TRANSFER_AMOUNT: 1,
  MAX_TRANSFER_AMOUNT: 10000,
  MIN_SLOT_BET: 1,
  MAX_SLOT_BET: 10,
  GUEST_REFILL_THRESHOLD: 100,
  MAX_IDEMPOTENCY_KEY_LENGTH: 64,
};

const CRYPTO = {
  SESSION_TOKEN_BYTES: 32,
  USER_ID_BYTES: 16,
  PAYMENT_METHOD_ID_BYTES: 12,
  REFERENCE_CODE_BYTES: 3,
  HEX_RADIX: 16,
};

const GAME_SPEC = {
  SLOT_MAX_BET: 10,
  ROULETTE_POCKETS: 37,
  DICE_FACES: 6,
  COIN_SIDES: 2,
};

const SLOT_MANIFEST = {
  DEFAULT_ROWS: 3,
  DEFAULT_PAYLINES: 10,
  FEATURE_MAX_WIN: 500,
  BASE_MAX_WIN: 100,
  WEIGHTED_RTP: 95.5,
  STANDARD_RTP: 96.0,
};

/**
- HTTP API route handler extracted from src/app.js.
- Returns true when the request was handled.
 */
export function createApiRoutesHandler({
  slotHeatByScope = new Map(),
  activeSocketCount: _activeSocketCount = 0,
  maxBet: MAX_BET = LIMITS.GUEST_REFILL_THRESHOLD,
  store,
  sessionCookie: SESSION_COOKIE = 'lucky_session',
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
  normalizeIdentifier,
  validateCredentials,
  validDisplayName,
  hashPassword,
  verifyPassword,
  loginRateLimitKey,
  publicAccount,
  accountScopeKey = (userId) =>
    userId ? String(userId).slice(0, LIMITS.ACCOUNT_SCOPE_PREFIX) : 'guest',
  disconnectSessionSockets = () => {},
  resolveAccountCurrency,
  safeUserError,
  normalizeCountry,
  normalizePreferredCurrency,
  startingBalance: STARTING_BALANCE = TIME.MS_PER_SECOND,
  dailyReward: DAILY_REWARD = LIMITS.GUEST_REFILL_THRESHOLD,
  isDemoWalletEnabled = () => process.env.ENABLE_DEMO_WALLET === 'true',
  withSessionLock = (_sessionId, fn) => fn(),
  achievementsCatalog: _achievementsCatalog = [],
}) {
  void _activeSocketCount;
  void _achievementsCatalog;

  const readBody = readJsonBody || readJson;
  const getSlotConfiguration = getSlotConfigParam || getSlotConfigDefault;
  const normalizeId =
    typeof normalizeIdentifier === 'function'
      ? normalizeIdentifier
      : (value) =>
        typeof value === 'string' ? value.trim().toLowerCase() : '';
  const DUMMY_PASSWORD_SALT = '2f32dbfe1c8f3f14a454bcda6a4fd405';
  const DUMMY_PASSWORD_HASH =
    '256ab2e58269eee66c7d4d98e179892f26ab52327d134a88e2c5dca20aeec038874e4f864b3dbbaadb2eb0a6aadddae52bec443adf11c38bf06570e12dae7f91';

  // Per-account failed-login lockout, alongside the IP-based login rate limit.
  // Keyed by the sign-in identifier (username or email), never by account
  // existence, so an observer cannot distinguish a locked account from an
  // unknown identifier with the same failure history.
  const accountLoginFailures = new Map();
  // normalized identifier -> { count: number, lockedUntil: number }

  function pruneLoginFailures(now = Date.now()) {
    if (accountLoginFailures.size < PRUNE_LOGIN_FAILURES_THRESHOLD) return;
    for (const [key, entry] of accountLoginFailures) {
      const expiredLock = entry.lockedUntil && now >= entry.lockedUntil;
      const staleUnlocks =
        !entry.lockedUntil &&
        now - (entry.updatedAt ?? 0) >= LOGIN_LOCKOUT_WINDOW_MS;
      if (expiredLock || staleUnlocks) {
        accountLoginFailures.delete(key);
      }
    }
  }

  function recordLoginFailure(identifier) {
    const now = Date.now();
    pruneLoginFailures(now);
    const previous = accountLoginFailures.get(identifier);
    const count = (previous?.count ?? 0) + 1;
    const lockedUntil =
      count >= FAILED_LOGIN_LIMIT ? now + LOGIN_LOCKOUT_WINDOW_MS : 0;
    accountLoginFailures.set(identifier, {
      count,
      lockedUntil,
      updatedAt: now,
    });
    return { count, lockedUntil };
  }

  function clearLoginFailures(identifier) {
    accountLoginFailures.delete(identifier);
  }

  function readLoginLockout(identifier) {
    const record = accountLoginFailures.get(identifier);
    if (!record) return null;
    const now = Date.now();
    if (record.lockedUntil && now >= record.lockedUntil) {
      // Lockout window expired: clear the record so the failure count
      // restarts from zero for the next sign-in attempt.
      accountLoginFailures.delete(identifier);
      return null;
    }
    if (!record.lockedUntil) return null;
    return {
      attempts: record.count,
      retryAfterSeconds: Math.ceil(
        (record.lockedUntil - now) / TIME.MS_PER_SECOND,
      ),
      lockedUntil: new Date(record.lockedUntil).toISOString(),
    };
  }

  return async function handleApiRoutes(
    request,
    response,
    url,
    storeOverride = store,
  ) {
    const activeStore = storeOverride || store;

    if (request.method === 'GET' && url.pathname === '/api/health') {
      const rawDatabaseHealth = activeStore.databaseHealth
        ? await activeStore.databaseHealth()
        : { ok: true, driver: 'sqlite' };
      const database =
        rawDatabaseHealth && typeof rawDatabaseHealth === 'object'
          ? rawDatabaseHealth
          : { ok: false, driver: 'postgres' };
      const isAdminRequest = (() => {
        const token = request.headers['x-admin-token'];
        const expected = process.env.ADMIN_TOKEN;
        if (
          typeof token !== 'string' ||
          typeof expected !== 'string' ||
          expected.length < MIN_ADMIN_TOKEN_LENGTH
        ) {
          return false;
        }
        const tokenBuf = Buffer.from(token);
        const expectedBuf = Buffer.from(expected);
        return (
          tokenBuf.length === expectedBuf.length &&
          timingSafeEqual(tokenBuf, expectedBuf)
        );
      })();
      const sessionId =
        typeof cookieValue === 'function'
          ? cookieValue(request, SESSION_COOKIE)
          : null;
      const session = sessionId
        ? activeStore.get
          ? await activeStore.get(sessionId)
          : null
        : null;
      const isAdminSession = Boolean(
        session?.account && session.account.role === 'admin',
      );
      const isAuthenticatedAdmin = isAdminRequest || isAdminSession;

      const base = {
        status: database.ok ? 'ok' : 'degraded',
        timestamp: new Date().toISOString(),
        driver: database.driver ?? 'sqlite',
      };

      if (!isAuthenticatedAdmin) {
        response.writeHead(database.ok ? HTTP.OK : HTTP.SERVICE_UNAVAILABLE, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        response.end(JSON.stringify(base));
        return true;
      }

      const memory = process.memoryUsage();
      let load = null;
      try {
        load = os.loadavg();
      } catch {
        // Ignore unavailable load average on restricted platforms.
      }
      let connectedSockets = 0;
      if (typeof getActiveSocketCount === 'function') {
        try {
          connectedSockets = getActiveSocketCount();
        } catch {
          // Ignore socket counter failures during health probes.
        }
      }
      let diagnostics = database;
      if (typeof activeStore.getHealthDiagnostics === 'function') {
        try {
          const result = await activeStore.getHealthDiagnostics();
          if (result && typeof result === 'object') {
            diagnostics = { ...database, ...result };
          }
        } catch {
          // Ignore diagnostic probe failures so health still responds.
        }
      }
      sendJson(response, database.ok ? HTTP.OK : HTTP.SERVICE_UNAVAILABLE, {
        status: database.ok ? 'ok' : 'degraded',
        timestamp: base.timestamp,
        driver: base.driver,
        database: diagnostics,
        server: {
          uptimeSeconds: Math.floor(process.uptime()),
          nodeVersion: process.version,
          activeSockets: connectedSockets,
          rssBytes: memory.rss,
          heapUsedBytes: memory.heapUsed,
          loadAverage: load,
        },
        ledgerInvariant:
          diagnostics && diagnostics.ledgerInvariant
            ? diagnostics.ledgerInvariant
            : { violations: null },
        capturedAt: new Date().toISOString(),
      });
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/lobby-config') {
      sendJson(response, HTTP.OK, getPublicLobbyConfig());
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/games') {
      const lobbyConfig = getPublicLobbyConfig();
      const maintenance = Boolean(lobbyConfig?.maintenance?.enabled);
      const disabledSet = new Set(lobbyConfig?.disabledGames || []);
      const tables = [
        {
          id: 'blackjack',
          name: 'Blackjack',
          category: 'cards',
          route: '/table-room?game=blackjack',
          directRoute: '/games/blackjack',
          odds: '3:2 Natural',
        },
        {
          id: 'baccarat',
          name: 'Baccarat',
          category: 'cards',
          route: '/table-room?game=baccarat',
          directRoute: '/games/baccarat',
          odds: '8:1 Tie',
        },
        {
          id: 'poker',
          name: 'Video Poker',
          category: 'cards',
          route: '/table-room?game=poker',
          directRoute: '/games/poker',
          odds: '250x Royal',
        },
        {
          id: 'threecard',
          name: 'Three Card Poker',
          category: 'cards',
          route: '/table-room?game=threecard',
          directRoute: '/games/threecard',
          odds: '40:1 Pair Plus',
        },
        {
          id: 'roulette',
          name: 'Roulette',
          category: 'wheel-dice',
          route: '/table-room?game=roulette',
          directRoute: '/games/roulette',
          odds: '35:1 Straight',
        },
        {
          id: 'craps',
          name: 'Craps',
          category: 'wheel-dice',
          route: '/table-room?game=craps',
          directRoute: '/games/craps',
          odds: '30:1 Props',
        },
        {
          id: 'coin',
          name: 'Coin Toss',
          category: 'quick',
          route: '/table-room?game=coin',
          directRoute: '/games/coin',
          odds: '2x',
        },
        {
          id: 'dice',
          name: 'Dice Roll',
          category: 'quick',
          route: '/table-room?game=dice',
          directRoute: '/games/dice',
          odds: '5x',
        },
      ].map((entry) => ({
        ...entry,
        enabled: !maintenance && !disabledSet.has(entry.id),
      }));

      const slots = getSlotCatalogEntries().map((entry) => ({
        id: entry.id,
        playId: entry.playId,
        name: entry.name,
        family: entry.family,
        rows: entry.rows,
        paylines: entry.paylines,
        route: `/slots-club?machine=${entry.id}`,
        directRoute: `/slots/${entry.id}`,
        enabled: !maintenance && !disabledSet.has(entry.playId),
      }));

      sendJson(response, HTTP.OK, {
        routes: {
          lounge: '/',
          games: '/games',
          tableRoom: '/table-room',
          slotsClub: '/slots-club',
        },
        tables,
        slots,
      });
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/architecture/spec') {
      const database = await activeStore.databaseHealth();
      const slots = getSlotConfiguration();
      sendJson(response, HTTP.OK, {
        capturedAt: new Date().toISOString(),
        runtime: {
          nodeVersion: process.version,
          uptimeSeconds: Math.floor(process.uptime()),
          activeSockets:
            typeof getActiveSocketCount === 'function'
              ? getActiveSocketCount()
              : 0,
        },
        database,
        slots,
        routes: [
          { path: '/', name: 'Lounge Lobby', kind: 'showcase' },
          { path: '/table-room', name: 'Table Room', kind: 'realtime' },
          { path: '/arcade', name: 'Arcade Vault', kind: 'multi-theme' },
          { path: '/slots-club', name: 'VIP Slots Club', kind: 'slots-club' },
          { path: '/wallet', name: 'Cashier Wallet', kind: 'wallet' },
          { path: '/admin', name: 'Operator Console', kind: 'admin' },
        ],
        engines: [
          {
            id: 'slots',
            name: 'Lucky Slots',
            transport: 'Socket.IO + HTTP',
            paylines: slots.paylineCount,
            maxBet: GAME_SPEC.SLOT_MAX_BET,
          },
          {
            id: 'blackjack',
            name: 'Blackjack',
            transport: 'Stateful Socket.IO',
            actions: ['hit', 'stand', 'split', 'double'],
            maxBet: MAX_BET,
          },
          {
            id: 'baccarat',
            name: 'Baccarat',
            transport: 'Socket.IO + HTTP',
            choices: BACCARAT_CHOICES,
            maxBet: MAX_BET,
          },
          {
            id: 'poker',
            name: 'Video Poker',
            transport: 'Stateful Socket.IO',
            actions: ['deal', 'hold', 'draw'],
            maxBet: MAX_BET,
          },
          {
            id: 'threecard',
            name: 'Three Card Poker',
            transport: 'Socket.IO + HTTP',
            choices: THREECARD_CHOICES,
            maxBet: MAX_BET,
          },
          {
            id: 'roulette',
            name: 'European Roulette',
            transport: 'Socket.IO + HTTP',
            pockets: GAME_SPEC.ROULETTE_POCKETS,
            maxBet: MAX_BET,
          },
          {
            id: 'craps',
            name: 'Craps',
            transport: 'Socket.IO + HTTP',
            choices: CRAPS_CHOICES,
            maxBet: MAX_BET,
          },
          {
            id: 'dice',
            name: 'Dice Roll',
            transport: 'Socket.IO + HTTP',
            faces: GAME_SPEC.DICE_FACES,
            maxBet: MAX_BET,
          },
          {
            id: 'coin',
            name: 'Coin Toss',
            transport: 'Socket.IO + HTTP',
            sides: GAME_SPEC.COIN_SIDES,
            maxBet: MAX_BET,
          },
        ],
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/tickets') {
      const ipKey =
        typeof clientIpKey === 'function'
          ? clientIpKey(request)
          : (request.socket.remoteAddress ?? 'unknown');
      if (!checkRateLimit(`tickets:${ipKey}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many support requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request, LIMITS.MAX_BODY_BYTES);
      if (
        input?.email !== undefined &&
        input.email !== null &&
        String(input.email).trim() !== ''
      ) {
        const trimmedEmail = String(input.email).trim();
        if (
          trimmedEmail.length > LIMITS.MAX_EMAIL_LENGTH ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
        ) {
          sendJson(response, HTTP.BAD_REQUEST, {
            error: 'Provide a valid email address.',
          });
          return true;
        }
      }
      try {
        const ticket = createSupportTicket(input ?? {});
        sendJson(response, HTTP.CREATED, {
          ticket,
          message: 'Support ticket received.',
        });
      } catch (error) {
        sendJson(response, HTTP.BAD_REQUEST, { error: error.message });
      }
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/leaderboard') {
      const ipKey =
        typeof clientIpKey === 'function'
          ? clientIpKey(request)
          : (request.socket.remoteAddress ?? 'unknown');
      if (!checkRateLimit(`leaderboard:${ipKey}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many requests. Please wait a moment.',
        });
        return true;
      }
      sendJson(response, HTTP.OK, {
        entries: await activeStore.leaderboard(LIMITS.LEADERBOARD_LIMIT),
      });
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/state') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!checkRateLimit(session.id)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many requests. Please wait a moment.',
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
        statePayload.username = session.account.username ?? null;
        statePayload.role = session.account.role || 'user';
        statePayload.country = session.account.country || 'US';
        statePayload.preferredCurrency =
          session.account.preferredCurrency ?? null;
        statePayload.currency = resolveAccountCurrency(session.account);
      }
      sendJson(response, HTTP.OK, statePayload);
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/slots/progress') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!checkRateLimit(session.id)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many requests. Please wait a moment.',
        });
        return true;
      }
      const scopeId = commandScope(session);
      sendJson(response, HTTP.OK, {
        balance: session.balance,
        currencies: CURRENCY_CONFIG,
        ...(session.account
          ? {
            scopeKey: accountScopeKey(session.userId),
            country: session.account.country || 'US',
            currency: resolveAccountCurrency(session.account),
          }
          : {}),
        slotProgress: slotHeatByScope.get(scopeId) ?? {
          streak: 0,
          freeSpins: 0,
          machineStates: {},
        },
      });
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/account') {
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session || !session.account) {
        sendJson(response, HTTP.OK, { authenticated: false });
        return true;
      }
      sendJson(response, HTTP.OK, {
        authenticated: true,
        account: publicAccount(session),
        balance: session.balance,
        dailyRewardAvailable:
          session.account.lastDailyRewardDay !==
          new Date().toISOString().slice(0, TIME.ISO_DATE_LENGTH),
      });
      return true;
    }

    if (
      url.pathname === '/api/demo-wallet' &&
      ['GET', 'POST'].includes(request.method)
    ) {
      if (process.env.NODE_ENV === 'production' && !isDemoWalletEnabled()) {
        sendJson(response, HTTP.FORBIDDEN, {
          error: 'Simulated demo wallet endpoints are disabled in production.',
        });
        return true;
      }
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to use the demo wallet.',
        });
        return true;
      }
      if (!checkRateLimit(`demo-wallet:${session.id}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many demo wallet requests. Please wait a moment.',
        });
        return true;
      }
      if (request.method === 'GET') {
        sendJson(response, HTTP.OK, {
          balance: session.balance,
          transactions: await activeStore.demoWalletHistory(session.id),
        });
        return true;
      }
      const input = await readBody(request);
      if (
        !input ||
        !['deposit', 'withdrawal'].includes(input.kind) ||
        !['paypal', 'bank'].includes(input.method) ||
        !Number.isSafeInteger(input.amount) ||
        input.amount < LIMITS.MIN_TRANSFER_AMOUNT ||
        input.amount > LIMITS.MAX_TRANSFER_AMOUNT ||
        !requestIdFrom(input)
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error:
            'Choose a simulated operation and method, 1–10,000 whole credits, and a valid request ID.',
        });
        return true;
      }
      const result = await withSessionLock(
        session.id,
        () =>
          activeStore.demoWalletTransfer(session.id, {
            requestId: requestIdFrom(input),
            kind: input.kind,
            method: input.method,
            amount: input.amount,
          }),
        activeStore,
      );
      if (result.error) {
        sendJson(response, HTTP.CONFLICT, { error: result.error });
        return true;
      }
      sendJson(response, HTTP.OK, result);
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/wallet') {
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to open your Cashier Wallet.',
        });
        return true;
      }
      if (!checkRateLimit(`wallet:${session.id}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many wallet requests. Please wait a moment.',
        });
        return true;
      }
      sendJson(response, HTTP.OK, {
        ...(await activeStore.walletSummary(session.id)),
        currencies: CURRENCY_CONFIG,
        account: publicAccount(session),
        dailyRewardAvailable:
          session.account.lastDailyRewardDay !==
          new Date().toISOString().slice(0, TIME.ISO_DATE_LENGTH),
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/wallet/methods') {
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to link a card or bank account.',
        });
        return true;
      }
      if (!checkRateLimit(`wallet:${session.id}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many wallet requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const type = input?.type;
      const allowedBrands = {
        card: ['Visa', 'Mastercard', 'Amex'],
        bank: ['Checking', 'Savings', 'SPEI'],
        paypal: ['PayPal'],
      };
      const brand = typeof input?.brand === 'string' ? input.brand.trim() : '';
      const holderName =
        typeof input?.holderName === 'string' ? input.holderName.trim() : '';
      const rawLast4 =
        typeof input?.last4 === 'string' ? input.last4.trim() : '';
      const rawLabel =
        typeof input?.label === 'string' ? input.label.trim() : '';
      const expiry =
        typeof input?.expiry === 'string' ? input.expiry.trim() : '';

      if (!['card', 'bank', 'paypal'].includes(type)) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Choose card, bank account, or PayPal.',
        });
        return true;
      }
      if (!allowedBrands[type].includes(brand)) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Choose a supported card network or bank type.',
        });
        return true;
      }
      if (
        holderName.length < LIMITS.MIN_HOLDER_NAME ||
        holderName.length > LIMITS.MAX_HOLDER_NAME
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Enter an account or cardholder name (2–60 characters).',
        });
        return true;
      }

      let normalizedLast4 = rawLast4;
      let normalizedExpiry = null;
      if (type === 'paypal') {
        if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawLast4) ||
          rawLast4.length > LIMITS.MAX_PAYPAL_EMAIL_LENGTH
        ) {
          sendJson(response, HTTP.BAD_REQUEST, {
            error: 'Enter a valid PayPal email address.',
          });
          return true;
        }
        const [localPart, domain] = rawLast4.split('@');
        const maskedLocal =
          localPart.length <= LIMITS.PAYPAL_MASK_THRESHOLD
            ? `${localPart[0] ?? '*'}••`
            : `${localPart.slice(0, LIMITS.PAYPAL_MASK_PREFIX)}•••`;
        normalizedLast4 = `${maskedLocal}@${domain}`;
      } else {
        if (!/^\d{4}$/.test(rawLast4)) {
          sendJson(response, HTTP.BAD_REQUEST, {
            error:
              'Enter only the last 4 digits (never enter a full card or account number).',
          });
          return true;
        }
        if (type === 'card') {
          const expiryMatch = /^(0[1-9]|1[0-2])\/\d{2}$/.exec(expiry);
          const expiryMonth = expiryMatch
            ? Number.parseInt(expiryMatch[1], LIMITS.EXPIRY_MONTH_BASE)
            : 0;
          if (
            !expiryMatch ||
            expiryMonth < LIMITS.MIN_TRANSFER_AMOUNT ||
            expiryMonth > LIMITS.EXPIRY_MAX_MONTH
          ) {
            sendJson(response, HTTP.BAD_REQUEST, {
              error: 'Enter card expiry as MM/YY.',
            });
            return true;
          }
          normalizedExpiry = expiry;
        }
      }

      const label =
        rawLabel.length >= LIMITS.MIN_LABEL_LENGTH &&
        rawLabel.length <= LIMITS.MAX_LABEL_LENGTH
          ? rawLabel
          : type === 'paypal'
            ? `PayPal (${normalizedLast4})`
            : `${brand} •••• ${normalizedLast4}`;

      const added = await activeStore.addPaymentMethod(session.id, {
        methodId: randomBytes(CRYPTO.PAYMENT_METHOD_ID_BYTES).toString('hex'),
        type,
        brand,
        label,
        holderName,
        last4: normalizedLast4,
        expiry: normalizedExpiry,
        setDefault: input?.setDefault === true,
      });
      if (added.error) {
        sendJson(response, added.status ?? HTTP.BAD_REQUEST, {
          error: added.error,
        });
        return true;
      }
      sendJson(response, HTTP.CREATED, added);
      return true;
    }

    if (
      request.method === 'PATCH' &&
      /^\/api\/wallet\/methods\/[a-f0-9]+\/default$/i.test(url.pathname)
    ) {
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to manage payment methods.',
        });
        return true;
      }
      const methodId = url.pathname.split('/')[LIMITS.CARD_LAST4_LENGTH];
      const updated = await activeStore.setDefaultPaymentMethod(
        session.id,
        methodId,
      );
      if (updated.error) {
        sendJson(response, updated.status ?? HTTP.NOT_FOUND, {
          error: updated.error,
        });
        return true;
      }
      sendJson(response, HTTP.OK, updated);
      return true;
    }

    if (
      request.method === 'DELETE' &&
      /^\/api\/wallet\/methods\/[a-f0-9]+$/i.test(url.pathname)
    ) {
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to manage payment methods.',
        });
        return true;
      }
      const methodId = url.pathname.split('/').pop();
      const removed = await activeStore.deletePaymentMethod(
        session.id,
        methodId,
      );
      if (removed.error) {
        sendJson(response, removed.status ?? HTTP.NOT_FOUND, {
          error: removed.error,
        });
        return true;
      }
      sendJson(response, HTTP.OK, removed);
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/wallet/transfer') {
      if (process.env.NODE_ENV === 'production' && !isDemoWalletEnabled()) {
        sendJson(response, HTTP.FORBIDDEN, {
          error: 'Simulated wallet transfers are disabled in production.',
        });
        return true;
      }
      const session = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!session?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to refill or withdraw from your wallet.',
        });
        return true;
      }
      if (!checkRateLimit(`wallet:${session.id}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many wallet requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const kind = input?.kind;
      const amount = input?.amount;
      const currency = normalizeCurrency(input?.currency ?? 'USD');
      const methodId =
        typeof input?.methodId === 'string' && input.methodId.trim()
          ? input.methodId.trim()
          : null;
      const methodType =
        typeof input?.methodType === 'string' ? input.methodType.trim() : '';

      if (
        !['deposit', 'withdrawal'].includes(kind) ||
        !Number.isSafeInteger(amount) ||
        amount < LIMITS.MIN_TRANSFER_AMOUNT ||
        amount > LIMITS.MAX_TRANSFER_AMOUNT ||
        !requestIdFrom(input)
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error:
            'Choose deposit or withdrawal, 1–10,000 whole credits, and a valid request ID.',
        });
        return true;
      }
      if (!methodId && !['card', 'bank', 'paypal'].includes(methodType)) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Select a saved card, bank account, or PayPal destination.',
        });
        return true;
      }

      const fallbackLabels = {
        card: 'Instant Card',
        bank: 'Bank Transfer',
        paypal: 'PayPal',
      };
      const result = await withSessionLock(
        session.id,
        () =>
          activeStore.walletTransfer(session.id, {
            requestId: requestIdFrom(input),
            referenceCode: `LL-${randomBytes(CRYPTO.REFERENCE_CODE_BYTES).toString('hex').toUpperCase()}`,
            kind,
            methodId,
            methodType: methodType || 'card',
            methodLabel: fallbackLabels[methodType] ?? 'Instant Card',
            amount,
            currency,
          }),
        activeStore,
      );
      if (result.error) {
        sendJson(response, result.status ?? HTTP.CONFLICT, {
          error: result.error,
        });
        return true;
      }
      sendJson(response, HTTP.OK, result);
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/register') {
      if (!checkRateLimit(loginRateLimitKey(request))) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many account requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const validationError = validateCredentials(input ?? {});
      if (validationError) {
        sendJson(response, HTTP.BAD_REQUEST, { error: validationError });
        return true;
      }
      if (!validDisplayName(input.displayName)) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Choose a display name between 3 and 20 characters.',
        });
        return true;
      }
      const anonymousSession = await getOrCreateSession(
        request,
        response,
        activeStore,
      );
      if (anonymousSession.account) {
        sendJson(response, HTTP.CONFLICT, {
          error: 'You are already signed in.',
        });
        return true;
      }

      const country = normalizeCountry(input.country, 'US');
      const preferredCurrency =
        input.preferredCurrency !== undefined
          ? normalizePreferredCurrency(input.preferredCurrency)
          : null;

      const password = await hashPassword(input.password);
      const sessionId = randomBytes(CRYPTO.SESSION_TOKEN_BYTES).toString(
        'base64url',
      );
      const normalizedUsername =
        typeof input.username === 'string' && input.username.trim()
          ? input.username.trim().toLowerCase()
          : null;
      let session;
      try {
        session = await activeStore.register({
          anonymousSessionId: anonymousSession.id,
          sessionId,
          userId: randomBytes(CRYPTO.USER_ID_BYTES).toString('hex'),
          email: normalizeEmail(input.email),
          username: normalizedUsername,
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
        sendJson(response, HTTP.CONFLICT, { error: message });
        return true;
      }
      disconnectSessionSockets(anonymousSession.id);
      setSessionCookie(request, response, sessionId);
      sendJson(response, HTTP.CREATED, {
        authenticated: true,
        account: publicAccount(session),
        balance: session.balance,
        currency: resolveAccountCurrency(session.account),
        dailyRewardAvailable: true,
        emailVerified: false,
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/login') {
      const rateKey = loginRateLimitKey(request);
      if (!checkRateLimit(rateKey)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many account requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const rawIdentifier =
        typeof input?.identifier === 'string'
          ? input.identifier
          : typeof input?.email === 'string'
            ? input.email
            : input?.username;
      const normalizedId = normalizeId(rawIdentifier);
      if (
        !input ||
        !normalizedId ||
        normalizedId.length > LIMITS.MAX_IDENTIFIER_LENGTH ||
        typeof input.password !== 'string' ||
        input.password.length < LIMITS.MIN_TRANSFER_AMOUNT ||
        input.password.length > LIMITS.MAX_PASSWORD_LENGTH
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Enter your username or email and password.',
        });
        return true;
      }
      const lockout = readLoginLockout(normalizedId);
      if (lockout) {
        const retryAfter = String(lockout.retryAfterSeconds);
        response.setHeader('Retry-After', retryAfter);
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error:
            'Too many failed sign-in attempts for this username or email. Please try again later.',
          code: 'account_locked',
          attempts: lockout.attempts,
          retryAfterSeconds: lockout.retryAfterSeconds,
          lockedUntil: lockout.lockedUntil,
        });
        return true;
      }

      const loginCountry = normalizeCountry(input.country, null);
      const user =
        typeof activeStore.getByIdentifier === 'function'
          ? await activeStore.getByIdentifier(normalizedId)
          : await activeStore.getByEmail(normalizedId);
      const verified = user
        ? await verifyPassword(
          input.password,
          user.password_salt,
          user.password_hash,
        )
        : await verifyPassword(
          input.password,
          DUMMY_PASSWORD_SALT,
          DUMMY_PASSWORD_HASH,
        ).then(() => false);
      if (!user || !verified) {
        const { count, lockedUntil } = recordLoginFailure(normalizedId);
        if (count >= FAILED_LOGIN_LIMIT) {
          const retryAfter = String(
            Math.ceil((lockedUntil - Date.now()) / TIME.MS_PER_SECOND),
          );
          response.setHeader('Retry-After', retryAfter);
          sendJson(response, HTTP.TOO_MANY_REQUESTS, {
            error:
              'Too many failed sign-in attempts for this username or email. Please try again later.',
            code: 'account_locked',
            attempts: count,
            retryAfterSeconds: Number(retryAfter),
            lockedUntil: new Date(lockedUntil).toISOString(),
          });
          return true;
        }
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Invalid username/email or password.',
        });
        return true;
      }

      clearLoginFailures(normalizedId);
      const currentSession = await getOrCreateSession(
        request,
        response,
        activeStore,
      );
      const sessionId = randomBytes(CRYPTO.SESSION_TOKEN_BYTES).toString(
        'base64url',
      );
      const session = await activeStore.createLoginSession({
        currentSessionId: currentSession.id,
        sessionId,
        userId: user.id,
        country: loginCountry,
        createdAt: Date.now(),
      });
      disconnectSessionSockets(currentSession.id);
      setSessionCookie(request, response, sessionId);
      sendJson(response, HTTP.OK, {
        authenticated: true,
        account: publicAccount(session),
        balance: session.balance,
        currency: resolveAccountCurrency(session.account),
        dailyRewardAvailable:
          session.account.lastDailyRewardDay !==
          new Date().toISOString().slice(0, TIME.ISO_DATE_LENGTH),
        emailVerified: false,
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/auth/logout') {
      const currentSession = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!currentSession) {
        sendJson(response, HTTP.OK, { authenticated: false });
        return true;
      }
      const sessionId = randomBytes(CRYPTO.SESSION_TOKEN_BYTES).toString(
        'base64url',
      );
      const guest = await activeStore.createGuestAfterLogout({
        currentSessionId: currentSession.id,
        sessionId,
        balance: STARTING_BALANCE,
        createdAt: Date.now(),
      });
      disconnectSessionSockets(currentSession.id);
      setSessionCookie(request, response, sessionId);
      sendJson(response, HTTP.OK, {
        authenticated: false,
        balance: guest.balance,
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/account/profile') {
      const currentSession = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!currentSession?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to update your profile.',
        });
        return true;
      }
      const input = await readBody(request);
      if (
        !validDisplayName(input?.displayName) ||
        typeof input?.leaderboardOptIn !== 'boolean'
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Provide a valid display name and leaderboard preference.',
        });
        return true;
      }
      const country =
        input.country !== undefined
          ? normalizeCountry(
            input.country,
            currentSession.account.country || 'US',
          )
          : undefined;
      const preferredCurrency =
        input.preferredCurrency !== undefined
          ? normalizePreferredCurrency(input.preferredCurrency)
          : undefined;
      try {
        const updated = await activeStore.updateProfile(currentSession.id, {
          displayName: input.displayName.trim(),
          leaderboardOptIn: input.leaderboardOptIn,
          country,
          preferredCurrency,
        });
        sendJson(response, HTTP.OK, {
          account: publicAccount(updated),
          balance: updated.balance,
          currency: resolveAccountCurrency(updated.account),
        });
      } catch (error) {
        const message = safeUserError(error);
        sendJson(response, HTTP.CONFLICT, { error: message });
      }
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/rewards/daily') {
      const currentSession = await activeStore.get(
        cookieValue(request, SESSION_COOKIE),
      );
      if (!currentSession?.account) {
        sendJson(response, HTTP.UNAUTHORIZED, {
          error: 'Sign in to claim the daily demo-credit grant.',
        });
        return true;
      }
      const reward = await withSessionLock(
        currentSession.id,
        () =>
          activeStore.claimDailyReward(currentSession.id, {
            amount: DAILY_REWARD,
            day: new Date().toISOString().slice(0, TIME.ISO_DATE_LENGTH),
          }),
        activeStore,
      );
      if (reward.error) {
        sendJson(response, HTTP.CONFLICT, { error: reward.error });
        return true;
      }
      sendJson(response, HTTP.OK, {
        amount: reward.amount,
        balance: reward.session.balance,
        account: publicAccount(reward.session),
        dailyRewardAvailable: false,
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/guest/refill') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!checkRateLimit(`guest-refill:${session.id}`)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many demo refill requests. Please wait a moment.',
        });
        return true;
      }
      const outcome = await withSessionLock(
        session.id,
        async () => {
          const current =
            (await Promise.resolve(activeStore.get(session.id))) ?? session;
          if (current.account) {
            return {
              status: HTTP.BAD_REQUEST,
              error:
                'Signed-in players use Cashier Wallet or Daily Rewards to add credits.',
            };
          }
          if (current.balance >= LIMITS.GUEST_REFILL_THRESHOLD) {
            return {
              status: HTTP.CONFLICT,
              error:
                'Guest demo refills unlock once your demo credits drop below 100.',
            };
          }
          const updated = await activeStore.resetGuestBalance(
            current.id,
            STARTING_BALANCE,
          );
          return {
            status: HTTP.OK,
            balance: updated?.balance ?? STARTING_BALANCE,
            authenticated: false,
          };
        },
        activeStore,
      );
      if (outcome.error) {
        sendJson(response, outcome.status, { error: outcome.error });
        return true;
      }
      sendJson(response, HTTP.OK, {
        balance: outcome.balance,
        authenticated: outcome.authenticated,
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/spin') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!checkRateLimit(session.id)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const gameId =
        typeof input?.gameId === 'string'
          ? input.gameId
          : typeof input?.game === 'string'
            ? input.game
            : null;
      const bet = input?.bet;
      const idempotencyKey =
        typeof input?.idempotencyKey === 'string' &&
        new RegExp(`^[\\w-]{1,${LIMITS.MAX_IDEMPOTENCY_KEY_LENGTH}}$`).test(
          input.idempotencyKey,
        )
          ? input.idempotencyKey
          : null;
      if (!gameId || !isSlotGameId(gameId)) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Choose a valid slot game.',
        });
        return true;
      }
      if (
        !Number.isSafeInteger(bet) ||
        bet < LIMITS.MIN_SLOT_BET ||
        bet > LIMITS.MAX_SLOT_BET
      ) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Slot line bet must be a whole number from 1 to 10 credits.',
        });
        return true;
      }
      if (!idempotencyKey) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Provide a valid idempotencyKey for this spin.',
        });
        return true;
      }
      const playable = assertGamePlayable(gameId);
      if (!playable.ok) {
        sendJson(response, playable.status ?? HTTP.SERVICE_UNAVAILABLE, {
          error: playable.error,
        });
        return true;
      }
      const payloadHash = hashInstantGameCommand({
        game: gameId,
        bet,
        idempotencyKey,
      });
      const paylineCount = getSlotPaylineCount(gameId);
      const totalBet = bet * paylineCount;
      const spinResponse = await withSessionLock(
        session.id,
        async () => {
          const currentSession = (await activeStore.get(session.id)) ?? null;
          if (!currentSession) {
            return {
              error:
                'Game session is invalid. Reload the page to start a new one.',
              status: HTTP.UNAUTHORIZED,
            };
          }
          const scopeId = commandScope(currentSession);
          if (typeof activeStore.getSlotSpinByIdempotency === 'function') {
            const prior = await activeStore.getSlotSpinByIdempotency(
              scopeId,
              idempotencyKey,
            );
            if (prior) return { ...prior, __replayed: true };
          }
          if (currentSession.blackjack) {
            return {
              error: 'Finish your current blackjack hand first.',
              status: HTTP.CONFLICT,
            };
          }
          if (currentSession.poker) {
            return {
              error: 'Finish your current video poker hand first.',
              status: HTTP.CONFLICT,
            };
          }
          const slotSession =
            typeof activeStore.getSlotSession === 'function'
              ? await activeStore.getSlotSession(scopeId)
              : null;
          const machineState = slotSession?.frozenWilds
            ? { frozenWilds: slotSession.frozenWilds }
            : null;
          const freeSpinsLeft = slotSession?.freeSpinsLeft ?? 0;
          const usingFreeSpin = freeSpinsLeft > 0;
          if (currentSession.balance < totalBet && !usingFreeSpin) {
            return {
              error: `Your total slot wager across ${paylineCount} paylines cannot exceed your balance.`,
              status: HTTP.BAD_REQUEST,
            };
          }
          const { payout, result } = playGame({
            game: gameId,
            bet,
            useFreeSpin: usingFreeSpin,
            machineState,
          });
          const isThemedSlot = THEMED_SLOT_IDS.includes(gameId);
          const won = payout > (usingFreeSpin ? 0 : totalBet);
          const newBalance =
            currentSession.balance - (usingFreeSpin ? 0 : totalBet) + payout;
          if (!Number.isSafeInteger(newBalance) || newBalance < 0) {
            return {
              error: 'The resulting balance is invalid.',
              status: HTTP.CONFLICT,
            };
          }
          let nextFreeSpins = freeSpinsLeft;
          let nextFrozenWilds = machineState?.frozenWilds ?? null;
          let pendingWin = 0;
          if (isThemedSlot) {
            nextFreeSpins = Math.max(
              0,
              nextFreeSpins -
                (usingFreeSpin ? 1 : 0) +
                (result?.freeSpinsAwarded || 0),
            );
            if (Array.isArray(result?.nextFrozenWilds))
              nextFrozenWilds = result.nextFrozenWilds;
            pendingWin = nextFreeSpins > 0 ? payout : 0;
          }
          const gameResult = {
            game: gameId,
            won,
            patternBonus:
              isSlotGameId(gameId) &&
              Array.isArray(result?.bonusLines) &&
              result.bonusLines.length > 0,
          };
          const saved =
            typeof activeStore.recordGame === 'function'
              ? await activeStore.recordGame(currentSession.id, {
                balance: newBalance,
                blackjack: null,
                gameResult,
              })
              : null;
          if (typeof activeStore.saveSlotSession === 'function') {
            await activeStore.saveSlotSession({
              scopeId,
              gameId,
              activeGameId: gameId,
              freeSpinsLeft: nextFreeSpins,
              frozenWilds: nextFrozenWilds,
              pendingWin,
            });
          }
          let spinRecord;
          if (typeof activeStore.recordSpin === 'function') {
            spinRecord = await activeStore.recordSpin({
              scopeId,
              gameId,
              bet,
              payout,
              balanceAfter: newBalance,
              grid: result?.reels ?? [],
              winLines: result?.paylines ?? [],
              bonusState:
                result?.freeSpinsAwarded > 0 || result?.scatterCount > 0
                  ? {
                    freeSpinsAwarded: result.freeSpinsAwarded || 0,
                    scatterCount: result.scatterCount || 0,
                    scatterPayout: result.scatterPayout || 0,
                    freeSpinMultiplier: result.freeSpinMultiplier || 1,
                    trigger: result.freeSpinsAwarded > 0 ? 'freespins' : null,
                  }
                  : null,
              frozenWilds: nextFrozenWilds,
              freeSpinsLeft: nextFreeSpins,
              idempotencyKey,
            });
          }
          const responsePayload = {
            spinId: spinRecord?.spinId ?? '',
            grid: result?.reels ?? [],
            winLines: result?.paylines ?? [],
            totalWin: payout,
            bonusState: {
              freeSpinsLeft: nextFreeSpins,
              frozenWilds: nextFrozenWilds,
              pendingWin,
              freeSpinsAwarded: result?.freeSpinsAwarded || 0,
              scatterCount: result?.scatterCount || 0,
              scatterPayout: result?.scatterPayout || 0,
            },
            newBalance,
          };
          if (typeof activeStore.saveGameReceipt === 'function') {
            await activeStore.saveGameReceipt({
              scopeId,
              requestId: idempotencyKey,
              commandType: `instant-game:spin:${gameId}`,
              payloadHash,
              response: responsePayload,
              createdAt: Date.now(),
            });
          }
          return {
            ...responsePayload,
            __replayed: false,
            __internal_session: saved?.session,
          };
        },
        activeStore,
      );
      if (spinResponse.__replayed) {
        sendJson(response, HTTP.OK, {
          spinId: spinResponse.spinId,
          grid: spinResponse.grid,
          winLines: spinResponse.winLines,
          totalWin: spinResponse.totalWin,
          bonusState: spinResponse.bonusState,
          newBalance: spinResponse.newBalance,
          replayed: true,
        });
        return true;
      }
      if (spinResponse.error) {
        sendJson(response, spinResponse.status ?? HTTP.BAD_REQUEST, {
          error: spinResponse.error,
        });
        return true;
      }
      sendJson(response, HTTP.OK, {
        spinId: spinResponse.spinId,
        grid: spinResponse.grid,
        winLines: spinResponse.winLines,
        totalWin: spinResponse.totalWin,
        bonusState: spinResponse.bonusState,
        newBalance: spinResponse.newBalance,
      });
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/games/registry') {
      sendJson(response, HTTP.OK, getSlotCatalogEntries());
      return true;
    }

    if (request.method === 'GET' && url.pathname === '/api/slots/manifest') {
      const gameId = url.searchParams.get('gameId');
      if (!gameId) {
        sendJson(response, HTTP.BAD_REQUEST, {
          error: 'Provide a gameId query parameter.',
        });
        return true;
      }
      const slot = Object.prototype.hasOwnProperty.call(
        THEMED_SLOT_MACHINES,
        gameId,
      )
        ? THEMED_SLOT_MACHINES[gameId]
        : null;
      if (!slot) {
        sendJson(response, HTTP.NOT_FOUND, {
          error: 'Slot machine not found.',
        });
        return true;
      }
      // Build manifest: minified config for client-side loader.
      const manifest = {
        id: slot.id,
        gameId: slot.id,
        name: slot.name,
        theme: slot.theme,
        rows: slot.rows ?? SLOT_MANIFEST.DEFAULT_ROWS,
        paylineCount: slot.paylineCount ?? SLOT_MANIFEST.DEFAULT_PAYLINES,
        features: slot.features || [],
        volatility: slot.category
          ? slot.category === 'NEON' || slot.category === 'variance'
            ? 'High'
            : 'Medium'
          : 'Low',
        maxWin: slot.maxFeatureMultiplier
          ? SLOT_MANIFEST.FEATURE_MAX_WIN
          : SLOT_MANIFEST.BASE_MAX_WIN,
        rtp: slot.weights
          ? SLOT_MANIFEST.WEIGHTED_RTP
          : SLOT_MANIFEST.STANDARD_RTP,
        scatterSymbol: slot.scatterSymbol ?? 'scatter',
        wildSymbol: slot.wildSymbol ?? 'wild',
        defaultWildTarget: slot.defaultWildTarget ?? 'wild',
      };
      sendJson(response, HTTP.OK, manifest);
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/session/exit') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!session) {
        sendJson(response, HTTP.OK, { ok: true });
        return true;
      }
      const gameState =
        typeof activeStore.getSlotSession === 'function'
          ? await activeStore.getSlotSession(commandScope(session))
          : null;
      sendJson(response, HTTP.OK, {
        ok: true,
        savedBalance: session.balance,
        gameState,
        persisted: Boolean(gameState),
      });
      return true;
    }

    if (request.method === 'POST' && url.pathname === '/api/play') {
      const session = await getOrCreateSession(request, response, activeStore);
      if (!checkRateLimit(session.id)) {
        sendJson(response, HTTP.TOO_MANY_REQUESTS, {
          error: 'Too many requests. Please wait a moment.',
        });
        return true;
      }
      const input = await readBody(request);
      const gameResponse = await withSessionLock(
        session.id,
        () => playForSession(activeStore, session.id, input),
        activeStore,
      );
      if (gameResponse.error) {
        sendJson(response, gameResponse.status ?? HTTP.BAD_REQUEST, {
          error: gameResponse.error,
          ...(gameResponse.code ? { code: gameResponse.code } : {}),
        });
        return true;
      }
      sendJson(response, HTTP.OK, gameResponse);
      return true;
    }

    sendJson(response, HTTP.NOT_FOUND, { error: 'API route not found.' });
    return true;
  };
}

(() => {
  const CURRENCY_KEY = "lucky_lounge_currency";
  const LEGACY_SLOTS_KEY = "lucky_slots_currency";
  const LEGACY_ROOM_KEY = "lucky-lounge-currency";
  const SYNC_EVENT_KEY = "lucky_lounge_sync_ts";
  const AUTH_EVENT_KEY = "lucky_lounge_auth_ts";
  const RATES = {
    USD: { code: "USD", symbol: "$", rate: 0.25, label: "USD ($)" },
    MXN: { code: "MXN", symbol: "$", rate: 5.0, label: "MXN ($)" },
  };

  const subscribers = new Set();
  let lastBalance = null;
  let inFlightRefresh = null;
  let authState = {
    known: false,
    authenticated: false,
    scopeKey: "guest",
    displayName: null,
    country: null,
    preferredCurrency: null,
  };

  function normalizeMode(value) {
    const raw = String(value || "").trim().toLowerCase();
    if (raw === "mxn") return "MXN";
    if (raw === "usd") return "USD";
    if (raw === "credits") return "credits";
    return null;
  }

  function localeDefaultCurrency() {
    try {
      const lang = String(navigator.language || "").toLowerCase();
      if (lang.startsWith("es-mx")) return "MXN";
    } catch {
      // Ignore navigator restrictions.
    }
    return "USD";
  }

  function readInitialCurrency() {
    try {
      const canonical = normalizeMode(window.localStorage.getItem(CURRENCY_KEY));
      if (canonical) return canonical;
      const legacySlots = normalizeMode(window.localStorage.getItem(LEGACY_SLOTS_KEY));
      if (legacySlots) return legacySlots;
      const legacyRoom = normalizeMode(window.localStorage.getItem(LEGACY_ROOM_KEY));
      if (legacyRoom) return legacyRoom;
    } catch {
      // Ignore storage access restrictions.
    }
    return localeDefaultCurrency();
  }

  let activeCurrency = readInitialCurrency();

  function persistCurrency(mode) {
    try {
      window.localStorage.setItem(CURRENCY_KEY, mode);
      window.localStorage.setItem(LEGACY_ROOM_KEY, mode.toLowerCase());
      if (mode === "USD" || mode === "MXN") {
        window.localStorage.setItem(LEGACY_SLOTS_KEY, mode);
      }
    } catch {
      // Ignore storage access restrictions.
    }
  }

  function formatMoney(credits, mode = activeCurrency) {
    const safeCredits = Number.isFinite(Number(credits)) ? Number(credits) : 0;
    const resolved = normalizeMode(mode) || "USD";
    if (resolved === "credits") {
      return `${Math.round(safeCredits).toLocaleString("en-US")} cr`;
    }
    const cfg = RATES[resolved] || RATES.USD;
    const value = Math.round(safeCredits * cfg.rate * 100) / 100;
    const sign = value < 0 ? "-" : "";
    const abs = Math.abs(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${sign}${cfg.symbol}${abs} ${cfg.code}`;
  }

  function formatReadout(credits, mode = activeCurrency) {
    const safeCredits = Number.isFinite(Number(credits)) ? Number(credits) : 0;
    const resolved = normalizeMode(mode) || "USD";
    if (resolved === "credits") {
      return `${Math.round(safeCredits).toLocaleString("en-US")} credits`;
    }
    return formatMoney(safeCredits, resolved);
  }

  function syncButtons() {
    const buttons = document.querySelectorAll("[data-global-currency], [data-currency], [data-wallet-currency]");
    for (const btn of buttons) {
      const btnMode = normalizeMode(
        btn.dataset.globalCurrency || btn.dataset.currency || btn.dataset.walletCurrency,
      );
      if (!btnMode) continue;
      const isActive = btnMode === activeCurrency;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    }
  }

  const bankrollTrackers = new WeakMap();

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    } catch {
      return false;
    }
  }

  function clearPulseClasses(el, pulseTarget) {
    if (el) el.classList.remove("ll-bankroll-pulse");
    if (pulseTarget) pulseTarget.classList.remove("ll-bankroll-card-pulse");
  }

  function triggerPulseClasses(el, pulseTarget) {
    if (!el || prefersReducedMotion()) return;
    const container = pulseTarget || el.closest?.(".route-balance-readout, .kpi-card, .balance-box, .fs-hud-center, .variance-stat-block");
    el.classList.remove("ll-bankroll-pulse");
    if (container) container.classList.remove("ll-bankroll-card-pulse");
    void el.offsetWidth;
    el.classList.add("ll-bankroll-pulse");
    if (container) container.classList.add("ll-bankroll-card-pulse");
    const tracker = bankrollTrackers.get(el);
    if (tracker) {
      if (tracker.pulseTimer) window.clearTimeout(tracker.pulseTimer);
      tracker.pulseTimer = window.setTimeout(() => {
        clearPulseClasses(el, container);
        tracker.pulseTimer = null;
      }, 860);
    }
  }

  function clearBalanceElement(el, fallbackText = "—") {
    if (!el) return;
    const tracker = bankrollTrackers.get(el);
    if (tracker) {
      if (tracker.rafId) window.cancelAnimationFrame(tracker.rafId);
      if (tracker.pulseTimer) window.clearTimeout(tracker.pulseTimer);
      tracker.rafId = null;
      tracker.pulseTimer = null;
      tracker.value = null;
      tracker.currentValue = null;
      tracker.scopeKey = null;
    }
    const container = el.closest?.(".route-balance-readout, .kpi-card, .balance-box, .fs-hud-center, .variance-stat-block");
    clearPulseClasses(el, container);
    el.textContent = fallbackText;
  }

  function animateBalanceElement(el, nextCredits, options = {}) {
    if (!el) return;
    const {
      format = (val) => formatReadout(val, activeCurrency),
      fallbackText = "—",
      pulseTarget = null,
      animate = true,
      duration = null,
    } = options;

    if (!authState.authenticated || nextCredits === null || nextCredits === undefined) {
      clearBalanceElement(el, fallbackText);
      return;
    }

    const target = Number(nextCredits);
    if (!Number.isFinite(target)) {
      clearBalanceElement(el, fallbackText);
      return;
    }

    const scopeKey = authState.scopeKey || "guest";
    let tracker = bankrollTrackers.get(el);
    if (!tracker) {
      tracker = {
        rafId: null,
        pulseTimer: null,
        value: null,
        currentValue: null,
        scopeKey: null,
        format,
      };
      bankrollTrackers.set(el, tracker);
    }
    tracker.format = format;

    const sameScope = tracker.scopeKey === scopeKey;
    const prevValue = sameScope ? tracker.value : null;

    if (tracker.rafId && sameScope && prevValue === target) {
      return;
    }

    if (tracker.rafId) {
      window.cancelAnimationFrame(tracker.rafId);
      tracker.rafId = null;
    }

    const shouldAnimateIncrease =
      animate &&
      sameScope &&
      prevValue !== null &&
      target > prevValue &&
      !prefersReducedMotion();

    tracker.scopeKey = scopeKey;
    tracker.value = target;

    if (!shouldAnimateIncrease) {
      tracker.currentValue = target;
      el.textContent = tracker.format(target);
      if (!sameScope || prevValue === null || target < prevValue) {
        const container = pulseTarget || el.closest?.(".route-balance-readout, .kpi-card, .balance-box, .fs-hud-center, .variance-stat-block");
        clearPulseClasses(el, container);
      }
      return;
    }

    const startVal = tracker.currentValue !== null ? tracker.currentValue : prevValue;
    const delta = Math.max(1, target - startVal);
    const animDuration =
      typeof duration === "number" && duration > 0
        ? duration
        : Math.min(860, Math.max(520, Math.round(460 + Math.sqrt(delta) * 14)));
    const startTime = window.performance.now();

    triggerPulseClasses(el, pulseTarget);

    const step = (now) => {
      if (!authState.authenticated || tracker.scopeKey !== authState.scopeKey || tracker.value !== target) {
        tracker.rafId = null;
        return;
      }
      const progress = Math.min(1, (now - startTime) / animDuration);
      const eased = 1 - (1 - progress) ** 3;
      const interpolated = startVal + (target - startVal) * eased;
      tracker.currentValue = interpolated;
      el.textContent = tracker.format(progress >= 1 ? target : Math.round(interpolated));
      if (progress < 1) {
        tracker.rafId = window.requestAnimationFrame(step);
      } else {
        tracker.rafId = null;
        tracker.currentValue = target;
        el.textContent = tracker.format(target);
      }
    };

    tracker.rafId = window.requestAnimationFrame(step);
  }

  function syncNavBalances({ allowAnimate = false } = {}) {
    const showCredits = authState.known && authState.authenticated && lastBalance !== null;
    const els = document.querySelectorAll("[data-global-balance]");
    for (const el of els) {
      if (!showCredits) {
        clearBalanceElement(el, "—");
      } else {
        animateBalanceElement(el, lastBalance, {
          animate: allowAnimate,
          format: (val) => formatReadout(val, activeCurrency),
        });
      }
    }
    const creditSubEls = document.querySelectorAll("[data-global-credits]");
    for (const el of elListOrEmpty(creditSubEls)) {
      if (!showCredits) {
        clearBalanceElement(el, "— credits");
      } else {
        animateBalanceElement(el, lastBalance, {
          animate: allowAnimate,
          format: (val) => `${Math.round(val).toLocaleString("en-US")} credits`,
        });
      }
    }
  }

  function elListOrEmpty(list) {
    return list || [];
  }

  function syncAuthNavigation() {
    const isAdminRoute = window.location.pathname.startsWith("/admin");
    if (document.body && authState.known) {
      document.body.dataset.authState = authState.authenticated ? "authenticated" : "guest";
      document.body.classList?.remove?.("auth-loading");
    }

    if (!isAdminRoute) {
      document.querySelectorAll('.lounge-route-nav a[href="/admin"]').forEach((el) => {
        el.hidden = true;
      });
    }

    if (!authState.known) {
      document.querySelectorAll("[data-auth-only]").forEach((el) => {
        el.hidden = true;
      });
      return;
    }

    const accountLinks = document.querySelectorAll('.lounge-route-nav a[href="/login"], [data-nav-account]');
    for (const link of accountLinks) {
      if (authState.authenticated) {
        link.textContent = authState.displayName || "Account";
        link.title = "View player account, badges, and sign out";
        link.dataset.authRole = "player";
      } else {
        link.textContent = "Sign In";
        link.title = "Sign in or create a free player account";
        link.dataset.authRole = "guest";
      }
    }

    const walletLinks = document.querySelectorAll('.lounge-route-nav a[href="/wallet"], [data-nav-wallet], a[href="/wallet"], .route-balance-action');
    for (const link of walletLinks) {
      if (authState.authenticated) {
        link.hidden = false;
        link.style.display = "";
        link.title = "Open Cashier Wallet & Payouts";
      } else {
        link.hidden = true;
        link.style.display = "none";
        link.title = "Sign in to unlock Wallet refills & payouts";
      }
    }

    document.querySelectorAll("[data-auth-only]").forEach((el) => {
      el.hidden = !authState.authenticated;
    });
    document.querySelectorAll("[data-guest-only]").forEach((el) => {
      el.hidden = authState.authenticated;
    });
    document.querySelectorAll("[data-global-player-name]").forEach((el) => {
      el.textContent = authState.authenticated ? (authState.displayName || "Player") : "Guest";
    });
  }

  function emitChange(authChanged = false, { allowBalanceAnimate = false } = {}) {
    syncButtons();
    syncNavBalances({ allowAnimate: allowBalanceAnimate });
    syncAuthNavigation();
    for (const listener of subscribers) {
      try {
        listener({
          currency: activeCurrency,
          balance: authState.authenticated ? lastBalance : null,
          authenticated: authState.authenticated,
          scopeKey: authState.authenticated ? authState.scopeKey : "guest",
          displayName: authState.displayName,
          country: authState.country,
          preferredCurrency: authState.preferredCurrency,
          authKnown: authState.known,
          authChanged,
        });
      } catch (err) {
        console.warn("LuckyLoungeShell subscriber error:", err);
      }
    }
  }

  function setCurrency(nextMode) {
    const normalized = normalizeMode(nextMode);
    if (!normalized) return activeCurrency;
    if (normalized !== activeCurrency) {
      activeCurrency = normalized;
      persistCurrency(normalized);
      emitChange(false, { allowBalanceAnimate: false });
    } else {
      syncButtons();
    }
    return activeCurrency;
  }

  function broadcastTs(key) {
    try {
      window.localStorage.setItem(key, String(Date.now()));
    } catch {
      // Ignore storage access restrictions.
    }
  }

  function setBalance(credits, { broadcast = false, animate = true } = {}) {
    if (!authState.authenticated) {
      lastBalance = null;
      syncNavBalances({ allowAnimate: false });
      return;
    }
    const num = Number(credits);
    if (!Number.isFinite(num)) return;
    const prev = lastBalance;
    lastBalance = num;
    syncNavBalances({ allowAnimate: Boolean(animate && prev !== null && num > prev) });
    if (broadcast) {
      broadcastTs(SYNC_EVENT_KEY);
    }
  }

  function setAuthState(next = {}, { broadcast = false } = {}) {
    const nextAuth = Boolean(next.authenticated);
    const nextScope =
      nextAuth && typeof next.scopeKey === "string" && next.scopeKey.trim()
        ? next.scopeKey.trim()
        : nextAuth
          ? authState.scopeKey
          : "guest";
    const nextName = nextAuth && typeof next.displayName === "string" && next.displayName.trim()
      ? next.displayName.trim()
      : null;
    const nextCountry = nextAuth && typeof next.country === "string" && next.country.trim()
      ? next.country.trim().toUpperCase()
      : null;
    const nextPreferredCurrency = nextAuth && next.preferredCurrency !== undefined
      ? normalizeMode(next.preferredCurrency)
      : null;
    const authChanged =
      authState.known &&
      (authState.authenticated !== nextAuth ||
        authState.scopeKey !== nextScope ||
        authState.displayName !== nextName ||
        authState.country !== nextCountry ||
        authState.preferredCurrency !== nextPreferredCurrency);
    const sameActiveSession =
      authState.known &&
      authState.authenticated &&
      nextAuth &&
      authState.scopeKey === nextScope;
    const prevBalance = lastBalance;

    const serverCurrency = nextAuth ? normalizeMode(next.currency) : null;
    if (serverCurrency && serverCurrency !== activeCurrency) {
      activeCurrency = serverCurrency;
      persistCurrency(serverCurrency);
    } else if (authChanged && !nextAuth) {
      const guestMode = localeDefaultCurrency();
      activeCurrency = guestMode;
      persistCurrency(guestMode);
    }

    authState = {
      known: true,
      authenticated: nextAuth,
      scopeKey: nextAuth ? nextScope : "guest",
      displayName: nextName,
      country: nextCountry,
      preferredCurrency: nextPreferredCurrency,
    };

    if (!nextAuth) {
      lastBalance = null;
    } else if (typeof next.balance === "number" && Number.isFinite(next.balance)) {
      lastBalance = next.balance;
    }

    const canAnimateIncrease = Boolean(
      sameActiveSession &&
      !authChanged &&
      prevBalance !== null &&
      typeof lastBalance === "number" &&
      lastBalance > prevBalance,
    );

    emitChange(authChanged, { allowBalanceAnimate: canAnimateIncrease });
    if (broadcast) {
      broadcastTs(AUTH_EVENT_KEY);
      broadcastTs(SYNC_EVENT_KEY);
    }
  }

  async function refreshBalance() {
    if (inFlightRefresh) return inFlightRefresh;
    inFlightRefresh = (async () => {
      try {
        const response = await fetch("/api/state", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!response.ok) return null;
        const state = await response.json();
        const prevAuth = authState.authenticated;
        const prevScope = authState.scopeKey;
        const prevName = authState.displayName;
        const prevCountry = authState.country;
        const prevPref = authState.preferredCurrency;
        const prevKnown = authState.known;
        const prevBalance = lastBalance;
        const nextAuth = Boolean(state.authenticated);
        const nextScope =
          nextAuth && typeof state.scopeKey === "string" && state.scopeKey.trim()
            ? state.scopeKey.trim()
            : "guest";
        const nextName = nextAuth && typeof state.displayName === "string" && state.displayName.trim()
          ? state.displayName.trim()
          : null;
        const nextCountry = nextAuth && typeof state.country === "string" && state.country.trim()
          ? state.country.trim().toUpperCase()
          : null;
        const nextPref = nextAuth && state.preferredCurrency !== undefined
          ? normalizeMode(state.preferredCurrency)
          : null;
        const authChanged =
          prevKnown &&
          (prevAuth !== nextAuth ||
            prevScope !== nextScope ||
            prevName !== nextName ||
            prevCountry !== nextCountry ||
            prevPref !== nextPref);

        const serverCurrency = nextAuth ? normalizeMode(state.currency) : null;
        if (serverCurrency && serverCurrency !== activeCurrency) {
          activeCurrency = serverCurrency;
          persistCurrency(serverCurrency);
        } else if (authChanged && !nextAuth) {
          const guestMode = localeDefaultCurrency();
          activeCurrency = guestMode;
          persistCurrency(guestMode);
        }

        if (nextAuth && typeof state.balance === "number") {
          lastBalance = state.balance;
        } else if (!nextAuth) {
          lastBalance = null;
        }
        authState = {
          known: true,
          authenticated: nextAuth,
          scopeKey: nextScope,
          displayName: nextName,
          country: nextCountry,
          preferredCurrency: nextPref,
        };
        const canAnimateIncrease = Boolean(
          prevKnown &&
          prevAuth &&
          nextAuth &&
          prevScope === nextScope &&
          !authChanged &&
          prevBalance !== null &&
          typeof lastBalance === "number" &&
          lastBalance > prevBalance,
        );
        emitChange(authChanged, { allowBalanceAnimate: canAnimateIncrease });
        return state;
      } catch {
        return null;
      } finally {
        inFlightRefresh = null;
      }
    })();
    return inFlightRefresh;
  }

  async function signOut() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(typeof data.error === "string" ? data.error : "Sign out failed.");
    }
    setAuthState(
      { authenticated: false, scopeKey: "guest", displayName: null, balance: null },
      { broadcast: true },
    );
    return data;
  }

  document.addEventListener("click", (event) => {
    const btn = event.target?.closest?.("[data-global-currency]");
    if (btn) {
      setCurrency(btn.dataset.globalCurrency);
      return;
    }
    const signOutBtn = event.target?.closest?.("[data-global-signout]");
    if (signOutBtn) {
      signOutBtn.disabled = true;
      void signOut().finally(() => {
        signOutBtn.disabled = false;
      });
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === CURRENCY_KEY && event.newValue) {
      const next = normalizeMode(event.newValue);
      if (next && next !== activeCurrency) {
        activeCurrency = next;
        emitChange(false, { allowBalanceAnimate: false });
      }
    } else if (event.key === SYNC_EVENT_KEY || event.key === AUTH_EVENT_KEY) {
      void refreshBalance();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      void refreshBalance();
    }
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) void refreshBalance();
  });

  document.addEventListener("DOMContentLoaded", () => {
    syncButtons();
    syncNavBalances({ allowAnimate: false });
    syncAuthNavigation();
    if (!authState.known || (lastBalance === null && document.querySelector("[data-global-balance]"))) {
      void refreshBalance();
    }
  });

  window.LuckyLoungeShell = Object.freeze({
    getCurrency: () => activeCurrency,
    setCurrency,
    getBalance: () => (authState.authenticated ? lastBalance : null),
    setBalance,
    getAuthState: () => ({ ...authState }),
    getUserScope: () => (authState.authenticated && authState.scopeKey ? authState.scopeKey : "guest"),
    isAuthenticated: () => authState.authenticated,
    setAuthState,
    refreshBalance,
    signOut,
    formatMoney,
    formatReadout,
    animateBalanceElement,
    clearBalanceElement,
    onChange(cb) {
      if (typeof cb === "function") subscribers.add(cb);
      return () => subscribers.delete(cb);
    },
  });
})();

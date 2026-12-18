const adminAuthGate = document.querySelector("#admin-auth-gate");
const adminLoginForm = document.querySelector("#admin-login-form");
const adminLoginSubmit = document.querySelector("#admin-login-submit");
const adminSignOutBtn = document.querySelector("#admin-sign-out");
const accessForm = document.querySelector("#access-form");
const adminTokenInput = document.querySelector("#admin-token");
const weightsForm = document.querySelector("#weights-form");
const message = document.querySelector("#message");
const dashboard = document.querySelector("#dashboard");
const workspaceTitle = document.querySelector("#workspace-section-title");
const metrics = document.querySelector("#metrics");
const gameStatsBody = document.querySelector("#game-stats-body");

const metricLabels = {
  activeSockets: "Connected sockets",
  walletCredits: "Credits in wallets",
  totalGamesPlayed: "Total rounds played",
  winRate: "Player win rate",
  maximumUnsettledPayout: "Max unsettled payouts",
  estimatedRtp: "Lucky Slots Est. RTP",
  fortuneRtp: "Fortune Slots Est. RTP",
  totalAccounts: "Player accounts",
};

const STAT_GAMES = [
  ["slots", "Slots (All Cabinets)"],
  ["blackjack", "Blackjack"],
  ["baccarat", "Baccarat"],
  ["poker", "Video Poker"],
  ["threecard", "Three Card Poker"],
  ["roulette", "Roulette"],
  ["craps", "Craps"],
  ["coin", "Coin Toss"],
  ["dice", "Dice Roll"],
];

const KNOWN_GAMES = [
  ["blackjack", "Blackjack"],
  ["baccarat", "Baccarat"],
  ["poker", "Video Poker"],
  ["threecard", "Three Card Poker"],
  ["roulette", "Roulette"],
  ["craps", "Craps"],
  ["slots", "Lucky Slots"],
  ["fortune-slots", "Fortune Slots"],
  ["cosmic-slots", "Cosmic Fortune"],
  ["pharaoh-slots", "Pharaoh's Golden Tomb"],
  ["dragon-slots", "Imperial Dragon Dynasty"],
  ["cyber-slots", "Cyber Vault 2099"],
  ["pirate-slots", "Corsair Kraken Plunder"],
  ["western-slots", "Outlaw Gold Rush"],
  ["roaring-forties", "Roaring Forties"],
  ["aztec-temple", "Aztec Sun Temple"],
  ["cyber-vault", "Cyber Neon Vault"],
  ["neon-royale", "Neon Royale Jackpot"],
  ["lounge-vault-777", "Lounge Vault 777"],
  ["jungle-slots", "Jungle Temple Riches"],
  ["norse-slots", "Asgard Thunder Reels"],
  ["tenochtitlan-sun-stone", "Tenochtitlan: Sun Stone"],
  ["coin", "Coin Toss"],
  ["dice", "Dice Roll"],
];

const adminTabs = [...document.querySelectorAll("[data-admin-tab]")];
const adminPanels = [...document.querySelectorAll(".admin-panel")];
const healthSummary = document.querySelector("#health-summary");
const healthDetails = document.querySelector("#health-details");
const healthLivePoll = document.querySelector("#health-live-poll");
const creditsForm = document.querySelector("#credits-form");
const creditAmountInput = document.querySelector("#credit-amount");
const creditMoneyPreview = document.querySelector("#credit-money-preview");
const userSearch = document.querySelector("#user-search");
const userList = document.querySelector("#user-list");
const creditHistoryList = document.querySelector("#credit-history-list");
const creditResult = document.querySelector("#credit-result");

const maintenanceForm = document.querySelector("#maintenance-form");
const gameTogglesContainer = document.querySelector("#game-toggles");
const bannerForm = document.querySelector("#banner-form");
const dealForm = document.querySelector("#deal-form");
const dealsList = document.querySelector("#deals-list");
const ticketsList = document.querySelector("#tickets-list");

let adminToken = "";
let dashboardLoaded = false;
let selectedTab = "overview";
let healthPollTimer = null;
let healthPolling = false;

async function adminRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
  };
  if (adminToken) {
    headers["X-Admin-Token"] = adminToken;
  }

  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: { ...headers, ...(options.headers ?? {}) },
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`The server returned an unreadable response (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    const err = new Error(typeof data.error === "string" ? data.error : `Admin request failed (HTTP ${response.status}).`);
    err.status = response.status;
    throw err;
  }
  return data;
}

function setMessage(text, state = "info") {
  message.textContent = text;
  message.dataset.state = state;
}

function setFormBusy(form, busy) {
  form.setAttribute("aria-busy", String(busy));
  form.querySelectorAll("button, input, select").forEach((control) => {
    control.disabled = busy;
  });
}

function broadcastLoungeSync() {
  try {
    window.localStorage.setItem("lucky_lounge_sync_ts", String(Date.now()));
  } catch {
    // Ignore storage unavailability.
  }
  window.LuckyLoungeShell?.refreshBalance();
}

function updateCreditMoneyPreview() {
  if (!creditMoneyPreview || !creditAmountInput) return;
  const credits = Math.max(0, Number(creditAmountInput.value) || 0);
  const usd = (credits * 0.25).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mxn = (credits * 5).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  creditMoneyPreview.textContent = `Equals $${usd} USD · $${mxn} MXN`;
}

function renderGameStatsTable(stats = {}, controls = {}) {
  if (!gameStatsBody) return;
  const byGame = stats.byGame ?? {};
  const disabledSet = new Set(Array.isArray(controls.disabledGames) ? controls.disabledGames : []);
  const maintenanceOn = Boolean(controls.maintenance?.enabled);

  gameStatsBody.replaceChildren(...STAT_GAMES.map(([slug, label]) => {
    const isPaused = maintenanceOn || disabledSet.has(slug);
    const tr = document.createElement("tr");

    const nameTd = document.createElement("td");
    const strong = document.createElement("strong");
    strong.textContent = label;
    nameTd.append(strong);

    const roundsTd = document.createElement("td");
    roundsTd.className = "num";
    roundsTd.textContent = Number(byGame[slug] ?? 0).toLocaleString();

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "status-badge";
    badge.dataset.disabled = String(isPaused);
    badge.textContent = maintenanceOn ? "MAINTENANCE" : isPaused ? "SHUT DOWN" : "ACTIVE";
    statusTd.append(badge);

    const ctrlTd = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "secondary small-btn";
    btn.textContent = disabledSet.has(slug) ? "Re-open game" : "Shut down";
    btn.disabled = maintenanceOn;
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      const nextDisabled = !disabledSet.has(slug);
      try {
        await adminRequest("/api/admin/game-toggle", {
          method: "PUT",
          body: JSON.stringify({ game: slug, disabled: nextDisabled }),
        });
        setMessage(`${label} ${nextDisabled ? "shut down" : "re-opened"}.`, "success");
        broadcastLoungeSync();
        await refreshDashboard();
      } catch (error) {
        setMessage(error.message, "error");
        btn.disabled = false;
      }
    });
    ctrlTd.append(btn);

    tr.append(nameTd, roundsTd, statusTd, ctrlTd);
    return tr;
  }));
}

function renderMetrics(data) {
  const flat = {
    activeSockets: data.activeSockets,
    walletCredits: data.walletCredits,
    totalGamesPlayed: data.stats?.totalGamesPlayed ?? 0,
    winRate: data.stats?.winRate ?? 0,
    maximumUnsettledPayout: data.maximumUnsettledPayout,
    totalAccounts: data.stats?.totalAccounts ?? 0,
    estimatedRtp: data.slots.theoreticalRtp,
    fortuneRtp: data.slots.fortuneTheoreticalRtp,
  };

  metrics.replaceChildren();
  for (const [key, label] of Object.entries(metricLabels)) {
    const card = document.createElement("div");
    card.className = "metric";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("strong");
    if (key === "estimatedRtp" || key === "fortuneRtp" || key === "winRate") {
      value.textContent = Number(flat[key]).toLocaleString(undefined, { style: "percent", maximumFractionDigits: 2 });
    } else {
      value.textContent = Number(flat[key]).toLocaleString();
    }
    card.append(name, value);
    metrics.append(card);
  }
  document.querySelector("#captured-at").textContent = `Updated ${new Date(data.capturedAt).toLocaleString()}`;
  for (const [symbol, weight] of Object.entries(data.slots.weights)) {
    if (weightsForm.elements[symbol]) {
      weightsForm.elements[symbol].value = String(weight);
    }
  }
  renderGameStatsTable(data.stats, data.controls);
  if (data.controls) {
    renderControlsState(data.controls);
  }
  if (adminAuthGate) adminAuthGate.hidden = true;
  if (adminSignOutBtn) adminSignOutBtn.hidden = false;
  dashboard.hidden = false;
  dashboardLoaded = true;
}

function renderHealth(data) {
  const statusOk = data.status === "ok";
  healthSummary.textContent = statusOk
    ? `Healthy — all checks passed (driver: ${data.driver}).`
    : `Attention required — status: ${data.status} (driver: ${data.driver}).`;
  healthSummary.dataset.status = statusOk ? "healthy" : "error";

  const db = data.database ?? {};
  const server = data.server ?? {};
  const values = [
    ["Status", data.status.toUpperCase()],
    ["Driver", data.driver || "sqlite"],
    ["Response time", db.responseTimeMs !== undefined && db.responseTimeMs !== null ? `${db.responseTimeMs} ms` : "—"],
    ["Integrity", db.integrity ?? "—"],
    ["Journal mode", db.journalMode ? String(db.journalMode).toUpperCase() : "—"],
    ["Foreign keys", db.foreignKeysEnabled ? "Enabled" : "Disabled"],
    ["Foreign-key violations", db.foreignKeyViolations !== undefined ? db.foreignKeyViolations.toLocaleString() : "—"],
    ["Malformed sessions", db.malformedSessions !== undefined ? db.malformedSessions.toLocaleString() : "—"],
    ["Ledger violations", db.ledgerInvariant && db.ledgerInvariant.violations !== null ? db.ledgerInvariant.violations.toLocaleString() : "—"],
    ["Pool total", db.pool && db.pool.totalCount !== undefined ? db.pool.totalCount.toLocaleString() : "—"],
    ["Pool idle", db.pool && db.pool.idleCount !== undefined ? db.pool.idleCount.toLocaleString() : "—"],
    ["Pool waiting", db.pool && db.pool.waitingCount !== undefined ? db.pool.waitingCount.toLocaleString() : "—"],
    ["Connected sockets", server.activeSockets !== undefined ? server.activeSockets.toLocaleString() : "—"],
    ["Uptime", server.uptimeSeconds !== undefined ? `${Math.floor(server.uptimeSeconds / 60)} min` : "—"],
    ["Node", server.nodeVersion || "—"],
    ["Memory RSS", server.rssBytes !== undefined ? `${Math.round(server.rssBytes / 1024 / 1024)} MB` : "—"],
    ["Heap used", server.heapUsedBytes !== undefined ? `${Math.round(server.heapUsedBytes / 1024 / 1024)} MB` : "—"],
  ];
  if (server.loadAverage) {
    values.push(["Load avg", server.loadAverage.map((v) => v.toFixed(2)).join(", ")]);
  }
  healthDetails.replaceChildren(...values.map(([label, value]) => {
    const card = document.createElement("div");
    card.className = "metric";
    const name = document.createElement("span");
    name.textContent = label;
    const result = document.createElement("strong");
    result.textContent = value;
    card.append(name, result);
    return card;
  }));
  document.querySelector("#health-captured-at").textContent = `Updated ${new Date(data.timestamp || data.capturedAt).toLocaleString()}`;
}

async function refreshHealth() {
  const button = document.querySelector("#refresh-health");
  button.disabled = true;
  button.textContent = "Checking…";
  try {
    const data = await adminRequest("/api/health");
    renderHealth(data);
    setMessage(data.status === "ok" ? "Health checks passed." : "Health checks found a problem.", data.status === "ok" ? "success" : "error");
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Check health";
  }
}

function startHealthPolling() {
  if (healthPollTimer || !dashboardLoaded || selectedTab !== "health") return;
  healthPolling = healthLivePoll ? healthLivePoll.checked : false;
  if (!healthPolling) return;
  healthPollTimer = setInterval(() => {
    if (document.visibilityState === "visible" && healthPolling && selectedTab === "health") {
      void refreshHealth();
    }
  }, 10000);
}

function stopHealthPolling() {
  if (healthPollTimer) {
    clearInterval(healthPollTimer);
    healthPollTimer = null;
  }
}

function toggleHealthPolling() {
  healthPolling = healthLivePoll ? healthLivePoll.checked : false;
  if (healthPolling && selectedTab === "health") startHealthPolling();
  else stopHealthPolling();
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    stopHealthPolling();
  } else if (dashboardLoaded && selectedTab === "health" && healthLivePoll?.checked) {
    startHealthPolling();
  }
});

function renderUsers(users = [], adjustments = []) {
  if (!users.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 7;
    cell.className = "muted";
    cell.textContent = "No matching player accounts found.";
    row.append(cell);
    userList.replaceChildren(row);
  } else {
    userList.replaceChildren(...users.map((user) => {
      const row = document.createElement("tr");

      const nameTd = document.createElement("td");
      const strong = document.createElement("strong");
      strong.textContent = user.displayName;
      nameTd.append(strong);
      if (user.username) {
        const handle = document.createElement("span");
        handle.className = "muted";
        handle.textContent = ` (@${user.username}${user.role === "admin" ? " · admin" : ""})`;
        nameTd.append(handle);
      }

      const emailTd = document.createElement("td");
      emailTd.textContent = user.email;

      const balanceTd = document.createElement("td");
      balanceTd.className = "num";
      balanceTd.textContent = Number(user.balance).toLocaleString();

      const usdTd = document.createElement("td");
      usdTd.className = "num";
      usdTd.textContent = `$${(Number(user.balance) * 0.25).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      const bestTd = document.createElement("td");
      bestTd.className = "num";
      bestTd.textContent = Number(user.bestBalance ?? user.balance).toLocaleString();

      const statsTd = document.createElement("td");
      statsTd.className = "num";
      statsTd.textContent = `${Number(user.gamesPlayed ?? 0).toLocaleString()} / ${Number(user.wins ?? 0).toLocaleString()}`;

      const actionTd = document.createElement("td");
      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "secondary small-btn";
      selectBtn.textContent = "Add credits";
      selectBtn.addEventListener("click", () => {
        document.querySelector("#credit-email").value = user.username || user.email;
        document.querySelector("#credit-amount").focus();
      });
      actionTd.append(selectBtn);

      row.append(nameTd, emailTd, balanceTd, usdTd, bestTd, statsTd, actionTd);
      return row;
    }));
  }

  if (creditHistoryList) {
    if (!adjustments.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 5;
      cell.className = "muted";
      cell.textContent = "No manual credit adjustments recorded yet.";
      row.append(cell);
      creditHistoryList.replaceChildren(row);
    } else {
      creditHistoryList.replaceChildren(...adjustments.map((entry) => {
        const row = document.createElement("tr");

        const whoTd = document.createElement("td");
        whoTd.textContent = `${entry.displayName} (${entry.email})`;

        const amtTd = document.createElement("td");
        amtTd.className = "num";
        amtTd.textContent = `+${Number(entry.amount).toLocaleString()}`;

        const balTd = document.createElement("td");
        balTd.className = "num";
        balTd.textContent = `${Number(entry.balanceBefore).toLocaleString()} → ${Number(entry.balanceAfter).toLocaleString()}`;

        const noteTd = document.createElement("td");
        noteTd.textContent = entry.note || "—";

        const timeTd = document.createElement("td");
        timeTd.className = "timestamp";
        timeTd.textContent = new Date(entry.createdAt).toLocaleString();

        row.append(whoTd, amtTd, balTd, noteTd, timeTd);
        return row;
      }));
    }
  }
}

async function refreshUsers() {
  const button = document.querySelector("#refresh-users");
  button.disabled = true;
  button.textContent = "Loading…";
  try {
    const query = userSearch.value.trim();
    const data = await adminRequest(`/api/admin/users${query ? `?search=${encodeURIComponent(query)}` : ""}`);
    renderUsers(data.users, data.adjustments ?? []);
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Refresh users";
  }
}

function renderControlsState(ctrl) {
  if (maintenanceForm) {
    maintenanceForm.elements.enabled.checked = Boolean(ctrl.maintenance?.enabled);
    maintenanceForm.elements.title.value = ctrl.maintenance?.title ?? "";
    maintenanceForm.elements.message.value = ctrl.maintenance?.message ?? "";
    maintenanceForm.elements.estimatedReturn.value = ctrl.maintenance?.estimatedReturn ?? "";
  }
  if (bannerForm) {
    bannerForm.elements.enabled.checked = Boolean(ctrl.banner?.enabled);
    bannerForm.elements.severity.value = ctrl.banner?.severity ?? "info";
    bannerForm.elements.text.value = ctrl.banner?.text ?? "";
  }
  if (gameTogglesContainer) {
    const disabledSet = new Set(Array.isArray(ctrl.disabledGames) ? ctrl.disabledGames : []);
    const knownMap = new Map(KNOWN_GAMES);
    const serverGames = Array.isArray(ctrl.knownGames) && ctrl.knownGames.length
      ? ctrl.knownGames.map((slug) => [slug, knownMap.get(slug) ?? slug])
      : KNOWN_GAMES;
    const countEl = document.querySelector("#game-switches-count");
    if (countEl) {
      countEl.textContent = String(serverGames.length);
    }

    gameTogglesContainer.replaceChildren(...serverGames.map(([slug, label]) => {
      const isDisabled = disabledSet.has(slug);
      const card = document.createElement("div");
      card.className = "switch-card";
      card.dataset.disabled = String(isDisabled);

      const meta = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = label;
      const status = document.createElement("span");
      status.className = "switch-state";
      status.textContent = isDisabled ? "SHUT DOWN" : "ACTIVE";
      meta.append(name, status);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "secondary small-btn";
      btn.textContent = isDisabled ? "Re-open" : "Shut down";
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await adminRequest("/api/admin/game-toggle", {
            method: "PUT",
            body: JSON.stringify({ game: slug, disabled: !isDisabled }),
          });
          setMessage(`${label} ${!isDisabled ? "shut down" : "re-opened"}.`, "success");
          broadcastLoungeSync();
          await refreshControls();
        } catch (error) {
          setMessage(error.message, "error");
          btn.disabled = false;
        }
      });

      card.append(meta, btn);
      return card;
    }));
  }

  if (dealsList) {
    const deals = Array.isArray(ctrl.deals) ? ctrl.deals : [];
    if (!deals.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No promotional deals created yet.";
      dealsList.replaceChildren(empty);
    } else {
      dealsList.replaceChildren(...deals.map((deal) => {
        const row = document.createElement("div");
        row.className = "stack-item";

        const head = document.createElement("div");
        head.className = "stack-item-head";

        const title = document.createElement("strong");
        title.textContent = `${deal.title} (+${Number(deal.bonusCredits || 0).toLocaleString()} credits)`;

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "secondary small-btn";
        toggleBtn.textContent = deal.active ? "Pause" : "Activate";
        toggleBtn.addEventListener("click", async () => {
          toggleBtn.disabled = true;
          try {
            await adminRequest(`/api/admin/deals/${encodeURIComponent(deal.id)}`, {
              method: "PATCH",
              body: JSON.stringify({ active: !deal.active }),
            });
            setMessage(`Deal "${deal.title}" updated.`, "success");
            broadcastLoungeSync();
            await refreshControls();
          } catch (error) {
            setMessage(error.message, "error");
            toggleBtn.disabled = false;
          }
        });

        head.append(title, toggleBtn);
        const meta = document.createElement("span");
        meta.className = "muted";
        meta.textContent = `${deal.active ? "Active" : "Paused"}${deal.description ? ` · ${deal.description}` : ""}`;
        row.append(head, meta);
        return row;
      }));
    }
  }

  if (ticketsList) {
    const tickets = Array.isArray(ctrl.tickets) ? ctrl.tickets : [];
    if (!tickets.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No support tickets submitted.";
      ticketsList.replaceChildren(empty);
    } else {
      ticketsList.replaceChildren(...tickets.map((ticket) => {
        const box = document.createElement("div");
        box.className = "stack-item";

        const head = document.createElement("strong");
        head.textContent = `[${String(ticket.status || "pending").toUpperCase()}] ${ticket.subject}`;

        const body = document.createElement("p");
        body.className = "muted";
        body.textContent = `${ticket.message}${ticket.email ? ` (${ticket.email})` : ""}`;
        box.append(head, body);

        if (ticket.status === "pending") {
          const actions = document.createElement("div");
          actions.className = "ticket-actions";

          const respInput = document.createElement("input");
          respInput.type = "text";
          respInput.placeholder = "Operator response note (optional)";

          const approveBtn = document.createElement("button");
          approveBtn.type = "button";
          approveBtn.className = "small-btn";
          approveBtn.textContent = "Approve";

          const denyBtn = document.createElement("button");
          denyBtn.type = "button";
          denyBtn.className = "secondary small-btn";
          denyBtn.textContent = "Deny";

          const submitReview = async (decision) => {
            approveBtn.disabled = true;
            denyBtn.disabled = true;
            try {
              await adminRequest(`/api/admin/tickets/${encodeURIComponent(ticket.id)}/review`, {
                method: "POST",
                body: JSON.stringify({ decision, response: respInput.value.trim() }),
              });
              setMessage(`Ticket ${ticket.id} marked ${decision}.`, "success");
              await refreshControls();
            } catch (error) {
              setMessage(error.message, "error");
              approveBtn.disabled = false;
              denyBtn.disabled = false;
            }
          };

          approveBtn.addEventListener("click", () => submitReview("approved"));
          denyBtn.addEventListener("click", () => submitReview("denied"));
          actions.append(respInput, approveBtn, denyBtn);
          box.append(actions);
        } else if (ticket.response) {
          const note = document.createElement("span");
          note.className = "muted";
          note.textContent = `Operator reply: ${ticket.response}`;
          box.append(note);
        }
        return box;
      }));
    }
  }
}

async function refreshControls() {
  const button = document.querySelector("#refresh-controls");
  if (button) {
    button.disabled = true;
    button.textContent = "Loading…";
  }
  try {
    const ctrl = await adminRequest("/api/admin/controls");
    renderControlsState(ctrl);
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Refresh controls";
    }
  }
}

const tabTitles = {
  overview: "Game Statistics",
  credits: "Credits & Users",
  controls: "Shut Down Games",
  health: "System Health",
  support: "Deals & Support",
};

async function selectAdminTab(name) {
  if (!dashboardLoaded || name === selectedTab) return;
  selectedTab = name;
  if (workspaceTitle && tabTitles[name]) {
    workspaceTitle.textContent = tabTitles[name];
  }
  adminTabs.forEach((tab) => {
    const selected = tab.dataset.adminTab === name;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  adminPanels.forEach((panel) => {
    panel.hidden = panel.id !== `${name}-panel`;
  });
  if (name === "health") {
    startHealthPolling();
    await refreshHealth();
  } else {
    stopHealthPolling();
  }
  if (name === "credits") await refreshUsers();
  if (name === "controls" || name === "support") await refreshControls();
}

async function refreshDashboard() {
  const refreshButton = document.querySelector("#refresh");
  refreshButton.disabled = true;
  refreshButton.textContent = "Refreshing…";
  try {
    const data = await adminRequest("/api/admin/metrics");
    renderMetrics(data);
    setMessage("", "info");
    return true;
  } catch (error) {
    if ((error.status === 401 || error.status === 403) && !dashboardLoaded) {
      dashboard.hidden = true;
      if (adminAuthGate) adminAuthGate.hidden = false;
      if (adminSignOutBtn) adminSignOutBtn.hidden = true;
    }
    setMessage(dashboardLoaded
      ? `Refresh failed. Showing the last successful metrics. ${error.message}`
      : error.message, "error");
    return false;
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh";
  }
}

adminLoginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (adminLoginForm.getAttribute("aria-busy") === "true") return;
  const identifier = adminLoginForm.elements.identifier.value.trim();
  const password = adminLoginForm.elements.password.value;
  if (!identifier || !password) {
    setMessage("Enter your administrator username or email and password.", "error");
    return;
  }
  setFormBusy(adminLoginForm, true);
  if (adminLoginSubmit) adminLoginSubmit.textContent = "Signing in…";
  try {
    const loginRes = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const loginData = await loginRes.json().catch(() => ({}));
    if (!loginRes.ok) {
      throw new Error(typeof loginData.error === "string" ? loginData.error : "Sign in failed.");
    }
    if (loginData.account?.role !== "admin") {
      throw new Error("This account does not have administrator privileges.");
    }
    adminLoginForm.reset();
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: true,
        scopeKey: loginData.account.scopeKey ?? "guest",
        displayName: loginData.account.displayName ?? null,
        country: loginData.account.country ?? null,
        preferredCurrency: loginData.account.preferredCurrency ?? null,
        currency: loginData.currency ?? loginData.account.currency ?? null,
        balance: loginData.balance,
      },
      { broadcast: true },
    );
    const ok = await refreshDashboard();
    if (ok) {
      void refreshUsers();
      void refreshControls();
    }
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(adminLoginForm, false);
    if (adminLoginSubmit) adminLoginSubmit.textContent = "Sign in to Operator Console";
  }
});

adminSignOutBtn?.addEventListener("click", async () => {
  stopHealthPolling();
  adminSignOutBtn.disabled = true;
  try {
    await window.LuckyLoungeShell?.signOut?.();
  } catch {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).catch(() => {});
  } finally {
    adminToken = "";
    dashboardLoaded = false;
    selectedTab = "overview";
    if (workspaceTitle) workspaceTitle.textContent = tabTitles.overview;
    adminTabs.forEach((tab) => {
      const selected = tab.dataset.adminTab === "overview";
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    adminPanels.forEach((panel) => {
      panel.hidden = panel.id !== "overview-panel";
    });
    dashboard.hidden = true;
    if (adminAuthGate) adminAuthGate.hidden = false;
    adminSignOutBtn.hidden = true;
    adminSignOutBtn.disabled = false;
    setMessage("Signed out of Operator Console.", "info");
  }
});

accessForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (accessForm.getAttribute("aria-busy") === "true") return;
  const submitButton = document.querySelector("#unlock-dashboard");
  setFormBusy(accessForm, true);
  submitButton.textContent = "Checking token…";
  adminToken = adminTokenInput.value;
  try {
    const ok = await refreshDashboard();
    if (ok) {
      void refreshUsers();
      void refreshControls();
    }
  } finally {
    setFormBusy(accessForm, false);
    submitButton.textContent = "Unlock dashboard";
  }
});

document.querySelectorAll(".credit-preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!creditAmountInput) return;
    creditAmountInput.value = btn.dataset.credits || "500";
    updateCreditMoneyPreview();
  });
});

creditAmountInput?.addEventListener("input", updateCreditMoneyPreview);
document.querySelector("#refresh").addEventListener("click", refreshDashboard);
document.querySelector("#refresh-health").addEventListener("click", refreshHealth);
document.querySelector("#refresh-users").addEventListener("click", refreshUsers);
document.querySelector("#refresh-controls")?.addEventListener("click", refreshControls);
document.querySelector("#refresh-support")?.addEventListener("click", refreshControls);
adminTabs.forEach((tab) => tab.addEventListener("click", () => selectAdminTab(tab.dataset.adminTab)));
userSearch.addEventListener("input", refreshUsers);
userSearch.addEventListener("search", refreshUsers);
healthLivePoll?.addEventListener("change", toggleHealthPolling);

maintenanceForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (maintenanceForm.getAttribute("aria-busy") === "true") return;
  setFormBusy(maintenanceForm, true);
  try {
    await adminRequest("/api/admin/maintenance", {
      method: "PUT",
      body: JSON.stringify({
        enabled: maintenanceForm.elements.enabled.checked,
        title: maintenanceForm.elements.title.value,
        message: maintenanceForm.elements.message.value,
        estimatedReturn: maintenanceForm.elements.estimatedReturn.value,
      }),
    });
    setMessage("Maintenance mode updated.", "success");
    broadcastLoungeSync();
    await refreshDashboard();
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(maintenanceForm, false);
  }
});

bannerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (bannerForm.getAttribute("aria-busy") === "true") return;
  setFormBusy(bannerForm, true);
  try {
    await adminRequest("/api/admin/banner", {
      method: "PUT",
      body: JSON.stringify({
        enabled: bannerForm.elements.enabled.checked,
        severity: bannerForm.elements.severity.value,
        text: bannerForm.elements.text.value,
      }),
    });
    setMessage("Lobby warning banner updated.", "success");
    broadcastLoungeSync();
    await refreshControls();
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(bannerForm, false);
  }
});

dealForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (dealForm.getAttribute("aria-busy") === "true") return;
  setFormBusy(dealForm, true);
  try {
    await adminRequest("/api/admin/deals", {
      method: "POST",
      body: JSON.stringify({
        title: dealForm.elements.title.value,
        bonusCredits: Number(dealForm.elements.bonusCredits.value),
        description: dealForm.elements.description.value,
        active: true,
      }),
    });
    dealForm.reset();
    setMessage("Deal created.", "success");
    broadcastLoungeSync();
    await refreshControls();
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(dealForm, false);
  }
});

weightsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (weightsForm.getAttribute("aria-busy") === "true") return;
  const weights = Object.fromEntries(
    ["SEVEN", "WATERMELON", "GRAPES", "ORANGE", "CHERRY"].map((symbol) => [
      symbol,
      Number(weightsForm.elements[symbol].value),
    ]),
  );
  const submitButton = document.querySelector("#apply-weights");
  setFormBusy(weightsForm, true);
  submitButton.textContent = "Applying…";
  try {
    await adminRequest("/api/admin/slot-weights", {
      method: "PUT",
      body: JSON.stringify({ weights }),
    });
    const refreshed = await refreshDashboard();
    setMessage(
      refreshed
        ? "Slot weights updated for this server process."
        : "Slot weights were updated, but the dashboard could not refresh. " + message.textContent,
      refreshed ? "success" : "error",
    );
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(weightsForm, false);
    submitButton.textContent = "Apply slot weights";
  }
});

creditsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (creditsForm.getAttribute("aria-busy") === "true") return;
  const amount = Number(creditsForm.elements.amount.value);
  const identifier = creditsForm.elements.email.value.trim();
  const note = creditsForm.elements.note.value.trim();
  const submitButton = document.querySelector("#apply-credits");
  setFormBusy(creditsForm, true);
  submitButton.textContent = "Adding…";
  creditResult.hidden = true;
  try {
    const data = await adminRequest("/api/admin/credits", {
      method: "POST",
      body: JSON.stringify({ identifier, amount, note }),
    });
    const adjustment = data.adjustment;
    creditResult.hidden = false;
    creditResult.dataset.status = "healthy";
    creditResult.textContent = `${adjustment.displayName} received ${adjustment.amount.toLocaleString()} demo credits ($${(adjustment.amount * 0.25).toFixed(2)} USD). Balance: ${adjustment.balanceBefore.toLocaleString()} → ${adjustment.balanceAfter.toLocaleString()}.`;
    setMessage("Manual credit adjustment saved.", "success");
    broadcastLoungeSync();
    await Promise.all([refreshUsers(), refreshDashboard()]);
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(creditsForm, false);
    submitButton.textContent = "Add credits to player";
  }
});

updateCreditMoneyPreview();
window.LuckyLoungeShell?.refreshBalance();
refreshDashboard().then((ok) => {
  if (ok) {
    void refreshUsers();
  }
});

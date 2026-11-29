const accessForm = document.querySelector("#access-form");
const weightsForm = document.querySelector("#weights-form");
const message = document.querySelector("#message");
const dashboard = document.querySelector("#dashboard");
const metrics = document.querySelector("#metrics");
const metricLabels = {
  activeSockets: "Connected sockets",
  walletCredits: "Credits in wallets",
  blackjackPayoutExposure: "Max Blackjack payouts",
  videoPokerPayoutExposure: "Max Video Poker payout",
  maximumUnsettledPayout: "Max unsettled payouts",
  estimatedRtp: "Estimated Lucky Slots RTP",
  fortuneRtp: "Estimated Fortune Slots RTP",
};
const adminTabs = [...document.querySelectorAll("[data-admin-tab]")];
const adminPanels = [...document.querySelectorAll(".admin-panel")];
const healthSummary = document.querySelector("#health-summary");
const healthDetails = document.querySelector("#health-details");
const creditsForm = document.querySelector("#credits-form");
const userSearch = document.querySelector("#user-search");
const userList = document.querySelector("#user-list");
const creditResult = document.querySelector("#credit-result");

const modeForm = document.querySelector("#mode-form");
const maintenanceForm = document.querySelector("#maintenance-form");
const gameTogglesContainer = document.querySelector("#game-toggles");
const bannerForm = document.querySelector("#banner-form");
const dealForm = document.querySelector("#deal-form");
const dealsList = document.querySelector("#deals-list");
const ticketsList = document.querySelector("#tickets-list");

const KNOWN_GAMES = [
  ["blackjack", "Blackjack"],
  ["video-poker", "Video Poker"],
  ["roulette", "Roulette"],
  ["slots", "Lucky Slots"],
  ["fortune-slots", "Fortune Slots"],
  ["coin-toss", "Coin Toss"],
  ["dice-roll", "Dice Roll"],
];

let adminToken = "";
let dashboardLoaded = false;
let selectedTab = "overview";

async function adminRequest(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "X-Admin-Token": adminToken,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`The server returned an unreadable response (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw new Error(typeof data.error === "string" ? data.error : `Admin request failed (HTTP ${response.status}).`);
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

function renderMetrics(data) {
  metrics.replaceChildren();
  for (const [key, label] of Object.entries(metricLabels)) {
    const card = document.createElement("div");
    card.className = "metric";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("strong");
    value.textContent = key === "estimatedRtp" || key === "fortuneRtp"
      ? Number(key === "fortuneRtp" ? data.slots.fortuneTheoreticalRtp : data.slots.theoreticalRtp).toLocaleString(undefined, { style: "percent", maximumFractionDigits: 2 })
      : Number(data[key]).toLocaleString();
    card.append(name, value);
    metrics.append(card);
  }
  document.querySelector("#captured-at").textContent = `Updated ${new Date(data.capturedAt).toLocaleString()}`;
  for (const [symbol, weight] of Object.entries(data.slots.weights)) {
    weightsForm.elements[symbol].value = String(weight);
  }
  dashboard.hidden = false;
  dashboardLoaded = true;
}

function renderHealth(data) {
  healthSummary.textContent = data.ok
    ? "Healthy — all checks passed."
    : "Attention required — one or more checks failed.";
  healthSummary.dataset.status = data.ok ? "healthy" : "error";
  const values = [
    ["Integrity", data.database.integrity],
    ["Journal mode", String(data.database.journalMode).toUpperCase()],
    ["Foreign keys", data.database.foreignKeysEnabled ? "Enabled" : "Disabled"],
    ["Foreign-key violations", data.database.foreignKeyViolations.toLocaleString()],
    ["Malformed states", data.database.malformedState.toLocaleString()],
    ["Connected sockets", data.server.activeSockets.toLocaleString()],
    ["Uptime", `${Math.floor(data.server.uptimeSeconds / 60)} min`],
    ["Node", data.server.nodeVersion],
    ["Memory RSS", `${Math.round(data.server.rssBytes / 1024 / 1024)} MB`],
    ["Heap used", `${Math.round(data.server.heapUsedBytes / 1024 / 1024)} MB`],
  ];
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
  document.querySelector("#health-captured-at").textContent = `Updated ${new Date(data.capturedAt).toLocaleString()}`;
}

async function refreshHealth() {
  const button = document.querySelector("#refresh-health");
  button.disabled = true;
  button.textContent = "Checking…";
  try {
    const data = await adminRequest("/api/admin/health");
    renderHealth(data);
    setMessage(data.ok ? "Project health checks passed." : "Health checks found a problem.", data.ok ? "success" : "error");
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Check health";
  }
}

function renderUsers(users) {
  if (!users.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No accounts found.";
    userList.replaceChildren(empty);
    return;
  }
  userList.replaceChildren(...users.map((user) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "user-choice";
    const name = document.createElement("strong");
    name.textContent = user.displayName;
    const detail = document.createElement("span");
    detail.textContent = `${user.email} · ${Number(user.balance).toLocaleString()} credits`;
    button.append(name, detail);
    button.addEventListener("click", () => {
      document.querySelector("#credit-email").value = user.email;
      document.querySelector("#credit-amount").focus();
    });
    return button;
  }));
}

async function refreshUsers() {
  const button = document.querySelector("#refresh-users");
  button.disabled = true;
  button.textContent = "Loading…";
  try {
    const query = userSearch.value.trim();
    const data = await adminRequest(`/api/admin/users${query ? `?search=${encodeURIComponent(query)}` : ""}`);
    renderUsers(data.users);
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Refresh users";
  }
}

function renderControlsState(ctrl) {
  if (modeForm) {
    modeForm.elements.mode.value = ctrl.mode === "dev" ? "dev" : "user";
  }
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
    gameTogglesContainer.replaceChildren(...KNOWN_GAMES.map(([slug, label]) => {
      const isDisabled = disabledSet.has(slug);
      const card = document.createElement("div");
      card.className = "metric";
      const name = document.createElement("span");
      name.textContent = label;
      const status = document.createElement("strong");
      status.textContent = isDisabled ? "Disabled" : "Enabled";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "secondary";
      btn.textContent = isDisabled ? "Enable" : "Disable";
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          await adminRequest("/api/admin/game-toggle", {
            method: "PUT",
            body: JSON.stringify({ game: slug, disabled: !isDisabled }),
          });
          setMessage(`${label} ${!isDisabled ? "disabled" : "enabled"}.`, "success");
          await refreshControls();
        } catch (error) {
          setMessage(error.message, "error");
          btn.disabled = false;
        }
      });
      card.append(name, status, btn);
      return card;
    }));
  }
  if (dealsList) {
    const deals = Array.isArray(ctrl.deals) ? ctrl.deals : [];
    if (!deals.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No deals created yet.";
      dealsList.replaceChildren(empty);
    } else {
      dealsList.replaceChildren(...deals.map((deal) => {
        const row = document.createElement("div");
        row.className = "user-choice";
        const title = document.createElement("strong");
        title.textContent = `${deal.title} (+${Number(deal.bonusCredits || 0).toLocaleString()} credits)`;
        const meta = document.createElement("span");
        meta.textContent = `${deal.active ? "Active" : "Paused"}${deal.description ? ` · ${deal.description}` : ""}`;
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "secondary";
        toggleBtn.textContent = deal.active ? "Pause" : "Activate";
        toggleBtn.addEventListener("click", async () => {
          toggleBtn.disabled = true;
          try {
            await adminRequest(`/api/admin/deals/${encodeURIComponent(deal.id)}`, {
              method: "PATCH",
              body: JSON.stringify({ active: !deal.active }),
            });
            setMessage(`Deal "${deal.title}" updated.`, "success");
            await refreshControls();
          } catch (error) {
            setMessage(error.message, "error");
            toggleBtn.disabled = false;
          }
        });
        row.append(title, meta, toggleBtn);
        return row;
      }));
    }
  }
  if (ticketsList) {
    const tickets = Array.isArray(ctrl.tickets) ? ctrl.tickets : [];
    if (!tickets.length) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No support tickets.";
      ticketsList.replaceChildren(empty);
    } else {
      ticketsList.replaceChildren(...tickets.map((ticket) => {
        const box = document.createElement("div");
        box.className = "user-choice";
        const head = document.createElement("strong");
        head.textContent = `[${String(ticket.status || "pending").toUpperCase()}] ${ticket.subject}`;
        const body = document.createElement("span");
        body.textContent = `${ticket.message}${ticket.email ? ` (${ticket.email})` : ""}`;
        box.append(head, body);
        if (ticket.status === "pending") {
          const respInput = document.createElement("input");
          respInput.type = "text";
          respInput.placeholder = "Operator response note (optional)";
          const approveBtn = document.createElement("button");
          approveBtn.type = "button";
          approveBtn.textContent = "Approve";
          const denyBtn = document.createElement("button");
          denyBtn.type = "button";
          denyBtn.className = "secondary";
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
          box.append(respInput, approveBtn, denyBtn);
        } else if (ticket.response) {
          const note = document.createElement("span");
          note.textContent = `Response: ${ticket.response}`;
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

async function selectAdminTab(name) {
  if (!dashboardLoaded || name === selectedTab) return;
  selectedTab = name;
  adminTabs.forEach((tab) => {
    const selected = tab.dataset.adminTab === name;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  adminPanels.forEach((panel) => {
    panel.hidden = panel.id !== `${name}-panel`;
  });
  if (name === "health") await refreshHealth();
  if (name === "credits") await refreshUsers();
  if (name === "controls") await refreshControls();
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
    setMessage(dashboardLoaded
      ? `Refresh failed. Showing the last successful metrics. ${error.message}`
      : error.message, "error");
    return false;
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh";
  }
}

accessForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (accessForm.getAttribute("aria-busy") === "true") return;
  const submitButton = document.querySelector("#unlock-dashboard");
  setFormBusy(accessForm, true);
  submitButton.textContent = "Checking token…";
  adminToken = document.querySelector("#admin-token").value;
  try {
    await refreshDashboard();
  } finally {
    setFormBusy(accessForm, false);
    submitButton.textContent = "Unlock dashboard";
  }
});

document.querySelector("#refresh").addEventListener("click", refreshDashboard);
document.querySelector("#refresh-health").addEventListener("click", refreshHealth);
document.querySelector("#refresh-users").addEventListener("click", refreshUsers);
document.querySelector("#refresh-controls")?.addEventListener("click", refreshControls);
adminTabs.forEach((tab) => tab.addEventListener("click", () => selectAdminTab(tab.dataset.adminTab)));
userSearch.addEventListener("change", refreshUsers);
userSearch.addEventListener("search", refreshUsers);

modeForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (modeForm.getAttribute("aria-busy") === "true") return;
  setFormBusy(modeForm, true);
  try {
    await adminRequest("/api/admin/mode", {
      method: "PUT",
      body: JSON.stringify({ mode: modeForm.elements.mode.value }),
    });
    setMessage("Runtime mode updated.", "success");
    await refreshControls();
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(modeForm, false);
  }
});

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
    await refreshControls();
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
  const email = creditsForm.elements.email.value.trim();
  const note = creditsForm.elements.note.value.trim();
  const submitButton = document.querySelector("#apply-credits");
  setFormBusy(creditsForm, true);
  submitButton.textContent = "Adding…";
  creditResult.hidden = true;
  try {
    const data = await adminRequest("/api/admin/credits", {
      method: "POST",
      body: JSON.stringify({ email, amount, note }),
    });
    const adjustment = data.adjustment;
    creditResult.hidden = false;
    creditResult.dataset.status = "healthy";
    creditResult.textContent = `${adjustment.displayName} received ${adjustment.amount.toLocaleString()} demo credits. Balance: ${adjustment.balanceBefore.toLocaleString()} → ${adjustment.balanceAfter.toLocaleString()}.`;
    setMessage("Manual credit adjustment saved.", "success");
    await refreshUsers();
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    setFormBusy(creditsForm, false);
    submitButton.textContent = "Add demo credits";
  }
});

const balanceElement = document.querySelector("#balance");
const appLoader = document.querySelector("#app-loader");
const appLoaderStatus = document.querySelector("#app-loader-status");
const appLoaderProgress = document.querySelector("#app-loader-progress");
const appLoaderRetry = document.querySelector("#app-loader-retry");
const accountDialog = document.querySelector("#account-dialog");
const accountAuth = document.querySelector("#account-auth");
const accountProfile = document.querySelector("#account-profile");
const authForm = document.querySelector("#auth-form");
const authMessage = document.querySelector("#auth-message");
const profileMessage = document.querySelector("#profile-message");
const authNote = document.querySelector("#auth-note");
const displayNameField = document.querySelector("#display-name-field");
const authCountryField = document.querySelector("#auth-country-field");
const leaderboardOptInField = document.querySelector("#leaderboard-opt-in-field");
const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");
const dailyRewardButton = document.querySelector("#daily-reward");
const rewardStatus = document.querySelector("#reward-status");
const soundVolume = document.querySelector("#sound-volume");
const soundVolumeValue = document.querySelector("#sound-volume-value");
let authMode = "login";
let currentAccount = null;
let isLoadingAccount = false;
let storedSoundPreference = "on";
try {
  storedSoundPreference = window.localStorage.getItem("lucky-lounge-sound") ?? "on";
} catch (error) {
  console.warn("Could not read the saved sound preference:", error);
}
let soundEnabled = storedSoundPreference !== "off";
let audioContext;
let masterGainNode;
let ambientNodes;
let ambienceStopTimer;
let ambientMusicTimer;
let ambientMusicStep = 0;
let soundToggleSequence = 0;
let displayedBalance;

function updateAppLoader(status, progress) {
  if (!appLoader || appLoader.classList.contains("is-ready")) return;
  appLoaderStatus.textContent = status;
  appLoaderProgress.style.width = `${Math.max(0, Math.min(100, progress))}%`;
}

function finishAppLoading() {
  updateAppLoader("Lucky Lounge is ready", 100);
  window.setTimeout(() => {
    appLoader.classList.add("is-ready");
    document.body.classList.add("app-ready");
    window.setTimeout(() => appLoader.remove(), 650);
  }, 280);
}

function failAppLoading(error) {
  appLoader.classList.add("is-error");
  appLoaderStatus.textContent = "The lounge could not start. Check that the tray server is online.";
  appLoaderProgress.style.width = "100%";
  appLoaderRetry.hidden = false;
  console.error("Could not initialize game session:", error);
}

appLoaderRetry.addEventListener("click", () => window.location.reload());
updateAppLoader("Connecting to the local game server…", 24);
const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
const getSoundtrack = window.LuckySoundtracks.bind(document.querySelector("#music-track"), () => {
  if (soundEnabled && audioContext?.state === "running" && ambientNodes) startLoungeMelody();
});
let soundVolumeLevel = 0.7;
try {
  const savedVolume = window.localStorage.getItem("lucky-lounge-volume");
  if (savedVolume !== null) {
    const savedPercentage = Number(savedVolume);
    if (Number.isFinite(savedPercentage)) soundVolumeLevel = Math.min(1, Math.max(0, savedPercentage / 100));
  }
} catch (error) {
  console.warn("Could not read the saved game sound volume preference:", error);
}
soundVolume.value = String(Math.round(soundVolumeLevel * 100));
soundVolumeValue.value = `${soundVolume.value}%`;
const connectionStatus = document.querySelector("#connection-status");
const connectionDot = document.querySelector("#connection-dot");
const socket = window.io({
  autoConnect: false,
  transports: ["polling", "websocket"],
  tryAllTransports: true,
  withCredentials: true,
  timeout: 15000,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
});
const gameSearch = document.querySelector("#game-search");
const gameCards = [...document.querySelectorAll(".game-card[data-game-category]")];
const gameFilters = [...document.querySelectorAll("[data-game-filter]")];
const gameCount = document.querySelector(".table-count");
const gameEmptyState = document.querySelector("#game-empty-state");
const gameSearchStatus = document.querySelector("#game-search-status");
let activeGameFilter = "all";

function getMasterGainNode() {
  if (!masterGainNode) {
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = soundVolumeLevel;
    masterGainNode.connect(audioContext.destination);
  }
  return masterGainNode;
}

function setSoundVolume(value) {
  const percentage = Math.min(100, Math.max(0, Number(value)));
  if (!Number.isFinite(percentage)) return;
  soundVolumeLevel = percentage / 100;
  soundVolume.value = String(percentage);
  soundVolumeValue.value = `${percentage}%`;
  if (masterGainNode && audioContext) {
    masterGainNode.gain.setTargetAtTime(soundVolumeLevel, audioContext.currentTime, 0.025);
  }
  try {
    window.localStorage.setItem("lucky-lounge-volume", String(percentage));
  } catch (error) {
    console.warn("Could not save the game sound volume preference:", error);
  }
}

soundVolume.addEventListener("input", () => setSoundVolume(soundVolume.value));

function filterGames() {
  const query = gameSearch.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  for (const card of gameCards) {
    const matchesCategory = activeGameFilter === "all" || card.dataset.gameCategory === activeGameFilter;
    const matchesSearch = !query || card.textContent.toLocaleLowerCase().includes(query);
    const visible = matchesCategory && matchesSearch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  }

  gameCount.textContent = `${String(visibleCount).padStart(2, "0")} ${visibleCount === 1 ? "GAME" : "GAMES"} ${query || activeGameFilter !== "all" ? "FOUND" : "OPEN"}`;
  gameEmptyState.hidden = visibleCount > 0;
  gameSearchStatus.textContent = `${visibleCount} ${visibleCount === 1 ? "game" : "games"} found.`;
}

gameSearch.addEventListener("input", filterGames);
gameFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeGameFilter = button.dataset.gameFilter;
    gameFilters.forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    filterGames();
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey
    || event.target instanceof HTMLInputElement
    || event.target instanceof HTMLTextAreaElement
    || event.target instanceof HTMLSelectElement
    || event.target instanceof HTMLElement && event.target.isContentEditable) return;
  event.preventDefault();
  gameSearch.focus();
});
filterGames();

const slotShowcaseSearch = document.querySelector("#slot-showcase-search");
const slotShowcaseCards = [...document.querySelectorAll(".slot-showcase-card[data-slot-category]")];
const slotShowcaseFilters = [...document.querySelectorAll("[data-slot-filter]")];
const slotShowcaseCount = document.querySelector("#slot-showcase-count");
const slotShowcaseEmpty = document.querySelector("#slot-showcase-empty");
const slotShowcaseStatus = document.querySelector("#slot-showcase-status");
let activeSlotFilter = "all";

function filterSlotShowcase() {
  if (!slotShowcaseCards.length) return;
  const query = slotShowcaseSearch ? slotShowcaseSearch.value.trim().toLocaleLowerCase() : "";
  let visibleCount = 0;

  for (const card of slotShowcaseCards) {
    const matchesCategory = activeSlotFilter === "all" || card.dataset.slotCategory === activeSlotFilter;
    const matchesSearch = !query || card.textContent.toLocaleLowerCase().includes(query);
    const visible = matchesCategory && matchesSearch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  }

  if (slotShowcaseCount) {
    slotShowcaseCount.textContent = `${String(visibleCount).padStart(2, "0")} ${visibleCount === 1 ? "CABINET" : "CABINETS"} ${query || activeSlotFilter !== "all" ? "FOUND" : "OPEN · 5×4 & 5×3"}`;
  }
  if (slotShowcaseEmpty) slotShowcaseEmpty.hidden = visibleCount > 0;
  if (slotShowcaseStatus) slotShowcaseStatus.textContent = `${visibleCount} slot ${visibleCount === 1 ? "cabinet" : "cabinets"} available.`;
}

slotShowcaseSearch?.addEventListener("input", filterSlotShowcase);
slotShowcaseFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeSlotFilter = button.dataset.slotFilter || "all";
    slotShowcaseFilters.forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    filterSlotShowcase();
  });
});
filterSlotShowcase();

async function request(path, options) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: { ...(options?.headers ?? {}), ...(options?.body ? { "Content-Type": "application/json" } : {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data.error === "string" ? data.error : `Request failed (HTTP ${response.status}).`);
  }
  return data;
}

function rampAmbienceGain(gainNode, value, duration) {
  const now = audioContext.currentTime;
  if (typeof gainNode.gain.cancelAndHoldAtTime === "function") {
    gainNode.gain.cancelAndHoldAtTime(now);
  } else {
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
  }
  gainNode.gain.linearRampToValueAtTime(value, now + duration);
}

function playAmbientMelodyNote() {
  if (!soundEnabled || !audioContext || !ambientNodes || audioContext.state !== "running") return;
  const track = getSoundtrack();
  try {
    window.LuckySoundtracks.playStep(audioContext, ambientNodes.musicGainNode, track, ambientMusicStep, "lobby", "idle");
    ambientMusicStep = (ambientMusicStep + 1) % (track.notes.length * 4);
  } catch (error) {
    console.error("Could not play the lounge melody:", error);
  }
}

function startLoungeMelody() {
  window.clearInterval(ambientMusicTimer);
  ambientMusicStep = 0;
  playAmbientMelodyNote();
  ambientMusicTimer = window.setInterval(playAmbientMelodyNote, getSoundtrack().interval);
}

function playInterfaceCue() {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
  try {
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(740, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    oscillator.connect(gain);
    gain.connect(getMasterGainNode());
    oscillator.start(now);
    oscillator.stop(now + 0.08);
  } catch (error) {
    console.error("Could not play the interface sound:", error);
  }
}

function toggleCasinoAmbience(enabled) {
  if (!audioContext) return;

  if (!enabled) {
    window.clearInterval(ambientMusicTimer);
    ambientMusicTimer = undefined;
    if (!ambientNodes) return;
    const nodes = ambientNodes;
    rampAmbienceGain(nodes.gainNode, 0.0001, 0.5);
    rampAmbienceGain(nodes.musicGainNode, 0.0001, 0.5);
    window.clearTimeout(ambienceStopTimer);
    ambienceStopTimer = window.setTimeout(() => {
      if (soundEnabled || ambientNodes !== nodes) return;
      nodes.osc1.stop();
      nodes.osc2.stop();
      nodes.osc1.disconnect();
      nodes.osc2.disconnect();
      nodes.filter.disconnect();
      nodes.gainNode.disconnect();
      nodes.musicOscillators.forEach((oscillator) => {
        oscillator.stop();
        oscillator.disconnect();
      });
      nodes.musicGainNode.disconnect();
      ambientNodes = undefined;
      ambienceStopTimer = undefined;
    }, 550);
    return;
  }

  window.clearTimeout(ambienceStopTimer);
  ambienceStopTimer = undefined;
  if (ambientNodes) {
    rampAmbienceGain(ambientNodes.gainNode, 0.008, 1.5);
    rampAmbienceGain(ambientNodes.musicGainNode, 0.085, 1.5);
    startLoungeMelody();
    return;
  }

  const now = audioContext.currentTime;
  const gainNode = audioContext.createGain();
  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.linearRampToValueAtTime(0.008, now + 1.5);
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(160, now);
  const osc1 = audioContext.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(55, now);
  const osc2 = audioContext.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(56.8, now);
  const musicGainNode = audioContext.createGain();
  musicGainNode.gain.setValueAtTime(0.0001, now);
  musicGainNode.gain.linearRampToValueAtTime(0.085, now + 1.8);
  const musicOscillators = [130.81, 196, 246.94].map((frequency) => {
    const oscillator = audioContext.createOscillator();
    const noteGain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, now);
    noteGain.gain.setValueAtTime(0.05, now);
    oscillator.connect(noteGain);
    noteGain.connect(musicGainNode);
    oscillator.start(now);
    return oscillator;
  });
  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(getMasterGainNode());
  musicGainNode.connect(getMasterGainNode());
  ambientNodes = { osc1, osc2, filter, gainNode, musicGainNode, musicOscillators };
  osc1.start(now);
  osc2.start(now);
  startLoungeMelody();
}

document.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("button, a")) playInterfaceCue();
});

function updateBalance(balance, { broadcast = false } = {}) {
  const shell = window.LuckyLoungeShell;
  const signedIn = Boolean(currentAccount) || Boolean(shell?.isAuthenticated?.());
  if (!signedIn) {
    displayedBalance = undefined;
    if (shell?.clearBalanceElement) {
      shell.clearBalanceElement(balanceElement, "—");
    } else {
      balanceElement.textContent = "—";
    }
    return;
  }
  const numeric = Number(balance);
  if (!Number.isFinite(numeric)) return;
  shell?.setBalance(numeric, { broadcast });
  if (shell?.animateBalanceElement) {
    shell.animateBalanceElement(balanceElement, numeric, {
      animate: true,
      format: (val) => shell.formatReadout(val),
    });
    displayedBalance = numeric;
    return;
  }
  const nextBalance = `${numeric.toLocaleString()} credits`;
  if (balanceElement.textContent === nextBalance) return;
  balanceElement.textContent = nextBalance;
  const isCreditIncrease = displayedBalance !== undefined && numeric > displayedBalance;
  displayedBalance = numeric;
  if (isCreditIncrease && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    balanceElement.classList.remove("balance-update");
    void balanceElement.offsetWidth;
    balanceElement.classList.add("balance-update");
  }
}

window.LuckyLoungeShell?.onChange(({ authenticated, balance }) => {
  if (!authenticated) {
    displayedBalance = undefined;
    window.LuckyLoungeShell?.clearBalanceElement?.(balanceElement, "—");
    return;
  }
  if (typeof balance === "number") {
    updateBalance(balance);
  } else if (typeof displayedBalance === "number") {
    updateBalance(displayedBalance);
  }
});

const authPasswordHint = document.querySelector("#auth-password-hint");
const toggleAuthPasswordButton = document.querySelector("#toggle-auth-password");

function setAuthPasswordVisible(visible) {
  const pwd = authForm?.elements?.password;
  if (!pwd || !toggleAuthPasswordButton) return;
  pwd.type = visible ? "text" : "password";
  toggleAuthPasswordButton.textContent = visible ? "Hide" : "Show";
  toggleAuthPasswordButton.setAttribute("aria-pressed", String(visible));
  toggleAuthPasswordButton.setAttribute("aria-label", visible ? "Hide password" : "Show password");
}

function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === "register";
  loginTab.classList.toggle("active", !registering);
  registerTab.classList.toggle("active", registering);
  loginTab.setAttribute("aria-selected", String(!registering));
  registerTab.setAttribute("aria-selected", String(registering));
  displayNameField.hidden = !registering;
  if (authCountryField) authCountryField.hidden = !registering;
  leaderboardOptInField.hidden = !registering;
  authForm.elements.displayName.disabled = !registering;
  authForm.elements.displayName.required = registering;
  if (authForm.elements.country) authForm.elements.country.disabled = !registering;
  authForm.elements.leaderboardOptIn.disabled = !registering;
  const idInput = authForm.elements.email;
  const idLabel = document.querySelector("#auth-identifier-label");
  if (idInput) {
    idInput.type = registering ? "email" : "text";
    idInput.autocomplete = registering ? "email" : "username";
    idInput.placeholder = registering ? "you@example.com" : "Username or email";
  }
  if (idLabel) {
    idLabel.textContent = registering ? "Email" : "Username or email";
  }
  if (registering) {
    authForm.elements.password.setAttribute("minlength", "12");
  } else {
    authForm.elements.password.removeAttribute("minlength");
    authForm.elements.displayName.value = "";
    authForm.elements.leaderboardOptIn.checked = false;
  }
  if (authPasswordHint) authPasswordHint.hidden = !registering;
  authForm.elements.password.autocomplete = registering ? "new-password" : "current-password";
  document.querySelector("#account-dialog-title").textContent = registering ? "Create your account" : "Welcome back";
  document.querySelector("#auth-submit").textContent = registering ? "Create account" : "Sign in";
  authNote.textContent = registering
    ? "Use a unique password of at least 12 characters. Account progress stays synced across every room."
    : "Sign in with your username or email address to load your saved bankroll and progress.";
  authMessage.textContent = "";
}

function renderAchievements(achievements = []) {
  const list = document.querySelector("#achievement-list");
  list.replaceChildren();
  if (!achievements.length) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Play a game to earn your first badge.";
    list.append(empty);
    return;
  }
  for (const achievement of achievements) {
    const item = document.createElement("li");
    item.textContent = `${achievement.title} — ${achievement.description}`;
    list.append(item);
  }
}

function renderAccount(account, balance, dailyRewardAvailable) {
  currentAccount = account ?? null;
  const signedIn = Boolean(currentAccount);
  document.body.classList.remove("auth-loading");
  window.LuckyLoungeShell?.setAuthState({
    authenticated: signedIn,
    scopeKey: currentAccount?.scopeKey ?? "guest",
    displayName: currentAccount?.displayName ?? null,
    country: currentAccount?.country ?? null,
    preferredCurrency: currentAccount?.preferredCurrency ?? null,
    currency: currentAccount?.currency ?? null,
    balance: signedIn && typeof balance === "number" ? balance : null,
  });
  document.querySelector("#hero-signup").textContent = signedIn ? "Manage your profile →" : "Save your progress →";
  document.querySelector("#community-signup").textContent = signedIn ? "Open your profile →" : "Create a free account →";
  accountAuth.hidden = signedIn;
  accountProfile.hidden = !signedIn;
  const profileForm = document.querySelector("#profile-form");
  if (!signedIn) {
    displayedBalance = undefined;
    balanceElement.textContent = "—";
    document.querySelector("#account-welcome").textContent = "";
    document.querySelector("#profile-best").textContent = "0";
    document.querySelector("#profile-games").textContent = "0";
    document.querySelector("#profile-wins").textContent = "0";
    profileForm?.reset();
    profileMessage.textContent = "";
    renderAchievements([]);
    dailyRewardButton.disabled = true;
    dailyRewardButton.textContent = "Sign in to claim";
    rewardStatus.textContent = "Create a free account to collect a daily demo-credit grant.";
    return;
  }

  document.querySelector("#account-welcome").textContent = `Welcome, ${currentAccount.displayName}`;
  document.querySelector("#profile-best").textContent = currentAccount.bestBalance.toLocaleString();
  document.querySelector("#profile-games").textContent = currentAccount.gamesPlayed.toLocaleString();
  document.querySelector("#profile-wins").textContent = currentAccount.wins.toLocaleString();
  profileForm.elements.displayName.value = currentAccount.displayName;
  if (profileForm.elements.country) {
    profileForm.elements.country.value = currentAccount.country || "US";
  }
  if (profileForm.elements.preferredCurrency) {
    profileForm.elements.preferredCurrency.value = currentAccount.preferredCurrency || "";
  }
  profileForm.elements.leaderboardOptIn.checked = Boolean(currentAccount.leaderboardOptIn);
  renderAchievements(currentAccount.achievements);
  dailyRewardButton.disabled = !dailyRewardAvailable;
  dailyRewardButton.textContent = dailyRewardAvailable ? "Claim 100 demo credits" : "Today's grant claimed";
  rewardStatus.textContent = dailyRewardAvailable
    ? "Once per UTC day. No streaks or wager requirements."
    : "Your credits are ready for whenever you want to play.";
  if (typeof balance === "number") updateBalance(balance);
}

async function loadAccount() {
  if (isLoadingAccount) return;
  isLoadingAccount = true;
  try {
    const data = await request("/api/account");
    renderAccount(data.account, data.balance, data.dailyRewardAvailable);
  } finally {
    isLoadingAccount = false;
  }
}

async function loadLeaderboard() {
  const { entries } = await request("/api/leaderboard");
  const list = document.querySelector("#leaderboard-list");
  list.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No players have opted in yet.";
    list.append(empty);
    return;
  }
  entries.forEach((entry, index) => {
    const item = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = `${index + 1}. ${entry.displayName}`;
    const score = document.createElement("strong");
    score.textContent = `${entry.bestBalance.toLocaleString()} credits`;
    item.append(name, score);
    list.append(item);
  });
}

function showAccountDialog(mode = "login") {
  setAuthPasswordVisible(false);
  if (currentAccount) {
    accountAuth.hidden = true;
    accountProfile.hidden = false;
    profileMessage.textContent = "";
    document.querySelector("#account-dialog-title").textContent = "Your account";
    accountDialog.showModal();
    return;
  }
  accountAuth.hidden = false;
  accountProfile.hidden = true;
  setAuthMode(mode);
  accountDialog.showModal();
}

async function shareContent({ title, text, url = window.location.origin }) {
  if (navigator.share) {
    await navigator.share({ title, text, url });
    return "Shared.";
  }
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return "Copied a share link to your clipboard.";
  }
  return "Sharing is unavailable in this browser.";
}

function setConnectionStatus(connected) {
  connectionStatus.textContent = connected ? "GAME SERVER CONNECTED" : "RECONNECTING TO GAME SERVER";
  connectionDot.classList.toggle("status-dot-offline", !connected);
}

let socketSessionRetryScheduled = false;
socket.on("connect", () => {
  socketSessionRetryScheduled = false;
  setConnectionStatus(true);
});
socket.on("disconnect", () => setConnectionStatus(false));
socket.on("connect_error", (error) => {
  setConnectionStatus(false);
  if (/websocket/i.test(String(error?.message || "")) && socket.io?.opts) {
    socket.io.opts.transports = ["polling", "websocket"];
  }
  if (!socketSessionRetryScheduled && /session|missing|invalid/i.test(String(error?.message || ""))) {
    socketSessionRetryScheduled = true;
    fetch("/api/state", { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((state) => {
        if (state?.authenticated && typeof state.balance === "number") updateBalance(state.balance);
        if (!socket.connected) socket.connect();
      })
      .catch(() => {})
      .finally(() => {
        window.setTimeout(() => {
          socketSessionRetryScheduled = false;
        }, 1200);
      });
  }
  console.warn("Game server connection retrying:", error.message);
});
socket.on("balance_update", updateBalance);
socket.on("lobby_config_updated", (nextConfig) => {
  if (nextConfig && typeof nextConfig === "object") {
    renderLobbyConfig(nextConfig);
  } else {
    void loadLobbyConfig();
  }
});
request("/api/state")
  .then(async (state) => {
    updateAppLoader("Session ready. Loading your account and game catalog…", 58);
    if (state?.authenticated && typeof state.balance === "number") {
      updateBalance(state.balance);
    } else {
      displayedBalance = undefined;
      balanceElement.textContent = "—";
    }
    socket.connect();
    await Promise.all([loadAccount(), loadLeaderboard()]);
    updateAppLoader("Live catalog synchronized…", 90);
    finishAppLoading();
  })
  .catch((error) => {
    document.body.classList.remove("auth-loading");
    balanceElement.textContent = "Unavailable";
    setConnectionStatus(false);
    failAppLoading(error);
  });

document.querySelector("#hero-signup").addEventListener("click", () => showAccountDialog("register"));
document.querySelector("#community-signup").addEventListener("click", () => showAccountDialog("register"));
loginTab.addEventListener("click", () => setAuthMode("login"));
registerTab.addEventListener("click", () => setAuthMode("register"));
toggleAuthPasswordButton?.addEventListener("click", () => {
  setAuthPasswordVisible(authForm.elements.password.type === "password");
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = document.querySelector("#auth-submit");
  submitButton.disabled = true;
  authMessage.textContent = "";
  const formData = new FormData(authForm);
  const identifierValue = String(formData.get("email") || "").trim();
  const payload = authMode === "register"
    ? {
        email: identifierValue,
        password: formData.get("password"),
        displayName: formData.get("displayName"),
        country: formData.get("country") || "US",
        leaderboardOptIn: formData.has("leaderboardOptIn"),
      }
    : {
        identifier: identifierValue,
        password: formData.get("password"),
      };
  try {
    const data = await request(authMode === "register" ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    currentAccount = data.account ?? null;
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: Boolean(data.account),
        scopeKey: data.account?.scopeKey ?? "guest",
        displayName: data.account?.displayName ?? null,
        country: data.account?.country ?? null,
        preferredCurrency: data.account?.preferredCurrency ?? null,
        currency: data.currency ?? data.account?.currency ?? null,
        balance: data.balance,
      },
      { broadcast: true },
    );
    updateBalance(data.balance, { broadcast: true });
    await loadAccount();
    await loadLeaderboard();
    socket.disconnect();
    socket.connect();
    accountDialog.close();
    authForm.reset();
  } catch (error) {
    authMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector("button");
  submitButton.disabled = true;
  profileMessage.textContent = "";
  try {
    const res = await request("/api/account/profile", {
      method: "POST",
      body: JSON.stringify({
        displayName: form.elements.displayName.value,
        leaderboardOptIn: form.elements.leaderboardOptIn.checked,
        country: form.elements.country?.value || "US",
        preferredCurrency: form.elements.preferredCurrency?.value || "",
      }),
    });
    if (res.account) {
      currentAccount = res.account;
      window.LuckyLoungeShell?.setAuthState(
        {
          authenticated: true,
          scopeKey: res.account.scopeKey ?? "guest",
          displayName: res.account.displayName ?? null,
          country: res.account.country ?? null,
          preferredCurrency: res.account.preferredCurrency ?? null,
          currency: res.currency ?? res.account.currency ?? null,
          balance: typeof res.balance === "number" ? res.balance : undefined,
        },
        { broadcast: true },
      );
    }
    await Promise.all([loadAccount(), loadLeaderboard()]);
    profileMessage.textContent = "Profile saved.";
  } catch (error) {
    profileMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

dailyRewardButton.addEventListener("click", async () => {
  dailyRewardButton.disabled = true;
  rewardStatus.textContent = "Claiming your daily demo grant…";
  try {
    const result = await request("/api/rewards/daily", { method: "POST", body: "{}" });
    renderAccount(result.account, result.balance, result.dailyRewardAvailable);
    window.LuckyLoungeShell?.setBalance(result.balance, { broadcast: true });
    rewardStatus.textContent = `Added ${result.amount} virtual credits. No streaks—come back whenever you like.`;
  } catch (error) {
    rewardStatus.textContent = error.message;
    await loadAccount();
  }
});

document.querySelector("#share-lounge").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    button.textContent = await shareContent({
      title: "Lucky Lounge",
      text: "Come try Lucky Lounge—free casino-style games with virtual credits only.",
    });
  } catch (error) {
    if (error.name !== "AbortError") console.error("Could not share the lounge:", error);
  }
});

document.querySelector("#share-achievements").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const badges = currentAccount?.achievements?.map((achievement) => achievement.title) ?? [];
  try {
    button.textContent = await shareContent({
      title: "Lucky Lounge achievements",
      text: `${currentAccount?.displayName ?? "A player"} earned ${badges.length ? badges.join(", ") : "their first Lucky Lounge badge"}.`,
    });
  } catch (error) {
    if (error.name !== "AbortError") console.error("Could not share achievements:", error);
  }
});

document.querySelector("#sign-out").addEventListener("click", async () => {
  try {
    await request("/api/auth/logout", { method: "POST", body: "{}" });
    currentAccount = null;
    displayedBalance = undefined;
    balanceElement.textContent = "—";
    window.LuckyLoungeShell?.setAuthState(
      { authenticated: false, scopeKey: "guest", displayName: null, balance: null },
      { broadcast: true },
    );
    await loadAccount();
    await loadLeaderboard();
    socket.disconnect();
    socket.connect();
    accountDialog.close();
  } catch (error) {
    profileMessage.textContent = error.message;
  }
});

window.LuckyLoungeShell?.onChange(({ authChanged }) => {
  if (!authChanged || isLoadingAccount) return;
  void loadAccount();
  void loadLeaderboard();
  if (socket.connected) {
    socket.disconnect();
    socket.connect();
  }
});

document.querySelector("#sound-toggle").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const sequence = ++soundToggleSequence;
  const enable = !soundEnabled;
  button.disabled = true;
  if (enable && AudioContextClass) {
    try {
      audioContext ??= new AudioContextClass();
      getMasterGainNode();
      await audioContext.resume();
      if (sequence !== soundToggleSequence) return;
      soundEnabled = true;
      toggleCasinoAmbience(true);
    } catch (error) {
      if (sequence !== soundToggleSequence) return;
      soundEnabled = false;
      console.error("Could not enable interface sounds and lounge music:", error);
    }
  } else {
    soundEnabled = false;
    toggleCasinoAmbience(false);
  }
  button.textContent = `Sound: ${soundEnabled ? "on" : "off"}`;
  button.setAttribute("aria-pressed", String(soundEnabled));
  button.setAttribute("aria-label", soundEnabled
    ? "Disable interface sounds and lounge music"
    : "Enable interface sounds and lounge music");
  button.title = soundEnabled
    ? "Disables interface sounds and fades out the synthesized lounge music"
    : "Enables synthesized interface sounds and lounge music";
  try {
    window.localStorage.setItem("lucky-lounge-sound", soundEnabled ? "on" : "off");
  } catch (error) {
    console.warn("Could not save the sound preference:", error);
  }
  button.disabled = false;
});

const lobbySoundToggle = document.querySelector("#sound-toggle");
if (!soundEnabled) {
  lobbySoundToggle.textContent = "Sound: off";
  lobbySoundToggle.setAttribute("aria-pressed", "false");
  lobbySoundToggle.setAttribute("aria-label", "Enable interface sounds and lounge music");
}

if (soundEnabled && AudioContextClass) {
  const enableLobbySoundOnGesture = async () => {
    try {
      audioContext ??= new AudioContextClass();
      getMasterGainNode();
      await audioContext.resume();
      if (!soundEnabled) return;
      toggleCasinoAmbience(true);
    } catch (error) {
      console.warn("The browser blocked the first automatic audio start:", error);
    }
  };
  window.addEventListener("pointerdown", enableLobbySoundOnGesture, { once: true });
  window.addEventListener("keydown", enableLobbySoundOnGesture, { once: true });
}

function inferGameKeyFromElement(el) {
  const href = el.getAttribute("href") || "";
  const match = href.match(/[?&]game=([^&]+)/i);
  if (match) return decodeURIComponent(match[1]).toLowerCase();
  const card = el.closest("[data-game], .game-card");
  if (card?.dataset?.game) return card.dataset.game.toLowerCase();
  const className = card?.className || "";
  for (const key of ["blackjack", "baccarat", "poker", "threecard", "roulette", "craps", "coin", "dice"]) {
    if (className.includes(`${key}-card`)) return key;
  }
  return "";
}

function renderLobbyConfig(config) {
  if (!config || typeof config !== "object") return;

  const bannerEl = document.querySelector("#lobby-warning-banner");
  if (bannerEl) {
    const maintenance = config.maintenance && typeof config.maintenance === "object" ? config.maintenance : null;
    const banner = config.banner && typeof config.banner === "object" ? config.banner : null;

    if (maintenance?.enabled) {
      const title = typeof maintenance.title === "string" && maintenance.title.trim()
        ? maintenance.title.trim()
        : "Maintenance Mode";
      const msg = typeof maintenance.message === "string" && maintenance.message.trim()
        ? maintenance.message.trim()
        : "Temporary maintenance in progress.";
      const eta = typeof maintenance.estimatedReturn === "string" && maintenance.estimatedReturn.trim()
        ? ` (ETA: ${maintenance.estimatedReturn.trim()})`
        : "";
      bannerEl.dataset.severity = "critical";
      bannerEl.textContent = `${title}: ${msg}${eta}`;
      bannerEl.hidden = false;
    } else if (banner?.enabled && typeof banner.text === "string" && banner.text.trim()) {
      bannerEl.dataset.severity = banner.severity || "info";
      bannerEl.textContent = banner.text.trim();
      bannerEl.hidden = false;
    } else {
      bannerEl.textContent = "";
      bannerEl.hidden = true;
      delete bannerEl.dataset.severity;
    }
  }

  const dealsEl = document.querySelector("#lobby-deals-bar");
  if (dealsEl) {
    const deals = Array.isArray(config.deals) ? config.deals : [];
    if (deals.length > 0) {
      const items = deals.map((deal) => {
        const chip = document.createElement("span");
        chip.className = "deal-chip";
        const bonus = Number(deal.bonusCredits || 0);
        const bonusLabel = bonus > 0 ? ` (+${bonus.toLocaleString()} credits)` : "";
        const desc = deal.description ? ` · ${deal.description}` : "";
        chip.textContent = `${deal.title}${bonusLabel}${desc}`;
        return chip;
      });
      dealsEl.replaceChildren(...items);
      dealsEl.hidden = false;
    } else {
      dealsEl.replaceChildren();
      dealsEl.hidden = true;
    }
  }

  const maintenanceActive = Boolean(config.maintenance?.enabled);
  const disabledSet = new Set(
    (Array.isArray(config.disabledGames) ? config.disabledGames : [])
      .map((g) => String(g || "").toLowerCase())
      .filter(Boolean)
  );

  document.querySelectorAll(".game-card").forEach((card) => {
    const link = card.querySelector("a.play-button, a[href*='game=']");
    const gameKey = inferGameKeyFromElement(link || card);
    const isDisabled = maintenanceActive || Boolean(gameKey && disabledSet.has(gameKey));
    card.classList.toggle("game-disabled", isDisabled);
    card.dataset.disabled = String(isDisabled);
    const infoRow = card.querySelector(".game-title-row");
    let badge = card.querySelector(".game-status-badge");
    if (isDisabled && infoRow) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "tag game-status-badge";
        infoRow.append(badge);
      }
      badge.textContent = maintenanceActive ? "MAINTENANCE" : "PAUSED";
    } else if (badge) {
      badge.remove();
    }
    if (link) {
      link.setAttribute("aria-disabled", String(isDisabled));
      if (!link.dataset.originalLabel) {
        link.dataset.originalLabel = link.textContent || "";
      }
      link.textContent = isDisabled
        ? (maintenanceActive ? "Temporarily unavailable" : "Game paused")
        : link.dataset.originalLabel;
      if (isDisabled) {
        link.dataset.disabledGame = "true";
      } else {
        delete link.dataset.disabledGame;
      }
    }
  });

  document.querySelectorAll(".slot-showcase-card").forEach((card) => {
    const link = card.querySelector("a.play-button");
    const playId = String(card.dataset.playId || "").toLowerCase();
    const isLucky = card.dataset.machine === "lucky";
    const isDisabled = maintenanceActive
      || (playId && disabledSet.has(playId))
      || (isLucky && (disabledSet.has("slots") || disabledSet.has("fortune-slots")));
    card.classList.toggle("game-disabled", isDisabled);
    card.dataset.disabled = String(isDisabled);
    const infoRow = card.querySelector(".game-title-row");
    let badge = card.querySelector(".game-status-badge");
    if (isDisabled && infoRow) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "tag game-status-badge";
        infoRow.append(badge);
      }
      badge.textContent = maintenanceActive ? "MAINTENANCE" : "PAUSED";
    } else if (badge) {
      badge.remove();
    }
    if (link) {
      link.setAttribute("aria-disabled", String(isDisabled));
      if (!link.dataset.originalLabel) {
        link.dataset.originalLabel = link.textContent || "";
      }
      link.textContent = isDisabled
        ? (maintenanceActive ? "Temporarily unavailable" : "Cabinet paused")
        : link.dataset.originalLabel;
      if (isDisabled) {
        link.dataset.disabledGame = "true";
      } else {
        delete link.dataset.disabledGame;
      }
    }
  });
}

document.addEventListener("click", (event) => {
  const link = event.target.closest?.("a[data-disabled-game='true'], a[aria-disabled='true']");
  if (!link) return;
  event.preventDefault();
  event.stopPropagation();
  const statusEl = document.querySelector("#game-search-status");
  if (statusEl) {
    statusEl.textContent = "This game is currently unavailable while maintenance or a game pause is active.";
  }
}, true);

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  const target = event.target instanceof Element ? event.target : null;
  if (!target || target.closest("a, button, input, select, textarea, label")) return;
  const selection = window.getSelection?.();
  if (selection && String(selection).trim().length > 0) return;

  const card = target.closest(".game-card, .destination-card, .slot-showcase-card");
  if (!card) return;
  const link = card.querySelector("a.play-button, a[href]");
  if (!link) return;
  if (link.dataset.disabledGame === "true" || link.getAttribute("aria-disabled") === "true") {
    const statusEl = document.querySelector("#game-search-status");
    if (statusEl) {
      statusEl.textContent = "This game is currently unavailable while maintenance or a game pause is active.";
    }
    return;
  }
  const href = link.getAttribute("href");
  if (href) {
    playInterfaceCue();
    window.location.assign(href);
  }
});

async function loadLobbyConfig() {
  try {
    const response = await fetch("/api/lobby-config", { cache: "no-store" });
    if (!response.ok) return;
    const config = await response.json();
    renderLobbyConfig(config);
  } catch {
    // Keep existing lobby state if offline or request interrupted
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadLobbyConfig, { once: true });
} else {
  loadLobbyConfig();
}

function initSupportTicketForm() {
  const form = document.querySelector("#lobby-support-form");
  if (!form || form.dataset.wired === "true") return;
  form.dataset.wired = "true";

  const statusEl = document.querySelector("#ticket-status");
  const submitBtn = form.querySelector("button[type='submit']");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const emailInput = form.querySelector("[name='email']");
    const subjectInput = form.querySelector("[name='subject']");
    const messageInput = form.querySelector("[name='message']");

    const payload = {
      email: typeof emailInput?.value === "string" ? emailInput.value.trim() : "",
      subject: typeof subjectInput?.value === "string" ? subjectInput.value.trim() : "",
      message: typeof messageInput?.value === "string" ? messageInput.value.trim() : "",
    };

    if (!payload.subject || !payload.message) {
      if (statusEl) statusEl.textContent = "Please enter both a subject and a message.";
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) statusEl.textContent = "Submitting ticket...";

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (statusEl) {
          statusEl.textContent = typeof data.error === "string" ? data.error : "Could not submit ticket.";
        }
        return;
      }
      form.reset();
      if (statusEl) {
        statusEl.textContent = data.ticket?.id
          ? `Ticket ${data.ticket.id} submitted (status: ${data.ticket.status || "pending"}).${data.ticket.response ? " Reply: " + data.ticket.response : ""}`
          : "Ticket submitted.";
      }
    } catch {
      if (statusEl) statusEl.textContent = "Network error while submitting ticket.";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSupportTicketForm, { once: true });
} else {
  initSupportTicketForm();
}


let activeLang = window.BajaI18n?.getStoredLang() ?? "en";

function applyLobbyLanguage(nextLang) {
  activeLang = window.BajaI18n?.setStoredLang(nextLang) ?? (nextLang === "es" ? "es" : "en");
  window.BajaI18n?.applyDomTranslations(document, activeLang);
  const soundBtn = document.querySelector("#sound-toggle");
  if (soundBtn && window.BajaI18n) {
    soundBtn.textContent = window.BajaI18n.t(soundEnabled ? "soundOn" : "soundOff", activeLang);
  }
}

applyLobbyLanguage(activeLang);

document.querySelector("#lang-toggle")?.addEventListener("click", () => {
  applyLobbyLanguage(activeLang === "en" ? "es" : "en");
});


function appendLobbyFeedEvent(ev) {
  if (!ev || typeof ev.text !== "string" || !ev.text.trim()) return;
  const section = document.querySelector("#lobby-event-feed");
  const list = document.querySelector("#lobby-event-list");
  if (!section || !list) return;

  const item = document.createElement("li");
  item.className = "lobby-feed-item";
  if (ev.severity) item.dataset.severity = ev.severity;

  const badge = document.createElement("span");
  badge.className = "lobby-feed-type";
  badge.textContent = String(ev.type || "update").toUpperCase();

  const text = document.createElement("span");
  text.textContent = ev.text.trim();

  item.append(badge, text);
  list.prepend(item);
  while (list.children.length > 8) {
    list.lastElementChild?.remove();
  }
  section.hidden = false;
}

socket.on("lobby_event", appendLobbyFeedEvent);
socket.on("connect", () => {
  void loadLobbyConfig();
});

document.querySelectorAll(".slot-showcase-card img").forEach((img) => {
  img.addEventListener("error", () => {
    if (img.dataset.fallbackApplied === "true") return;
    img.dataset.fallbackApplied = "true";
    const label = (img.alt || "Lucky Lounge Slot").replace(/[<>&"']/g, "").slice(0, 32);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0e1f3d"/><stop offset="100%" stop-color="#050b18"/></linearGradient></defs><rect width="320" height="220" rx="16" fill="url(#g)"/><rect x="14" y="14" width="292" height="192" rx="12" fill="none" stroke="#22d3ee" stroke-opacity="0.55" stroke-width="2"/><rect x="44" y="42" width="232" height="96" rx="10" fill="#071631" stroke="#3b82f6" stroke-width="1.5"/><text x="160" y="96" fill="#22d3ee" font-family="system-ui,sans-serif" font-size="24" font-weight="800" text-anchor="middle">7 · 7 · 7</text><text x="160" y="172" fill="#e6f4ff" font-family="system-ui,sans-serif" font-size="14" font-weight="700" text-anchor="middle">${label}</text></svg>`;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
});

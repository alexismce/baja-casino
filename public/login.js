const navBalance = document.querySelector("#nav-balance");
const authView = document.querySelector("#auth-view");
const profileView = document.querySelector("#profile-view");
const tabLogin = document.querySelector("#tab-login");
const tabRegister = document.querySelector("#tab-register");
const formHeading = document.querySelector("#form-heading");
const formSubtitle = document.querySelector("#form-subtitle");
const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#login-email");
const identifierLabel = document.querySelector("#login-identifier-label");
const displayNameField = document.querySelector("#field-display-name");
const displayNameInput = document.querySelector("#login-display-name");
const passwordInput = document.querySelector("#login-password");
const togglePasswordBtn = document.querySelector("#toggle-password");
const passwordHint = document.querySelector("#password-hint");
const leaderboardField = document.querySelector("#field-leaderboard");
const leaderboardCheckbox = document.querySelector("#login-leaderboard");
const loginCountrySelect = document.querySelector("#login-country");
const authFeedback = document.querySelector("#auth-feedback");
const authSubmitBtn = document.querySelector("#auth-submit-btn");

const profileHeading = document.querySelector("#profile-heading");
const profileEmail = document.querySelector("#profile-email");
const profileAdminLink = document.querySelector("#profile-admin-link");
const statBalance = document.querySelector("#stat-balance");
const statBest = document.querySelector("#stat-best");
const statGames = document.querySelector("#stat-games");
const statWins = document.querySelector("#stat-wins");
const profileForm = document.querySelector("#profile-form");
const profileDisplayName = document.querySelector("#profile-display-name");
const profileCountrySelect = document.querySelector("#profile-country");
const profileCurrencySelect = document.querySelector("#profile-currency");
const profileLeaderboard = document.querySelector("#profile-leaderboard");
const profileFeedback = document.querySelector("#profile-feedback");
const claimDailyBtn = document.querySelector("#claim-daily-btn");
const badgesList = document.querySelector("#badges-list");
const signOutBtn = document.querySelector("#sign-out-btn");

let authMode = new URLSearchParams(window.location.search).get("mode") === "register" ? "register" : "login";
let isRefreshingAccount = false;

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: {
      ...(options.headers ?? {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data.error === "string" ? data.error : `Request failed (HTTP ${response.status}).`);
  }
  return data;
}

function showFeedback(el, text, state = "error") {
  if (!text) {
    el.hidden = true;
    el.textContent = "";
    delete el.dataset.state;
    return;
  }
  el.hidden = false;
  el.dataset.state = state;
  el.textContent = text;
}

function updatePasswordHint() {
  if (authMode !== "register") {
    passwordHint.hidden = true;
    return;
  }
  passwordHint.hidden = false;
  const len = passwordInput.value.length;
  if (len >= 12) {
    passwordHint.dataset.valid = "true";
    passwordHint.textContent = `Strong length (${len} / 12+ characters).`;
  } else {
    delete passwordHint.dataset.valid;
    passwordHint.textContent = `Use at least 12 characters (${len}/12).`;
  }
}

function setPasswordVisible(visible) {
  passwordInput.type = visible ? "text" : "password";
  togglePasswordBtn.textContent = visible ? "Hide" : "Show";
  togglePasswordBtn.setAttribute("aria-pressed", String(visible));
  togglePasswordBtn.setAttribute("aria-label", visible ? "Hide password" : "Show password");
}

function setMode(mode) {
  authMode = mode === "register" ? "register" : "login";
  const registering = authMode === "register";
  tabLogin.classList.toggle("active", !registering);
  tabRegister.classList.toggle("active", registering);
  tabLogin.setAttribute("aria-selected", String(!registering));
  tabRegister.setAttribute("aria-selected", String(registering));

  displayNameField.hidden = !registering;
  displayNameInput.disabled = !registering;
  displayNameInput.required = registering;
  leaderboardField.hidden = !registering;
  leaderboardCheckbox.disabled = !registering;

  if (loginCountrySelect) {
    const savedOpt = loginCountrySelect.querySelector('option[value=""]');
    if (savedOpt) {
      savedOpt.hidden = registering;
      savedOpt.disabled = registering;
    }
    if (registering && !loginCountrySelect.value) {
      loginCountrySelect.value = navigator.language?.toLowerCase().startsWith("es-mx") ? "MX" : "US";
    } else if (!registering) {
      loginCountrySelect.value = "";
    }
  }

  if (identifierLabel) {
    identifierLabel.textContent = registering ? "Email" : "Username or email";
  }
  emailInput.type = registering ? "email" : "text";
  emailInput.autocomplete = registering ? "email" : "username";
  emailInput.placeholder = registering ? "you@example.com" : "Username or email";

  if (registering) {
    passwordInput.setAttribute("minlength", "12");
    passwordInput.autocomplete = "new-password";
    passwordInput.placeholder = "At least 12 characters";
    formHeading.textContent = "Create your account";
    formSubtitle.textContent = "Your current guest demo credits transfer into your saved account.";
    authSubmitBtn.textContent = "Create account";
  } else {
    passwordInput.removeAttribute("minlength");
    passwordInput.autocomplete = "current-password";
    passwordInput.placeholder = "Enter your password";
    displayNameInput.value = "";
    leaderboardCheckbox.checked = false;
    formHeading.textContent = "Welcome back";
    formSubtitle.textContent = "Enter your username or email and password to resume your saved session.";
    authSubmitBtn.textContent = "Sign in";
  }
  showFeedback(authFeedback, "");
  updatePasswordHint();
}

function updateShellNavBalance(balance, { broadcast = false } = {}) {
  if (!window.LuckyLoungeShell?.isAuthenticated?.()) {
    navBalance.textContent = "—";
    return;
  }
  const num = Number(balance);
  if (!Number.isFinite(num)) return;
  window.LuckyLoungeShell?.setBalance(num, { broadcast });
  navBalance.textContent = window.LuckyLoungeShell
    ? window.LuckyLoungeShell.formatReadout(num)
    : `${num.toLocaleString()} credits`;
}

function renderSignedInView(data, { broadcast = false, syncShell = true } = {}) {
  const account = data?.account ?? null;
  const balance = data?.balance;
  const dailyRewardAvailable = Boolean(data?.dailyRewardAvailable);
  const signedIn = Boolean(account);

  if (syncShell) {
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: signedIn,
        scopeKey: account?.scopeKey ?? "guest",
        displayName: account?.displayName ?? null,
        country: account?.country ?? null,
        preferredCurrency: account?.preferredCurrency ?? null,
        currency: account?.currency ?? data?.currency ?? null,
        balance: signedIn && typeof balance === "number" ? balance : null,
      },
      { broadcast },
    );
  }
  if (signedIn && typeof balance === "number") {
    updateShellNavBalance(balance, { broadcast });
  } else if (!signedIn) {
    navBalance.textContent = "—";
  }

  if (!signedIn) {
    authView.hidden = false;
    profileView.hidden = true;
    if (profileAdminLink) profileAdminLink.hidden = true;
    profileHeading.textContent = "";
    profileEmail.textContent = "";
    statBalance.textContent = "0";
    statBest.textContent = "0";
    statGames.textContent = "0";
    statWins.textContent = "0";
    profileForm?.reset();
    badgesList.replaceChildren();
    showFeedback(profileFeedback, "");
    return;
  }
  authView.hidden = true;
  profileView.hidden = false;
  if (profileAdminLink) profileAdminLink.hidden = account.role !== "admin";
  profileHeading.textContent = `Welcome, ${account.displayName}`;
  profileEmail.textContent = account.username
    ? `@${account.username} · ${account.email}${account.role === "admin" ? " · Administrator" : ""}`
    : account.email;
  statBalance.textContent = Number(balance ?? 0).toLocaleString();
  statBest.textContent = Number(account.bestBalance ?? 0).toLocaleString();
  statGames.textContent = Number(account.gamesPlayed ?? 0).toLocaleString();
  statWins.textContent = Number(account.wins ?? 0).toLocaleString();
  profileDisplayName.value = account.displayName;
  if (profileCountrySelect) profileCountrySelect.value = account.country || "US";
  if (profileCurrencySelect) profileCurrencySelect.value = account.preferredCurrency || "";
  profileLeaderboard.checked = Boolean(account.leaderboardOptIn);
  claimDailyBtn.disabled = !dailyRewardAvailable;
  claimDailyBtn.textContent = dailyRewardAvailable ? "Claim 100 daily credits" : "Today's grant claimed";

  const badges = Array.isArray(account.achievements) ? account.achievements : [];
  if (!badges.length) {
    const empty = document.createElement("li");
    empty.className = "muted";
    empty.textContent = "Play your first table round or slot spin to unlock badges.";
    badgesList.replaceChildren(empty);
  } else {
    badgesList.replaceChildren(
      ...badges.map((badge) => {
        const li = document.createElement("li");
        li.textContent = `${badge.title} — ${badge.description}`;
        return li;
      }),
    );
  }
}

async function refreshAccountState() {
  if (isRefreshingAccount) return;
  isRefreshingAccount = true;
  try {
    const accountData = await apiRequest("/api/account");
    renderSignedInView(accountData, { broadcast: false, syncShell: true });
  } catch (error) {
    navBalance.textContent = "Offline";
    showFeedback(authFeedback, error.message, "error");
  } finally {
    isRefreshingAccount = false;
  }
}

window.LuckyLoungeShell?.onChange(({ authenticated, balance, authChanged }) => {
  if (!authenticated) {
    navBalance.textContent = "—";
  } else if (typeof balance === "number") {
    updateShellNavBalance(balance);
  }
  if (authChanged && !isRefreshingAccount) {
    void refreshAccountState();
  }
});

tabLogin.addEventListener("click", () => setMode("login"));
tabRegister.addEventListener("click", () => setMode("register"));
passwordInput.addEventListener("input", updatePasswordHint);
togglePasswordBtn.addEventListener("click", () => {
  setPasswordVisible(passwordInput.type === "password");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const identifier = emailInput.value.trim();
  const password = passwordInput.value;
  if (!identifier) {
    showFeedback(
      authFeedback,
      authMode === "register"
        ? "Enter your account email address."
        : "Enter your username or email address.",
    );
    emailInput.focus();
    return;
  }
  if (!password) {
    showFeedback(authFeedback, "Enter your password.");
    passwordInput.focus();
    return;
  }
  if (authMode === "register") {
    const displayName = displayNameInput.value.trim();
    if (displayName.length < 3 || displayName.length > 20) {
      showFeedback(authFeedback, "Choose a display name between 3 and 20 characters.");
      displayNameInput.focus();
      return;
    }
    if (password.length < 12) {
      showFeedback(authFeedback, "Choose a password of at least 12 characters.");
      passwordInput.focus();
      return;
    }
  }

  authSubmitBtn.disabled = true;
  showFeedback(authFeedback, "");
  try {
    const payload =
      authMode === "register"
        ? { email: identifier, password }
        : { identifier, password };
    const selectedCountry = loginCountrySelect?.value || "";
    if (authMode === "register") {
      payload.displayName = displayNameInput.value.trim();
      payload.leaderboardOptIn = leaderboardCheckbox.checked;
      payload.country = selectedCountry || "US";
    } else if (selectedCountry) {
      payload.country = selectedCountry;
    }
    const result = await apiRequest(
      authMode === "register" ? "/api/auth/register" : "/api/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
    );
    loginForm.reset();
    setPasswordVisible(false);
    renderSignedInView(result, { broadcast: true });
  } catch (error) {
    showFeedback(authFeedback, error.message, "error");
  } finally {
    authSubmitBtn.disabled = false;
  }
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const saveBtn = document.querySelector("#save-profile-btn");
  saveBtn.disabled = true;
  showFeedback(profileFeedback, "");
  try {
    const res = await apiRequest("/api/account/profile", {
      method: "POST",
      body: JSON.stringify({
        displayName: profileDisplayName.value.trim(),
        leaderboardOptIn: profileLeaderboard.checked,
        country: profileCountrySelect?.value || "US",
        preferredCurrency: profileCurrencySelect?.value || "",
      }),
    });
    if (res.currency) {
      window.LuckyLoungeShell?.setCurrency(res.currency);
    }
    renderSignedInView(
      {
        account: res.account,
        balance: res.balance,
        currency: res.currency,
        dailyRewardAvailable: !claimDailyBtn.disabled,
      },
      { broadcast: true, syncShell: true },
    );
    await refreshAccountState();
    showFeedback(profileFeedback, "Profile updated.", "success");
  } catch (error) {
    showFeedback(profileFeedback, error.message, "error");
  } finally {
    saveBtn.disabled = false;
  }
});

claimDailyBtn.addEventListener("click", async () => {
  claimDailyBtn.disabled = true;
  showFeedback(profileFeedback, "");
  try {
    const result = await apiRequest("/api/rewards/daily", { method: "POST", body: "{}" });
    renderSignedInView(result, { broadcast: true });
    showFeedback(profileFeedback, `Added ${result.amount} virtual credits to your balance.`, "success");
  } catch (error) {
    showFeedback(profileFeedback, error.message, "error");
    await refreshAccountState();
  }
});

signOutBtn.addEventListener("click", async () => {
  signOutBtn.disabled = true;
  try {
    await apiRequest("/api/auth/logout", { method: "POST", body: "{}" });
    setMode("login");
    renderSignedInView({ account: null, balance: null, dailyRewardAvailable: false }, { broadcast: true });
  } catch (error) {
    showFeedback(profileFeedback, error.message, "error");
  } finally {
    signOutBtn.disabled = false;
  }
});

const demoAccountsBox = document.querySelector("#demo-test-accounts");
let demoAccountsEnabled = false;

async function syncDemoQuickFill() {
  try {
    const cfg = await apiRequest("/api/lobby-config");
    demoAccountsEnabled = Boolean(cfg?.demoAccountsEnabled);
    if (demoAccountsBox) {
      demoAccountsBox.hidden = !demoAccountsEnabled;
    }
  } catch {
    demoAccountsEnabled = false;
    if (demoAccountsBox) demoAccountsBox.hidden = true;
  }
}

document.querySelector("#fill-admin")?.addEventListener("click", () => {
  if (!demoAccountsEnabled) return;
  setMode("login");
  emailInput.value = "admin";
  passwordInput.value = "TJ 1 2 3 4 5 6 678";
  showFeedback(authFeedback, "Filled Admin credentials. Click Sign in.", "success");
});
document.querySelector("#fill-rios")?.addEventListener("click", () => {
  if (!demoAccountsEnabled) return;
  setMode("login");
  emailInput.value = "rios";
  passwordInput.value = "12345678";
  showFeedback(authFeedback, "Filled Rios (Admin) credentials. Click Sign in.", "success");
});
document.querySelector("#fill-test")?.addEventListener("click", () => {
  if (!demoAccountsEnabled) return;
  setMode("login");
  emailInput.value = "test";
  passwordInput.value = "test";
  showFeedback(authFeedback, "Filled Test User credentials. Click Sign in.", "success");
});

setMode(authMode);
void syncDemoQuickFill();
void refreshAccountState();


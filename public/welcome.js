const welcomeMain = document.querySelector("#welcome-main");
const redirectNotice = document.querySelector("#welcome-redirect-notice");
const navBalance = document.querySelector("#welcome-nav-balance");
const heroGuestStack = document.querySelector("#hero-guest-stack");
const carryoverBalance = document.querySelector("#carryover-balance");
const registerGuestStack = document.querySelector("#register-guest-stack");

const packButtons = [...document.querySelectorAll("[data-pack]")];
const dayButtons = [...document.querySelectorAll("[data-days]")];
const calcStarterEl = document.querySelector("#calc-starter");
const calcBonusRateEl = document.querySelector("#calc-bonus-rate");
const calcPackBonusEl = document.querySelector("#calc-pack-bonus");
const calcDaysLabelEl = document.querySelector("#calc-days-label");
const calcDailyBonusEl = document.querySelector("#calc-daily-bonus");
const calcBlackjackEdgeEl = document.querySelector("#calc-blackjack-edge");
const calcTotalCreditsEl = document.querySelector("#calc-total-credits");
const calcTotalMoneyEl = document.querySelector("#calc-total-money");

const registerFormWrap = document.querySelector("#register-form-wrap");
const registerSuccessWrap = document.querySelector("#register-success-wrap");
const registerForm = document.querySelector("#welcome-register-form");
const emailInput = document.querySelector("#welcome-email");
const displayNameInput = document.querySelector("#welcome-display-name");
const passwordInput = document.querySelector("#welcome-password");
const togglePasswordBtn = document.querySelector("#welcome-toggle-password");
const passwordHint = document.querySelector("#welcome-password-hint");
const countrySelect = document.querySelector("#welcome-country");
const leaderboardCheckbox = document.querySelector("#welcome-leaderboard");
const feedbackEl = document.querySelector("#welcome-feedback");
const submitBtn = document.querySelector("#welcome-submit-btn");
const successHeading = document.querySelector("#success-heading");
const successDetail = document.querySelector("#success-detail");

let guestCredits = 1000;
let selectedPack = 2000;
let selectedBonusPct = 0.10;
let selectedDays = 5;
let completedInlineSignup = false;

function formatCredits(amount) {
  return `${Math.round(amount).toLocaleString("en-US")} cr`;
}

function formatMoneyEquiv(credits) {
  const mode = window.LuckyLoungeShell?.getCurrency() || "USD";
  if (window.LuckyLoungeShell) {
    if (mode === "credits") {
      return `${Math.round(credits).toLocaleString("en-US")} virtual credits (${window.LuckyLoungeShell.formatMoney(credits, "USD")})`;
    }
    return `Equivalent to ${window.LuckyLoungeShell.formatMoney(credits, mode)}`;
  }
  return `Equivalent to $${(credits * 0.25).toFixed(2)} USD`;
}

function syncGuestStackCopy() {
  const formatted = `${Math.round(guestCredits).toLocaleString("en-US")} credits`;
  if (heroGuestStack) heroGuestStack.textContent = `${Math.round(guestCredits).toLocaleString("en-US")}-credit`;
  if (carryoverBalance) carryoverBalance.textContent = formatted;
  if (registerGuestStack) registerGuestStack.textContent = formatted;
  if (navBalance && window.LuckyLoungeShell) {
    navBalance.textContent = window.LuckyLoungeShell.formatReadout(guestCredits);
  }
}

function renderCalculator() {
  const starter = Math.max(0, Math.round(guestCredits));
  const packBonus = Math.round(selectedPack * selectedBonusPct);
  const dailyBonus = selectedDays * 100;
  // 20 natural blackjacks at 20-credit base stake: 3:2 pays +30 vs 6:5 pays +24 -> +6 extra per natural = +120 cr
  const blackjackEdgeSaved = 120;
  const totalExtra = starter + packBonus + dailyBonus + blackjackEdgeSaved;

  if (calcStarterEl) calcStarterEl.textContent = formatCredits(starter);
  if (calcBonusRateEl) calcBonusRateEl.textContent = `+${Math.round(selectedBonusPct * 100)}%`;
  if (calcPackBonusEl) calcPackBonusEl.textContent = `+${formatCredits(packBonus)}`;
  if (calcDaysLabelEl) calcDaysLabelEl.textContent = `${selectedDays} days`;
  if (calcDailyBonusEl) calcDailyBonusEl.textContent = `+${formatCredits(dailyBonus)}`;
  if (calcBlackjackEdgeEl) calcBlackjackEdgeEl.textContent = `+${formatCredits(blackjackEdgeSaved)}`;
  if (calcTotalCreditsEl) calcTotalCreditsEl.textContent = `+${formatCredits(totalExtra)}`;
  if (calcTotalMoneyEl) calcTotalMoneyEl.textContent = formatMoneyEquiv(totalExtra);
}

function showFeedback(message, state = "error") {
  if (!feedbackEl) return;
  if (!message) {
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
    delete feedbackEl.dataset.state;
    return;
  }
  feedbackEl.hidden = false;
  feedbackEl.dataset.state = state;
  feedbackEl.textContent = message;
}

function updatePasswordHint() {
  if (!passwordHint || !passwordInput) return;
  const len = passwordInput.value.length;
  if (len >= 12) {
    passwordHint.dataset.valid = "true";
    passwordHint.textContent = `Strong length (${len} / 12+ characters).`;
  } else {
    delete passwordHint.dataset.valid;
    passwordHint.textContent = `Use at least 12 characters (${len}/12).`;
  }
}

function redirectSignedInVisitor() {
  if (completedInlineSignup) return;
  if (welcomeMain) welcomeMain.hidden = true;
  if (redirectNotice) redirectNotice.hidden = false;
  window.location.replace("/");
}

async function initVisitorSession() {
  let state = null;
  if (window.LuckyLoungeShell?.refreshBalance) {
    state = await window.LuckyLoungeShell.refreshBalance();
  }
  if (!state) {
    try {
      const response = await fetch("/api/state", { credentials: "same-origin", cache: "no-store" });
      if (response.ok) state = await response.json();
    } catch {
      // Ignore network hiccup during boot.
    }
  }
  if (!state) return;
  if (state.authenticated) {
    redirectSignedInVisitor();
    return;
  }
  if (typeof state.balance === "number") {
    guestCredits = state.balance;
    window.LuckyLoungeShell?.setBalance(guestCredits);
    syncGuestStackCopy();
    renderCalculator();
  }
}

for (const btn of packButtons) {
  btn.addEventListener("click", () => {
    selectedPack = Number(btn.dataset.pack) || 2000;
    selectedBonusPct = Number(btn.dataset.bonusPct) || 0;
    for (const item of packButtons) {
      const active = item === btn;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    }
    renderCalculator();
  });
}

for (const btn of dayButtons) {
  btn.addEventListener("click", () => {
    selectedDays = Number(btn.dataset.days) || 5;
    for (const item of dayButtons) {
      const active = item === btn;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    }
    renderCalculator();
  });
}

togglePasswordBtn?.addEventListener("click", () => {
  const visible = passwordInput.type === "password";
  passwordInput.type = visible ? "text" : "password";
  togglePasswordBtn.textContent = visible ? "Hide" : "Show";
  togglePasswordBtn.setAttribute("aria-pressed", String(visible));
  togglePasswordBtn.setAttribute("aria-label", visible ? "Hide password" : "Show password");
});

passwordInput?.addEventListener("input", updatePasswordHint);

registerForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const displayName = displayNameInput.value.trim();
  const password = passwordInput.value;

  if (!email) {
    showFeedback("Enter your email address.");
    emailInput.focus();
    return;
  }
  if (displayName.length < 3 || displayName.length > 20) {
    showFeedback("Choose a display name between 3 and 20 characters.");
    displayNameInput.focus();
    return;
  }
  if (password.length < 12) {
    showFeedback("Choose a password of at least 12 characters.");
    passwordInput.focus();
    return;
  }

  submitBtn.disabled = true;
  showFeedback("");
  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        displayName,
        password,
        country: countrySelect?.value || "US",
        leaderboardOptIn: Boolean(leaderboardCheckbox?.checked),
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(typeof result.error === "string" ? result.error : "Registration failed.");
    }

    completedInlineSignup = true;
    const finalBalance = typeof result.balance === "number" ? result.balance : guestCredits;
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: true,
        displayName: result.account?.displayName ?? displayName,
        country: result.account?.country ?? countrySelect?.value ?? "US",
        preferredCurrency: result.account?.preferredCurrency ?? null,
        currency: result.currency ?? result.account?.currency ?? null,
        balance: finalBalance,
      },
      { broadcast: true },
    );

    if (registerFormWrap) registerFormWrap.hidden = true;
    if (registerSuccessWrap) registerSuccessWrap.hidden = false;
    if (successHeading) {
      successHeading.textContent = `Welcome aboard, ${result.account?.displayName ?? displayName}`;
    }
    if (successDetail) {
      successDetail.textContent = `${finalBalance.toLocaleString("en-US")} virtual credits transferred to your saved account. Your first 100 Daily UTC Grant and up to +15% Cashier packs are ready now.`;
    }
  } catch (error) {
    showFeedback(error.message || "Unable to create account right now.", "error");
  } finally {
    submitBtn.disabled = false;
  }
});

window.LuckyLoungeShell?.onChange(({ balance, authKnown, authenticated }) => {
  if (authKnown && authenticated && !completedInlineSignup) {
    redirectSignedInVisitor();
    return;
  }
  if (typeof balance === "number") {
    guestCredits = balance;
    syncGuestStackCopy();
  }
  renderCalculator();
});

syncGuestStackCopy();
renderCalculator();
updatePasswordHint();
void initVisitorSession();

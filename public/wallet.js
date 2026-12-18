const navBalance = document.querySelector("#wallet-nav-balance");
const guestView = document.querySelector("#wallet-guest-view");
const workspace = document.querySelector("#wallet-workspace");
const currencyButtons = [...document.querySelectorAll("[data-wallet-currency]")];

// Guest auth elements
const guestTabLogin = document.querySelector("#guest-tab-login");
const guestTabRegister = document.querySelector("#guest-tab-register");
const guestAuthHeading = document.querySelector("#guest-auth-heading");
const guestAuthSubtitle = document.querySelector("#guest-auth-subtitle");
const guestAuthForm = document.querySelector("#guest-auth-form");
const guestEmailInput = document.querySelector("#guest-email");
const guestIdentifierLabel = document.querySelector("#guest-identifier-label");
const guestNameField = document.querySelector("#guest-name-field");
const guestNameInput = document.querySelector("#guest-display-name");
const guestPasswordInput = document.querySelector("#guest-password");
const guestTogglePwBtn = document.querySelector("#guest-toggle-pw");
const guestPwHint = document.querySelector("#guest-pw-hint");
const guestCountrySelect = document.querySelector("#guest-country");
const guestAuthFeedback = document.querySelector("#guest-auth-feedback");
const guestAuthSubmit = document.querySelector("#guest-auth-submit");

// Workspace KPIs & banners
const walletOwnerMeta = document.querySelector("#wallet-owner-meta");
const walletSignOutBtn = document.querySelector("#wallet-sign-out");
const dailyCheckinBanner = document.querySelector("#daily-checkin-banner");
const dailyBannerMoney = document.querySelector("#daily-banner-money");
const walletClaimDailyBtn = document.querySelector("#wallet-claim-daily");
const kpiBalance = document.querySelector("#kpi-balance");
const kpiBalanceMoney = document.querySelector("#kpi-balance-money");
const kpiDeposited = document.querySelector("#kpi-deposited");
const kpiDepositedCount = document.querySelector("#kpi-deposited-count");
const kpiBonus = document.querySelector("#kpi-bonus");
const kpiWithdrawn = document.querySelector("#kpi-withdrawn");
const kpiWithdrawnCount = document.querySelector("#kpi-withdrawn-count");

// Transfer terminal
const transferTabs = [...document.querySelectorAll("[data-transfer-kind]")];
const depositPacksBlock = document.querySelector("#deposit-packs-block");
const withdrawQuickBlock = document.querySelector("#withdraw-quick-block");
const packButtons = [...document.querySelectorAll("[data-pack-credits]")];
const pctButtons = [...document.querySelectorAll("[data-withdraw-pct]")];
const transferForm = document.querySelector("#transfer-form");
const amountLabel = document.querySelector("#amount-label");
const transferAmountInput = document.querySelector("#transfer-amount");
const transferMoneyReadout = document.querySelector("#transfer-money-readout");
const destinationLabel = document.querySelector("#destination-label");
const transferMethodOptions = document.querySelector("#transfer-method-options");
const summaryPrincipalLabel = document.querySelector("#summary-principal-label");
const summaryPrincipal = document.querySelector("#summary-principal");
const summaryBonusRow = document.querySelector("#summary-bonus-row");
const summaryBonus = document.querySelector("#summary-bonus");
const summaryMethod = document.querySelector("#summary-method");
const summaryTotalLabel = document.querySelector("#summary-total-label");
const summaryTotal = document.querySelector("#summary-total");
const transferFeedback = document.querySelector("#transfer-feedback");
const transferSubmit = document.querySelector("#transfer-submit");
const transferReceipt = document.querySelector("#transfer-receipt");
const receiptTitle = document.querySelector("#receipt-title");
const receiptDetail = document.querySelector("#receipt-detail");

// Saved payment methods
const openLinkMethodBtn = document.querySelector("#open-link-method");
const toggleMethodFormBtn = document.querySelector("#toggle-method-form");
const linkMethodForm = document.querySelector("#link-method-form");
const methodTypeTabs = [...document.querySelectorAll("[data-method-type]")];
const methodBrandLabel = document.querySelector("#method-brand-label");
const methodBrandSelect = document.querySelector("#method-brand");
const methodHolderInput = document.querySelector("#method-holder");
const methodLast4Label = document.querySelector("#method-last4-label");
const methodLast4Input = document.querySelector("#method-last4");
const methodExpiryField = document.querySelector("#method-expiry-field");
const methodExpiryInput = document.querySelector("#method-expiry");
const methodNicknameInput = document.querySelector("#method-nickname");
const methodDefaultCheckbox = document.querySelector("#method-default");
const methodFeedback = document.querySelector("#method-feedback");
const fillSampleMethodBtn = document.querySelector("#fill-sample-method");
const saveMethodBtn = document.querySelector("#save-method-btn");
const savedMethodsList = document.querySelector("#saved-methods-list");

// Ledger
const ledgerFilterButtons = [...document.querySelectorAll("[data-ledger-filter]")];
const ledgerSearchInput = document.querySelector("#ledger-search");
const ledgerBody = document.querySelector("#ledger-body");

let guestMode = "login";
let activeCurrency = window.LuckyLoungeShell?.getCurrency() === "MXN" ? "MXN" : "USD";
let transferKind = "deposit";
let methodFormType = "card";
let ledgerFilter = "all";
let isLoadingWallet = false;
let selectedMethodChoice = { mode: "fallback", type: "card", id: null, label: "Instant Card" };
let walletState = {
  balance: 0,
  account: null,
  methods: [],
  transactions: [],
  totals: { totalDeposited: 0, totalBonusEarned: 0, totalWithdrawn: 0, depositCount: 0, withdrawalCount: 0 },
  dailyRewardAvailable: false,
};

const BRAND_OPTIONS = {
  card: ["Visa", "Mastercard", "Amex"],
  bank: ["Checking", "Savings", "SPEI"],
  paypal: ["PayPal"],
};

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
    const err = new Error(typeof data.error === "string" ? data.error : `Request failed (HTTP ${response.status}).`);
    err.status = response.status;
    throw err;
  }
  return data;
}

function makeRequestId(prefix) {
  if (window.crypto?.randomUUID) return `${prefix}-${window.crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatMoney(credits, currency = activeCurrency) {
  const rate = currency === "MXN" ? 5 : 0.25;
  const value = Number(credits || 0) * rate;
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

function computeBonusCredits(credits, kind = transferKind) {
  if (kind !== "deposit") return 0;
  if (credits >= 5000) return Math.round(credits * 0.15);
  if (credits >= 2000) return Math.round(credits * 0.10);
  if (credits >= 500) return Math.round(credits * 0.05);
  return 0;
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

function setGuestAuthMode(mode) {
  guestMode = mode === "register" ? "register" : "login";
  const registering = guestMode === "register";
  guestTabLogin.classList.toggle("active", !registering);
  guestTabRegister.classList.toggle("active", registering);
  guestTabLogin.setAttribute("aria-selected", String(!registering));
  guestTabRegister.setAttribute("aria-selected", String(registering));
  guestNameField.hidden = !registering;
  guestNameInput.disabled = !registering;
  guestNameInput.required = registering;
  guestPwHint.hidden = !registering;
  if (guestCountrySelect) {
    const savedOpt = guestCountrySelect.querySelector('option[value=""]');
    if (savedOpt) {
      savedOpt.hidden = registering;
      savedOpt.disabled = registering;
    }
    if (registering && !guestCountrySelect.value) {
      guestCountrySelect.value = navigator.language?.toLowerCase().startsWith("es-mx") ? "MX" : "US";
    } else if (!registering) {
      guestCountrySelect.value = "";
    }
  }
  if (guestIdentifierLabel) {
    guestIdentifierLabel.textContent = registering ? "Email" : "Username or email";
  }
  guestEmailInput.type = registering ? "email" : "text";
  guestEmailInput.autocomplete = registering ? "email" : "username";
  guestEmailInput.placeholder = registering ? "you@example.com" : "Username or email";
  if (registering) {
    guestPasswordInput.setAttribute("minlength", "12");
    guestPasswordInput.autocomplete = "new-password";
    guestAuthHeading.textContent = "Create account & unlock Wallet";
    guestAuthSubtitle.textContent = "Your current guest demo credits move directly into your new wallet.";
    guestAuthSubmit.textContent = "Create account & open wallet";
  } else {
    guestPasswordInput.removeAttribute("minlength");
    guestPasswordInput.autocomplete = "current-password";
    guestAuthHeading.textContent = "Unlock your Wallet";
    guestAuthSubtitle.textContent = "Sign in to refill credits, manage saved cards, and view your ledger.";
    guestAuthSubmit.textContent = "Sign in & open wallet";
  }
  showFeedback(guestAuthFeedback, "");
}

function setActiveCurrency(currency, { fromShell = false, skipKpis = false } = {}) {
  const accountCountryFiat = walletState.account?.country === "MX" ? "MXN" : "USD";
  const normalizedFiat = currency === "MXN" ? "MXN" : currency === "USD" ? "USD" : accountCountryFiat;
  activeCurrency = normalizedFiat;
  if (!fromShell && window.LuckyLoungeShell) {
    window.LuckyLoungeShell.setCurrency(currency === "credits" ? "credits" : normalizedFiat);
  }
  packButtons.forEach((btn) => {
    const credits = Number(btn.dataset.packCredits || 0);
    const priceSpan = btn.querySelector("[data-pack-price]");
    if (priceSpan) priceSpan.textContent = formatMoney(credits);
  });
  if (!skipKpis) {
    renderKpis({ animate: false });
  }
  updateTransferSummary();
  renderLedger();
}

function renderKpis({ animate = true } = {}) {
  const balance = Number(walletState.balance || 0);
  const shell = window.LuckyLoungeShell;
  shell?.setBalance(balance, { animate });
  if (shell?.animateBalanceElement) {
    const kpiCard = kpiBalance?.closest?.(".kpi-card") || null;
    shell.animateBalanceElement(navBalance, balance, {
      animate,
      format: (val) => shell.formatReadout(val),
    });
    shell.animateBalanceElement(kpiBalance, balance, {
      animate,
      pulseTarget: kpiCard,
      format: (val) => `${Math.round(val).toLocaleString("en-US")} credits`,
    });
    shell.animateBalanceElement(kpiBalanceMoney, balance, {
      animate,
      pulseTarget: kpiCard,
      format: (val) => formatMoney(Math.round(val)),
    });
  } else {
    navBalance.textContent = `${balance.toLocaleString()} credits · ${formatMoney(balance)}`;
    kpiBalance.textContent = `${balance.toLocaleString()} credits`;
    kpiBalanceMoney.textContent = formatMoney(balance);
  }

  const totals = walletState.totals || {};
  kpiDeposited.textContent = `${Number(totals.totalDeposited || 0).toLocaleString()} credits`;
  kpiDepositedCount.textContent = `${Number(totals.depositCount || 0).toLocaleString()} refill${totals.depositCount === 1 ? "" : "s"}`;
  kpiBonus.textContent = `${Number(totals.totalBonusEarned || 0).toLocaleString()} credits`;
  kpiWithdrawn.textContent = `${Number(totals.totalWithdrawn || 0).toLocaleString()} credits`;
  kpiWithdrawnCount.textContent = `${Number(totals.withdrawalCount || 0).toLocaleString()} withdrawal${totals.withdrawalCount === 1 ? "" : "s"}`;

  dailyBannerMoney.textContent = formatMoney(100);
  dailyCheckinBanner.hidden = !walletState.dailyRewardAvailable;
  if (walletClaimDailyBtn) {
    walletClaimDailyBtn.disabled = !walletState.dailyRewardAvailable;
  }
}

function getDefaultMethodChoice() {
  const saved = walletState.methods || [];
  if (saved.length > 0) {
    const preferred = saved.find((m) => m.isDefault) || saved[0];
    return {
      mode: "saved",
      type: preferred.type,
      id: preferred.id,
      label: preferred.type === "paypal"
        ? `${preferred.brand} (${preferred.last4})`
        : `${preferred.brand} •••• ${preferred.last4}`,
    };
  }
  return { mode: "fallback", type: "card", id: null, label: "Instant Card" };
}

function renderMethodSelector() {
  const saved = walletState.methods || [];
  const options = [
    ...saved.map((m) => ({
      mode: "saved",
      id: m.id,
      type: m.type,
      title: m.label,
      subtitle: m.type === "card"
        ? `${m.holderName} · Exp ${m.expiry || "—"}`
        : m.type === "bank"
          ? `${m.holderName} · ${m.brand} •••• ${m.last4}`
          : `${m.holderName} · ${m.last4}`,
      tag: m.isDefault ? "Default" : m.type.toUpperCase(),
    })),
    {
      mode: "fallback",
      id: null,
      type: "card",
      title: "Instant Debit / Credit Card",
      subtitle: "Quick one-time card refill or payout",
      tag: "CARD",
    },
    {
      mode: "fallback",
      id: null,
      type: "bank",
      title: "Bank Account Transfer",
      subtitle: "Direct checking or SPEI transfer",
      tag: "BANK",
    },
    {
      mode: "fallback",
      id: null,
      type: "paypal",
      title: "PayPal Wallet",
      subtitle: "Instant email wallet transfer",
      tag: "PAYPAL",
    },
  ];

  // Keep valid selection or fall back to default
  const stillValid = options.some((opt) =>
    opt.mode === selectedMethodChoice.mode &&
    opt.id === selectedMethodChoice.id &&
    opt.type === selectedMethodChoice.type,
  );
  if (!stillValid) {
    selectedMethodChoice = getDefaultMethodChoice();
  }

  transferMethodOptions.replaceChildren(...options.map((opt) => {
    const isSelected =
      opt.mode === selectedMethodChoice.mode &&
      opt.id === selectedMethodChoice.id &&
      opt.type === selectedMethodChoice.type;

    const label = document.createElement("label");
    label.className = `method-choice${isSelected ? " selected" : ""}`;

    const main = document.createElement("div");
    main.className = "method-choice-main";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "transferMethodChoice";
    radio.checked = isSelected;
    radio.addEventListener("change", () => {
      selectedMethodChoice = {
        mode: opt.mode,
        id: opt.id,
        type: opt.type,
        label: opt.title,
      };
      renderMethodSelector();
      updateTransferSummary();
    });

    const textWrap = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = opt.title;
    const sub = document.createElement("span");
    sub.textContent = opt.subtitle;
    textWrap.append(strong, sub);

    main.append(radio, textWrap);

    const tag = document.createElement("span");
    tag.className = "method-choice-tag";
    tag.textContent = opt.tag;

    label.append(main, tag);
    return label;
  }));
}

function updateTransferSummary() {
  const raw = Math.max(0, Math.floor(Number(transferAmountInput.value) || 0));
  const clamped = Math.min(10000, raw);
  const bonus = computeBonusCredits(clamped, transferKind);
  const isDeposit = transferKind === "deposit";

  transferMoneyReadout.textContent = formatMoney(clamped);
  summaryPrincipalLabel.textContent = isDeposit ? "Refill principal" : "Withdrawal amount";
  summaryPrincipal.textContent = `${clamped.toLocaleString()} credits (${formatMoney(clamped)})`;
  summaryBonusRow.hidden = !isDeposit;
  summaryBonus.textContent = bonus > 0 ? `+${bonus.toLocaleString()} credits` : "0 credits (500+ unlocks +5%)";
  summaryMethod.textContent = selectedMethodChoice.label;

  if (isDeposit) {
    const totalAdded = clamped + bonus;
    summaryTotalLabel.textContent = "Total credited immediately";
    summaryTotal.textContent = `+${totalAdded.toLocaleString()} credits`;
    transferSubmit.textContent = clamped >= 1
      ? `Add ${totalAdded.toLocaleString()} credits (${formatMoney(clamped)})`
      : "Enter amount to refill";
  } else {
    summaryTotalLabel.textContent = "Payout sent to account / card";
    summaryTotal.textContent = formatMoney(clamped);
    transferSubmit.textContent = clamped >= 1
      ? `Withdraw ${formatMoney(clamped)} (${clamped.toLocaleString()} credits)`
      : "Enter amount to withdraw";
  }

  packButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.packCredits) === clamped);
  });
}

function setTransferKind(kind) {
  transferKind = kind === "withdrawal" ? "withdrawal" : "deposit";
  const isDeposit = transferKind === "deposit";
  transferTabs.forEach((tab) => {
    const active = tab.dataset.transferKind === transferKind;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  depositPacksBlock.hidden = !isDeposit;
  withdrawQuickBlock.hidden = isDeposit;
  amountLabel.textContent = isDeposit
    ? "Custom credit amount (1 – 10,000)"
    : "Credits to withdraw (1 – 10,000)";
  destinationLabel.textContent = isDeposit
    ? "Funding source (Card / Bank / PayPal)"
    : "Payout destination (Card / Bank / PayPal)";
  showFeedback(transferFeedback, "");
  transferReceipt.hidden = true;
  if (!isDeposit && Number(transferAmountInput.value) > walletState.balance && walletState.balance > 0) {
    transferAmountInput.value = String(Math.min(10000, walletState.balance));
  }
  updateTransferSummary();
}

function renderSavedMethods() {
  const methods = walletState.methods || [];
  if (!methods.length) {
    const box = document.createElement("div");
    box.className = "empty-vault";

    const msg = document.createElement("p");
    msg.textContent = "No cards or bank accounts saved yet. Link a payment method (last 4 digits only) for one-click refills and withdrawals.";

    const actions = document.createElement("div");
    actions.className = "empty-vault-actions";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "secondary-btn small-btn";
    addBtn.textContent = "+ Link card or bank";
    addBtn.addEventListener("click", () => {
      linkMethodForm.hidden = false;
      methodHolderInput.focus();
    });

    const quickBtn = document.createElement("button");
    quickBtn.type = "button";
    quickBtn.className = "secondary-btn small-btn";
    quickBtn.textContent = "Quick-add sample Visa •••• 4242";
    quickBtn.addEventListener("click", async () => {
      quickBtn.disabled = true;
      try {
        const res = await apiRequest("/api/wallet/methods", {
          method: "POST",
          body: JSON.stringify({
            type: "card",
            brand: "Visa",
            holderName: walletState.account?.displayName || "Lucky Player",
            last4: "4242",
            expiry: "08/28",
            label: "Everyday Visa",
            setDefault: true,
          }),
        });
        walletState.methods = res.methods;
        selectedMethodChoice = getDefaultMethodChoice();
        renderSavedMethods();
        renderMethodSelector();
        updateTransferSummary();
      } catch (error) {
        showFeedback(methodFeedback, error.message, "error");
      } finally {
        quickBtn.disabled = false;
      }
    });

    actions.append(addBtn, quickBtn);
    box.append(msg, actions);
    savedMethodsList.replaceChildren(box);
    return;
  }

  savedMethodsList.replaceChildren(...methods.map((method) => {
    const tile = document.createElement("article");
    tile.className = `saved-card-tile${method.isDefault ? " is-default" : ""}`;

    const top = document.createElement("div");
    top.className = "saved-card-top";

    const left = document.createElement("div");
    const brand = document.createElement("span");
    brand.className = "saved-card-brand";
    brand.textContent = `${method.brand.toUpperCase()} · ${method.type.toUpperCase()}`;
    const title = document.createElement("p");
    title.className = "saved-card-title";
    title.textContent = method.label;
    left.append(brand, title);

    const digits = document.createElement("span");
    digits.className = "saved-card-digits";
    digits.textContent = method.type === "paypal" ? method.last4 : `•••• ${method.last4}`;

    top.append(left, digits);

    const bottom = document.createElement("div");
    bottom.className = "saved-card-bottom";

    const holder = document.createElement("span");
    holder.textContent = [
      method.holderName,
      method.expiry ? `Exp ${method.expiry}` : null,
      method.isDefault ? "Default method" : null,
    ].filter(Boolean).join(" · ");

    const actions = document.createElement("div");
    actions.className = "saved-card-actions";

    if (!method.isDefault) {
      const defaultBtn = document.createElement("button");
      defaultBtn.type = "button";
      defaultBtn.className = "secondary-btn small-btn";
      defaultBtn.textContent = "Set default";
      defaultBtn.addEventListener("click", async () => {
        defaultBtn.disabled = true;
        try {
          const res = await apiRequest(`/api/wallet/methods/${encodeURIComponent(method.id)}/default`, {
            method: "PATCH",
            body: "{}",
          });
          walletState.methods = res.methods;
          selectedMethodChoice = getDefaultMethodChoice();
          renderSavedMethods();
          renderMethodSelector();
          updateTransferSummary();
        } catch (error) {
          showFeedback(methodFeedback, error.message, "error");
          defaultBtn.disabled = false;
        }
      });
      actions.append(defaultBtn);
    }

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "danger-small-btn";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", async () => {
      delBtn.disabled = true;
      try {
        const res = await apiRequest(`/api/wallet/methods/${encodeURIComponent(method.id)}`, {
          method: "DELETE",
        });
        walletState.methods = res.methods;
        selectedMethodChoice = getDefaultMethodChoice();
        renderSavedMethods();
        renderMethodSelector();
        updateTransferSummary();
      } catch (error) {
        showFeedback(methodFeedback, error.message, "error");
        delBtn.disabled = false;
      }
    });
    actions.append(delBtn);

    bottom.append(holder, actions);
    tile.append(top, bottom);
    return tile;
  }));
}

function renderLedger() {
  const query = ledgerSearchInput.value.trim().toLocaleLowerCase();
  const rows = (walletState.transactions || []).filter((tx) => {
    const matchesFilter = ledgerFilter === "all" || tx.kind === ledgerFilter;
    const matchesSearch = !query ||
      String(tx.referenceCode || "").toLocaleLowerCase().includes(query) ||
      String(tx.methodLabel || "").toLocaleLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "muted";
    td.textContent = "No wallet transfers match this view yet. Add funds or make a withdrawal above to create a receipt.";
    tr.append(td);
    ledgerBody.replaceChildren(tr);
    return;
  }

  ledgerBody.replaceChildren(...rows.map((tx) => {
    const tr = document.createElement("tr");

    const dateTd = document.createElement("td");
    dateTd.textContent = new Date(tx.createdAt).toLocaleString();

    const refTd = document.createElement("td");
    refTd.textContent = tx.referenceCode || "LL-HIST";

    const typeTd = document.createElement("td");
    typeTd.textContent = tx.kind === "deposit"
      ? (tx.bonusAmount > 0 ? `Refill (+${tx.bonusAmount} bonus)` : "Refill")
      : "Withdrawal";

    const methodTd = document.createElement("td");
    methodTd.textContent = tx.methodLabel;

    const creditsTd = document.createElement("td");
    const totalCredits = tx.kind === "deposit" ? tx.amount + (tx.bonusAmount || 0) : tx.amount;
    creditsTd.className = `num ${tx.kind === "deposit" ? "ledger-credit-pos" : "ledger-credit-neg"}`;
    creditsTd.textContent = `${tx.kind === "deposit" ? "+" : "-"}${Number(totalCredits).toLocaleString()}`;

    const valueTd = document.createElement("td");
    valueTd.className = "num";
    valueTd.textContent = formatMoney(tx.amount);

    const balTd = document.createElement("td");
    balTd.className = "num";
    balTd.textContent = `${Number(tx.balanceAfter).toLocaleString()} credits`;

    const statusTd = document.createElement("td");
    statusTd.textContent = "Completed";

    tr.append(dateTd, refTd, typeTd, methodTd, creditsTd, valueTd, balTd, statusTd);
    return tr;
  }));
}

function setMethodFormType(type) {
  methodFormType = ["card", "bank", "paypal"].includes(type) ? type : "card";
  methodTypeTabs.forEach((tab) => {
    const active = tab.dataset.methodType === methodFormType;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const brands = BRAND_OPTIONS[methodFormType];
  methodBrandSelect.replaceChildren(...brands.map((brand) => {
    const opt = document.createElement("option");
    opt.value = brand;
    opt.textContent = brand;
    return opt;
  }));

  if (methodFormType === "card") {
    methodBrandLabel.textContent = "Card network";
    methodLast4Label.textContent = "Last 4 digits";
    methodLast4Input.placeholder = "4242";
    methodLast4Input.maxLength = 4;
    methodLast4Input.inputMode = "numeric";
    methodExpiryField.hidden = false;
    fillSampleMethodBtn.textContent = "Fill sample card";
  } else if (methodFormType === "bank") {
    methodBrandLabel.textContent = "Account type";
    methodLast4Label.textContent = "Last 4 digits";
    methodLast4Input.placeholder = "8891";
    methodLast4Input.maxLength = 4;
    methodLast4Input.inputMode = "numeric";
    methodExpiryField.hidden = true;
    fillSampleMethodBtn.textContent = "Fill sample bank";
  } else {
    methodBrandLabel.textContent = "Provider";
    methodLast4Label.textContent = "PayPal email";
    methodLast4Input.placeholder = "alex@example.com";
    methodLast4Input.maxLength = 80;
    methodLast4Input.inputMode = "email";
    methodExpiryField.hidden = true;
    fillSampleMethodBtn.textContent = "Fill sample PayPal";
  }
  methodLast4Input.value = "";
  methodExpiryInput.value = "";
  showFeedback(methodFeedback, "");
}

function resetWalletState() {
  walletState = {
    balance: 0,
    account: null,
    methods: [],
    transactions: [],
    totals: { totalDeposited: 0, totalBonusEarned: 0, totalWithdrawn: 0, depositCount: 0, withdrawalCount: 0 },
    dailyRewardAvailable: false,
  };
  selectedMethodChoice = { mode: "fallback", type: "card", id: null, label: "Instant Card" };
  const shell = window.LuckyLoungeShell;
  if (shell?.clearBalanceElement) {
    shell.clearBalanceElement(navBalance, "—");
    shell.clearBalanceElement(kpiBalance, "0");
    shell.clearBalanceElement(kpiBalanceMoney, "—");
  } else {
    navBalance.textContent = "—";
    if (kpiBalance) kpiBalance.textContent = "0";
    if (kpiBalanceMoney) kpiBalanceMoney.textContent = "—";
  }
  if (walletOwnerMeta) walletOwnerMeta.textContent = "";
  if (kpiDeposited) kpiDeposited.textContent = "0";
  if (kpiDepositedCount) kpiDepositedCount.textContent = "0 deposits";
  if (kpiBonus) kpiBonus.textContent = "+0";
  if (kpiWithdrawn) kpiWithdrawn.textContent = "0";
  if (kpiWithdrawnCount) kpiWithdrawnCount.textContent = "0 withdrawals";
  savedMethodsList?.replaceChildren();
  transferMethodOptions?.replaceChildren();
  ledgerBody?.replaceChildren();
  if (transferReceipt) transferReceipt.hidden = true;
  if (walletClaimDailyBtn) walletClaimDailyBtn.disabled = false;
  showFeedback(transferFeedback, "");
  showFeedback(methodFeedback, "");
}

async function loadWallet({ broadcast = false } = {}) {
  if (isLoadingWallet) return;
  isLoadingWallet = true;
  try {
    const state = await apiRequest("/api/state");
    if (!state.authenticated) {
      resetWalletState();
      window.LuckyLoungeShell?.setAuthState(
        { authenticated: false, scopeKey: "guest", displayName: null, balance: null },
        { broadcast },
      );
      guestView.hidden = false;
      workspace.hidden = true;
      return;
    }
    const bal = Number(state.balance ?? 0);
    const data = await apiRequest("/api/wallet");
    walletState = data;
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: true,
        scopeKey: data.account?.scopeKey ?? state.scopeKey ?? "guest",
        displayName: data.account?.displayName ?? state.displayName ?? null,
        country: data.account?.country ?? state.country ?? null,
        preferredCurrency: data.account?.preferredCurrency ?? state.preferredCurrency ?? null,
        currency: data.account?.currency ?? state.currency ?? null,
        balance: Number(data.balance ?? bal),
      },
      { broadcast },
    );
    const resolvedWalletCurrency = data.account?.currency ?? state.currency ?? "USD";
    setActiveCurrency(resolvedWalletCurrency, { fromShell: true, skipKpis: true });
    guestView.hidden = true;
    workspace.hidden = false;
    walletOwnerMeta.textContent = `${data.account.displayName} (${data.account.email}) · ${data.account.country || "US"} · Display ${resolvedWalletCurrency}`;
    selectedMethodChoice = getDefaultMethodChoice();
    renderKpis({ animate: true });
    renderSavedMethods();
    renderMethodSelector();
    updateTransferSummary();
    renderLedger();
  } catch (error) {
    if (error.status === 401) {
      resetWalletState();
      window.LuckyLoungeShell?.setAuthState(
        { authenticated: false, scopeKey: "guest", displayName: null, balance: null },
        { broadcast },
      );
      guestView.hidden = false;
      workspace.hidden = true;
      return;
    }
    navBalance.textContent = "Offline";
  } finally {
    isLoadingWallet = false;
  }
}

// Guest auth handlers
guestTabLogin.addEventListener("click", () => setGuestAuthMode("login"));
guestTabRegister.addEventListener("click", () => setGuestAuthMode("register"));
guestTogglePwBtn.addEventListener("click", () => {
  const visible = guestPasswordInput.type === "password";
  guestPasswordInput.type = visible ? "text" : "password";
  guestTogglePwBtn.textContent = visible ? "Hide" : "Show";
  guestTogglePwBtn.setAttribute("aria-pressed", String(visible));
});

guestAuthForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const identifier = guestEmailInput.value.trim();
  const password = guestPasswordInput.value;
  if (!identifier || !password) {
    showFeedback(
      guestAuthFeedback,
      guestMode === "register"
        ? "Enter your email and password."
        : "Enter your username or email and password.",
    );
    return;
  }
  if (guestMode === "register") {
    const displayName = guestNameInput.value.trim();
    if (displayName.length < 3 || displayName.length > 20) {
      showFeedback(guestAuthFeedback, "Choose a display name between 3 and 20 characters.");
      return;
    }
    if (password.length < 12) {
      showFeedback(guestAuthFeedback, "New accounts require at least 12 characters.");
      return;
    }
  }
  guestAuthSubmit.disabled = true;
  showFeedback(guestAuthFeedback, "");
  try {
    const payload =
      guestMode === "register"
        ? { email: identifier, password }
        : { identifier, password };
    const selectedCountry = guestCountrySelect?.value || "";
    if (guestMode === "register") {
      payload.displayName = guestNameInput.value.trim();
      payload.leaderboardOptIn = false;
      payload.country = selectedCountry || "US";
    } else if (selectedCountry) {
      payload.country = selectedCountry;
    }
    const authResult = await apiRequest(guestMode === "register" ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    guestAuthForm.reset();
    window.LuckyLoungeShell?.setAuthState(
      {
        authenticated: Boolean(authResult.account),
        scopeKey: authResult.account?.scopeKey ?? "guest",
        displayName: authResult.account?.displayName ?? null,
        country: authResult.account?.country ?? null,
        preferredCurrency: authResult.account?.preferredCurrency ?? null,
        currency: authResult.currency ?? authResult.account?.currency ?? null,
        balance: authResult.balance,
      },
      { broadcast: true },
    );
    await loadWallet({ broadcast: true });
  } catch (error) {
    showFeedback(guestAuthFeedback, error.message, "error");
  } finally {
    guestAuthSubmit.disabled = false;
  }
});

walletSignOutBtn?.addEventListener("click", async () => {
  walletSignOutBtn.disabled = true;
  try {
    if (window.LuckyLoungeShell?.signOut) {
      await window.LuckyLoungeShell.signOut();
    } else {
      await apiRequest("/api/auth/logout", { method: "POST", body: "{}" });
    }
    resetWalletState();
    await loadWallet({ broadcast: true });
  } catch (error) {
    showFeedback(transferFeedback, error.message, "error");
  } finally {
    walletSignOutBtn.disabled = false;
  }
});

// Currency & daily grant handlers
window.LuckyLoungeShell?.onChange(({ authenticated, currency, authChanged }) => {
  setActiveCurrency(currency, { fromShell: true });
  if (!authenticated) {
    resetWalletState();
    guestView.hidden = false;
    workspace.hidden = true;
    return;
  }
  if (authChanged && !isLoadingWallet) {
    void loadWallet();
  }
});

currencyButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!window.LuckyLoungeShell) {
      setActiveCurrency(btn.dataset.walletCurrency);
    }
  });
});

walletClaimDailyBtn.addEventListener("click", async () => {
  walletClaimDailyBtn.disabled = true;
  try {
    await apiRequest("/api/rewards/daily", { method: "POST", body: "{}" });
    await loadWallet({ broadcast: true });
  } catch (error) {
    showFeedback(transferFeedback, error.message, "error");
    walletClaimDailyBtn.disabled = false;
  }
});

// Cashier terminal handlers
transferTabs.forEach((tab) => {
  tab.addEventListener("click", () => setTransferKind(tab.dataset.transferKind));
});

packButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    transferAmountInput.value = btn.dataset.packCredits || "500";
    updateTransferSummary();
  });
});

pctButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const pct = Number(btn.dataset.withdrawPct || 0.25);
    const available = Math.min(10000, Math.max(0, Number(walletState.balance || 0)));
    const amount = Math.max(1, Math.min(10000, Math.floor(available * pct)));
    transferAmountInput.value = available > 0 ? String(amount) : "0";
    updateTransferSummary();
  });
});

transferAmountInput.addEventListener("input", updateTransferSummary);

openLinkMethodBtn.addEventListener("click", () => {
  linkMethodForm.hidden = false;
  methodHolderInput.focus();
});

toggleMethodFormBtn.addEventListener("click", () => {
  linkMethodForm.hidden = !linkMethodForm.hidden;
  if (!linkMethodForm.hidden) methodHolderInput.focus();
});

transferForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const amount = Math.floor(Number(transferAmountInput.value));
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 10000) {
    showFeedback(transferFeedback, "Enter a whole amount between 1 and 10,000 credits.");
    return;
  }
  if (transferKind === "withdrawal" && amount > walletState.balance) {
    showFeedback(transferFeedback, "Withdrawal exceeds your available balance.");
    return;
  }

  transferSubmit.disabled = true;
  showFeedback(transferFeedback, "");
  transferReceipt.hidden = true;
  try {
    const result = await apiRequest("/api/wallet/transfer", {
      method: "POST",
      body: JSON.stringify({
        kind: transferKind,
        amount,
        currency: activeCurrency,
        methodId: selectedMethodChoice.mode === "saved" ? selectedMethodChoice.id : null,
        methodType: selectedMethodChoice.type,
        requestId: makeRequestId(`wallet-${transferKind}`),
      }),
    });
    const tx = result.transaction;
    const totalCredited = tx.kind === "deposit" ? tx.amount + (tx.bonusAmount || 0) : tx.amount;
    receiptTitle.textContent = tx.kind === "deposit"
      ? `Refill complete · +${totalCredited.toLocaleString()} credits added`
      : `Withdrawal complete · ${formatMoney(tx.amount)} sent`;
    receiptDetail.textContent = `Reference ${tx.referenceCode} via ${tx.methodLabel}. New balance: ${Number(result.balance).toLocaleString()} credits (${formatMoney(result.balance)}).`;
    transferReceipt.hidden = false;
    await loadWallet({ broadcast: true });
  } catch (error) {
    showFeedback(transferFeedback, error.message, "error");
  } finally {
    transferSubmit.disabled = false;
    updateTransferSummary();
  }
});

// Method vault handlers
methodTypeTabs.forEach((tab) => {
  tab.addEventListener("click", () => setMethodFormType(tab.dataset.methodType));
});

fillSampleMethodBtn.addEventListener("click", () => {
  methodHolderInput.value = walletState.account?.displayName || "Alex Rivera";
  if (methodFormType === "card") {
    methodBrandSelect.value = "Visa";
    methodLast4Input.value = "4242";
    methodExpiryInput.value = "08/28";
    methodNicknameInput.value = "Everyday Visa";
  } else if (methodFormType === "bank") {
    methodBrandSelect.value = "Checking";
    methodLast4Input.value = "8891";
    methodNicknameInput.value = "Main Checking";
  } else {
    methodBrandSelect.value = "PayPal";
    methodLast4Input.value = walletState.account?.email || "player@example.com";
    methodNicknameInput.value = "Personal PayPal";
  }
});

linkMethodForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  saveMethodBtn.disabled = true;
  showFeedback(methodFeedback, "");
  try {
    const res = await apiRequest("/api/wallet/methods", {
      method: "POST",
      body: JSON.stringify({
        type: methodFormType,
        brand: methodBrandSelect.value,
        holderName: methodHolderInput.value.trim(),
        last4: methodLast4Input.value.trim(),
        expiry: methodFormType === "card" ? methodExpiryInput.value.trim() : "",
        label: methodNicknameInput.value.trim(),
        setDefault: methodDefaultCheckbox.checked,
      }),
    });
    walletState.methods = res.methods;
    selectedMethodChoice = {
      mode: "saved",
      id: res.method.id,
      type: res.method.type,
      label: res.method.type === "paypal"
        ? `${res.method.brand} (${res.method.last4})`
        : `${res.method.brand} •••• ${res.method.last4}`,
    };
    linkMethodForm.reset();
    linkMethodForm.hidden = true;
    renderSavedMethods();
    renderMethodSelector();
    updateTransferSummary();
  } catch (error) {
    showFeedback(methodFeedback, error.message, "error");
  } finally {
    saveMethodBtn.disabled = false;
  }
});

// Ledger filter & search
ledgerFilterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    ledgerFilter = btn.dataset.ledgerFilter || "all";
    ledgerFilterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    renderLedger();
  });
});

ledgerSearchInput.addEventListener("input", renderLedger);
ledgerSearchInput.addEventListener("search", renderLedger);

setGuestAuthMode("login");
setMethodFormType("card");
setTransferKind("deposit");
void loadWallet();

(() => {
  const LANG_STORAGE_KEY = "lucky-lounge-lang";
  const MAX_TOASTS = 50;
  const MAX_VISIBLE = 3;
  const AUTO_DISMISS_MS = 5000;

  const STRINGS = {
    en: {
      bigWin: "Big Win!",
      dailyReward: "Daily Credit Grant",
      levelUp: "Level Up!",
      achievement: "Achievement Unlocked!",
      error: "Error",
      success: "Success",
      dismiss: "Dismiss notification",
    },
    es: {
      bigWin: "¡Gran Premio!",
      dailyReward: "Concesión de Créditos Diarios",
      levelUp: "¡Nivel!",
      achievement: "¡Logro Desbloqueado!",
      error: "Error",
      success: "Éxito",
      dismiss: "Cerrar notificación",
    },
  };

  const TYPE_ICONS = {
    bigWin: "🎰",
    dailyReward: "💰",
    levelUp: "🎖️",
    achievement: "🏆",
    error: "⚠️",
    success: "✓",
  };

  let toastQueue = [];
  const visibleToasts = [];
  const autoDismissTimers = new Map();

  function normalizeLang(lang) {
    return String(lang || "").toLowerCase().startsWith("es") ? "es" : "en";
  }

  function getStoredLang() {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved) return normalizeLang(saved);
    } catch {}
    return "en";
  }

  function setStoredLang(lang) {
    const normalized = normalizeLang(lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {}
    return normalized;
  }

  function t(key, lang = getStoredLang()) {
    const active = normalizeLang(lang);
    return STRINGS[active]?.[key] ?? STRINGS.en[key] ?? key;
  }

  function getOrCreateToastContainer() {
    let container = document.getElementById("toast-container");
    if (!container && document.body) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "baja-toast-container";
      container.setAttribute("aria-relevant", "additions removals");
      document.body.appendChild(container);
    }
    return container;
  }

  function removeToast(id) {
    const timer = autoDismissTimers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      autoDismissTimers.delete(id);
    }

    const visibleIdx = visibleToasts.indexOf(id);
    if (visibleIdx !== -1) visibleToasts.splice(visibleIdx, 1);

    const record = toastQueue.find((item) => item.id === id);
    if (record) record.dismissed = true;
    toastQueue = toastQueue.filter((item) => item.id !== id);

    const el = document.getElementById(`toast-${id}`);
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

  function showToast(toast) {
    if (toast.dismissed) return;

    const container = getOrCreateToastContainer();
    if (!container) return;

    const isError = toast.type === "error";
    const toastEl = document.createElement("div");
    toastEl.id = `toast-${toast.id}`;
    toastEl.className = `baja-toast baja-toast-${toast.type}`;
    toastEl.setAttribute("role", isError ? "alert" : "status");
    toastEl.setAttribute("aria-live", isError ? "assertive" : "polite");

    const row = document.createElement("div");
    row.className = "baja-toast-row";

    const iconEl = document.createElement("span");
    iconEl.className = "baja-toast-icon";
    iconEl.setAttribute("aria-hidden", "true");
    iconEl.textContent = TYPE_ICONS[toast.type] || "ℹ️";
    row.appendChild(iconEl);

    const bodyEl = document.createElement("div");
    bodyEl.className = "baja-toast-body";

    const titleEl = document.createElement("strong");
    titleEl.className = "baja-toast-title";
    titleEl.textContent = String(toast.title);
    bodyEl.appendChild(titleEl);

    if (toast.message) {
      const messageEl = document.createElement("p");
      messageEl.className = "baja-toast-message";
      messageEl.textContent = String(toast.message);
      bodyEl.appendChild(messageEl);
    }
    row.appendChild(bodyEl);

    if (toast.action && typeof toast.action.onClick === "function") {
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = "baja-toast-action";
      actionBtn.textContent = String(toast.action.label || t("success"));
      actionBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        toast.action.onClick();
        removeToast(toast.id);
      });
      row.appendChild(actionBtn);
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "baja-toast-close";
    closeBtn.setAttribute("aria-label", t("dismiss"));
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      removeToast(toast.id);
    });
    row.appendChild(closeBtn);

    toastEl.appendChild(row);
    container.appendChild(toastEl);
    visibleToasts.push(toast.id);

    const duration = Number.isFinite(toast.duration) && toast.duration > 0
      ? toast.duration
      : AUTO_DISMISS_MS;
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, duration);
    autoDismissTimers.set(toast.id, timer);
  }

  function pushToast({ type = "success", title, message, duration = AUTO_DISMISS_MS, action = null } = {}) {
    const safeType = Object.prototype.hasOwnProperty.call(TYPE_ICONS, type) ? type : "success";
    const id = `${safeType}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const toast = {
      id,
      type: safeType,
      title: title || t(safeType),
      message: message || "",
      duration,
      action,
      createdAt: Date.now(),
      dismissed: false,
    };

    toastQueue.unshift(toast);
    if (toastQueue.length > MAX_TOASTS) toastQueue.pop();

    while (visibleToasts.length >= MAX_VISIBLE) {
      const oldestId = visibleToasts[0];
      if (!oldestId) break;
      removeToast(oldestId);
    }

    showToast(toast);
    return id;
  }

  window.BajaToast = {
    pushToast,
    removeToast,
    t,
    getStoredLang,
    setStoredLang,
  };
})();

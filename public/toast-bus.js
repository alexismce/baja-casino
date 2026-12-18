(() => {
  const STORAGE_KEY = "lucky-lounge-toast-history";

  const MAX_TOASTS = 50;
  const AUTO_DISMISS_MS = 5000;

  const STRINGS = {
    en: {
      bigWin: "Big Win!",
      dailyReward: "Daily Credit Grant",
      levelUp: "Level Up!",
      achievement: "Achievement Unlocked!",
      error: "Error",
      success: "Success",
    },
    es: {
      bigWin: "¡Gran Premio!",
      dailyReward: "Concesión de Créditos Diarios",
      levelUp: "¡Nivel!",
      achievement: "¡Logro Desbloqueado!",
      error: "Error",
      success: "Éxito",
    },
  };

  let toastQueue = [];
  let visibleToasts = new Set();
  let autoDismissTimers = new Map();

  function normalizeLang(lang) {
    return String(lang || "").toLowerCase().startsWith("es") ? "es" : "en";
  }

  function getStoredLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeLang(saved);
    } catch {}
    return "en";
  }

  function setStoredLang(lang) {
    const normalized = normalizeLang(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {}
    return normalized;
  }

  function t(key, lang = getStoredLang()) {
    const active = normalizeLang(lang);
    return STRINGS[active]?.[key] ?? STRINGS.en[key] ?? key;
  }

  function pushToast({ type, title, message, duration = AUTO_DISMISS_MS, action = null }) {
    const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const toast = {
      id,
      type,
      title: title || t(type),
      message: message || "",
      duration,
      action,
      createdAt: Date.now(),
      dismissed: false,
    };

    toastQueue.unshift(toast);
    if (toastQueue.length > MAX_TOASTS) toastQueue.pop();

    // Remove oldest if we have too many visible
    const currentlyVisible = [...visibleToasts].filter(id => document.getElementById(`toast-${id}`));
    if (visibleToasts.size >= 3 && currentlyVisible.length >= 3) {
      const oldestId = [...visibleToasts].find(id => !document.getElementById(`toast-${id}`));
      if (oldestId) removeToast(oldestId);
    }

    showToast(toast);
    return id;
  }

  function showToast(toast) {
    if (toast.dismissed) return;

    const container = document.getElementById("toast-container");
    if (!container) {
      createToastContainer();
    }

    const toastEl = document.createElement("div");
    toastEl.id = `toast-${toast.id}`;
    toastEl.className = `toast toast-${toast.type}`;
    toastEl.setAttribute("role", "alert");
    toastEl.setAttribute("aria-live", "polite");
    toastEl.style.cssText = `
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 9999;
      min-width: 280px;
      background: var(--ll-surface-translucent);
      border: 1px solid var(--ll-border);
      border-radius: 12px;
      padding: 14px 16px;
      color: var(--ll-cream);
      font-family: var(--ll-font-body, system-ui, sans-serif);
      font-size: 13px;
      line-height: 1.4;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(8px);
      animation: slideIn 300ms cubic-bezier(0.16, 1, 0.3, 1);
      margin-bottom: 12px;
    `;

    // Determine icon/emoji based on type
    const typeIcons = {
      bigWin: "🎰",
      dailyReward: "💰",
      levelUp: "🎖️",
      achievement: "🏆",
      error: "⚠️",
      success: "✓",
    };

    const icon = typeIcons[toast.type] || "ℹ️";

    toastEl.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 18px;">${icon}</span>
        <div style="flex: 1;">
          <strong style="color: var(--ll-brass-bright);">${toast.title}</strong>
          ${toast.message ? `<p style="margin: 4px 0 0; color: var(--ll-muted);">${toast.message}</p>` : ""}
        </div>
        ${toast.action ? `<button class="toast-action" style="margin-left: 10px; background: none; border: none; color: var(--ll-brass); font-family: inherit; font-size: 12px; cursor: pointer;">${t("success")}</button>` : ""}
      </div>
    `;

    // Close button
    const closeBtn = document.createElement("span");
    closeBtn.style.cssText = `
      margin-left: 12px;
      cursor: pointer;
      font-size: 14px;
      color: var(--ll-muted);
      transition: color 150ms ease;
    ";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", () => removeToast(toast.id));
    toastEl.querySelector("div").appendChild(closeBtn);

    container.appendChild(toastEl);
    visibleToasts.add(toast.id);

    // Auto dismiss
    const timer = setTimeout(() => {
      if (!toast.dismissed) removeToast(toast.id);
    }, toast.duration);
    autoDismissTimers.set(toast.id, timer);

    // Click outside to dismiss
    toastEl.addEventListener("click", (e) => {
      if (e.target === toastEl || e.target.className.includes("toast")) {
        removeToast(toast.id);
      }
    });
  }

  function removeToast(id) {
    const el = document.getElementById(`toast-${id}`);
    if (el) {
      el.style.animation = "slideOut 200ms cubic-bezier(0.23, 1, 0.32, 1)";
      el.addEventListener("animationend", () => {
        if (el && el.parentNode) {
          el.parentNode.removeChild(el);
        }
        visibleToasts.delete(id);
        autoDismissTimers.delete(id);
      });
    }
    // Remove from queue too
    toastQueue = toastQueue.filter(t => t.id !== id);
  }

  function createToastContainer() {
    const container = document.createElement("div");
    container.id = "toast-container";
    container.style.cssText = `
      position: fixed;
      right: 20px;
      top: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 12px;
    `;
    document.body.appendChild(container);
  }

  // Auto-cleanup old toasts from localStorage history
  function cleanupToastHistory() {
    try {
      const history = window.localStorage.getItem(STORAGE_KEY);
      if (history) {
        // Just keep it as a reference; we use queue in memory
      }
    } catch {}
  }

  // Initialize on load
  cleanupToastHistory();

  window.BajaToast = {
    pushToast,
    removeToast,
    t,
    getStoredLang,
    setStoredLang,
  };
})();
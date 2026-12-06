(() => {
  const STORAGE_KEY = "lucky-lounge-lang";

  const STRINGS = {
    en: {
      brandDemo: "DEMO",
      demoCreditsLabel: "DEMO CREDITS",
      signIn: "Sign in",
      createAccount: "Create account",
      myLounge: "My lounge",
      soundOn: "Sound: on",
      soundOff: "Sound: off",
      langToggle: "ES",
      langToggleAria: "Switch language to Spanish",
      gamesTitle: "Find your next game",
      searchPlaceholder: "Search games",
      communityTitle: "A lounge that remembers you",
      bonusTitle: "Daily demo grant",
      leaderboardTitle: "Top lounge scores",
      howTitle: "Simple, transparent, just for fun",
      supportTitle: "Submit a support ticket",
      ticketSubmit: "Submit ticket",
    },
    es: {
      brandDemo: "DEMO",
      demoCreditsLabel: "CRÉDITOS DEMO",
      signIn: "Iniciar sesión",
      createAccount: "Crear cuenta",
      myLounge: "Mi sala",
      soundOn: "Sonido: activado",
      soundOff: "Sonido: apagado",
      langToggle: "EN",
      langToggleAria: "Cambiar idioma a inglés",
      gamesTitle: "Elige tu próximo juego",
      searchPlaceholder: "Buscar juegos",
      communityTitle: "Una sala que te recuerda",
      bonusTitle: "Bono diario demo",
      leaderboardTitle: "Mejores puntuaciones",
      howTitle: "Cómo funciona: simple y sin presión",
      supportTitle: "Enviar un ticket de soporte",
      ticketSubmit: "Enviar ticket",
    },
  };

  function normalizeLang(lang) {
    return String(lang || "").toLowerCase().startsWith("es") ? "es" : "en";
  }

  function getStoredLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeLang(saved);
    } catch {}
    return normalizeLang(window.navigator?.language || "en");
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

  function applyDomTranslations(root = document, lang = getStoredLang()) {
    const active = normalizeLang(lang);
    if (root === document && document.documentElement) {
      document.documentElement.lang = active;
    }
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key, active);
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && "placeholder" in el) el.placeholder = t(key, active);
    });
    const toggle = root.querySelector("#lang-toggle");
    if (toggle) {
      toggle.textContent = t("langToggle", active);
      toggle.setAttribute("aria-label", t("langToggleAria", active));
      toggle.setAttribute("aria-pressed", String(active === "es"));
    }
  }

  window.BajaI18n = { STORAGE_KEY, STRINGS, normalizeLang, getStoredLang, setStoredLang, t, applyDomTranslations };
})();

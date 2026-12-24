/* CanaHost 2.0 — Persistent Bilingual Engine (EN / 简体中文) */
(function () {
  const STORAGE_KEY = "canahost_lang";
  const SUPPORTED = ["en", "zh"];

  function resolveKey(obj, path) {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    if (SUPPORTED.includes(qLang)) {
      try { localStorage.setItem(STORAGE_KEY, qLang); } catch (_) {}
      return qLang;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return "en";
  }

  function applyLanguage(lang) {
    if (!SUPPORTED.includes(lang)) lang = "en";
    const dict = (window.CANAHOST_LOCALES && window.CANAHOST_LOCALES[lang]) || {};
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}

    // Update page <title>, meta description & OpenGraph metadata
    const pageKey = document.body.getAttribute("data-page") || "home";
    const titleVal = resolveKey(dict, `meta.${pageKey}_title`);
    const descVal = resolveKey(dict, `meta.${pageKey}_desc`);
    if (titleVal) {
      document.title = titleVal;
      const ogT = document.querySelector('meta[property="og:title"]');
      if (ogT) ogT.setAttribute("content", titleVal);
    }
    if (descVal) {
      const mDesc = document.querySelector('meta[name="description"]');
      if (mDesc) mDesc.setAttribute("content", descVal);
      const ogD = document.querySelector('meta[property="og:description"]');
      if (ogD) ogD.setAttribute("content", descVal);
    }

    // Update all text elements
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = resolveKey(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });

    // Update placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = resolveKey(dict, el.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    // Toggle active state on EN / 中文 buttons
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const isAct = btn.getAttribute("data-set-lang") === lang;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", String(isAct));
    });

    // Preserve selected language in internal page links
    document.querySelectorAll("a[data-internal-link]").forEach((a) => {
      const baseHref = a.getAttribute("data-base-href") || a.getAttribute("href");
      if (!a.getAttribute("data-base-href")) a.setAttribute("data-base-href", baseHref);
      const parts = baseHref.split("#");
      const cleanPath = parts[0].split("?")[0];
      const hash = parts[1] ? `#${parts[1]}` : "";
      a.setAttribute("href", `${cleanPath}?lang=${lang}${hash}`);
    });

    window.CANAHOST_CURRENT_LANG = lang;
  }

  window.CanaHostI18n = {
    applyLanguage,
    getLang: () => window.CANAHOST_CURRENT_LANG || detectInitialLang(),
    t: (path) => {
      const lang = window.CANAHOST_CURRENT_LANG || "en";
      return resolveKey((window.CANAHOST_LOCALES && window.CANAHOST_LOCALES[lang]) || {}, path) || path;
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(detectInitialLang());
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.getAttribute("data-set-lang")));
    });
  });
})();

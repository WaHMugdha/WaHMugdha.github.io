(() => {
  const toggle = document.querySelector("[data-theme-toggle]");
  const label = toggle?.querySelector("[data-theme-label]");
  const icon = toggle?.querySelector("[data-theme-icon]");

  if (!(toggle instanceof HTMLButtonElement) || !(label instanceof HTMLSpanElement) || !(icon instanceof HTMLSpanElement)) {
    throw new Error("The theme toggle markup is missing or incomplete.");
  }

  const storageKey = "mugdha-portfolio-theme";
  const isTheme = (value) => value === "light" || value === "dark";
  let theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  try {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (isTheme(savedTheme)) {
      theme = savedTheme;
    }
  } catch (error) {
    if (!(error instanceof DOMException)) {
      throw error;
    }
    console.warn("Could not read the saved theme; using the system preference.", error);
  }

  const applyTheme = (nextTheme) => {
    document.documentElement.dataset.theme = nextTheme;
    const isDark = nextTheme === "dark";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
    label.textContent = isDark ? "Light theme" : "Dark theme";
    icon.textContent = isDark ? "☀" : "☾";
  };

  applyTheme(theme);

  toggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme(theme);

    try {
      window.localStorage.setItem(storageKey, theme);
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }
      console.warn("Could not save the theme preference; this change won't persist after reload.", error);
    }
  });
})();

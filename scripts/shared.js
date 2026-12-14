function initControls({ initialLanguage = document.documentElement.lang, onThemeChange, initializeTheme = false } = {}) {
  const languageButtons = document.querySelectorAll('[data-language]');
  const themeToggle = document.querySelector('.theme-toggle');
  const translatableElements = document.querySelectorAll('[data-en]');

  function updateThemeLabel() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const isEnglish = document.documentElement.lang === 'en';
    const label = isEnglish
      ? (isDark ? 'Switch to light theme' : 'Switch to dark theme')
      : (isDark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw');
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (onThemeChange) onThemeChange(theme);
    updateThemeLabel();
  }

  function setLanguage(language) {
    document.documentElement.lang = language;
    translatableElements.forEach(element => {
      if (!element.hasAttribute('data-pl')) element.dataset.pl = element.textContent;
      element.textContent = language === 'en' ? element.dataset.en : element.dataset.pl;
    });
    ['aria-label', 'title', 'alt'].forEach(attribute => {
      document.querySelectorAll(`[data-en-${attribute}]`).forEach(element => {
        const polishAttribute = `data-pl-${attribute}`;
        if (!element.hasAttribute(polishAttribute)) element.setAttribute(polishAttribute, element.getAttribute(attribute));
        element.setAttribute(attribute, element.getAttribute(`data-${language}-${attribute}`));
      });
    });
    document.querySelector('.language-switch').setAttribute('aria-label', language === 'en' ? 'Page language' : 'Język strony');
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    updateThemeLabel();
  }

  if (initializeTheme) setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  if (initialLanguage) setLanguage(initialLanguage);

  languageButtons.forEach(button => {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.language);
      try {
        localStorage.setItem('language', button.dataset.language);
      } catch (error) {
        console.warn('Unable to save language preference:', error);
      }
    });
  });

  themeToggle.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    try {
      localStorage.setItem('theme', theme);
    } catch (error) {
      console.warn('Unable to save theme preference:', error);
    }
  });

  return { setLanguage };
}

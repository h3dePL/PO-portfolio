function initControls({ initialLanguage = document.documentElement.lang } = {}) {
  const languageButtons = document.querySelectorAll('[data-language]');
  const translatableElements = document.querySelectorAll('[data-en]');

  function setLanguage(language) {
    document.documentElement.lang = language;
    translatableElements.forEach(element => {
      if (!element.hasAttribute('data-pl')) element.dataset.pl = element.textContent;
      element.textContent = language === 'en' ? element.dataset.en : element.dataset.pl;
    });
    ['aria-label', 'title', 'alt', 'href'].forEach(attribute => {
      document.querySelectorAll(`[data-en-${attribute}]`).forEach(element => {
        const polishAttribute = `data-pl-${attribute}`;
        if (!element.hasAttribute(polishAttribute)) element.setAttribute(polishAttribute, element.getAttribute(attribute));
        element.setAttribute(attribute, element.getAttribute(`data-${language}-${attribute}`));
      });
    });
    document.querySelector('.language-switch').setAttribute('aria-label', language === 'en' ? 'Page language' : 'Język strony');
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  }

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

  return { setLanguage };
}

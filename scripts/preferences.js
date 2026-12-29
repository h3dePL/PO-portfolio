try {
  if (document.currentScript.hasAttribute('data-load-language') && localStorage.getItem('language') === 'en') {
    document.documentElement.lang = 'en';
  }
} catch (error) {
  console.warn('Unable to load language preference:', error);
}

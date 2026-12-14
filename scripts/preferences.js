try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark';
  if (document.currentScript.hasAttribute('data-load-language') && localStorage.getItem('language') === 'en') {
    document.documentElement.lang = 'en';
  }
} catch (error) {
  const message = document.currentScript.hasAttribute('data-load-language')
    ? 'Unable to load preferences:'
    : 'Unable to load theme preference:';
  console.warn(message, error);
}

const controls = initControls({
  initialLanguage: null,
  initializeTheme: true,
  onThemeChange(theme) {
    document.querySelectorAll('.prototype-preview img[data-light-src]').forEach(image => {
      image.src = theme === 'dark' ? image.dataset.darkSrc : image.dataset.lightSrc;
    });
  }
});

try {
  if (localStorage.getItem('language') === 'en') controls.setLanguage('en');
} catch (error) {
  console.warn('Unable to load language preference:', error);
}

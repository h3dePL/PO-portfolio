const backToTop = document.querySelector('.back-to-top');

function updateBackToTop() {
  backToTop.hidden = window.scrollY < 200;
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();

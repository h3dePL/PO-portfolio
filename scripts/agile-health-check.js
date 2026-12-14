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

const gardenVision = document.querySelector('.garden-vision');
if (gardenVision) {
  const stage = gardenVision.querySelector('.garden-stage');
  const toggle = gardenVision.querySelector('.garden-toggle');
  const garden = gardenVision.querySelector('.garden-art');
  const lens = gardenVision.querySelector('.garden-lens');
  const maskGlass = gardenVision.querySelector('.garden-mask-glass');
  const clipGlass = gardenVision.querySelector('.garden-clip-glass');
  const normalMarks = gardenVision.querySelector('.garden-normal-marks');
  const magnifiedMarks = gardenVision.querySelector('.garden-magnified-marks');
  const magnification = gardenVision.querySelector('.garden-magnification');
  const marks = [...gardenVision.querySelectorAll('.garden-mark')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const origin = [689, 259];
  const left = [382, 553];
  const middle = [591, 594];
  const right = [883, 526];
  const travel = 1.9 / 1.5;
  const returnStart = 11.2 + travel;
  const fadeInStart = returnStart + travel;
  const cycle = 18;
  let elapsed = 0;
  let previous;
  let frame = null;
  let assetsReady = false;
  let userPaused = false;
  let inView = !('IntersectionObserver' in window);

  function ease(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function between(start, end, progress) {
    const t = ease(progress);
    return start.map((value, i) => value + (end[i] - value) * t);
  }

  function angle(time, start, end) {
    return 90 * Math.max(0, Math.min(time - start, end - start));
  }

  function render(time) {
    const fadeOut = ease((time - 2.5) / 2.5);
    const fadeIn = ease((time - fadeInStart) / 2);
    const opacity = fadeOut * (1 - fadeIn);
    let position = origin;

    if (time >= 5 && time < 6.2) position = between(origin, left, (time - 5) / 1.2);
    else if (time >= 6.2 && time < 7.1) position = left;
    else if (time >= 7.1 && time < 8.9) position = between(left, right, (time - 7.1) / 1.8);
    else if (time >= 8.9 && time < 9.8) position = right;
    else if (time >= 9.8 && time < 9.8 + travel) position = between(right, middle, (time - 9.8) / travel);
    else if (time >= 9.8 + travel && time < returnStart) position = middle;
    else if (time >= returnStart && time < fadeInStart) position = between(middle, origin, (time - returnStart) / travel);

    garden.style.opacity = 1 - fadeOut + fadeIn;
    normalMarks.setAttribute('opacity', opacity);
    magnifiedMarks.setAttribute('opacity', opacity * opacity);
    maskGlass.setAttribute('opacity', opacity);
    lens.setAttribute('opacity', opacity);

    const [x, y] = position;
    [maskGlass, clipGlass].forEach(circle => {
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
    });
    magnification.setAttribute('transform', `translate(${-2 * x} ${-2 * y}) scale(3)`);
    lens.setAttribute('x', x - 129);
    lens.setAttribute('y', y - 134);

    const angles = [0, 0, angle(time, 6.2, 7.1),
      angle(time, 9.8 + travel, returnStart), angle(time, 8.9, 9.8), 0];
    marks.forEach((mark, i) => {
      mark.setAttribute('transform', `rotate(${angles[i]} ${mark.dataset.x} ${mark.dataset.y})`);
    });
  }

  function tick(timestamp) {
    frame = null;
    if (previous !== undefined) elapsed = (elapsed + (timestamp - previous) / 1000) % cycle;
    previous = timestamp;
    render(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function updatePlayback() {
    toggle.hidden = !assetsReady || reducedMotion.matches;
    const shouldRun = assetsReady && inView && !reducedMotion.matches && !document.hidden && !userPaused;
    if (shouldRun && frame === null) {
      previous = undefined;
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
      previous = undefined;
    }
  }

  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    toggle.dataset.paused = String(userPaused);
    const polish = userPaused ? 'Wznów animację' : 'Wstrzymaj animację';
    const english = userPaused ? 'Resume animation' : 'Pause animation';
    ['aria-label', 'title'].forEach(attribute => {
      toggle.setAttribute(`data-pl-${attribute}`, polish);
      toggle.setAttribute(`data-en-${attribute}`, english);
      toggle.setAttribute(attribute, document.documentElement.lang === 'en' ? english : polish);
    });
    updatePlayback();
  });

  function waitForImage(image) {
    return new Promise((resolve, reject) => {
      if (image.complete && image.naturalWidth) {
        resolve();
        return;
      }
      if (image.complete && image.currentSrc) {
        reject(new Error(`Unable to load image: ${image.currentSrc}`));
        return;
      }
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', () => reject(new Error(`Unable to load image: ${image.currentSrc}`)), { once: true });
    });
  }

  function preloadImage(src) {
    const image = new Image();
    image.src = src;
    return waitForImage(image);
  }

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      elapsed = 0;
      render(0);
    }
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      updatePlayback();
    }, { threshold: 0.35 });
    observer.observe(stage);
  }

  Promise.all([waitForImage(garden), preloadImage('lupa-ahc.webp'), preloadImage('logo-mark.svg')])
    .then(() => {
      assetsReady = true;
      updatePlayback();
    })
    .catch(error => console.warn('Unable to start garden animation:', error));
}

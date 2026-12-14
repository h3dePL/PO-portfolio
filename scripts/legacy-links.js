const caseStudySections = ['top', 'odbiorcy', 'vision', 'metryki', 'backlog', 'prototyp', 'roadmapa', 'ai', 'audio', 'about-me-title'];

function redirectOldSectionLink() {
  if (caseStudySections.includes(location.hash.slice(1))) {
    location.replace('agile-health-check.html' + location.search + location.hash);
  }
}

redirectOldSectionLink();
window.addEventListener('hashchange', redirectOldSectionLink);

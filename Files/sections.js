// Native anchors handle scrolling, sharing and browser history.
const nav = document.querySelector('.site-nav');
const strip = nav.querySelector('.sections');
const entries = [...strip.querySelectorAll('a')].map(link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));

let current;
let bottomTarget;
let frame;

function update() {
  frame = null;
  const top = nav.offsetHeight;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let active = entries[0];
  for (const entry of entries) {
    if (entry.section.getBoundingClientRect().top <= top + 12) active = entry;
  }

  // Short sections can share the same final scroll position. Honor a direct
  // selection there, but highlight the last section when reading to the end.
  if (atEnd) {
    active = bottomTarget || entries[entries.length - 1];
  } else {
    bottomTarget = null;
  }

  if (current === active) return;
  current?.link.removeAttribute('aria-current');
  current = active;
  active.link.setAttribute('aria-current', 'location');

  // Reveal the current link on small screens without scrolling the document.
  const item = active.link.getBoundingClientRect();
  const row = strip.getBoundingClientRect();
  if (item.left < row.left || item.right > row.right) {
    strip.scrollLeft += item.left - row.left - (row.width - item.width) / 2;
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function followHash() {
  bottomTarget = entries.find(entry => entry.link.hash === location.hash);
  schedule();
}

for (const entry of entries) {
  entry.link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    bottomTarget = entry;
    schedule();
  });
}

function measure() {
  document.documentElement.style.setProperty('--nav-height', nav.offsetHeight + 'px');
  schedule();
}

measure();
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', measure);
window.addEventListener('hashchange', followHash);
window.addEventListener('pageshow', followHash);
followHash();

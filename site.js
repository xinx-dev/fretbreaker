// The only place to change links. Leave one empty and its button says "Coming soon" by itself.
const LINKS = {
  windows: '',    // the download for Windows
  mac: '',        // the download for Mac
  linux: '',      // the download for Linux
  crew: '',       // $3 a month
  headliner: '',  // $8 a month
  tip: '',        // a one-off tip
};
const VERSION = '';   // for example '1.0, 60 MB'

for (const a of document.querySelectorAll('[data-link]')) {
  const url = LINKS[a.dataset.link];
  if (url) a.href = url;
  else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.textContent = a.dataset.soon || 'Coming soon'; }
}
for (const v of document.querySelectorAll('[data-version]')) v.textContent = VERSION ? 'Version ' + VERSION : '';

// The big download button offers the one for the computer the visitor is on.
const NAMES = { windows: 'Windows', mac: 'Mac', linux: 'Linux' };
function system(n = navigator) {
  const ua = n.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(ua) || (/Mac/.test(ua) && n.maxTouchPoints > 1)) return '';   // an iPad says it's a Mac
  return /Windows/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : /Linux|X11/.test(ua) ? 'linux' : '';
}
function offer(os) {
  for (const a of document.querySelectorAll('[data-mine]')) {
    const url = os ? LINKS[os] : '#all-downloads';   // a phone gets the list
    a.textContent = !os ? 'For Windows, Mac and Linux' : url ? 'Download for ' + NAMES[os] : NAMES[os] + ', coming soon';
    if (url) { a.href = url; a.removeAttribute('aria-disabled'); }
    else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
  }
}
offer(system());

// Links to the full list open it, also from another page.
const all = document.getElementById('all-downloads');
function openAll() { if (all && location.hash === '#all-downloads') { all.open = true; all.scrollIntoView({ block: 'center' }); } }
addEventListener('hashchange', openAll);
document.addEventListener('click', e => { if (e.target.closest('a[href="#all-downloads"]')) setTimeout(openAll); });
openAll();

// The four highways: a click widens one and says what it needs.
const strips = [...document.querySelectorAll('.strip')], says = document.querySelector('.says');
function pick(s) {
  for (const o of strips) o.setAttribute('aria-pressed', o === s);
  document.querySelector('.lead').style.setProperty('--c', s.dataset.color);
  says.querySelector('strong').textContent = s.dataset.needs;
  says.querySelector('span').textContent = s.dataset.text;
}
for (const s of strips) s.addEventListener('click', () => pick(s));

// The strips' videos: silent, only while they're on screen, and not for people who asked for less motion.
const clips = [...document.querySelectorAll('.strip video')], stop = document.querySelector('.stop');
if (clips.length) {
  let on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
  const run = () => {
    stop.textContent = on ? 'Pause videos' : 'Play videos';
    for (const v of clips) { v.muted = true; if (on && seen) v.play().catch(() => {}); else v.pause(); }
  };
  stop.hidden = false;
  stop.addEventListener('click', () => { on = !on; run(); });
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }).observe(document.querySelector('.strips'));
}

// Monthly or just once, on the support page.
const often = [...document.querySelectorAll('.often button')];
for (const b of often) b.addEventListener('click', () => {
  for (const o of often) { o.setAttribute('aria-pressed', o === b); document.getElementById(o.dataset.shows).hidden = o !== b; }
});

// The films. Each one plays while it is in view, pauses when it is not, and
// carries on from where it stopped. Until a film can play, its first frame
// stands in its place as an ordinary picture, so the page works without this.
const films = [...document.querySelectorAll('.film')].map((frame) => ({
  frame,
  video: frame.querySelector('video'),
  button: frame.querySelector('.hold'),
  near: false,
  seen: false,
  loaded: false,
}));
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const square = matchMedia('(max-width: 47.99rem) and (orientation: portrait)'); // same query as the stills in index.html
const bandLayout = matchMedia('not all and ((min-width: 64rem) or ((min-width: 40rem) and (orientation: landscape)))'); // the year is a band at the top

// Held: by the visitor's settings (less motion, less data), then by the button.
let held = calm.matches || Boolean(navigator.connection?.saveData);

// AV1 is a third smaller, but only worth it where the device has a decoder
// chip for it. Everywhere else H.264 is the one that runs cool and smooth.
const codec = (async () => {
  try {
    const { supported, powerEfficient } = await navigator.mediaCapabilities.decodingInfo({
      type: 'file',
      video: { contentType: 'video/mp4; codecs="av01.0.09M.10"', width: 1616, height: 1080, bitrate: 2_000_000, framerate: 60 },
    });
    return supported && powerEfficient ? 'av1' : 'h264';
  } catch {
    return 'h264';
  }
})();

async function load(film, format) {
  if (film.loaded) return;
  film.loaded = true;
  format ??= await codec;
  const { video, frame } = film;
  const at = video.currentTime;
  const url = `films/${frame.dataset.film}-${square.matches ? 'square' : 'wide'}.${format}.mp4`;
  video.src = new URL(url, document.baseURI);
  video.preload = 'auto';
  // Turning a phone changes the crop, not the moment.
  if (at) video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
  const show = () => frame.classList.add('is-live');
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(show);
  else video.addEventListener('timeupdate', show, { once: true });
  video.addEventListener('canplaythrough', queue, { once: true });
  video.onerror = () => {
    if (format !== 'av1') return queue();
    film.loaded = false;
    load(film, 'h264');
  };
  sync(film);
}

// What is in view loads at once. What comes next waits its turn, one film at
// a time, so it never takes bandwidth from the film being watched.
function queue() {
  if (held) return;
  films.filter((f) => f.seen).forEach((f) => load(f));
  if (films.some((f) => f.loaded && f.video.readyState < 4 && !f.video.error)) return;
  const next = films.find((f) => f.near && !f.loaded);
  if (next) load(next);
}

function sync({ seen, loaded, video }) {
  if (!loaded) return;
  if (!seen || held || document.hidden) video.pause();
  // Refused, for example by low power mode: offer the play button instead.
  else video.play().catch((e) => { if (e.name === 'NotAllowedError') hold(true); });
}

function hold(value) {
  held = value;
  root.classList.toggle('is-held', held);
  films.forEach(({ button }) => button.setAttribute('aria-label', held ? 'Play the films' : 'Pause the films'));
  queue();
  films.forEach(sync);
}

// `root: document` keeps the margins working when the page is shown in a frame.
const nearby = new IntersectionObserver((entries) => {
  entries.forEach((e) => { films.find((f) => f.frame === e.target).near = e.isIntersecting; });
  queue();
}, { root: document, rootMargin: '60% 0px' });

// On small screens the year covers the top of the page, and a film behind it is out of view.
let inView;
function watch() {
  inView?.disconnect();
  const band = bandLayout.matches ? Math.round(document.querySelector('.century .digits').offsetHeight) : 0;
  inView = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const film = films.find((f) => f.frame === e.target);
      film.seen = e.isIntersecting;
      sync(film);
    });
    queue();
  }, { root: document, rootMargin: `${-band}px 0px 0px` });
  films.forEach(({ frame }) => inView.observe(frame));
}

films.forEach(({ frame, button }) => {
  button.hidden = false;
  frame.addEventListener('click', () => hold(!held)); // the button, or anywhere on the film
  nearby.observe(frame);
});
hold(held);
new ResizeObserver(watch).observe(document.querySelector('.century .digits'));
document.addEventListener('visibilitychange', () => films.forEach(sync));
calm.addEventListener('change', () => hold(calm.matches));
square.addEventListener('change', () => {
  films.forEach((f) => { f.loaded = false; f.frame.classList.remove('is-live'); });
  queue();
});

// The menu closes once a link in it is used.
const menu = document.getElementById('menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover(); });

// Nairobi time, beside the sign-off.
const clock = document.getElementById('local-time');
const nairobi = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit' });
const tick = () => { clock.textContent = `${nairobi.format(new Date())} in Nairobi`; };
tick();
setInterval(tick, 20_000);

// The phone around the prototype: its size, the credits and the theme. Not part of the product.
const pick = selector => document.querySelector(selector);
const form = pick('#controls');
const frame = pick('#app');
const screen = pick('#screen');
const stage = pick('#stage');
const DEFAULTS = { size: 'large', credits: 'plenty', theme: 'dark' };
const PHONES = { large: { width: 390, height: 844 }, small: { width: 375, height: 667 } };
const switches = [...document.querySelectorAll('.switch')];
const values = () => ({ ...DEFAULTS, ...Object.fromEntries(new FormData(form)) });
// On a phone the prototype is the whole screen, as in the app.
const isPhone = matchMedia('(max-width: 600px), (max-height: 500px)');

for (const [name, value] of Object.entries(DEFAULTS)) form.elements.namedItem(name).value = value;

/** The white pill moves to the choice. It jumps when only the layout changed. */
function placePill(group, isStill) {
  const choice = group.querySelector('input:checked')?.parentElement;
  if (!choice) return;
  group.classList.toggle('is-still', isStill);
  group.style.setProperty('--pill-left', `${choice.offsetLeft}px`);
  group.style.setProperty('--pill-width', `${choice.offsetWidth}px`);
}
const pillObserver = new ResizeObserver(entries => entries.forEach(({ target }) => placePill(target, true)));
switches.forEach(group => pillObserver.observe(group));

/** The whole phone always fits. */
function fitScreen() {
  const phone = PHONES[values().size];
  const scale = isPhone.matches ? 1 : Math.min(1, stage.clientHeight / phone.height);
  const width = isPhone.matches ? stage.clientWidth : phone.width;
  const height = isPhone.matches ? stage.clientHeight : phone.height;
  screen.classList.toggle('is-phone', !isPhone.matches);
  screen.style.width = `${width * scale}px`;
  screen.style.height = `${height * scale}px`;
  screen.style.setProperty('--scale', scale);
  frame.style.width = `${width}px`;
  frame.style.height = `${height}px`;
  frame.style.transform = scale === 1 ? '' : `scale(${scale})`;
}
new ResizeObserver(fitScreen).observe(stage);

const getScene = () => {
  const { credits, theme } = values();
  return { credits, theme };
};

function showControls() {
  const { theme } = values();
  document.documentElement.className = theme;
  pick('#theme-toggle').setAttribute('aria-label', theme === 'dark' ? 'Switch to light' : 'Switch to dark');
  switches.forEach(group => placePill(group, false));
}

/** Sends the choice to the app, without a reload. */
function show() {
  showControls();
  frame.contentWindow?.postMessage({ scene: getScene() }, '*');
}

function start() {
  // Another address each time, so the frame loads again.
  frame.src = `app.html?start=${Date.now()}#${new URLSearchParams(getScene())}`;
}

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('change', () => {
  fitScreen();
  show();
});
pick('#again').addEventListener('click', start);
pick('#theme-toggle').addEventListener('click', () => {
  form.elements.namedItem('theme').value = values().theme === 'dark' ? 'light' : 'dark';
  show();
});

showControls();
fitScreen();
start();

// Guitar Pasal demo: the light, the strings and the cart. Nothing is sent anywhere.
const PRICE = 500;
const NAMES = { white: 'White LED pick', purple: 'Purple LED pick', green: 'Green LED pick' };
const $ = (selector) => document.querySelector(selector);

const store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window: it lasts for this page only */ }
  },
};

// Light
function setLight(colour) {
  if (!Object.hasOwn(NAMES, colour)) return;
  document.documentElement.dataset.led = colour;
  document.querySelectorAll('[data-light]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.light === colour));
  });
}
setLight(store.get('guitarPasalLight') ?? 'white');
document.querySelectorAll('[data-light]').forEach((button) => button.addEventListener('click', () => {
  setLight(button.dataset.light);
  store.set('guitarPasalLight', button.dataset.light);
}));

// Strings: standard tuning, low E first. Each pluck is a burst of noise that decays (Karplus-Strong).
const TUNING = [82.41, 110, 146.83, 196, 246.94, 329.63];
const strings = [...document.querySelectorAll('.string')];
const sounds = [];
let audio;

function pluckSound(frequency) {
  const period = Math.round(audio.sampleRate / frequency);
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = i < period ? Math.random() - 0.5 : 0.498 * (data[i - period] + data[i - period + 1]);
  }
  return buffer;
}

function shake(index) {
  strings[index].classList.remove('ringing');
  void strings[index].getBoundingClientRect(); // restarts the animation
  strings[index].classList.add('ringing');
}

function pluck(index, delay = 0) {
  setTimeout(() => shake(index), delay * 1000);
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  sounds[index] ??= pluckSound(TUNING[index]);
  const source = new AudioBufferSourceNode(audio, { buffer: sounds[index] });
  source.connect(new GainNode(audio, { gain: 0.5 })).connect(audio.destination);
  source.start(audio.currentTime + delay);
}

strings.forEach((string, index) => {
  string.addEventListener('click', () => pluck(index));
  string.addEventListener('pointerenter', () => shake(index));
});
$('#strum')?.addEventListener('click', () => {
  strings.forEach((_, index) => pluck(index, index * 0.045));
  const stage = $('.stage');
  stage.classList.add('strumming');
  setTimeout(() => stage.classList.remove('strumming'), 320);
});

// Cart: { white: 2, green: 1 }
const dialog = $('#cart');
const cart = {};
const saved = store.get('guitarPasalPicks');
for (const id of Object.keys(NAMES)) {
  if (Number.isInteger(saved?.[id]) && saved[id] > 0) cart[id] = Math.min(saved[id], 99);
}

function change(id, by) {
  cart[id] = Math.min((cart[id] ?? 0) + by, 99);
  if (cart[id] <= 0) delete cart[id];
  store.set('guitarPasalPicks', cart);
  render();
}

function stepButton(id, by, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = by > 0 ? '+' : '−';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', () => {
    change(id, by);
    // The list was redrawn, so put the focus back where it was
    const again = dialog.querySelector(`[data-id="${id}"] button:${by > 0 ? 'last' : 'first'}-child`);
    (again ?? $('#close-cart')).focus();
  });
  return button;
}

function render() {
  const ids = Object.keys(NAMES).filter((id) => cart[id]);
  const count = ids.reduce((sum, id) => sum + cart[id], 0);
  $('#cart-count').textContent = count;
  $('#cart-items').replaceChildren(...ids.map((id) => {
    const row = document.createElement('li');
    row.dataset.id = id;
    const name = document.createElement('strong');
    name.textContent = NAMES[id];
    const quantity = document.createElement('div');
    quantity.className = 'quantity';
    const amount = document.createElement('span');
    amount.textContent = cart[id];
    quantity.append(stepButton(id, -1, `One less: ${NAMES[id]}`), amount, stepButton(id, 1, `One more: ${NAMES[id]}`));
    row.append(name, quantity);
    return row;
  }));
  $('#cart-total').textContent = `Rs ${(count * PRICE).toLocaleString('en-IN')}`;
  $('#cart-empty').hidden = count > 0;
  $('#cart-foot').hidden = count === 0;
  $('#cart-done').hidden = true;
}

function empty() {
  for (const id of Object.keys(cart)) delete cart[id];
  store.set('guitarPasalPicks', cart);
  render();
  $('#close-cart').focus();
}

let toastTimer;
document.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', () => {
  change(button.dataset.add, 1);
  $('#toast').textContent = `${NAMES[button.dataset.add]} added`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 2500);
}));
$('#open-cart').addEventListener('click', () => { render(); dialog.showModal(); });
$('#close-cart').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
$('#clear-cart').addEventListener('click', empty);
$('#checkout').addEventListener('click', () => {
  empty();
  $('#cart-empty').hidden = true;
  $('#cart-done').hidden = false;
});
render();

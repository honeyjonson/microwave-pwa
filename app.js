import { WATTS, MAX_SECONDS, convertSeconds, clampSeconds, stepTenSeconds, splitTime } from './convert.js';

const STORAGE_KEY = 'microwave-converter';
const $ = (id) => document.getElementById(id);
const radios = [...document.querySelectorAll('input[name="watt"]')];
const minInput = $('min');
const secInput = $('sec');

const state = load();

function load() {
  const initial = { watt: 500, seconds: 180 };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && WATTS.includes(saved.watt) && Number.isInteger(saved.seconds)) {
      return { watt: saved.watt, seconds: clampSeconds(saved.seconds) };
    }
  } catch { /* 保存領域が使えない・壊れているときは初期値で始める */ }
  return initial;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* 保存できなくても換算は使える */ }
}

function part(value, unit) {
  const number = document.createElement('b');
  number.textContent = value;
  return [number, unit];
}

function renderResults() {
  const rows = WATTS.filter((watt) => watt !== state.watt).map((watt) => {
    const time = splitTime(convertSeconds(state.seconds, state.watt, watt));
    const row = document.createElement('p');
    row.className = 'result';
    const label = document.createElement('span');
    label.className = 'watt';
    label.textContent = `${watt}W`;
    const value = document.createElement('span');
    value.className = 'value';
    if (time.minutes > 0) value.append(...part(time.minutes, '分'));
    if (time.seconds > 0 || time.minutes === 0) value.append(...part(time.seconds, '秒'));
    row.append(label, value);
    return row;
  });
  $('results').replaceChildren(...rows);
}

function renderInputs() {
  const time = splitTime(state.seconds);
  minInput.value = time.minutes;
  secInput.value = time.seconds;
}

function update({ keepInputs = false } = {}) {
  if (!keepInputs) renderInputs();
  $('min-down').disabled = state.seconds < 60;
  $('sec-down').disabled = state.seconds === 0;
  $('min-up').disabled = $('sec-up').disabled = state.seconds === MAX_SECONDS;
  renderResults();
  save();
}

/** 全角数字も受け付け、数字以外は無視する */
function readNumber(input) {
  return Number(input.value.normalize('NFKC').replace(/\D/g, ''));
}

for (const radio of radios) {
  radio.checked = Number(radio.value) === state.watt;
  radio.addEventListener('change', () => {
    state.watt = Number(radio.value);
    update();
  });
}

for (const input of [minInput, secInput]) {
  input.addEventListener('focus', () => input.select());
  // 入力の途中では欄を書き換えず、確定時に「90秒→1分30秒」のように整える
  input.addEventListener('input', () => {
    state.seconds = clampSeconds(readNumber(minInput) * 60 + readNumber(secInput));
    update({ keepInputs: true });
  });
  input.addEventListener('blur', renderInputs);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') input.blur();
  });
}

function onStep(id, next) {
  $(id).addEventListener('click', () => {
    state.seconds = next(state.seconds);
    update();
  });
}
onStep('min-down', (s) => clampSeconds(s - 60));
onStep('min-up', (s) => clampSeconds(s + 60));
onStep('sec-down', (s) => stepTenSeconds(s, -1));
onStep('sec-up', (s) => stepTenSeconds(s, 1));

update();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((error) => {
    console.warn('オフライン機能を有効にできませんでした', error);
  });
}

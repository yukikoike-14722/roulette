// 画面全体: 操作を受け取り、各部品をつなぐ。
// 状態は edit(候補の編集) → spinning(回転中) → result(結果) の 3 つ。

import { buildSlices } from './slices.js';
import { createRng } from './random.js';
import { createSpin, rotationAt, sliceAt } from './spin.js';
import { addCandidate, loadCandidates, saveCandidates, MIN_CANDIDATES } from './candidates.js';
import { COLORS, drawWheel, setRotation } from './wheel.js';
import { createSound } from './sound.js';

const $ = (id) => document.getElementById(id);
const MESSAGES = {
  empty: '',
  duplicate: 'その候補はもう入っています',
  full: '候補は10個までです',
};

const rng = createRng();
const sound = createSound();
let candidates = loadCandidates();
let slices = [];
let rotation = 0;

function setState(state) {
  document.body.dataset.state = state;
  $('editor').inert = state !== 'edit';
  $('editor').hidden = state === 'result';
  $('result').hidden = state !== 'result';
}

function render() {
  slices = buildSlices(candidates.length);
  drawWheel($('wheel'), slices, candidates);
  $('list').replaceChildren(...candidates.map((name, i) => {
    const item = document.createElement('li');
    item.style.setProperty('--color', COLORS[i]);
    const label = document.createElement('span');
    label.textContent = name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `${name}を消す`);
    remove.addEventListener('click', () => update(candidates.filter((c) => c !== name)));
    item.append(label, remove);
    return item;
  }));
  $('spin').disabled = candidates.length < MIN_CANDIDATES;
  $('clear').hidden = candidates.length === 0;
}

function update(next) {
  candidates = next;
  saveCandidates(candidates);
  $('message').textContent = '';
  render();
}

function kickNeedle(direction) {
  $('needle').animate(
    [{ transform: `rotate(${-20 * direction}deg)` }, { transform: 'rotate(0deg)' }],
    { duration: 140, easing: 'ease-out' },
  );
}

function celebrate(color) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('stage').animate(
    [0, -6, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 260 },
  );
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('i');
    piece.style.background = i % 4 === 0 ? 'var(--accent)' : color;
    $('burst').append(piece);
    const angle = (i / 28) * Math.PI * 2;
    const distance = 130 + rng.float() * 110;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    piece.animate(
      [
        { transform: 'translate(0, 0) scale(1.4)', opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(0.3)`, opacity: 0 },
      ],
      { duration: 700 + rng.float() * 400, easing: 'cubic-bezier(.1,.8,.3,1)' },
    ).onfinish = () => piece.remove();
  }
}

function finish() {
  // 結果は、実際に針の下にあるマスから読む(見た目と結果を必ず一致させる)
  const winner = slices[sliceAt(rotation, slices.length)];
  $('winner').textContent = candidates[winner];
  $('winner').style.setProperty('--color', COLORS[winner]);
  setState('result');
  sound.win();
  celebrate(COLORS[winner]);
}

function spin() {
  if (document.body.dataset.state === 'spinning' || candidates.length < MIN_CANDIDATES) return;
  document.activeElement?.blur();
  sound.unlock();
  $('message').textContent = '';
  const plan = createSpin(rotation, slices.length, rng);
  rotation = plan.start;
  // 別のアプリへ移っても続きから再開できるよう、コマ数ではなく実際の経過時間で動かす
  const startedAt = Date.now();
  setState('spinning');

  function frame() {
    const elapsed = Date.now() - startedAt;
    const next = rotationAt(plan, elapsed);
    if (sliceAt(next, slices.length) !== sliceAt(rotation, slices.length)) {
      sound.tick();
      kickNeedle(Math.sign(next - rotation));
    }
    rotation = next;
    setRotation($('wheel'), rotation);
    if (elapsed >= plan.duration) finish();
    else requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const { list, error } = addCandidate(candidates, $('input').value);
  if (error) {
    $('message').textContent = MESSAGES[error];
    return;
  }
  $('input').value = '';
  update(list);
});
$('clear').addEventListener('click', () => update([]));
$('spin').addEventListener('click', spin);
$('again').addEventListener('click', spin);
$('back').addEventListener('click', () => setState('edit'));
window.addEventListener('resize', () => drawWheel($('wheel'), slices, candidates));

setState('edit');
render();

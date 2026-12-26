// 描画: 円は Canvas に一度だけ描き、回転は CSS で行う(毎フレーム描き直すより滑らか)。

// 隣り合う番号と、先頭と末尾の色が似ないように並べてある
export const COLORS = [
  '#ff5a36', '#ffc91f', '#1fb58f', '#ff9ec4', '#6fc8ff',
  '#c5e03a', '#b79cff', '#7fe0c4', '#d9d4c8', '#4f8fe8',
];
const INK = '#14161c';
const EMPTY = '#eceef1';
const HOLE = 0.34; // 中央の白い穴の大きさ(半径に対する割合)
const TAU = Math.PI * 2;

// 幅に収まらない文字は末尾を「…」にする。measure は文字列の幅を返す関数
export function fitText(text, maxWidth, measure) {
  if (measure(text) <= maxWidth) return text;
  const chars = Array.from(text);
  while (chars.length > 1 && measure(`${chars.join('')}…`) > maxWidth) chars.pop();
  return `${chars.join('')}…`;
}

export function drawWheel(canvas, slices, candidates) {
  const cssSize = canvas.clientWidth || 320;
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = canvas.height = Math.round(cssSize * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.translate(cssSize / 2, cssSize / 2);
  const radius = cssSize / 2 - 1;

  if (slices.length === 0) {
    fillCircle(ctx, radius, EMPTY);
    fillCircle(ctx, radius * HOLE, '#fff');
    return;
  }

  const width = TAU / slices.length;
  const measure = (s) => ctx.measureText(s).width;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  slices.forEach((candidate, i) => {
    const from = -Math.PI / 2 + i * width;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, from, from + width);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = COLORS[candidate];
    ctx.fill();
    ctx.lineWidth = 0.6; // 同じ色で縁取り、マスの間に白い筋が出るのを防ぐ
    ctx.stroke();
  });

  // 文字は、針の下に来たとき正面を向くように置く
  const labelRadius = radius * 0.82;
  const maxWidth = labelRadius * width * 0.86;
  const fullSize = radius * 0.1;
  ctx.fillStyle = INK;
  slices.forEach((candidate, i) => {
    const name = candidates[candidate];
    ctx.save();
    ctx.rotate((i + 0.5) * width);
    ctx.font = font(fullSize);
    // 入りきらなければ 6 割まで縮め、それでもだめなら省略する
    const shrink = Math.max(0.6, Math.min(1, maxWidth / measure(name)));
    ctx.font = font(fullSize * shrink);
    ctx.fillText(fitText(name, maxWidth + 0.5, measure), 0, -labelRadius);
    ctx.restore();
  });

  fillCircle(ctx, radius * HOLE, '#fff');
}

function font(size) {
  return `900 ${size}px "Hiragino Sans", "Yu Gothic UI", sans-serif`;
}

function fillCircle(ctx, radius, color) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}

export function setRotation(canvas, rotation) {
  canvas.style.transform = `rotate(${rotation}rad)`;
}

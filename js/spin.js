// 抽選と回転: 止まるマスを先に決め、そこへ向かう円の角度を計算する。
// 角度はラジアン、時計回りが正。角度 0 のとき、0 番のマスの始まりが真上(針の位置)にある。

export const MAIN_MS = 7000; // じらしを含む、止まる(ように見える)までの時間
export const PAUSE_MS = 450; // どんでん返しの前に止まって見せる時間
export const TWIST_MS = 550; // どんでん返しで 1 マス動く時間
export const TWIST_ODDS = 5; // 何回に 1 回どんでん返しを起こすか
const TURNS = 5;
const TAU = Math.PI * 2;

const mod = (value, n) => ((value % n) + n) % n;

// 針の下にあるマスの番号
export function sliceAt(rotation, sliceCount) {
  const position = mod(-rotation, TAU);
  return Math.floor(position / (TAU / sliceCount)) % sliceCount;
}

export function createSpin(startRotation, sliceCount, rng) {
  const width = TAU / sliceCount;
  const targetSlice = rng.int(sliceCount);
  // マスの端 20% には止めない(どのマスか見て分かるように)
  const inside = 0.2 + rng.float() * 0.6;
  const start = mod(startRotation, TAU);
  const toTarget = mod(-(targetSlice + inside) * width - start, TAU);
  const finalRotation = start + TURNS * TAU + toTarget;

  let twist = 'none';
  if (rng.int(TWIST_ODDS) === 0) twist = rng.int(2) === 0 ? 'forward' : 'back';

  // forward: 1 マス手前で止まって見せて進む / back: 1 マス行き過ぎて戻る
  const offset = { none: 0, forward: -width, back: width }[twist];
  return {
    start,
    targetSlice,
    twist,
    mainEnd: finalRotation + offset,
    finalRotation,
    duration: twist === 'none' ? MAIN_MS : MAIN_MS + PAUSE_MS + TWIST_MS,
  };
}

export function rotationAt(spin, elapsedMs) {
  if (elapsedMs >= spin.duration) return spin.finalRotation;
  if (elapsedMs < MAIN_MS) {
    // 残りの距離が (残り時間)^3 で減るので、終わりほどマスをまたぐ間隔が延びる
    const rest = 1 - Math.max(0, elapsedMs) / MAIN_MS;
    return spin.start + (spin.mainEnd - spin.start) * (1 - rest ** 3);
  }
  if (elapsedMs < MAIN_MS + PAUSE_MS) return spin.mainEnd;
  const t = (elapsedMs - MAIN_MS - PAUSE_MS) / TWIST_MS;
  const eased = t * t * (3 - 2 * t);
  return spin.mainEnd + (spin.finalRotation - spin.mainEnd) * eased;
}

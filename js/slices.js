// マスの並び: 候補を A→B→C→A→B→C… と小分けに繰り返す。
// 全候補を同じ回数ずつ並べるので、当たる確率は必ず等しくなる。

const TARGET_SLICES = 12;

export function repeatCount(candidateCount) {
  return Math.max(2, Math.round(TARGET_SLICES / candidateCount));
}

// 戻り値は「そのマスがどの候補か」を表す番号の配列。例: 3候補 → [0,1,2,0,1,2,…]
export function buildSlices(candidateCount) {
  if (candidateCount < 1) return [];
  const total = candidateCount * repeatCount(candidateCount);
  return Array.from({ length: total }, (_, i) => i % candidateCount);
}

// 候補の一覧のルールと、端末内への保存。

export const MIN_CANDIDATES = 2;
export const MAX_CANDIDATES = 10;
const KEY = 'roulette.candidates';

// 元の一覧は変更せず、新しい一覧を返す。error は null / 'empty' / 'full' / 'duplicate'
export function addCandidate(list, text) {
  const name = text.trim();
  if (name === '') return { list, error: 'empty' };
  if (list.includes(name)) return { list, error: 'duplicate' };
  if (list.length >= MAX_CANDIDATES) return { list, error: 'full' };
  return { list: [...list, name], error: null };
}

// 保存データが壊れていても、使える文字列だけを拾う
export function loadCandidates(getStorage = () => localStorage) {
  try {
    const saved = JSON.parse(getStorage().getItem(KEY));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item) => typeof item === 'string')
      .reduce((list, item) => addCandidate(list, item).list, []);
  } catch {
    return [];
  }
}

export function saveCandidates(list, getStorage = () => localStorage) {
  try {
    getStorage().setItem(KEY, JSON.stringify(list));
  } catch {
    // 保存できなくても、今回の利用は続けられる
  }
}

// 音: 音声ファイルを使わず、その場で合成する。鳴らせない環境では黙って何もしない。

const TICK_GAP_MS = 45; // 高速回転中に鳴らしすぎないための最短間隔

export function createSound(AudioContextClass = window.AudioContext, now = () => performance.now()) {
  let context = null;
  let lastTick = -Infinity;

  function beep(frequency, type, volume, delay, length) {
    if (!context || context.state !== 'running') return;
    const at = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  return {
    // iPhone はタップした瞬間にしか音を有効にできないので、「回す」のたびに呼ぶ
    unlock() {
      try {
        context ??= new AudioContextClass();
        context.resume().catch(() => {});
      } catch {
        context = null;
      }
    },
    // 鳴らす対象になったら true(間引いたら false)
    tick() {
      if (now() - lastTick < TICK_GAP_MS) return false;
      lastTick = now();
      beep(1500, 'square', 0.12, 0, 0.03);
      return true;
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => beep(f, 'triangle', 0.3, i * 0.09, 0.35));
    },
  };
}

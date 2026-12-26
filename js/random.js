// 偏りのない乱数。fill は Uint32Array を乱数で埋める関数(テストで差し替えられる)。

const RANGE = 2 ** 32;

export function createRng(fill = (array) => crypto.getRandomValues(array)) {
  const buffer = new Uint32Array(1);
  const next = () => {
    fill(buffer);
    return buffer[0];
  };

  return {
    // 0 以上 n 未満の整数。単純な余りだと小さい数が出やすくなるので、
    // n で割り切れない端の値が出たら引き直す。
    int(n) {
      const limit = Math.floor(RANGE / n) * n;
      let value = next();
      while (value >= limit) value = next();
      return value % n;
    },
    // 0 以上 1 未満の小数
    float() {
      return next() / RANGE;
    },
  };
}

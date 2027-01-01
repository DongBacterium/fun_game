// 산의 모양. s = 내려온 거리(m), x = 슬로프 가운데 기준 좌우(m)
import { FINISH } from './data.js';
export const HALF = 10;          // 슬로프 반폭
export const BASE_HALF = 25;     // 베이스 광장 반폭
const slope = s => {
  const a = 0.30 + 0.07 * Math.sin(s / 83) + 0.04 * Math.sin(s / 31 + 1);
  const k = Math.min(1, Math.max(0, (s - FINISH + 20) / 50));
  return a * (1 - k) + 0.05 * k;
};
const N = FINISH + 900, TAB = new Float32Array(N + 2);
for (let i = 1; i < N + 2; i++) TAB[i] = TAB[i - 1] - slope(i);
export function H(s) {
  if (s <= 0) return -s * 0.12;
  const i = Math.min(N, Math.floor(s)), f = Math.min(1, s - i);
  return TAB[i] * (1 - f) + TAB[i + 1] * f;
}
export const slopeAt = slope;
export const half = s => s < FINISH - 30 ? HALF : HALF + (BASE_HALF - HALF) * Math.min(1, (s - FINISH + 30) / 50);
export function cx(s) {
  const k = Math.min(1, Math.max(0, s / 60));
  return k * (17 * Math.sin(s / 150) + 7 * Math.sin(s / 67));
}
export function bump(s, x) {
  return 0.16 * Math.sin(x * 0.55 + s * 0.11) * Math.sin(s * 0.19 + x * 0.1) + 0.05 * Math.sin(x * 1.3 - s * 0.4);
}
// 땅 높이. 슬로프 밖은 눈둑으로 올라간다
export function ground(s, x) {
  const o = Math.max(0, Math.abs(x) - half(s) - 0.5);
  const bank = s > FINISH + 60 ? 0 : Math.min(7, o * o * 0.035 + o * 0.16);
  return H(s) + bump(s, x) + bank + (o > 0 ? 0.5 * Math.sin(s * 0.13 + x) * Math.min(1, o / 6) : 0);
}

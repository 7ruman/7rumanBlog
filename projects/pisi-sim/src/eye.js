// 时域眼图：NRZ 码流 → 通道卷积 → 抖动/噪声 → 按 UI 折叠成眼图
import { fft } from './fft.js';

export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function quantile(sorted, q) {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/**
 * @param {object} c   参数（baud/tr/swing/rj/dj/noise/term/seed...）
 * @param {Float64Array} Hre 通道频响实部（长度 N）
 * @param {Float64Array} Him 通道频响虚部（长度 N）
 * @param {number} N   采样点数（2 的幂）
 * @param {number} SPU 每 UI 采样点数
 */
export function foldEye(c, Hre, Him, N, SPU) {
  const baud = c.baud * 1e9;
  const UI = 1 / baud;
  const dt = UI / SPU;
  const nbits = Math.floor(N / SPU);
  const amp = c.swing * 1e-3; // 驱动理想摆幅（V，峰峰）

  const rnd = mulberry32((c.seed >>> 0) || 20240921);
  const gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = rnd();
    while (v === 0) v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // NRZ 码流（多留 2 位尾巴，避免边沿索引越界）
  const bits = new Int8Array(nbits + 2);
  for (let i = 0; i < nbits; i++) bits[i] = rnd() < 0.5 ? 1 : -1;
  bits[nbits] = bits[nbits - 1];
  bits[nbits + 1] = bits[nbits - 1];

  // 每个边沿的抖动：RJ(高斯) + DJ(正弦，97 bit 周期)
  const sigma = Math.max(0, c.rj) * 1e-12;
  const djAmp = Math.max(0, c.dj) * 1e-12 / 2;
  const jit = new Float64Array(nbits + 2);
  for (let i = 0; i <= nbits + 1; i++) {
    jit[i] = sigma * gauss() + djAmp * Math.sin((2 * Math.PI * i) / 97);
  }

  const tr = Math.min(Math.max(c.tr * 1e-12, 1e-13), UI * 0.45);
  const x = new Float64Array(N);
  const half = amp / 2;

  for (let n = 0; n < N; n++) {
    const t = n * dt;
    let i = Math.floor(t / UI);
    if (i > nbits - 1) i = nbits - 1;
    if (i < 0) i = 0;

    let lvl = bits[i] * half;
    const tPrev = i * UI + jit[i];
    const tNext = (i + 1) * UI + jit[i + 1];

    if (i > 0 && bits[i - 1] !== bits[i]) {
      if (t <= tPrev - tr / 2) {
        lvl = bits[i - 1] * half;
      } else if (t < tPrev + tr / 2) {
        const u = (t - (tPrev - tr / 2)) / tr;
        const s = u * u * (3 - 2 * u);
        lvl = (bits[i - 1] + (bits[i] - bits[i - 1]) * s) * half;
      }
    }

    if (bits[i] !== bits[i + 1]) {
      if (t >= tNext - tr / 2 && t < tNext + tr / 2) {
        const u = (t - (tNext - tr / 2)) / tr;
        const s = u * u * (3 - 2 * u);
        lvl = (bits[i] + (bits[i + 1] - bits[i]) * s) * half;
      } else if (t >= tNext + tr / 2) {
        lvl = bits[i + 1] * half;
      }
    }

    x[n] = lvl;
  }

  // 频域 → 时域冲激响应（N 点 IFFT，时间步长 dt）
  const hre = new Float64Array(N);
  const him = new Float64Array(N);
  hre.set(Hre);
  him.set(Him);
  fft(hre, him, true);

  // 零填充到 2N 做线性卷积，避免循环卷绕
  const M = 2 * N;
  const xr = new Float64Array(M);
  const xi = new Float64Array(M);
  xr.set(x);
  fft(xr, xi, false);

  const hr = new Float64Array(M);
  const hi = new Float64Array(M);
  hr.set(hre);
  hi.set(him);
  fft(hr, hi, false);

  for (let k = 0; k < M; k++) {
    const re = xr[k] * hr[k] - xi[k] * hi[k];
    const im = xr[k] * hi[k] + xi[k] * hr[k];
    xr[k] = re;
    xi[k] = im;
  }
  fft(xr, xi, true);

  const noiseV = Math.max(0, c.noise) * 1e-3;
  const y = new Float64Array(N);
  for (let n = 0; n < N; n++) y[n] = xr[n] + (noiseV > 0 ? noiseV * gauss() : 0);

  // ---- 统计：摆幅、眼高、眼宽 ----
  const startBit = Math.min(96, Math.floor(nbits / 4));
  const foldN = (nbits - startBit) * SPU;
  const all = [];
  for (let n = startBit * SPU; n < N; n++) all.push(y[n]);
  all.sort((a, b) => a - b);
  const swingMV = (quantile(all, 0.995) - quantile(all, 0.005)) * 1e3;

  // 电压范围（用于着色）
  let vmin = Infinity, vmax = -Infinity;
  for (let n = 0; n < N; n++) {
    if (y[n] < vmin) vmin = y[n];
    if (y[n] > vmax) vmax = y[n];
  }
  const padV = (vmax - vmin) * 0.08 + 1e-9;
  vmin -= padV;
  vmax += padV;

  const nrows = 200;
  const ncol = SPU * 2; // 时间方向 2 倍采样，出图更细
  const counts = new Float32Array(ncol * nrows);
  const cols = Array.from({ length: ncol }, () => []);
  const vspan = vmax - vmin;
  const rowOf = (v) => {
    let r = Math.floor(((v - vmin) / vspan) * nrows);
    if (r < 0) r = 0;
    if (r >= nrows) r = nrows - 1;
    return r;
  };

  // CDR：由过零点估计交叉相位，把折叠窗口对齐到眼图（等价于示波器触发）
  let phase0 = 0;
  {
    const cross = [];
    for (let n = 1; n < N - 1; n++) {
      const a = y[n], b = y[n + 1];
      if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
        const tc = ((n + a / (a - b)) * dt) % UI;
        cross.push(tc < 0 ? tc + UI : tc);
      }
    }
    if (cross.length > 16) {
      const nb = 64;
      const hist = new Int32Array(nb);
      for (const t of cross) hist[Math.min(nb - 1, Math.floor((t / UI) * nb))]++;
      let pb = 0;
      for (let i = 1; i < nb; i++) if (hist[i] > hist[pb]) pb = i;
      const center = (pb + 0.5) * (UI / nb);
      let sum = 0, cnt = 0;
      for (const t of cross) {
        let d = t - center;
        if (d > UI / 2) d -= UI;
        if (d < -UI / 2) d += UI;
        if (Math.abs(d) < UI / nb) { sum += d; cnt++; }
      }
      phase0 = center + (cnt ? sum / cnt : 0);
      if (phase0 < 0) phase0 += UI;
      if (phase0 >= UI) phase0 -= UI;
    }
  }
  const phaseOf = (t) => {
    let u = ((t - phase0) / UI) % 1;
    if (u < 0) u += 1;
    return u;
  };

  // 逐段（相邻采样点）栅格化，得到连续轨迹而不是离散点
  for (let n = startBit * SPU; n < N - 1; n++) {
    const u0 = phaseOf(n * dt);
    const u1 = phaseOf((n + 1) * dt);
    if (u1 <= u0) continue; // 跨 UI 边界的段跳过，避免回绕
    const v0 = y[n];
    const v1 = y[n + 1];
    const c0 = Math.min(ncol - 1, Math.floor(u0 * ncol));
    const c1 = Math.min(ncol - 1, Math.floor(u1 * ncol));
    const r0 = rowOf(v0);
    const r1 = rowOf(v1);
    const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0), 1);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const c = Math.min(ncol - 1, Math.max(0, Math.round(c0 + (c1 - c0) * k)));
      const r = Math.min(nrows - 1, Math.max(0, Math.round(r0 + (r1 - r0) * k)));
      counts[c * nrows + r] += 1;
      cols[c].push(v0 + (v1 - v0) * k);
    }
  }

  // 每列的垂直张开量：上下电平分别取 1% / 99% 分位
  const mid = (quantile(all, 0.995) + quantile(all, 0.005)) / 2;
  const openings = new Float64Array(ncol).fill(NaN);
  for (let ci = 0; ci < ncol; ci++) {
    const vs = cols[ci];
    if (vs.length < 32) continue;
    const lo = [], hiV = [];
    for (const v of vs) (v < mid ? lo : hiV).push(v);
    if (lo.length < 16 || hiV.length < 16) continue;
    lo.sort((a, b) => a - b);
    hiV.sort((a, b) => a - b);
    openings[ci] = quantile(hiV, 0.01) - quantile(lo, 0.99);
  }
  let eyeH = NaN, bestCol = -1;
  for (let ci = 0; ci < ncol; ci++) {
    if (!Number.isNaN(openings[ci]) && (bestCol < 0 || openings[ci] > eyeH)) {
      eyeH = openings[ci];
      bestCol = ci;
    }
  }
  const eyeHMV = eyeH * 1e3;

  // 眼宽：中电平开口——以眼高 ±15% 为“中带”，统计中心列两侧连续没有样本落入中带的列数
  const bandHalf = Number.isFinite(eyeH) && eyeH > 0 ? eyeH * 0.15 : 0;
  const occ = new Uint8Array(ncol);
  for (let ci = 0; ci < ncol; ci++) {
    const vs = cols[ci];
    for (let k = 0; k < vs.length; k++) {
      if (Math.abs(vs[k] - mid) < bandHalf) { occ[ci] = 1; break; }
    }
  }
  let left = bestCol, right = bestCol;
  if (bestCol >= 0) {
    while (left > 0 && occ[left - 1] === 0) left--;
    while (right < ncol - 1 && occ[right + 1] === 0) right++;
  }
  const widthCols = bestCol >= 0 ? right - left + 1 : 0;
  const eyeW = (widthCols / ncol) * UI;

  let maxCount = 0;
  for (let i = 0; i < counts.length; i++) if (counts[i] > maxCount) maxCount = counts[i];

  return {
    ncol,
    nrows,
    counts,
    maxCount,
    vmin,
    vmax,
    uiPS: UI * 1e12,
    eyeHMV,
    eyeWPS: eyeW * 1e12,
    eyeWUI: eyeW / UI,
    closureUI: 1 - eyeW / UI,
    swingMV,
    bestCol,
    foldUI: nbits - startBit,
    foldN,
  };
}

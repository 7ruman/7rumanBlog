// 电源分配网络（PDN）阻抗模型
//
// Z(f) = 1 / Σ (1/Zi(f))
//   VRM        : R_vrm + jωL_vrm
//   容值组     : n 只并联，单只 = ESR + jωESL + 1/(jωC)
//   电源平面   : R_plane + jωL_plane + 1/(jωC_plane)
//
// 目标阻抗 Zt = ΔV / I_step = VDD · ripple% / I_step

export function defaultFreqs(n = 700, fmin = 1e3, fmax = 1e9) {
  const f = new Float64Array(n);
  const r = fmax / fmin;
  for (let i = 0; i < n; i++) f[i] = fmin * Math.pow(r, i / (n - 1));
  return f;
}

export function targetImpedance(c) {
  return (c.vdd * (c.ripple / 100)) / c.istep;
}

// 把一只并联单元（R + j(wL - 1/(wC))）的导纳并入 (yr, yi)
function addAdmittance(out, w, R, L, Cf, count) {
  const zr = R;
  const zi = w * L - 1 / (w * Cf);
  const d = zr * zr + zi * zi;
  out.yr += (count * zr) / d;
  out.yi -= (count * zi) / d;
}

export function computePDN(c, freqs) {
  const f = freqs ?? defaultFreqs(c.nPts ?? 700);
  const n = f.length;
  const zAbs = new Float64Array(n);
  const zRe = new Float64Array(n);
  const zIm = new Float64Array(n);
  const zt = targetImpedance(c);

  const banks = [];
  if (c.bulkN > 0) banks.push({ n: c.bulkN, C: c.bulkC * 1e-6, esr: c.bulkESR * 1e-3, esl: c.bulkESL * 1e-9 });
  if (c.capAN > 0) banks.push({ n: c.capAN, C: c.capAC * 1e-9, esr: c.capAESR * 1e-3, esl: c.capAESL * 1e-9 });
  if (c.capBN > 0) banks.push({ n: c.capBN, C: c.capBC * 1e-6, esr: c.capBESR * 1e-3, esl: c.capBESL * 1e-9 });
  if (c.capCN > 0) banks.push({ n: c.capCN, C: c.capCC * 1e-9, esr: c.capCESR * 1e-3, esl: c.capCESL * 1e-9 });

  const acc = { yr: 0, yi: 0 };
  const planeR = 0.3e-3;

  for (let i = 0; i < n; i++) {
    const w = 2 * Math.PI * f[i];
    acc.yr = 0; acc.yi = 0;

    // VRM：内阻 + 回路电感
    addAdmittance(acc, w, c.vrmR * 1e-3, c.vrmL * 1e-9, Number.MAX_VALUE, 1);

    for (const b of banks) addAdmittance(acc, w, b.esr, b.esl, b.C, b.n);

    if (c.planeOn) addAdmittance(acc, w, planeR, c.planeL * 1e-12, c.planeC * 1e-9, 1);

    const d = acc.yr * acc.yr + acc.yi * acc.yi;
    zRe[i] = acc.yr / d;
    zIm[i] = -acc.yi / d;
    zAbs[i] = Math.hypot(zRe[i], zIm[i]);
  }

  // 最差点（全频段）
  let worst = { f: f[0], z: zAbs[0] };
  for (let i = 1; i < n; i++) if (zAbs[i] > worst.z) worst = { f: f[i], z: zAbs[i] };

  // 超标频段（Z > Zt）
  const bands = [];
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (zAbs[i] > zt) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      bands.push({ f0: f[start], f1: f[i - 1], peak: maxAbs(zAbs, start, i - 1) });
      start = -1;
    }
  }
  if (start >= 0) bands.push({ f0: f[start], f1: f[n - 1], peak: maxAbs(zAbs, start, n - 1) });

  // 谐振峰（|Z| 的局部极大值，仅保留 > Zt 的）
  const peaks = [];
  for (let i = 1; i < n - 1; i++) {
    if (zAbs[i] > zAbs[i - 1] && zAbs[i] >= zAbs[i + 1] && zAbs[i] > zt) {
      peaks.push({ f: f[i], z: zAbs[i] });
    }
  }
  peaks.sort((a, b) => b.z - a.z);

  return { f, zAbs, zRe, zIm, target: zt, worst, bands, peaks: peaks.slice(0, 4) };
}

function maxAbs(arr, i0, i1) {
  let m = 0;
  for (let i = i0; i <= i1; i++) if (arr[i] > m) m = arr[i];
  return m;
}

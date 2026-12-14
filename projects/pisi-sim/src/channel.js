// 通道（传输线）频域模型
//
// 有损传输线用 ABCD 矩阵描述：
//   γ  = sqrt((R' + jωL')(G' + jωC'))
//   Zc = sqrt((R' + jωL')/(G' + jωC'))
//   A = cosh(γl), B = Zc·sinh(γl), C = sinh(γl)/Zc, D = A
//
// 源端 Rs + 负载 ZL 下的电压传输函数（Pozar 约定，I2 流入负载）：
//   H(f) = V_load / V_source = 1 / ( A + B/ZL + Rs·(C + D/ZL) )
//
// R'(f) 按趋肤效应 ∝ sqrt(f) 标定到「奈奎斯特频率处损耗 = loss·len」，
// G'(f) = ωC'·tanδ 计入介质损耗（这是常见的一阶近似）。

import { cz, cadd, cmul, cdiv, cinv, cabs, csqrt, ccosh, csinh } from './complex.js';

export function computeChannel(c, N, SPU) {
  const baud = c.baud * 1e9;
  const UI = 1 / baud;
  const dt = UI / SPU;
  const df = 1 / (N * dt);
  const nf = N / 2 + 1;

  const lenM = c.len * 1e-3;                 // 长度 (m)
  const delayPerM = c.delay * 1e-9;          // ps/mm -> s/m
  const v = 1 / delayPerM;                   // 相速 (m/s)
  const Z0 = c.z0;
  const Lp = Z0 / v;                         // H/m
  const Cp = 1 / (Z0 * v);                   // F/m
  const fnyq = baud / 2;
  const lossDB = c.loss * c.len;             // 通道总损耗（标称，dB @ fnyq）
  const alphaNyq = lossDB / (8.686 * lenM);  // Np/m
  const Rnyq = 2 * Z0 * alphaNyq;            // Ω/m
  const tand = c.tand;
  const Rs = c.rs;
  const Cout = c.cout * 1e-12;
  const term = c.term;

  const Hre = new Float64Array(N);
  const Him = new Float64Array(N);
  const fGHz = new Float64Array(nf);
  const s21dB = new Float64Array(nf);
  const s21abs = new Float64Array(nf);

  const c50 = cz(50, 0);

  for (let k = 0; k <= N / 2; k++) {
    const f = k * df;
    const w = 2 * Math.PI * f;
    fGHz[k] = f / 1e9;

    let A, B, Cc, D;
    if (f === 0) {
      A = cz(1, 0); B = cz(0, 0); Cc = cz(0, 0); D = cz(1, 0);
    } else {
      const R = Rnyq * Math.sqrt(f / fnyq);
      const G = w * Cp * tand;
      const zs = cz(R, w * Lp);       // 串联阻抗/长度
      const yp = cz(G, w * Cp);       // 并联导纳/长度
      const g = csqrt(cmul(zs, yp));
      const zc = csqrt(cdiv(zs, yp));
      const gl = cmul(g, cz(lenM, 0));
      A = ccosh(gl);
      D = A;
      const sh = csinh(gl);
      B = cmul(zc, sh);
      Cc = cdiv(sh, zc);
    }

    // 50 Ω 参考下的插损（不含接收端寄生）
    // 经 ABCD 求 V2/Vs，再按 S21 = 2·V2/Vs（端口阻抗 50 Ω）换算
    const den50 = cadd(cadd(A, cmul(B, cinv(c50))), cmul(c50, cadd(Cc, cmul(D, cinv(c50)))));
    const H50 = cinv(den50);
    s21abs[k] = 2 * cabs(H50);
    s21dB[k] = 20 * Math.log10(Math.max(s21abs[k], 1e-12));

    // 实际负载：接收电容 ∥ 端接
    let ZL;
    if (w === 0) {
      ZL = term > 0 ? cz(term, 0) : cz(1e15, 0);
    } else {
      const yr = term > 0 ? 1 / term : 0;
      ZL = cinv(cz(yr, w * Cout));
    }

    const ZLi = cinv(ZL);
    const den = cadd(cadd(A, cmul(B, ZLi)), cmul(cz(Rs, 0), cadd(Cc, cmul(D, ZLi))));
    const H = cinv(den);
    Hre[k] = H.re;
    Him[k] = H.im;
  }

  // 构造共轭对称的完整频谱（实序列）
  for (let k = 1; k < N / 2; k++) {
    Hre[N - k] = Hre[k];
    Him[N - k] = -Him[k];
  }
  Him[N / 2] = 0;

  // -3 dB 带宽
  let bw3 = NaN;
  for (let k = 1; k < nf; k++) {
    if (s21dB[k] <= -3) { bw3 = fGHz[k]; break; }
  }

  const knyq = Math.max(1, Math.round(fnyq / df));

  return {
    fGHz,
    s21dB,
    s21abs,
    Hre,
    Him,
    UI,
    dt,
    stats: {
      dcDB: s21dB[0],
      nyqDB: s21dB[knyq],
      fnyqGHz: fnyq / 1e9,
      bw3GHz: bw3,
      lossSpecDB: lossDB,
      lenMM: c.len,
    },
  };
}

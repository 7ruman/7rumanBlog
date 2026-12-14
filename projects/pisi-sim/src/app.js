import { computePDN } from './pdn.js';
import { computeChannel } from './channel.js';
import { foldEye } from './eye.js';
import { drawPlot, drawEye, fmtEng } from './plot.js';

const N = 65536;   // FFT 点数
const SPU = 64;    // 每 UI 采样点数

const DEFAULTS = {
  // 电源完整性
  vdd: 1.2,
  ripple: 3,
  istep: 6,
  vrmR: 0.8,
  vrmL: 120,
  bulkN: 6, bulkC: 470, bulkESR: 8, bulkESL: 3,
  capAN: 12, capAC: 100, capAESR: 2, capAESL: 0.55,
  capBN: 8, capBC: 1, capBESR: 3, capBESL: 0.7,
  capCN: 20, capCC: 10, capCESR: 3, capCESL: 0.45,
  planeOn: true, planeC: 120, planeL: 20,
  // 信号完整性
  baud: 3.2, tr: 50, z0: 40, len: 80, delay: 6.5, loss: 0.03, tand: 0.015,
  rs: 40, cout: 1.5, term: 40, swing: 1000,
  rj: 2, dj: 20, noise: 5,
  seed: 20240921,
};

const state = { ...DEFAULTS };

const SCHEMA = [
  {
    title: '① 目标阻抗与 VRM', open: true,
    items: [
      { id: 'vdd', label: '芯片电压 VDDQ', min: 0.6, max: 1.8, step: 0.01, unit: 'V' },
      { id: 'ripple', label: '允许纹波', min: 0.5, max: 10, step: 0.1, unit: '%' },
      { id: 'istep', label: '瞬态电流阶跃', min: 0.5, max: 40, step: 0.5, unit: 'A' },
      { id: 'vrmR', label: 'VRM 输出内阻', min: 0.1, max: 5, step: 0.05, unit: 'mΩ' },
      { id: 'vrmL', label: 'VRM 回路电感', min: 10, max: 400, step: 5, unit: 'nH' },
    ],
  },
  {
    title: '② 大容值电容组（电解/钽）',
    items: [
      { id: 'bulkN', label: '数量', min: 0, max: 30, step: 1, unit: '只' },
      { id: 'bulkC', label: '单只容值', min: 10, max: 2000, step: 10, unit: 'µF' },
      { id: 'bulkESR', label: 'ESR', min: 0.5, max: 50, step: 0.5, unit: 'mΩ' },
      { id: 'bulkESL', label: 'ESL', min: 0.5, max: 20, step: 0.1, unit: 'nH' },
    ],
  },
  {
    title: '③ 陶瓷去耦组 A（中频）',
    items: [
      { id: 'capAN', label: '数量', min: 0, max: 40, step: 1, unit: '只' },
      { id: 'capAC', label: '单只容值', min: 1, max: 470, step: 1, unit: 'nF' },
      { id: 'capAESR', label: 'ESR', min: 0.5, max: 20, step: 0.5, unit: 'mΩ' },
      { id: 'capAESL', label: 'ESL(含贴装)', min: 0.05, max: 3, step: 0.05, unit: 'nH' },
    ],
  },
  {
    title: '④ 陶瓷去耦组 B（低频）',
    items: [
      { id: 'capBN', label: '数量', min: 0, max: 30, step: 1, unit: '只' },
      { id: 'capBC', label: '单只容值', min: 0.1, max: 10, step: 0.1, unit: 'µF' },
      { id: 'capBESR', label: 'ESR', min: 0.5, max: 20, step: 0.5, unit: 'mΩ' },
      { id: 'capBESL', label: 'ESL(含贴装)', min: 0.05, max: 3, step: 0.05, unit: 'nH' },
    ],
  },
  {
    title: '⑤ 陶瓷去耦组 C（高频）',
    items: [
      { id: 'capCN', label: '数量', min: 0, max: 40, step: 1, unit: '只' },
      { id: 'capCC', label: '单只容值', min: 1, max: 100, step: 1, unit: 'nF' },
      { id: 'capCESR', label: 'ESR', min: 0.5, max: 20, step: 0.5, unit: 'mΩ' },
      { id: 'capCESL', label: 'ESL(含贴装)', min: 0.05, max: 3, step: 0.05, unit: 'nH' },
    ],
  },
  {
    title: '⑥ 电源平面（板级）',
    items: [
      { id: 'planeOn', label: '启用平面电容', type: 'toggle' },
      { id: 'planeC', label: '平面电容', min: 10, max: 1000, step: 5, unit: 'nF' },
      { id: 'planeL', label: '平面扩展电感', min: 5, max: 200, step: 5, unit: 'pH' },
    ],
  },
  {
    title: '⑦ 通道几何与损耗', open: true,
    items: [
      { id: 'baud', label: '数据速率', min: 1, max: 28, step: 0.2, unit: 'Gbps' },
      { id: 'tr', label: '驱动上升时间(20-80%)', min: 10, max: 150, step: 1, unit: 'ps' },
      { id: 'z0', label: '单端特征阻抗', min: 25, max: 70, step: 1, unit: 'Ω' },
      { id: 'len', label: '走线长度', min: 5, max: 400, step: 1, unit: 'mm' },
      { id: 'delay', label: '传播延时', min: 5, max: 8, step: 0.1, unit: 'ps/mm' },
      { id: 'loss', label: '损耗@奈奎斯特', min: 0.005, max: 0.2, step: 0.005, unit: 'dB/mm' },
      { id: 'tand', label: '介质损耗角 tanδ', min: 0.005, max: 0.04, step: 0.001, unit: '' },
    ],
  },
  {
    title: '⑧ 端接与寄生',
    items: [
      { id: 'rs', label: '驱动输出阻抗', min: 5, max: 100, step: 1, unit: 'Ω' },
      { id: 'term', label: '接收端并联端接 (0=无)', min: 0, max: 200, step: 1, unit: 'Ω' },
      { id: 'cout', label: '接收端输入电容', min: 0, max: 5, step: 0.1, unit: 'pF' },
      { id: 'swing', label: '驱动理想摆幅', min: 200, max: 2000, step: 20, unit: 'mV' },
    ],
  },
  {
    title: '⑨ 抖动与噪声',
    items: [
      { id: 'rj', label: '随机抖动 RJ (rms)', min: 0, max: 10, step: 0.1, unit: 'ps' },
      { id: 'dj', label: '确定性抖动 DJ (p-p)', min: 0, max: 80, step: 1, unit: 'ps' },
      { id: 'noise', label: '接收端噪声 (rms)', min: 0, max: 40, step: 0.5, unit: 'mV' },
    ],
  },
];

const PRESETS = {
  ddr4: {},
  serdes: { baud: 12, tr: 25, z0: 50, len: 220, delay: 6.2, loss: 0.055, tand: 0.02, rs: 50, cout: 0.9, term: 50, swing: 800, rj: 1.2, dj: 14, noise: 4 },
  pkg: { baud: 4.8, tr: 40, z0: 45, len: 8, delay: 6.4, loss: 0.045, tand: 0.01, rs: 45, cout: 1.2, term: 45, swing: 900, rj: 0.8, dj: 8, noise: 2 },
};

const ITEMS = Object.fromEntries(SCHEMA.flatMap((g) => g.items).map((it) => [it.id, it]));

// 电源侧与信号侧参数互相独立：只重算变化的那一侧，拖动 PI 滑块不触发眼图重算
const PI_KEYS = ['vdd', 'ripple', 'istep', 'vrmR', 'vrmL',
  'bulkN', 'bulkC', 'bulkESR', 'bulkESL',
  'capAN', 'capAC', 'capAESR', 'capAESL',
  'capBN', 'capBC', 'capBESR', 'capBESL',
  'capCN', 'capCC', 'capCESR', 'capCESL',
  'planeOn', 'planeC', 'planeL'];
const SI_KEYS = ['baud', 'tr', 'z0', 'len', 'delay', 'loss', 'tand',
  'rs', 'cout', 'term', 'swing', 'rj', 'dj', 'noise', 'seed'];

let cache = null;
let sigPI = '';
let sigSI = '';
let pending = false;

// ---------- 控件 ----------
function decimalsOf(step) {
  const s = String(step);
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
}

function fmtVal(id, v) {
  const it = ITEMS[id];
  return `${Number(v).toFixed(decimalsOf(it.step))} ${it.unit || ''}`.trim();
}

function buildControls() {
  const root = document.getElementById('controls');
  root.innerHTML = SCHEMA.map((g) => `
    <details class="group" ${g.open ? 'open' : ''}>
      <summary>${g.title}</summary>
      <div class="rows">
        ${g.items.map((it) => it.type === 'toggle'
          ? `<label class="ctl toggle"><input type="checkbox" data-id="${it.id}"><span>${it.label}</span></label>`
          : `<div class="ctl">
               <div class="head"><span class="name">${it.label}</span><span class="val" id="v-${it.id}"></span></div>
               <input type="range" data-id="${it.id}" min="${it.min}" max="${it.max}" step="${it.step}">
             </div>`).join('')}
      </div>
    </details>`).join('');

  root.querySelectorAll('input[data-id]').forEach((el) => {
    el.addEventListener('input', () => {
      const id = el.dataset.id;
      state[id] = el.type === 'checkbox' ? el.checked : parseFloat(el.value);
      updateReadout(id);
      schedule();
    });
  });
}

function updateReadout(id) {
  const el = document.getElementById(`v-${id}`);
  if (el) el.textContent = fmtVal(id, state[id]);
}

function syncControls() {
  document.querySelectorAll('#controls input[data-id]').forEach((el) => {
    const id = el.dataset.id;
    if (el.type === 'checkbox') el.checked = !!state[id];
    else el.value = state[id];
    updateReadout(id);
  });
}

// ---------- 计算 ----------
function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    recompute();
  });
}

function recompute() {
  const t0 = performance.now();
  const p = PI_KEYS.map((k) => state[k]).join('|');
  const s = SI_KEYS.map((k) => state[k]).join('|');
  const out = cache ?? {};
  if (!cache || p !== sigPI) {
    out.pdn = computePDN(state);
    sigPI = p;
  }
  if (!cache || s !== sigSI) {
    out.ch = computeChannel(state, N, SPU);
    out.eye = foldEye(state, out.ch.Hre, out.ch.Him, N, SPU);
    sigSI = s;
  }
  cache = out;
  renderAll();
  const el = document.getElementById('latency');
  if (el) el.textContent = `${(performance.now() - t0).toFixed(0)} ms`;
}

// ---------- 渲染 ----------
const trimNum = (x) => String(+x.toFixed(2));

const fmtFreqTick = (v) => {
  if (v >= 1e9) return trimNum(v / 1e9) + 'G';
  if (v >= 1e6) return trimNum(v / 1e6) + 'M';
  if (v >= 1e3) return trimNum(v / 1e3) + 'k';
  return trimNum(v);
};

const fmtMilli = (v) => {
  if (v >= 1000) return trimNum(v / 1000) + 'k';
  if (v >= 10) return String(Math.round(v));
  return trimNum(v);
};

function renderAll() {
  renderPDN(cache.pdn);
  renderS21(cache.ch);
  renderEye(cache.eye);
}

function renderPDN(r) {
  const zM = Array.from(r.zAbs, (v) => v * 1e3);
  const tgtM = r.target * 1e3;

  let lo = Infinity, hi = 0;
  for (const v of zM) {
    if (v > 0) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  const ymin = Math.max(0.02, Math.min(lo, tgtM) * 0.6);
  const ymax = Math.max(hi, tgtM) * 1.8;

  drawPlot(document.getElementById('c-pdn'), {
    series: [{ x: r.f, y: zM, color: '#38bdf8', width: 2.2, label: '|Z(f)|' }],
    xmin: 1e3, xmax: 1e9, xlog: true, xmults: [1],
    ymin, ymax, ylog: true,
    xlabel: '频率 (Hz)', ylabel: '阻抗 |Z| (mΩ)',
    xfmt: fmtFreqTick, yfmt: fmtMilli,
    bands: r.bands.map((b) => ({ x0: b.f0, x1: b.f1 })),
    hlines: [{ y: tgtM, color: '#f87171', dash: [7, 4], label: 'Z target' }],
    legend: [
      { label: 'PDN 阻抗', color: '#38bdf8' },
      { label: '目标阻抗', color: '#f87171' },
      { label: '超标区', color: '#b91c1c' },
    ],
  });

  const bad = r.bands.length > 0;
  const badge = document.getElementById('pdn-badge');
  badge.textContent = bad ? '超标' : '达标';
  badge.className = 'badge ' + (bad ? 'bad' : 'ok');

  const worstF = fmtEng(r.worst.f, 'Hz');
  const fullBands = r.bands.map((b) => `${fmtFreqTick(b.f0)}–${fmtFreqTick(b.f1)}Hz`).join(' / ');
  const bandTxt = !bad
    ? '无'
    : r.bands.length === 1
      ? fullBands
      : `${fmtFreqTick(r.bands[0].f0)}–${fmtFreqTick(r.bands[0].f1)}Hz 等 ${r.bands.length} 段`;

  document.getElementById('m-pdn').innerHTML = [
    metric('目标阻抗', `${tgtM.toFixed(2)} mΩ`),
    metric('最差 |Z|', `${(r.worst.z * 1e3).toFixed(2)} mΩ @ ${worstF}`),
    metric('超标频段', bandTxt, '', fullBands),
    metric('峰值比', `${(r.worst.z / r.target).toFixed(2)} × Zt`),
  ].join('');
}

function renderS21(ch) {
  const disp = Math.min(ch.stats.fnyqGHz * 3, 60);
  const xs = [], ys = [];
  for (let i = 0; i < ch.fGHz.length; i++) {
    if (ch.fGHz[i] <= disp) {
      xs.push(ch.fGHz[i]);
      ys.push(ch.s21dB[i]);
    }
  }
  drawPlot(document.getElementById('c-s21'), {
    series: [{ x: xs, y: ys, color: '#a78bfa', width: 2.2, label: 'S21' }],
    xmin: 0, xmax: disp,
    ymin: Math.min(-12, Math.max(-70, ch.stats.nyqDB * 4)), ymax: 1,
    xlabel: '频率 (GHz)', ylabel: '插损 (dB)',
    xfmt: (v) => trimNum(v),
    yfmt: (v) => v.toFixed(0),
    vlines: [{ x: ch.stats.fnyqGHz, color: '#64748b', label: 'Nyquist' }],
    hlines: [{ y: -3, color: '#475569', dash: [4, 4], label: '-3 dB' }],
    legend: [{ label: '插入损耗 S21 (50 Ω)', color: '#a78bfa' }],
  });

  document.getElementById('m-s21').innerHTML = [
    metric('奈奎斯特损耗', `${ch.stats.nyqDB.toFixed(1)} dB @ ${ch.stats.fnyqGHz.toFixed(2)} GHz`),
    metric('标称通道损耗', `${ch.stats.lossSpecDB.toFixed(1)} dB`),
    metric('-3 dB 带宽', Number.isFinite(ch.stats.bw3GHz) ? `${ch.stats.bw3GHz.toFixed(2)} GHz` : '> 显示上限'),
    metric('直流增益', `${ch.stats.dcDB.toFixed(1)} dB`),
  ].join('');
}

function renderEye(e) {
  drawEye(document.getElementById('c-eye'), e);
  document.getElementById('m-eye').innerHTML = [
    metric('接收摆幅', `${e.swingMV.toFixed(0)} mV<sub>pp</sub>`),
    metric('眼高', Number.isFinite(e.eyeHMV) ? `${e.eyeHMV.toFixed(0)} mV` : '—'),
    metric('眼宽', Number.isFinite(e.eyeWPS) ? `${e.eyeWPS.toFixed(0)} ps (${(e.eyeWUI * 100).toFixed(0)}% UI)` : '—'),
    metric('UI 亏损', Number.isFinite(e.closureUI) ? `${(e.closureUI * 100).toFixed(0)} %` : '—'),
  ].join('');
  document.getElementById('eye-sub').textContent = `叠加 ${e.foldUI} 个 UI · ${e.ncol} 列 × ${e.nrows} 行密度`;
}

function metric(k, v, cls = '', title = '') {
  return `<div class="metric ${cls}"${title ? ` title="${title}"` : ''}><span class="k">${k}</span><span class="v">${v}</span></div>`;
}

// ---------- 预设 / 工具 ----------
function applyPreset(name) {
  const p = PRESETS[name] ?? {};
  for (const k of Object.keys(DEFAULTS)) {
    state[k] = k in p ? p[k] : DEFAULTS[k];
  }
  if (name === 'serdes' || name === 'pkg') state.seed = DEFAULTS.seed;
  document.getElementById('seed').value = state.seed;
  syncControls();
  schedule();
}

function resetAll() {
  Object.assign(state, DEFAULTS);
  document.getElementById('seed').value = state.seed;
  document.getElementById('preset').value = 'ddr4';
  syncControls();
  schedule();
}

function wireToolbar() {
  document.getElementById('preset').addEventListener('change', (ev) => applyPreset(ev.target.value));
  document.getElementById('reset').addEventListener('click', resetAll);
  document.getElementById('reseed').addEventListener('click', () => {
    state.seed = Math.floor(Math.random() * 900000) + 1;
    document.getElementById('seed').value = state.seed;
    schedule();
  });
  document.getElementById('seed').addEventListener('change', (ev) => {
    state.seed = Math.max(1, Math.floor(Number(ev.target.value) || 1));
    ev.target.value = state.seed;
    schedule();
  });

  const map = { pdn: 'c-pdn', s21: 'c-s21', eye: 'c-eye' };
  document.querySelectorAll('[data-export]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cv = document.getElementById(map[btn.dataset.export]);
      cv.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `pisi-${btn.dataset.export}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      }, 'image/png');
    });
  });
}

let rz;
window.addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => { if (cache) renderAll(); }, 120);
});

buildControls();
syncControls();
wireToolbar();
recompute();
window.__PISI__ = { state, recompute };

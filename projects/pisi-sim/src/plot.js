// 轻量 Canvas 绘图：XY 曲线 + 眼图密度图
const BG = '#0a101c';
const GRID = '#182234';
const TEXT = '#8b9bb4';
const TEXT_DIM = '#5d6b82';

const STOPS = [
  [0.0, [7, 11, 22]],
  [0.16, [14, 36, 78]],
  [0.4, [22, 92, 148]],
  [0.62, [52, 158, 200]],
  [0.8, [132, 216, 234]],
  [0.93, [248, 234, 178]],
  [1.0, [255, 255, 255]],
];

export function fitCanvas(cv) {
  const rect = cv.getBoundingClientRect();
  const w = Math.max(240, Math.round(rect.width));
  const h = Math.max(160, Math.round(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

export function fmtEng(v, unit = '') {
  if (v === 0) return `0 ${unit}`.trim();
  if (!Number.isFinite(v)) return '—';
  const av = Math.abs(v);
  const e = Math.floor(Math.log10(av));
  let m = Math.max(-12, Math.min(12, Math.floor(e / 3) * 3));
  const s = v / Math.pow(10, m);
  const suf =
    m === 0 ? '' :
    m === 3 ? 'k' :
    m === 6 ? 'M' :
    m === 9 ? 'G' :
    m === 12 ? 'T' :
    m === -3 ? 'm' :
    m === -6 ? 'µ' :
    m === -9 ? 'n' : 'p';
  return `${s.toFixed(Math.abs(s) >= 100 ? 0 : Math.abs(s) >= 10 ? 1 : 2)} ${suf}${unit}`.replace('  ', ' ');
}

function linearTicks(min, max, target = 6) {
  const span = max - min;
  if (!(span > 0)) return [min];
  const step0 = span / target;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = mag * (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10);
  const out = [];
  const start = Math.ceil(min / step) * step;
  for (let v = start; v <= max + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

function logTicks(min, max, mults = [1, 2, 5]) {
  const out = [];
  const e0 = Math.floor(Math.log10(min));
  const e1 = Math.ceil(Math.log10(max));
  for (let e = e0; e <= e1; e++) {
    for (const m of mults) {
      const v = m * Math.pow(10, e);
      if (v >= min * 0.999 && v <= max * 1.001) out.push(v);
    }
  }
  return out;
}

function palette(t) {
  if (t <= 0) return [7, 11, 22];
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const [t0, c0] = STOPS[i - 1];
      const [t1, c1] = STOPS[i];
      const k = (t - t0) / (t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * k),
        Math.round(c0[1] + (c1[1] - c0[1]) * k),
        Math.round(c0[2] + (c1[2] - c0[2]) * k),
      ];
    }
  }
  return [255, 255, 255];
}

/**
 * 通用 XY 曲线
 */
export function drawPlot(cv, o) {
  const { ctx, w, h } = fitCanvas(cv);
  const padL = o.padL ?? 64;
  const padR = o.padR ?? 18;
  const padT = o.padT ?? 26;
  const padB = o.padB ?? 42;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;
  if (x1 - x0 < 30 || y1 - y0 < 30) return;

  const { xmin, xmax, ymin, ymax } = o;
  const xlog = !!o.xlog, ylog = !!o.ylog;
  const fx = xlog ? (v) => Math.log10(Math.max(v, 1e-30)) : (v) => v;
  const fy = ylog ? (v) => Math.log10(Math.max(v, 1e-30)) : (v) => v;
  const lx0 = fx(xmin), lx1 = fx(xmax), ly0 = fy(ymin), ly1 = fy(ymax);
  const X = (v) => x0 + ((fx(v) - lx0) / (lx1 - lx0)) * (x1 - x0);
  const Y = (v) => y1 - ((fy(v) - ly0) / (ly1 - ly0)) * (y1 - y0);

  // 背景
  ctx.fillStyle = BG;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  // 超标频段阴影
  if (o.bands) {
    for (const b of o.bands) {
      ctx.fillStyle = 'rgba(248,113,113,0.10)';
      const a = Math.max(x0, X(b.x0)), c = Math.min(x1, X(b.x1));
      if (c > a) ctx.fillRect(a, y0, c - a, y1 - y0);
    }
  }

  const xticks = o.xlog ? logTicks(xmin, xmax, o.xmults ?? [1, 2, 5]) : linearTicks(xmin, xmax, 7);
  const yticks = o.ylog ? logTicks(ymin, ymax, o.ymults ?? [1]) : linearTicks(ymin, ymax, o.ycount ?? 5);

  ctx.font = '11px ui-monospace, "Cascadia Mono", Consolas, monospace';
  ctx.lineWidth = 1;

  // 网格
  ctx.strokeStyle = GRID;
  for (const t of xticks) {
    const px = X(t);
    ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, y1); ctx.stroke();
  }
  for (const t of yticks) {
    const py = Y(t);
    ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x1, py); ctx.stroke();
  }

  // 轴框
  ctx.strokeStyle = '#243149';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);

  // 刻度标签
  ctx.fillStyle = TEXT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const t of xticks) ctx.fillText(o.xfmt ? o.xfmt(t) : String(t), X(t), y1 + 7);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of yticks) ctx.fillText(o.yfmt ? o.yfmt(t) : String(t), x0 - 8, Y(t));

  // 轴标题
  ctx.fillStyle = TEXT_DIM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (o.xlabel) ctx.fillText(o.xlabel, (x0 + x1) / 2, h - 6);
  if (o.ylabel) {
    ctx.save();
    ctx.translate(14, (y0 + y1) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(o.ylabel, 0, 0);
    ctx.restore();
  }

  // 曲线
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  for (const s of o.series) {
    ctx.beginPath();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width ?? 2;
    ctx.setLineDash(s.dash ?? []);
    let started = false;
    for (let i = 0; i < s.x.length; i++) {
      const xv = s.x[i], yv = s.y[i];
      if (!Number.isFinite(xv) || !Number.isFinite(yv)) { started = false; continue; }
      if (xlog && xv <= 0) { started = false; continue; }
      if (ylog && yv <= 0) { started = false; continue; }
      const px = X(xv), py = Y(yv);
      if (!started) { ctx.moveTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 水平参考线
  if (o.hlines) {
    for (const ln of o.hlines) {
      const py = Y(ln.y);
      if (py < y0 || py > y1) continue;
      ctx.beginPath();
      ctx.strokeStyle = ln.color;
      ctx.lineWidth = 1.3;
      ctx.setLineDash(ln.dash ?? [6, 4]);
      ctx.moveTo(x0, py);
      ctx.lineTo(x1, py);
      ctx.stroke();
      ctx.setLineDash([]);
      if (ln.label) {
        ctx.fillStyle = ln.color;
        ctx.font = '11px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(ln.label, x0 + 6, py - 3);
      }
    }
  }

  // 垂直参考线
  if (o.vlines) {
    for (const ln of o.vlines) {
      const px = X(ln.x);
      if (px < x0 || px > x1) continue;
      ctx.beginPath();
      ctx.strokeStyle = ln.color ?? '#64748b';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.moveTo(px, y0);
      ctx.lineTo(px, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      if (ln.label) {
        ctx.fillStyle = ln.color ?? '#64748b';
        ctx.font = '10px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(ln.label, px + 4, y1 - 4);
      }
    }
  }
  ctx.restore();

  // 图例
  if (o.legend && o.legend.length) {
    let lx = x0 + 10;
    const ly = y0 + 10;
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const it of o.legend) {
      ctx.fillStyle = it.color;
      ctx.fillRect(lx, ly - 4, 14, 2.5);
      ctx.fillStyle = TEXT;
      ctx.fillText(it.label, lx + 20, ly);
      lx += 22 + ctx.measureText(it.label).width + 16;
    }
  }
}

/**
 * 眼图（密度着色）
 */
export function drawEye(cv, e) {
  const { ctx, w, h } = fitCanvas(cv);
  const padL = 64, padR = 18, padT = 26, padB = 42;
  const x0 = padL, x1 = w - padR, y0 = padT, y1 = h - padB;
  if (x1 - x0 < 30 || y1 - y0 < 30) return;

  const ui = e.uiPS;
  const vmin = e.vmin * 1e3, vmax = e.vmax * 1e3;
  const X = (t) => x0 + (t / ui) * (x1 - x0);
  const Y = (v) => y1 - ((v - vmin) / (vmax - vmin)) * (y1 - y0);

  ctx.fillStyle = '#05080f';
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  // 密度图
  if (e.maxCount > 0) {
    const off = document.createElement('canvas');
    off.width = e.ncol;
    off.height = e.nrows;
    const octx = off.getContext('2d');
    const img = octx.createImageData(e.ncol, e.nrows);
    const denom = Math.log(1 + e.maxCount);
    for (let ci = 0; ci < e.ncol; ci++) {
      for (let r = 0; r < e.nrows; r++) {
        const cnt = e.counts[ci * e.nrows + r];
        const t = cnt > 0 ? Math.pow(Math.log(1 + cnt) / denom, 1.4) : 0;
        const [R, G, B] = palette(t);
        const idx = ((e.nrows - 1 - r) * e.ncol + ci) * 4;
        img.data[idx] = R;
        img.data[idx + 1] = G;
        img.data[idx + 2] = B;
        img.data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  }

  // 网格与坐标
  const xticks = [0, 0.25, 0.5, 0.75, 1].map((k) => k * ui);
  const vticks = linearTicks(vmin, vmax, 5);
  ctx.font = '11px ui-monospace, Consolas, monospace';
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  for (const t of xticks) {
    const px = X(t);
    ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, y1); ctx.stroke();
  }
  for (const v of vticks) {
    const py = Y(v);
    if (py < y0 || py > y1) continue;
    ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x1, py); ctx.stroke();
  }

  ctx.fillStyle = TEXT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const t of xticks) ctx.fillText(t.toFixed(0), X(t), y1 + 7);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const v of vticks) {
    if (Y(v) < y0 || Y(v) > y1) continue;
    ctx.fillText(v.toFixed(0), x0 - 8, Y(v));
  }

  ctx.fillStyle = TEXT_DIM;
  ctx.textAlign = 'center';
  ctx.fillText('时间 (ps)  ·  1 UI', (x0 + x1) / 2, h - 6);
  ctx.save();
  ctx.translate(14, (y0 + y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('电压 (mV)', 0, 0);
  ctx.restore();

  ctx.strokeStyle = '#243149';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);

  // 0 电平线
  const zeroY = Y(0);
  ctx.strokeStyle = 'rgba(148,163,184,0.45)';
  ctx.setLineDash([2, 4]);
  ctx.beginPath(); ctx.moveTo(x0, zeroY); ctx.lineTo(x1, zeroY); ctx.stroke();
  ctx.setLineDash([]);

  // 眼高 / 眼宽标记
  const cx = X(ui / 2);
  if (Number.isFinite(e.eyeHMV) && e.eyeHMV > 0) {
    const half = e.eyeHMV / 2;
    const yTop = Y(half), yBot = Y(-half);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, yTop); ctx.lineTo(cx, yBot);
    ctx.moveTo(cx - 6, yTop); ctx.lineTo(cx + 6, yTop);
    ctx.moveTo(cx - 6, yBot); ctx.lineTo(cx + 6, yBot);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('眼高 ' + e.eyeHMV.toFixed(0) + ' mV', cx + 10, (yTop + yBot) / 2);
  }
  if (Number.isFinite(e.eyeWPS) && e.eyeWPS > 0) {
    const a = X(ui / 2 - e.eyeWPS / 2);
    const b = X(ui / 2 + e.eyeWPS / 2);
    const yy = zeroY + 14;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(a, yy - 5); ctx.lineTo(a, yy + 5);
    ctx.moveTo(b, yy - 5); ctx.lineTo(b, yy + 5);
    ctx.moveTo(a, yy); ctx.lineTo(b, yy);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('眼宽 ' + e.eyeWPS.toFixed(0) + ' ps', (a + b) / 2, yy + 8);
  }
}

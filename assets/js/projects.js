// 项目页：加载 projects.json，分类渲染卡片，支持标签筛选与搜索，主题切换
// 每张卡片支持：查看私有仓库链接、一键复制 git clone 命令、权限说明
(function () {
  const $ = (sel) => document.querySelector(sel);
  const root = document.documentElement;

  // 主题（与 app.js 同 key）
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  $("#theme-toggle").addEventListener("click", () => {
    const cur = root.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
  $("#year").textContent = new Date().getFullYear();

  const CAT_ORDER = ["机器人系统", "电机与控制", "嵌入式 ECU", "硬件设计", "AI 智能体", "Web 与工具", "博客"];
  const STATUS_LABEL = { active: "进行中", planning: "规划中", demo: "示例", tool: "工具" };

  // 方向筛选（按 directions 字段，而不是 project.tags —— tags 是技术栈）
  const DIR_ORDER = ["机器人整机", "嵌入式", "导航", "机械臂", "电机", "视觉", "机器学习", "大模型", "AI Agent", "硬件设计", "工具"];
  const DIR_BLURB = {
    "机器人整机": "整机软硬件一体化交付",
    "嵌入式": "STM32 / RTOS / 总线",
    "导航": "SLAM / Nav2 / 定位融合",
    "机械臂": "运动学 / 轨迹 / 抓取",
    "电机": "FOC / 驱动 / EtherCAT",
    "视觉": "检测 / 分割 / 抓取视觉",
    "机器学习": "训练 / 部署 / 评测",
    "大模型": "RAG / 微调 / 推理",
    "AI Agent": "工具调用 / 任务分解",
    "硬件设计": "原理图 / PCB / 仿真",
    "工具": "自动化 / 工程效率",
  };

  let projects = [];
  let activeTag = null;
  let activeDir = null;
  let query = "";
  let picked = new Set();          // 被勾选的项目（按 name）

  // ---- 加载项目数据：http(s) 下用 fetch；file:// 双击打开时 fetch 会被浏览器
  // 的 CORS 拦掉（页面上会一片空白），所以降级成 <script> 加载预生成的 projects.js 数据。
  function loadProjects() {
    const done = (data) => {
      projects = data;
      renderTags(); renderDirs(); render(); renderDirPicker(); updateBar();
    };
    if (location.protocol === "file:") {
      // 先看有没有内联数据（projects-data.js）
      if (window.__PROJECTS__) { done(window.__PROJECTS__); return; }
      const s = document.createElement("script");
      s.src = "projects-data.js";
      s.onload = () => {
        if (window.__PROJECTS__) done(window.__PROJECTS__);
        else showLoadError("projects-data.js 里没有数据");
      };
      s.onerror = () => showLoadError(
        "本地打开时读不到 projects.json。\n" +
        "请用本地服务器打开（比如在仓库目录运行 npx serve），\n" +
        "或者运行 tools/gen-projects-data.mjs 生成 projects-data.js 后重试。");
      document.head.appendChild(s);
      return;
    }
    fetch("projects.json")
      .then((r) => r.json())
      .then(done)
      .catch((err) => showLoadError(err.message));
  }

  function showLoadError(msg) {
    const box = $("#projects");
    if (box) {
      box.innerHTML =
        '<div class="empty-tip" style="white-space:pre-line;line-height:1.8">' +
        esc("加载项目列表失败：" + msg) + "</div>";
    }
  }

  loadProjects();

  // ---- 方向筛选（点一下只看该方向的项目，再点取消） ----
  // 勾选动画来自 Lucian #019（勾从左侧滑出 + 选中反白），数量来自 #292 的滚动计数
  function renderDirs() {
    const box = $("#proj-dirs");
    if (!box) return;
    const counts = {};
    projects.forEach((p) => (p.directions || []).forEach((d) => {
      counts[d] = (counts[d] || 0) + 1;
    }));
    const dirs = DIR_ORDER.filter((d) => counts[d]);
    box.innerHTML =
      '<span class="dir-label">看方向：</span>' +
      '<button class="lux-chip on" data-dir="" aria-pressed="true">' +
        '<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.4"/></svg></i>' +
        "全部</button>" +
      dirs.map((d) =>
        '<button class="lux-chip" data-dir="' + esc(d) + '" aria-pressed="false">' +
        '<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.4"/></svg></i>' +
        esc(d) + ' <b class="lux-n">' + counts[d] + "</b></button>").join("");
    box.onclick = (e) => {
      const b = e.target.closest(".lux-chip");
      if (!b) return;
      activeDir = b.getAttribute("data-dir") || null;
      box.querySelectorAll(".lux-chip").forEach((x) => {
        const on = (x.getAttribute("data-dir") || "") === (activeDir || "");
        x.classList.toggle("on", on);
        x.setAttribute("aria-pressed", String(on));
      });
      render();
    };
  }

  function renderTags() {
    const allTags = [...new Set(projects.flatMap((p) => p.tags || []))].sort();
    const box = $("#proj-tags");
    box.innerHTML = "";
    allTags.forEach((t) => {
      const b = document.createElement("button");
      b.className = "tag-chip" + (t === activeTag ? " active" : "");
      b.textContent = t;
      b.onclick = () => { activeTag = activeTag === t ? null : t; renderTags(); render(); };
      box.appendChild(b);
    });
  }

  function render() {
    const q = query.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const tagOk = !activeTag || (p.tags || []).includes(activeTag);
      const dirOk = !activeDir || (p.directions || []).includes(activeDir);
      const hay = (p.name + p.desc + (p.tags || []).join(" ") + (p.directions || []).join(" ") + p.path).toLowerCase();
      const qOk = !q || hay.includes(q);
      return tagOk && dirOk && qOk;
    });

    $("#proj-count").textContent = "共 " + filtered.length + " / " + projects.length + " 个项目";
    $("#proj-empty").hidden = filtered.length > 0;

    const cats = CAT_ORDER.filter((c) => filtered.some((p) => p.category === c));
    filtered.map((p) => p.category).filter((c, i, a) => a.indexOf(c) === i)
      .forEach((c) => { if (!cats.includes(c)) cats.push(c); });

    $("#projects").innerHTML = cats.map((cat) => {
      const cards = filtered.filter((p) => p.category === cat).map(cardHTML).join("");
      return '<h2 class="proj-cat">' + cat + "</h2>" + '<div class="proj-grid">' + cards + "</div>";
    }).join("");
  }

  function cardHTML(p) {
    const tags = (p.tags || []).map((t) => "<span>" + esc(t) + "</span>").join("");
    const status = STATUS_LABEL[p.status] || p.status;
    const demo = p.demo
      ? '<a class="pc-demo" href="' + esc(p.demo) + '" target="_blank" rel="noopener">▶ 在线体验 ↗</a>'
      : "";

    let clone;
    if (p.repo) {
      const cmd = "git clone " + p.repo + ".git";
      const short = p.repo.replace(/^https:\/\/github\.com\//, "");
      const lock = p.private
        ? '<span class="pc-lock" title="私有仓库，需登录授权">🔒 私有</span>'
        : '<span class="pc-lock public" title="公开仓库">🌐 公开</span>';
      const hint = p.private
        ? '<div class="pc-hint">需登录 <b>7ruman</b> 账号授权（私有仓库），未授权会被拒绝</div>'
        : '<div class="pc-hint">公开仓库，任何人可 clone</div>';
      clone =
        '<div class="pc-clone">' +
          '<div class="pc-repo">' +
            '<a href="' + esc(p.repo) + '" target="_blank" rel="noopener">' + esc(short) + " ↗</a>" + lock +
          "</div>" +
          '<div class="pc-cmd">' +
            "<code>" + esc(cmd) + "</code>" +
            '<button class="copy-btn" data-cmd="' + esc(cmd) + '">复制</button>' +
          "</div>" +
          hint +
        "</div>";
    } else {
      clone = '<div class="pc-clone"><div class="pc-hint muted">未推送云端（仅本机存放）</div></div>';
    }

    const dirs = (p.directions || []).map((d) => '<span class="dir-tag">' + esc(d) + "</span>").join("");
    const checked = picked.has(p.name) ? " checked" : "";

    return (
      '<div class="proj-card lux-glow' + (picked.has(p.name) ? " picked" : "") + '" data-name="' + esc(p.name) + '">' +
        '<label class="pc-pick"><input type="checkbox" class="pick-box" data-pick="' + esc(p.name) + '"' + checked + '>' +
          '<span class="pick-mark">选</span></label>' +
        '<div class="pc-head"><h3>' + esc(p.name) + "</h3>" +
          '<span class="status-badge status-' + p.status + '">' + status + "</span></div>" +
        '<p class="pc-desc">' + esc(p.desc) + "</p>" +
        '<div class="pc-path">' + esc(p.path) + "</div>" +
        (dirs ? '<div class="pc-dirs">' + dirs + "</div>" : "") +
        demo +
        clone +
        '<div class="card-tags">' + tags + "</div>" +
      "</div>"
    );
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // 一键复制（事件委托，兼容重渲染）
  $("#projects").addEventListener("click", (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const cmd = btn.getAttribute("data-cmd") || "";
    const done = () => {
      const old = btn.textContent;
      btn.textContent = "已复制";
      btn.classList.add("copied");
      setTimeout(() => { btn.textContent = old; btn.classList.remove("copied"); }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).then(done).catch(() => fallbackCopy(cmd, done));
    } else {
      fallbackCopy(cmd, done);
    }
  });

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); cb(); } catch (_) {}
    document.body.removeChild(ta);
  }

  $("#proj-search").addEventListener("input", (e) => { query = e.target.value; render(); });

  // ============ 勾选项目 → 生成简历 ============
  // 勾选（picker）用事件委托，因为卡片会重渲染
  $("#projects").addEventListener("change", (e) => {
    const cb = e.target.closest(".pick-box");
    if (!cb) return;
    const name = cb.getAttribute("data-pick");
    if (cb.checked) picked.add(name); else picked.delete(name);
    const card = cb.closest(".proj-card");
    if (card) card.classList.toggle("picked", cb.checked);
    updateBar();
  });

  // ---- 指针光晕（Lucian #228）：光斑跟着鼠标在卡片边缘走 ----
  // 参考 Magic UI 的 Magic Card：**只有鼠标悬停那张卡**有光，别处全静。
  // 以前 apply() 给每张卡都设了坐标，鼠标一移动满屏卡都在亮，反而廉价。
  (function glow() {
    const box = $("#projects");
    if (!box) return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0;
    const p = { x: -500, y: -500 };
    let o = 0, oT = 0;
    let hover = null;              // 当前鼠标下的卡片
    function apply() {
      if (!hover) return;
      const r = hover.getBoundingClientRect();
      hover.style.setProperty("--cx", (p.x - r.left).toFixed(1) + "px");
      hover.style.setProperty("--cy", (p.y - r.top).toFixed(1) + "px");
      hover.style.setProperty("--o", o.toFixed(3));
    }
    function frame(now) {
      raf = 0;
      if (!box.isConnected) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      o += (oT - o) * (rm ? 1 : Math.min(1, dt * (oT ? 8 : 2.5)));
      apply();
      if (Math.abs(oT - o) > 0.005) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function setHover(el) {
      if (hover === el) return;
      if (hover) { hover.style.setProperty("--o", "0"); }
      hover = el;
      if (hover) { hover.style.setProperty("--o", "0"); }
      o = 0; oT = el ? 1 : 0;
      kick();
    }
    box.addEventListener("pointermove", (e) => {
      p.x = e.clientX; p.y = e.clientY;
      setHover(e.target.closest(".lux-glow"));
    });
    box.addEventListener("pointerleave", () => setHover(null));
  })();

  function updateBar() {
    const bar = $("#pick-bar");
    if (!bar) return;
    const n = picked.size;
    bar.hidden = n === 0;
    const num = $("#pick-count");
    if (num) num.textContent = n;
    const dirbar = $("#pick-dirbar");
    if (dirbar) dirbar.hidden = n === 0;
    // 提示已经选了什么方向
    const dirs = new Set();
    projects.forEach((p) => { if (picked.has(p.name)) (p.directions || []).forEach((d) => dirs.add(d)); });
    // 优先用用户手动选的方向（如果有），否则用勾选项目的方向
    const manual = window.__pickedDirs && window.__pickedDirs.size ? [...window.__pickedDirs] : [];
    const show = manual.length ? manual : [...dirs];
    const dn = $("#pick-dirs");
    if (dn) dn.textContent = show.length ? "方向：" + show.join(" · ") : "还未选方向";
  }

  // ---- 手动选方向（点一下加入/取消；顺序决定简历里谁在前） ----
  function renderDirPicker() {
    const box = $("#pick-dirbar");
    if (!box) return;
    const all = [...new Set(projects.flatMap((p) => p.directions || []))]
      .filter((d) => DIR_ORDER.includes(d))
      .sort((a, b) => DIR_ORDER.indexOf(a) - DIR_ORDER.indexOf(b));
    if (!all.length) { box.hidden = true; return; }
    if (!window.__pickedDirs) window.__pickedDirs = new Set();
    box.innerHTML =
      '<span class="dir-label">简历方向（可多选，选几个就重点讲几个）：</span>' +
      all.map((d) =>
        '<button class="dir-pick' + (window.__pickedDirs.has(d) ? " on" : "") +
        '" data-pickdir="' + esc(d) + '">' + esc(d) + "</button>").join("");
    box.onclick = (e) => {
      const b = e.target.closest(".dir-pick");
      if (!b) return;
      const d = b.getAttribute("data-pickdir");
      if (window.__pickedDirs.has(d)) window.__pickedDirs.delete(d); else window.__pickedDirs.add(d);
      b.classList.toggle("on", window.__pickedDirs.has(d));
      updateBar();
    };
  }

  // 生成简历（打开新窗口，浏览器里 file:// 也能用，不依赖网络）
  function buildResume() {
    const sel = projects.filter((p) => picked.has(p.name));
    if (!sel.length) return;
    // 方向：优先用用户手动勾选的方向；没手动选就用勾选项目的方向并集
    const dirs = new Set();
    if (window.__pickedDirs && window.__pickedDirs.size) {
      window.__pickedDirs.forEach((d) => dirs.add(d));
    } else {
      sel.forEach((p) => (p.directions || []).forEach((d) => dirs.add(d)));
    }
    const now = new Date();
    const dateStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");

    const DIR_LINES = {
      "机器人整机": "负责机器人整机软硬件一体化：结构·电气·嵌入式·导航·视觉·调度全链路自研并量产落地。",
      "嵌入式": "负责 STM32 固件与实时系统：FreeRTOS 任务调度、外设驱动、总线通信与安全降级。",
      "导航": "负责机器人自主导航：SLAM 建图与重定位、Nav2 规划控制、多传感器融合与真机调参。",
      "机械臂": "负责机械臂运动控制：运动学求解、轨迹规划、伺服控制、精度标定与抓取集成。",
      "电机": "负责电机驱动与电感控制：FOC/SVPWM、电流环、伺服驱动、EtherCAT 主站与参数整定。",
      "视觉": "负责 3D 视觉与抓取：检测分割、点云处理、位姿估计与抓取成功率评测。",
      "机器学习": "负责模型训练与端侧部署：PyTorch 训练、数据标注、量化与 TensorRT 推理。",
      "大模型": "负责大模型应用：RAG 检索增强、微调、评测与端侧量化。",
      "AI Agent": "负责 AI Agent：工具调用、任务分解、工作流编排与自动化执行。",
      "硬件设计": "负责板级硬件设计：原理图、PCB、电源完整性与信号完整性仿真。",
      "工具": "负责工程效率工具：自动化流水线、代码生成与桌面应用。",
      "项目管理": "负责项目全周期管理：需求规格、排期分工、里程碑、风险台账、跨部门协作与交付验收。",
      "产品经理": "负责产品定义与需求分析：场景调研、需求规格（PRD）、方案选型、版本节奏与验收口径。",
    };

    const esc2 = (s) => String(s == null ? "" : s).replace(/[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    // 高亮：方向被选中的项目，优先展示该方向的「重点描述」（notes）
    // 勾了「电机」→ 每个项目的第一句就讲电机那部分，而不是泛泛的项目介绍
    // 高亮：方向被选中的项目，优先展示该方向的「重点描述」（notes）
    // 勾了「电机」→ 每个项目的第一句就讲电机那部分，而不是泛泛的项目介绍
    const selectedDirs = dirs;
    const items = sel.map((p, i) => {
      const hitDirs = (p.directions || []).filter((d) => selectedDirs.has(d));

      // 方向描述：notes[d] 可以是字符串（一条）或字符串数组（多条简历级描述）。
      // 多方向叠加时会重复（比如「机器人整机」的细化里已经含子系统内容），
      // 所以按顺序收集 + 去重；「机器人整机」是总览型，若被选中就用它而不再叠子系统。
      const priority = ['机器人整机', '机械臂', '导航', '电机', '嵌入式', '视觉',
                        '机器学习', '大模型', 'AI Agent', '硬件设计', '工具'];
      const ordered = hitDirs.slice().sort(
        (a, b) => priority.indexOf(a) - priority.indexOf(b));
      // 面试岗位着重阐述：选哪个方向就讲哪个方向的侧重；
      // 多方向时按优先级排序全部展示（去重），不再整机覆盖其它方向。
      const useDirs = ordered;

      // 按方向分组收集（同方向的 notes 合并成一段，不逐条分行）
      const grouped = [];
      const seen = new Set();
      for (const d of useDirs) {
        const v = (p.notes || {})[d];
        if (!v) continue;
        const arr = Array.isArray(v) ? v : [v];
        const parts = [];
        for (const s of arr) {
          const t = String(s || '').trim();
          if (!t || seen.has(t)) continue;
          seen.add(t);
          parts.push(t);
        }
        // 每条 note 结尾多是「。」，合并时不要再叠「；」→ 清理「。；」这种重复标点
        const merged = parts.join("；")
          .replace(/。；/g, "。")
          .replace(/；+/g, "；");
        if (merged) grouped.push({ dir: d, text: merged });
      }

      const d = (p.directions || []).map((x) =>
        '<span class="tag' + (selectedDirs.has(x) ? " on" : "") + '">' + esc2(x) + "</span>").join("");
      const t = (p.tags || []).map((x) => "<span class=\"tag2\">" + esc2(x) + "</span>").join("");
      // 重点段：每个方向一段话（而不是每件事一行）
      const focus = grouped.length
        ? grouped.map((g) =>
            '<p class="focus-p">' + (useDirs.length > 1 ? '<b>【' + esc2(g.dir) + "】</b>" : "") + esc2(g.text) + "</p>"
          ).join("")
        : "";
      const desc = hitDirs.length
        ? '<p class="desc muted">' + esc2(p.desc) + "</p>"
        : '<p class="desc">' + esc2(p.desc) + "</p>";
      return (
        '<div class="proj">' +
          '<div class="proj-h"><span class="idx">' + (i + 1) + "</span>" +
            '<h3>' + esc2(p.name) + "</h3>" +
            '<span class="cat">' + esc2(p.category) + "</span></div>" +
          (p.role ? '<div class="role">' + esc2(p.role) + "</div>" : "") +
          focus +
          desc +
          '<div class="tags">' + d + t + "</div>" +
          (p.repo ? '<div class="repo">仓库：' + esc2(p.repo) + "</div>" : "") +
        "</div>"
      );
    }).join("");

    const dirLine = [...dirs].map((d) => DIR_LINES[d]).filter(Boolean).join(" ");

    const html =
      '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">' +
      "<title>项目简历</title><style>" +
      "@page{size:A4;margin:12mm}*{box-sizing:border-box}" +
      "body{font:13px/1.62 -apple-system,\"Segoe UI\",\"Microsoft YaHei\",sans-serif;color:#17181c;margin:0;padding:14px 18px;max-width:800px}" +
      "h1{font-size:20px;margin:0 0 3px;letter-spacing:.5px}" +
      ".meta{color:#8a877e;font-size:11.5px;margin-bottom:10px}" +
      ".dirline{background:#faf7f0;border:1px solid #e8e1d2;border-left:3px solid #b07a2a;border-radius:0 6px 6px 0;padding:8px 12px;margin-bottom:12px;font-size:12px;line-height:1.6}" +
      ".dirline b{color:#8a5510}" +
      // 允许跨页拆开（原来 page-break-inside:avoid 会把整块卡片推到下一页 → 前面留白）
      ".proj{border:1px solid #e6e3dc;border-radius:6px;padding:9px 11px;margin-bottom:7px}" +
      ".proj-h{display:flex;align-items:center;gap:7px;margin-bottom:4px;break-after:avoid;page-break-after:avoid}" +
      ".idx{display:inline-flex;width:18px;height:18px;border-radius:50%;background:#b07a2a;color:#fff;font-size:11.5px;align-items:center;justify-content:center;flex-shrink:0}" +
      ".proj-h h3{font-size:14px;margin:0}" +
      ".cat{font-size:11px;color:#8a877e;background:#f2efe8;border-radius:999px;padding:1px 7px}" +
      ".role{font-size:11.5px;color:#8a5510;font-weight:600;margin:0 0 4px}" +
      ".desc{margin:0 0 5px;font-size:12.5px;color:#333}" +
      ".tags{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px}" +
      ".tag{font-size:10.5px;background:#f2efe8;color:#726d61;border-radius:4px;padding:1px 6px}" +
      ".tag.on{background:#b07a2a;color:#fff}" +
      ".focus-p{margin:0 0 4px;font-size:12.5px;line-height:1.7;orphans:2;widows:2}" +
      ".focus-p b{color:#8a5510}" +
      ".desc.muted{color:#8a877e;font-size:12px}" +
      ".tag2{font-size:10.5px;background:#f5f2ec;color:#726d61;border-radius:4px;padding:1px 6px}" +
      ".repo{font-size:11px;color:#8a877e;font-family:ui-monospace,Consolas,monospace;word-break:break-all}" +
      ".skill{margin:0 0 10px;font-size:11.5px;line-height:1.9;color:#444}" +
      ".skill b{color:#8a5510;font-size:12px}" +
      ".print-btn{position:fixed;top:12px;right:14px;padding:7px 14px;border:0;border-radius:7px;background:#b07a2a;color:#fff;font-size:13px;cursor:pointer;box-shadow:0 4px 14px rgba(176,122,42,.3)}" +
      "@media print{.print-btn{display:none}body{padding:0;max-width:none}.proj{break-inside:auto;page-break-inside:auto}ul,ol{break-inside:auto}h1,.proj-h{break-after:avoid;page-break-after:avoid}}" +
      "</style></head><body>" +
      '<button class="print-btn" onclick="window.print()">打印 / 另存为 PDF</button>' +
      "<h1>项目简历</h1>" +
      '<div class="meta">7ruman ｜ 项目 ' + sel.length + " 个 ｜ 导出日期 " + dateStr + "</div>" +
      (dirLine ? '<div class="dirline"><b>方向：</b>' + esc2([...dirs].join(" · ")) + "<br>" + esc2(dirLine) + "</div>" : "") +
      // 技能栈：把选中项目的 tags 汇总去重，让第一页不空
      (() => {
        const set = new Set();
        sel.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
        const list = [...set];
        return list.length
          ? '<div class="skill"><b>技能栈：</b>' +
              list.map((t) => '<span class="tag2">' + esc2(t) + "</span>").join(" ") +
            "</div>"
          : "";
      })() +
      items +
      "</body></html>";

    const w = window.open("", "_blank");
    if (!w) { luxToast("浏览器拦截了新窗口，请允许弹窗后重试", false); return; }
    w.document.write(html);
    w.document.close();

    // 成功反馈：按钮变成勾 + toast（Lucian #001 / #435）
    const btn = $("#gen-btn");
    if (btn) {
      btn.setAttribute("data-state", "ok");
      clearTimeout(btn.__t);
      btn.__t = setTimeout(() => btn.setAttribute("data-state", "idle"), 1600);
    }
    luxToast("简历已生成 · 新窗口右上角「打印 / 另存为 PDF」", true);
  }

  // ---- #435 toast ----
  function luxToast(msg, ok) {
    let wrap = document.getElementById("lux-toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "lux-toast-wrap";
      wrap.className = "ux lux-toast-wrap";
      document.body.appendChild(wrap);
    }
    const t = document.createElement("div");
    t.className = "lux-toast ux";
    t.innerHTML =
      '<span class="lux-tick" aria-hidden="true">' +
        '<svg viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.4"/></svg></span>' +
      '<span class="lux-msg"></span>' +
      '<button class="lux-x" type="button" aria-label="关闭">' +
        '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg></button>' +
      '<span class="lux-pb" aria-hidden="true"><i></i></span>';
    t.querySelector(".lux-msg").textContent = msg;
    t.querySelector(".lux-pb i").style.animationDuration = "3000ms";
    const kill = () => {
      t.classList.add("is-out");
      setTimeout(() => t.remove(), 320);
    };
    t.querySelector(".lux-x").onclick = kill;
    clearTimeout(t.__t);
    t.__t = setTimeout(kill, 3000);
    wrap.appendChild(t);
  }

  window.buildResume = buildResume;
  window.updateBar = updateBar;
  window.luxToast = luxToast;

  // #001 玻璃按钮：指针位置驱动高光
  document.addEventListener("pointermove", (e) => {
    const b = e.target.closest(".lux-btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    b.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
  });
})();

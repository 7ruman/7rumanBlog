// 首页：终端轮播 + 最新文章 + 精选项目
// (cache bust: home.js?v=1)
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 年份（theme.js 也会写一次，幂等）
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- JARVIS 视频：背景 + 舞台，自动播放 + 轻微视差 ---------- */
  function playMuted(v) {
    if (!v || reduce) return;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.autoplay = true;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => { /* 被禁则留海报兜底 */ });
  }
  playMuted($(".jarvis-bg .jb-video"));
  playMuted($(".jarvis-figure"));

  const bg = $(".jarvis-bg");
  if (bg && !reduce) {
    window.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      bg.style.setProperty("--jb-px", (nx * -10).toFixed(2) + "px");
      bg.style.setProperty("--jb-py", (ny * -7).toFixed(2) + "px");
    }, { passive: true });
  }

  /* ---------- 最新文章 ---------- */
  fetch("posts.json")
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((data) => {
      const box = $("#home-posts");
      if (!box) return;
      const posts = [...(data || [])]
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
        .slice(0, 4);
      if (!posts.length) { box.innerHTML = '<p class="empty-tip">还没有文章。</p>'; return; }
      box.innerHTML = posts.map((p, i) => `
        <a class="hpost" href="post.html?slug=${encodeURIComponent(p.slug)}">
          <div class="hpost-top">
            <span class="hpost-idx">${String(i + 1).padStart(2, "0")}</span>
            <span>${esc(p.date)}${p.read ? " · " + esc(p.read) : ""}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.excerpt)}</p>
          <div class="hpost-foot">
            <div class="hpost-tags">${(p.tags || []).slice(0, 3).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
            <span class="hpost-arrow" aria-hidden="true">→</span>
          </div>
        </a>`).join("");
    })
    .catch(() => {
      const box = $("#home-posts");
      if (box) box.innerHTML = '<p class="empty-tip">文章列表加载失败，<a href="articles.html">前往文章页</a>。</p>';
    });

  /* ---------- 精选项目 ---------- */
  const FEATURED = [
    "PISI 电源完整性与信号完整性仿真器",
    "FOC 文档库",
    "EtherCAT 主站移植",
  ];
  fetch("projects.json")
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((data) => {
      const box = $("#home-projects");
      if (!box) return;
      const list = FEATURED.map((name) => (data || []).find((p) => p.name === name)).filter(Boolean);
      if (!list.length) { box.innerHTML = '<p class="empty-tip"><a href="projects.html">前往项目页查看全部工程</a>。</p>'; return; }
      box.innerHTML = list.map((p) => `
        <article class="hproj">
          <div class="hproj-top">
            <span class="hproj-cat">${esc(p.category)}</span>
            <span>${esc((p.status || "").toUpperCase())}</span>
          </div>
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="hproj-tags">${(p.tags || []).slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          ${p.demo
            ? `<a class="hproj-link primary" href="${esc(p.demo)}">在线体验 <span aria-hidden="true">→</span></a>`
            : `<a class="hproj-link" href="projects.html">在项目页查看 <span aria-hidden="true">→</span></a>`}
        </article>`).join("");
    })
    .catch(() => {
      const box = $("#home-projects");
      if (box) box.innerHTML = '<p class="empty-tip"><a href="projects.html">前往项目页查看全部工程</a>。</p>';
    });
})();

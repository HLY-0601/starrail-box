/* ============================================================
   主题换装（参考光遇站 theme studio 的精简版）
   - 外观：auto / dark / light
   - 主色：6 个预设
   - 卡片质感：line(描边) / soft(柔和) / glass(玻璃)
   - 圆角：sm / md / lg
   保存到 localStorage（sr_theme_v1），跨标签页 storage 事件同步；
   <head> 里的预涂脚本用同一份 key 在首屏绘制前套用，避免闪一下。
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sr_theme_v1";
  var ACCENTS = [
    { id: "gold", hex: "#d9b877", name: "星金" },
    { id: "blue", hex: "#7f96ff", name: "群青" },
    { id: "jade", hex: "#58b89c", name: "青玉" },
    { id: "sakura", hex: "#e08ab0", name: "樱粉" },
    { id: "ember", hex: "#eb9460", name: "焰橙" },
    { id: "violet", hex: "#a593f5", name: "星紫" }
  ];
  var RADII = { sm: 8, md: 12, lg: 18 };
  var DEFAULTS = { mode: "dark", accent: "gold", card: "line", radius: "md" };
  var VALID = {
    mode: ["auto", "dark", "light"],
    card: ["line", "soft", "glass"],
    radius: ["sm", "md", "lg"]
  };

  function normalize(raw) {
    var r = raw && typeof raw === "object" ? raw : {};
    var t = {};
    Object.keys(DEFAULTS).forEach(function (k) {
      t[k] = VALID[k] && VALID[k].indexOf(r[k]) === -1 ? DEFAULTS[k] : (r[k] || DEFAULTS[k]);
    });
    if (!ACCENTS.some(function (a) { return a.id === t.accent; })) t.accent = DEFAULTS.accent;
    return t;
  }

  function load() {
    try { return normalize(JSON.parse(localStorage.getItem(KEY) || "null")); }
    catch (e) { return normalize(null); }
  }

  function save(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
  }

  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function resolvedMode(t) {
    if (t.mode === "dark" || t.mode === "light") return t.mode;
    return mq && !mq.matches ? "light" : "dark";
  }

  function accentOf(t) {
    for (var i = 0; i < ACCENTS.length; i++) if (ACCENTS[i].id === t.accent) return ACCENTS[i];
    return ACCENTS[0];
  }

  var current = load();

  function apply(t) {
    var root = document.documentElement;
    var mode = resolvedMode(t);
    root.setAttribute("data-theme", mode);
    root.setAttribute("data-card", t.card);
    root.style.setProperty("--radius", (RADII[t.radius] || 12) + "px");
    root.style.setProperty("--radius-sm", Math.max(4, (RADII[t.radius] || 12) - 4) + "px");
    root.style.setProperty("--radius-lg", ((RADII[t.radius] || 12) + 6) + "px");
    root.style.setProperty("--accent", accentOf(t).hex);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#0e1218" : "#f3efe6");
    syncControls(t);
  }

  function syncControls(t) {
    document.querySelectorAll("[data-group]").forEach(function (group) {
      var key = group.getAttribute("data-group");
      group.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-val") === t[key] ? "true" : "false");
      });
    });
  }

  function update(patch) {
    current = normalize(Object.assign({}, current, patch));
    save(current);
    apply(current);
  }

  function bind() {
    document.querySelectorAll("[data-group]").forEach(function (group) {
      var key = group.getAttribute("data-group");
      group.addEventListener("click", function (ev) {
        var b = ev.target.closest("button[data-val]");
        if (!b) return;
        var patch = {};
        patch[key] = b.getAttribute("data-val");
        update(patch);
      });
    });

    var reset = document.getElementById("theme-reset");
    if (reset) reset.addEventListener("click", function () { update(DEFAULTS); });

    var modal = document.getElementById("theme-modal");
    var open = document.getElementById("open-theme");
    if (open && modal) open.addEventListener("click", function () { modal.showModal(); });
    if (modal) {
      modal.querySelectorAll("[data-close]").forEach(function (b) {
        b.addEventListener("click", function () { modal.close(); });
      });
      modal.addEventListener("click", function (ev) { if (ev.target === modal) modal.close(); });
    }

    if (mq && mq.addEventListener) {
      mq.addEventListener("change", function () {
        if (current.mode === "auto") apply(current);
      });
    }
    // 同一浏览器多个标签页同步换装
    window.addEventListener("storage", function (ev) {
      if (ev.key !== KEY) return;
      current = load();
      apply(current);
    });
  }

  apply(current);
  window.SR_THEME = { apply: apply, load: load, accents: ACCENTS };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
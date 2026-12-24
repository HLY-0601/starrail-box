/* ============================================================
   星穹铁道图鉴 · 显示设置（主题换装）
   默认：浅色 + 晴空蓝 + 玻璃卡片，iOS Liquid Glass 界面。
   保存在 localStorage sr_theme_v2；与 <head> 里的预涂脚本共用。
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sr_theme_v2";
  var DEFAULTS = { mode: "light", accent: "blue", card: "glass", radius: "md" };
  var RADII = { sm: 12, md: 20, lg: 28 };
  var ACCENTS = {
    blue: { light: "#1A73E8", dark: "#7CBCFF" },
    gold: { light: "#A67C1A", dark: "#F0C96A" },
    jade: { light: "#138A72", dark: "#5FD0B4" },
    sakura: { light: "#C2477F", dark: "#FF8FBE" },
    ember: { light: "#C25E1E", dark: "#FF9E66" },
    violet: { light: "#5E46C8", dark: "#AC9BFF" }
  };
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function load() {
    try {
      var t = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
      return {
        mode: (t.mode === "light" || t.mode === "dark" || t.mode === "auto") ? t.mode : DEFAULTS.mode,
        accent: ACCENTS[t.accent] ? t.accent : DEFAULTS.accent,
        card: (t.card === "line" || t.card === "soft" || t.card === "glass") ? t.card : DEFAULTS.card,
        radius: RADII[t.radius] ? t.radius : DEFAULTS.radius
      };
    } catch (e) {
      return { mode: DEFAULTS.mode, accent: DEFAULTS.accent, card: DEFAULTS.card, radius: DEFAULTS.radius };
    }
  }

  function save(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
  }

  var theme = load();
  var modal = document.getElementById("theme-modal");

  function apply(t) {
    var root = document.documentElement;
    var resolved = (t.mode === "dark" || t.mode === "light")
      ? t.mode
      : ((mqDark && mqDark.matches) ? "dark" : "light");
    root.setAttribute("data-theme", resolved);
    root.setAttribute("data-card", t.card);
    var rad = RADII[t.radius] || RADII.md;
    root.style.setProperty("--radius", rad + "px");
    root.style.setProperty("--radius-sm", Math.max(6, rad - 8) + "px");
    root.style.setProperty("--radius-lg", (rad + 8) + "px");
    var a = ACCENTS[t.accent] || ACCENTS.blue;
    root.style.setProperty("--accent", a[resolved] || a.light);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#090D1A" : "#EDF0F7");
  }

  function sync() {
    if (!modal) return;
    modal.querySelectorAll("[data-group]").forEach(function (group) {
      var key = group.dataset.group;
      group.querySelectorAll("[data-val]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.val === theme[key] ? "true" : "false");
      });
    });
  }

  apply(theme);

  if (!modal) return;

  modal.querySelectorAll("[data-group]").forEach(function (group) {
    var key = group.dataset.group;
    group.querySelectorAll("[data-val]").forEach(function (b) {
      b.addEventListener("click", function () {
        theme[key] = b.dataset.val;
        apply(theme);
        save(theme);
        sync();
      });
    });
  });

  var reset = document.getElementById("theme-reset");
  if (reset) reset.addEventListener("click", function () {
    theme = { mode: DEFAULTS.mode, accent: DEFAULTS.accent, card: DEFAULTS.card, radius: DEFAULTS.radius };
    apply(theme);
    save(theme);
    sync();
  });

  function openModal() {
    sync();
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
  }

  modal.querySelectorAll("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () { modal.close(); });
  });
  modal.addEventListener("click", function (ev) { if (ev.target === modal) modal.close(); });

  var seen = [];
  document.querySelectorAll("#open-theme, [data-open-theme]").forEach(function (b) {
    if (seen.indexOf(b) !== -1) return;
    seen.push(b);
    b.addEventListener("click", openModal);
  });

  if (mqDark && mqDark.addEventListener) {
    mqDark.addEventListener("change", function () {
      if (theme.mode === "auto") apply(theme);
    });
  }
})();
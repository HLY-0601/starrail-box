/* ============================================================
   星穹铁道图鉴 · 显示设置（主题换装）
   默认：浅色 + 群青 + 柔和卡片，贴近 Voidborn（光遇站）界面。
   保存在 localStorage sr_theme_v1；与 <head> 里的预涂脚本共用。
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sr_theme_v1";
  var DEFAULTS = { mode: "light", accent: "blue", card: "soft", radius: "md" };
  var RADII = { sm: 10, md: 15, lg: 20 };
  var ACCENTS = {
    blue: { light: "#26428B", dark: "#7C93E8" },
    gold: { light: "#94701F", dark: "#D9B877" },
    jade: { light: "#2F7F6B", dark: "#58B89C" },
    sakura: { light: "#A9537C", dark: "#E08AB0" },
    ember: { light: "#B45F2D", dark: "#EB9460" },
    violet: { light: "#6F56B8", dark: "#A593F5" }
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
    root.style.setProperty("--radius-sm", Math.max(6, rad - 5) + "px");
    root.style.setProperty("--radius-lg", (rad + 5) + "px");
    var a = ACCENTS[t.accent] || ACCENTS.blue;
    root.style.setProperty("--accent", a[resolved] || a.light);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#111528" : "#F4F3F8");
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
/* ============================================================
   星穹铁道图鉴 · 显示设置（主题换装 / Air Bloom）
   默认：浅色 + 玻璃卡片 + Glacier Mist 氛围 + 晴空蓝。
   保存在 localStorage sr_theme_v2；与 <head> 里的预涂脚本共用。
   ============================================================ */
(function () {
  "use strict";

  var KEY = "sr_theme_v2";
  var DEFAULTS = { mode: "light", accent: "blue", card: "glass", radius: "md", bloom: "glacier", level: 58 };
  var RADII = { sm: 12, md: 20, lg: 28 };
  var ACCENTS = {
    blue: { light: "#1A73E8", dark: "#7CBCFF" },
    gold: { light: "#A67C1A", dark: "#F0C96A" },
    jade: { light: "#138A72", dark: "#5FD0B4" },
    sakura: { light: "#B83E73", dark: "#FF8FBE" },
    ember: { light: "#C25E1E", dark: "#FF9E66" },
    violet: { light: "#5E46C8", dark: "#AC9BFF" },
    peach: { light: "#B8543D", dark: "#FFB19D" },
    citrus: { light: "#A95314", dark: "#FFB37A" },
    coral: { light: "#B04E3B", dark: "#FF9D8A" },
    honey: { light: "#936025", dark: "#F0C48F" },
    lagoon: { light: "#1475A8", dark: "#7AD5FF" },
    quartz: { light: "#AD4568", dark: "#FF9DB5" }
  };
  /* Air Bloom · 10 组从白底晨光里取样的色谱（b1/b2/b3 三色，accent 联动主色） */
  var BLOOMS = {
    peach:    { name: "Optimus Peach",   sub: "蜜桃暖雾", colors: ["#FFABAB", "#FE9E8E", "#FB9D6A"], accent: "peach" },
    glacier:  { name: "Glacier Mist",    sub: "冰川薄雾", colors: ["#A2EFE8", "#70C4FA", "#4E8BFF"], accent: "blue" },
    sakura:   { name: "Sakura Silk",     sub: "樱瓣柔纱", colors: ["#FFD8E2", "#FAA6C4", "#E97EA6"], accent: "sakura" },
    citrus:   { name: "Citrus Sun",      sub: "柑橘日光", colors: ["#FFE89B", "#FFBA70", "#FA845E"], accent: "citrus" },
    wisteria: { name: "Wisteria Air",    sub: "紫藤晴空", colors: ["#F7C2E4", "#C6A8FC", "#87A8FF"], accent: "violet" },
    matcha:   { name: "Matcha Dew",      sub: "抹茶晨露", colors: ["#E3F4A0", "#96E0AA", "#4FC098"], accent: "jade" },
    coral:    { name: "Coral Dawn",      sub: "珊瑚破晓", colors: ["#B2DAFF", "#FFB0BA", "#FC9272"], accent: "coral" },
    honey:    { name: "Honey Champagne", sub: "蜂蜜香槟", colors: ["#F8E6C6", "#EBC194", "#D69470"], accent: "honey" },
    lagoon:   { name: "Lagoon Breeze",   sub: "泻湖微风", colors: ["#C0F4DC", "#68D4DA", "#3B92E8"], accent: "lagoon" },
    quartz:   { name: "Rose Quartz",     sub: "蔷薇石英", colors: ["#E6CCFA", "#F8AEBA", "#EE7F76"], accent: "quartz" }
  };
  var mqDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function load() {
    try {
      var t = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
      return {
        mode: (t.mode === "light" || t.mode === "dark" || t.mode === "auto") ? t.mode : DEFAULTS.mode,
        accent: ACCENTS[t.accent] ? t.accent : DEFAULTS.accent,
        card: (t.card === "line" || t.card === "soft" || t.card === "glass") ? t.card : DEFAULTS.card,
        radius: RADII[t.radius] ? t.radius : DEFAULTS.radius,
        bloom: BLOOMS[t.bloom] ? t.bloom : DEFAULTS.bloom,
        level: (typeof t.level === "number" && isFinite(t.level)) ? Math.max(0, Math.min(100, Math.round(t.level))) : DEFAULTS.level
      };
    } catch (e) {
      return { mode: DEFAULTS.mode, accent: DEFAULTS.accent, card: DEFAULTS.card, radius: DEFAULTS.radius, bloom: DEFAULTS.bloom, level: DEFAULTS.level };
    }
  }

  function save(t) {
    try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {}
  }

  function apply(t) {
    var root = document.documentElement;
    var resolved = (t.mode === "dark" || t.mode === "light")
      ? t.mode
      : ((mqDark && mqDark.matches) ? "dark" : "light");
    root.setAttribute("data-theme", resolved);
    root.setAttribute("data-card", t.card);
    var b = BLOOMS[t.bloom] || BLOOMS.glacier;
    root.setAttribute("data-bloom", t.bloom || "glacier");
    root.style.setProperty("--bloom-1", b.colors[0]);
    root.style.setProperty("--bloom-2", b.colors[1]);
    root.style.setProperty("--bloom-3", b.colors[2]);
    var lv = (typeof t.level === "number" && isFinite(t.level)) ? Math.max(0, Math.min(100, t.level)) : DEFAULTS.level;
    root.style.setProperty("--bloom-opacity", (lv / 100).toFixed(3));
    root.style.setProperty("--bloom-opacity-dark", (lv / 100 * 0.6).toFixed(3));
    var rad = RADII[t.radius] || RADII.md;
    root.style.setProperty("--radius", rad + "px");
    root.style.setProperty("--radius-sm", Math.max(6, rad - 8) + "px");
    root.style.setProperty("--radius-lg", (rad + 8) + "px");
    var a = ACCENTS[t.accent] || ACCENTS.blue;
    root.style.setProperty("--accent", a[resolved] || a.light);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#090D1A" : "#F7F8FC");
  }

  function toast(msg) {
    if (window.SR_TOAST) window.SR_TOAST(msg);
  }

  function broadcast(name, detail) {
    try { document.dispatchEvent(new CustomEvent(name, { detail: detail || null })); } catch (e) {}
  }

  /* 给玻璃滑杆等外部控件用的主题接口 */
  window.SR_THEME = {
    get: function () {
      return { mode: theme.mode, accent: theme.accent, card: theme.card, radius: theme.radius, bloom: theme.bloom, level: theme.level };
    },
    setLevel: function (v) {
      v = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
      if (v === theme.level) return theme.level;
      theme.level = v;
      apply(theme);
      save(theme);
      broadcast("sr-theme-level", { level: v });
      return v;
    }
  };

  var theme = load();
  var modal = document.getElementById("theme-modal");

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
        if (key === "bloom") {
          var bloom = BLOOMS[theme.bloom];
          if (bloom) theme.accent = bloom.accent;
        }
        apply(theme);
        save(theme);
        sync();
        if (key === "bloom") {
          var bl = BLOOMS[theme.bloom];
          toast("氛围已切换 · " + bl.name + " " + bl.sub);
        }
      });
    });
  });

  var reset = document.getElementById("theme-reset");
  if (reset) reset.addEventListener("click", function () {
    theme = { mode: DEFAULTS.mode, accent: DEFAULTS.accent, card: DEFAULTS.card, radius: DEFAULTS.radius, bloom: DEFAULTS.bloom, level: DEFAULTS.level };
    apply(theme);
    save(theme);
    sync();
    broadcast("sr-theme-change", { level: theme.level });
    toast("已恢复默认 · Glacier Mist");
  });

  function openModal() {
    sync();
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
    broadcast("sr-theme-change", { level: theme.level });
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
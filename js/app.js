/* ============================================================
   星穹铁道图鉴 · 主程序
   结构参考光遇站（shiguang-box）：哈希路由 + PWA + 主题换装 + 更新记录。
   数据来自同目录 data.js 的 window.SR_DATA（build.py 生成）。
   ============================================================ */
(function () {
  "use strict";

  var D = window.SR_DATA;
  if (!D) {
    document.getElementById("scope").textContent = "数据文件缺失，请先运行 build.py。";
    return;
  }
  var ROUTER = window.SR_ROUTER;
  var APP_VERSION = "3.7";

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function stars(r) {
    return '<span class="stars r' + r + '">' + "★".repeat(r) + "</span>";
  }

  function fillSelect(sel, map) {
    Object.keys(map).forEach(function (key) {
      var o = document.createElement("option");
      o.value = key;
      o.textContent = map[key].name || key;
      sel.appendChild(o);
    });
  }

  function pressOne(btns, active) {
    btns.forEach(function (x) { x.setAttribute("aria-pressed", x === active ? "true" : "false"); });
  }

  function isMobile() {
    return window.matchMedia("(max-width: 1199px)").matches;
  }

  function emptyBlock(onReset) {
    var empty = document.createElement("div");
    empty.className = "empty-grid";
    empty.innerHTML = "<p>没有符合条件的条目。</p>";
    var reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = "清空筛选";
    reset.addEventListener("click", onReset);
    empty.appendChild(reset);
    return empty;
  }

  function skillItem(name, type, desc, icon) {
    return '<li class="skill">' +
      (icon ? '<img src="' + esc(icon) + '" alt="">' : "<span></span>") +
      "<div>" +
        '<div class="s-top"><span class="s-name">' + esc(name) + "</span>" +
        '<span class="s-type">' + esc(type) + "</span></div>" +
        '<p class="s-desc">' + esc(desc) + "</p>" +
      "</div></li>";
  }

  function openSheet(insp, backdrop) {
    insp.classList.add("open");
    backdrop.classList.add("show");
  }

  function closeSheet(insp, backdrop) {
    insp.classList.remove("open", "dragging");
    insp.style.transform = "";
    backdrop.classList.remove("show");
  }

  // ===== 顶部信息与左右侧栏 =====
  $("scope").textContent =
    "共 " + D.characters.length + " 名角色 · " + D.lightCones.length + " 张光锥 · " +
    D.relicSets.length + " 套遗器 · 数据版本 " + D.version;
  $("ver").textContent = D.version;

  (function initSideInfo() {
    var map = {
      "stat-chars": D.characters.length, "stat-cones": D.lightCones.length, "stat-relics": D.relicSets.length,
      "side-c-count": D.characters.length, "side-l-count": D.lightCones.length, "side-r-count": D.relicSets.length
    };
    Object.keys(map).forEach(function (id) { if ($(id)) $(id).textContent = map[id]; });
    ["side-version", "side-version-right"].forEach(function (id) {
      if ($(id)) $(id).innerHTML = "数据版本 " + esc(D.version) + "<br>星穹铁道图鉴 v3.7";
    });

    var box = $("side-featured");
    if (!box) return;
    var featured = [
      { view: "chars", id: "1514" }, { view: "chars", id: "1515" },
      { view: "cones", id: "23066" }, { view: "cones", id: "23067" }
    ];
    var html = featured.map(function (f) {
      var list = f.view === "chars" ? D.characters : D.lightCones;
      var item = list.find(function (x) { return x.id === f.id; });
      if (!item) return "";
      var pathName = (D.paths[item.path] && D.paths[item.path].name) || item.path || "";
      var sub = (f.view === "chars" ? "联动角色" : "联动光锥") + (pathName ? " · " + pathName : "");
      return '<button type="button" class="side-quick" data-view="' + f.view + '" data-id="' + esc(f.id) + '">' +
        '<img src="' + esc(item.icon) + '" alt="">' +
        '<span class="sq-main"><span class="sq-name">' + esc(item.name) + '</span>' +
        '<span class="sq-sub">' + esc(sub) + "</span></span>" +
        '<span class="sq-arrow" aria-hidden="true">›</span></button>';
    }).join("");
    box.innerHTML = html;
    box.querySelectorAll(".side-quick").forEach(function (b) {
      b.addEventListener("click", function () { ROUTER.navigate(b.dataset.view, b.dataset.id); });
    });
  })();

  (function initSidePanels() {
    var KEY = "sr_side_v1";
    var state = { left: true, right: true };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
      if (saved.left === false) state.left = false;
      if (saved.right === false) state.right = false;
    } catch (e) {}
    function apply() {
      document.documentElement.classList.toggle("side-panels-on", state.left);
      document.documentElement.classList.toggle("side-dash-on", state.right);
      try {
        document.dispatchEvent(new CustomEvent("sr-sidechange", { detail: { left: state.left, right: state.right } }));
      } catch (e) {}
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
    apply();
    document.querySelectorAll("[data-close-side]").forEach(function (b) {
      b.addEventListener("click", function () {
        state[b.dataset.closeSide] = false; save(); apply();
      });
    });
    if ($("side-reopen-left")) $("side-reopen-left").addEventListener("click", function () {
      state.left = true; save(); apply();
    });
    if ($("side-reopen-right")) $("side-reopen-right").addEventListener("click", function () {
      state.right = true; save(); apply();
    });
  })();

  if ($("banner-close")) $("banner-close").addEventListener("click", function () {
    var b = $("info-banner");
    if (b) b.hidden = true;
  });

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".nav-tab"));
  var views = { chars: $("view-chars"), cones: $("view-cones"), relics: $("view-relics") };
  var VIEW_TITLE = { chars: "角色", cones: "光锥", relics: "遗器" };
  var PAGE_TITLE = { chars: "角色图鉴", cones: "光锥图鉴", relics: "遗器图鉴" };
  var activeView = "chars";

  function setView(name) {
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== name; });
    tabs.forEach(function (t) {
      t.setAttribute("aria-selected", t.dataset.view === name ? "true" : "false");
    });
    if ($("page-title")) $("page-title").textContent = PAGE_TITLE[name] || "图鉴";
    activeView = name;
  }

  // ================= 角色 =================
  fillSelect($("c-path"), D.paths);
  fillSelect($("c-element"), D.elements);
  var cState = { q: "", path: "", element: "", rarity: "", selected: null };
  var cInsp = $("c-inspector"), cBackdrop = $("c-backdrop");
  var cSegBtns = Array.prototype.slice.call(document.querySelectorAll('[data-seg="chars"] button'));

  function cFiltered() {
    var q = cState.q.trim().toLowerCase();
    return D.characters.filter(function (c) {
      if (cState.path && c.path !== cState.path) return false;
      if (cState.element && c.element !== cState.element) return false;
      if (cState.rarity && String(c.rarity) !== cState.rarity) return false;
      if (q) {
        var hay = c.name.toLowerCase();
        if (c.aliases && c.aliases.length) hay += " " + c.aliases.join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function syncCharPressed() {
    $("c-grid").querySelectorAll(".card").forEach(function (el) {
      el.setAttribute("aria-pressed", el.dataset.id === cState.selected ? "true" : "false");
    });
  }

  function renderChars() {
    var list = cFiltered();
    $("c-count").textContent = "显示 " + list.length + " / " + D.characters.length;
    var grid = $("c-grid");
    grid.innerHTML = "";

    if (!list.length) { grid.appendChild(emptyBlock(resetCharFilters)); return; }

    var frag = document.createDocumentFragment();
    list.forEach(function (c) {
      var p = D.paths[c.path] || {};
      var e = D.elements[c.element] || {};
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card";
      btn.dataset.id = c.id;
      btn.setAttribute("aria-pressed", cState.selected === c.id ? "true" : "false");
      btn.style.setProperty("--el", e.color || "#fff");
      btn.innerHTML =
        '<img class="avatar" src="' + esc(c.icon) + '" alt="">' +
        '<span class="c-name">' + esc(c.name) + "</span>" +
        '<span class="c-meta">' +
          (e.icon ? '<img src="' + esc(e.icon) + '" alt="' + esc(e.name) + '" title="' + esc(e.name) + '">' : "") +
          (p.icon ? '<img src="' + esc(p.icon) + '" alt="' + esc(p.name) + '" title="' + esc(p.name) + '">' : "") +
          stars(c.rarity) +
        "</span>";
      btn.addEventListener("click", function () { cardClick("chars", c.id, btn); });
      frag.appendChild(btn);
    });
    grid.appendChild(frag);
  }

  function showChar(id) {
    var c = D.characters.find(function (x) { return x.id === id; });
    if (!c) return;
    cState.selected = id;
    syncCharPressed();

    var p = D.paths[c.path] || {};
    var e = D.elements[c.element] || {};
    $("c-empty").hidden = true;
    var body = $("c-body");
    body.hidden = false;
    cInsp.style.setProperty("--el", e.color || "#fff");

    var skills = (c.skills || []).map(function (s) {
      return skillItem(s.name, s.type, s.desc, s.icon);
    }).join("");
    var ranks = (c.ranks || []).map(function (r) {
      return skillItem(r.name, "星魂 " + r.rank, r.desc, r.icon);
    }).join("");
    var traces = (c.traces || []).map(function (t) {
      return skillItem(t.name, "", t.desc, t.icon);
    }).join("");
    var bonus = (c.bonus || []).map(function (b) {
      return '<span class="bonus">' + (b.icon ? '<img src="' + esc(b.icon) + '" alt="">' : "") +
        "<span>" + esc(b.name) + '</span><span class="b-val">+' + esc(b.value) + "</span></span>";
    }).join("");

    body.innerHTML =
      '<div class="d-head">' +
        '<img src="' + esc(c.icon) + '" alt="' + esc(c.name) + '">' +
        '<div class="d-title"><h2>' + esc(c.name) + "</h2>" +
          '<div class="d-tags">' +
            '<span class="d-tag">' + stars(c.rarity) + "</span>" +
            (e.name ? '<span class="d-tag">' + (e.icon ? '<img src="' + esc(e.icon) + '" alt="">' : "") + esc(e.name) + "</span>" : "") +
            (p.name ? '<span class="d-tag">' + (p.icon ? '<img src="' + esc(p.icon) + '" alt="">' : "") + esc(p.name) + "</span>" : "") +
          "</div>" +
        "</div>" +
      "</div>" +
      (skills ? '<h3 class="d-sec">技能</h3><ul class="skill-list">' + skills + "</ul>" : "") +
      (traces ? '<h3 class="d-sec">行迹 · 额外能力</h3><ul class="skill-list">' + traces + "</ul>" : "") +
      (bonus ? '<h3 class="d-sec">行迹 · 属性加成</h3><div class="bonus-grid">' + bonus + "</div>" : "") +
      (ranks ? '<h3 class="d-sec">星魂</h3><ul class="skill-list">' + ranks + "</ul>" : "");

    if (isMobile()) { openSheet(cInsp, cBackdrop); }
  }

  function clearCharView() {
    cState.selected = null;
    syncCharPressed();
    $("c-body").hidden = true;
    $("c-body").innerHTML = "";
    $("c-empty").hidden = false;
    closeSheet(cInsp, cBackdrop);
  }

  function resetCharFilters() {
    cState.q = ""; cState.path = ""; cState.element = ""; cState.rarity = "";
    $("c-q").value = "";
    $("c-path").value = "";
    $("c-element").value = "";
    pressOne(cSegBtns, cSegBtns[0]);
    renderChars();
  }

  $("c-q").addEventListener("input", function (ev) { cState.q = ev.target.value; renderChars(); });
  $("c-path").addEventListener("change", function (ev) { cState.path = ev.target.value; renderChars(); });
  $("c-element").addEventListener("change", function (ev) { cState.element = ev.target.value; renderChars(); });
  cSegBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      cState.rarity = b.dataset.r;
      pressOne(cSegBtns, b);
      renderChars();
    });
  });
  $("c-close").addEventListener("click", function () { closeBySheet("chars"); });
  cBackdrop.addEventListener("click", function () { closeBySheet("chars"); });

  // ================= 光锥 =================
  fillSelect($("l-path"), D.paths);
  var lState = { q: "", path: "", rarity: "", selected: null };
  var lInsp = $("l-inspector"), lBackdrop = $("l-backdrop");
  var lSegBtns = Array.prototype.slice.call(document.querySelectorAll('[data-seg="cones"] button'));

  function lFiltered() {
    var q = lState.q.trim().toLowerCase();
    return D.lightCones.filter(function (c) {
      if (lState.path && c.path !== lState.path) return false;
      if (lState.rarity && String(c.rarity) !== lState.rarity) return false;
      if (q && c.name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function syncConePressed() {
    $("l-grid").querySelectorAll(".card").forEach(function (el) {
      el.setAttribute("aria-pressed", el.dataset.id === lState.selected ? "true" : "false");
    });
  }

  function renderCones() {
    var list = lFiltered();
    $("l-count").textContent = "显示 " + list.length + " / " + D.lightCones.length;
    var grid = $("l-grid");
    grid.innerHTML = "";

    if (!list.length) { grid.appendChild(emptyBlock(resetConeFilters)); return; }

    var frag = document.createDocumentFragment();
    list.forEach(function (c) {
      var p = D.paths[c.path] || {};
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card";
      btn.dataset.id = c.id;
      btn.setAttribute("aria-pressed", lState.selected === c.id ? "true" : "false");
      btn.innerHTML =
        '<img class="square" src="' + esc(c.icon) + '" alt="">' +
        '<span class="c-name">' + esc(c.name) + "</span>" +
        '<span class="c-meta">' +
          (p.icon ? '<img src="' + esc(p.icon) + '" alt="' + esc(p.name) + '" title="' + esc(p.name) + '">' : "") +
          stars(c.rarity) +
        "</span>";
      btn.addEventListener("click", function () { cardClick("cones", c.id, btn); });
      frag.appendChild(btn);
    });
    grid.appendChild(frag);
  }

  function showCone(id) {
    var c = D.lightCones.find(function (x) { return x.id === id; });
    if (!c) return;
    lState.selected = id;
    syncConePressed();

    var p = D.paths[c.path] || {};
    $("l-empty").hidden = true;
    var body = $("l-body");
    body.hidden = false;
    body.innerHTML =
      '<div class="d-head">' +
        '<img src="' + esc(c.icon) + '" alt="' + esc(c.name) + '">' +
        '<div class="d-title"><h2>' + esc(c.name) + "</h2>" +
          '<div class="d-tags">' +
            '<span class="d-tag">' + stars(c.rarity) + "</span>" +
            (p.name ? '<span class="d-tag">' + (p.icon ? '<img src="' + esc(p.icon) + '" alt="">' : "") + esc(p.name) + "</span>" : "") +
          "</div>" +
        "</div>" +
      "</div>" +
      '<h3 class="d-sec">光锥技能 · 叠影 1 阶</h3>' +
      '<p class="lc-skill-name">「' + esc(c.skill) + "」</p>" +
      '<p class="s-desc">' + esc(c.desc) + "</p>";

    if (isMobile()) { openSheet(lInsp, lBackdrop); }
  }

  function clearConeView() {
    lState.selected = null;
    syncConePressed();
    $("l-body").hidden = true;
    $("l-body").innerHTML = "";
    $("l-empty").hidden = false;
    closeSheet(lInsp, lBackdrop);
  }

  function resetConeFilters() {
    lState.q = ""; lState.path = ""; lState.rarity = "";
    $("l-q").value = "";
    $("l-path").value = "";
    pressOne(lSegBtns, lSegBtns[0]);
    renderCones();
  }

  $("l-q").addEventListener("input", function (ev) { lState.q = ev.target.value; renderCones(); });
  $("l-path").addEventListener("change", function (ev) { lState.path = ev.target.value; renderCones(); });
  lSegBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      lState.rarity = b.dataset.r;
      pressOne(lSegBtns, b);
      renderCones();
    });
  });
  $("l-close").addEventListener("click", function () { closeBySheet("cones"); });
  lBackdrop.addEventListener("click", function () { closeBySheet("cones"); });

  // ================= 遗器 =================
  var rState = { q: "", selected: null };
  var rInsp = $("r-inspector"), rBackdrop = $("r-backdrop");

  function rFiltered() {
    var q = rState.q.trim().toLowerCase();
    if (!q) return D.relicSets;
    return D.relicSets.filter(function (s) {
      if (s.name.toLowerCase().indexOf(q) !== -1) return true;
      return (s.pieces || []).some(function (pc) {
        return pc.name.toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function syncRelicPressed() {
    $("r-grid").querySelectorAll(".card").forEach(function (el) {
      el.setAttribute("aria-pressed", el.dataset.id === rState.selected ? "true" : "false");
    });
  }

  function renderRelics() {
    var list = rFiltered();
    $("r-count").textContent = "显示 " + list.length + " / " + D.relicSets.length;
    var grid = $("r-grid");
    grid.innerHTML = "";

    if (!list.length) { grid.appendChild(emptyBlock(resetRelicFilters)); return; }

    var frag = document.createDocumentFragment();
    list.forEach(function (s) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card relic-card";
      btn.dataset.id = s.id;
      btn.setAttribute("aria-pressed", rState.selected === s.id ? "true" : "false");
      btn.innerHTML =
        '<img class="square" src="' + esc(s.icon) + '" alt="">' +
        '<span class="c-name">' + esc(s.name) + "</span>" +
        '<span class="c-meta relic-meta">' + (s.desc.length > 1 ? "2件套 · 4件套" : "2件套") + "</span>";
      btn.addEventListener("click", function () { cardClick("relics", s.id, btn); });
      frag.appendChild(btn);
    });
    grid.appendChild(frag);
  }

  function showRelic(id) {
    var s = D.relicSets.find(function (x) { return x.id === id; });
    if (!s) return;
    rState.selected = id;
    syncRelicPressed();

    $("r-empty").hidden = true;
    var body = $("r-body");
    body.hidden = false;

    var eff = s.desc.map(function (t, i) {
      return '<li class="skill relic-eff">' +
        '<span class="piece-num">' + (i === 0 ? 2 : 4) + "件套</span>" +
        '<div><p class="s-desc">' + esc(t) + "</p></div></li>";
    }).join("");
    var pieces = (s.pieces || []).map(function (pc) {
      return '<div class="piece">' +
        (pc.icon ? '<img src="' + esc(pc.icon) + '" alt="">' : "") +
        "<span>" + esc(pc.name) + "</span></div>";
    }).join("");

    body.innerHTML =
      '<div class="d-head">' +
        '<img src="' + esc(s.icon) + '" alt="' + esc(s.name) + '">' +
        '<div class="d-title"><h2>' + esc(s.name) + "</h2>" +
          '<div class="d-tags"><span class="d-tag">遗器套装 · ' + (s.pieces || []).length + " 件</span></div>" +
        "</div>" +
      "</div>" +
      '<h3 class="d-sec">套装效果</h3>' +
      '<ul class="skill-list">' + eff + "</ul>" +
      (pieces ? '<h3 class="d-sec">套装部件</h3><div class="pieces">' + pieces + "</div>" : "");

    if (isMobile()) { openSheet(rInsp, rBackdrop); }
  }

  function clearRelicView() {
    rState.selected = null;
    syncRelicPressed();
    $("r-body").hidden = true;
    $("r-body").innerHTML = "";
    $("r-empty").hidden = false;
    closeSheet(rInsp, rBackdrop);
  }

  function resetRelicFilters() {
    rState.q = "";
    $("r-q").value = "";
    renderRelics();
  }

  $("r-q").addEventListener("input", function (ev) { rState.q = ev.target.value; renderRelics(); });
  $("r-close").addEventListener("click", function () { closeBySheet("relics"); });
  rBackdrop.addEventListener("click", function () { closeBySheet("relics"); });

  // ===== 导航：标签 / 卡片 / 关闭弹层全部走哈希路由 =====
  var focusAfterRoute = null;

  function cardClick(view, id, btn) {
    focusAfterRoute = btn;
    ROUTER.navigate(view, id);
  }

  function closeBySheet(view) {
    var map = { chars: "c-grid", cones: "l-grid", relics: "r-grid" };
    var sel = { chars: cState.selected, cones: lState.selected, relics: rState.selected }[view];
    focusAfterRoute = sel ? $(map[view]).querySelector('[data-id="' + sel + '"]') : null;
    ROUTER.navigate(view, null);
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { ROUTER.navigate(t.dataset.view, null); });
  });

  function applyRoute() {
    var parsed = ROUTER.parse(location.hash);
    var view = parsed.view;
    var id = parsed.id;

    // 旧链接转成规范路由（不产生新的历史记录）
    if (parsed.legacy || !location.hash) {
      history.replaceState(null, "", ROUTER.build(view, id));
    }

    var dataset = view === "chars" ? D.characters : view === "cones" ? D.lightCones : D.relicSets;
    if (id && !dataset.some(function (x) { return x.id === id; })) {
      id = null;
      history.replaceState(null, "", ROUTER.build(view, null));
    }

    setView(view);

    if (view === "chars") {
      clearConeView(); clearRelicView();
      if (id) showChar(id); else clearCharView();
    } else if (view === "cones") {
      clearCharView(); clearRelicView();
      if (id) showCone(id); else clearConeView();
    } else {
      clearCharView(); clearConeView();
      if (id) showRelic(id); else clearRelicView();
    }

    var itemName = "";
    if (id) {
      var item = dataset.find(function (x) { return x.id === id; });
      if (item) itemName = item.name;
    }
    document.querySelectorAll(".side-quick").forEach(function (b) {
      var on = b.dataset.view === view && b.dataset.id === id;
      if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    document.title = (itemName ? itemName + " · " : "") + VIEW_TITLE[view] + " · 星穹铁道图鉴";

    if (focusAfterRoute && document.contains(focusAfterRoute) && !isMobile()) {
      try { focusAfterRoute.focus({ preventScroll: true }); } catch (e) {}
    }
    focusAfterRoute = null;
  }

  // 手机端下拉关闭底部弹层
  function enableSheetDrag(handle, insp, view) {
    var active = false, startY = 0, dy = 0;
    handle.addEventListener("pointerdown", function (ev) {
      if (!isMobile()) return;
      active = true; startY = ev.clientY; dy = 0;
      insp.classList.add("dragging");
      try { handle.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    handle.addEventListener("pointermove", function (ev) {
      if (!active) return;
      dy = Math.max(0, ev.clientY - startY);
      insp.style.transform = "translateY(" + dy + "px)";
    });
    function end() {
      if (!active) return;
      active = false;
      insp.classList.remove("dragging");
      insp.style.transform = "";
      if (dy > 80) closeBySheet(view);
    }
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }
  enableSheetDrag(cInsp.querySelector(".sheet-handle"), cInsp, "chars");
  enableSheetDrag(lInsp.querySelector(".sheet-handle"), lInsp, "cones");
  enableSheetDrag(rInsp.querySelector(".sheet-handle"), rInsp, "relics");

  // Esc 关闭手机弹层（桌面端无弹层；dialog 自己处理 Esc）
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    if (document.querySelector("dialog[open]")) return;
    if (cInsp.classList.contains("open")) closeBySheet("chars");
    else if (lInsp.classList.contains("open")) closeBySheet("cones");
    else if (rInsp.classList.contains("open")) closeBySheet("relics");
  });

  // ===== 更新记录 =====
  (function initChangelog() {
    var list = $("log-list");
    var modal = $("log-modal");
    if (!list || !modal) return;
    var log = window.SR_CHANGELOG || [];
    list.innerHTML = log.map(function (it) {
      return '<li class="log-item">' +
        '<div class="log-head"><span class="log-v">v' + esc(it.v) + "</span>" +
        '<span class="log-title">' + esc(it.title) + "</span>" +
        '<span class="log-date">' + esc(it.date) + "</span></div>" +
        "<ul>" + (it.items || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
        "</li>";
    }).join("");
    function openLog() { if (modal.showModal) modal.showModal(); else modal.setAttribute("open", ""); }
    var seen = [];
    document.querySelectorAll("#open-log, #open-log-foot, [data-open-log]").forEach(function (b) {
      if (seen.indexOf(b) !== -1) return;
      seen.push(b);
      b.addEventListener("click", openLog);
    });
    modal.querySelectorAll("[data-close]").forEach(function (b) {
      b.addEventListener("click", function () { modal.close(); });
    });
    modal.addEventListener("click", function (ev) { if (ev.target === modal) modal.close(); });
  })();

  // ===== 初始化 =====
  renderChars();
  renderCones();
  renderRelics();
  window.addEventListener("hashchange", applyRoute);
  applyRoute();

  // 给无障碍与调试用：当前版本
  document.documentElement.setAttribute("data-app-version", APP_VERSION);

  // ===== Service Worker（仅 https / localhost 注册；file:// 直接跳过） =====
  (function initServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var secure = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!secure) return;

    function showUpdateToast() {
      if (document.querySelector(".toast")) return;
      var t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      t.innerHTML = "<span>新版本已就绪</span><button type=\"button\">刷新</button>";
      t.querySelector("button").addEventListener("click", function () { location.reload(); });
      document.body.appendChild(t);
    }

    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js").then(function (reg) {
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", function () {
            if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdateToast();
          });
        });
      }).catch(function (err) { console.warn("[SW] 注册失败：", err); });
    });
  })();
})();

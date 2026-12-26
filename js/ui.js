/* ============================================================
   星穹铁道图鉴 · 交互增强（v3.6）
   - SR_TOAST：Sonner 风格轻提示（玻璃胶囊 + 自动消失）
   - ⌘K / Ctrl+K 命令面板：跨角色 / 光锥 / 遗器快速检索并跳转
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Sonner 风格 toast ---------- */
  var stack = null;
  function ensureStack() {
    if (stack && document.body.contains(stack)) return stack;
    stack = document.createElement("div");
    stack.className = "toast-stack";
    stack.setAttribute("aria-live", "polite");
    stack.setAttribute("aria-atomic", "false");
    document.body.appendChild(stack);
    return stack;
  }
  function toast(msg, opts) {
    opts = opts || {};
    var host = ensureStack();
    var el = document.createElement("div");
    el.className = "toast toast-item";
    el.setAttribute("role", "status");
    var dot = document.createElement("span");
    dot.className = "toast-dot";
    var text = document.createElement("span");
    text.textContent = msg;
    el.appendChild(dot);
    el.appendChild(text);
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("show"); });
    var dur = typeof opts.duration === "number" ? opts.duration : 2400;
    setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 280);
    }, dur);
    return el;
  }
  window.SR_TOAST = toast;

  /* ---------- ⌘K 命令面板 ---------- */
  var modal = document.getElementById("cmd-modal");
  var input = document.getElementById("cmd-input");
  var listEl = document.getElementById("cmd-list");
  var countEl = document.getElementById("cmd-count");
  var D = window.SR_DATA;
  if (!modal || !input || !listEl || !D) return;

  var ALL = [];
  function push(list, item) { if (item && item.name) ALL.push(item); }
  (D.characters || []).forEach(function (c) {
    var pathName = (D.paths && D.paths[c.path] && D.paths[c.path].name) || "";
    var elemName = (D.elements && D.elements[c.element] && D.elements[c.element].name) || "";
    var sub = [elemName, pathName].filter(Boolean).join(" · ");
    push(ALL, {
      view: "chars", id: c.id, kind: "角色", kindShort: "角色",
      name: c.name, sub: sub, icon: c.icon,
      hay: norm(c.name + " " + (c.aliases || []).join(" ") + " " + sub + " 角色")
    });
  });
  (D.lightCones || []).forEach(function (c) {
    var pathName = (D.paths && D.paths[c.path] && D.paths[c.path].name) || "";
    var sub = [pathName, c.skill].filter(Boolean).join(" · ");
    push(ALL, {
      view: "cones", id: c.id, kind: "光锥", kindShort: "光锥",
      name: c.name, sub: sub, icon: c.icon,
      hay: norm(c.name + " " + sub + " 光锥")
    });
  });
  (D.relicSets || []).forEach(function (s) {
    var sub = (s.pieces && s.pieces.length ? s.pieces.length + " 件套" : "") + (s.desc && s.desc[0] ? " · " + s.desc[0] : "");
    push(ALL, {
      view: "relics", id: s.id, kind: "遗器", kindShort: "遗器",
      name: s.name, sub: sub, icon: s.icon,
      hay: norm(s.name + " " + sub + " 遗器 套装")
    });
  });
  (D.teams || []).forEach(function (t) {
    var names = (t.members || []).map(function (m) {
      var c = (D.characters || []).find(function (x) { return x.id === m.id; });
      return c ? c.name : "";
    }).filter(Boolean);
    var first = (t.members || []).reduce(function (found, m) {
      if (found) return found;
      return (D.characters || []).find(function (x) { return x.id === m.id; }) || null;
    }, null);
    var sub = [t.tier, t.archetype, names.join(" / ")].filter(Boolean).join(" · ");
    push(ALL, {
      view: "teams", id: t.id, kind: "配队", kindShort: "配队",
      name: t.name, sub: sub, icon: first ? first.icon : "",
      hay: norm(t.name + " " + sub + " " + (t.tags || []).join(" ") + " " + names.join(" ") + " 配队 阵容")
    });
  });

  function norm(s) {
    s = String(s == null ? "" : s);
    if (s.normalize) s = s.normalize("NFKC");
    return s.toLowerCase();
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  var rows = [];
  var sel = 0;

  function filter(q) {
    q = norm(q).trim();
    if (!q) return ALL.slice(0, 36);
    var terms = q.split(/\s+/).filter(Boolean);
    var hit = [];
    for (var i = 0; i < ALL.length; i++) {
      var it = ALL[i];
      var ok = true;
      for (var j = 0; j < terms.length; j++) if (it.hay.indexOf(terms[j]) === -1) { ok = false; break; }
      if (!ok) continue;
      var name = norm(it.name);
      var score = name === terms[0] ? 0 : (name.indexOf(terms[0]) === 0 ? 1 : (name.indexOf(terms[0]) !== -1 ? 2 : 3));
      hit.push({ it: it, score: score, i: i });
    }
    hit.sort(function (a, b) { return a.score - b.score || a.i - b.i; });
    return hit.slice(0, 48).map(function (x) { return x.it; });
  }

  function render() {
    var list = filter(input.value);
    rows = list;
    if (sel >= rows.length) sel = Math.max(0, rows.length - 1);
    if (!rows.length) {
      listEl.innerHTML = '<div class="cmd-empty">没有找到匹配的角色、光锥、遗器或配队</div>';
      if (countEl) countEl.textContent = "0 条结果";
      return;
    }
    var html = "";
    var lastKind = "";
    for (var i = 0; i < rows.length; i++) {
      var it = rows[i];
      if (it.kind !== lastKind) {
        lastKind = it.kind;
        html += '<div class="cmd-group">' + esc(it.kind) + "</div>";
      }
      html += '<button class="cmd-item" type="button" role="option" data-idx="' + i + '" aria-selected="' + (i === sel ? "true" : "false") + '">' +
        (it.icon ? '<img src="' + esc(it.icon) + '" alt="" loading="lazy">' : "") +
        '<span class="cmd-name">' + esc(it.name) + "</span>" +
        '<span class="cmd-sub">' + esc(it.sub || "") + "</span>" +
        '<span class="cmd-kind">' + esc(it.kindShort) + "</span>" +
        "</button>";
    }
    listEl.innerHTML = html;
    if (countEl) countEl.textContent = rows.length + " 条结果";
    var active = listEl.querySelector('[data-idx="' + sel + '"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function choose(idx) {
    var it = rows[idx];
    if (!it || !window.SR_ROUTER) return;
    modal.close();
    window.SR_ROUTER.navigate(it.view, it.id);
  }

  function syncSelected() {
    var opts = listEl.querySelectorAll(".cmd-item");
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute("aria-selected", i === sel ? "true" : "false");
    }
    var active = listEl.querySelector('[data-idx="' + sel + '"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function openCmd() {
    if (modal.open) return;
    input.value = "";
    sel = 0;
    render();
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
    requestAnimationFrame(function () { input.focus(); input.select && input.select(); });
  }

  input.addEventListener("input", function () { sel = 0; render(); });
  listEl.addEventListener("mousemove", function (ev) {
    var b = ev.target.closest ? ev.target.closest(".cmd-item") : null;
    if (!b) return;
    var idx = parseInt(b.dataset.idx, 10);
    if (!isNaN(idx) && idx !== sel) { sel = idx; syncSelected(); }
  });
  listEl.addEventListener("click", function (ev) {
    var b = ev.target.closest ? ev.target.closest(".cmd-item") : null;
    if (!b) return;
    choose(parseInt(b.dataset.idx, 10));
  });
  modal.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      if (rows.length) { sel = (sel + 1) % rows.length; syncSelected(); }
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      if (rows.length) { sel = (sel - 1 + rows.length) % rows.length; syncSelected(); }
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      choose(sel);
    } else if (ev.key === "Escape") {
      ev.preventDefault();
      modal.close();
    }
  });
  modal.addEventListener("click", function (ev) { if (ev.target === modal) modal.close(); });

  var trigger = document.getElementById("open-cmd");
  if (trigger) trigger.addEventListener("click", openCmd);
  document.addEventListener("keydown", function (ev) {
    var key = String(ev.key || "").toLowerCase();
    if ((ev.metaKey || ev.ctrlKey) && key === "k") {
      ev.preventDefault();
      if (modal.open) modal.close(); else openCmd();
    }
  });
})();
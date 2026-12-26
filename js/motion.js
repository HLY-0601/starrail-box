/* ============================================================
   液态玻璃动效层（参考 ios_liquid_glass_ui_motion.html）
   - 4 阶 Runge-Kutta 弹簧：按压回弹、悬停视差
   - 页签下划线 / 筛选分段：带弹簧的滑动胶囊
   - 搜索框：弹性收放的清空按钮
   不依赖任何库；尊重 prefers-reduced-motion（只保留静态位置）。
   ============================================================ */
(function () {
  "use strict";

  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  // 弹簧参数：来自参考稿的数值规范
  var PRESS = { omega: 16, zeta: 0.6 };
  var HOVER_X = { omega: 17, zeta: 0.42 };
  var HOVER_Y = { omega: 12, zeta: 0.34 };
  var PILL = { omega: 15, zeta: 0.66 };
  var LIFT = { omega: 15, zeta: 0.7 };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // ---------- 弹簧（RK4 阻尼谐振子） ----------
  function Spring(value, cfg) {
    this.x = value;
    this.v = 0;
    this.target = value;
    this.omega = cfg.omega;
    this.zeta = cfg.zeta;
  }
  Spring.prototype.set = function (v) { this.target = v; };
  Spring.prototype.snap = function (v) { this.x = v; this.v = 0; this.target = v; };
  Spring.prototype.step = function (dt) {
    var w = this.omega, z = this.zeta, t = this.target;
    if (Math.abs(this.x - t) < 0.0005 && Math.abs(this.v) < 0.001) {
      this.x = t; this.v = 0; return false;
    }
    var accel = function (x, v) { return -2 * z * w * v - w * w * (x - t); };
    var x = this.x, v = this.v;
    var k1x = v, k1v = accel(x, v);
    var k2x = v + 0.5 * dt * k1v, k2v = accel(x + 0.5 * dt * k1x, k2x);
    var k3x = v + 0.5 * dt * k2v, k3v = accel(x + 0.5 * dt * k2x, k3x);
    var k4x = v + dt * k3v, k4v = accel(x + dt * k3x, k4x);
    this.x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    this.v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    if (Math.abs(this.x - t) < 0.0005 && Math.abs(this.v) < 0.001) {
      this.x = t; this.v = 0; return false;
    }
    return true;
  };

  // ---------- 全局逐帧循环：有弹簧没停下才跑 rAF ----------
  var tickers = new Set();
  var rafId = 0;
  var lastNow = 0;

  function wake(ticker) {
    tickers.add(ticker);
    if (!rafId) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    var dt = clamp((now - lastNow) / 1000, 0.001, 0.02);
    lastNow = now;
    tickers.forEach(function (t) {
      var alive = t.tick(dt);
      if (!alive) tickers.delete(t);
    });
    if (tickers.size) rafId = requestAnimationFrame(frame);
    else rafId = 0;
  }

  document.documentElement.classList.add("has-motion");

  // ============================================================
  // 1. 通用按钮 / 卡片：悬停视差 + 按压回弹
  // ============================================================
  var MOTION_SELECTOR = ".card, .icon-btn, .ver-pill, .nav-tab, .side-link, .side-quick, .dock-item, .banner-close, .chip, .swatch, .close-sheet, .empty-grid button, .toast button";

  function closestMotion(target) {
    if (!target || !target.closest) return null;
    return target.closest(MOTION_SELECTOR);
  }

  var states = new WeakMap();

  function ElementMotion(el) {
    this.el = el;
    this.isCard = el.classList.contains("card");
    this.isSwatch = el.classList.contains("swatch");
    this.maxShift = this.isCard ? 2.2 : this.isSwatch ? 3 : 4;
    this.hx = new Spring(0, HOVER_X);
    this.hy = new Spring(0, HOVER_Y);
    this.press = new Spring(0, PRESS);
    this.lift = new Spring(0, LIFT);
    this.hovered = false;
  }

  ElementMotion.prototype.apply = function () {
    var p = clamp(this.press.x, 0, 1.15);
    var mx = this.hx.x.toFixed(2), my = this.hy.x.toFixed(2);
    if (this.isCard) {
      var lift = Math.max(0, this.lift.x) * 2;
      this.el.style.transform =
        "translate3d(" + mx + "px," + (this.hy.x - lift + 0.8 * p).toFixed(2) + "px,0) " +
        "scale(" + (1 - 0.045 * p).toFixed(4) + ")";
    } else if (this.isSwatch) {
      var grow = 1 + 0.06 * clamp(this.lift.x, 0, 1);
      this.el.style.transform =
        "translate3d(" + mx + "px," + my + "px,0) scale(" + (grow - 0.12 * p).toFixed(4) + ")";
    } else {
      this.el.style.transform =
        "translate3d(" + mx + "px," + my + "px,0) scale(" + (1 - 0.065 * p).toFixed(4) + ")";
    }
  };

  ElementMotion.prototype.tick = function (dt) {
    var a = this.hx.step(dt), b = this.hy.step(dt), c = this.press.step(dt), d = this.lift.step(dt);
    if (a || b || c || d) { this.apply(); return true; }
    var atRest = this.hx.x === 0 && this.hy.x === 0 && this.press.x === 0 && this.lift.x === 0;
    if (atRest) this.el.style.transform = "";
    else this.apply();
    return false;
  };

  function stateOf(el) {
    var st = states.get(el);
    if (!st) { st = new ElementMotion(el); states.set(el, st); }
    return st;
  }

  if (!REDUCED) {
    var pressedState = null;

    document.addEventListener("pointerover", function (ev) {
      if (ev.pointerType === "touch") return;
      var el = closestMotion(ev.target);
      if (!el) return;
      if (ev.relatedTarget && el.contains(ev.relatedTarget)) return;
      var st = stateOf(el);
      if (st.hovered) return;
      st.hovered = true;
      st.lift.set(1);
      wake(st);
    });

    document.addEventListener("pointerout", function (ev) {
      if (ev.pointerType === "touch") return;
      var el = closestMotion(ev.target);
      if (!el) return;
      if (ev.relatedTarget && el.contains(ev.relatedTarget)) return;
      var st = stateOf(el);
      st.hovered = false;
      st.lift.set(0);
      st.hx.set(0);
      st.hy.set(0);
      st.press.set(0);
      if (pressedState === st) pressedState = null;
      wake(st);
    });

    document.addEventListener("pointermove", function (ev) {
      if (ev.pointerType === "touch") return;
      var el = closestMotion(ev.target);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var st = stateOf(el);
      var nx = clamp((ev.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      var ny = clamp((ev.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
      st.hx.set(nx * st.maxShift);
      st.hy.set(ny * st.maxShift);
      if (!st.hovered) { st.hovered = true; st.lift.set(1); }
      wake(st);
    });

    document.addEventListener("pointerdown", function (ev) {
      if (ev.button !== undefined && ev.button !== 0) return;
      var el = closestMotion(ev.target);
      if (!el || el.disabled) return;
      var st = stateOf(el);
      if (pressedState && pressedState !== st) { pressedState.press.set(0); wake(pressedState); }
      pressedState = st;
      st.press.set(1);
      wake(st);
    });

    function releasePress() {
      if (!pressedState) return;
      pressedState.press.set(0);
      wake(pressedState);
      pressedState = null;
    }
    window.addEventListener("pointerup", releasePress);
    window.addEventListener("pointercancel", releasePress);
  }

  // ============================================================
  // 2. 页签下划线：在「角色 / 光锥 / 遗器」之间弹簧滑动
  // ============================================================
  function TabInk(tabsEl) {
    this.el = tabsEl;
    this.ink = tabsEl.querySelector(".tab-ink");
    this.x = new Spring(0, PILL);
    this.w = new Spring(0, PILL);
    this.ready = false;
    this.lastW = 0;
  }
  TabInk.prototype.apply = function () {
    if (!this.ink) return;
    this.ink.style.width = Math.max(0, this.w.x).toFixed(2) + "px";
    this.ink.style.transform = "translate3d(" + this.x.x.toFixed(2) + "px,0,0)";
    if (this.w.x > 0.5) this.ink.style.opacity = "1";
  };
  TabInk.prototype.sync = function (instant) {
    if (!this.ink) return;
    var active = this.el.querySelector('.tab[aria-selected="true"]');
    if (!active) return;
    var tx = active.offsetLeft, tw = active.offsetWidth;
    if (instant || REDUCED || !this.ready || tw === 0) {
      this.x.snap(tx); this.w.snap(tw);
      this.ready = tw > 0;
      this.lastW = tw;
      this.apply();
      return;
    }
    this.lastW = tw;
    this.x.set(tx); this.w.set(tw);
    wake(this);
  };
  TabInk.prototype.tick = function (dt) {
    var a = this.x.step(dt), b = this.w.step(dt);
    this.apply();
    return a || b;
  };

  // ============================================================
  // 3. 筛选分段：选中项背后的胶囊滑块
  // ============================================================
  function SegPill(segEl) {
    this.el = segEl;
    this.pill = document.createElement("span");
    this.pill.className = "seg-pill";
    this.pill.setAttribute("aria-hidden", "true");
    segEl.insertBefore(this.pill, segEl.firstChild);
    this.x = new Spring(0, PILL);
    this.y = new Spring(0, PILL);
    this.w = new Spring(0, PILL);
    this.h = new Spring(0, PILL);
    this.press = new Spring(0, PRESS);
    this.ready = false;
    this.lastW = 0;

    var self = this;
    segEl.addEventListener("pointerdown", function (ev) {
      if (!ev.target.closest("button")) return;
      if (REDUCED) return;
      self.press.set(1);
      wake(self);
    });
    window.addEventListener("pointerup", function () {
      if (REDUCED) return;
      self.press.set(0);
      wake(self);
    });
    segEl.addEventListener("pointerleave", function () {
      if (REDUCED) return;
      self.press.set(0);
      wake(self);
    });
  }
  SegPill.prototype.apply = function () {
    var s = 1 - 0.045 * clamp(this.press.x, 0, 1.15);
    this.pill.style.width = Math.max(0, this.w.x).toFixed(2) + "px";
    this.pill.style.height = Math.max(0, this.h.x).toFixed(2) + "px";
    this.pill.style.transform =
      "translate3d(" + this.x.x.toFixed(2) + "px," + this.y.x.toFixed(2) + "px,0) scale(" + s.toFixed(4) + ")";
    if (this.w.x > 0.5) this.pill.style.opacity = "1";
  };
  SegPill.prototype.sync = function (instant) {
    var active = this.el.querySelector('button[aria-pressed="true"]');
    if (!active) { this.pill.style.opacity = "0"; return; }
    var x = active.offsetLeft, y = active.offsetTop, w = active.offsetWidth, h = active.offsetHeight;
    if (instant || REDUCED || !this.ready || this.lastW === 0 || w === 0) {
      this.x.snap(x); this.y.snap(y); this.w.snap(w); this.h.snap(h);
      this.apply();
      this.ready = w > 0;
      this.lastW = w;
      return;
    }
    this.lastW = w;
    this.x.set(x); this.y.set(y); this.w.set(w); this.h.set(h);
    this.press.set(0);
    wake(this);
  };
  SegPill.prototype.tick = function (dt) {
    var a = this.x.step(dt), b = this.y.step(dt), c = this.w.step(dt), d = this.h.step(dt), e = this.press.step(dt);
    this.apply();
    return a || b || c || d || e;
  };

  // ============================================================
  // 4. 搜索框清空按钮：有字时弹性放大，清空后弹性缩回
  // ============================================================
  function SearchClear(input, btn) {
    this.input = input;
    this.btn = btn;
    this.s = new Spring(0, PRESS);
    this.has = false;

    var self = this;
    input.addEventListener("input", function () { self.sync(false); });
    btn.addEventListener("click", function () {
      if (input.value === "") return;
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      self.sync(false);
    });
    this.sync(true);
  }
  SearchClear.prototype.apply = function () {
    var v = this.s.x;
    this.btn.style.transform = "scale(" + Math.max(0, v).toFixed(4) + ")";
    this.btn.style.opacity = clamp(v * 1.25, 0, 1).toFixed(3);
  };
  SearchClear.prototype.sync = function (instant) {
    var has = this.input.value.trim().length > 0;
    this.has = has;
    this.btn.classList.toggle("show", has);
    this.btn.tabIndex = has ? 0 : -1;
    this.btn.setAttribute("aria-hidden", has ? "false" : "true");
    if (instant || REDUCED) {
      this.s.snap(has ? 1 : 0);
      this.apply();
      return;
    }
    this.s.set(has ? 1 : 0);
    wake(this);
  };
  SearchClear.prototype.tick = function (dt) {
    var alive = this.s.step(dt);
    this.apply();
    return alive;
  };

  // ============================================================
  // 初始化
  // ============================================================
  var tabsEl = document.querySelector(".tabs");
  var tabInk = tabsEl ? new TabInk(tabsEl) : null;
  if (tabInk) tabInk.sync(true);

  var segs = Array.prototype.map.call(document.querySelectorAll(".seg"), function (el) {
    var ctl = new SegPill(el);
    ctl.sync(true);
    return ctl;
  });

  var clears = Array.prototype.map.call(document.querySelectorAll(".search"), function (box) {
    var input = box.querySelector("input");
    var btn = box.querySelector(".search-clear");
    if (!input || !btn) return null;
    return new SearchClear(input, btn);
  }).filter(Boolean);

  function resyncAll() {
    if (tabInk) tabInk.sync(true);
    segs.forEach(function (c) { c.sync(true); });
  }

  // 选中态变化（点页签、点筛选分段）时同步滑块
  if (window.MutationObserver) {
    if (tabsEl) {
      var tabObs = new MutationObserver(function () { if (tabInk) tabInk.sync(false); });
      tabsEl.querySelectorAll(".tab").forEach(function (t) {
        tabObs.observe(t, { attributes: true, attributeFilter: ["aria-selected"] });
      });
    }
    segs.forEach(function (ctl) {
      var obs = new MutationObserver(function () { ctl.sync(false); });
      ctl.el.querySelectorAll("button").forEach(function (b) {
        obs.observe(b, { attributes: true, attributeFilter: ["aria-pressed"] });
      });
    });
  }

  // 隐藏页签里的分段从 0 宽变可见时重新量位置
  if (window.ResizeObserver) {
    segs.forEach(function (ctl) {
      var ro = new ResizeObserver(function () {
        var active = ctl.el.querySelector('button[aria-pressed="true"]');
        var w = active ? active.offsetWidth : 0;
        if (!w) return;
        if (ctl.lastW === 0) ctl.sync(true);
        else if (Math.abs(w - ctl.lastW) > 0.5) ctl.sync(false);
      });
      ro.observe(ctl.el);
    });
  }

  window.addEventListener("resize", resyncAll);
  window.addEventListener("load", resyncAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resyncAll);

  window.SR_MOTION = { resync: resyncAll, reduced: REDUCED };
})();
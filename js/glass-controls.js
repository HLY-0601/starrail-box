/* ============================================================
   星穹铁道图鉴 · iOS Liquid Glass 控件（v3.7）
   直接把 ios_liquid_glass_ui_motion.html 里的三类核心控件落地：
   1) 液态玻璃开关：按压时胶囊滑块横向拉长（30 → 36px），轨道颜色随进度过渡
   2) 液态玻璃透镜滑杆：按下/拖动时滑块膨胀成 64×46 透镜，带折射填充与高光
   3) 分段控件（.seg）：复用 motion.js 的 4 阶 Runge-Kutta 弹簧滑块
   弹簧参数与积分器沿用参考稿：PRESS = ω16 / ζ0.6。
   ============================================================ */
(function () {
  "use strict";

  var REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var PRESS = { omega: 16, zeta: 0.6 };
  var HOVER_X = { omega: 17, zeta: 0.42 };
  var HOVER_Y = { omega: 12, zeta: 0.34 };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function Spring(value, cfg) {
    this.x = value; this.v = 0; this.target = value;
    this.omega = cfg.omega; this.zeta = cfg.zeta;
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

  var tickers = new Set();
  var rafId = 0, lastNow = 0;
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

  function parseRGB(str) {
    str = String(str || "").trim();
    if (str.charAt(0) === "#") {
      var h = str.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h.slice(0, 6), 16);
      if (!isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var m = str.match(/rgba?\(([^)]+)\)/);
    if (m) {
      var p = m[1].split(/[\s,\/]+/).map(parseFloat);
      if (p.length >= 3) return [p[0], p[1], p[2]];
    }
    return [26, 115, 232];
  }

  // ============================================================
  // 1. 液态玻璃开关（左侧图鉴导航 / 右侧数据速览）
  // ============================================================
  function GlassSwitch(el, side) {
    this.el = el;
    this.side = side;
    this.thumb = el.querySelector(".lg-switch-thumb");
    this.pos = new Spring(el.getAttribute("aria-checked") === "true" ? 1 : 0, PRESS);
    this.press = new Spring(0, PRESS);
    this.hx = new Spring(0, HOVER_X);
    this.hy = new Spring(0, HOVER_Y);
    var self = this;

    el.addEventListener("pointerdown", function () {
      if (REDUCED) return;
      self.press.set(1); wake(self);
    });
    window.addEventListener("pointerup", function () {
      if (REDUCED) return;
      self.press.set(0); wake(self);
    });
    el.addEventListener("pointercancel", function () { self.press.set(0); wake(self); });
    el.addEventListener("pointermove", function (ev) {
      if (REDUCED) return;
      var r = el.getBoundingClientRect();
      var nx = clamp((ev.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      var ny = clamp((ev.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
      self.hx.set(nx * 2.6); self.hy.set(ny * 2.6); wake(self);
    });
    el.addEventListener("pointerleave", function () {
      self.hx.set(0); self.hy.set(0); wake(self);
    });
    el.addEventListener("click", function () {
      var want = el.getAttribute("aria-checked") !== "true";
      var target = want
        ? document.getElementById(side === "left" ? "side-reopen-left" : "side-reopen-right")
        : document.querySelector('.side-panel-close[data-close-side="' + side + '"]');
      if (target) target.click();
      self.sync();
    });
    this.apply();
  }
  GlassSwitch.prototype.sync = function () {
    var on = document.documentElement.classList.contains(this.side === "left" ? "side-panels-on" : "side-dash-on");
    this.el.setAttribute("aria-checked", String(on));
    if (REDUCED) { this.pos.snap(on ? 1 : 0); this.apply(); }
    else { this.pos.set(on ? 1 : 0); wake(this); }
  };
  GlassSwitch.prototype.apply = function () {
    var s = clamp(this.pos.x, -0.04, 1.08);
    var p = clamp(this.press.x, 0, 1.15);
    var tw = lerp(30, 36, clamp(p, 0, 1));
    var maxTravel = 58 - 6 - tw;
    this.thumb.style.width = tw.toFixed(2) + "px";
    this.thumb.style.transform =
      "translate3d(" + (s * maxTravel).toFixed(2) + "px,0,0) scaleY(" + lerp(1, 0.94, clamp(p, 0, 1)).toFixed(3) + ")";
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var off = dark ? [58, 64, 84] : [226, 226, 231];
    var on = parseRGB(getComputedStyle(document.documentElement).getPropertyValue("--accent"));
    var t = clamp(s, 0, 1);
    this.el.style.backgroundColor =
      "rgb(" + Math.round(lerp(off[0], on[0], t)) + "," + Math.round(lerp(off[1], on[1], t)) + "," + Math.round(lerp(off[2], on[2], t)) + ")";
    this.el.style.transform = "translate3d(" + this.hx.x.toFixed(2) + "px," + this.hy.x.toFixed(2) + "px,0)";
  };
  GlassSwitch.prototype.tick = function (dt) {
    var a = this.pos.step(dt), b = this.press.step(dt), c = this.hx.step(dt), d = this.hy.step(dt);
    this.apply();
    return a || b || c || d;
  };

  // ============================================================
  // 2. 液态玻璃透镜滑杆（Air Bloom 氛围浓度）
  // ============================================================
  function LensSlider(el) {
    this.el = el;
    this.track = el.querySelector(".lg-track");
    this.fill = el.querySelector(".lg-fill");
    this.thumb = el.querySelector(".lg-thumb");
    this.refract = el.querySelector(".lg-refract");
    this.out = document.getElementById("bloom-slider-val");
    this.val = 0.58;
    try {
      if (window.SR_THEME) this.val = window.SR_THEME.get().level / 100;
    } catch (e) {}
    this.valSpring = new Spring(this.val, PRESS);
    this.lens = new Spring(0, PRESS);
    this.dragging = false;
    var self = this;

    el.addEventListener("pointerdown", function (ev) {
      self.dragging = true;
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      if (!REDUCED) { self.lens.set(1); wake(self); }
      self.fromEvent(ev);
    });
    el.addEventListener("pointermove", function (ev) {
      if (!self.dragging) return;
      self.fromEvent(ev);
    });
    function release() {
      if (!self.dragging) return;
      self.dragging = false;
      if (!REDUCED) { self.lens.set(0); wake(self); }
    }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("keydown", function (ev) {
      var k = ev.key;
      var step = k === "PageUp" ? 0.1 : k === "PageDown" ? -0.1 : 0.05;
      var next = null;
      if (k === "ArrowRight" || k === "ArrowUp" || k === "PageUp") next = self.val + step;
      else if (k === "ArrowLeft" || k === "ArrowDown" || k === "PageDown") next = self.val - step;
      else if (k === "Home") next = 0;
      else if (k === "End") next = 1;
      if (next === null) return;
      ev.preventDefault();
      self.setVal(clamp(next, 0, 1));
    });
    this.sync(true);
    this.apply();
  }
  LensSlider.prototype.fromEvent = function (ev) {
    var r = this.track.getBoundingClientRect();
    if (!r.width) return;
    this.setVal((ev.clientX - r.left) / r.width);
  };
  LensSlider.prototype.setVal = function (v) {
    v = clamp(v, 0, 1);
    this.val = v;
    if (REDUCED) {
      this.valSpring.snap(v);
      this.apply();
    } else {
      this.valSpring.set(v);
      wake(this);
    }
    var pct = Math.round(v * 100);
    this.el.setAttribute("aria-valuenow", String(pct));
    if (this.out) this.out.textContent = pct + "%";
    if (window.SR_THEME) window.SR_THEME.setLevel(pct);
  };
  LensSlider.prototype.sync = function (instant) {
    var v = 0.58;
    try { if (window.SR_THEME) v = window.SR_THEME.get().level / 100; } catch (e) {}
    this.val = clamp(v, 0, 1);
    var pct = Math.round(this.val * 100);
    this.el.setAttribute("aria-valuenow", String(pct));
    if (this.out) this.out.textContent = pct + "%";
    if (instant || REDUCED) {
      this.valSpring.snap(this.val);
      this.apply();
    } else {
      this.valSpring.set(this.val);
      wake(this);
    }
  };
  LensSlider.prototype.apply = function () {
    var W = this.el.clientWidth || 190;
    var pad = 30;
    var trackW = Math.max(1, W - pad * 2);
    var sv = clamp(this.valSpring.x, 0, 1);
    var lens = clamp(this.lens.x, 0, 1.15);
    var tw = lerp(30, 64, lens);
    var th = lerp(30, 46, lens);
    var cx = pad + sv * trackW;
    this.fill.style.width = (sv * trackW).toFixed(2) + "px";
    this.thumb.style.width = tw.toFixed(2) + "px";
    this.thumb.style.height = th.toFixed(2) + "px";
    this.thumb.style.borderRadius = (th / 2).toFixed(2) + "px";
    this.thumb.style.transform = "translate3d(" + (cx - tw / 2).toFixed(2) + "px,-50%,0)";
    var a1 = lerp(0.98, 0.72, clamp(lens, 0, 1));
    var a2 = lerp(0.88, 0.34, clamp(lens, 0, 1));
    var a3 = lerp(0.78, 0.28, clamp(lens, 0, 1));
    this.thumb.style.background =
      "radial-gradient(circle at 35% 24%, rgba(255,255,255," + a1.toFixed(3) + ") 0%, rgba(244,248,255," + a2.toFixed(3) + ") 62%, rgba(232,241,255," + a3.toFixed(3) + ") 100%)";
    this.thumb.style.boxShadow =
      "0 " + lerp(6, 14, clamp(lens, 0, 1)).toFixed(1) + "px " + lerp(18, 30, clamp(lens, 0, 1)).toFixed(1) + "px rgba(0,0,0," + lerp(0.14, 0.16, clamp(lens, 0, 1)).toFixed(3) + "), " +
      "0 1.5px 4px rgba(0,0,0,0.08), inset 0 1.5px 2px rgba(255,255,255,0.98), " +
      "inset 0 -1.5px 3px rgba(50,145,255," + lerp(0.03, 0.16, clamp(lens, 0, 1)).toFixed(3) + "), " +
      "inset 0 0 0 0.75px rgba(0,0,0," + lerp(0.06, 0.05, clamp(lens, 0, 1)).toFixed(3) + ")";
    this.refract.style.opacity = clamp(lens * 1.15, 0, 1).toFixed(3);
  };
  LensSlider.prototype.tick = function (dt) {
    var a = this.valSpring.step(dt), b = this.lens.step(dt);
    this.apply();
    return a || b;
  };

  // ============================================================
  // 初始化
  // ============================================================
  var switches = [];
  [["lg-sw-left", "left"], ["lg-sw-right", "right"]].forEach(function (pair) {
    var el = document.getElementById(pair[0]);
    if (el) switches.push(new GlassSwitch(el, pair[1]));
  });
  var sliderEl = document.getElementById("bloom-slider");
  var slider = sliderEl ? new LensSlider(sliderEl) : null;

  document.addEventListener("sr-sidechange", function () {
    switches.forEach(function (s) { s.sync(); });
  });
  document.addEventListener("sr-theme-change", function () {
    if (slider) slider.sync(false);
  });
  document.addEventListener("sr-theme-level", function () {
    // 外部改了浓度（例如恢复默认）时同步滑杆
    if (slider && !slider.dragging) {
      var want = window.SR_THEME ? window.SR_THEME.get().level / 100 : 0.58;
      if (Math.abs(want - slider.val) > 0.005) slider.sync(false);
    }
  });

  if (window.ResizeObserver && sliderEl) {
    var ro = new ResizeObserver(function () {
      if (slider && sliderEl.clientWidth > 0) slider.apply();
    });
    ro.observe(sliderEl);
  }
})();
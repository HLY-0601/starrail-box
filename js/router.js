/* ============================================================
   哈希路由（参考光遇站：静态托管无服务端路由，所以用 #/ 路径）
   路由表：
     #/characters            #/characters/<角色ID>
     #/lightcones            #/lightcones/<光锥ID>
     #/relics                #/relics/<套装ID>
     #/teams                 #/teams/<配队ID>
   旧链接兼容：#chars / #cones / #relics / #<角色ID>
   ============================================================ */
(function () {
  "use strict";

  var ROUTE_TO_VIEW = { characters: "chars", lightcones: "cones", relics: "relics", teams: "teams" };
  var VIEW_TO_ROUTE = { chars: "characters", cones: "lightcones", relics: "relics", teams: "teams" };
  var DEFAULT_VIEW = "chars";

  function build(view, id) {
    var route = VIEW_TO_ROUTE[view] || "characters";
    return "#/" + route + (id ? "/" + encodeURIComponent(id) : "");
  }

  function parse(hash) {
    var raw = String(hash || "").replace(/^#\/?/, "");
    if (!raw) return { view: DEFAULT_VIEW, id: null, legacy: false };

    var parts = raw.split("/");
    var head = decodeURIComponent(parts[0] || "");
    var id = parts[1] ? decodeURIComponent(parts[1]) : null;

    if (ROUTE_TO_VIEW[head]) {
      return { view: ROUTE_TO_VIEW[head], id: id, legacy: false };
    }
    // 旧版：#cones / #relics / #chars
    if (head === "chars" || head === "cones" || head === "relics" || head === "teams") {
      return { view: head, id: id, legacy: true };
    }
    // 旧版：#1003 直接定位角色
    if (/^\d+$/.test(head)) {
      return { view: "chars", id: head, legacy: true };
    }
    return { view: DEFAULT_VIEW, id: null, legacy: true };
  }

  function navigate(view, id, replace) {
    var hash = build(view, id);
    if (location.hash === hash) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    if (replace) history.replaceState(null, "", hash);
    else location.hash = hash;
  }

  window.SR_ROUTER = {
    parse: parse,
    build: build,
    navigate: navigate,
    routeOfView: function (view) { return VIEW_TO_ROUTE[view] || "characters"; }
  };
})();
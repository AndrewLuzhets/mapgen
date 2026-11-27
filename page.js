/* MapGen product page: interactive modules.
   Every picture is a real MapGen render or capture; config arrays below say which file.
   No libraries. Works without JS: the first image of each module is in the HTML or set here. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* Arrow keys, Home and End move between tabs in a tablist (roving tabindex). */
  function tablistKeys(list, vertical) {
    list.addEventListener("keydown", function (ev) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!vertical && (ev.key === "ArrowUp" || ev.key === "ArrowDown")) next = undefined;
      var j = null;
      if (next) j = (i + next + tabs.length) % tabs.length;
      else if (ev.key === "Home") j = 0;
      else if (ev.key === "End") j = tabs.length - 1;
      if (j === null) return;
      ev.preventDefault();
      tabs[j].focus();
      tabs[j].click();
    });
  }
  function selectTab(list, btn) {
    list.querySelectorAll('[role="tab"]').forEach(function (t) {
      var on = t === btn;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
  }

  /* Two stacked images that crossfade; the next one is decoded before it shows. */
  function crossfader(stage) {
    var a = stage.querySelector("[data-a]"), b = stage.querySelector("[data-b]");
    var front = a, token = 0;
    return function show(src, srcset, alt) {
      var my = ++token;
      var back = front === a ? b : a;
      if (srcset) back.setAttribute("srcset", srcset); else back.removeAttribute("srcset");
      back.setAttribute("sizes", "(max-width: 920px) 100vw, 880px");
      back.src = src;
      back.alt = alt || "";
      var done = function () {
        if (my !== token) return;
        back.classList.add("on");
        front.classList.remove("on");
        front.alt = "";
        front = back;
      };
      if (back.decode) back.decode().then(done, done); else done();
    };
  }

  /* Run fn once when el scrolls near the viewport (lazy module start). */
  function onVisible(node, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: "300px 0px" });
    io.observe(node);
  }

  /* ============================================================ 1. Map picker steps */
  /* Rects are fractions of the capture (docs/reviews/2026-11-19-final-check/02_picker_midtown.png). */
  var PICK = [
    { t: "Find a place", s: "Search by name", r: { l: .800, t: .030, w: .176, h: .048 },
      c: "<b>Search for a place</b> by name, or pan and zoom the street map to it." },
    { t: "Draw the box", s: "Drag over the map", r: { l: .296, t: .150, w: .406, h: .725 },
      c: "<b>Drag a box</b> over the area you want. Hold Shift for a square. The box shows its size as you draw: here 2,005 by 2,002 m." },
    { t: "Pick the layers", s: "Starter, Standard or Everything", r: { l: .800, t: .105, w: .176, h: .440 },
      c: "<b>Start from a layer set</b> (Starter, Standard or Everything), then tick or untick single layers. Ticked layers show their download size." },
    { t: "Generate", s: "See the download size first", r: { l: .800, t: .540, w: .176, h: .130 },
      c: "<b>See the download before it starts</b>, here about 120.8 MB, then click Generate Map. MapGen downloads the data and builds the map in your scene." }
  ];
  (function picker() {
    var tabs = $("#pick-tabs"), stage = $("#pick-stage"), copy = $("#pick-copy");
    if (!tabs) return;
    var img = stage.querySelector("img"), ring = stage.querySelector(".cap-ring");
    var cur = 0;
    PICK.forEach(function (p, i) {
      var b = el("button", { type: "button", role: "tab", class: "step-tab", "aria-selected": "false", "aria-controls": "pick-stage", tabindex: "-1" },
        '<span class="n">' + (i + 1) + '</span><b>' + p.t + '</b><span>' + p.s + '</span>');
      b.addEventListener("click", function () { go(i); });
      tabs.appendChild(b);
    });
    tablistKeys(tabs, false);
    function layout() {
      var p = PICK[cur].r, W = stage.clientWidth, H = stage.clientHeight;
      var s = Math.min(2.4, Math.max(1, 0.66 / Math.max(p.w, p.h)));
      if (W < 560) s = Math.min(s, 1.9);
      var cx = (p.l + p.w / 2) * W, cy = (p.t + p.h / 2) * H;
      var tx = Math.min(0, Math.max(W - s * W, W / 2 - s * cx));
      var ty = Math.min(0, Math.max(H - s * H, H / 2 - s * cy));
      img.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + s + ")";
      var pad = 5;
      ring.style.left = (tx + s * p.l * W - pad) + "px";
      ring.style.top = (ty + s * p.t * H - pad) + "px";
      ring.style.width = (s * p.w * W + 2 * pad) + "px";
      ring.style.height = (s * p.h * H + 2 * pad) + "px";
    }
    function go(i) {
      cur = i;
      selectTab(tabs, tabs.children[i]);
      copy.innerHTML = PICK[i].c;
      layout();
    }
    window.addEventListener("resize", layout);
    go(0);
  })();

  /* ============================================================ 2. Cities */
  var CITIES = [
    { id: "paris", name: "Paris", cap: "Paris, around the Île de la Cité. Axon Ink Painted look." },
    { id: "venice", name: "Venice", cap: "Venice, around San Marco. Axon Ink Painted look." },
    { id: "hongkong", name: "Hong Kong", cap: "Hong Kong, Victoria Harbour. Few buildings here have a height in the data, so most heights are estimated. Axon Ink Painted look." },
    { id: "seaport", name: "New York", cap: "Lower Manhattan, the Seaport and the Brooklyn Bridge. Axon Ink Painted look." }
  ];
  (function cities() {
    var tabs = $("#city-tabs"), stage = $("#city-stage"), cap = $("#city-cap");
    if (!tabs) return;
    var show = crossfader(stage);
    CITIES.forEach(function (c, i) {
      var b = el("button", { type: "button", role: "tab", class: "tab", "aria-selected": "false", "aria-controls": "city-stage", tabindex: "-1" }, c.name);
      b.addEventListener("click", function () { go(i); });
      tabs.appendChild(b);
    });
    tablistKeys(tabs, false);
    function go(i) {
      var c = CITIES[i];
      selectTab(tabs, tabs.children[i]);
      show("assets/cities/" + c.id + "-1760.webp",
        "assets/cities/" + c.id + "-900.webp 900w, assets/cities/" + c.id + "-1760.webp 1760w",
        "3D map of " + c.cap.split(".")[0] + ", made with MapGen");
      cap.textContent = c.cap;
    }
    onVisible(stage, function () { go(0); });
  })();

  /* ============================================================ 3. Layer build-up */
  /* Top of the stack first. Frame i shows this layer and every layer below it. */
  var LAYERS = [
    { id: "bounds", name: "Boundaries", color: "#8A8FA0", set: "Everything", d: "Neighborhood, locality, county and country borders, drawn as lines. Off by default, so this frame matches the one below." },
    { id: "labels", name: "Labels", color: "#3B3F48", set: "Standard", d: "Street names as 3D text, plus water names, place names, shop names and house numbers." },
    { id: "nature", name: "Nature", color: "#6F9E5A", set: "Standard", d: "Trees and tree rows from the data, and generated trees in parks and forests." },
    { id: "buildings", name: "Buildings", color: "#F4F4F2", set: "Starter", d: "Buildings with their parts, heights and roof shapes, taken from the data where it has them." },
    { id: "infra", name: "Infrastructure", color: "#A69E92", set: "Everything", d: "Piers, bridges, runways, power lines and towers." },
    { id: "roads", name: "Roads", color: "#D5D1C8", set: "Starter", d: "Every road class at its width, with sidewalks, crosswalks and rail." },
    { id: "water", name: "Water", color: "#9EC3DA", set: "Starter", d: "The sea, rivers, tidal channels, other open water, even swimming pools." },
    { id: "landuse", name: "Land Use", color: "#C5DCA9", set: "Starter", d: "Gardens, pedestrian areas, parks, sports pitches and other areas marked by use." },
    { id: "landcover", name: "Land Cover", color: "#E3DECF", set: "Standard", d: "The ground itself: forest, grass, crop fields, wetland, urban ground." }
  ];
  /* Frames, bottom layer first: stack_01 = Land Cover alone ... stack_09 = all nine. */
  var STACK_SRC = function (n) { return "assets/layers/stack_0" + n + ".webp"; };
  (function layers() {
    var list = $("#layer-list"), stage = $("#stack-stage"), read = $("#stack-readout");
    if (!list) return;
    var imgs = [], built = false;
    LAYERS.forEach(function (L, i) {
      var li = el("li");
      var b = el("button", { type: "button", class: "layer-btn", "aria-pressed": "false" },
        '<span class="sw" style="background:' + L.color + '"></span><span>' + L.name + '</span><span class="set">' + L.set + '</span>');
      b.addEventListener("click", function () { go(i); });
      li.appendChild(b);
      list.appendChild(li);
    });
    var diagram = null, curI = 0;
    /* Fallback while the renders are missing: a labelled plate diagram, not a picture of the map. */
    function useDiagram() {
      if (diagram) return;
      imgs.forEach(function (im) { im.remove(); });
      imgs = [];
      stage.insertAdjacentHTML("afterbegin", '<span class="tag">Diagram: layer renders still to come (RENDER-SPEC module 2)</span>');
      diagram = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      diagram.setAttribute("viewBox", "0 0 800 500");
      diagram.setAttribute("aria-hidden", "true");
      stage.appendChild(diagram);
      go(curI);
    }
    function drawDiagram(i) {
      var out = "", order = LAYERS.slice().reverse(), top = LAYERS.length - 1 - i;
      order.forEach(function (L, k) {
        var y = 400 - k * 36, on = k <= top;
        out += '<g transform="translate(400,' + y + ')" opacity="' + (on ? 1 : 0.12) + '"><path d="M0 -60 L250 0 L0 60 L-250 0 Z" fill="' + L.color +
          '" stroke="#16181D" stroke-opacity=".3"/>' + (k === top ? '<text x="270" y="5" font-size="15" font-weight="650" fill="#16181D">' + L.name + "</text>" : "") + "</g>";
      });
      diagram.innerHTML = out;
    }
    function build() {
      if (built) return;
      built = true;
      for (var n = 1; n <= 9; n++) {
        var im = el("img", { alt: "", decoding: "async", width: "1600", height: "1000" });
        im.addEventListener("error", useDiagram);
        im.src = STACK_SRC(n);
        stage.appendChild(im);
        imgs.push(im);
      }
    }
    function go(i) {
      curI = i;
      build();
      if (diagram) drawDiagram(i);
      var btns = list.querySelectorAll(".layer-btn");
      btns.forEach(function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
        b.classList.toggle("in", j >= i);
      });
      var frame = LAYERS.length - 1 - i; /* 0 = Land Cover only */
      imgs.forEach(function (im, j) {
        var on = j === frame;
        im.classList.toggle("on", on);
        im.alt = on ? "The Seaport map in Lower Manhattan, built up to the " + LAYERS[i].name + " layer" : "";
      });
      var L = LAYERS[i];
      read.innerHTML = "<b>" + L.name + "</b>: " + L.d + " In the <b>" + L.set + "</b> layer set" + (L.set === "Everything" ? "." : " and up.");
    }
    onVisible(stage, function () { go(0); });
  })();

  /* ============================================================ 4. Change it live */
  var LIVE = [
    { id: "leveled", t: "Leveled Roads", s: "Bridges and overpasses", path: "Layers › Roads › Leveled Roads",
      off: "Roads lie flat on the ground", on: "Bridges and ramps rise to their levels",
      c: "Lifts bridges, ramps and overpasses to their levels, so roads cross over each other. Off by default. Here, the Brooklyn Bridge and its ramps." },
    { id: "colors", t: "Colors from Map Data", s: "Real wall and roof colors", path: "Layers › Buildings › Colors from Map Data",
      off: "Every building in its class color", on: "Buildings in the colors the map data gives",
      c: "Paints walls and roofs in the colors the map data gives them, where it has one: 623 of 3,579 buildings on this 2 km map of Midtown. The rest keep the look's colors, and Holo Cyan and Command Navy keep their one glow color." },
    { id: "outlines", t: "Outlines", s: "Clean edges on the map", path: "Layers › Outlines",
      off: "No outlines", on: "Outlines on",
      c: "Clean edges around buildings, roads and other layers make the map much easier to read (3D Lines here, Axon Green look). Width, noise and color change live, for the whole map or per layer." }
  ];
  (function live() {
    var tabs = $("#live-tabs"), cmp = $("#compare"), tog = $("#live-toggle");
    if (!tabs) return;
    var before = cmp.querySelector(".before"), after = cmp.querySelector(".after");
    var range = cmp.querySelector("input"), name = $("#live-name"), path = $("#live-path"), copy = $("#live-copy");
    var cur = 0;
    LIVE.forEach(function (L, i) {
      var b = el("button", { type: "button", role: "tab", class: "switch", "aria-selected": "false", "aria-controls": "compare", tabindex: "-1" },
        "<b>" + L.t + "</b><small>" + L.s + "</small>");
      b.addEventListener("click", function () { go(i); });
      tabs.appendChild(b);
    });
    tablistKeys(tabs, false);
    function setSplit(v, animate) {
      cmp.classList.toggle("anim", !!animate && !reduce);
      cmp.style.setProperty("--split", v + "%");
      range.value = v;
      range.setAttribute("aria-valuetext", Math.round(100 - v) + "% On");
      tog.setAttribute("aria-checked", v < 50 ? "true" : "false");
    }
    function go(i) {
      cur = i;
      var L = LIVE[i];
      selectTab(tabs, tabs.children[i]);
      before.src = "assets/live/" + L.id + "_off.webp";
      after.src = "assets/live/" + L.id + "_on.webp";
      before.alt = L.t + " Off: " + L.off;
      after.alt = L.t + " On: " + L.on;
      name.textContent = L.t;
      path.textContent = L.path;
      copy.textContent = L.c;
      setSplit(50, false);
    }
    range.addEventListener("input", function () { setSplit(parseFloat(range.value), false); });
    tog.addEventListener("click", function () {
      setSplit(tog.getAttribute("aria-checked") === "true" ? 100 : 0, true);
    });
    onVisible(cmp, function () { go(0); });
  })();

  /* ============================================================ 5. Looks */
  var LOOKS = [
    { fam: "Street maps", id: "nav_standard", name: "Nav Standard" },
    { fam: "Street maps", id: "nav_soft", name: "Nav Soft" },
    { fam: "Angled 3D", id: "axon_green", name: "Axon Green" },
    { fam: "Angled 3D", id: "axon_green_conifer", name: "Axon Green Conifer" },
    { fam: "Angled 3D", id: "axon_sage", name: "Axon Sage" },
    { fam: "Angled 3D", id: "axon_ink", name: "Axon Ink" },
    { fam: "Angled 3D", id: "axon_ink_painted", name: "Axon Ink Painted" },
    { fam: "Angled 3D", id: "axon_shadow", name: "Axon Shadow" },
    { fam: "Clay", id: "clay_white", name: "Clay White" },
    { fam: "Clay", id: "clay_dark", name: "Clay Dark" },
    { fam: "Night and screens", id: "holo_cyan", name: "Holo Cyan" },
    { fam: "Night and screens", id: "command_navy", name: "Command Navy" }
  ];
  (function looks() {
    var list = $("#look-list"), stage = $("#look-stage");
    if (!list) return;
    var show = crossfader(stage), fam = $("#look-fam"), nm = $("#look-name");
    var lastFam = null, btns = [];
    LOOKS.forEach(function (L, i) {
      if (L.fam !== lastFam) { list.appendChild(el("div", { class: "fam", "aria-hidden": "true" }, L.fam)); lastFam = L.fam; }
      var b = el("button", { type: "button", role: "tab", class: "look", "aria-selected": "false", "aria-controls": "look-stage", tabindex: "-1" },
        '<img src="assets/looks/' + L.id + '_t.webp" alt="" width="30" height="30" loading="lazy" decoding="async"><span>' + L.name + "</span>");
      b.addEventListener("click", function () { go(i); });
      list.appendChild(b);
      btns.push(b);
    });
    tablistKeys(list, true);
    function go(i) {
      var L = LOOKS[i];
      selectTab(list, btns[i]);
      show("assets/looks/" + L.id + ".webp", null, "The Seaport in Lower Manhattan in the " + L.name + " look");
      fam.textContent = L.fam;
      nm.textContent = L.name;
    }
    onVisible(stage, function () { go(2); });
  })();

  /* ============================================================ 6. Camera views */
  var CAMS = [
    { id: "axon", name: "Central Park", cap: "Central Park, Axon Green look." },
    { id: "top", name: "Seaport", cap: "The Seaport, Axon Green look." },
    { id: "persp", name: "Paris", cap: "Paris, Notre-Dame, Axon Ink Painted look with thinner outlines." }
  ];
  (function camera() {
    var tabs = $("#cam-tabs"), stage = $("#cam-stage"), cap = $("#cam-cap");
    if (!tabs) return;
    var show = crossfader(stage);
    CAMS.forEach(function (c, i) {
      var b = el("button", { type: "button", role: "tab", class: "tab", "aria-selected": "false", "aria-controls": "cam-stage", tabindex: "-1" }, c.name);
      b.addEventListener("click", function () { go(i); });
      tabs.appendChild(b);
    });
    tablistKeys(tabs, false);
    function go(i) {
      selectTab(tabs, tabs.children[i]);
      show("assets/camera/" + CAMS[i].id + ".webp", null, CAMS[i].cap.split(".")[0] + " camera view of a MapGen map");
      cap.textContent = CAMS[i].cap;
    }
    onVisible(stage, function () { go(0); });
  })();

  /* ============================================================ 7. Exploded view (prototype diagram) */
  (function explode() {
    var stage = $("#explode-stage"), range = $("#explode-range");
    if (!stage || document.documentElement.hasAttribute("data-final")) return;
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 820 560");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Diagram of map layers lifted apart");
    stage.appendChild(svg);
    var order = LAYERS.slice().reverse();
    function draw() {
      var gap = parseFloat(range.value) * 2.4;
      var n = order.length, base = 300 + (n - 1) * gap / 2;
      var out = "";
      order.forEach(function (L, i) {
        var y = Math.min(500, base) - i * gap - (gap === 0 ? i * 0.6 : 0);
        var fill = L.color === "none" ? "transparent" : L.color;
        out += '<g transform="translate(410,' + y + ')"><path d="M0 -70 L230 0 L0 70 L-230 0 Z" fill="' + fill + '" fill-opacity=".92" stroke="#16181D" stroke-opacity=".35"/>' +
          '<text x="250" y="5" font-size="13" fill="#454A54">' + L.name + "</text></g>";
      });
      svg.innerHTML = out;
      range.setAttribute("aria-valuetext", Math.round(range.value / 23 * 100) + "% apart");
    }
    range.addEventListener("input", draw);
    draw();
  })();

  /* ============================================================ Superhive iframe: report page height */
  (function reportHeight() {
    if (window.parent === window) return;
    var last = 0;
    function send() {
      var h = Math.ceil(document.documentElement.scrollHeight);
      if (h !== last) { last = h; window.parent.postMessage({ type: "mapgen-page:height", height: h }, "*"); }
    }
    window.addEventListener("load", send);
    if ("ResizeObserver" in window) new ResizeObserver(send).observe(document.body);
  })();
})();

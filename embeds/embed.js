/* MapGen store embeds. One file for all four modules; each page holds one module.
   Every picture is a real MapGen render or a capture of the add-on; the config arrays name the files. */
(function () {
  "use strict";
  var A = "../assets/";
  var V = "?v=25"; /* round 25: stepper moved to Sydney, Circular Quay, Axon Green, angled view */ /* cache-buster for every asset path; bump it whenever an image is replaced */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return document.querySelector(s); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  /* Arrow keys, Home and End move between tabs (roving tabindex). */
  function keys(list) {
    list.addEventListener("keydown", function (ev) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key], j = null;
      if (d) j = (i + d + tabs.length) % tabs.length;
      else if (ev.key === "Home") j = 0;
      else if (ev.key === "End") j = tabs.length - 1;
      if (j === null) return;
      ev.preventDefault(); tabs[j].focus(); tabs[j].click();
    });
  }
  function select(list, btn) {
    list.querySelectorAll('[role="tab"]').forEach(function (t) {
      var on = t === btn;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
  }
  function tab(label, controls) {
    return el("button", { type: "button", role: "tab", class: "choice", "aria-selected": "false", "aria-controls": controls, tabindex: "-1" }, label);
  }
  /* Two stacked images that crossfade once the next one is decoded. */
  function crossfader(stage) {
    var a = stage.querySelector("[data-a]"), b = stage.querySelector("[data-b]"), front = a, token = 0;
    return function (src, alt, after) {
      var my = ++token, back = front === a ? b : a;
      back.src = src; back.alt = alt || "";
      var done = function () {
        if (my !== token) return;
        back.classList.add("on"); front.classList.remove("on"); front.alt = ""; front = back;
        if (after) after();
      };
      if (back.decode) back.decode().then(done, done); else done();
    };
  }

  /* ============================================================ Looks */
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
    { fam: "Night and screens", id: "holo_cyan", name: "Holo Cyan", use: "Good for futuristic interfaces" },
    { fam: "Night and screens", id: "command_navy", name: "Command Navy", use: "Good for car HUD prototypes" }
  ];
  var LOOK_START = 0; /* round 19: Nav Standard, the add-on default (the hero already shows Axon Green). All twelve tiles are
     round 20 renders on the current looks. */
  (function looks() {
    var list = $("#look-list"), stage = $("#look-stage");
    if (!list) return;
    var show = crossfader(stage), fam = $("#look-fam"), nm = $("#look-name"), last = null, btns = [];
    LOOKS.forEach(function (L, i) {
      if (L.fam !== last) { list.appendChild(el("div", { class: "fam", "aria-hidden": "true" }, L.fam)); last = L.fam; }
      var b = tab('<img class="look-thumb" src="' + A + "looks/" + L.id + '_t.webp' + V + '" alt="" width="24" height="24"><span>' + L.name + "</span>", "look-stage");
      b.addEventListener("click", function () { go(i); });
      list.appendChild(b); btns.push(b);
    });
    keys(list);
    function go(i) {
      var L = LOOKS[i];
      select(list, btns[i]);
      show(A + "looks/" + L.id + ".webp" + V, "The Seaport in Lower Manhattan in the " + L.name + " look");
      fam.textContent = L.use ? L.fam + " · " + L.use : L.fam; nm.textContent = L.name; /* use: owner narration 2026-11-25, 33:47-34:30 */
      /* r21: scroll the list itself (scrollIntoView could also scroll the page around the frame) */
      var b = btns[i], lt = list.scrollTop, top = b.offsetTop - list.offsetTop, bot = top + b.offsetHeight;
      if (top < lt) list.scrollTop = top - 4; else if (bot > lt + list.clientHeight - 30) list.scrollTop = bot - list.clientHeight + 34;
    }
    var more = $("#look-more");
    function cue() {
      var hid = list.scrollHeight - list.scrollTop - list.clientHeight < 4;
      list.classList.toggle("more", !hid); if (more) more.hidden = hid;
    }
    list.addEventListener("scroll", cue); window.addEventListener("resize", cue);
    go(LOOK_START); cue();
  })();

  /* ============================================================ Change it live (round 18, round 21) */
  /* Three short loops of a real setting being dragged (one background render per value, _review/r18/tools/build_gifs_r18.py)
     and three Off / On compares, each with a real capture of the control that makes it (cut from the Layers tab module's
     sidebar captures). Round 21 (r20 panel): every compare in its own place and look, with road outlines; Outlines moved out
     (the Outlines row below shows it once); Unknown Roofs added. */
  var LIVE = [
    { id: "roads", kind: "loop", t: "Road widths", s: "Wider or narrower, per type", path: "Layers › Roads › Widths & Colors",
      c: "Drag a road type's width and the map updates. Here Major roads go from 6 to 14 m.", p: "Houston, Command Navy look" },
    { id: "heights", kind: "loop", t: "Building heights", s: "Scale every building at once", path: "Layers › Buildings",
      c: "Drag Multiplier and every building grows or shrinks, including the ones with estimated heights.", p: "Midtown Manhattan, Axon Ink Painted look" },
    { id: "trees", kind: "loop", t: "Tree density", s: "More or fewer trees", path: "Layers › Nature",
      c: "Density fills parks and forests with more trees, or thins them out.", p: "Central Park, New York, Axon Sage look" },
    { id: "colors", kind: "cmp", t: "Colors from Map Data", s: "Real wall and roof colors", path: "Layers › Buildings",
      c: "Walls and roofs take their color from the map data where it has one; the rest keep the look's colors.", p: "Venice, Clay White look with road outlines on" },
    { id: "roofs", kind: "cmp", t: "Unknown Roofs", s: "A shape where the data has none", path: "Layers › Buildings", off: "Flat", on: "Gabled",
      c: "Simple footprints get the shape you choose, here Gabled. Courtyards and irregular shapes stay flat.", p: "Amsterdam, Axon Shadow look" },
    { id: "leveled", kind: "cmp", t: "Leveled Roads", s: "Bridges off the ground", path: "Layers › Roads",
      c: "Bridges, ramps and overpasses rise to their levels. Off by default.", p: "The Brooklyn Bridge and the FDR Drive, New York, Axon Ink look" }
  ];
  (function live() {
    var list = $("#live-list"), cmp = $("#compare");
    if (!list) return;
    var before = cmp.querySelector(".before"), after = cmp.querySelector(".after"), range = cmp.querySelector("input");
    var loop = $("#live-loop"), ctrl = $("#live-ctrl"), path = $("#live-path"), copy = $("#live-copy"), btns = [];
    LIVE.forEach(function (L, i) {
      var b = tab("<span><span>" + L.t + "</span><small>" + L.s + "</small></span>", "compare");
      b.style.gridTemplateColumns = "minmax(0,1fr)";
      b.addEventListener("click", function () { go(i); });
      list.appendChild(b); btns.push(b);
    });
    keys(list);
    function split(v) {
      cmp.style.setProperty("--split", v + "%");
      range.value = v;
      range.setAttribute("aria-valuetext", Math.round(100 - v) + " percent On");
    }
    function go(i) {
      var L = LIVE[i];
      select(list, btns[i]);
      if (L.kind === "loop") {
        cmp.hidden = true; loop.hidden = false;
        loop.src = A + "live/tweak_" + L.id + ".webp" + V;
        loop.alt = L.t + ": the setting dragged in MapGen and the map changing with it, " + L.p;
      } else {
        loop.hidden = true; cmp.hidden = false;
        before.src = A + "live/" + L.id + "_off.webp" + V; before.alt = L.t + " " + (L.off || "Off") + ", " + L.p;
        after.src = A + "live/" + L.id + "_on.webp" + V; after.alt = L.t + " " + (L.on || "On") + ", " + L.p;
        split(50);
        var tl = cmp.querySelector(".side-tag.l"), tr = cmp.querySelector(".side-tag.r");
        if (tl) tl.textContent = L.off || "Off"; if (tr) tr.textContent = L.on || "On";
      }
      if (L.kind !== "loop") { /* round 19: the loops carry their setting in the picture; no ctrl_<loop>.webp exists (was a 404) */
        ctrl.src = A + "live/ctrl_" + L.id + ".webp" + V;
        ctrl.alt = "The " + L.t + " control in the MapGen sidebar";
      }
      path.textContent = L.path; copy.textContent = L.c + " " + L.p + ".";
      ctrl.hidden = L.kind === "loop";
    }
    range.addEventListener("input", function () { split(parseFloat(range.value)); });
    go(0);
  })();

  /* ============================================================ Layers, built up from the ground */
  var LAYERS = [
    { name: "Land Cover", color: "#BDE2B9", set: "Standard", d: "The ground itself: forest, grass, crop fields, wetland, urban ground." },
    { name: "Land Use", color: "#C1E2BD", set: "Starter", d: "Gardens, plazas, parks, sports pitches and other areas marked by use." },
    { name: "Water", color: "#B6D1F9", set: "Starter", d: "The sea, rivers, lakes, tidal channels, even swimming pools." },
    /* Roads and Infrastructure share a step: at this size Infrastructure alone looked like a repeat of Roads (review 8, fix 7). */
    { name: "Roads", full: "Roads and Infrastructure", img: 5, color: "#BCC3C8", sets: "Roads come with every layer set; Infrastructure with Everything.",
      d: "Every road class at its width, with sidewalks, crosswalks and rail, plus piers, bridges, runways, power lines and towers." },
    { name: "Buildings", color: "#C9CBCF", set: "Starter", d: "With their parts, heights and roof shapes, taken from the data where it has them." },
    { name: "Nature", color: "#9EB09D", set: "Standard", d: "Trees and tree rows from the data, and generated trees in parks and forests." }
    /* r25: Labels left out of the stepper (owner, 2026-11-26: skip a layer this one frame cannot show). At this angle the
       place names sit behind the ferry wharves and The Rocks, and street names are too small at 742 px (Labels changed
       2.0 % of the frame). Street names have their own close-up further down the page. */
  ];
  var SETS = { Starter: "In every layer set.", Standard: "In the Standard and Everything layer sets.", Everything: "In the Everything layer set." };
  (function layers() {
    var list = $("#layer-list"), stage = $("#stack-stage"), read = $("#stack-copy"), play = $("#play");
    if (!list) return;
    var imgs = [], btns = [], timer = null, cur = 0, played = false;
    LAYERS.forEach(function (L, i) {
      var im = el("img", { alt: "", decoding: "async", width: "1250", height: "1000" });
      im.src = A + "layers/stack_0" + (L.img || (i < 3 ? i + 1 : i + 2)) + ".webp" + V;
      stage.appendChild(im); imgs.push(im);
      var b = tab('<span class="n">' + (i + 1) + '</span><span><span class="layer-sw" style="background:' + L.color + '"></span>' + L.name + "</span>", "stack-stage");
      b.addEventListener("click", function () { stop(); go(i); });
      list.appendChild(b); btns.push(b);
    });
    keys(list);
    function go(i) {
      cur = i;
      select(list, btns[i]);
      imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); im.alt = j === i ? "Sydney around Circular Quay and the Royal Botanic Garden, seen at an angle from the harbor, built up to the " + (LAYERS[i].full ? LAYERS[i].full + " layers" : LAYERS[i].name + " layer") : ""; });
      read.innerHTML = "<b>" + (LAYERS[i].full || LAYERS[i].name) + "</b>: " + LAYERS[i].d + " " + (LAYERS[i].sets || SETS[LAYERS[i].set]);
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      play.setAttribute("aria-pressed", "false");
      play.lastChild.textContent = "Play";
    }
    function start() {
      stop();
      go(0); /* r25: every play starts on Land Cover (in Sydney each step adds something) */
      played = true;
      play.setAttribute("aria-pressed", "true");
      play.lastChild.textContent = "Pause";
      timer = setInterval(function () {
        if (cur >= LAYERS.length - 2) { go(LAYERS.length - 1); stop(); return; }
        go(cur + 1);
      }, 1100);
    }
    play.addEventListener("click", function () { if (timer) stop(); else start(); });
    go(LAYERS.length - 1); /* r25: opens on the finished map (Nature, the last step); Play starts on Land Cover */
    /* Play once when the frame scrolls into view, unless the viewer prefers less motion. */
    if (!reduce && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); setTimeout(start, 600); }
      }, { threshold: 0.6 });
      io.observe(stage);
    }
  })();

  /* ============================================================ Exploded view (real Layer Spacing renders) */
  var EXPLODE_N = 12; /* assets/explode/explode_00.webp .. explode_11.webp, spacing eased from 0 to the end value */
  (function explode() {
    var stage = $("#explode-stage"), range = $("#explode-range");
    if (!stage) return;
    var imgs = [];
    for (var k = 0; k < EXPLODE_N; k++) {
      var im = el("img", { alt: "", decoding: "async", width: "1640", height: "1120" });
      im.src = A + "explode/explode_" + (k < 10 ? "0" : "") + k + ".webp" + V;
      stage.appendChild(im); imgs.push(im);
    }
    range.max = String(EXPLODE_N - 1);
    function show() {
      var v = parseInt(range.value, 10);
      imgs.forEach(function (im, j) { im.classList.toggle("on", j === v); im.alt = j === v ? "The Seaport map with its layers lifted apart, step " + (v + 1) + " of " + EXPLODE_N : ""; });
      range.style.setProperty("--p", (v / (EXPLODE_N - 1) * 100) + "%");
      range.setAttribute("aria-valuetext", Math.round(v / (EXPLODE_N - 1) * 100) + " percent apart");
    }
    range.addEventListener("input", show);
    show();
  })();

  /* ============================================================ Building Parts compare (round 10) */
  /* Round 20: the same drag compare also runs the Outlines Off / On row (#outlines, embeds/outlines.html). */
  [["#parts", 41, 36, "with Building Parts on"], ["#outlines", 50, 50, "with Outlines on"]].forEach(function (cfg) {
    var cmp = $(cfg[0]);
    if (!cmp) return;
    var range = cmp.querySelector("input"), hint = cmp.querySelector(".drag-hint"), START = window.matchMedia("(max-width: 520px)").matches ? cfg[2] : cfg[1], touched = false; /* parts: the stepped tower starts just right of the line */
    function split(v) {
      cmp.style.setProperty("--split", v + "%");
      range.value = v;
      range.setAttribute("aria-valuetext", Math.round(100 - v) + " percent " + cfg[3]);
    }
    function touch() { if (!touched) { touched = true; hint.classList.add("gone"); cmp.classList.remove("anim"); } }
    range.addEventListener("input", function () { touch(); split(parseFloat(range.value)); });
    range.addEventListener("pointerdown", touch);
    split(START);
    /* One slow sweep when the picture first scrolls into view, so the change is seen without a drag. */
    if (!reduce && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect();
        var seq = [[400, 78], [1300, 26], [1300, START]];
        var t = 0;
        cmp.classList.add("anim");
        seq.forEach(function (s) { t += s[0]; setTimeout(function () { if (!touched) split(s[1]); }, t); });
        setTimeout(function () { cmp.classList.remove("anim"); }, t + 1000);
      }, { threshold: 0.55 });
      io.observe(cmp);
    }
  });

  /* ============================================================ Layers tab beside its map (round 18) */
  /* Round 18 (2026-11-26): every panel picture is a real MapGen sidebar capture at 2.7 px per UI unit (656 px wide, shown at
     300 CSS px, so never enlarged), and every map a render of the same scene state. Round 21: recaptured in Paris around the
     Ile de la Cite, Nav Standard, roads outlined (_review/r21/tools/capture_layers_ui_r21.py, build_panel_r21.py); the
     Land Cover, Land Use, Infrastructure and Outlines changes are left out (each changed under 0.1 % of this map).
     Every layer page opens, plus the Area and Look tabs. Hotspot boxes are in panel-image pixels: [x0, y0, x1, y1]. */
  var UI_H = { list: 956, buildings: 1321, roads: 1821, landcover: 909, landuse: 746, water: 1049, infra: 976, nature: 2465, labels: 1595, outlines: 1385, area: 918, look: 1430 };
  var UI_PLACE = "Paris around the Île de la Cité, Nav Standard look";
  var UI_TABS = { area: [24, 87, 223, 168], list: [225, 87, 426, 168], look: [428, 87, 632, 168] };
  /* list rows: [page, name, row center y] */
  var UI_LAYERS = [
    ["landcover", "Land Cover", 234], ["landuse", "Land Use", 287], ["water", "Water", 342], ["roads", "Roads", 397],
    ["infra", "Infrastructure", 452], ["buildings", "Buildings", 507], ["nature", "Nature", 562], ["labels", "Labels", 617],
    ["outlines", "Outlines", 771]
  ];
  var UI_GET = [420, 650, 570, 696]; /* the Boundaries row's Get button */
  /* the clickable changes per page: [state, box or null (from UI_HOT), label, title, sub, map alt, class] */
  var UI_CHANGES = {
    buildings: [
      ["c0_off", [48, 664, 180, 710], "Show or hide Other buildings", "Other buildings hidden", "Every building without a listed type. Untick any class to hide it", "The map with Other buildings hidden"],
      ["c2_off", [468, 664, 604, 710], "Show or hide Office buildings", "Office buildings hidden", "Check Office again to bring them back", "The map with Office buildings hidden"],
      ["c2_recolor", [441, 601, 638, 662], "Recolor Office buildings", "Office buildings recolored", "Any color; only Office buildings change", "The map with Office buildings recolored blue", "pulse"],
      ["colors_on", null, "Colors from Map Data", "Colors from Map Data on", "Each building in its mapped color", "The map with the map data's wall and roof colors"],
      ["parts_off", [276, 1186, 516, 1234], "Building Parts", "Building Parts off", "Towers turn back into plain blocks", "The map with Building Parts off"]
    ],
    roads: [
      ["leveled_on", [31, 303, 625, 377], "Leveled Roads", "Leveled Roads on", "The bridges lift off the Seine", "The map with Leveled Roads on"],
      ["casing_on", null, "Casing", "Casing on", "A thin dark edge along every road", "The map with road casing on"]
    ],
    water: [["river_recolor", null, "Recolor River", "River recolored", "Each kind of water has its own swatch", "The map with the river recolored deep blue", "pulse"]],
    nature: [["conifer", null, "Conifer Mix 3D tree style", "Tree style: Conifer Mix 3D", "Every tree changes with the style", "The map with Conifer Mix 3D trees", "pulse"]],
    labels: [["size_up", null, "Size", "Bigger names", "Size sets every name; Per Type scales each kind", "The map with street names at Size 18", "pulse"]]
  };
  var UI_HOT = {};
  UI_HOT = {"water_river_recolor": [229, 371, 426, 432], "nature_conifer": [18, 813, 320, 874], "labels_size_up": [282, 446, 634, 494], "buildings_colors_on": [14, 912, 400, 962], "roads_casing_on": [96, 1426, 254, 1474]};
  var UI_BASE = {
    list: ["Every layer on", "The Layers tab, as MapGen shows it", "The map with every layer on"],
    buildings: ["The Buildings page", "Heights, class colors, roofs and Building Parts", "The map with every building class shown"],
    roads: ["The Roads page", "A width and a color for every road type", "The map with flat roads and no casing"],
    landcover: ["The Land Cover page", "A color for each kind of ground", "The map with its land cover"],
    landuse: ["The Land Use page", "Parks, plazas and more, each with a switch", "The map with every land use shown"],
    water: ["The Water page", "A color for each kind of water", "The map with its water"],
    infra: ["The Infrastructure page", "Piers, bridges, power and more", "The map with its infrastructure"],
    nature: ["The Nature page", "Tree styles, density and size", "The map with its trees"],
    labels: ["The Labels page", "Size, color and which names to show", "The map with its street names"],
    outlines: ["The Outlines page", "Width, noise and color of the lines", "The map with its outlines"],
    area: ["The Area tab", "The map you built, its preview and its sources", "The map the Area tab describes"],
    look: ["The Look tab", "Ready-made looks for the whole map", "The map in the Nav Standard look"]
  };
  (function layersUI() {
    var mod = $("#ui-mod");
    if (!mod) return;
    var side = $("#ui-sidebar"), hint = $("#ui-hint"), now = $("#ui-now"), show = crossfader($("#ui-stage"));
    var panes = {}, cur = { page: "list", state: "" };
    function file(kind, page, state) {
      if (kind === "map" && (page === "area" || page === "look")) page = "list"; /* the two tabs show the same scene */
      return A + "panel/" + kind + "_" + page + (state ? "_" + state : "") + ".webp" + V;
    }
    /* round 19: fetch a change's two pictures when the pointer or focus reaches its hotspot, not all 70 up front (r18 F6) */
    var warmed = {};
    function warmer(page, state) {
      return function () {
        var key = page + "_" + state;
        if (warmed[key]) return;
        warmed[key] = true;
        new Image().src = file("map", page, state); new Image().src = file("ui", page, state);
      };
    }
    function pane(page) {
      var p = el("div", { class: "pane", "data-page": page });
      var img = el("img", { alt: "", width: "656", height: String(UI_H[page]), decoding: "async" });
      p.appendChild(img);
      side.appendChild(p);
      panes[page] = { el: p, img: img, state: null };
    }
    function hot(page, r, label, fn, cls, warm) {
      var w = 656, h = UI_H[page];
      var btn = el("button", { type: "button", class: "hot" + (cls ? " " + cls : ""), "aria-label": label, title: label });
      btn.style.left = (r[0] / w * 100) + "%";
      btn.style.top = (r[1] / h * 100) + "%";
      btn.style.width = ((r[2] - r[0]) / w * 100) + "%";
      btn.style.height = ((r[3] - r[1]) / h * 100) + "%";
      btn.addEventListener("click", function () { mod.querySelectorAll(".pulse").forEach(function (e) { e.classList.remove("pulse"); }); fn(); });
      if (warm) {
        var w = function () { warm(); btn.removeEventListener("pointerenter", w); btn.removeEventListener("focus", w); };
        btn.addEventListener("pointerenter", w); btn.addEventListener("focus", w);
      }
      panes[page].el.appendChild(btn);
    }
    function hintFor(page) {
      if (page === "list") return "<b>Click anything with a yellow outline.</b> An eye hides its layer; click a layer's name to open its page.";
      if (page === "area" || page === "look") return "<b>Click a tab</b> at the top of the panel to switch.";
      if (!UI_CHANGES[page]) return "<b>The arrow goes back</b> to the layer list. Scroll the panel for the rest of the page.";
      return "<b>Click the yellow outline</b> to change the map. The arrow goes back.";
    }
    function set(page, state, title, sub, alt) {
      var changedPage = page !== cur.page;
      cur = { page: page, state: state };
      Object.keys(panes).forEach(function (k) { panes[k].el.classList.toggle("on", k === page); });
      if (panes[page].state !== state) { panes[page].img.src = file("ui", page, state); panes[page].state = state; }
      show(file("map", page, state), alt + ", " + UI_PLACE);
      now.innerHTML = title + (sub ? "<small>" + sub + "</small>" : "");
      hint.innerHTML = hintFor(page);
      if (changedPage) side.scrollTop = 0;
      more();
    }
    /* r21 (r20 CD: the Roads page read as cut off): a fade at the foot of the panel while there is more to scroll */
    function more() {
      requestAnimationFrame(function () { mod.classList.toggle("more", side.scrollHeight - side.clientHeight - side.scrollTop > 6); });
    }
    side.addEventListener("scroll", more, { passive: true });
    window.addEventListener("resize", more);
    side.addEventListener("load", more, true);
    function base(page) { var B = UI_BASE[page]; set(page, "", B[0], B[1], B[2]); }
    function toggle(page, state, title, sub, alt) {
      if (cur.page === page && cur.state === state) base(page); else set(page, state, title, sub, alt);
    }
    Object.keys(UI_H).forEach(pane);
    /* the three tabs at the top of every pane (Layers goes back to the list) */
    Object.keys(UI_H).forEach(function (pg) {
      if (pg !== "area") hot(pg, UI_TABS.area, "Area tab", function () { base("area"); }, "", warmer("area", ""));
      if (pg !== "list") hot(pg, UI_TABS.list, "Layers tab", function () { base("list"); });
      if (pg !== "look") hot(pg, UI_TABS.look, "Look tab", function () { base("look"); }, "", warmer("look", ""));
    });
    /* list: one eye per layer, and an opener on every row */
    UI_LAYERS.forEach(function (L) {
      var y = L[2];
      hot("list", [20, y - 24, 74, y + 24], "Show or hide " + L[1], function () {
        toggle("list", L[0] + "_off", L[1] + " hidden", "Click the eye again to show it", "The map with the " + L[1] + " layer hidden");
      }, "", warmer("list", L[0] + "_off")); /* r21: one pulse on the list (Buildings), not two (r20 CD) */
      hot("list", [80, y - 24, 636, y + 24], "Open the " + L[1] + " page", function () { base(L[0]); }, "open" + (L[0] === "buildings" ? " pulse" : ""), warmer(L[0], ""));
    });
    if (UI_GET) hot("list", UI_GET, "Get: download Boundaries", function () {
      now.innerHTML = "Get adds a layer you skipped<small>Click it and the layer joins your map</small>";
    });
    /* layer pages: the back arrow, then the switches */
    UI_LAYERS.forEach(function (L) { hot(L[0], [20, 208, 76, 260], "Back to the layer list", function () { base("list"); }); });
    Object.keys(UI_CHANGES).forEach(function (pg) {
      UI_CHANGES[pg].forEach(function (c) {
        var box = c[1] || UI_HOT[pg + "_" + c[0]];
        if (!box) return;
        hot(pg, box, c[2], function () { toggle(pg, c[0], c[3], c[4], c[5]); }, c[6] || "", warmer(pg, c[0]));
      });
    });
    base("list");
  })();

  /* ============================================================ Map picker steps */
  /* Round 18 (2026-11-26): steps 1 to 3 are the round 17 captures (isolated Blender 5.2.3, the Chicago Loop, real clicks and a
     real drag, the panel in the same place in every step, box centered); step 4 is the 3D viewport after a real Generate Map
     click, with the Axon Green look applied by a real click on its tile in the Look tab (Map and scene), viewport in Rendered shading. Files 1345 x 800 with a 2690 x 1600 2x source, never enlarged.
     Round 20: step 4 recaptured (isolated off-screen Blender 5.2.3, Chicago Loop, Command Navy applied through the add-on's
     own look code, the whole map fitted left of the sidebar, roads outline at the wide-shot strength through the Layers-tab
     outline setting). Look changed to Command Navy after the Nav Standard capture read pale; Layers tab shown, since the step is
     Generate. _review/r20/CHANGES.md. Round 21: recaptured in Axon Green from the north, over the river, the sidebar at UI
     scale 2.45 like steps 1 to 3, the map filling the frame (_review/r21/tools/r21_step4.py). Round 22: recaptured from the
     northwest, PERSP 50 mm, elev 58, with the camera pulled back only as far as the frame stays inside the map, so no empty
     ground shows (r21 CD 2; _review/r22/tools/r22_step4.py, view b).
     Rings: boxes in 1345 x 800 image pixels, measured from the step 2 vs step 3 difference (_review/r18/CHANGES.md). */
  var PICK = [
    { t: "Find a place", f: "step1",
      a: "The MapGen picker in Blender: a street map of downtown Chicago with the river and the Loop, and the MapGen Area panel beside it with Draw Area, the layer list and Draw Region",
      c: "<b>Find your area:</b> search for a place, or pan and zoom the street map until it fills the view.", rings: [] },
    { t: "Draw the box", f: "step2",
      a: "A box drawn over the Chicago Loop with handles on its corners and edges and its size label under it; the panel shows its size, 2006 x 2002 m and 4.0 km², the size of each layer and the Generate Map button",
      c: "<b>Drag a box</b> over the area you want. The panel shows its size as you draw: here 2006 x 2002 m.",
      rings: [[1004, 178, 1304, 234]] },
    { t: "Pick the layers", f: "step3",
      a: "The same box; in the panel the Standard layer set is picked, which also checks Land Cover and Nature; the Generate Map button below",
      c: "<b>Start from a layer set</b> (Starter, Standard or Everything), then check or uncheck single layers. Standard adds Land Cover and Nature here.",
      rings: [[1104, 360, 1201, 384], [1002, 393, 1305, 416], [1002, 545, 1305, 568]] }, /* r22: one row each (r21 CD 4) */
    { t: "Generate", f: "step4",
      a: "The finished map of the Chicago Loop in the Blender viewport, rendered in the Axon Green look: towers along the branches of the Chicago River and the street grid around them, seen from the northwest, and the MapGen Layers tab beside it listing the layers that were built",
      c: "<b>Generate the map</b>, and it is ready to style. Here with the Axon Green look applied.", rings: [] }
  ];
  var PICK_W = 1345, PICK_H = 800, HI = (window.devicePixelRatio || 1) > 1.25; /* 2x screens get the 2690 px file */
  (function picker() {
    var list = $("#pick-list"), stage = $("#pick-stage"), copy = $("#pick-copy");
    if (!list) return;
    var show = crossfader(stage), btns = [], rings = [], cur = 0;
    PICK.forEach(function (p, i) {
      var b = tab('<span class="n">' + (i + 1) + "</span><span>" + p.t + "</span>", "pick-stage");
      b.addEventListener("click", function () { go(i); });
      list.appendChild(b); btns.push(b);
    });
    keys(list);
    /* place the rings over the picture as object-fit: cover shows it */
    function place() {
      var W = stage.clientWidth, H = stage.clientHeight, s = Math.max(W / PICK_W, H / PICK_H);
      var ox = (W - PICK_W * s), oy = (H - PICK_H * s) / 2; /* object-position 100% 50% (round 19) */
      rings.forEach(function (r) {
        var b = r.box;
        r.el.style.left = (ox + b[0] * s - 3) + "px"; r.el.style.top = (oy + b[1] * s - 3) + "px"; /* r22: the 2 px line sits outside the row */
        r.el.style.width = ((b[2] - b[0]) * s + 6) + "px"; r.el.style.height = ((b[3] - b[1]) * s + 6) + "px";
      });
    }
    function go(i) {
      cur = i;
      select(list, btns[i]);
      copy.innerHTML = PICK[i].c;
      stage.setAttribute("data-step", String(i + 1));
      rings.forEach(function (r) { r.el.remove(); });
      rings = [];
      /* round 19: the rings appear once the step's picture is on screen, so they never sit on the previous step */
      show(A + "picker/" + PICK[i].f + (HI ? "-2x" : "") + ".webp" + V, PICK[i].a, function () {
        if (cur !== i) return;
        rings = PICK[i].rings.map(function (box) {
          var e = el("span", { class: "pick-ring", "aria-hidden": "true" });
          stage.appendChild(e);
          return { el: e, box: box };
        });
        place();
      });
    }
    window.addEventListener("resize", place);
    go(0);
    /* round 19: warm the other steps only when the viewer reaches for the step list (about 1 MB each on 2x screens, r18 F6) */
    var warm = function () {
      list.removeEventListener("pointerenter", warm); list.removeEventListener("focusin", warm);
      PICK.forEach(function (p) { new Image().src = A + "picker/" + p.f + (HI ? "-2x" : "") + ".webp" + V; });
    };
    list.addEventListener("pointerenter", warm); list.addEventListener("focusin", warm);
  })();
})();

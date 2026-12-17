// TRAXO — site interactions: menu, freight tabs, contact form.
(function () {
  "use strict";

  /* ---------- Hero video: always muted, autoplaying, looping ---------- */
  var heroVideo = document.querySelector(".hero-video");
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.volume = 0;
    var tryPlay = function () { var p = heroVideo.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    heroVideo.addEventListener("volumechange", function () { if (!heroVideo.muted) heroVideo.muted = true; });
    // Some browsers pause background video when the tab is hidden; resume when it comes back.
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tryPlay(); });
  }

  /* ---------- Sticky header: add shadow once the page is scrolled ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onHeaderScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 40); };
    onHeaderScroll();
    window.addEventListener("scroll", onHeaderScroll, { passive: true });
  }

  /* ---------- Safety: figures count up when scrolled into view ---------- */
  var counters = document.querySelectorAll(".stat-num");
  if (counters.length) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };
    var run = function (el) {
      var end = el._end, start = null, DUR = 2200;
      var step = function (ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / DUR);
        var eased = 1 - Math.pow(1 - t, 4);          // fast start, gentle finish
        el.textContent = fmt(end * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    counters.forEach(function (el) {
      el._end = parseFloat(el.textContent.replace(/[^0-9.]/g, "")) || 0;
      el.setAttribute("aria-label", el.textContent.trim()); // screen readers get the real figure
    });
    if (!reduce && "IntersectionObserver" in window) {
      counters.forEach(function (el) { el.textContent = "0"; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Footer: big wordmark slides up when the footer comes into view ---------- */
  var footer = document.querySelector(".site-footer");
  if (footer && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) footer.classList.add("is-in");
        else if (!e.isIntersecting) footer.classList.remove("is-in"); // replay next time
      });
    }, { threshold: [0, 0.35] }).observe(footer);
  }

  /* ---------- Dark / light mode toggle (beside the menu button) ---------- */
  (function () {
    var pill = document.querySelector(".nav-pill");
    var menuBtn = pill && pill.querySelector(".menu-toggle");
    if (!pill || !menuBtn) return;
    var root = document.documentElement;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-toggle";
    btn.innerHTML =
      '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"/></svg>' +
      '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
    pill.insertBefore(btn, menuBtn);
    var label = function () {
      var dark = root.getAttribute("data-theme") === "dark";
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-pressed", String(dark));
    };
    // Truck artwork with a baked-in white backdrop gets a cut-out copy in dark mode.
    var swaps = [
      ["assets/images/dump-truck.webp", "assets/images/dark/dump-truck.webp"],
      ["assets/images/freight-truck.webp", "assets/images/dark/freight-truck.webp"]
    ];
    var swapImgs = function () {
      var dark = root.getAttribute("data-theme") === "dark";
      swaps.forEach(function (pair) {
        document.querySelectorAll('img[src="' + pair[0] + '"], img[src="' + pair[1] + '"]').forEach(function (img) {
          var want = dark ? pair[1] : pair[0];
          if (img.getAttribute("src") !== want) img.setAttribute("src", want);
        });
      });
    };
    label();
    swapImgs();
    btn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      root.classList.add("theme-anim");
      if (dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      try { localStorage.setItem("traxo-theme", dark ? "dark" : "light"); } catch (e) {}
      label();
      swapImgs();
      setTimeout(function () { root.classList.remove("theme-anim"); }, 450);
    });
  })();

  /* ---------- Menu dropdown ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var panel = document.getElementById("site-menu");

  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add("is-open"); });
    } else {
      panel.classList.remove("is-open");
      panel.hidden = true;
    }
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("click", function (e) {
      if (!panel.contains(e.target) && toggle.getAttribute("aria-expanded") === "true") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Tabs (Freight: Fleet Owner / Shippers) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = root.querySelectorAll('[role="tab"]');
    var list = root.querySelector(".tabs");
    function select(i) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
      list.setAttribute("data-active", String(i));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
          select(n);
          tabs[n].focus();
        }
      });
    });
  });

  /* ---------- Home: "Why Traxo" hover accordion ---------- */
  document.querySelectorAll("[data-scale-accordion]").forEach(function (root) {
    var items = root.querySelectorAll(".scale-item");
    if (!items.length) return;
    function open(item) {
      items.forEach(function (it) {
        var on = it === item;
        it.classList.toggle("is-open", on);
        it.setAttribute("aria-expanded", String(on));
      });
    }
    items.forEach(function (it) {
      it.addEventListener("mouseenter", function () { open(it); });
      it.addEventListener("focus", function () { open(it); });
      it.addEventListener("click", function () { open(it); }); // touch screens
    });
    // When the pointer leaves the section, go back to the first row.
    root.addEventListener("mouseleave", function () { open(items[0]); });
  });

  /* ---------- Home: floating images orbit the truck on scroll ---------- */
  (function () {
    var stage = document.querySelector(".built-stage");
    if (!stage) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Clockwise around the truck: top-left, top-right, right, bottom-right, bottom, bottom-left, left.
    var order = [".f1", ".f2", ".f4", ".f7", ".f6", ".f5", ".f3"];
    var floats = order.map(function (s) { return stage.querySelector(".float" + s); }).filter(Boolean);
    if (floats.length < 3) return;

    var LAPS = 0.5;        // loops (0.5 = half a circle) while the section scrolls through the screen
    var path = [], total = 0, starts = [], minY = 0, maxY = 0;

    // Build a smooth closed curve (Catmull-Rom) through each image's design position,
    // in container-width units (1 = 1cqw), sampled by arc length.
    function build() {
      var w = stage.clientWidth || 1;
      var pts = floats.map(function (f) {
        return { x: (f.offsetLeft + f.offsetWidth / 2) / w * 100, y: (f.offsetTop + f.offsetHeight / 2) / w * 100 };
      });
      minY = Math.min.apply(null, pts.map(function (p) { return p.y; }));
      maxY = Math.max.apply(null, pts.map(function (p) { return p.y; }));
      floats.forEach(function (f, i) { f._base = pts[i]; });
      path = []; total = 0; starts = [];
      var n = pts.length, STEPS = 120, prev = null;
      for (var i = 0; i < n; i++) {
        var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        starts.push(total);
        for (var s = 0; s < STEPS; s++) {
          var t = s / STEPS, t2 = t * t, t3 = t2 * t;
          var x = 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
          var y = 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
          y = Math.min(maxY, Math.max(minY, y)); // keep inside the original band
          if (prev) total += Math.hypot(x - prev.x, y - prev.y);
          prev = { x: x, y: y, d: total };
          path.push(prev);
        }
      }
      total += Math.hypot(path[0].x - prev.x, path[0].y - prev.y);
    }

    function pointAt(d) {
      d = ((d % total) + total) % total;
      var lo = 0, hi = path.length - 1;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (path[mid].d <= d) lo = mid; else hi = mid - 1; }
      var a = path[lo], b = path[(lo + 1) % path.length];
      var seg = (b.d > a.d ? b.d : total) - a.d || 1, k = (d - a.d) / seg;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }

    function target() {
      var r = stage.getBoundingClientRect(), vh = window.innerHeight;
      // 0 while the truck is centred on screen (design layout), 1 once it has scrolled off the top.
      var p = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      return Math.min(1, Math.max(0, p)) * LAPS * total;
    }

    var current = 0, goal = 0, ticking = false;
    function render() {
      floats.forEach(function (f, i) {
        var q = pointAt(starts[i] + current), b = f._base;
        f.style.transform = "translate(" + (q.x - b.x).toFixed(3) + "cqw," + (q.y - b.y).toFixed(3) + "cqw)";
      });
    }
    function loop() {
      current += (goal - current) * 0.06;            // soft eased follow for a slick glide
      if (Math.abs(goal - current) < 0.005) current = goal;
      render();
      if (current !== goal) requestAnimationFrame(loop); else ticking = false;
    }
    function onScroll() {
      goal = target();
      if (!ticking) { ticking = true; requestAnimationFrame(loop); }
    }

    build();
    goal = current = target();
    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { build(); onScroll(); });
    window.addEventListener("load", function () { build(); onScroll(); });
  })();

  /* ---------- Contact form (client-side only) ---------- */
  var form = document.querySelector(".contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll(".field").forEach(function (f) {
        var valid = f.checkValidity() && f.value.trim() !== "";
        f.classList.toggle("is-invalid", !valid);
        f.setAttribute("aria-invalid", String(!valid));
        if (!valid) ok = false;
      });
      if (!ok) {
        status.textContent = "Please fill in every field with a valid email address.";
        status.className = "form-status err";
        return;
      }
      status.textContent = "Thanks — your message is ready to send. We'll be in touch soon.";
      status.className = "form-status ok";
      form.reset();
    });
  }
})();

(function () {
  document.getElementById("year").textContent = new Date().getFullYear();

  // Barra de progreso de lectura
  var progress = document.querySelector(".progress");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty("--p", max > 0 ? window.scrollY / max : 0);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Títulos grandes: se parten en palabras para animarlas una por una
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = "";
    text.split(/\s+/).forEach(function (word, i) {
      if (i) el.appendChild(document.createTextNode(" "));
      var w = document.createElement("span"), inner = document.createElement("span");
      w.className = "w"; w.setAttribute("aria-hidden", "true");
      inner.textContent = word; inner.style.setProperty("--wi", i);
      w.appendChild(inner); el.appendChild(w);
    });
  });

  // Aparición al hacer scroll, con las piezas de cada grilla escalonadas
  var reveal = document.querySelectorAll("[data-reveal], .row, .cin-stickers");
  reveal.forEach(function (el) {
    if (!el.hasAttribute("data-reveal")) return;
    Array.prototype.forEach.call(el.children, function (child, i) {
      child.style.setProperty("--i", Math.min(i, 8));
    });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("is-in"); });
  }

  // SURA Wrapped: la secuencia se reproduce al verse; cada placa, al pasar el mouse
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var seq = document.querySelector(".sura-player video");
  if (seq && !reduce && "IntersectionObserver" in window) {
    var seqIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { if (!seq.dataset.started || !seq.dataset.paused) play(seq); seq.dataset.started = 1; }
        else if (!seq.paused) seq.pause();
      });
    }, { threshold: 0.4 });
    seqIo.observe(seq);
  }
  document.querySelectorAll(".sura-card video").forEach(function (v) {
    var card = v.closest(".sura-card");
    card.addEventListener("mouseenter", function () { play(v); });
    card.addEventListener("mouseleave", function () { v.pause(); v.currentTime = 0; });
  });
  if (!reduce && "IntersectionObserver" in window && window.matchMedia("(hover: none)").matches) {
    // en celular no hay mouse: cada placa se anima cuando entra en pantalla
    var cardIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
    }, { threshold: 0.6 });
    document.querySelectorAll(".sura-card video").forEach(function (v) { cardIo.observe(v); });
  }

  // Movimiento ligado al scroll: piezas a distinta velocidad y etapas de Cinnabon
  var bar = document.querySelector(".bar");
  function setBarH() { if (bar) document.documentElement.style.setProperty("--bar-h", bar.offsetHeight + "px"); }
  setBarH(); window.addEventListener("resize", setBarH);

  var wide = window.matchMedia("(min-width: 901px)");
  var speeds = [-0.05, 0.06, -0.03, 0.045, -0.06, 0.035];
  var floaters = [];
  if (!reduce) {
    document.querySelectorAll(".cin-set:not(.cin-set--flush), .sura-grid").forEach(function (set) {
      Array.prototype.forEach.call(set.children, function (fig, i) {
        floaters.push({ el: fig, s: speeds[i % speeds.length] });
      });
    });
  }

  var track = document.querySelector(".cin-track");
  var trackLinks = track ? track.querySelectorAll("a") : [];
  var stageMarks = Array.prototype.map.call(trackLinks, function (a) { return document.querySelector(a.getAttribute("href")); });
  var stageItems = document.querySelectorAll(".stages li");
  var cinSection = document.getElementById("cinnabon");
  var cinEnd = document.querySelector(".works");

  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight, mid = vh / 2;
    if (wide.matches) {
      floaters.forEach(function (f) {
        var r = f.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var d = (r.top + r.height / 2 - mid) * f.s;
        f.el.style.translate = "0 " + d.toFixed(1) + "px";
      });
    } else if (floaters.length && floaters[0].el.style.translate) {
      floaters.forEach(function (f) { f.el.style.translate = ""; });
    }
    if (track && stageMarks[0]) {
      var line = vh * 0.45;
      var current = -1;
      stageMarks.forEach(function (m, i) { if (m && m.getBoundingClientRect().top <= line) current = i; });
      Array.prototype.forEach.call(trackLinks, function (a, i) { a.classList.toggle("is-current", i === current); });
      Array.prototype.forEach.call(stageItems, function (li, i) { li.classList.toggle("is-active", current === -1 || i === current); });
      var start = stageMarks[0].getBoundingClientRect().top + window.scrollY - line;
      var end = (cinEnd ? cinEnd.getBoundingClientRect().top + window.scrollY : start + 1) - vh;
      var p = (window.scrollY - start) / Math.max(1, end - start);
      track.style.setProperty("--cp", Math.max(0, Math.min(1, p)).toFixed(3));
    }
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame);
  frame();

  // Trabajos: la etiqueta "Ver caso" sigue al cursor
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".work").forEach(function (w) {
      w.addEventListener("mousemove", function (e) {
        var r = w.getBoundingClientRect();
        w.classList.add("is-tracking");
        w.style.setProperty("--mx", (e.clientX - r.left) + "px");
        w.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
      w.addEventListener("mouseleave", function () { w.classList.remove("is-tracking"); });
    });
  }

  // Presentaciones de proyectos (mismas que la web de Acento)
  var caseDialog = document.querySelector(".case");
  if (caseDialog && caseDialog.showModal) {
    var caseBody = caseDialog.querySelector(".case-body");

    // Oculta las flechas cuando el carrusel entra completo en pantalla
    function updateSwipeNav() {
      caseBody.querySelectorAll(".case-block").forEach(function (block) {
        var track = block.querySelector(".swipe");
        block.querySelector(".swipe-nav").hidden = track.scrollWidth <= track.clientWidth + 4;
      });
    }
    window.addEventListener("resize", function () {
      if (caseDialog.open) updateSwipeNav();
    });

    function openCase(slug) {
      var tpl = document.getElementById("case-" + slug);
      if (!tpl) return;
      caseBody.innerHTML = "";
      caseBody.appendChild(tpl.content.cloneNode(true));
      caseDialog.dataset.theme = tpl.dataset.theme;
      caseDialog.scrollTop = 0;
      if (!caseDialog.open) caseDialog.showModal();
      document.documentElement.classList.add("case-open");
      updateSwipeNav();
      caseBody.querySelectorAll("video").forEach(function (v) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    }

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-case]");
      if (trigger) { openCase(trigger.dataset.case); return; }
      var btn = e.target.closest(".swipe-btn");
      if (btn) {
        var track = btn.closest(".case-block").querySelector(".swipe");
        track.scrollBy({ left: track.clientWidth * 0.8 * Number(btn.dataset.dir), behavior: "smooth" });
      }
    });
    caseDialog.querySelector(".case-close").addEventListener("click", function () { caseDialog.close(); });
    caseDialog.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) caseDialog.close();
    });
    caseDialog.addEventListener("close", function () {
      document.documentElement.classList.remove("case-open");
      caseBody.innerHTML = "";
    });
  }
})();

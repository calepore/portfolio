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

  // Aparición al hacer scroll, con las piezas de cada grilla escalonadas
  var reveal = document.querySelectorAll("[data-reveal]");
  reveal.forEach(function (el) {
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

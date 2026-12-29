/* Игровой логопед — новая главная: мягкие интеракции.
   Шапка, этапы речи, нижняя кнопка на телефоне. Логика продукта не тронута. */
(function () {
  "use strict";
  var d = document;
  var reduce = false;
  try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* 1. Шапка: тень и плотный фон после прокрутки */
  var header = d.querySelector("body > header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", (window.scrollY || d.documentElement.scrollTop || 0) > 6);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. «Как растёт речь»: активный этап подсвечивает свой столбик и облачко */
  var strip = d.querySelector(".clayStrip");
  if (strip) {
    var steps = [].slice.call(strip.querySelectorAll(".rd-step"));
    var tags = [].slice.call(strip.querySelectorAll(".clayStrip-tag"));
    if (steps.length) {
      var idx = 0, timer = null, seen = false;
      var select = function (i) {
        idx = ((i % steps.length) + steps.length) % steps.length;
        steps.forEach(function (s, k) {
          s.classList.toggle("is-on", k === idx);
          s.setAttribute("aria-pressed", k === idx ? "true" : "false");
        });
        tags.forEach(function (t, k) { t.classList.toggle("on", k === idx); });
      };
      var restart = function () {
        if (timer) clearInterval(timer);
        timer = setInterval(function () { select(idx + 1); }, 2800);
      };
      steps.forEach(function (s, i) {
        s.addEventListener("click", function () { select(i); if (seen && !reduce) restart(); });
      });
      select(0);
      if (!reduce) {
        var start = function () {
          if (seen) return;
          seen = true;
          setTimeout(function () { select(0); restart(); }, 4400);
        };
        if ("IntersectionObserver" in window) {
          var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } });
          }, { threshold: 0.3 });
          io.observe(strip);
        } else { start(); }
      }
    }
  }

  /* 3. Нижняя кнопка на телефоне: после первого экрана, до бесплатных игр */
  var mbar = d.querySelector(".mbar");
  var hero = d.querySelector(".rd-hero");
  var free = d.getElementById("free");
  if (mbar && hero && free) {
    var upd = function () {
      if (window.innerWidth > 740) { mbar.classList.remove("rd-on"); return; }
      var vh = window.innerHeight;
      var r1 = hero.getBoundingClientRect();
      var r2 = free.getBoundingClientRect();
      var on = r1.bottom < vh * 0.45 && r2.top > vh * 0.62;
      mbar.classList.toggle("rd-on", on);
    };
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  }
})();

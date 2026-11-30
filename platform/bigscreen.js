/* Подсказка про большой экран: только при запуске игры (lesson.html), на телефоне, один раз за посещение. */
(function () {
  var phone = /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent) || window.innerWidth < 600;
  var seen = false;
  try { seen = !!sessionStorage.getItem("big_ok"); } catch (e) {}
  if (!phone || seen) return;
  var st = document.createElement("style");
  st.textContent = "#iglbig{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;background:linear-gradient(160deg,#faf5eb,#f9e4d5 55%,#dfeee9);text-align:center;font-family:Nunito,system-ui,sans-serif;color:#193449}" +
    "#iglbig>div{max-width:400px;margin:auto}#iglbig i{display:block;font-style:normal;font-size:64px;line-height:1;margin-bottom:12px}" +
    "#iglbig h2{margin:0 0 14px;font-size:clamp(25px,7vw,32px);line-height:1.2}#iglbig p{margin:0 0 22px;font-size:17px;line-height:1.55;color:#4f6475}" +
    "#iglbig button{border:0;border-radius:999px;background:#1d726a;color:#fff;padding:14px 26px;font:800 17px Nunito,system-ui,sans-serif;cursor:pointer}" +
    "#iglbig small{display:block;margin-top:14px;font-size:14px;color:#4f6475}";
  document.head.appendChild(st);
  var d = document.createElement("div");
  d.id = "iglbig";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.innerHTML = "<div><i>💻</i><h2>Игры сделаны<br>для компьютера</h2><p>Заниматься удобнее на&nbsp;<b>компьютере или планшете</b>. На&nbsp;телефоне игры могут отображаться некорректно.</p><button type=\"button\">Посмотреть с&nbsp;телефона</button><small>Для занятий с&nbsp;ребёнком откройте сайт на&nbsp;компьютере</small></div>";
  document.body.appendChild(d);
  d.querySelector("button").addEventListener("click", function () {
    d.remove();
    try { sessionStorage.setItem("big_ok", "1"); } catch (e) {}
  });
})();

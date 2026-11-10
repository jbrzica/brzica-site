(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var body = document.body, docL = [];
  function setInert(on) { $$("main, footer").forEach(function (el) { el.inert = on; }); }
  function onKey(fn) { document.addEventListener("keydown", fn); docL.push(fn); }

  function init() {
  docL.splice(0).forEach(function (f) { document.removeEventListener("keydown", f); });
  var vd = document.querySelector(".vid video");
  if (vd && window.matchMedia) {
    if (matchMedia("(max-width: 700px)").matches) { vd.querySelector("source").src = "/images/video/intro-m.mp4"; vd.load(); }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { vd.removeAttribute("autoplay"); vd.pause(); }
    else { var pl = vd.play(); if (pl && pl.catch) pl.catch(function () {}); }
  }

  // --- izbornik preko cijelog ekrana -----------------------------------
  var btn = $("#menubtn"), ovl = $("#ovl");
  function setMenu(open) {
    ovl.hidden = !open; ovl.classList.toggle("on", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? btn.dataset.close : btn.dataset.open;
    body.classList.toggle("noscroll", open);
    setInert(open);
    if (open) ovl.focus(); else btn.focus();
  }
  btn.addEventListener("click", function () { setMenu(ovl.hidden); });
  $$("#ovl a").forEach(function (a) { a.addEventListener("click", function () { if (!ovl.hidden) setMenu(false); }); });
  onKey(function (e) { if (e.key === "Escape" && !ovl.hidden) setMenu(false); });

  // --- galerija preko cijelog ekrana (samo na glavnoj stranici) -------
  var lb = $("#lb");
  if (lb) {
    var items = $$(".ph"), li = $("#li"), cur = 0, startX = 0, opener = null;
    var show = function (i) {
      cur = (i + items.length) % items.length;
      var img = items[cur].querySelector("img");
      li.src = img.dataset.full || img.src;
      li.alt = img.alt;
    };
    var open = function (i) {
      opener = document.activeElement; show(i);
      lb.hidden = false; lb.classList.add("on"); body.classList.add("noscroll"); setInert(true);
      $("#lx").focus();
    };
    var close = function () {
      lb.classList.remove("on"); lb.hidden = true; body.classList.remove("noscroll"); setInert(false);
      if (opener) opener.focus();
    };
    items.forEach(function (b, i) { b.addEventListener("click", function () { open(i); }); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.id === "lx") close(); });
    $("#lp").addEventListener("click", function () { show(cur - 1); });
    $("#ln").addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
    onKey(function (e) {
      if (!lb.classList.contains("on")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "Tab") {
        var f = $$("#lb button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // --- kontakt forma (samo na stranici Kontakt) -------------------------
  var form = $("#f");
  if (form) {
    var status = $("#fs");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements._gotcha.value) return;
      var d = form.dataset, fd = new FormData(form), ak = form.elements.access_key;
      fd.delete("_gotcha");
      fd.set("_subject", d.subject + fd.get("name"));
      fd.set("subject", d.subject + fd.get("name"));
      if (d.endpoint && (!ak || ak.value)) {
        fetch(d.endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); status.textContent = d.ok; })
          .catch(function () { status.textContent = d.err; });
      } else if (d.mail) {
        var text = "";
        fd.forEach(function (v, k) { if (k.charAt(0) !== "_" && k !== "subject" && k !== "from_name" && k !== "access_key" && v) text += k + ": " + v + "\n"; });
        location.href = "mailto:" + d.mail + "?subject=" + encodeURIComponent(d.subject + fd.get("name")) + "&body=" + encodeURIComponent(text);
      } else {
        status.textContent = d.off;
      }
    });
  }
  }
  init();

  // --- promjena jezika bez osvježavanja i bez skoka na vrh ---------------
  var META = ["meta[name=description]", "meta[property='og:title']", "meta[property='og:description']", "meta[property='og:url']", "meta[property='og:locale']", "meta[property='og:locale:alternate']", "link[rel=canonical]"];
  function swap(url, push) {
    var y = window.scrollY, root = document.documentElement;
    fetch(url, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, "text/html");
      document.title = d.title; root.lang = d.documentElement.lang;
      META.forEach(function (sel) {
        var o = document.querySelector(sel), n = d.querySelector(sel);
        if (o && n) { if (o.hasAttribute("content")) o.setAttribute("content", n.getAttribute("content")); if (o.hasAttribute("href")) o.setAttribute("href", n.getAttribute("href")); }
      });
      Array.prototype.slice.call(d.body.querySelectorAll("script")).forEach(function (sc) { sc.remove(); });
      var keep = document.querySelector("body > script");
      body.className = d.body.className;
      body.innerHTML = d.body.innerHTML;
      if (keep) body.appendChild(keep);
      root.style.scrollBehavior = "auto"; window.scrollTo(0, y); root.style.scrollBehavior = "";
      if (push) history.pushState({}, "", url);
      init();
    }).catch(function () { location.href = url; });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("#lang");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); swap(a.href, true);
  });
  window.addEventListener("popstate", function () { swap(location.href, false); });
})();

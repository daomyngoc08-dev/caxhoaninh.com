/* Hướng dẫn TTHC — Công an xã Bảo Thuận */
(function () {
  "use strict";

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  /* ---- Mở sẵn + cuộn tới câu hỏi khi vào trang kèm #id (từ ô tìm kiếm trang chủ) ---- */
  if (location.hash.length > 1) {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.tagName === "DETAILS") {
      target.open = true;
      window.addEventListener("load", function () {
        setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "center" }); }, 50);
      });
    }
  }

  /* ---- Cỡ chữ (3 mức) ---- */
  var root = document.documentElement;
  var fs = parseInt(store("tthc-fs") || "0", 10) || 0;
  function applyFs() { root.classList.remove("fs-1", "fs-2"); if (fs) root.classList.add("fs-" + fs); }
  applyFs();
  document.querySelectorAll("[data-font]").forEach(function (b) {
    b.addEventListener("click", function () { fs = (fs + 1) % 3; applyFs(); store("tthc-fs", String(fs)); });
  });

  /* ---- Thẻ (tab) cách làm ---- */
  var tablist = document.querySelector("[role=tablist]");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll("[role=tab]"));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!n) return;
        e.preventDefault();
        var nt = tabs[(i + n + tabs.length) % tabs.length];
        select(nt); nt.focus();
      });
    });
    document.querySelectorAll("[data-switch-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        var target = document.getElementById(b.getAttribute("data-switch-tab"));
        if (!target) return;
        select(target);
        tablist.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* ---- Danh mục hồ sơ: ghi nhớ ô đã đánh dấu trên máy ---- */
  document.querySelectorAll("input[data-save]").forEach(function (cb) {
    var k = "tthc-" + cb.getAttribute("data-save");
    cb.checked = store(k) === "1";
    cb.addEventListener("change", function () { store(k, cb.checked ? "1" : null); });
  });

  /* ---- In, sao chép đường dẫn ---- */
  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });
  function pageUrl() { return location.href.split("#")[0]; }

  /* ---- Chia sẻ đường dẫn: dùng khung chia sẻ của máy nếu có, không thì hiện menu Copy/Email/Facebook ---- */
  var shareMenu = null, shareMenuFor = null;
  function closeShareMenu() { if (shareMenu) { shareMenu.remove(); shareMenu = null; shareMenuFor = null; } }
  document.addEventListener("click", function (e) { if (shareMenu && !shareMenu.contains(e.target) && !(shareMenuFor && shareMenuFor.contains(e.target))) closeShareMenu(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeShareMenu(); });

  function openShareMenu(btn, url, title) {
    if (shareMenuFor === btn) { closeShareMenu(); return; }
    closeShareMenu();
    var m = document.createElement("div");
    m.className = "sharemenu";
    m.innerHTML =
      '<button type="button" data-k="copy">' + linkSvg() + '<span>Sao chép đường dẫn</span></button>' +
      '<a data-k="mail" href="mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(title + "\n" + url) + '">' + mailSvg() + '<span>Gửi email</span></a>' +
      '<a data-k="fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">' + chatSvg() + '<span>Facebook / Messenger</span></a>';
    m.querySelector('[data-k="copy"]').addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { closeShareMenu(); }, function () { prompt("Sao chép đường dẫn:", url); closeShareMenu(); });
      else { prompt("Sao chép đường dẫn:", url); closeShareMenu(); }
    });
    btn.insertAdjacentElement("afterend", m);
    shareMenu = m; shareMenuFor = btn;
  }
  function linkSvg() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>'; }
  function mailSvg() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/></svg>'; }
  function chatSvg() { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg>'; }

  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = pageUrl();
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
      } else {
        openShareMenu(b, url, document.title);
      }
    });
  });

  /* ---- Mã QR của trang: hiển thị + tải ảnh PNG ---- */
  var qrLogo = new Image();
  var segs = location.pathname.split("/").filter(Boolean);
  qrLogo.src = (segs.length > 0 ? "../" : "") + "assets/logo-cand.webp";
  window.addEventListener("load", function () {
    var box = document.querySelector("[data-qr]");
    if (!box || typeof qrcode !== "function") return;
    var q = qrcode(0, "M");
    q.addData(pageUrl());
    q.make();
    box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });

    var dlBtn = document.querySelector("[data-qr-dl]");
    if (!dlBtn) return;
    dlBtn.addEventListener("click", function () {
      var n = q.getModuleCount(), qrSize = 640, cell = qrSize / (n + 4);
      var pad = 50, W = 740;
      var c = document.createElement("canvas");
      var ctx = c.getContext("2d");
      var LOGO_H = qrLogo.complete && qrLogo.naturalWidth ? 110 : 0;
      var H = LOGO_H + 140 + qrSize + 80;
      c.width = W; c.height = H;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#A50E24"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
      var y0off = 20;
      if (LOGO_H) { var lw0 = 130, lh0 = lw0 * qrLogo.naturalHeight / qrLogo.naturalWidth; ctx.drawImage(qrLogo, (W - lw0) / 2, y0off, lw0, lh0); y0off += LOGO_H; }
      ctx.textAlign = "center";
      ctx.font = "800 30px 'Be Vietnam Pro', Arial, sans-serif"; ctx.fillStyle = "#A50E24";
      ctx.fillText("CÔNG AN XÃ HÒA NINH", W / 2, y0off + 36);
      var x0 = (W - qrSize) / 2, y0 = y0off + 64;
      ctx.fillStyle = "#000";
      for (var r = 0; r < n; r++) for (var col = 0; col < n; col++) {
        if (q.isDark(r, col)) ctx.fillRect(Math.floor(x0 + (col + 2) * cell), Math.floor(y0 + (r + 2) * cell), Math.ceil(cell), Math.ceil(cell));
      }
      ctx.font = "400 20px Arial, sans-serif"; ctx.fillStyle = "#4A525C";
      ctx.fillText(pageUrl(), W / 2, y0 + qrSize + 40);
      var a = document.createElement("a");
      a.download = "QR-" + (location.pathname.replace(/\/+$/, "").split("/").pop() || "trang-chu") + ".png";
      a.href = c.toDataURL("image/png");
      a.click();
    });
  });

  /* ---- Mục lục dính: tô sáng mục đang xem ---- */
  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length) {
    var secs = [];
    tocLinks.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el) secs.push({ el: el, a: a });
    });
    var current = null, ticking = false;
    function update() {
      ticking = false;
      var pick = null;
      secs.forEach(function (s) { if (s.el.getBoundingClientRect().top < 140) pick = s; });
      if (pick === current) return;
      if (current) current.a.classList.remove("on");
      current = pick;
      if (pick) {
        pick.a.classList.add("on");
        var bar = pick.a.parentNode;
        bar.scrollLeft = pick.a.offsetLeft - bar.clientWidth / 2 + pick.a.clientWidth / 2;
      }
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---- Xem ảnh phóng to (lightbox): lướt trái/phải, phím mũi tên, Esc ---- */
  var lbBtns = document.querySelectorAll("[data-lb]");
  if (lbBtns.length) {
    var lb = document.createElement("div");
    lb.className = "lb"; lb.hidden = true;
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Xem ảnh");
    var arrowSvg = function (d) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };
    lb.innerHTML = '<div class="lb-top"><span class="lb-count"></span><button type="button" class="lb-close" aria-label="Đóng">×</button></div>' +
      '<div class="lb-stage"><button type="button" class="lb-nav lb-prev" aria-label="Ảnh trước">' + arrowSvg("M15 6l-6 6 6 6") + '</button>' +
      '<img alt=""><button type="button" class="lb-nav lb-next" aria-label="Ảnh sau">' + arrowSvg("M9 6l6 6-6 6") + '</button></div>' +
      '<div class="lb-cap"></div>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lb-cap"), lbCount = lb.querySelector(".lb-count");
    var set = [], pos = 0, lastFocus = null;
    function show() {
      var fig = set[pos], img = fig.querySelector("img"), src = fig.querySelector(".shot-src");
      lbImg.src = img.src; lbImg.alt = img.alt;
      lbCap.innerHTML = "";
      lbCap.appendChild(document.createTextNode(img.alt));
      if (src) { var sm = document.createElement("small"); sm.textContent = src.textContent; lbCap.appendChild(sm); }
      lbCount.textContent = "Ảnh " + (pos + 1) + " / " + set.length;
    }
    function open(btn) {
      var gal = btn.closest("[data-gallery]");
      set = Array.prototype.slice.call(gal.querySelectorAll("figure"));
      pos = set.indexOf(btn.closest("figure"));
      lastFocus = btn; show(); lb.hidden = false;
      document.body.style.overflow = "hidden";
      lb.querySelector(".lb-close").focus();
    }
    function close() { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
    function go(n) { pos = (pos + n + set.length) % set.length; show(); }
    lbBtns.forEach(function (b) { b.addEventListener("click", function () { open(b); }); });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-prev").addEventListener("click", function () { go(-1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { go(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lb-stage")) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---- Nút lên đầu trang ---- */
  var toTop = document.querySelector("[data-totop]");
  if (toTop) {
    window.addEventListener("scroll", function () { toTop.hidden = window.scrollY < 600; }, { passive: true });
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---- Tìm kiếm trên trang chủ ---- */
  var input = document.getElementById("tim");
  if (input) {
    var tiles = document.querySelectorAll(".tile");
    var empty = document.getElementById("tim-rong");
    function norm(s) {
      return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
    }
    var data = [];
    tiles.forEach(function (t) { data.push(norm(t.getAttribute("data-search"))); });
    var faqData = [];
    try { faqData = JSON.parse(input.getAttribute("data-faq") || "[]"); } catch (e) { faqData = []; }
    var faqNorm = faqData.map(function (f) { return norm(f.q); });
    var portals = document.querySelector(".portals");
    var quick = document.querySelector(".quick");
    var qrHome = document.querySelector(".share");
    var count = document.createElement("p");
    count.className = "search-count";
    count.hidden = true;
    var label = input.closest("label");
    label.insertAdjacentElement("afterend", count);
    // Gắn thẳng vào <body> (position: fixed) thay vì bên trong khối hero, vì khối hero
    // có overflow:hidden (dùng cho hoạ tiết nền) nên dropdown tuyệt đối sẽ bị cắt mất nếu
    // nằm bên trong đó.
    var sug = document.createElement("div");
    sug.className = "search-suggest";
    sug.hidden = true;
    document.body.appendChild(sug);
    function placeSug() {
      var r = input.getBoundingClientRect();
      sug.style.top = (r.bottom + 8) + "px";
      sug.style.left = r.left + "px";
      sug.style.width = r.width + "px";
    }

    function closeSug() { sug.hidden = true; }
    document.addEventListener("click", function (e) { if (!label.contains(e.target) && !sug.contains(e.target)) closeSug(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSug(); });
    window.addEventListener("scroll", function () { if (!sug.hidden) placeSug(); }, { passive: true });
    window.addEventListener("resize", function () { if (!sug.hidden) placeSug(); });

    input.addEventListener("input", function () {
      var raw = input.value.trim();
      var words = norm(raw).split(/\s+/).filter(Boolean);
      var searching = words.length > 0;
      var matchAll = data.map(function (d) { return words.every(function (w) { return d.indexOf(w) !== -1; }); });
      // Không có kết quả khớp đủ mọi từ: nới ra khớp gần giống (chỉ cần trùng 1 từ, hoặc gần đúng 1 ký tự)
      var matches = matchAll;
      if (words.length && !matchAll.some(Boolean)) {
        matches = data.map(function (d) {
          return words.some(function (w) {
            if (d.indexOf(w) !== -1) return true;
            return d.split(/\s+/).some(function (token) { return closeEnough(token, w); });
          });
        });
      }
      var shown = 0;
      var matchedTiles = [];
      tiles.forEach(function (t, i) { t.hidden = !matches[i]; if (matches[i]) { shown++; matchedTiles.push(t); } });
      document.querySelectorAll(".group").forEach(function (g) {
        g.hidden = !g.querySelector(".tile:not([hidden])");
      });
      empty.hidden = !searching || shown > 0;
      if (portals) portals.hidden = searching;
      if (quick) quick.hidden = searching;
      if (qrHome) qrHome.hidden = searching;
      count.hidden = !searching || shown === 0;
      if (searching && shown > 0) count.textContent = "Tìm thấy " + shown + " thủ tục phù hợp — bấm vào kết quả bên dưới:";

      var matchedFaq = [];
      if (searching) {
        faqNorm.forEach(function (d, i) {
          if (words.every(function (w) { return d.indexOf(w) !== -1; })) matchedFaq.push(faqData[i]);
        });
      }

      if (!searching || (!matchedTiles.length && !matchedFaq.length)) { closeSug(); return; }
      sug.innerHTML = "";
      matchedTiles.slice(0, 6).forEach(function (t) {
        var a = document.createElement("a");
        a.href = t.getAttribute("href");
        a.innerHTML = '<span class="ss-ic">' + t.querySelector(".tile-ic").innerHTML + '</span><span class="ss-name">' + t.querySelector(".tile-name").textContent + "</span>";
        sug.appendChild(a);
      });
      if (matchedFaq.length) {
        var lbl = document.createElement("div");
        lbl.className = "ss-label";
        lbl.textContent = "Câu hỏi liên quan";
        sug.appendChild(lbl);
        matchedFaq.slice(0, 5).forEach(function (f) {
          var a = document.createElement("a");
          a.className = "ss-faq";
          a.href = "hoi-dap/#" + f.id;
          a.innerHTML = '<span class="ss-ic ss-ic-faq">' + chatSvg() + '</span><span class="ss-name">' + f.q + "</span>";
          sug.appendChild(a);
        });
      }
      placeSug();
      sug.hidden = false;
    });
    input.addEventListener("focus", function () { if (sug.innerHTML && input.value.trim()) { placeSug(); sug.hidden = false; } });
    function closeEnough(a, b) {
      if (Math.abs(a.length - b.length) > 2 || Math.min(a.length, b.length) < 3) return false;
      var la = a.length, lb = b.length, d = [];
      for (var i = 0; i <= la; i++) d[i] = [i];
      for (var j = 0; j <= lb; j++) d[0][j] = j;
      for (i = 1; i <= la; i++) for (j = 1; j <= lb; j++) {
        d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
      }
      return d[la][lb] <= 1;
    }
  }
})();

/* Trang in mã QR — mỗi thủ tục một mã */
(function () {
  "use strict";
  var grid = document.getElementById("qr-grid");
  var items = JSON.parse(grid.getAttribute("data-items"));
  var baseInput = document.getElementById("base");
  var perpage = document.getElementById("perpage");
  var warn = document.getElementById("qr-warn");
  var logoUrl = grid.getAttribute("data-logo");
  var logo = new Image(); logo.src = logoUrl;

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  // Địa chỉ gốc của trang web: mặc định suy ra từ địa chỉ trang này (bỏ "ma-qr/")
  var auto = /^https?:/.test(location.protocol) ? location.href.split("#")[0].split("?")[0].replace(/ma-qr\/(index\.html)?$/, "") : "";
  baseInput.value = store("tthc-qr-base") || auto;

  function base() {
    var b = baseInput.value.trim();
    if (b && !/\/$/.test(b)) b += "/";
    return b;
  }

  function qrSvg(url) {
    var q = qrcode(0, "M");
    q.addData(url);
    q.make();
    return { svg: q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }), q: q };
  }

  function render() {
    var b = base();
    warn.hidden = !!b && /^https?:\/\//.test(b) && !/^https?:\/\/(localhost|127\.)/.test(b);
    grid.innerHTML = "";
    items.forEach(function (it, i) {
      var url = (b || "https://…/") + it.path;
      var card = document.createElement("div");
      card.className = "qrcard";
      card.innerHTML =
        '<div class="qc-top"><img src="' + logoUrl + '" alt=""><div class="qc-head">Công an xã Bảo Thuận<br>Hướng dẫn thủ tục hành chính</div></div>' +
        '<div class="qc-scan">Quét mã để xem hướng dẫn chi tiết</div>' +
        '<div class="qc-qr"></div>' +
        (it.so ? '<div class="qc-no">THỦ TỤC ' + it.so + "</div>" : "") +
        '<div class="qc-name"></div>' +
        '<div class="qc-url"></div>' +
        '<div class="qc-tools"><label><input type="checkbox" checked> In mã này</label><button type="button">Tải ảnh</button></div>';
      card.querySelector(".qc-name").textContent = it.ten;
      card.querySelector(".qc-url").textContent = url;
      var r = qrSvg(url);
      card.querySelector(".qc-qr").innerHTML = r.svg;
      var cb = card.querySelector("input");
      cb.addEventListener("change", function () { card.classList.toggle("off", !cb.checked); });
      card.querySelector("button").addEventListener("click", function () { downloadPng(r.q, it, url); });
      grid.appendChild(card);
    });
  }

  function wrapText(ctx, text, maxW) {
    var words = text.split(" "), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else { line = t; }
    });
    if (line) lines.push(line);
    return lines;
  }

  function downloadPng(q, it, url) {
    var W = 900, pad = 50, n = q.getModuleCount(), qrSize = 640, cell = qrSize / (n + 4);
    var c = document.createElement("canvas");
    var ctx = c.getContext("2d");
    ctx.font = "800 46px 'Be Vietnam Pro', Arial, sans-serif";
    var nameLines = wrapText(ctx, it.ten, W - pad * 2);
    var LOGO_H = logo.complete && logo.naturalWidth ? 120 : 0;
    var H = LOGO_H + 170 + qrSize + 40 + (it.so ? 60 : 0) + nameLines.length * 58 + 70;
    c.width = W; c.height = H;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#A50E24"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, W - 10, H - 10);
    if (LOGO_H) { var lw0 = 150, lh0 = lw0 * logo.naturalHeight / logo.naturalWidth; ctx.drawImage(logo, (W - lw0) / 2, 30, lw0, lh0); ctx.translate(0, LOGO_H); }
    ctx.textAlign = "center"; ctx.fillStyle = "#A50E24";
    ctx.font = "800 36px 'Be Vietnam Pro', Arial, sans-serif";
    ctx.fillText("CÔNG AN XÃ BẢO THUẬN", W / 2, 70);
    ctx.font = "600 26px 'Be Vietnam Pro', Arial, sans-serif"; ctx.fillStyle = "#4A525C";
    ctx.fillText("Quét mã để xem hướng dẫn thủ tục hành chính", W / 2, 120);
    var x0 = (W - qrSize) / 2, y0 = 150;
    ctx.fillStyle = "#000";
    for (var r = 0; r < n; r++) for (var col = 0; col < n; col++) {
      if (q.isDark(r, col)) ctx.fillRect(Math.floor(x0 + (col + 2) * cell), Math.floor(y0 + (r + 2) * cell), Math.ceil(cell), Math.ceil(cell));
    }
    var y = y0 + qrSize + 40;
    if (it.so) {
      ctx.fillStyle = "#A50E24";
      var label = "THỦ TỤC " + it.so;
      ctx.font = "800 28px 'Be Vietnam Pro', Arial, sans-serif";
      var lw = ctx.measureText(label).width + 40;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W / 2 - lw / 2, y - 6, lw, 46, 23); else ctx.rect(W / 2 - lw / 2, y - 6, lw, 46);
      ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillText(label, W / 2, y + 27);
      y += 60;
    }
    ctx.fillStyle = "#1B1F24"; ctx.font = "800 46px 'Be Vietnam Pro', Arial, sans-serif";
    nameLines.forEach(function (l) { y += 50; ctx.fillText(l, W / 2, y); y += 8; });
    ctx.font = "400 22px Arial, sans-serif"; ctx.fillStyle = "#4A525C";
    ctx.fillText(url, W / 2, H - LOGO_H - 30);
    var a = document.createElement("a");
    a.download = "QR-" + (it.so ? "thu-tuc-" + it.so + "-" : "") + (it.path.replace(/\/$/, "") || "trang-chu") + ".png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function applyPer() {
    document.body.classList.remove("per-4", "per-6", "per-12");
    document.body.classList.add("per-" + perpage.value);
  }

  baseInput.addEventListener("change", function () { store("tthc-qr-base", baseInput.value.trim()); render(); });
  perpage.addEventListener("change", applyPer);
  document.getElementById("chon-het").addEventListener("click", function () {
    grid.querySelectorAll("input").forEach(function (cb) { cb.checked = true; cb.dispatchEvent(new Event("change")); });
  });
  document.getElementById("bo-chon").addEventListener("click", function () {
    grid.querySelectorAll("input").forEach(function (cb) { cb.checked = false; cb.dispatchEvent(new Event("change")); });
  });
  document.getElementById("in-qr").addEventListener("click", function () {
    if (!base()) { alert("Hãy nhập địa chỉ trang web trước khi in."); baseInput.focus(); return; }
    window.print();
  });

  applyPer();
  render();
})();

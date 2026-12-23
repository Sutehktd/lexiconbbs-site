(function () {
  const root = document.getElementById("board-list");
  const status = document.getElementById("board-status");
  if (!root) return;

  function addr(board) {
    return board.host + ":" + board.port;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderBoard(board) {
    const address = addr(board);
    const features = (board.features || [])
      .map(function (item) {
        return '<span class="badge cyan">' + escapeHtml(item) + "</span>";
      })
      .join(" ");
    const shot = board.screenshot
      ? '<figure class="shot board-shot">' +
        '<button type="button" class="shot-open" data-lightbox="' +
        escapeHtml(board.screenshot) +
        '" data-caption="' +
        escapeHtml(board.screenshotAlt || board.name) +
        '">' +
        '<img src="' +
        escapeHtml(board.screenshot) +
        '" alt="' +
        escapeHtml(board.screenshotAlt || board.name) +
        '">' +
        "</button>" +
        "<figcaption>" +
        escapeHtml(board.screenshotAlt || board.name) +
        "</figcaption></figure>"
      : "";

    return (
      '<article class="card connect-card" id="' +
      escapeHtml(board.id) +
      '">' +
      '<div class="btn-row" style="margin-bottom:10px">' +
      (board.flagship ? '<span class="badge mint">Flagship</span>' : "") +
      '<span class="badge">' +
      escapeHtml(board.software || "BBS") +
      "</span>" +
      '<span class="badge cyan">' +
      escapeHtml(board.status || "listed") +
      "</span>" +
      "</div>" +
      "<h3>" +
      escapeHtml(board.name) +
      "</h3>" +
      '<p class="muted">Sysop: ' +
      escapeHtml(board.sysop || "Unknown") +
      "</p>" +
      "<p>" +
      escapeHtml(board.summary || "") +
      "</p>" +
      '<div class="addr"><code>' +
      escapeHtml(address) +
      '</code><button type="button" class="btn" data-copy="' +
      escapeHtml(address) +
      '">Copy address</button></div>' +
      '<div class="btn-row">' +
      '<a class="btn primary" href="telnet://' +
      escapeHtml(address) +
      '">Open telnet://</a>' +
      '<a class="btn" href="terminal.html?board=' +
      encodeURIComponent(board.terminal || board.id) +
      '">Open in Terminal</a>' +
      "</div>" +
      '<p style="margin-top:12px">' +
      features +
      "</p>" +
      shot +
      "</article>"
    );
  }

  fetch("data/boards.json", { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      const boards = data.boards || [];
      root.innerHTML = boards.map(renderBoard).join("");
      if (status) {
        status.textContent =
          boards.length +
          " board" +
          (boards.length === 1 ? "" : "s") +
          " listed" +
          (data.updated ? " · updated " + data.updated : "");
      }
      root.querySelectorAll("[data-copy]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          const value = btn.getAttribute("data-copy") || "";
          try {
            await navigator.clipboard.writeText(value);
            const original = btn.textContent;
            btn.textContent = "Copied";
            setTimeout(function () {
              btn.textContent = original;
            }, 1400);
          } catch (err) {
            window.prompt("Copy this address:", value);
          }
        });
      });
      root.querySelectorAll("[data-lightbox]").forEach(function (el) {
        el.addEventListener("click", function () {
          const lightbox = document.getElementById("lightbox");
          const lightboxImg = document.getElementById("lightbox-image");
          const lightboxCap = document.getElementById("lightbox-caption");
          if (!lightbox || !lightboxImg) return;
          const img = el.querySelector("img");
          lightboxImg.hidden = false;
          lightboxImg.src = el.getAttribute("data-lightbox");
          lightboxImg.alt = img ? img.alt : "";
          if (lightboxCap) lightboxCap.textContent = el.getAttribute("data-caption") || "";
          lightbox.classList.add("open");
          lightbox.setAttribute("aria-hidden", "false");
        });
      });
    })
    .catch(function (err) {
      if (status) status.textContent = "Could not load data/boards.json.";
      root.innerHTML =
        '<article class="card"><p>The board directory could not be loaded. Check that <code>data/boards.json</code> is published with the site.</p></article>';
      console.error(err);
    });
})();

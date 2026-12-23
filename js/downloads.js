(function () {
  const root = document.getElementById("download-list");
  const status = document.getElementById("download-status");
  if (!root) return;

  const RELEASES_URL = "https://api.github.com/repos/Sutehktd/lexiconbbs-site/releases";

  const FALLBACK = [
    {
      tag_name: "ultinode-v0.28.11",
      name: "UltiNode v0.28.11 (Build 229)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultinode-v0.28.11",
      published_at: "2026-12-23T14:04:47Z",
      body: "100% 6502 assembly BBS for the Commodore 64 Ultimate. Adds yellow INC <n> upload badge in the wait screen STATS box, Incoming (<n> waiting) in Maintenance > Files, and the v0.28.10 Telnet BINARY transfer fix.",
      assets: [
        {
          name: "ultinode-v0.28.11.d81",
          size: 819200,
          browser_download_url:
            "https://github.com/Sutehktd/lexiconbbs-site/releases/download/ultinode-v0.28.11/ultinode-v0.28.11.d81",
        },
      ],
    },
    {
      tag_name: "ultilink-c64-v1.0.2",
      name: "UltiLink for C64 v1.0.2",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-c64-v1.0.2",
      published_at: "2026-12-23T14:04:49Z",
      body: "6502 PETSCII & ASCII/ANSI terminal for the Commodore 64 Ultimate (direct TCP) and standard C64 with SwiftLink/Turbo232, User Port, or UP9600 modem. 40/80-column, 30-entry phonebook, REU scrollback/capture, XMODEM/YMODEM/ZMODEM/Punter.",
      assets: [
        {
          name: "ultilink-v1.0.2.d64",
          size: 174848,
          browser_download_url:
            "https://github.com/Sutehktd/lexiconbbs-site/releases/download/ultilink-c64-v1.0.2/ultilink-v1.0.2.d64",
        },
        {
          name: "ultilink-v1.0.2.zip",
          size: 49890,
          browser_download_url:
            "https://github.com/Sutehktd/lexiconbbs-site/releases/download/ultilink-c64-v1.0.2/ultilink-v1.0.2.zip",
        },
      ],
    },
  ];

  const PRODUCTS = [
    {
      key: "ultinode",
      prefix: "ultinode-",
      title: "UltiNode",
      subtitle: "C64 Ultimate BBS",
      page: "ultinode.html",
    },
    {
      key: "ultilink-c64",
      prefix: "ultilink-c64-",
      title: "UltiLink for C64",
      subtitle: "6502 terminal",
      page: "ultilink.html",
    },
    {
      key: "ultilink-mac",
      prefix: "ultilink-mac-",
      title: "UltiLink for macOS",
      subtitle: "Unsigned Beta",
      page: "ultilink.html",
    },
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatSize(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function formatDate(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function versionFromTag(tag, prefix) {
    return String(tag || "").slice(prefix.length) || tag;
  }

  function latestFor(releases, prefix) {
    return (releases || []).find(function (rel) {
      return rel && !rel.draft && String(rel.tag_name || "").indexOf(prefix) === 0;
    });
  }

  function renderReleaseCard(product, release, source) {
    const version = versionFromTag(release.tag_name, product.prefix);
    const assets = (release.assets || [])
      .map(function (asset) {
        return (
          '<div class="asset"><span>' +
          escapeHtml(asset.name) +
          " · " +
          escapeHtml(formatSize(asset.size)) +
          '</span><a class="btn primary" href="' +
          escapeHtml(asset.browser_download_url) +
          '">Download</a></div>'
        );
      })
      .join("");

    return (
      '<article class="card" id="' +
      escapeHtml(product.key) +
      '">' +
      '<div class="btn-row" style="margin-bottom:10px">' +
      '<span class="badge mint">' +
      escapeHtml(version) +
      "</span>" +
      '<span class="badge">' +
      escapeHtml(product.subtitle) +
      "</span>" +
      (source === "fallback" ? '<span class="badge yellow">Offline fallback</span>' : "") +
      "</div>" +
      "<h3>" +
      escapeHtml(product.title) +
      "</h3>" +
      '<p class="muted">' +
      escapeHtml(release.name || release.tag_name) +
      (release.published_at ? " · " + escapeHtml(formatDate(release.published_at)) : "") +
      "</p>" +
      '<p class="release-notes">' +
      escapeHtml(release.body || "No release notes provided.") +
      "</p>" +
      '<div class="asset-list">' +
      (assets || '<p class="muted">No files attached to this release yet.</p>') +
      "</div>" +
      '<p style="margin-top:12px"><a href="' +
      escapeHtml(release.html_url) +
      '">View release on GitHub</a> · <a href="' +
      escapeHtml(product.page) +
      '">Product details</a></p>' +
      "</article>"
    );
  }

  function macPendingCard() {
    return (
      '<article class="card" id="ultilink-mac">' +
      '<div class="btn-row" style="margin-bottom:10px">' +
      '<span class="badge warn">v0.4.1</span>' +
      '<span class="badge yellow">Unsigned Beta</span>' +
      '<span class="badge">Build upload pending</span>' +
      "</div>" +
      "<h3>UltiLink for macOS</h3>" +
      "<p>Native macOS terminal sharing <code>UltiLinkCore</code> with the upcoming iOS app. Version <strong>v0.4.1</strong> is an unsigned beta; the GitHub release build is not published yet.</p>" +
      '<div class="callout"><strong>Gatekeeper:</strong> when a build is available, right-click the app and choose Open the first time you launch it.</div>' +
      '<p style="margin-top:12px"><a href="ultilink.html">UltiLink details</a></p>' +
      "</article>"
    );
  }

  function iosCard() {
    return (
      '<article class="card" id="ultilink-ios">' +
      '<div class="btn-row" style="margin-bottom:10px">' +
      '<span class="badge cyan">Coming Soon</span>' +
      "</div>" +
      "<h3>UltiLink for iOS</h3>" +
      "<p>Native iPhone terminal sharing <code>UltiLinkCore</code> with UltiLink for macOS. A public build is not available yet.</p>" +
      '<p><a href="ultilink.html">UltiLink details</a></p>' +
      "</article>"
    );
  }

  function render(releases, source) {
    const html = PRODUCTS.map(function (product) {
      const release = latestFor(releases, product.prefix);
      if (release) return renderReleaseCard(product, release, source);
      if (product.key === "ultilink-mac") return macPendingCard();
      return (
        '<article class="card" id="' +
        escapeHtml(product.key) +
        '"><h3>' +
        escapeHtml(product.title) +
        '</h3><p class="muted">No published release found yet.</p></article>'
      );
    }).join("");
    root.innerHTML = html + iosCard();
    if (status) {
      status.textContent =
        source === "live"
          ? "Showing the latest GitHub Releases for each product."
          : "GitHub Releases could not be reached. Showing baked-in fallback data.";
    }
  }

  fetch(RELEASES_URL, {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (releases) {
      if (!Array.isArray(releases) || !releases.length) throw new Error("empty");
      render(releases, "live");
    })
    .catch(function () {
      render(FALLBACK, "fallback");
    });
})();

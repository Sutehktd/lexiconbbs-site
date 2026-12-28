(function () {
  const root = document.getElementById("download-list");
  const status = document.getElementById("download-status");
  if (!root) return;

  const RELEASES_URL = "https://api.github.com/repos/Sutehktd/lexiconbbs-site/releases";
  const DL = "https://github.com/Sutehktd/lexiconbbs-site/releases/download/";

  // Friendly labels for documentation PDFs (shown instead of the raw file name).
  const MANUAL_LABELS = {
    "UltiNode-Installation-Manual.pdf": "Installation Manual (English PDF, v0.30.1)",
    "UltiNode-Installationshandbuch-DE.pdf": "Installationshandbuch (German PDF, v0.30.1)",
    "UltiNode-Email-Notices-Setup-Guide.pdf": "Email Notices Setup Guide (PDF, v0.28.18)",
    "UltiLink-C64-v1.0.2-User-Guide.pdf": "User Guide (PDF, v1.0.2)",
    "UltiLink-C64-v1.0.3-User-Guide.pdf": "User Guide (PDF, v1.0.3)",
    "UltiLink-Mac-v0.4.1-User-Guide.pdf": "User Guide (PDF, v0.4.1)",
    "UltiLink-Mac-v0.4.3-User-Guide.pdf": "User Guide (PDF, v0.4.3)",
  };

  const FALLBACK = [
    {
      tag_name: "ultinode-v0.30.1",
      name: "UltiNode v0.30.1 (Build 245)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultinode-v0.30.1",
      published_at: "2026-12-28T00:54:52Z",
      body: "100% 6502 assembly BBS for the Commodore 64 Ultimate. v0.30.1 (build 245)\n\nv0.30.1 adds installer diagnostics on top of v0.30.0. It was tested live on UltiLexicon and TestBBS1 on December 27, 2026.\n\nNew since v0.29.0:\n- Firmware 3.16 timeouts: UltiNet linking and email notices now time their waits by the C64 clock instead of counting empty READ_SOCKET replies, which Firmware 3.16 returns at once.\n- Mail CC, local and over UltiNet: after writing a Send, Reply or Forward, \"CC (RETURN = none):\" takes up to 5 recipients, mixing local handles and HANDLE@BOARD. Each copy shows a CC: line. Remote copies travel with the UltiNet mail sync and work with boards still on v0.29.0.\n- Local mail file attachments: after the CC prompt of a Send or Reply, \"Attach a file? (Y/N):\" lets the caller upload with XMODEM, YMODEM, ZMODEM or Punter. The reader sees \"Attachment: NAME (size B)\" and downloads it with G=Get file. The stored file is removed when the last local copy is deleted or purged. Copies sent over UltiNet carry the text plus \"(Attachment stayed on the home board.)\".\n- Personal Workspace: K on the Main Menu opens up to 40 saved items per user (mail, board posts, Netwall posts and file bookmarks). W saves the item being read. The list can read, download, filter, delete and clear items, and C jumps to the Calendar.\n- Calendar: \"View calendar? (Y/N):\" after login, C on the Main Menu or in the Personal Workspace. Up to 60 public board events (sysop and co-sysops) and 40 private personal items per user, with an Upcoming list, a 40-column monthly grid, and weekly or monthly repeats.\n- v0.30.1 installer swap diagnostics: if the final SYSTEM swap fails (\"Could not swap in the new SYSTEM folder.\"), the installer prints which step failed, the Ultimate DOS status (or \"(no UCI reply)\") and the path involved.\n\nUltiNet note: update the hub first. Mail CC works with boards on v0.29.0.\n\nDownloads:\n- ultinode-v0.30.1.d81: distribution disk\n- UltiNode-Installation-Manual.pdf (English, 25 pages) and UltiNode-Installationshandbuch-DE.pdf (Deutsch, 25 pages) are updated for v0.30.1 and cover the features above.\n- UltiNode-Email-Notices-Setup-Guide.pdf (6 pages) is unchanged since v0.28.18 and remains current for v0.30.1.\n\nSHA-256:\n- ultinode-v0.30.1.d81: 6ad1a15f9a0d70c4bbe06e7548f32b09faea09fb4b78857212a3abc96fdd58d7\n- UltiNode-Installation-Manual.pdf: 9b9f3b41de5d5afe8bd69f9efba3f315d01bb22266c66088b7ab0041030bd6f2\n- UltiNode-Installationshandbuch-DE.pdf: f311f80cb9919cb0101cab60e30de160075e3ed1ce827fc8316c7ee87fd05499\n- UltiNode-Email-Notices-Setup-Guide.pdf: 5af4e069a58610b07ae994a67399272fcc57e033183f90f7a4c170314eb23e72\n\nCredits:\n- UltiNode is original 6502 code for the Commodore 64 Ultimate, inspired by Image BBS 3.0.\n- The software is written with an AI assistant. Sutehk designs the features, makes every decision and tests every build on real hardware.",
      assets: [
        { name: "ultinode-v0.30.1.d81", size: 819200, browser_download_url: DL + "ultinode-v0.30.1/ultinode-v0.30.1.d81" },
        { name: "UltiNode-Installation-Manual.pdf", size: 238926, browser_download_url: DL + "ultinode-v0.30.1/UltiNode-Installation-Manual.pdf" },
        { name: "UltiNode-Installationshandbuch-DE.pdf", size: 279674, browser_download_url: DL + "ultinode-v0.30.1/UltiNode-Installationshandbuch-DE.pdf" },
        { name: "UltiNode-Email-Notices-Setup-Guide.pdf", size: 78283, browser_download_url: DL + "ultinode-v0.30.1/UltiNode-Email-Notices-Setup-Guide.pdf" },
      ],
    },
    {
      tag_name: "ultilink-c64-v1.0.3",
      name: "UltiLink for C64 v1.0.3",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-c64-v1.0.3",
      published_at: "2026-12-25T14:00:00Z",
      body: "6502 PETSCII & ASCII/ANSI terminal for the Commodore 64 Ultimate (direct TCP) and standard C64 with SwiftLink/Turbo232, User Port, or UP9600 modem. 40/80-column, 30-entry phonebook, REU scrollback/capture, XMODEM/YMODEM/ZMODEM/Punter.\n\nNew in v1.0.3:\n- ZMODEM uploads: fixes extra retries caused by stale ready signals left in the receive buffer while you were choosing a file. The file header is now sent once.\n- Transfer log: the saved XFERLOG.SEQ header now shows the correct version, ULTILINK 1.0.3 TRANSFER LOG.\n\nSHA-256:\n- ultilink-v1.0.3.d64: 1611b174841c66457f98455d5e4e55943e5350ae5977b2e9b607f2da0e657f85\n- ultilink-v1.0.3.zip: b94b5b62f43c11b7c786eb26f11d4becf84001a354d0e2ab9f992c3a00a9844e\n\nDocumentation:\n- UltiLink-C64-v1.0.3-User-Guide.pdf: User Guide (PDF, v1.0.3)",
      assets: [
        { name: "ultilink-v1.0.3.d64", size: 174848, browser_download_url: DL + "ultilink-c64-v1.0.3/ultilink-v1.0.3.d64" },
        { name: "ultilink-v1.0.3.zip", size: 50355, browser_download_url: DL + "ultilink-c64-v1.0.3/ultilink-v1.0.3.zip" },
        { name: "UltiLink-C64-v1.0.3-User-Guide.pdf", size: 340964, browser_download_url: DL + "ultilink-c64-v1.0.3/UltiLink-C64-v1.0.3-User-Guide.pdf" },
      ],
    },
    {
      tag_name: "ultilink-c64-v1.0.2",
      name: "UltiLink for C64 v1.0.2",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-c64-v1.0.2",
      published_at: "2026-12-23T14:04:49Z",
      body: "6502 PETSCII & ASCII/ANSI terminal for the Commodore 64 Ultimate (direct TCP) and standard C64 with SwiftLink/Turbo232, User Port, or UP9600 modem. 40/80-column, 30-entry phonebook, REU scrollback/capture, XMODEM/YMODEM/ZMODEM/Punter.",
      assets: [
        { name: "ultilink-v1.0.2.d64", size: 174848, browser_download_url: DL + "ultilink-c64-v1.0.2/ultilink-v1.0.2.d64" },
        { name: "ultilink-v1.0.2.zip", size: 49890, browser_download_url: DL + "ultilink-c64-v1.0.2/ultilink-v1.0.2.zip" },
        { name: "UltiLink-C64-v1.0.2-User-Guide.pdf", size: 83077, browser_download_url: DL + "ultilink-c64-v1.0.2/UltiLink-C64-v1.0.2-User-Guide.pdf" },
      ],
    },
    {
      tag_name: "ultilink-mac-v0.4.3",
      name: "UltiLink for macOS v0.4.3 (Unsigned Beta)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-mac-v0.4.3",
      published_at: "2026-12-24T00:36:34Z",
      body: "UltiLink for macOS v0.4.3 (Unsigned Beta).\n\nNative Swift/SwiftUI Commodore 64 / BBS terminal for Apple Silicon Macs. An iPhone version is planned next.\n\nInstall (Unsigned Beta)\n- Download UltiLink-Mac-v0.4.3.zip, unzip it, and drag UltiLink.app to Applications.\n- This beta is ad-hoc signed and not notarized with an Apple Developer ID yet, so macOS Gatekeeper may block the first launch. The first time, right-click UltiLink.app and choose Open (or allow it in System Settings > Privacy & Security).\n- If macOS still blocks it, run this in Terminal: xattr -cr /Applications/UltiLink.app\n\nWhat's new in v0.4.3\n- Smooth full-window scaling in 40-column and 80-column modes, with a slim purple C64 border.\n- Tall 8x16 cells in 80-column modes, giving the same 1.6:1 screen proportion as 40 columns.\n- Nearest-neighbor scaling for crisp text and seamless ANSI box-drawing.\n- Larger default window; switching between 40 and 80 columns no longer resizes the window.\n\nAlso included from v0.4.2\n- PETSCII display fix: colour, reverse and cursor codes work inside quotes and after INST, like C64 UltiLink.\n- Sound effects: Modem Handshake or C64 Chime connect sound, terminal BEL, and a Sound menu toggle.\n\nFeatures\n- Clean-room 40-column and 80-column PETSCII and ASCII/ANSI terminal. Purple/Black default theme.\n- Raw TCP and Telnet, including Telnet BINARY mode.\n- File transfers: XMODEM (Checksum, CRC, 1K), YMODEM Batch, ZMODEM (with auto-start), Punter C1 and Multi-Punter, all verified live end-to-end against UltiNode v0.28.12 on UltiLexicon (lexiconbbs.com:6444).\n- Full pull-down menu bar alongside keyboard shortcuts, Phonebook with macOS Keychain password storage (preloaded with UltiLexicon lexiconbbs.com:6444), Quick-Send User ID and Password, 9 programmable macros, Scrollback viewer, Session Capture and Screen Snapshots.\n\nCredits\n- Inspired by CCGMS. UltiLink is a clean-room implementation and uses no CCGMS source.\n- Developed with AI assistance. Sutehk designs the features, makes every decision, and tests every build on real hardware.\n\nDownloads\n- UltiLink-Mac-v0.4.3.zip - UltiLink for macOS v0.4.3 app (unsigned beta, 762,261 bytes)\n- UltiLink-Mac-v0.4.3-User-Guide.pdf - User Guide (PDF, v0.4.3, 75,207 bytes)\n\nSHA-256\n- UltiLink-Mac-v0.4.3.zip: 29026ae4e172ba623579859ceacf7ae6db2c0041a37ce960c9e5fb8bbd2d50fe\n- UltiLink-Mac-v0.4.3-User-Guide.pdf: 8055142af386dd0a25ed32235c02abf839ac061616f095358d0d716a77b9d038",
      prerelease: true,
      assets: [
        { name: "UltiLink-Mac-v0.4.3.zip", size: 762261, browser_download_url: DL + "ultilink-mac-v0.4.3/UltiLink-Mac-v0.4.3.zip" },
        { name: "UltiLink-Mac-v0.4.3-User-Guide.pdf", size: 75207, browser_download_url: DL + "ultilink-mac-v0.4.3/UltiLink-Mac-v0.4.3-User-Guide.pdf" },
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

  function isPdf(asset) {
    return /\.pdf$/i.test(String(asset && asset.name || ""));
  }

  function versionFromTag(tag, prefix) {
    const v = String(tag || "").slice(prefix.length) || tag;
    const m = /^(v?\d+(?:\.\d+)*)/.exec(v);
    return m ? m[1] : v;
  }

  function latestFor(releases, prefix) {
    return (releases || []).find(function (rel) {
      return rel && !rel.draft && String(rel.tag_name || "").indexOf(prefix) === 0;
    });
  }

  function renderAsset(asset) {
    const pdf = isPdf(asset);
    const label = MANUAL_LABELS[asset.name] || asset.name;
    return (
      '<div class="asset' + (pdf ? " asset-manual" : "") + '"><span>' +
      (pdf ? '<span class="badge cyan" style="margin-right:8px">PDF</span>' : "") +
      escapeHtml(label) +
      " · " +
      escapeHtml(formatSize(asset.size)) +
      '</span><a class="btn' + (pdf ? "" : " primary") + '" href="' +
      escapeHtml(asset.browser_download_url) +
      '">' + (pdf ? "Download PDF" : "Download") + "</a></div>"
    );
  }

  function renderReleaseCard(product, release, source) {
    const version = versionFromTag(release.tag_name, product.prefix);
    const list = release.assets || [];
    const programs = list.filter(function (a) { return !isPdf(a); });
    const manuals = list.filter(isPdf);
    const isMac = product.key === "ultilink-mac";
    const macBuildPending = isMac && programs.length === 0;
    const assets = programs.concat(manuals).map(renderAsset).join("");

    return (
      '<article class="card" id="' +
      escapeHtml(product.key) +
      '">' +
      '<div class="btn-row" style="margin-bottom:10px">' +
      '<span class="badge ' + (isMac ? "warn" : "mint") + '">' +
      escapeHtml(version) +
      "</span>" +
      '<span class="badge' + (isMac ? " yellow" : "") + '">' +
      escapeHtml(product.subtitle) +
      "</span>" +
      (macBuildPending ? '<span class="badge">Build upload pending</span>' : "") +
      (source === "fallback" ? '<span class="badge yellow">Offline fallback</span>' : "") +
      "</div>" +
      "<h3>" +
      escapeHtml(product.title) +
      "</h3>" +
      '<p class="muted">' +
      escapeHtml(release.name || release.tag_name) +
      (release.published_at ? " · " + escapeHtml(formatDate(release.published_at)) : "") +
      "</p>" +
      (macBuildPending
        ? "<p>Native macOS terminal sharing <code>UltiLinkCore</code> with the upcoming iOS app. Version <strong>" +
          escapeHtml(version) +
          "</strong> is an unsigned beta; the GitHub release build is not published yet. The User Guide is available below.</p>" +
          '<div class="callout"><strong>Gatekeeper:</strong> when a build is available, right-click the app and choose Open the first time you launch it.</div>'
        : '<p class="release-notes">' + escapeHtml(release.body || "No release notes provided.") + "</p>") +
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
      '<span class="badge warn">v0.4.3</span>' +
      '<span class="badge yellow">Unsigned Beta</span>' +
      '<span class="badge">Build upload pending</span>' +
      "</div>" +
      "<h3>UltiLink for macOS</h3>" +
      "<p>Native macOS terminal sharing <code>UltiLinkCore</code> with the upcoming iOS app. Version <strong>v0.4.3</strong> is an unsigned beta; the GitHub release build is not published yet.</p>" +
      '<div class="asset-list"><div class="asset asset-manual"><span><span class="badge cyan" style="margin-right:8px">PDF</span>User Guide (PDF, v0.4.3) · 73.4 KB</span><a class="btn" href="' +
      DL +
      'ultilink-mac-v0.4.3/UltiLink-Mac-v0.4.3-User-Guide.pdf">Download PDF</a></div></div>' +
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

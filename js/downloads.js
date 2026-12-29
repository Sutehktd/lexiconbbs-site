(function () {
  const root = document.getElementById("download-list");
  const status = document.getElementById("download-status");
  if (!root) return;

  const RELEASES_URL = "https://api.github.com/repos/Sutehktd/lexiconbbs-site/releases";
  const DL = "https://github.com/Sutehktd/lexiconbbs-site/releases/download/";

  // Friendly labels for documentation PDFs (shown instead of the raw file name).
  const MANUAL_LABELS = {
    "UltiNode-Installation-Manual.pdf": "Installation Manual (English PDF, v0.31.3)",
    "UltiNode-Installationshandbuch-DE.pdf": "Installationshandbuch (German PDF, v0.31.3)",
    "UltiNode-Customization-Guide.pdf": "Make Your Board Yours: Customization & Email Notices Guide (PDF, v0.31.3)",
    "UltiNode-Email-Notices-Setup-Guide.pdf": "Email Notices Setup Guide (PDF, v0.28.18)",
    "UltiLink-C64-v1.0.2-User-Guide.pdf": "User Guide (PDF, v1.0.2)",
    "UltiLink-C64-v1.0.3-User-Guide.pdf": "User Guide (PDF, v1.0.3)",
    "UltiLink-C64-v1.1.0-User-Guide.pdf": "User Guide (PDF, v1.1.0)",
    "UltiLink-Mac-v0.4.1-User-Guide.pdf": "User Guide (PDF, v0.4.1)",
    "UltiLink-Mac-v0.4.3-User-Guide.pdf": "User Guide (PDF, v0.4.3)",
  };

  const FALLBACK = [
    {
      tag_name: "ultinode-v0.31.3",
      name: "UltiNode v0.31.3 (Build 251)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultinode-v0.31.3",
      published_at: "2026-12-29T16:52:56Z",
      body: "100% 6502 assembly BBS for the Commodore 64 Ultimate. v0.31.3 (build 251)\n\nNew since v0.31.1:\n- Wait-screen screensaver: System > Settings has a new Screensaver min field at the top of page 2 (0 = off, 1-60 minutes, default off). After that many idle minutes, with no key, mouse movement, click, open menu or window, and no caller, the console goes dark and a small \"ULTINODE\" colour band with the board name moves to a new place every 5 seconds, so nothing burns into the monitor. Any key, mouse movement, click, console log line, or incoming call brings the wait screen back exactly as it was. The key or click that wakes it is ignored, so it does not also open a menu. The screen is back before a call is answered. The setting is saved in CONFIG, and it works on any C64 or in VICE.\n- System > Settings is now two pages, because the window had become too crowded. Page 1: Max posts, DEL wait, Idle min, Min/call, Call-in port, BBS name, Mail per box. Page 2: Screensaver min, the four chimes, Screen colors (F7/F8), and the caller theme line (T/F6). Press F3 or click the page button to flip. Edits are kept when flipping. OK on either page saves both pages; Cancel or STOP discards both.\n- Fix (v0.31.3): in v0.31.2 the sysop console could ignore every key and every mouse click after starting, while the mouse pointer still moved. This is fixed in v0.31.3. v0.31.2 is superseded; please use v0.31.3.\n\nDownloads:\n- ultinode-v0.31.3.d81: distribution disk\n- UltiNode-Installation-Manual.pdf (English, 30 pages) and UltiNode-Installationshandbuch-DE.pdf (Deutsch, 28 pages) are updated for v0.31.3, including the screensaver and the two-page Settings.\n- UltiNode-Customization-Guide.pdf (14 pages): Make Your Board Yours, the customization and email notices guide for v0.31.3.\n- UltiNode-Email-Notices-Setup-Guide.pdf (6 pages) is unchanged since v0.28.18 and remains current for v0.31.3.\n\nSHA-256:\n- ultinode-v0.31.3.d81: 60d4d14da0f23263ac9bb0e72549c111d06a0ae75f64585dc785000f3adca7ae\n- UltiNode-Installation-Manual.pdf: 2120bc1ad5df040f573d353b3690306829fe0e4d8b072ce3fd6aa069b6c1d95d\n- UltiNode-Installationshandbuch-DE.pdf: c84e49cfd828ff8e65830ba300a487274ceb54a1a956348aad998348a5b255c2\n- UltiNode-Customization-Guide.pdf: bfc45a80c2141ec547a818295f09f231bac4bf83f8bbef788a36bdd8548554c5\n- UltiNode-Email-Notices-Setup-Guide.pdf: 5af4e069a58610b07ae994a67399272fcc57e033183f90f7a4c170314eb23e72\n\nCredits:\n- UltiNode is original 6502 code for the Commodore 64 Ultimate, inspired by Image BBS 3.0.\n- Developed with an AI assistant — Sutehk designs the features, makes every decision, and tests every build on real hardware.",
      assets: [
        { name: "ultinode-v0.31.3.d81", size: 819200, browser_download_url: DL + "ultinode-v0.31.3/ultinode-v0.31.3.d81" },
        { name: "UltiNode-Installation-Manual.pdf", size: 272600, browser_download_url: DL + "ultinode-v0.31.3/UltiNode-Installation-Manual.pdf" },
        { name: "UltiNode-Installationshandbuch-DE.pdf", size: 319757, browser_download_url: DL + "ultinode-v0.31.3/UltiNode-Installationshandbuch-DE.pdf" },
        { name: "UltiNode-Customization-Guide.pdf", size: 135138, browser_download_url: DL + "ultinode-v0.31.3/UltiNode-Customization-Guide.pdf" },
        { name: "UltiNode-Email-Notices-Setup-Guide.pdf", size: 78283, browser_download_url: DL + "ultinode-v0.31.3/UltiNode-Email-Notices-Setup-Guide.pdf" },
      ],
    },
    {
      tag_name: "ultilink-c64-v1.1.0",
      name: "UltiLink for C64 v1.1.0",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-c64-v1.1.0",
      published_at: "2026-12-28T23:22:54Z",
      body: "6502 PETSCII & ASCII/ANSI terminal for the Commodore 64 Ultimate (direct TCP) and standard C64 with SwiftLink/Turbo232, User Port, or UP9600 modem. 40/80-column, 30-entry phonebook, REU scrollback/capture, XMODEM/YMODEM/ZMODEM/Punter.\n\nNew in v1.1.0 (build 13):\n- UltiLink sound effects (ULSFX): a 16-effect C64 SID sound engine plays when an UltiNode board sends an invisible IAC SB $55 <id> IAC SE sound tag. The effects cover Dragon's Reach, Ultimate Murder Mansion, Battleship, and Oil Domination.\n- Settings: SOUND FX: ON/OFF (S=SOUND). Press W to save the setting to disk.\n- UltiLexicon is pre-loaded in phonebook slot 1.\n- Terminals that do not know these tags ignore them, with no screen garbage.\n\nSHA-256:\n- ultilink-v1.1.0.d64: 4f1681f10bd5e5d846dc71814f3c14b8a6972b68e4f0f850b5785415db59ec17\n- UltiLink-C64-v1.1.0-User-Guide.pdf: d6fe47c0cf3024ed15aa7d694ea0ed1da3b35bc98560eee7074b8d5bb422f542\n\nDocumentation:\n- UltiLink-C64-v1.1.0-User-Guide.pdf: User Guide (PDF, v1.1.0)\n\nCredits:\n- UltiLink is a companion terminal inspired by CCGMS.\n- Developed with an AI assistant \u2014 Sutehk designs the features, makes every decision, and tests every build on real hardware.",
      assets: [
        { name: "ultilink-v1.1.0.d64", size: 174848, browser_download_url: DL + "ultilink-c64-v1.1.0/ultilink-v1.1.0.d64" },
        { name: "UltiLink-C64-v1.1.0-User-Guide.pdf", size: 95624, browser_download_url: DL + "ultilink-c64-v1.1.0/UltiLink-C64-v1.1.0-User-Guide.pdf" },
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

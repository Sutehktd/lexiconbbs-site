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
    "UltiLink-Mac-v0.4.4-User-Guide.pdf": "User Guide (PDF, v0.4.4)",
    "UltiLink-Mac-v0.4.5-User-Guide.pdf": "User Guide (PDF, v0.4.5)",
    "UltiLink-Windows-Linux-v0.4.0-User-Guide.pdf": "User Guide (PDF, v0.4.0)",
    "UltiLink-Windows-Linux-v0.4.1-User-Guide.pdf": "User Guide (PDF, v0.4.1)",
  };

  const FALLBACK = [
    {
      tag_name: "ultinode-v0.31.4",
      name: "UltiNode v0.31.4 (Build 252)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultinode-v0.31.4",
      published_at: "2026-12-30T14:21:53Z",
      body: "100% 6502 assembly BBS for the Commodore 64 Ultimate. v0.31.4 (build 252)\n\nNew since v0.31.3:\n- Fix: file downloads could be refused with \"That file failed its check\" after a restart or upgrade. The checksum tables are now rebuilt for every file.\n- Console log: when a file is refused, the log now says whether the size or the checksum differed.\n- Files already marked BAD by an earlier version can be validated again in Maint > Files. If a file still fails, upload it again.\n- Tested on real hardware with XMODEM, YMODEM, ZMODEM and Punter.\n\nDownloads:\n- ultinode-v0.31.4.d81: distribution disk\n- UltiNode-Installation-Manual.pdf (English, 30 pages) and UltiNode-Installationshandbuch-DE.pdf (Deutsch, 28 pages) are the v0.31.3 editions. They are unchanged and remain current for v0.31.4.\n- UltiNode-Customization-Guide.pdf (14 pages): Make Your Board Yours, the customization and email notices guide. This is the v0.31.3 edition, unchanged, and remains current for v0.31.4.\n- UltiNode-Email-Notices-Setup-Guide.pdf (6 pages) is unchanged since v0.28.18 and remains current for v0.31.4.\n\nSHA-256:\n- ultinode-v0.31.4.d81: d3e2e312dd0b2af8fd92168522e49f7a91d97322e4cd954e2eadb18e3a17a6ef\n- UltiNode-Installation-Manual.pdf: 2120bc1ad5df040f573d353b3690306829fe0e4d8b072ce3fd6aa069b6c1d95d\n- UltiNode-Installationshandbuch-DE.pdf: c84e49cfd828ff8e65830ba300a487274ceb54a1a956348aad998348a5b255c2\n- UltiNode-Customization-Guide.pdf: bfc45a80c2141ec547a818295f09f231bac4bf83f8bbef788a36bdd8548554c5\n- UltiNode-Email-Notices-Setup-Guide.pdf: 5af4e069a58610b07ae994a67399272fcc57e033183f90f7a4c170314eb23e72\n\nCredits:\n- UltiNode is original 6502 code for the Commodore 64 Ultimate, inspired by Image BBS 3.0.\n- Developed with an AI assistant — Sutehk designs the features, makes every decision, and tests every build on real hardware.\n",
      assets: [
        { name: "ultinode-v0.31.4.d81", size: 819200, browser_download_url: DL + "ultinode-v0.31.4/ultinode-v0.31.4.d81" },
        { name: "UltiNode-Installation-Manual.pdf", size: 272600, browser_download_url: DL + "ultinode-v0.31.4/UltiNode-Installation-Manual.pdf" },
        { name: "UltiNode-Installationshandbuch-DE.pdf", size: 319757, browser_download_url: DL + "ultinode-v0.31.4/UltiNode-Installationshandbuch-DE.pdf" },
        { name: "UltiNode-Customization-Guide.pdf", size: 135138, browser_download_url: DL + "ultinode-v0.31.4/UltiNode-Customization-Guide.pdf" },
        { name: "UltiNode-Email-Notices-Setup-Guide.pdf", size: 78283, browser_download_url: DL + "ultinode-v0.31.4/UltiNode-Email-Notices-Setup-Guide.pdf" },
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
      tag_name: "ultilink-mac-v0.4.5",
      name: "UltiLink for macOS v0.4.5 (Unsigned Beta)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-mac-v0.4.5",
      published_at: "2027-01-01T15:51:09Z",
      body: "UltiLink for macOS v0.4.5 (Unsigned Beta).\n\nNative Swift/SwiftUI Commodore 64 / BBS terminal for Apple Silicon Macs (macOS 14 or later). An iPhone version is planned next.\n\nInstall (Unsigned Beta)\n- Download UltiLink-Mac-v0.4.5.zip, unzip it, and drag UltiLink.app to Applications.\n- This beta is ad-hoc signed and not notarized with an Apple Developer ID yet, so macOS Gatekeeper may block the first launch. The first time, right-click UltiLink.app and choose Open (or allow it in System Settings > Privacy & Security).\n- If macOS still blocks it, run this in Terminal: xattr -cr /Applications/UltiLink.app\n\nWhat's new in v0.4.5\n- New: printing. The File menu adds Print Screen (Cmd+P), Print Scrollback (Option+Cmd+P), Start Print Log, Stop & Print and Cancel Print Log.\n- To print BBS mail, the calendar or NetWall posts, choose File > Start Print Log, read them, then choose File > Stop & Print.\n- Pages print as clean black text on white. The normal macOS print panel can also save a PDF. There is no Print Selection.\n- Printing was tested with a local test board and saved PDFs. Output on a real printer has not been tested yet.\n\nIncluded from earlier versions\n- UltiNode game sound effects: 16 retro-style sounds for UltiNode door games such as Dragon's Reach, Ultimate Murder Mansion, Battleship and Oil Domination. The Mac generates sounds that follow the same notes and timing as C64 UltiLink.\n- Session > Sound > Game Sounds turns game sounds on or off (on by default). Turning off Sound Effects also silences them.\n- Session > Sound > Preview Game Sounds plays any one of the 16 sounds, or Play All to hear them in order.\n- Smooth full-window scaling in 40-column and 80-column modes, with a slim purple C64 border.\n- Tall 8x16 cells in 80-column modes, giving the same 1.6:1 screen proportion as 40 columns.\n- Nearest-neighbor scaling for crisp text and seamless ANSI box-drawing.\n- PETSCII display fix: colour, reverse and cursor codes work inside quotes and after INST, like C64 UltiLink.\n- Modem Handshake or C64 Chime connect sound, terminal BEL, and a Sound menu toggle.\n\nFeatures\n- Clean-room 40-column and 80-column PETSCII and ASCII/ANSI terminal. Purple/Black default theme.\n- Raw TCP and Telnet, including Telnet BINARY mode.\n- File transfers: XMODEM (Checksum, CRC, 1K), YMODEM Batch, ZMODEM (with auto-start), Punter C1 and Multi-Punter, all verified live end-to-end against UltiNode v0.28.12 on UltiLexicon.\n- Full pull-down menu bar alongside keyboard shortcuts, Phonebook with macOS Keychain password storage (preloaded with UltiLexicon), Quick-Send User ID and Password, 9 programmable macros, Scrollback viewer, Session Capture and Screen Snapshots.\n\nCredits\n- Inspired by CCGMS. UltiLink is a clean-room implementation and uses no CCGMS source.\n- Pet Me 64 font by Rebecca Bettencourt / Kreative Software, used unmodified.\n- Developed with AI assistance. Sutehk designs the features and makes every decision.\n\nDownloads\n- UltiLink-Mac-v0.4.5.zip - UltiLink for macOS v0.4.5 app (unsigned beta, 802,044 bytes)\n- UltiLink-Mac-v0.4.5-User-Guide.pdf - User Guide (PDF, v0.4.5, 84,835 bytes)\n\nSHA-256\n- UltiLink-Mac-v0.4.5.zip: c24e60a0fd79da593bb0a7a04c57382bc4d5728380fa50f277dfb3882bd0a166\n- UltiLink-Mac-v0.4.5-User-Guide.pdf: 6d017a8387a6ed1cadc36a879dc5d9c64194cb0a101e353778dd16f59d2db624\n",
      prerelease: true,
      assets: [
        { name: "UltiLink-Mac-v0.4.5.zip", size: 802044, browser_download_url: DL + "ultilink-mac-v0.4.5/UltiLink-Mac-v0.4.5.zip" },
        { name: "UltiLink-Mac-v0.4.5-User-Guide.pdf", size: 84835, browser_download_url: DL + "ultilink-mac-v0.4.5/UltiLink-Mac-v0.4.5-User-Guide.pdf" },
      ],
    },
    {
      tag_name: "ultilink-desktop-v0.4.1",
      name: "UltiLink for Windows and Linux v0.4.1 (Unsigned Beta)",
      html_url: "https://github.com/Sutehktd/lexiconbbs-site/releases/tag/ultilink-desktop-v0.4.1",
      published_at: "2027-01-01T15:51:08Z",
      body: "UltiLink for Windows and Linux v0.4.1 (Unsigned Beta).\n\nUltiLink is a Commodore 64 / BBS terminal for 64-bit Windows and Linux, the desktop companion to UltiNode and C64 UltiLink. The .NET runtime is included, so nothing else needs to be installed.\n\nInstall (Unsigned Beta)\n- Windows: download UltiLink-Windows-x64-v0.4.1-beta.zip, unzip it, and double-click UltiLink.exe.\n- This beta is not code-signed yet, so Windows SmartScreen may show \"Windows protected your PC\". Click \"More info\", then \"Run anyway\".\n- Linux: download UltiLink-Linux-x64-v0.4.1-beta.tar.gz, extract it with `tar -xzf UltiLink-Linux-x64-v0.4.1-beta.tar.gz`, then run `./UltiLink` from the extracted folder (if needed: `chmod +x UltiLink`).\n\nWhat's new in v0.4.1\n- New: printing. The File menu adds Print Screen (Ctrl+Shift+O), Print Scrollback, Start Print Log, Stop & Print and Cancel Print Log. Plain Ctrl+letter keys go to the board as C64 codes, which is why Print Screen does not use Ctrl+P.\n- To print BBS mail, the calendar or NetWall posts, choose File > Start Print Log, read them, then choose File > Stop & Print.\n- Pages are clean black text on white. UltiLink makes a PDF: on Windows it uses the Windows print action or opens the PDF; on Linux it sends the PDF to lp or opens the PDF viewer. There is no Print Selection.\n\nFeatures\n- Clean-room 40-column and 80-column PETSCII and ASCII/ANSI terminal. Purple/Black default theme. The screen scales to fill the window, and the window fits smaller screens such as 1024x768.\n- Raw TCP and Telnet, including Telnet BINARY mode.\n- Full pull-down menu bar alongside keyboard shortcuts.\n- Phonebook preloaded with UltiLexicon (lexiconbbs.com:6444), with a saved User ID and password for each entry (Windows Credential Manager or the Linux desktop keyring), and Quick Connect.\n- Quick-send User ID and Password, macros, scrollback viewer, session capture, and screen snapshots.\n- Sound effects: connect sound, terminal bell, and the UltiNode door-game sound effects (ULSFX).\n- File transfers: XMODEM (Checksum, CRC, 1K), YMODEM Batch, ZMODEM (with auto-start), Punter C1 and Multi-Punter.\n\nTesting\n- Printing was tested on Linux with a local test board. The Windows build passed the GitHub Windows runner checks (build, automated tests and launch).\n- Output on a real printer has not been tested yet, and printing on Windows itself has not been tested yet.\n- Earlier version v0.4.0 was checked live against UltiNode v0.31.4 on UltiLexicon (lexiconbbs.com:6444): login, XMODEM, YMODEM, ZMODEM and Punter downloads, a ZMODEM upload, and a door-game sound.\n\nCredits\n- Inspired by CCGMS (Commodore Color Graphics Modem Software). UltiLink is a clean-room implementation and uses no CCGMS code or graphics.\n- Pet Me 64 font by Rebecca Bettencourt / Kreative Software, used unmodified.\n- Written with an AI assistant; Sutehk designs the features and makes every decision.\n\nDownloads\n- UltiLink-Windows-x64-v0.4.1-beta.zip - UltiLink for Windows x64 (unsigned beta)\n- UltiLink-Linux-x64-v0.4.1-beta.tar.gz - UltiLink for Linux x64\n- UltiLink-Windows-Linux-v0.4.1-User-Guide.pdf - User Guide (PDF, v0.4.1)\n- SHA256SUMS.txt - SHA-256 checksums\n\nSHA-256\n- UltiLink-Linux-x64-v0.4.1-beta.tar.gz: 2065a7afbe20b31dc8ba268e4d8463106d41f9de8856f3639c64d98c7025d68a\n- UltiLink-Windows-x64-v0.4.1-beta.zip: 267789075b09f9ba108c32736d0a361fe846912e4c9ca3e783821855f1ada829\n- UltiLink-Windows-Linux-v0.4.1-User-Guide.pdf: ca002efa4a9d0ec4399c64533440d06be4124d3fa898ce74a27382b42dbc82be\n",
      prerelease: true,
      assets: [
        { name: "UltiLink-Windows-x64-v0.4.1-beta.zip", size: 41721304, browser_download_url: DL + "ultilink-desktop-v0.4.1/UltiLink-Windows-x64-v0.4.1-beta.zip" },
        { name: "UltiLink-Linux-x64-v0.4.1-beta.tar.gz", size: 39991364, browser_download_url: DL + "ultilink-desktop-v0.4.1/UltiLink-Linux-x64-v0.4.1-beta.tar.gz" },
        { name: "UltiLink-Windows-Linux-v0.4.1-User-Guide.pdf", size: 33936, browser_download_url: DL + "ultilink-desktop-v0.4.1/UltiLink-Windows-Linux-v0.4.1-User-Guide.pdf" },
        { name: "SHA256SUMS.txt", size: 318, browser_download_url: DL + "ultilink-desktop-v0.4.1/SHA256SUMS.txt" },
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
    {
      key: "ultilink-desktop",
      prefix: "ultilink-desktop-",
      title: "UltiLink for Windows and Linux",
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
    const isMac = product.key === "ultilink-mac" || product.key === "ultilink-desktop";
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
      '<span class="badge warn">v0.4.5</span>' +
      '<span class="badge yellow">Unsigned Beta</span>' +
      '<span class="badge">Build upload pending</span>' +
      "</div>" +
      "<h3>UltiLink for macOS</h3>" +
      "<p>Native macOS terminal sharing <code>UltiLinkCore</code> with the upcoming iOS app. Version <strong>v0.4.5</strong> is an unsigned beta; the GitHub release build is not published yet.</p>" +
      '<div class="asset-list"><div class="asset asset-manual"><span><span class="badge cyan" style="margin-right:8px">PDF</span>User Guide (PDF, v0.4.5) · 82.8 KB</span><a class="btn" href="' +
      DL +
      'ultilink-mac-v0.4.5/UltiLink-Mac-v0.4.5-User-Guide.pdf">Download PDF</a></div></div>' +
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

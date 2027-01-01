(function () {
  const BOARDS = {
    ultilexicon: { name: "UltiLexicon", host: "ultilexiconbbs.com", port: 6444 },
    lexicon: { name: "Original Lexicon BBS", host: "lexiconbbs.com", port: 6400 },
  };

  // Built-in bridge: visitors just pick a board and press Connect.
  const BRIDGE_URL = "wss://bbs-bridge.sutehk.workers.dev/";

  const ANSI = [
    "#000000",
    "#68372b",
    "#588d43",
    "#6f4f25",
    "#352879",
    "#6f3d86",
    "#70a4b2",
    "#959595",
    "#444444",
    "#9a6759",
    "#9ad284",
    "#b8c76f",
    "#6c5eb5",
    "#b07fc7",
    "#9ad4e0",
    "#ffffff",
  ];

  const PETSCII_COLORS = {
    144: 0,
    5: 15,
    28: 1,
    30: 2,
    31: 4,
    129: 3,
    149: 3,
    150: 9,
    151: 8,
    152: 7,
    153: 10,
    154: 12,
    155: 15,
    156: 12,
    158: 11,
    159: 14,
  };

  const boardSelect = document.getElementById("board-select");
  const customFields = document.getElementById("custom-fields");
  const customHost = document.getElementById("custom-host");
  const customPort = document.getElementById("custom-port");
  const wsInput = document.getElementById("ws-url");
  const cols40 = document.getElementById("cols-40");
  const cols80 = document.getElementById("cols-80");
  const modePetscii = document.getElementById("mode-petscii");
  const modeAnsi = document.getElementById("mode-ansi");
  const connectBtn = document.getElementById("connect-btn");
  const demoBtn = document.getElementById("demo-btn");
  const viewport = document.getElementById("term-viewport");
  const screen = document.getElementById("term-screen");
  const statusEl = document.getElementById("term-status");
  const targetEl = document.getElementById("term-target");

  if (!viewport || !screen) return;

  let cols = 40;
  let rows = 25;
  let mode = "petscii";
  let socket = null;
  let connected = false;
  let cursorX = 0;
  let cursorY = 0;
  let fg = 14;
  let bg = 0;
  let reverse = false;
  let bold = false;
  let cells = [];
  let parser = { state: "text", buf: "" };
  let demoTimer = null;

  function blankCell() {
    return { ch: " ", fg: 14, bg: 0 };
  }

  function resetBuffer() {
    cells = [];
    for (let y = 0; y < rows; y += 1) {
      const row = [];
      for (let x = 0; x < cols; x += 1) row.push(blankCell());
      cells.push(row);
    }
    cursorX = 0;
    cursorY = 0;
    fg = mode === "petscii" ? 14 : 7;
    bg = mode === "petscii" ? 6 : 0;
    reverse = false;
    bold = false;
    parser = { state: "text", buf: "" };
    if (mode === "petscii") {
      fg = 14;
      bg = 6;
    }
    paint();
  }

  function currentColors() {
    if (reverse) return { fg: bg, bg: fg };
    return { fg: bold && fg < 8 ? fg + 8 : fg, bg: bg };
  }

  function scroll() {
    cells.shift();
    const row = [];
    for (let x = 0; x < cols; x += 1) row.push(blankCell());
    cells.push(row);
    cursorY = rows - 1;
  }

  function putChar(ch) {
    if (cursorX >= cols) {
      cursorX = 0;
      cursorY += 1;
    }
    if (cursorY >= rows) scroll();
    const colors = currentColors();
    cells[cursorY][cursorX] = { ch: ch, fg: colors.fg, bg: colors.bg };
    cursorX += 1;
  }

  function newLine() {
    cursorX = 0;
    cursorY += 1;
    if (cursorY >= rows) scroll();
  }

  function paint() {
    const html = cells
      .map(function (row, y) {
        return (
          '<span class="term-row">' +
          row
            .map(function (cell, x) {
              const caret = connected || demoTimer ? y === cursorY && x === Math.min(cursorX, cols - 1) : false;
              const fgColor = ANSI[cell.fg] || ANSI[7];
              const bgColor = ANSI[cell.bg] || ANSI[0];
              const style =
                "color:" +
                (caret ? bgColor : fgColor) +
                ";background:" +
                (caret ? fgColor : bgColor);
              return '<span class="term-cell" style="' + style + '">' + escapeCell(cell.ch) + "</span>";
            })
            .join("") +
          "</span>"
        );
      })
      .join("");
    screen.innerHTML = html;
  }

  function escapeCell(ch) {
    if (ch === "&") return "&amp;";
    if (ch === "<") return "&lt;";
    if (ch === ">") return "&gt;";
    if (ch === " ") return " ";
    return ch;
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function currentTarget() {
    const selected = boardSelect.value;
    if (selected === "custom") {
      return {
        name: "Custom",
        host: (customHost.value || "").trim() || "localhost",
        port: Number(customPort.value || 23),
      };
    }
    return BOARDS[selected] || BOARDS.ultilexicon;
  }

  function updateTargetLabel() {
    const target = currentTarget();
    if (targetEl) targetEl.textContent = target.name + " · " + target.host + ":" + target.port;
    customFields.classList.toggle("hidden", boardSelect.value !== "custom");
  }

  function applyCols(next) {
    cols = next;
    viewport.classList.toggle("cols-40", cols === 40);
    viewport.classList.toggle("cols-80", cols === 80);
    cols40.setAttribute("aria-pressed", cols === 40 ? "true" : "false");
    cols80.setAttribute("aria-pressed", cols === 80 ? "true" : "false");
    resetBuffer();
  }

  function applyMode(next) {
    mode = next;
    modePetscii.setAttribute("aria-pressed", mode === "petscii" ? "true" : "false");
    modeAnsi.setAttribute("aria-pressed", mode === "ansi" ? "true" : "false");
    resetBuffer();
  }

  function handleAnsiSgr(params) {
    const parts = params.length ? params : [0];
    parts.forEach(function (n) {
      if (n === 0) {
        fg = 7;
        bg = 0;
        reverse = false;
        bold = false;
      } else if (n === 1) bold = true;
      else if (n === 7) reverse = true;
      else if (n === 22) bold = false;
      else if (n === 27) reverse = false;
      else if (n >= 30 && n <= 37) fg = n - 30;
      else if (n >= 40 && n <= 47) bg = n - 40;
      else if (n >= 90 && n <= 97) fg = n - 90 + 8;
      else if (n >= 100 && n <= 107) bg = n - 100 + 8;
      else if (n === 39) fg = 7;
      else if (n === 49) bg = 0;
    });
  }

  function handleCsi(final, raw) {
    const nums = raw
      .replace(/^[?]/, "")
      .split(";")
      .filter(Boolean)
      .map(function (v) {
        return Number(v);
      });
    const a = nums[0] || 1;
    const b = nums[1] || 1;
    if (final === "m") handleAnsiSgr(nums.length ? nums : [0]);
    else if (final === "H" || final === "f") {
      cursorY = Math.max(0, Math.min(rows - 1, (nums[0] || 1) - 1));
      cursorX = Math.max(0, Math.min(cols - 1, (nums[1] || 1) - 1));
    } else if (final === "A") cursorY = Math.max(0, cursorY - a);
    else if (final === "B") cursorY = Math.min(rows - 1, cursorY + a);
    else if (final === "C") cursorX = Math.min(cols - 1, cursorX + a);
    else if (final === "D") cursorX = Math.max(0, cursorX - a);
    else if (final === "J") {
      if ((nums[0] || 0) === 2) resetKeepMode();
    } else if (final === "K") {
      for (let x = cursorX; x < cols; x += 1) cells[cursorY][x] = blankCell();
    }
  }

  function resetKeepMode() {
    const keepMode = mode;
    const keepCols = cols;
    mode = keepMode;
    cols = keepCols;
    cells = [];
    for (let y = 0; y < rows; y += 1) {
      const row = [];
      for (let x = 0; x < cols; x += 1) row.push(blankCell());
      cells.push(row);
    }
    cursorX = 0;
    cursorY = 0;
  }

  function feedAnsi(byte) {
    if (parser.state === "text") {
      if (byte === 0x1b) {
        parser.state = "esc";
        parser.buf = "";
      } else if (byte === 0x0d) cursorX = 0;
      else if (byte === 0x0a) newLine();
      else if (byte === 0x08) cursorX = Math.max(0, cursorX - 1);
      else if (byte === 0x09) cursorX = Math.min(cols - 1, (Math.floor(cursorX / 8) + 1) * 8);
      else if (byte >= 0x20) putChar(String.fromCharCode(byte));
      return;
    }
    if (parser.state === "esc") {
      if (byte === 0x5b) {
        parser.state = "csi";
        parser.buf = "";
      } else parser.state = "text";
      return;
    }
    if (parser.state === "csi") {
      if (byte >= 0x40 && byte <= 0x7e) {
        handleCsi(String.fromCharCode(byte), parser.buf);
        parser.state = "text";
      } else parser.buf += String.fromCharCode(byte);
    }
  }

  function petsciiPrintable(byte) {
    if (byte >= 0x20 && byte <= 0x3f) return String.fromCharCode(byte);
    if (byte >= 0x40 && byte <= 0x5f) return String.fromCharCode(byte);
    if (byte >= 0xc1 && byte <= 0xda) return String.fromCharCode(byte - 0x80);
    if (byte >= 0x41 && byte <= 0x5a) return String.fromCharCode(byte);
    if (byte >= 0x61 && byte <= 0x7a) return String.fromCharCode(byte - 32);
    return "·";
  }

  function feedPetscii(byte) {
    if (PETSCII_COLORS[byte] !== undefined) {
      fg = PETSCII_COLORS[byte];
      return;
    }
    if (byte === 18) reverse = true;
    else if (byte === 146) reverse = false;
    else if (byte === 147) resetKeepMode();
    else if (byte === 19) {
      cursorX = 0;
      cursorY = 0;
    } else if (byte === 17) {
      cursorY += 1;
      if (cursorY >= rows) scroll();
    } else if (byte === 145) cursorY = Math.max(0, cursorY - 1);
    else if (byte === 29) cursorX = Math.min(cols - 1, cursorX + 1);
    else if (byte === 157) cursorX = Math.max(0, cursorX - 1);
    else if (byte === 13) newLine();
    else if (byte === 20) {
      cursorX = Math.max(0, cursorX - 1);
      cells[cursorY][cursorX] = blankCell();
    } else if (byte >= 0x20) putChar(petsciiPrintable(byte));
  }

  // Telnet IAC handling. The BBS side (Ultimate modem emulation, TCPSER) may
  // negotiate telnet options; strip those bytes so they never show on screen,
  // and refuse every option. State carries across WebSocket frames.
  const IAC = 255, SE = 240, SB = 250, WILL = 251, WONT = 252, DO = 253, DONT = 254;
  let tn = { state: "data", cmd: 0 };

  function resetTelnet() {
    tn = { state: "data", cmd: 0 };
  }

  function stripTelnet(bytes) {
    const out = [];
    const reply = [];
    for (let i = 0; i < bytes.length; i += 1) {
      const b = bytes[i];
      switch (tn.state) {
        case "data":
          if (b === IAC) tn.state = "iac";
          else out.push(b);
          break;
        case "iac":
          if (b === IAC) {
            out.push(IAC); // escaped 0xFF is a literal data byte
            tn.state = "data";
          } else if (b === WILL || b === WONT || b === DO || b === DONT) {
            tn.cmd = b;
            tn.state = "opt";
          } else if (b === SB) {
            tn.state = "sb";
          } else if (b >= 240 && b <= 249) {
            tn.state = "data"; // two-byte command (NOP, GA, ...)
          } else {
            // Not a telnet command: keep the 0xFF (PETSCII pi) and this byte.
            out.push(IAC);
            out.push(b);
            tn.state = "data";
          }
          break;
        case "opt":
          if (tn.cmd === DO) reply.push(IAC, WONT, b);
          else if (tn.cmd === WILL) reply.push(IAC, DONT, b);
          tn.state = "data";
          break;
        case "sb":
          if (b === IAC) tn.state = "sb-iac";
          break;
        case "sb-iac":
          tn.state = "sb";
          if (b === SE) tn.state = "data";
          break;
        default:
          tn.state = "data";
      }
    }
    if (reply.length) sendBytes(reply);
    return out;
  }

  function feedBytes(bytes) {
    for (let i = 0; i < bytes.length; i += 1) {
      if (mode === "ansi") feedAnsi(bytes[i]);
      else feedPetscii(bytes[i]);
    }
    paint();
  }

  function feedText(text) {
    const bytes = [];
    for (let i = 0; i < text.length; i += 1) bytes.push(text.charCodeAt(i) & 0xff);
    feedBytes(bytes);
  }

  function disconnect() {
    if (socket) {
      try {
        socket.close();
      } catch (err) {
        /* ignore */
      }
    }
    socket = null;
    connected = false;
    connectBtn.textContent = "Connect";
    setStatus("Disconnected");
  }

  function connect() {
    if (connected) {
      disconnect();
      return;
    }
    if (demoTimer) stopDemo();
    const selected = boardSelect.value;
    const target = currentTarget();
    let full;
    if (selected === "custom") {
      const url = (wsInput.value || "").trim();
      if (!url) {
        setStatus("Custom boards need your own WebSocket bridge URL. Open Advanced to enter one.");
        const adv = document.getElementById("advanced");
        if (adv) adv.open = true;
        return;
      }
      if (!/^wss?:\/\//i.test(url)) {
        setStatus("The bridge URL must start with wss:// or ws://.");
        return;
      }
      localStorage.setItem("lexicon-custom-ws-url", url);
      full = url;
      if (full.indexOf("?") === -1) {
        full += "?host=" + encodeURIComponent(target.host) + "&port=" + encodeURIComponent(String(target.port));
      }
    } else {
      const key = BOARDS[selected] ? selected : "ultilexicon";
      full = BRIDGE_URL + "?board=" + encodeURIComponent(key);
    }
    resetTelnet();
    setStatus("Connecting to " + target.name + "\u2026");
    try {
      socket = new WebSocket(full);
    } catch (err) {
      setStatus("Could not open WebSocket.");
      return;
    }
    const thisSocket = socket;
    socket.binaryType = "arraybuffer";
    socket.addEventListener("open", function () {
      if (socket !== thisSocket) return;
      connected = true;
      connectBtn.textContent = "Disconnect";
      setStatus("Connected to " + target.name);
      resetBuffer();
      viewport.focus();
    });
    socket.addEventListener("message", function (event) {
      if (socket !== thisSocket) return;
      let bytes;
      if (typeof event.data === "string") {
        bytes = [];
        for (let i = 0; i < event.data.length; i += 1) bytes.push(event.data.charCodeAt(i) & 0xff);
      } else if (typeof Blob !== "undefined" && event.data instanceof Blob) {
        event.data.arrayBuffer().then(function (buf) {
          if (socket === thisSocket) feedBytes(stripTelnet(new Uint8Array(buf)));
        });
        return;
      } else {
        bytes = new Uint8Array(event.data);
      }
      feedBytes(stripTelnet(bytes));
    });
    socket.addEventListener("close", function (event) {
      if (socket !== thisSocket) return;
      socket = null;
      connected = false;
      connectBtn.textContent = "Connect";
      setStatus(event && event.code === 1006 ? "Disconnected (connection failed or lost)" : "Disconnected");
    });
    socket.addEventListener("error", function () {
      if (socket !== thisSocket) return;
      setStatus("Connection error. Please try again in a moment.");
    });
  }

  function sendBytes(bytes) {
    if (!socket || socket.readyState !== 1) return;
    socket.send(new Uint8Array(bytes));
  }

  viewport.addEventListener("keydown", function (event) {
    if (!connected) return;
    const key = event.key;
    if (key === "Enter") {
      event.preventDefault();
      sendBytes([13]);
    } else if (key === "Backspace") {
      event.preventDefault();
      sendBytes(mode === "petscii" ? [20] : [8]);
    } else if (key === "ArrowUp") {
      event.preventDefault();
      sendBytes(mode === "ansi" ? [27, 91, 65] : [145]);
    } else if (key === "ArrowDown") {
      event.preventDefault();
      sendBytes(mode === "ansi" ? [27, 91, 66] : [17]);
    } else if (key === "ArrowRight") {
      event.preventDefault();
      sendBytes(mode === "ansi" ? [27, 91, 67] : [29]);
    } else if (key === "ArrowLeft") {
      event.preventDefault();
      sendBytes(mode === "ansi" ? [27, 91, 68] : [157]);
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      sendBytes([key.charCodeAt(0) & 0x7f]);
    }
  });

  function stopDemo() {
    if (demoTimer) {
      clearInterval(demoTimer);
      demoTimer = null;
    }
  }

  function previewDemo() {
    disconnect();
    stopDemo();
    applyMode("ansi");
    resetKeepMode();
    const banner = [
      "\x1b[2J\x1b[H",
      "\x1b[36m****************************************\x1b[0m\r\n",
      "\x1b[35m*                                      *\x1b[0m\r\n",
      "\x1b[35m*  \x1b[96mU L T I   L E X I C O N\x1b[35m           *\x1b[0m\r\n",
      "\x1b[35m*     \x1b[97mC64 ULTIMATE BBS\x1b[35m               *\x1b[0m\r\n",
      "\x1b[35m*                                      *\x1b[0m\r\n",
      "\x1b[35m*  \x1b[93mSYSOP: SUTEHK\x1b[35m                     *\x1b[0m\r\n",
      "\x1b[35m*  \x1b[97mMAIL - BOARDS - WALL - GAMES\x1b[35m      *\x1b[0m\r\n",
      "\x1b[35m*                                      *\x1b[0m\r\n",
      "\x1b[35m*  \x1b[92mPRESS A KEY TO LOG IN\x1b[35m             *\x1b[0m\r\n",
      "\x1b[35m*                                      *\x1b[0m\r\n",
      "\x1b[36m****************************************\x1b[0m\r\n",
      "\r\n",
      "\x1b[37multilexicon preview demo\x1b[0m\r\n",
      "\x1b[90mpick a board and press connect to dial live.\x1b[0m\r\n",
    ].join("");
    let i = 0;
    setStatus("Preview Demo — local UltiLexicon banner");
    demoTimer = setInterval(function () {
      if (i >= banner.length) {
        stopDemo();
        paint();
        setStatus("Preview Demo complete");
        return;
      }
      for (let n = 0; n < 10 && i < banner.length; n += 1) {
        feedAnsi(banner.charCodeAt(i) & 0xff);
        i += 1;
      }
      paint();
    }, 12);
  }

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("board");
  if (requested && (BOARDS[requested] || requested === "custom")) {
    boardSelect.value = requested;
  }

  // Older versions saved a bridge URL for every board. Built-in boards now always
  // use the built-in bridge, so drop that stale value; keep it only as the
  // custom-board bridge if one was saved.
  try {
    const savedWs = localStorage.getItem("lexicon-ws-url");
    if (savedWs !== null) {
      if (savedWs && !localStorage.getItem("lexicon-custom-ws-url") && savedWs.indexOf("bbs-bridge.sutehk.workers.dev") === -1) {
        localStorage.setItem("lexicon-custom-ws-url", savedWs);
      }
      localStorage.removeItem("lexicon-ws-url");
    }
    const savedCustom = localStorage.getItem("lexicon-custom-ws-url");
    if (savedCustom) wsInput.value = savedCustom;
  } catch (err) {
    /* localStorage unavailable */
  }

  boardSelect.addEventListener("change", updateTargetLabel);
  customHost.addEventListener("input", updateTargetLabel);
  customPort.addEventListener("input", updateTargetLabel);
  wsInput.addEventListener("change", function () {
    try {
      localStorage.setItem("lexicon-custom-ws-url", wsInput.value.trim());
    } catch (err) {
      /* ignore */
    }
  });
  cols40.addEventListener("click", function () {
    applyCols(40);
  });
  cols80.addEventListener("click", function () {
    applyCols(80);
  });
  modePetscii.addEventListener("click", function () {
    applyMode("petscii");
  });
  modeAnsi.addEventListener("click", function () {
    applyMode("ansi");
  });
  connectBtn.addEventListener("click", connect);
  demoBtn.addEventListener("click", previewDemo);

  updateTargetLabel();
  applyCols(40);
  applyMode("petscii");
  setStatus("Idle — pick a board and press Connect");
})();

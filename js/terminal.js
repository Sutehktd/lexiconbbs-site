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
    releaseKeyboard();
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
    // Must happen synchronously in the Connect click: iOS will not open the
    // keyboard for a focus call made later, when the WebSocket opens.
    if (isTouchDevice()) focusTerminal();
    const thisSocket = socket;
    socket.binaryType = "arraybuffer";
    socket.addEventListener("open", function () {
      if (socket !== thisSocket) return;
      connected = true;
      connectBtn.textContent = "Disconnect";
      setStatus("Connected to " + target.name);
      resetBuffer();
      if (!isTouchDevice()) {
        focusTerminal();
      }
      // On touch devices, Connect already focused the input during the tap.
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
      releaseKeyboard();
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

  function specialKeyBytes(key) {
    if (key === "Enter") return [13];
    if (key === "Backspace") return mode === "petscii" ? [20] : [8];
    if (key === "ArrowUp") return mode === "ansi" ? [27, 91, 65] : [145];
    if (key === "ArrowDown") return mode === "ansi" ? [27, 91, 66] : [17];
    if (key === "ArrowRight") return mode === "ansi" ? [27, 91, 67] : [29];
    if (key === "ArrowLeft") return mode === "ansi" ? [27, 91, 68] : [157];
    return null;
  }

  function keyToBytes(key, event) {
    const special = specialKeyBytes(key);
    if (special) return special;
    if (key.length === 1 && !event.ctrlKey && !event.metaKey) return [key.charCodeAt(0) & 0x7f];
    return null;
  }

  viewport.addEventListener("keydown", function (event) {
    if (!connected) return;
    const key = event.key;
    const bytes = keyToBytes(key, event);
    if (bytes) {
      event.preventDefault();
      sendBytes(bytes);
    }
  });

  // Mobile browsers only show their on-screen keyboard for an editable field.
  const keyboardInput = document.getElementById("term-input");
  const keyboardBtn = document.getElementById("keyboard-btn");
  const terminalKeys = document.getElementById("term-keys");
  const bezel = viewport.closest(".term-bezel");
  let inputSeen = "";
  let composing = false;
  let suppressedControl = "";
  let suppressionTimer = null;
  let compositionTimer = null;
  let skipInput = false;
  let touchInteraction = false;
  let revealTimer = null;
  let viewportTimer = null;
  let mobileSession = false;
  let lastVisualHeight = 0;
  let restingVisualHeight = 0;
  let suppressAuxiliaryReveal = false;

  function isTouchDevice() {
    return touchInteraction ||
      window.matchMedia("(pointer: coarse)").matches ||
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function showTouchControls() {
    document.body.classList.add("term-touch");
  }
  if (isTouchDevice()) showTouchControls();
  document.addEventListener("pointerdown", function (event) {
    touchInteraction = event.pointerType === "touch" || event.pointerType === "pen";
    if (touchInteraction) showTouchControls();
  }, true);

  function visualHeight() {
    return window.visualViewport ? window.visualViewport.height : window.innerHeight;
  }

  function restoreTerminalSize() {
    viewport.style.height = "";
    viewport.style.minHeight = "";
    viewport.style.fontSize = "";
  }

  function fitMobileTerminal() {
    if (!mobileSession || document.activeElement !== keyboardInput) return;
    const visibleHeight = visualHeight();
    lastVisualHeight = visibleHeight;
    // The sticky header is hidden during mobile keyboard use to leave more room.
    const headerHeight = 0;
    restoreTerminalSize();
    if (window.innerWidth > 900) return;
    if (restingVisualHeight - visibleHeight < 100 && visibleHeight >= 600) return;

    const keysHeight = terminalKeys ? terminalKeys.offsetHeight + 8 : 0;
    const status = bezel.querySelector(".term-status");
    const available = Math.floor(visibleHeight - headerHeight - keysHeight - (status ? status.offsetHeight + 8 : 0) - 50);
    if (available >= 160 && viewport.getBoundingClientRect().height > available) {
      viewport.style.height = available + "px";
      viewport.style.minHeight = "0";
      // Fit all 25 rows once so incoming lines don't move the terminal content.
      const currentSize = parseFloat(getComputedStyle(viewport).fontSize);
      const contentHeight = screen.getBoundingClientRect().height;
      const innerHeight = available - 24;
      if (contentHeight > innerHeight && currentSize > 0) {
        const fitted = Math.max(7, Math.floor(currentSize * innerHeight / contentHeight * 10) / 10);
        viewport.style.fontSize = fitted + "px";
      }
      viewport.scrollTop = 0;
    }
  }

  function revealTerminal() {
    revealTimer = null;
    if (!keyboardInput || document.activeElement !== keyboardInput || !mobileSession) return;
    fitMobileTerminal();
    const vv = window.visualViewport;
    const offset = vv ? vv.offsetTop : 0;
    const targetTop = offset + 8;
    const rect = bezel.getBoundingClientRect();
    if (Math.abs(rect.top - targetTop) > 4) {
      window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - targetTop), behavior: "instant" });
    }
  }

  function scheduleReveal() {
    clearTimeout(revealTimer);
    // Give the on-screen keyboard time to open, then position the page once.
    revealTimer = setTimeout(revealTerminal, 350);
  }

  function beginMobileSession() {
    if (mobileSession) return;
    mobileSession = true;
    document.body.classList.add("term-keyboard-open");
    if (!restingVisualHeight) restingVisualHeight = visualHeight();
    lastVisualHeight = visualHeight();
    if (suppressAuxiliaryReveal) {
      revealTimer = setTimeout(function () {
        revealTimer = null;
        fitMobileTerminal();
      }, 350);
    } else {
      scheduleReveal();
    }
  }

  function resetKeyboardInput() {
    if (!keyboardInput) return;
    keyboardInput.value = "";
    inputSeen = "";
    composing = false;
  }

  function focusTerminal(explicitReveal) {
    if (!keyboardInput) {
      viewport.focus();
      return;
    }
    if (!isTouchDevice()) {
      keyboardInput.focus({ preventScroll: true });
      return;
    }
    if (!mobileSession) restingVisualHeight = visualHeight();
    if (document.activeElement !== keyboardInput) keyboardInput.focus({ preventScroll: true });
    beginMobileSession();
    if (explicitReveal === true) scheduleReveal();
  }

  function releaseKeyboard() {
    if (!keyboardInput) return;
    if (document.activeElement === keyboardInput) keyboardInput.blur();
    resetKeyboardInput();
  }

  function endMobileSession() {
    clearTimeout(revealTimer);
    clearTimeout(viewportTimer);
    revealTimer = null;
    viewportTimer = null;
    mobileSession = false;
    restingVisualHeight = 0;
    document.body.classList.remove("term-keyboard-open");
    restoreTerminalSize();
  }

  function sendTypedText(text) {
    if (!connected || !text) return;
    const normalized = text.replace(/\r\n/g, "\n");
    for (const ch of normalized) {
      if (ch === "\n" || ch === "\r") sendBytes([13]);
      else if (ch.length === 1) sendBytes([ch.charCodeAt(0) & 0x7f]);
    }
  }

  function reconcileInput() {
    const value = keyboardInput.value;
    if (value === inputSeen) return;
    let common = 0;
    while (common < inputSeen.length && common < value.length && inputSeen.charAt(common) === value.charAt(common)) {
      common += 1;
    }
    for (const ch of inputSeen.slice(common)) {
      if (connected && ch.length === 1) sendBytes(specialKeyBytes("Backspace"));
    }
    inputSeen = value;
    sendTypedText(value.slice(common));
  }

  function finishCompositionInput() {
    reconcileInput();
    resetKeyboardInput();
  }

  function controlKind(inputType) {
    if (inputType === "insertLineBreak" || inputType === "insertParagraph") return "enter";
    if (inputType === "deleteContentBackward" || inputType === "deleteWordBackward" ||
        inputType === "deleteSoftLineBackward" || inputType === "deleteHardLineBackward") return "delete";
    return "";
  }

  function sendControl(kind) {
    if (!connected) return;
    sendBytes(specialKeyBytes(kind === "enter" ? "Enter" : "Backspace"));
  }

  if (keyboardInput) {
    // Special keys are sent on keydown. Printable characters are sent only from
    // beforeinput/input, which also covers mobile keyboards (keyCode 229).
    keyboardInput.addEventListener("keydown", function (event) {
      suppressedControl = "";
      if (!connected) return;
      if (event.isComposing || event.keyCode === 229 || event.key === "Process" || event.key === "Unidentified") return;
      const bytes = specialKeyBytes(event.key);
      if (!bytes) return;
      event.preventDefault();
      if (composing || inputSeen) finishCompositionInput();
      sendBytes(bytes);
      suppressedControl = event.key === "Enter" ? "enter" : event.key === "Backspace" ? "delete" : "";
      clearTimeout(suppressionTimer);
      if (suppressedControl) {
        suppressionTimer = setTimeout(function () { suppressedControl = ""; }, 100);
      }
    });

    keyboardInput.addEventListener("compositionstart", function () {
      if (!composing && keyboardInput.value) finishCompositionInput();
      composing = true;
    });

    keyboardInput.addEventListener("beforeinput", function (event) {
      const kind = controlKind(event.inputType);
      if (kind && suppressedControl === kind) {
        suppressedControl = "";
        if (event.cancelable) event.preventDefault();
        else skipInput = true;
        return;
      }
      suppressedControl = "";

      if (composing || event.isComposing || event.inputType === "insertCompositionText") return;

      if (kind) {
        if (event.cancelable) {
          event.preventDefault();
          if (inputSeen) finishCompositionInput();
          sendControl(kind);
        }
        return;
      }

      if (event.inputType === "insertText" || event.inputType === "insertReplacementText" ||
          event.inputType === "insertFromPaste" || event.inputType === "insertFromDrop" ||
          event.inputType === "insertFromYank") {
        let text = event.data;
        if (text == null && event.dataTransfer) text = event.dataTransfer.getData("text/plain");
        if (text != null && event.cancelable) {
          event.preventDefault();
          if (inputSeen) finishCompositionInput();
          sendTypedText(text);
        }
      }
    });

    keyboardInput.addEventListener("input", function (event) {
      if (skipInput) {
        skipInput = false;
        keyboardInput.value = inputSeen;
        return;
      }
      const kind = controlKind(event.inputType);
      if (kind && keyboardInput.value === inputSeen) {
        sendControl(kind);
      } else if (!keyboardInput.value && !inputSeen && event.data &&
                 (event.inputType === "insertText" || !event.inputType)) {
        sendTypedText(event.data);
      } else {
        reconcileInput();
      }
      if (!composing && !event.isComposing) resetKeyboardInput();
    });

    keyboardInput.addEventListener("compositionend", function () {
      reconcileInput();
      composing = false;
      // Some browsers fire a final input event after compositionend. Keep the
      // recorded text until then so that event does not resend it.
      clearTimeout(compositionTimer);
      compositionTimer = setTimeout(function () {
        if (!composing) finishCompositionInput();
      }, 0);
    });

    keyboardInput.addEventListener("focus", function () {
      if (isTouchDevice()) beginMobileSession();
    });
    keyboardInput.addEventListener("blur", function () {
      setTimeout(function () {
        if (document.activeElement === keyboardInput) return;
        if (mobileSession) endMobileSession();
      }, 0);
    });

    viewport.addEventListener("click", function () {
      const selection = window.getSelection();
      if (!isTouchDevice() && selection && !selection.isCollapsed && viewport.contains(selection.anchorNode)) return;
      focusTerminal();
    });
    viewport.addEventListener("focus", function () {
      if (isTouchDevice()) focusTerminal();
    });

    if (keyboardBtn) {
      keyboardBtn.addEventListener("click", function () {
        if (!touchInteraction && window.matchMedia("(any-pointer: coarse)").matches) touchInteraction = true;
        focusTerminal(true);
      });
    }

    const extraButtons = [];
    if (terminalKeys) terminalKeys.querySelectorAll("[data-term-key]").forEach(function (button) {
      extraButtons.push(button);
      button.addEventListener("click", function () {
        const key = button.getAttribute("data-term-key");
        if (connected) {
          if (composing || inputSeen) finishCompositionInput();
          sendBytes(key === "CtrlC" ? [3] : specialKeyBytes(key));
        }
        if (!isTouchDevice()) {
          focusTerminal();
        } else if (document.activeElement !== keyboardInput) {
          // Restore typing focus without moving the page for an auxiliary key.
          suppressAuxiliaryReveal = true;
          focusTerminal();
          suppressAuxiliaryReveal = false;
        }
      });
    });

    // Keep the keyboard open when an auxiliary key button is pressed.
    function keepFocus(event) {
      if (document.activeElement === keyboardInput) event.preventDefault();
    }
    extraButtons.concat(keyboardBtn ? [keyboardBtn] : []).forEach(function (button) {
      button.addEventListener("mousedown", keepFocus);
      button.addEventListener("pointerdown", function (event) {
        if (event.pointerType !== "mouse") keepFocus(event);
      });
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () {
        if (!mobileSession || document.activeElement !== keyboardInput) return;
        clearTimeout(viewportTimer);
        viewportTimer = setTimeout(function () {
          viewportTimer = null;
          if (!mobileSession || document.activeElement !== keyboardInput) return;
          if (Math.abs(visualHeight() - lastVisualHeight) < 100) return;
          // A pending reveal will measure the latest viewport itself.
          if (revealTimer) return;
          fitMobileTerminal();
        }, 250);
      });
    }
  }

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

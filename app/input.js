(function () {
  'use strict';

  // KeyboardEvent.code (physical key) -> Windows virtual-key code, which is what Sunshine expects.
  const VK = {
    Backspace: 0x08, Tab: 0x09, Enter: 0x0d, NumpadEnter: 0x0d, Pause: 0x13, CapsLock: 0x14, Escape: 0x1b, Space: 0x20,
    PageUp: 0x21, PageDown: 0x22, End: 0x23, Home: 0x24, ArrowLeft: 0x25, ArrowUp: 0x26, ArrowRight: 0x27, ArrowDown: 0x28,
    PrintScreen: 0x2c, Insert: 0x2d, Delete: 0x2e,
    MetaLeft: 0x5b, MetaRight: 0x5c, OSLeft: 0x5b, OSRight: 0x5c, ContextMenu: 0x5d,
    Numpad0: 0x60, Numpad1: 0x61, Numpad2: 0x62, Numpad3: 0x63, Numpad4: 0x64, Numpad5: 0x65, Numpad6: 0x66, Numpad7: 0x67, Numpad8: 0x68, Numpad9: 0x69,
    NumpadMultiply: 0x6a, NumpadAdd: 0x6b, NumpadSubtract: 0x6d, NumpadDecimal: 0x6e, NumpadDivide: 0x6f,
    NumLock: 0x90, ScrollLock: 0x91,
    ShiftLeft: 0xa0, ShiftRight: 0xa1, ControlLeft: 0xa2, ControlRight: 0xa3, AltLeft: 0xa4, AltRight: 0xa5,
    Semicolon: 0xba, Equal: 0xbb, Comma: 0xbc, Minus: 0xbd, Period: 0xbe, Slash: 0xbf, Backquote: 0xc0,
    BracketLeft: 0xdb, Backslash: 0xdc, BracketRight: 0xdd, Quote: 0xde, IntlBackslash: 0xe2,
    // IME keys (Korean Hangul/Hanja, Japanese Kana/Henkan/Muhenkan) so the host's input method gets them.
    Lang1: 0x15, Lang2: 0x19, KanaMode: 0x15, Convert: 0x1c, NonConvert: 0x1d, IntlRo: 0xc1, IntlYen: 0xdc,
    AudioVolumeMute: 0xad, AudioVolumeDown: 0xae, AudioVolumeUp: 0xaf, MediaTrackNext: 0xb0, MediaTrackPrevious: 0xb1, MediaStop: 0xb2, MediaPlayPause: 0xb3,
  };
  for (let i = 0; i < 26; i += 1) VK['Key' + String.fromCharCode(65 + i)] = 0x41 + i;
  for (let i = 0; i < 10; i += 1) VK['Digit' + i] = 0x30 + i;
  for (let i = 1; i <= 24; i += 1) VK['F' + i] = 0x6f + i;

  const MODIFIER = { SHIFT: 0x01, CTRL: 0x02, ALT: 0x04, META: 0x08 };
  // Standard Gamepad mapping (https://w3c.github.io/gamepad/#remapping) -> GameStream button flags
  const GAMEPAD_BUTTONS = [
    0x1000, // 0 A
    0x2000, // 1 B
    0x4000, // 2 X
    0x8000, // 3 Y
    0x0100, // 4 LB
    0x0200, // 5 RB
    0, // 6 LT (analog)
    0, // 7 RT (analog)
    0x0020, // 8 Back / View
    0x0010, // 9 Start / Menu
    0x0040, // 10 LS click
    0x0080, // 11 RS click
    0x0001, // 12 Up
    0x0002, // 13 Down
    0x0004, // 14 Left
    0x0008, // 15 Right
    0x0400, // 16 Guide
    0x200000, // 17 Misc (share / capture / touchpad click on some pads)
  ];
  const WHEEL_DELTA = 120;
  const STICK_DEADZONE = 0.08;

  function modifiersOf(event) {
    return (event.shiftKey ? MODIFIER.SHIFT : 0) | (event.ctrlKey ? MODIFIER.CTRL : 0) | (event.altKey ? MODIFIER.ALT : 0) | (event.metaKey ? MODIFIER.META : 0);
  }

  function isPasteShortcut(code, modifiers) {
    if (code === 'Insert') return modifiers === MODIFIER.SHIFT;
    return code === 'KeyV' && Boolean(modifiers & (MODIFIER.CTRL | MODIFIER.META)) && !(modifiers & MODIFIER.ALT);
  }

  function axis(value) {
    const v = Number(value) || 0;
    if (Math.abs(v) < STICK_DEADZONE) return 0;
    return Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  }

  // Map a pointer position to host coordinates, honouring the canvas' object-fit (contain / fill / cover).
  function videoMetrics(canvas) {
    const rect = canvas.getBoundingClientRect();
    // A canvas drawn by the media worker reports the video size in data attributes (its own width is fixed).
    const width = Number(canvas.dataset.videoWidth) || canvas.width || 1;
    const height = Number(canvas.dataset.videoHeight) || canvas.height || 1;
    const fit = typeof getComputedStyle === 'function' ? getComputedStyle(canvas).objectFit : 'contain';
    const scaleX = fit === 'fill' ? (rect.width / width || 1)
      : fit === 'cover' ? (Math.max(rect.width / width, rect.height / height) || 1)
        : (Math.min(rect.width / width, rect.height / height) || 1);
    const scaleY = fit === 'fill' ? (rect.height / height || 1) : scaleX;
    return { rect, width, height, scaleX, scaleY };
  }

  function videoPoint(canvas, clientX, clientY) {
    const { rect, width, height, scaleX, scaleY } = videoMetrics(canvas);
    const drawnWidth = width * scaleX;
    const drawnHeight = height * scaleY;
    const left = rect.left + (rect.width - drawnWidth) / 2;
    const top = rect.top + (rect.height - drawnHeight) / 2;
    const x = (clientX - left) / scaleX;
    const y = (clientY - top) / scaleY;
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    return { x: Math.round(x), y: Math.round(y), width, height };
  }

  // Modes: 'game' locks the pointer on click and sends relative motion (the classic GameStream behaviour);
  // 'desktop' never locks it: absolute positions, local cursor, touch gestures and a soft keyboard.
  const isEditable = (element) => Boolean(element && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName)));

  // This page, for the bridge: its gamepads keep their place on the host when its socket reconnects.
  const PAGE_ID = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const NEUTRAL_PAD = { buttons: 0, leftTrigger: 0, rightTrigger: 0, leftStickX: 0, leftStickY: 0, rightStickX: 0, rightStickY: 0 };

  // Keyboard input goes two ways:
  //   - raw keys (the default): physical keys as virtual-key codes, and the host's own input method composes
  //     text. This device's input method must stay out of it, or both compose the same keys. A non-editable
  //     canvas isn't enough: Chrome and Edge keep a CJK input method on for it (keys arrive as 229 / "Process"
  //     and its candidate window shows). So with a mouse, focus sits on keySink, a hidden password field:
  //     browsers turn input methods off in password fields (macOS switches to a Roman layout). Touch-only
  //     devices keep the canvas, where a focused field would bring up the on-screen keyboard;
  //   - text (the soft keyboard's textarea is focused): this device's input method composes and the committed
  //     text is sent as Unicode; only keys that don't type (Enter, arrows, shortcuts) go as raw keys.
  // beforePaste(): called on paste shortcuts; while the promise it returns is pending, the keystroke is held back so
  // the host pastes this device's clipboard (clipboard sync) rather than its own old content. Resolving false
  // drops it (large content waiting for the user's go-ahead).
  // getTouchMode(): how touches drive the host's mouse in desktop mode - 'direct' (the cursor goes where the
  // finger is) or 'trackpad' (the screen is a laptop trackpad: drag moves the cursor, tap clicks).
  // blockLocalIme(): whether raw keys go through keySink (a setting; off = focus on the canvas as before).
  function createInputController({ canvas, send, isEnabled = () => true, onStateChange, shouldCapturePointer = () => true, onQuit, getMode = () => 'game', getTouchMode = () => 'direct', getTouchDpi = () => 100, textInput = null, keySink = null, blockLocalIme = () => true, beforePaste = null } = {}) {
    if (!canvas || typeof send !== 'function') throw new TypeError('createInputController needs a canvas and a send function');
    const pressedKeys = new Map(); // code -> vk
    const pressedButtons = new Set();
    const panelButtons = new Set(); // held on the on-screen mouse: a finger lifted elsewhere doesn't release them
    const pads = new Map(); // gamepad.index -> { controllerNumber, lastKey }
    const listeners = [];
    let queue = [];
    let flushScheduled = false;
    let pendingDx = 0;
    let pendingDy = 0;
    let pendingAbs = null;
    let motionFrame = null;
    let wheelRemainder = 0;
    let hwheelRemainder = 0;
    let gamepadFrame = null;
    let stopped = false;
    // Events held back while a paste waits for the clipboard to reach the host: { events: [[event, paste]], open,
    // paste, dropped }. Pasting again meanwhile adds to it; it all goes out once the last paste is settled.
    let held = null;
    const stats = { events: 0, pointerLocked: false, gamepads: 0, sticky: [] };
    // Modifiers latched from the touch key bar (no physical Ctrl / Alt / Win on a phone): they go down before
    // the next key or typed character and come up after it.
    const sticky = new Set();

    const on = (target, type, handler, options) => {
      target.addEventListener(type, handler, options);
      listeners.push(() => target.removeEventListener(type, handler, options));
    };
    const pointerLocked = () => document.pointerLockElement === canvas;
    const desktopMode = () => getMode() === 'desktop';
    const active = () => !stopped && isEnabled();
    const notify = () => onStateChange?.({ ...stats });

    const flush = () => {
      flushScheduled = false;
      if (pendingDx || pendingDy) {
        queue.push({ kind: 'mouse-rel', dx: pendingDx, dy: pendingDy });
        pendingDx = 0;
        pendingDy = 0;
      }
      if (pendingAbs) {
        queue.push({ kind: 'mouse-abs', ...pendingAbs });
        pendingAbs = null;
      }
      if (!queue.length) return;
      const events = queue;
      queue = [];
      stats.events += events.length;
      send({ type: 'input', events });
    };
    // Discrete events (keys/buttons) go out in the same task; motion is coalesced to one message per task.
    const push = (event) => {
      if (!active()) return;
      if (held) { held.events.push([event, held.paste]); return; }
      queue.push(event);
      schedule();
    };
    const schedule = () => {
      if (flushScheduled) return;
      flushScheduled = true;
      queueMicrotask(flush);
    };
    const scheduleMotion = () => {
      if (motionFrame != null) return;
      motionFrame = requestAnimationFrame(() => {
        motionFrame = null;
        flush();
      });
    };

    // A promise resolving false drops the held paste key. Other keys, including modifier releases, still go out.
    const holdUntil = (promise, pasteKey, timeoutMs = 3000) => {
      const hold = held = held || { events: [], open: 0, paste: 0, dropped: new Set() };
      const paste = ++hold.paste;
      hold.open += 1;
      let settled = false;
      const release = (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (value === false) hold.dropped.add(paste);
        hold.open -= 1;
        if (hold.open || held !== hold) return;
        held = null;
        for (const [event, during] of hold.events) {
          if (!(event.kind === 'key' && event.keyCode === pasteKey && hold.dropped.has(during))) push(event);
        }
      };
      const timer = setTimeout(release, timeoutMs);
      Promise.resolve(promise).catch(() => {}).then(release);
    };

    // Where raw keys go (see the note above createInputController): keySink with a mouse, else the canvas.
    const sinkUsable = () => Boolean(keySink && blockLocalIme() && window.matchMedia?.('(any-pointer: fine)').matches);
    const focusKeys = () => {
      const target = sinkUsable() ? keySink : canvas;
      if (document.activeElement === target) return;
      if (target === canvas && canvas.tabIndex < 0 && !canvas.hasAttribute('tabindex')) canvas.tabIndex = -1;
      try { target.focus({ preventScroll: true }); } catch { /* not focusable */ }
    };
    if (document.activeElement !== textInput && (sinkUsable() || isEditable(document.activeElement))) focusKeys();
    if (keySink) {
      // Raw keys are prevented from typing; whatever still lands (a paste clipboard sync didn't take) is dropped.
      on(keySink, 'input', () => { keySink.value = ''; });
      // A click on a toolbar button takes focus with it: hand it back so the next key isn't composed here.
      on(document, 'focusin', (event) => {
        if (!active() || !sinkUsable() || event.target === keySink || event.target === textInput || isEditable(event.target)) return;
        setTimeout(() => { if (active() && document.activeElement === event.target) focusKeys(); }, 0);
      });
    }

    const releaseAll = () => {
      held = null; // what it held is released below as key / button ups
      for (const [code, vk] of pressedKeys) queue.push({ kind: 'key', keyCode: vk, down: false, modifiers: 0, code });
      pressedKeys.clear();
      for (const button of new Set([...pressedButtons, ...panelButtons])) queue.push({ kind: 'mouse-button', button, down: false });
      pressedButtons.clear();
      panelButtons.clear();
      if (queue.length) flush();
    };

    // ----- keyboard -----
    on(window, 'keydown', (event) => {
      if (!active()) return;
      // Ctrl+Alt+Shift+Q ends the session, Z toggles mouse capture (the usual GameStream client shortcuts).
      // S toggles the stats overlay; the page handles it, it just must not reach the host.
      if (event.ctrlKey && event.altKey && event.shiftKey && (event.code === 'KeyS' || event.code === 'KeyF')) {
        event.preventDefault();
        return;
      }
      if (event.ctrlKey && event.altKey && event.shiftKey && (event.code === 'KeyQ' || event.code === 'KeyZ')) {
        event.preventDefault();
        releaseAll();
        if (event.code === 'KeyQ') onQuit?.();
        else if (pointerLocked()) document.exitPointerLock?.();
        else requestCapture();
        return;
      }
      const vk = VK[event.code];
      if (!vk) return;
      if (event.target === textInput && textInput) {
        // This device's input method is composing, or the key types a character: the text arrives through the
        // textarea's input / composition events instead.
        if (event.isComposing || event.keyCode === 229 || event.key === 'Process') return;
        const typesText = event.key.length === 1 && ((!event.ctrlKey && !event.metaKey && !event.altKey) || event.getModifierState?.('AltGraph'));
        if (typesText) return;
      } else if (event.target === keySink ? !sinkUsable() : isEditable(event.target) || sinkUsable()) {
        focusKeys();
      }
      // Let the browser's paste event through (it carries this device's clipboard) and hold the
      // keystroke until clipboard sync has put that content on the host.
      const modifiers = modifiersOf(event);
      if (beforePaste && isPasteShortcut(event.code, modifiers) && !event.repeat && (event.target !== textInput || event.code === 'Insert')) {
        const pending = beforePaste();
        if (pending) holdUntil(pending, vk);
        else event.preventDefault();
      } else {
        event.preventDefault();
      }
      if (event.repeat && pressedKeys.has(event.code)) {
        push({ kind: 'key', keyCode: vk, down: true, modifiers });
        return;
      }
      pressedKeys.set(event.code, vk);
      push({ kind: 'key', keyCode: vk, down: true, modifiers });
    }, true);
    on(window, 'keyup', (event) => {
      if (!active()) return;
      const vk = VK[event.code];
      if (!vk) return;
      if (!pressedKeys.has(event.code)) return; // its keydown went to the textarea as text, or came before the stream
      event.preventDefault();
      pressedKeys.delete(event.code);
      push({ kind: 'key', keyCode: vk, down: false, modifiers: modifiersOf(event) });
    }, true);
    on(window, 'blur', releaseAll);
    on(document, 'visibilitychange', () => { if (document.hidden) { releaseAll(); restPads(); } });

    // ----- mouse -----
    const requestCapture = () => {
      if (!active() || pointerLocked() || !canvas.requestPointerLock) return;
      try {
        const result = canvas.requestPointerLock({ unadjustedMovement: true });
        if (result?.catch) result.catch(() => { try { canvas.requestPointerLock(); } catch { /* not allowed */ } });
      } catch {
        try { canvas.requestPointerLock(); } catch { /* not allowed */ }
      }
    };
    on(document, 'pointerlockchange', () => {
      stats.pointerLocked = pointerLocked();
      notify();
    });
    on(canvas, 'pointerdown', (event) => {
      if (!active()) return;
      if (event.pointerType === 'touch' && desktopMode()) return; // handled by the touch gestures below
      event.preventDefault();
      // A mouse click puts the keyboard back on raw keys (and closes any input method on this device).
      if (event.pointerType !== 'touch') focusKeys();
      if (!pointerLocked() && !desktopMode() && shouldCapturePointer()) requestCapture();
      if (!pointerLocked()) {
        const point = videoPoint(canvas, event.clientX, event.clientY);
        if (!point) return;
        // Move first, then press: otherwise the host clicks at the previous cursor position.
        pendingAbs = point;
        flush();
      }
      const button = event.button + 1;
      if (button < 1 || button > 5) return;
      pressedButtons.add(button);
      push({ kind: 'mouse-button', button, down: true });
    });
    on(window, 'pointerup', (event) => {
      if (!active()) return;
      if (event.pointerType === 'touch' && desktopMode()) return;
      const button = event.button + 1;
      if (!pressedButtons.has(button)) return;
      pressedButtons.delete(button);
      push({ kind: 'mouse-button', button, down: false });
    });
    on(window, 'pointermove', (event) => {
      if (!active()) return;
      if (event.pointerType === 'touch' && desktopMode()) return;
      if (pointerLocked()) {
        pendingDx += event.movementX || 0;
        pendingDy += event.movementY || 0;
      } else if (event.target === canvas || pressedButtons.size) {
        const point = videoPoint(canvas, event.clientX, event.clientY);
        // The host draws its own cursor into the video; the local one is hidden over the picture (styles.css)
        // and shown again over the letterbox bars.
        if (event.target === canvas) {
          if (point) delete canvas.dataset.pointerOutside;
          else canvas.dataset.pointerOutside = '';
        }
        if (!point) return;
        pendingAbs = point;
      } else {
        return;
      }
      scheduleMotion();
    });
    on(canvas, 'contextmenu', (event) => { if (active()) event.preventDefault(); });
    on(canvas, 'wheel', (event) => {
      if (!active()) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 800 : 1;
      // 100 CSS px of wheel travel ~= one 120-unit notch, which matches typical Windows scrolling.
      wheelRemainder += (-event.deltaY * unit * WHEEL_DELTA) / 100;
      hwheelRemainder += (event.deltaX * unit * WHEEL_DELTA) / 100;
      const vertical = Math.trunc(wheelRemainder);
      const horizontal = Math.trunc(hwheelRemainder);
      wheelRemainder -= vertical;
      hwheelRemainder -= horizontal;
      if (vertical) push({ kind: 'scroll', amount: vertical });
      if (horizontal) push({ kind: 'hscroll', amount: horizontal });
    }, { passive: false });

    // ----- touch gestures (desktop mode) -----
    // Direct: one finger tap = click there, drag or long-press then drag = left-button drag.
    // Trackpad: one finger drag = move the cursor, tap = click where the cursor is, tap then drag or long-press
    // then drag = left-button drag.
    // Both: two fingers tap = right click, drag = scroll.
    const touches = new Map();
    let gesture = null;
    let lastTapAt = 0; // trackpad: a touch soon after a tap drags
    const LONG_PRESS_MS = 550;
    const TAP_SLOP_PX = 10;
    const DOUBLE_TAP_MS = 280;
    const trackpad = () => getTouchMode() === 'trackpad';
    // Finger travel -> host pixels: one screen pixel of the picture per CSS pixel, faster for quick strokes.
    let relRemainderX = 0;
    let relRemainderY = 0;
    const moveBy = (dx, dy, dt) => {
      const { scaleX } = videoMetrics(canvas);
      const scale = 1 / (scaleX || 1);
      const speed = Math.hypot(dx, dy) / Math.max(dt, 1); // CSS px per ms
      const dpi = Math.max(25, Math.min(300, Number(getTouchDpi()) || 100)) / 100;
      const gain = scale * dpi * Math.min(3, 1.2 + speed * 0.9);
      relRemainderX += dx * gain;
      relRemainderY += dy * gain;
      const x = Math.trunc(relRemainderX);
      const y = Math.trunc(relRemainderY);
      relRemainderX -= x;
      relRemainderY -= y;
      if (x || y) { pendingDx += x; pendingDy += y; scheduleMotion(); }
    };
    const clickHere = (button) => {
      flush();
      push({ kind: 'mouse-button', button, down: true });
      push({ kind: 'mouse-button', button, down: false });
    };
    const moveTo = (x, y) => {
      const point = videoPoint(canvas, x, y);
      if (point) { pendingAbs = point; scheduleMotion(); }
      return point;
    };
    const click = (button, x, y) => {
      if (!moveTo(x, y)) return;
      flush();
      push({ kind: 'mouse-button', button, down: true });
      push({ kind: 'mouse-button', button, down: false });
    };
    const endGesture = () => {
      if (gesture?.timer) clearTimeout(gesture.timer);
      if (gesture?.dragging) push({ kind: 'mouse-button', button: 1, down: false });
      gesture = null;
    };
    const beginLeftDrag = () => {
      if (!gesture || gesture.dragging) return;
      gesture.dragging = true;
      if (gesture.trackpad) {
        flush();
      } else {
        moveTo(gesture.startX, gesture.startY);
        flush();
      }
      push({ kind: 'mouse-button', button: 1, down: true });
    };
    on(canvas, 'pointerdown', (event) => {
      if (!active() || event.pointerType !== 'touch' || !desktopMode()) return;
      event.preventDefault();
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY, at: performance.now() });
      if (touches.size === 1) {
        const now = performance.now();
        gesture = { fingers: 1, startX: event.clientX, startY: event.clientY, startAt: now, moved: false, dragging: false, longPressed: false, timer: null, trackpad: trackpad(), afterTap: now - lastTapAt < DOUBLE_TAP_MS };
        gesture.timer = setTimeout(() => {
          if (!gesture || gesture.moved || gesture.fingers !== 1) return;
          gesture.longPressed = true;
          beginLeftDrag();
        }, LONG_PRESS_MS);
      } else if (touches.size === 2 && gesture) {
        clearTimeout(gesture.timer);
        if (gesture.dragging) push({ kind: 'mouse-button', button: 1, down: false });
        const [a, b] = [...touches.values()];
        Object.assign(gesture, { fingers: 2, dragging: false, scrolled: false, midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2 });
      }
    });
    on(window, 'pointermove', (event) => {
      if (!active() || event.pointerType !== 'touch' || !desktopMode() || !touches.has(event.pointerId) || !gesture) return;
      event.preventDefault();
      const previous = touches.get(event.pointerId);
      const now = performance.now();
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY, at: now });
      if (gesture.fingers === 1) {
        if (!gesture.moved && Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < TAP_SLOP_PX) return;
        gesture.moved = true;
        clearTimeout(gesture.timer);
        if (gesture.longPressed) {
          if (gesture.trackpad) moveBy(event.clientX - previous.x, event.clientY - previous.y, now - previous.at);
          else moveTo(event.clientX, event.clientY);
          return;
        }
        if (gesture.trackpad) {
          // Tap, then touch again and drag: the left button stays down for the drag (as on a laptop trackpad).
          if (gesture.afterTap && !gesture.dragging) {
            gesture.dragging = true;
            flush();
            push({ kind: 'mouse-button', button: 1, down: true });
          }
          moveBy(event.clientX - previous.x, event.clientY - previous.y, now - previous.at);
          return;
        }
        if (!gesture.dragging) {
          gesture.dragging = true;
          moveTo(gesture.startX, gesture.startY);
          flush();
          push({ kind: 'mouse-button', button: 1, down: true });
        }
        moveTo(event.clientX, event.clientY);
      } else if (gesture.fingers === 2 && touches.size === 2) {
        const [a, b] = [...touches.values()];
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        // Natural scrolling: content follows the fingers.
        wheelRemainder += ((midY - gesture.midY) * WHEEL_DELTA) / 40;
        hwheelRemainder += ((gesture.midX - midX) * WHEEL_DELTA) / 40;
        gesture.midX = midX;
        gesture.midY = midY;
        const vertical = Math.trunc(wheelRemainder);
        const horizontal = Math.trunc(hwheelRemainder);
        wheelRemainder -= vertical;
        hwheelRemainder -= horizontal;
        if (vertical) { gesture.scrolled = true; push({ kind: 'scroll', amount: vertical }); }
        if (horizontal) { gesture.scrolled = true; push({ kind: 'hscroll', amount: horizontal }); }
      }
    });
    const touchEnd = (event) => {
      if (event.pointerType !== 'touch' || !touches.has(event.pointerId)) return;
      touches.delete(event.pointerId);
      if (!gesture || !active()) { if (!touches.size) endGesture(); return; }
      if (touches.size) return;
      const quick = performance.now() - gesture.startAt < 350;
      if (event.type !== 'pointercancel') {
        if (gesture.fingers === 2 && !gesture.scrolled && quick) {
          if (gesture.trackpad) clickHere(3);
          else click(3, gesture.startX, gesture.startY);
        } else if (gesture.fingers === 1 && !gesture.moved && !gesture.longPressed) {
          if (gesture.trackpad) { clickHere(1); lastTapAt = performance.now(); }
          else click(1, gesture.startX, gesture.startY);
        }
      }
      endGesture();
    };
    on(window, 'pointerup', touchEnd);
    on(window, 'pointercancel', touchEnd);

    // ----- soft keyboard (touch devices): a hidden textarea turns typed text into UTF-8 text input -----
    const MODIFIER_FLAG = { ControlLeft: MODIFIER.CTRL, AltLeft: MODIFIER.ALT, ShiftLeft: MODIFIER.SHIFT, MetaLeft: MODIFIER.META };
    const stickyChanged = () => { stats.sticky = [...sticky]; notify(); };
    // A key (KeyboardEvent.code) with the latched modifiers around it; they are released afterwards.
    const pressKey = (code) => {
      const vk = VK[code];
      if (!vk || !active()) return false;
      const mods = [...sticky];
      const flags = mods.reduce((value, mod) => value | (MODIFIER_FLAG[mod] || 0), 0);
      const sendChord = () => {
        if (!active()) return;
        mods.forEach((mod) => push({ kind: 'key', keyCode: VK[mod], down: true, modifiers: flags }));
        push({ kind: 'key', keyCode: vk, down: true, modifiers: flags });
        push({ kind: 'key', keyCode: vk, down: false, modifiers: flags });
        mods.reverse().forEach((mod) => push({ kind: 'key', keyCode: VK[mod], down: false, modifiers: 0 }));
      };
      const pending = isPasteShortcut(code, flags) ? beforePaste?.({ fromKeybar: true }) : null;
      if (pending) {
        void pending.then((sent) => { if (sent !== false) sendChord(); }, () => {});
      } else {
        sendChord();
      }
      if (sticky.size) { sticky.clear(); stickyChanged(); }
      return true;
    };
    // A typed character while a modifier is latched is a shortcut (Ctrl + C), not text: as the physical key.
    const CHAR_CODES = { ' ': 'Space', '-': 'Minus', '=': 'Equal', ',': 'Comma', '.': 'Period', '/': 'Slash', ';': 'Semicolon', "'": 'Quote', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', '`': 'Backquote' };
    const codeOfChar = (char) => /^[a-z]$/i.test(char) ? 'Key' + char.toUpperCase() : /^[0-9]$/.test(char) ? 'Digit' + char : CHAR_CODES[char] || null;
    const sendText = (text) => {
      if (sticky.size && [...text].length === 1 && codeOfChar(text)) { pressKey(codeOfChar(text)); return; }
      // Sunshine takes at most 32 UTF-8 bytes per text packet.
      let chunk = '';
      for (const char of text) {
        if (new TextEncoder().encode(chunk + char).length > 32) { push({ kind: 'text', text: chunk }); chunk = ''; }
        chunk += char;
      }
      if (chunk) push({ kind: 'text', text: chunk });
    };
    const tapKey = (vk) => {
      if (sticky.size) { pressKey(Object.keys(VK).find((code) => VK[code] === vk)); return; }
      push({ kind: 'key', keyCode: vk, down: true, modifiers: 0 });
      push({ kind: 'key', keyCode: vk, down: false, modifiers: 0 });
    };
    if (textInput) {
      // Composed text (CJK input methods, and words on Android keyboards) is sent once, when committed.
      let composing = false;
      on(textInput, 'compositionstart', () => { composing = true; });
      on(textInput, 'compositionend', (event) => {
        composing = false;
        if (active() && event.data) sendText(event.data);
        textInput.value = '';
      });
      on(textInput, 'input', (event) => {
        if (!active()) return;
        if (composing || event.isComposing) return;
        if (/Composition/.test(event.inputType || '')) { textInput.value = ''; return; } // committed in compositionend
        if (event.inputType === 'deleteContentBackward') tapKey(VK.Backspace);
        else if (event.inputType === 'insertLineBreak') tapKey(VK.Enter);
        else if (event.data) sendText(event.data);
        else if (textInput.value) sendText(textInput.value);
        textInput.value = '';
      });
      // Hardware-like keys from soft keyboards that do send a usable code (Enter/Backspace on some platforms).
      on(textInput, 'keydown', (event) => {
        if (event.key === 'Enter' && !VK[event.code]) { event.preventDefault(); tapKey(VK.Enter); }
        if (event.key === 'Backspace' && !VK[event.code] && !textInput.value) { event.preventDefault(); tapKey(VK.Backspace); }
      });
    }

    // ----- gamepads -----
    // The on-screen gamepad (touchbar.js) is a controller of its own next to any real ones.
    let virtualPad = null; // { controllerNumber, lastKey }
    const controllerMask = () => {
      let mask = 0;
      for (const pad of pads.values()) mask |= 1 << pad.controllerNumber;
      if (virtualPad) mask |= 1 << virtualPad.controllerNumber;
      return mask;
    };
    const freeControllerNumber = () => {
      const used = new Set([...pads.values()].map((item) => item.controllerNumber));
      if (virtualPad) used.add(virtualPad.controllerNumber);
      let controllerNumber = 0;
      while (used.has(controllerNumber) && controllerNumber < 15) controllerNumber += 1;
      return controllerNumber;
    };
    // Nothing held any more; also unplugs it when the gamepad has just left the mask. Unlike push() this works while
    // input is paused (page hidden, settings open).
    const neutralPad = (controllerNumber) => {
      queue.push({ kind: 'gamepad', page: PAGE_ID, controllerNumber, activeGamepadMask: controllerMask(), ...NEUTRAL_PAD });
      flush();
    };
    // Gamepads aren't read while the page is hidden or the settings are open: let go of what they held, or the
    // host would keep walking. The next state that is read goes out again.
    const restPads = () => {
      for (const pad of virtualPad ? [...pads.values(), virtualPad] : pads.values()) {
        if (!pad.lastKey) continue;
        pad.lastKey = '';
        neutralPad(pad.controllerNumber);
      }
    };
    const pollGamepads = () => {
      gamepadFrame = null;
      if (stopped) return;
      const list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
      for (const gamepad of list) {
        if (!gamepad || !gamepad.connected) continue;
        let pad = pads.get(gamepad.index);
        if (!pad) {
          pad = { controllerNumber: freeControllerNumber(), lastKey: '', arrived: false };
          pads.set(gamepad.index, pad);
          stats.gamepads = pads.size;
          notify();
        }
        if (!active()) { restPads(); continue; }
        if (!pad.arrived) {
          pad.arrived = true;
          const hasRumble = Boolean(gamepad.vibrationActuator);
          push({ kind: 'gamepad-arrival', page: PAGE_ID, controllerNumber: pad.controllerNumber, type: 1, capabilities: 0x01 | (hasRumble ? 0x02 : 0), supportedButtonFlags: 0x20f7ff });
        }
        let buttons = 0;
        gamepad.buttons.forEach((button, index) => { if (button?.pressed && GAMEPAD_BUTTONS[index]) buttons |= GAMEPAD_BUTTONS[index]; });
        const state = {
          kind: 'gamepad',
          page: PAGE_ID,
          controllerNumber: pad.controllerNumber,
          activeGamepadMask: controllerMask(),
          buttons,
          leftTrigger: Math.round((gamepad.buttons[6]?.value || 0) * 255),
          rightTrigger: Math.round((gamepad.buttons[7]?.value || 0) * 255),
          leftStickX: axis(gamepad.axes[0]),
          leftStickY: -axis(gamepad.axes[1]),
          rightStickX: axis(gamepad.axes[2]),
          rightStickY: -axis(gamepad.axes[3]),
        };
        const key = [state.buttons, state.leftTrigger, state.rightTrigger, state.leftStickX, state.leftStickY, state.rightStickX, state.rightStickY, state.activeGamepadMask].join(',');
        if (key !== pad.lastKey) {
          pad.lastKey = key;
          push(state);
        }
      }
      if (pads.size) gamepadFrame = requestAnimationFrame(pollGamepads);
    };
    const startGamepadPolling = () => { if (!gamepadFrame && !stopped) gamepadFrame = requestAnimationFrame(pollGamepads); };
    on(window, 'gamepadconnected', startGamepadPolling);
    on(window, 'gamepaddisconnected', (event) => {
      const pad = pads.get(event.gamepad.index);
      if (!pad) return;
      pads.delete(event.gamepad.index);
      stats.gamepads = pads.size;
      // Report a neutral state with this controller removed from the active mask.
      neutralPad(pad.controllerNumber);
      notify();
    });
    if (navigator.getGamepads && Array.from(navigator.getGamepads()).some(Boolean)) startGamepadPolling();

    // State of the on-screen gamepad ({ buttons, leftTrigger, ..., rightStickY } in GameStream units), or null
    // to unplug it. It plugs itself in on its first state.
    const virtualGamepad = (input) => {
      if (!active()) return;
      if (!input) {
        if (!virtualPad) return;
        const { controllerNumber } = virtualPad;
        virtualPad = null;
        neutralPad(controllerNumber);
        if (navigator.vibrate) navigator.vibrate(0);
        return;
      }
      if (!virtualPad) {
        virtualPad = { controllerNumber: freeControllerNumber(), lastKey: '' };
        push({ kind: 'gamepad-arrival', page: PAGE_ID, controllerNumber: virtualPad.controllerNumber, type: 1, capabilities: 0x01 | (navigator.vibrate ? 0x02 : 0), supportedButtonFlags: 0xf7ff });
      }
      const state = {
        kind: 'gamepad',
        page: PAGE_ID,
        controllerNumber: virtualPad.controllerNumber,
        activeGamepadMask: controllerMask(),
        buttons: input.buttons >>> 0,
        leftTrigger: input.leftTrigger | 0,
        rightTrigger: input.rightTrigger | 0,
        leftStickX: input.leftStickX | 0,
        leftStickY: input.leftStickY | 0,
        rightStickX: input.rightStickX | 0,
        rightStickY: input.rightStickY | 0,
      };
      const key = [state.buttons, state.leftTrigger, state.rightTrigger, state.leftStickX, state.leftStickY, state.rightStickX, state.rightStickY, state.activeGamepadMask].join(',');
      if (key === virtualPad.lastKey) return;
      virtualPad.lastKey = key;
      push(state);
    };

    const rumble = ({ controller, lowFreq, highFreq }) => {
      // The on-screen gamepad rumbles the phone, where it can.
      if (virtualPad?.controllerNumber === controller && navigator.vibrate) navigator.vibrate(lowFreq || highFreq ? 5000 : 0);
      const list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
      for (const [index, pad] of pads) {
        if (pad.controllerNumber !== controller) continue;
        const actuator = list[index]?.vibrationActuator;
        if (!actuator?.playEffect) continue;
        if (!lowFreq && !highFreq) { actuator.reset?.(); continue; }
        actuator.playEffect('dual-rumble', { duration: 5000, strongMagnitude: lowFreq / 65535, weakMagnitude: highFreq / 65535 }).catch?.(() => {});
      }
    };

    return {
      get stats() { return { ...stats }; },
      capture: requestCapture,
      // Switching to desktop mode releases the pointer lock.
      modeChanged() { if (desktopMode() && pointerLocked()) document.exitPointerLock?.(); },
      // Touch key bar: a key (KeyboardEvent.code) with the latched modifiers, and latching one.
      pressKey,
      virtualGamepad,
      // On-screen mouse: relative motion (CSS px, already scaled), buttons 1-5 held down / released, wheel notches.
      mouseMove(dx, dy) {
        if (!active() || (!dx && !dy)) return;
        pendingDx += Math.round(dx);
        pendingDy += Math.round(dy);
        scheduleMotion();
      },
      mouseButton(button, down) {
        if (!active() || button < 1 || button > 5 || panelButtons.has(button) === down) return;
        if (down) panelButtons.add(button); else panelButtons.delete(button);
        push({ kind: 'mouse-button', button, down });
      },
      mouseScroll(amount) { if (active() && amount) push({ kind: 'scroll', amount: Math.round(amount) }); },
      toggleModifier(code) {
        if (!MODIFIER_FLAG[code]) return;
        if (sticky.has(code)) sticky.delete(code); else sticky.add(code);
        stickyChanged();
      },
      clearModifiers() { if (sticky.size) { sticky.clear(); stickyChanged(); } },
      releaseAll,
      rumble,
      stop() {
        if (stopped) return;
        releaseAll();
        restPads();
        stopped = true;
        if (motionFrame != null) cancelAnimationFrame(motionFrame);
        motionFrame = null;
        if (gamepadFrame) cancelAnimationFrame(gamepadFrame);
        gamepadFrame = null;
        if (pointerLocked()) document.exitPointerLock?.();
        if (keySink && document.activeElement === keySink) keySink.blur();
        // A controller also stops when the stream reconnects (resize, codec switch): the fullscreen's lock stays.
        if (!document.fullscreenElement) navigator.keyboard?.unlock?.();
        listeners.splice(0).forEach((off) => off());
      },
    };
  }

  const api = { VK, GAMEPAD_BUTTONS, createInputController, videoPoint };
  if (typeof window !== 'undefined') window.SunbridgeInput = api;
  if (typeof globalThis !== 'undefined') globalThis.SunbridgeInput = api;
})();

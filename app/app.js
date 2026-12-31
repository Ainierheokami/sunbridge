(() => {
  const bridge = window.sunbridgeClient;
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const resolveNode = (target, scope = document) => target && typeof target === 'object' && target.nodeType === 1 ? target : qs(target, scope);
  const t = (key, params) => (window.t ? window.t(key, params) : key);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

  const icons = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg>',
    host: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="13" rx="2"/><path d="M8 20h8M12 17v3M8 8h3M8 12h5M16 8h.01M16 12h.01"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.2-6 4.1 12 2.3-6H21"/><path d="M3 4v16M21 4v16" opacity=".25"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="11" cy="18" r="2" fill="currentColor" stroke="none"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    'arrow-up-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/></svg>',
    'chevron-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 11 7-11 7V5Z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m10 13.5-1.3 1.3a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0"/><path d="m14 10.5 1.3-1.3a3.5 3.5 0 0 1 5 5l-3 3a3.5 3.5 0 0 1-5 0"/><path d="m8 16 8-8"/></svg>',
    browser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M7 6h.01M10 6h.01M13 6h.01"/></svg>',
    bridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 17h16M7 4v16M17 4v16"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>',
    server: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01M12 7h5M12 17h5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8.5a14 14 0 0 1 18 0M6.5 12a8.5 8.5 0 0 1 11 0M10 15.5a3.7 3.7 0 0 1 4 0M12 19h.01"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 19 6v5c0 4.3-2.4 7.7-7 10-4.6-2.3-7-5.7-7-10V6l7-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5v6l9 9 7-7-9-9H5a1 1 0 0 0-1 1Z"/><circle cx="8" cy="8" r="1"/></svg>',
    mouse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></svg>',
    gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a4 4 0 0 1 4 4v4.5a2.5 2.5 0 0 1-4.6 1.4L15 15H9l-1.4 1.9A2.5 2.5 0 0 1 3 15.5V11a4 4 0 0 1 4-4Z"/><path d="M8 10v3M6.5 11.5h3M15 11h.01M17 13h.01"/></svg>',
    keyboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    compress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2M14 9l2 2"/></svg>',
  };

  const state = {
    activeView: 'overview',
    health: null,
    hosts: [],
    selectedHost: null,
    selectedApps: [],
    diagnostic: { status: 'idle', result: null, error: null },
    streamSession: null,
    streamHost: null,
    streamApp: null,
    settings: (() => {
      // resolution: 'auto' (follow the window) or 'WxH'; controlMode: auto | desktop | game; bitrateMode: auto | fixed;
      // clipboardConfirm: MB from which clipboard transfers ask first ('1' | '4' | '16'), or 'never'.
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem('sunbridge.settings.v1') || '{}') || {}; } catch { saved = {}; }
      // videoSharpen: off | normal | strong (was the on / off switch sunbridge.setting.video-sharpness).
      // (How the picture fills the window is sunbridge.setting.video-fit, see videoFit().)
      let sharpen = 'off';
      try { if (localStorage.getItem('sunbridge.setting.video-sharpness') === 'true') sharpen = 'normal'; } catch { /* defaults */ }
      return { resolution: 'auto', width: 1920, height: 1080, fps: 60, controlMode: 'auto', bitrateMode: 'auto', codec: 'auto', clipboardConfirm: '4', videoSharpen: sharpen, ...saved };
    })(),
    activity: [],
    loading: true,
    stopping: false,
    sessionPollTimer: null,
    sessionPollBusy: false,
    sessionPollGeneration: 0,
    sessionPollError: null,
    sessionEventClose: null,
    sessionEventConnected: false,
    sessionEventError: null,
    mediaGateway: null,
    mediaGatewayState: 'waiting',
    mediaGatewayError: null,
    videoPipeline: null,
    videoDecoderState: 'waiting-keyframe',
    videoDecoderError: null,
    audioPipeline: null,
    audioDecoderState: 'waiting',
    audioDecoderError: null,
    audioContext: null,
    mediaGatewayGeneration: 0,
    bridgePollTimer: null,
    bridgePollBusy: false,
    bridgePollGeneration: 0,
    displayScale: { supported: [100, 125, 150, 175, 200, 225, 250, 300, 350], current: 100, hostId: null, target: null, displayName: null, friendlyName: null, deviceId: null },
    displayScaleSync: 0,
    displayScaleTimer: null,
    displayScaleRequest: null,
  };

  // Keep demo history isolated from real Sunshine activity so a live client never renders stale demo events.
  const activityStorageKey = bridge.isDemo ? 'sunbridge.activity.demo.v2' : 'sunbridge.activity.live.v2';

  const safeJson = (value, fallback) => {
    try { return JSON.parse(value); } catch { return fallback; }
  };

  const loadActivity = () => {
    const saved = safeJson(localStorage.getItem(activityStorageKey), []);
    state.activity = Array.isArray(saved) ? saved.slice(0, 20) : [];
  };

  const saveActivity = () => localStorage.setItem(activityStorageKey, JSON.stringify(state.activity.slice(0, 20)));

  const recordActivity = (icon, title, detailKey, params = {}) => {
    state.activity.unshift({ icon, title, detailKey, params, at: new Date().toISOString() });
    state.activity = state.activity.slice(0, 20);
    saveActivity();
  };

  const hydrateIcons = (scope = document) => {
    qsa('[data-icon]', scope).forEach((node) => {
      const icon = icons[node.dataset.icon];
      if (icon) node.innerHTML = icon;
    });
  };
  window.SunbridgeIcons = { hydrate: hydrateIcons };

  const setText = (target, value, scope = document) => {
    const node = resolveNode(target, scope);
    if (node) node.textContent = value == null ? '' : String(value);
    return node;
  };

  const setEyebrow = (target, value, scope = document) => {
    const node = resolveNode(target, scope);
    if (!node) return null;
    const dot = node.querySelector('.live-dot');
    node.replaceChildren();
    if (dot) node.append(dot, document.createTextNode(' '));
    node.append(document.createTextNode(value == null ? '' : String(value)));
    return node;
  };

  const setHtml = (target, value, scope = document) => {
    const node = resolveNode(target, scope);
    if (node) node.innerHTML = value;
    return node;
  };

  const setStatusDot = (node, status) => {
    if (!node) return;
    node.classList.remove('is-green', 'is-yellow', 'is-red');
    if (status === 'online' || status === 'ready') node.classList.add('is-green');
    if (status === 'waking' || status === 'checking') node.classList.add('is-yellow');
    if (status === 'offline' || status === 'error') node.classList.add('is-red');
  };

  const showToast = (title, detail, kind = 'info') => {
    const stack = qs('#toastStack');
    if (!stack) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const iconName = kind === 'success' ? 'check' : kind === 'warning' ? 'info' : 'pulse';
    toast.innerHTML = '<span class="toast-icon" data-icon="' + iconName + '"></span><div class="toast-copy"><strong></strong><span></span></div>';
    qs('strong', toast).textContent = title;
    qs('span', toast.querySelector('.toast-copy')).textContent = detail;
    stack.appendChild(toast);
    hydrateIcons(toast);
    window.setTimeout(() => toast.classList.add('is-leaving'), 3600);
    window.setTimeout(() => toast.remove(), 3900);
  };

  const formatBytes = (bytes) => bytes >= 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';

  // Bottom-left progress of a large clipboard transfer either way (clipboard.js onProgress), with a button that
  // cancels it; fades out once it ends.
  let clipboardProgressTimer = null;
  const renderClipboardProgress = ({ phase, direction = 'send', mime, loaded = 0, total = 0 }) => {
    const box = qs('#streamTransfer');
    if (!box) return;
    clearTimeout(clipboardProgressTimer);
    box.classList.remove('is-leaving');
    if (phase === 'idle') { box.hidden = true; return; }
    box.hidden = false;
    const receiving = direction === 'receive';
    // A download that has no bytes yet waits for the bridge to fetch it from the host.
    box.dataset.phase = phase === 'download' && !loaded ? 'fetch' : phase;
    box.dataset.direction = direction;
    box.dataset.mime = mime || '';
    qs('.stream-transfer-label', box).textContent = t(`clipboard.progress.${receiving ? 'receive' : 'send'}${mime === 'text/plain' ? 'Text' : mime === 'files' ? 'Files' : 'Image'}`);
    const percent = total ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
    qs('.stream-transfer-value', box).textContent = phase === 'upload' || (phase === 'download' && loaded) ? `${percent}% · ${formatBytes(loaded)} / ${formatBytes(total)}`
      : phase === 'download' ? t('clipboard.progress.fetch')
      : phase === 'prepare' ? t('clipboard.progress.prepare')
      : phase === 'host' ? t('clipboard.progress.host')
      : phase === 'done' ? `${t(receiving ? 'clipboard.progress.received' : 'clipboard.progress.done')} · ${formatBytes(total)}`
      : phase === 'cancelled' ? t('clipboard.progress.cancelled')
      : t('clipboard.progress.failed');
    qs('.stream-transfer-track i', box).style.width = phase === 'upload' || phase === 'download' ? percent + '%' : '';
    const cancel = qs('.stream-transfer-cancel', box);
    cancel.title = t('clipboard.cancel');
    cancel.setAttribute('aria-label', t('clipboard.cancel'));
    if (phase === 'done' || phase === 'failed' || phase === 'cancelled') {
      clipboardProgressTimer = setTimeout(() => {
        box.classList.add('is-leaving');
        clipboardProgressTimer = setTimeout(() => { box.hidden = true; box.classList.remove('is-leaving'); }, 220);
      }, phase === 'done' ? 1200 : 2500);
    }
  };

  // Files copied on the host (files.js): a card with what was copied and how to get it here - one file
  // downloads directly, several go into a folder the user picks (where the browser can) or a zip.
  const renderFilesCard = () => {
    const box = qs('#streamFiles');
    if (!box) return;
    const offer = state.fileTransfer?.hostOffer;
    if (!offer) { box.hidden = true; return; }
    const files = offer.files.filter((entry) => !entry.dir);
    const single = files.length === 1 && offer.files.length === 1;
    const canFolder = !single && state.fileTransfer.canSaveToFolder();
    box.hidden = false;
    qs('.stream-transfer-label', box).textContent = t('files.hostCopied', { count: files.length });
    qs('.stream-transfer-value', box).textContent = formatBytes(offer.totalSize);
    const names = offer.files.filter((entry) => !entry.path.includes('/')).map((entry) => entry.path);
    const shown = names.slice(0, 3).join(t('files.separator')) + (names.length > 3 ? t('files.more', { count: names.length - 3 }) : '');
    qs('.stream-transfer-detail', box).textContent = !single && !canFolder && !offer.zip ? `${shown} · ${t('files.needFolder')}` : shown;
    qs('[data-action="files-download"]', box).hidden = !single;
    qs('[data-action="files-folder"]', box).hidden = !canFolder;
    qs('[data-action="files-zip"]', box).hidden = single || !offer.zip;
    qs('[data-action="files-download"]', box).textContent = t('files.download');
    qs('[data-action="files-folder"]', box).textContent = t('files.saveFolder');
    qs('[data-action="files-zip"]', box).textContent = t('files.zip');
    const dismiss = qs('[data-action="dismiss-files"]', box);
    dismiss.title = t('files.dismiss');
    dismiss.setAttribute('aria-label', t('files.dismiss'));
  };

  // Clipboard content at or over the size setting waits for an answer here (clipboard.js onConfirm): send it,
  // send an image scaled down, receive it, or not. A newer question closes the one before it unanswered.
  const clipboardConfirmBytes = () => {
    const mb = Number(state.settings.clipboardConfirm);
    return state.settings.clipboardConfirm === 'never' || !(mb > 0) ? Infinity : mb * 1024 * 1024;
  };
  let transferAsk = null; // resolve() of the open question
  const answerTransfer = (answer) => {
    const resolve = transferAsk;
    if (!resolve) return;
    transferAsk = null;
    const box = qs('#streamTransferAsk');
    if (box) box.hidden = true;
    resolve(answer || null);
  };
  const askTransfer = ({ direction, mime, size, width, height, canScale }) => {
    answerTransfer(null);
    const box = qs('#streamTransferAsk');
    if (!box) return Promise.resolve('accept');
    const receiving = direction === 'receive';
    const kind = mime === 'text/plain' ? 'Text' : 'Image';
    qs('.stream-transfer-label', box).textContent = t(`clipboard.ask.${receiving ? 'receive' : 'send'}${kind}`);
    qs('.stream-transfer-value', box).textContent = formatBytes(size);
    const limit = formatBytes(clipboardConfirmBytes());
    qs('.stream-transfer-detail', box).textContent = [width && height ? `${width} × ${height}` : '', t('clipboard.ask.detail', { limit })].filter(Boolean).join(' · ');
    qs('.stream-transfer-decline', box).textContent = t(receiving ? 'clipboard.ask.ignore' : 'clipboard.ask.cancel');
    const scale = qs('.stream-transfer-scale', box);
    scale.hidden = !canScale;
    scale.textContent = t('clipboard.ask.scale');
    qs('.stream-transfer-accept', box).textContent = t(receiving ? 'clipboard.ask.receive' : 'clipboard.ask.send');
    box.hidden = false;
    // The buttons need the pointer: give it back from the stream's pointer lock.
    if (document.pointerLockElement) document.exitPointerLock?.();
    return new Promise((resolve) => { transferAsk = resolve; });
  };

  const errorMessage = (error) => {
    const raw = error instanceof Error ? error.message : String(error || t('common.unknown'));
    if (error?.i18nKey) {
      const localizedMessage = t(error.i18nKey);
      if (localizedMessage !== error.i18nKey) return localizedMessage;
    }
    const codeKey = `error.code.${error?.errorCode || ''}`;
    const localized = t(codeKey);
    if (localized !== codeKey) return localized;
    if (/failed to fetch|networkerror|load failed/i.test(raw)) return t('error.bridgeUnavailable');
    if (/bridge request timed out/i.test(raw)) return t('error.bridgeRequestTimeout');
    if (/timed out|timeout|超时/i.test(raw)) return t('error.requestTimeout');
    if (/pin.*(incorrect|wrong|4|four)|不正确.*pin|pin.*不正确|四位|四位数字|four digit/i.test(raw)) return t('error.invalidPin');
    if (/端口.*1.*65535|port.*between 1 and 65535|invalid.*port/i.test(raw)) return t('error.invalidPort');
    if (/地址.*(无效|不能为空|格式)|invalid.*address|address.*invalid|only supports http|仅支持 http|ipv6.*(?:缺少|格式)/i.test(raw)) return t('error.invalidAddress');
    if (/应用列表|application list|applist/i.test(raw)) return t('error.appsUnavailable');
    if (/serverinfo|无法读取 Sunshine.*主机信息|sunshine.*host information/i.test(raw)) return t('error.sunshineUnavailable');
    if (/certificate.*(?:mismatch|does not match)|证书.*(?:不一致|不匹配)/i.test(raw)) return t('error.certificateMismatch');
    if (/wake[- ]on[- ]lan|mac/i.test(raw)) return t('error.wakeMac');
    if (/rtspenc|加密 RTSP|encrypted RTSP/i.test(raw)) return t('error.rtspUnsupported');
    if (/请先.*配对|pair.*before|not paired|pair required|required.*pair/i.test(raw)) return t('error.notPaired');
    if (/没有.*主机|no host|host.*not found/i.test(raw)) return t('error.noHost');
    if (/配对|pair/i.test(raw)) return t('error.pairFailed');
    if (/sunshine.*(?:http|返回|拒绝|没有建立|did not|returned|rejected)|Sunshine .*协议状态/i.test(raw)) return t('error.sunshineRequestFailed');
    if (/econnrefused|econnreset|ehostunreach|enetunreach|enotfound|getaddrinfo|socket hang up|证书验证/i.test(raw)) return t('error.connectionFailed');
    return raw;
  };

  const hostIsOnline = (host) => Boolean(host && (host.state === 'online' || host.state === 'ready'));
  const hostByRef = (ref) => {
    if (!ref) return state.selectedHost || state.hosts[0] || null;
    return state.hosts.find((host) => host.id === ref || host.name === ref || host.address === ref) || state.selectedHost || null;
  };
  const choosePrimaryHost = () => state.selectedHost = state.selectedHost && state.hosts.find((host) => host.id === state.selectedHost.id) || state.hosts.find(hostIsOnline) || state.hosts[0] || null;
  const currentHost = () => choosePrimaryHost();
  const hostLastSeen = (host) => {
    if (!host || !host.lastSeen) return t('common.none');
    if (host.lastSeen === 'demo') return t('common.demo');
    const date = new Date(host.lastSeen);
    if (Number.isNaN(date.getTime())) return String(host.lastSeen);
    try { return new Intl.DateTimeFormat(window.SunbridgeI18n?.getLocale?.() || 'zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(date); } catch { return date.toLocaleString(); }
  };
  const formatMs = (value) => Number.isFinite(Number(value)) ? String(Math.round(Number(value))) + ' ' + t('common.ms') : '—';
  const formatLoss = (value) => Number.isFinite(Number(value)) ? Number(value).toFixed(1) + '%' : '—';
  const hostSummary = (host) => {
    if (!host) return t('overview.noHostMeta');
    return [host.os || t('common.sunshineHost'), host.gpu || t('common.unknownGpu'), host.sunshine || t('common.unknown')].join(' · ');
  };

  const renderStaticCopy = () => {
    const navKeys = { overview: 'nav.overview', hosts: 'nav.hosts', network: 'nav.network', settings: 'nav.settings', access: 'nav.access', logs: 'nav.logs' };
    qsa('.nav-item').forEach((item) => {
      const key = item.dataset.viewTarget ? navKeys[item.dataset.viewTarget] : item.dataset.action === 'open-pair' ? 'nav.addHost' : null;
      const label = qs('span:nth-child(2)', item);
      if (key && label) label.textContent = t(key);
    });
    setText('.nav-label:not(.nav-label-spaced)', t('nav.workspace'));
    setText('.nav-label-spaced', t('nav.preferences'));
    setText('.brand-subtitle', t('brand.subtitle'));
    setText('.topbar-kicker', t('topbar.local'));
    setText('.topbar-title', t('topbar.desktop'));
    setText('.profile-meta', t('profile.local'));
    setEyebrow('.eyebrow-row .eyebrow', t('eyebrow.private'));
    setText('.build-chip', t('build.preview'));
    const title = qs('#overview-title');
    if (title) title.innerHTML = esc(t('overview.titleA')) + '<br /><em>' + esc(t('overview.titleB')) + '</em>';
    const intro = qs('.intro-copy');
    if (intro) intro.innerHTML = esc(t('overview.copyA')) + '<br />' + esc(t('overview.copyB'));
    setText('.intro-aside-label', t('overview.lastSession'));
    setText('.hero-overline', t('overview.primaryRig'));
    setText('.hero-stat:nth-child(1) .hero-stat-label', t('overview.targetOutput'));
    setText('.hero-stat:nth-child(2) .hero-stat-label', t('overview.frames'));
    setText('.hero-stat:nth-child(3) .hero-stat-label', t('overview.estimatedPing'));
    const hostTag = qs('.host-tag');
    if (hostTag) hostTag.innerHTML = '<span class="status-dot" id="primaryHostStatusDot"></span>' + esc(t('overview.ready'));
    const hostTransport = qs('.host-transport');
    if (hostTransport) hostTransport.innerHTML = '<span data-icon="lock" aria-hidden="true"></span>' + esc(t('overview.pairedHost'));
    const connect = qs('.hero-actions [data-action="connect"]');
    if (connect) qs('span', connect).textContent = t('action.connectHost');
    const details = qs('.hero-actions [data-action="open-host-details"]');
    if (details) details.innerHTML = esc(t('action.hostDetails')) + '<span data-icon="chevron-right" aria-hidden="true"></span>';
    setText('.signal-card .section-overline', t('signal.health'));
    setText('.signal-card h3', t('signal.cleanPath'));
    setText('.signal-legend span:first-child', t('signal.latency'));
    setText('.signal-legend span:last-child', t('signal.last60'));
    setText('.signal-metrics .metric-label:nth-child(1)', t('signal.jitter'));
    setText('.signal-metrics .metric-label:nth-child(2)', t('signal.loss'));
    setText('.signal-metrics .metric-label:nth-child(3)', t('signal.route'));
    const inspect = qs('.signal-card [data-view-target="network"]');
    if (inspect) inspect.innerHTML = esc(t('action.inspectPath')) + '<span data-icon="arrow-up-right" aria-hidden="true"></span>';
    setText('.library-heading .section-overline', t('library.recent'));
    setText('.library-heading h2', t('library.title'));
    setText('.activity-panel .section-overline', t('activity.log'));
    setText('.activity-panel h2', t('activity.recent'));
    const clear = qs('[data-action="clear-activity"]');
    if (clear) clear.innerHTML = esc(t('activity.clear')) + '<span data-icon="x" aria-hidden="true"></span>';
    setText('.protocol-panel .section-overline', t('protocol.compatibility'));
    setText('.protocol-panel h2', t('protocol.path'));
    setText('.protocol-panel .protocol-note', bridge.isDemo ? t('protocol.noteDemo') : t('protocol.noteLive'));
    const portLink = qs('.protocol-panel [data-view-target="network"]');
    if (portLink) portLink.innerHTML = esc(t('protocol.viewPorts')) + '<span data-icon="arrow-up-right" aria-hidden="true"></span>';
    const protocolNodes = qsa('.protocol-flow .protocol-node');
    const protocolCopy = [
      ['protocol.browser', 'protocol.uiControls'],
      ['protocol.bridge', 'protocol.localApi'],
      ['protocol.sunshine', 'protocol.gameStream'],
    ];
    protocolCopy.forEach(([titleKey, detailKey], index) => {
      const node = protocolNodes[index];
      if (!node) return;
      setText('strong', t(titleKey), node);
      setText('small', t(detailKey), node);
    });
    setEyebrow('[data-view="hosts"] .eyebrow', t('hosts.eyebrow'));
    setText('#hosts-title', t('hosts.title'));
    setText('#hosts-title + p', t('hosts.copy'));
    qsa('[data-view="hosts"] [data-action="open-pair"] span:last-child').forEach((node) => { node.textContent = t('action.addHost'); });
    const transportNote = qs('.info-callout');
    if (transportNote) {
      const strong = qs('strong', transportNote); const p = qs('p', transportNote);
      if (strong) strong.textContent = t('protocol.compatibility');
      if (p) p.textContent = bridge.isDemo ? t('protocol.noteDemo') : t('protocol.noteLive');
    }
    setEyebrow('[data-view="network"] .eyebrow', t('network.eyebrow'));
    setText('#network-title', t('network.title'));
    setText('#network-title + p', t('network.copy'));
    qsa('[data-view="network"] [data-action="run-diagnostic"]').forEach((node) => { node.innerHTML = '<span data-icon="pulse" aria-hidden="true"></span>' + esc(t('network.diagnostic')); });
    const network = qs('[data-view="network"]');
    if (network) {
      setText('.network-map-panel .section-overline', t('network.requestSession'), network);
      setText('.network-map-panel h2', t('network.browserToBridgeHost'), network);
      setText('.map-browser strong', t('network.webClient'), network);
      setText('.map-browser span', t('network.httpsUi'), network);
      setText('.map-bridge strong', t('network.localBridge'), network);
      setText('.map-bridge span', t('network.websocketDecode'), network);
      setText('.port-panel .section-overline', t('network.sunshineDefaults'), network);
      setText('.port-panel h2', t('network.portMap'), network);
      const copyPortsButton = qs('[data-action="copy-ports"]', network);
      if (copyPortsButton) copyPortsButton.innerHTML = esc(t('network.copyPorts')) + '<span data-icon="copy" aria-hidden="true"></span>';
      setText('.diagnostic-log-head span:first-child', t('network.liveDiagnostic'), network);
    }
    setText('.settings-saved-text', t('settings.autosaved'));
    setEyebrow('[data-view="settings"] .eyebrow', t('settings.eyebrow'));
    setText('#settings-title', t('settings.title'));
    setText('#settings-title + p', t('settings.copy'));
    const cards = qsa('.settings-card');
    if (cards[0]) {
      setText('.section-overline', t('settings.video'), cards[0]);
      setText('h2', t('settings.outputDefaults'), cards[0]);
      const outputRows = qsa('.setting-row', cards[0]);
      const outputCopy = [
        ['settings.resolution', 'settings.resolutionHint'],
        ['settings.frameRate', 'settings.frameRateHint'],
        ['settings.codec', 'settings.codecHint'],
      ];
      outputCopy.forEach(([titleKey, hintKey], index) => {
        const row = outputRows[index];
        if (!row) return;
        setText('strong', t(titleKey), row);
        setText('small', t(hintKey), row);
      });
    }
    if (cards[1]) { setText('.section-overline', t('settings.inputUi'), cards[1]); setText('h2', t('settings.session'), cards[1]); }
    const settingText = [
      ['[data-toggle="match-display"]', 'settings.matchDisplay', 'settings.matchDisplayHint'],
      ['[data-toggle="capture-pointer"]', 'settings.capturePointer', 'settings.capturePointerHint'],
      ['[data-toggle="block-local-ime"]', 'settings.blockLocalIme', 'settings.blockLocalImeHint'],
      ['[data-toggle="local-cursor"]', 'settings.localCursor', 'settings.localCursorHint'],
      ['[data-toggle="show-telemetry"]', 'settings.telemetry', 'settings.telemetryHint'],
      ['[data-toggle="ask-launch"]', 'settings.askLaunch', 'settings.askLaunchHint'],
      ['[data-toggle="reduce-motion"]', 'settings.reduceMotion', 'settings.reduceMotionHint'],
      ['[data-toggle="clipboard-sync"]', 'settings.clipboardSync', 'settings.clipboardSyncHint'],
    ];
    settingText.forEach(([selector, titleKey, hintKey]) => { const toggle = qs(selector); if (!toggle) return; const row = toggle.closest('.setting-row'); setText('strong', t(titleKey), row); setText('small', t(hintKey), row); });
    const rowCopy = [['#controlModeRow', 'settings.controlMode', 'settings.controlModeHint'], ['#bitrateModeRow', 'settings.bitrateMode', 'settings.bitrateModeHint'], ['#clipboardConfirmRow', 'settings.clipboardConfirm', 'settings.clipboardConfirmHint']];
    rowCopy.forEach(([selector, titleKey, hintKey]) => { const row = qs(selector); if (!row) return; setText('strong', t(titleKey), row); setText('small', t(hintKey), row); });
    const optionCopy = { '#resolutionSelect option[value="auto"]': 'settings.adaptiveWindow', '#resolutionSelect option[value="host"]': 'settings.keepHost', '#controlModeSelect option[value="auto"]': 'control.auto', '#controlModeSelect option[value="desktop"]': 'control.desktop', '#controlModeSelect option[value="game"]': 'control.game', '#bitrateModeSelect option[value="auto"]': 'bitrate.auto', '#codecSelect option[value="auto"]': 'codec.auto', '#bitrateModeSelect option[value="fixed"]': 'bitrate.fixed', '#clipboardConfirmSelect option[value="never"]': 'settings.clipboardConfirmNever' };
    Object.entries(optionCopy).forEach(([selector, key]) => setText(selector, t(key)));
    setText('.settings-footnote p', t('settings.footnote'));
    const drawer = qs('#settingsDrawer');
    if (drawer) {
      setText('.section-overline', t('drawer.quick'), drawer);
      setText('.drawer-head h2', t('drawer.defaults'), drawer);
      qsa('.drawer-section-label', drawer).forEach((node, index) => { node.textContent = index === 0 ? t('settings.video') : t('settings.inputUi'); });
      setText('.drawer-footer .text-button', t('drawer.openAll'), drawer);
    }
    const modal = qs('#pairModal');
    if (modal) {
      setText('.modal-eyebrow', t('pair.newHost'), modal); setText('#pair-title', t('pair.title'), modal); setText('.modal-copy', t('pair.copy'), modal);
      const steps = qsa('.pair-step small', modal); [t('pair.discover'), t('pair.pair'), t('pair.sync')].forEach((value, index) => { if (steps[index]) steps[index].textContent = value; });
      setText('label:nth-of-type(1) > span', t('pair.address'), modal); setText('.form-grid label:nth-child(1) > span', t('pair.displayName'), modal); setText('.form-grid label:nth-child(2) > span', t('pair.pin'), modal); setText('.pair-note span:last-child', t('pair.note'), modal); setText('#pairForm button[type="submit"] span:first-child', t('pair.submit'), modal); const closeButton = qs('.modal-close', modal); if (closeButton) closeButton.setAttribute('aria-label', t('pair.close'));
    }
    const stream = qs('#streamOverlay');
    if (stream) {
      setText('#streamLiveLabel', t('common.live'), stream);
      setText('#streamEndLabel', t('session.end'), stream);
      setText('#streamHint', t('session.pointerHint'), stream);
      setText('#streamControlBadge', t('session.controlPlane'), stream);
      setText('#streamRtspBadge', t('session.rtspProbing'), stream);
      setText('#streamMediaBadge', t('session.mediaNotConnected'), stream);
      setText('#streamInputBadge', t('session.inputNotConnected'), stream);
      setText('#streamFpsLabel', t('common.fps'), stream);
      setText('#streamLatencyLabel', t('signal.latency'), stream);
      setText('#streamBitrateLabel', t('common.bitrate'), stream);
    }
    hydrateIcons();
  };

  const renderBridgeStatus = () => {
    const online = Boolean(state.health?.ok);
    const initializing = Boolean(state.loading && !state.health);
    const label = initializing ? t('bridge.initializing') : online ? t('bridge.online') : t('bridge.offline');
    const meta = initializing ? t('bridge.initializingMeta') : online ? (bridge.isDemo ? t('bridge.demoMeta') : t('bridge.liveMeta')) : t('bridge.startHint');
    const dot = qs('#bridgeStatusDot') || qs('.bridge-title .status-dot');
    setStatusDot(dot, initializing ? 'checking' : online ? 'online' : 'offline');
    setText('#bridgeStatusLabel', label);
    setText('#bridgeStatusMeta', meta);
    if (!qs('#bridgeStatusLabel')) { const title = qs('.bridge-title'); if (title) title.innerHTML = '<span class="status-dot" id="bridgeStatusDot"></span>' + esc(label); }
    if (!qs('#bridgeStatusMeta')) setText('.bridge-meta', meta);
    const connectionPill = qs('.connection-pill');
    if (connectionPill) connectionPill.title = t('aria.bridgeStatus');
    const connectionDot = qs('#connectionStatusDot') || qs('.connection-pill .status-dot');
    setStatusDot(connectionDot, initializing ? 'checking' : online ? 'online' : 'offline');
    setText('#connectionStatusLabel', label);
    if (!qs('#connectionStatusLabel')) { const pill = qs('.connection-pill'); if (pill) { const span = qsa('span', pill)[1]; if (span) span.textContent = label; } }
    setText('#connectionLatency', state.diagnostic.result ? formatMs(state.diagnostic.result.latency) : '—');
    if (!qs('#connectionLatency')) setText('.connection-latency', state.diagnostic.result ? formatMs(state.diagnostic.result.latency) : '—');
    const drawerDot = qs('#drawerBridgeStatusDot') || qs('.drawer-status .status-dot');
    setStatusDot(drawerDot, initializing ? 'checking' : online ? 'online' : 'offline');
    setText('#drawerBridgeStatus', initializing ? t('bridge.initializing') : online ? t('drawer.ready') : t('bridge.offline'));
    setText('#drawerBridgeMeta', initializing ? t('bridge.initializingMeta') : online ? t('drawer.responds', { latency: state.diagnostic.result ? formatMs(state.diagnostic.result.latency) : '—' }) : t('bridge.startHint'));
    setText('#protocolBadge', bridge.isDemo ? t('protocol.demo') : t('protocol.live'));
  };

  const renderPrimaryHost = () => {
    const host = currentHost();
    const online = hostIsOnline(host);
    const dot = qs('#primaryHostStatusDot') || qs('.host-tag .status-dot');
    setStatusDot(dot, online ? 'online' : 'offline');
    setText('#primaryHostName', host ? host.name : t('overview.noHost'));
    if (!qs('#primaryHostName')) setText('.hero-heading-wrap h2', host ? host.name : t('overview.noHost'));
    setText('#primaryHostMeta', host ? hostSummary(host) : t('overview.noHostMeta'));
    if (!qs('#primaryHostMeta')) setText('.hero-heading-wrap p', host ? hostSummary(host) : t('overview.noHostMeta'));
    setText('#primaryHostStatus', host ? (online ? t('overview.ready') : t('common.offline')) : t('overview.noHostStatus'));
    setText('#primaryHostTransport', host?.paired ? t('overview.pairedHost') : t('host.unpaired'));
    setText('#primaryHostOutput', host ? (state.settings.resolution === 'auto' ? t('settings.adaptiveShort') : state.settings.resolution === 'host' ? t('settings.keepHostShort') : state.settings.height + 'p') : '—');
    setText('#primaryHostFps', host ? String(state.settings.fps) : '—');
    setText('#primaryHostPing', state.diagnostic.result ? formatMs(state.diagnostic.result.latency) : '—');
    const button = qs('.hero-actions [data-action="connect"]');
    if (button) { button.dataset.host = host?.id || ''; button.disabled = !online; button.setAttribute('aria-disabled', String(!online)); }
    const detailButton = qs('.hero-actions [data-action="open-host-details"]');
    if (detailButton) { detailButton.dataset.host = host?.id || ''; detailButton.disabled = !host; }
    const aside = qs('.intro-aside-value'); const asideMeta = qs('.intro-aside-meta');
    const sessionActivity = state.activity.find((item) => item.detailKey === 'activity.sessionEnded');
    if (sessionActivity) { const date = new Date(sessionActivity.at); setTextNode(aside, formatDate(date), ' · ' + formatTime(date)); setText(asideMeta, t(sessionActivity.detailKey, sessionActivity.params)); }
    else { setText(aside, t('common.none')); setText(asideMeta, host ? t('overview.noSessionMeta') : t('overview.noHostMeta')); }
    const consoleReadout = qs('.screen-readout'); if (consoleReadout) consoleReadout.innerHTML = esc(online ? t('session.controlPlane') : t('session.notStreaming')) + '<br /><strong>' + esc(host ? state.settings.width + ' / ' + state.settings.height : '—') + '</strong>';
    const consoleFooter = qs('.console-footer'); if (consoleFooter) consoleFooter.innerHTML = '<span>' + esc(t('session.controlPlane')) + '</span><span>' + esc(t('session.mediaPlane')) + '</span><span>' + esc(t('session.inputPlane')) + '</span>';
  };

  const formatDate = (value) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return t('common.none');
    try { return new Intl.DateTimeFormat(window.SunbridgeI18n?.getLocale?.() || 'zh-CN', { year: 'numeric', month: 'short', day: 'numeric' }).format(date); } catch { return date.toLocaleDateString(); }
  };
  const formatTime = (value) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    try { return new Intl.DateTimeFormat(window.SunbridgeI18n?.getLocale?.() || 'zh-CN', { hour: '2-digit', minute: '2-digit' }).format(date); } catch { return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
  };
  const setTextNode = (node, first, second) => { if (node) node.textContent = String(first || '') + String(second || ''); };

  const renderSignal = () => {
    const result = state.diagnostic.result;
    const chart = qs('.signal-chart');
    if (chart) chart.classList.toggle('is-empty', !result);
    const signalTitle = qs('.signal-card h3');
    if (signalTitle) signalTitle.textContent = result ? (Number(result.loss || 0) > 0 ? t('signal.degradedPath') : t('signal.cleanPath')) : t('signal.waiting');
    setText('.chart-tooltip strong', result ? formatMs(result.latency) : '—');
    setText('.chart-tooltip span', result ? t('common.now') : t('diagnostic.waiting'));
    const metrics = qsa('.signal-metrics strong');
    if (metrics[0]) metrics[0].textContent = result ? formatMs(result.jitter) : '—';
    if (metrics[1]) metrics[1].textContent = result ? formatLoss(result.loss) : '—';
    if (metrics[2]) metrics[2].textContent = result?.route || '—';
    setText('#signalTooltipValue', result ? formatMs(result.latency) : '—');
    setText('#signalTooltipTime', result ? t('common.now') : t('diagnostic.waiting'));
  };

  // A plain app icon: the first letter on a colour picked from the name (stable across renders).
  const gameArt = (index, name) => {
    const text = String(name || t('common.desktop')).trim();
    let hash = 0;
    for (const char of text) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
    return '<span class="app-tile" data-tone="' + (hash % 6) + '" aria-hidden="true">' + esc((Array.from(text)[0] || '?').toUpperCase()) + '</span>';
  };

  const renderLibrary = () => {
    const host = currentHost();
    const library = qs('#gameLibrary') || qs('.game-grid');
    if (!library) return;
    const apps = Array.isArray(host?.apps) ? host.apps : [];
    const count = qs('#libraryCount') || qs('.library-count');
    if (count) count.textContent = t('library.synced', { count: apps.length });
    if (!apps.length) {
      library.innerHTML = '<div class="activity-empty"><strong>' + esc(t('library.empty')) + '</strong><span>' + esc(host ? t('library.emptyHint') : t('overview.noHostMeta')) + '</span></div>';
      return;
    }
    library.innerHTML = apps.map((app, index) => {
      const name = app.name || t('common.desktop');
      const recent = index === 0 ? t('library.lastPlayed', { time: t('common.now') }) : t('library.available');
      return '<article class="game-card ' + (index === 0 ? 'game-card-featured' : '') + '" data-game="app-' + esc(app.id) + '"><div class="game-art">' + gameArt(index, name) + '</div><div class="game-info"><div><h3>' + esc(name) + '</h3><p>' + esc(recent) + '</p></div><button class="play-button" type="button" data-action="connect" data-host="' + esc(host.id) + '" data-app-id="' + esc(app.id) + '" data-app="' + esc(name) + '" aria-label="' + esc(t('library.play', { name })) + '"><span data-icon="play" aria-hidden="true"></span></button></div></article>';
    }).join('');
    hydrateIcons(library);
  };

  const hostStatus = (host) => {
    if (host.state === 'online' || host.state === 'ready') return { key: 'host.online', className: 'online', dot: 'online' };
    if (host.state === 'waking') return { key: 'host.waking', className: 'offline', dot: 'waking' };
    if (host.state === 'sleeping') return { key: 'host.sleeping', className: 'offline', dot: 'offline' };
    if (!host.paired) return { key: 'host.unpaired', className: 'offline', dot: 'offline' };
    return { key: 'common.offline', className: 'offline', dot: 'offline' };
  };

  const hostAction = (host, status) => {
    if (hostIsOnline(host)) return '<button class="secondary-button" type="button" data-action="connect" data-host="' + esc(host.id) + '" data-app="Desktop">' + esc(t('host.connect')) + '<span data-icon="arrow-up-right" aria-hidden="true"></span></button>';
    if (host.mac) return '<button class="secondary-button" type="button" data-action="wake-host" data-host="' + esc(host.id) + '">' + esc(t('host.wake')) + '<span data-icon="sun" aria-hidden="true"></span></button>';
    return '<button class="secondary-button" type="button" data-action="refresh-host" data-host="' + esc(host.id) + '">' + esc(t('host.refresh')) + '<span data-icon="pulse" aria-hidden="true"></span></button>';
  };

  const renderHosts = () => {
    const list = qs('#hostList');
    if (!list) return;
    const count = qs('.nav-count'); if (count) count.textContent = String(state.hosts.length);
    if (!state.hosts.length) {
      list.innerHTML = '<div class="activity-empty"><strong>' + esc(t('host.noHosts')) + '</strong><span>' + esc(t('host.noHostsHint')) + '</span><button class="primary-button" type="button" data-action="open-pair"><span data-icon="plus"></span>' + esc(t('action.addHost')) + '</button></div>';
      hydrateIcons(list);
      return;
    }
    list.innerHTML = state.hosts.map((host, index) => {
      const status = hostStatus(host);
      const online = hostIsOnline(host);
      const tags = [host.gpu || t('common.unknownGpu'), host.mac ? t('host.wol') : t('host.lan'), host.lastSeen ? t('host.lastSeen', { time: hostLastSeen(host) }) : t('common.none')];
      return '<article class="host-row ' + (index === 0 ? 'is-primary' : '') + '"><div class="host-row-orb ' + (index ? 'orb-secondary' : '') + '"><span data-icon="host" aria-hidden="true"></span></div><div class="host-row-main"><div class="host-row-title"><h2>' + esc(host.name || host.address) + '</h2><span class="host-chip ' + status.className + '"><span class="status-dot ' + (status.dot === 'online' ? 'is-green' : '') + '"></span> ' + esc(t(status.key)) + '</span>' + (host.paired ? '<span class="host-chip paired"><span data-icon="lock" aria-hidden="true"></span> ' + esc(t('host.paired')) + '</span>' : '') + '</div><p>' + esc(host.address + ' · ' + (host.os || t('common.sunshineHost')) + ' · ' + (host.sunshine || t('common.unknown'))) + '</p><div class="host-row-tags">' + tags.map((tag) => '<span>' + esc(tag) + '</span>').join('') + '</div></div><div class="host-row-actions">' + hostAction(host, status) + '<button class="icon-button" type="button" data-action="open-host-details" data-host="' + esc(host.id) + '" aria-label="' + esc(t('toast.hostDetails')) + '"><span data-icon="more" aria-hidden="true"></span></button></div></article>';
    }).join('');
    hydrateIcons(list);
  };

  const renderNetwork = () => {
    const host = currentHost();
    const result = state.diagnostic.result;
    const isDemoResult = Boolean(result?.demo);
    const controlProtocol = String(result?.controlProtocol || (host?.paired ? 'https' : 'http')).toUpperCase();
    const controlPort = result?.controlPort || (controlProtocol === 'HTTPS' ? host?.httpsPort : host?.httpPort);
    const rtspPort = result?.rtsp?.port || host?.rtspPort || 48010;
    const controlReachable = isDemoResult ? null : Array.isArray(result?.probes) && result.probes.some((probe) => probe?.ok);
    const rtspReachable = isDemoResult ? null : result?.rtsp ? Boolean(result.rtsp.ok) : null;
    const probeLabel = (reachable) => reachable == null ? t('diagnostic.waiting') : reachable ? t('diagnostic.reachable') : t('diagnostic.unreachable');
    setText('#latencyValue', result ? formatMs(result.latency) : '—');
    const cards = qsa('.network-summary-card');
    if (cards[0]) { setText('div span', t('signal.latency'), cards[0]); setText('strong', result ? formatMs(result.latency) : '—', cards[0]); setText('small', state.diagnostic.status === 'running' ? t('network.running') : isDemoResult ? t('network.demo') : result ? t('network.healthy') : t('diagnostic.waiting'), cards[0]); }
    if (cards[1]) { setText('div span', t('network.linkQuality'), cards[1]); setText('strong', isDemoResult ? t('network.demo') : result ? (Number(result.loss || 0) > 0 ? t('network.degraded') : t('network.excellent')) : '—', cards[1]); setText('small', isDemoResult ? t('network.notProbed') : result ? (String(result.route).toUpperCase() === 'LAN' ? t('common.local') : t('common.remote')) : '—', cards[1]); }
    if (cards[2]) { setText('div span', t('network.pairing'), cards[2]); setText('strong', host?.paired ? t('host.paired') : '—', cards[2]); setText('small', host?.serverFingerprint ? t('network.certificate') : isDemoResult ? t('network.demo') : '—', cards[2]); }
    setText('#networkHostName', host ? host.name : t('overview.noHost'));
    setText('#networkHostAddress', host ? host.address : t('diagnostic.noHost'));
    if (!qs('#networkHostName')) { const node = qs('.map-host'); if (node) { setText('strong', host ? host.name : t('overview.noHost'), node); setText('span', host ? (host.sunshine || t('common.sunshine')) : t('diagnostic.noHost'), node); } }
    const legend = qs('.map-legend'); if (legend) legend.innerHTML = '<span><i class="legend-dot is-green"></i> ' + esc(t('network.paired')) + '</span><span><i class="legend-dot is-blue"></i> ' + esc(t('network.controlOnly')) + '</span>';
    const log = qs('#diagnosticLog');
    if (log) {
      const status = qs('#diagnosticStatus', log); if (status && result?.worst && state.diagnostic.status !== 'running') { status.textContent = t('diag.summary.' + result.worst); status.dataset.level = result.worst; } else if (status) status.textContent = t(state.diagnostic.status === 'running' ? 'network.running' : state.diagnostic.status === 'healthy' ? 'network.healthy' : state.diagnostic.status === 'demo' ? 'network.demo' : state.diagnostic.status === 'failed' ? 'diagnostic.failed' : 'network.idle');
      const lines = qs('.log-lines', log);
      if (lines) {
        if (!host) {
          lines.innerHTML = '<div><time>—</time><span class="log-ok">--</span><code>' + esc(t('diagnostic.noHost')) + '</code><small>—</small></div>';
        } else if (state.diagnostic.status === 'running') {
          lines.innerHTML = '<div><time>…</time><span class="log-ok">--</span><code>bridge.ping("' + esc(host.address) + '")</code><small>' + esc(t('network.running')) + '</small></div>';
        } else if (result?.checks?.length) {
          // Full diagnosis: one row per check, by the leg it tests.
          const badge = { ok: ['OK', 'log-ok'], warn: ['WARN', 'log-warn'], fail: ['ERR', 'log-error'], skip: ['—', 'log-muted'], info: ['i', 'log-muted'] };
          const groups = ['host', 'stream', 'bridge', 'browser'];
          lines.innerHTML = groups.map((group) => {
            const rows = result.checks.filter((check) => check.group === group);
            if (!rows.length) return '';
            return '<p class="diag-group">' + esc(t('diag.group.' + group)) + '</p>' + rows.map((check) => {
              const [label, className] = badge[check.status] || badge.info;
              return '<div class="diag-row"><span class="' + className + '">' + esc(label) + '</span><strong>' + esc(t('diag.' + check.id)) + '</strong><small>' + esc(check.detail || '') + '</small><time>' + esc(check.elapsedMs != null ? check.elapsedMs + ' ms' : '') + '</time></div>';
            }).join('');
          }).join('');
        } else if (result) {
          const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const controlClass = isDemoResult ? 'log-muted' : controlReachable ? 'log-ok' : 'log-error';
          const rtspClass = isDemoResult ? 'log-muted' : rtspReachable ? 'log-ok' : 'log-error';
          const controlStatus = isDemoResult ? t('diagnostic.demo') : probeLabel(controlReachable);
          const rtspStatus = isDemoResult ? t('diagnostic.demo') : probeLabel(rtspReachable);
          const controlTarget = controlPort ? controlProtocol.toLowerCase() + ':' + controlPort : controlProtocol.toLowerCase();
          const rtspTarget = host.address + ':' + rtspPort;
          lines.innerHTML = '<div><time>' + esc(now) + '</time><span class="log-ok">OK</span><code>bridge.health()</code><small>' + esc(bridge.isDemo ? t('bridge.demoMeta') : t('bridge.online')) + '</small></div>'
            + '<div><time>—</time><span class="' + controlClass + '">' + esc(isDemoResult ? 'DEMO' : controlReachable ? 'OK' : 'ERR') + '</span><code>sunshine.control("' + esc(controlTarget) + '")</code><small>' + esc(controlStatus + (result.latency != null ? ' · ' + formatMs(result.latency) : '')) + '</small></div>'
            + '<div><time>—</time><span class="' + rtspClass + '">' + esc(isDemoResult ? 'DEMO' : rtspReachable ? 'OK' : 'ERR') + '</span><code>sunshine.rtsp("' + esc(rtspTarget) + '")</code><small>' + esc(rtspStatus + (result.rtsp?.elapsedMs != null ? ' · ' + formatMs(result.rtsp.elapsedMs) : '')) + '</small></div>';
        } else {
          lines.innerHTML = '<div><time>—</time><span class="log-ok">--</span><code>bridge.ping("' + esc(host.address) + '")</code><small>' + esc(state.diagnostic.error || t('diagnostic.waiting')) + '</small></div>';
        }
      }
    }
    renderPortTable(host, result);
  };

  const renderPortTable = (host, result = state.diagnostic.result) => {
    const table = qs('#portTable');
    if (!table) return;
    const isDemoResult = Boolean(result?.demo);
    const controlProtocol = String(result?.controlProtocol || (host?.paired ? 'https' : 'http')).toUpperCase();
    const controlReachable = isDemoResult ? null : Array.isArray(result?.probes) && result.probes.some((probe) => probe?.ok);
    const rtspReachable = isDemoResult ? null : result?.rtsp ? Boolean(result.rtsp.ok) : null;
    const stateFor = (reachable, fallback = t('network.waiting')) => {
      if (isDemoResult) return { label: t('network.demo'), className: 'is-muted is-demo' };
      if (reachable == null) return { label: fallback, className: 'is-muted' };
      return reachable ? { label: t('diagnostic.reachable'), className: 'is-ok' } : { label: t('diagnostic.unreachable'), className: 'is-error' };
    };
    const controlState = result ? stateFor(controlReachable) : stateFor(null);
    const rtspState = result?.rtsp || isDemoResult ? stateFor(rtspReachable) : stateFor(null);
    const unprobed = { label: t('network.notProbed'), className: 'is-muted' };
    const httpsState = controlProtocol === 'HTTPS' ? controlState : host ? unprobed : stateFor(null);
    const httpState = controlProtocol === 'HTTP' ? controlState : host ? unprobed : stateFor(null);
    // With a full diagnosis every port has a measured state; UDP ones only while a stream runs.
    const checked = (id, fallback) => {
      const check = result?.checks?.find((item) => item.id === id);
      if (!check) return fallback;
      if (check.status === 'ok') return { label: t('diagnostic.reachable'), className: 'is-ok' };
      if (check.status === 'fail') return { label: t('diagnostic.unreachable'), className: 'is-error' };
      if (check.status === 'warn') return { label: t('diag.port.partial'), className: 'is-muted' };
      return { label: t('diag.port.duringStream'), className: 'is-muted' };
    };
    const udp = (id) => (result?.checks ? checked(id, checked('stream.udp', unprobed)) : unprobed);
    const ports = [
      ['HTTPS', host?.httpsPort || 47984, 'TCP', checked('host.https', httpsState), ''],
      ['HTTP', host?.httpPort || 47989, 'TCP', checked('host.http', httpState), ''],
      [t('network.webUi'), 47990, 'TCP', checked('host.webui', unprobed), ''],
      ['RTSP', host?.rtspPort || 48010, 'TCP', checked('host.rtsp', rtspState), 'is-blue'],
      [t('common.video'), 47998, 'UDP', udp('stream.video'), 'is-blue'],
      [t('common.input'), 47999, 'UDP', udp('stream.control'), 'is-blue'],
      [t('common.audio'), 48000, 'UDP', udp('stream.audio'), 'is-blue'],
    ];
    table.innerHTML = '<div class="port-row port-head"><span>' + esc(t('network.service')) + '</span><span>' + esc(t('network.port')) + '</span><span>' + esc(t('network.transport')) + '</span><span>' + esc(t('network.state')) + '</span></div>' + ports.map((row) => '<div class="port-row"><span>' + esc(row[0]) + '</span><strong>' + esc(row[1]) + '</strong><span>' + esc(row[2]) + '</span><span class="port-state ' + row[4] + ' ' + row[3].className + '"><i></i> ' + esc(row[3].label) + '</span></div>').join('');
  };

  const renderActivity = () => {
    const list = qs('#activityList');
    if (!list) return;
    if (!state.activity.length) { list.innerHTML = '<div class="activity-empty">' + esc(t('activity.empty')) + '</div>'; return; }
    list.innerHTML = state.activity.slice(0, 6).map((item) => {
      const date = new Date(item.at);
      const when = Number.isNaN(date.getTime()) ? t('common.none') : formatDate(date);
      return '<div class="activity-item"><div class="activity-icon activity-icon-' + esc(item.icon || 'check') + '"><span data-icon="' + esc(item.icon || 'check') + '" aria-hidden="true"></span></div><div class="activity-copy"><strong>' + esc(item.title || '') + '</strong><span>' + esc(t(item.detailKey, item.params || {})) + '</span></div><time>' + esc(when) + '</time></div>';
    }).join('');
    hydrateIcons(list);
  };

  const saveSettings = () => {
    try { localStorage.setItem('sunbridge.settings.v1', JSON.stringify(state.settings)); } catch { /* private mode */ }
  };
  const resolutionLabel = () => (state.settings.resolution === 'auto' ? t('settings.adaptive') : state.settings.resolution === 'host' ? t('settings.keepHost') : state.settings.width + '×' + state.settings.height);

  const renderSettings = () => {
    const resolution = qs('#resolutionSelect') || qsa('.settings-card .setting-row select')[0];
    const fps = qs('#fpsSelect') || qsa('.settings-card .setting-row select')[1];
    if (resolution) resolution.value = (state.settings.resolution === 'auto' || state.settings.resolution === 'host') ? state.settings.resolution : state.settings.width + 'x' + state.settings.height;
    if (fps) fps.value = String(state.settings.fps);
    const controlMode = qs('#controlModeSelect'); if (controlMode) controlMode.value = state.settings.controlMode;
    const bitrateMode = qs('#bitrateModeSelect'); if (bitrateMode) bitrateMode.value = state.settings.bitrateMode;
    const codec = qs('#codecSelect'); if (codec) codec.value = state.settings.codec;
    const clipboardConfirm = qs('#clipboardConfirmSelect'); if (clipboardConfirm) clipboardConfirm.value = state.settings.clipboardConfirm;
  };

  const renderStream = (phase = 'idle') => {
    // "Send clipboard" button: only while the host accepts clipboard data and sync is on.
    const clipboardButton = qs('#streamClipboardButton');
    if (clipboardButton) {
      const capability = state.clipboardSync?.state.capability;
      clipboardButton.hidden = !(capability?.text || capability?.image) || localStorage.getItem('sunbridge.setting.clipboard-sync') === 'false';
      clipboardButton.title = t('clipboard.send');
      clipboardButton.setAttribute('aria-label', t('clipboard.send'));
    }
    const stream = qs('#streamOverlay');
    if (!stream) return;
    stream.dataset.videoFit = videoFit();
    const drawerScale = qs('[data-drawer-scale]'); if (drawerScale && document.activeElement !== drawerScale) drawerScale.value = String(nearestDisplayScale(videoZoom()));
    const drawerDpi = qs('[data-drawer-dpi]'); if (drawerDpi && document.activeElement !== drawerDpi) drawerDpi.value = String(touchDpi());
    const drawerScaleValue = qs('[data-drawer-scale-value]'); if (drawerScaleValue) drawerScaleValue.textContent = `${nearestDisplayScale(videoZoom())}%`;
    const drawerDpiValue = qs('[data-drawer-dpi-value]'); if (drawerDpiValue) drawerDpiValue.textContent = `${touchDpi()}%`;
    const host = state.streamHost;
    const app = state.streamApp;
    const session = state.streamSession || {};
    const transport = session.transport || {};
    const rtsp = transport.rtsp || {};
    const media = transport.media || {};
    const video = media.video || {};
    const audio = media.audio || {};
    const gateway = media.gateway || {};
    const rtspState = String(rtsp.state || (phase === 'negotiating' ? 'probing' : 'unknown')).toLowerCase();
    const mediaState = String(media.state || 'not-connected').toLowerCase();
    const inputState = String(transport.input?.state || 'not-connected').toLowerCase();
    const gatewayState = String(state.mediaGatewayState || gateway.state || (phase === 'negotiating' ? 'waiting' : 'unknown')).toLowerCase();
    const decoderState = String(state.videoDecoderState || (bridge.isDemo ? 'demo' : 'waiting-keyframe')).toLowerCase();
    const audioDecoderState = String(state.audioDecoderState || (bridge.isDemo ? 'demo' : 'waiting')).toLowerCase();
    const audioOutputState = audioDecoderState === 'playing'
      ? 'active'
      : audioDecoderState === 'autoplay-blocked'
        ? 'blocked'
        : audioDecoderState === 'unsupported' || audioDecoderState === 'decode-error'
          ? 'unavailable'
          : bridge.isDemo
            ? 'demo'
            : 'pending';
    const rtspLabels = {
      probing: t('session.rtspProbing'),
      negotiated: t('session.rtspNegotiated'),
      connected: t('session.rtspConnected'),
      failed: t('session.rtspFailed'),
      unsupported: t('session.rtspUnsupported'),
      demo: t('session.rtspDemo'),
      unknown: t('session.rtspUnknown'),
    };
    const mediaLabels = {
      waiting: t('session.mediaWaiting'),
      'not-connected': t('session.mediaNotConnected'),
      connected: t('session.mediaConnected'),
      demo: t('session.mediaDemo'),
      unknown: t('session.mediaUnknown'),
    };
    const gatewayLabels = {
      waiting: t('session.mediaGatewayWaiting'),
      connected: t('session.mediaGatewayConnected'),
      disconnected: t('session.mediaGatewayDisconnected'),
      unsupported: t('session.mediaGatewayUnsupported'),
      failed: t('session.mediaGatewayFailed'),
      demo: t('session.mediaDemo'),
      unknown: t('session.mediaGatewayWaiting'),
    };
    const inputLabels = {
      'not-connected': t('session.inputNotConnected'),
      connected: state.inputController?.stats?.pointerLocked ? t('session.inputCaptured') : t('session.inputConnected'),
      connecting: t('session.inputConnecting'),
      waiting: t('session.inputConnecting'),
      failed: t('session.inputFailed'),
      demo: t('session.inputDemo'),
      unknown: t('session.inputUnknown'),
    };
    // The codec actually being decoded, and whether the decoder runs on hardware.
    const videoStats = state.videoPipeline?.stats || {};
    const videoFamily = videoStats.codecFamily || state.streamSession?.videoCodec || 'h264';
    const videoText = {
      codec: { av1: 'AV1', hevc: 'HEVC', h264: 'H.264' }[videoFamily] || videoFamily,
      mode: t('session.decodeMode.' + (videoStats.hardware === true ? 'hardware' : videoStats.hardware === false ? 'software' : 'auto')),
    };
    const decoderLabels = {
      unsupported: t('session.videoDecoderUnsupported', videoText),
      'waiting-keyframe': t('session.videoWaitingForKeyframe', videoText),
      receiving: t('session.videoWaitingForKeyframe', videoText),
      playing: t('session.videoPlaying', videoText),
      'decode-error': t('session.videoDecodeFailed', videoText),
      stopped: '—',
      demo: t('session.mediaDemo'),
      unknown: '—',
    };
    const audioDecoderLabels = {
      waiting: t('session.audioWaiting'),
      receiving: t('session.audioReceiving'),
      playing: t('session.audioPlaying'),
      unsupported: t('session.audioUnsupported'),
      'autoplay-blocked': t('session.audioAutoplayBlocked'),
      'decode-error': t('session.audioDecodeFailed'),
      stopped: '—',
      demo: t('session.mediaDemo'),
      unknown: '—',
    };
    const audioOutputLabels = {
      active: t('session.audioOutputActive'),
      pending: t('session.audioOutputPending'),
      blocked: t('session.audioOutputBlocked'),
      unavailable: t('session.audioOutputUnavailable'),
      demo: t('session.mediaDemo'),
      unknown: '—',
    };
    const rtspLabel = rtspLabels[rtspState] || `${t('session.rtspPrefix')} / ${rtspState.toUpperCase()}`;
    const mediaLabel = mediaLabels[mediaState] || `${t('session.mediaPrefix')} / ${mediaState.toUpperCase()}`;
    const gatewayLabel = gatewayLabels[gatewayState] || `${t('session.browserMedia')} / ${gatewayState.toUpperCase()}`;
    const inputLabel = inputLabels[inputState] || `${t('session.inputPrefix')} / ${inputState.toUpperCase()}`;
    const decoderLabel = decoderLabels[decoderState] || decoderState.toUpperCase();
    const audioDecoderLabel = audioDecoderLabels[audioDecoderState] || audioDecoderState.toUpperCase();
    const audioOutputLabel = audioOutputLabels[audioOutputState] || audioOutputState.toUpperCase();
    const hasControl = Boolean(state.streamSession) && phase !== 'negotiating';
    const setStreamBadge = (selector, label, stateValue) => {
      const node = qs(selector, stream);
      if (!node) return;
      node.textContent = label;
      node.dataset.state = stateValue;
    };
    setText('#streamSessionName', app ? String(app.name || app).toUpperCase() + ' ' + t('session.session').toUpperCase() : t('session.session').toUpperCase());
    setText('#streamLiveLabel', t('common.live'));
    setText('#streamEndLabel', t('session.end'));
    setStreamBadge('#streamControlBadge', hasControl ? t('session.controlPlane') : t('session.controlStarting'), hasControl ? 'connected' : 'starting');
    setStreamBadge('#streamRtspBadge', rtspLabel, rtspState);
    setStreamBadge('#streamMediaBadge', mediaLabel, mediaState);
    setStreamBadge('#streamGatewayBadge', gatewayLabel, gatewayState);
    setStreamBadge('#streamInputBadge', inputLabel, inputState);
    setText('#streamFooterStatus', host ? host.name + ' · ' + (hasControl ? t('session.controlPlane') : t('session.controlStarting')) : t('session.controlPlane'));
    const shown = state.streamSession?.width ? state.streamSession : effectiveStream(state.streamHost);
    setText('#streamFooterResolution', shown.width + '×' + shown.height + ' / ' + shown.fps + ' fps');
    // Media channel (was a fixed "live control plane / live mode" label).
    setText('#streamFooterTransport', bridge.isDemo ? t('app.modeDemo') : state.bridgeStats?.transport === 'quic' ? 'HTTP/3 QUIC' : state.bridgeStats?.transport === 'webrtc' ? 'WebRTC' : state.bridgeStats ? 'WebSocket' : '—');
    setText('#streamHint', t('session.pointerHint'));
    state.streamStatusRows = [
      [t('stats.rtsp'), rtspLabel, rtspState],
      [t('stats.videoDecoder'), decoderLabel, decoderState],
      [t('stats.audio'), audioDecoderLabel + ' · ' + audioOutputLabel, audioDecoderState],
      [t('stats.input'), inputLabel, inputState],
      [t('stats.gateway'), gatewayLabel, gatewayState],
    ];
    const status = qs('#streamCenterStatus');
    if (status) {
      const gatewayError = gatewayState === 'failed' || gatewayState === 'unsupported' || gatewayState === 'disconnected';
      const decoderError = decoderState === 'decode-error' || decoderState === 'unsupported';
      const isError = rtspState === 'failed' || rtspState === 'unsupported' || gatewayError || decoderError;
      const isMediaConnected = mediaState === 'connected';
      const isDecoderPlaying = decoderState === 'playing';
      const isRtspNegotiated = rtspState === 'negotiated' || rtspState === 'connected';
      const isPending = !isError && !isDecoderPlaying && (phase === 'negotiating' || rtspState === 'probing' || mediaState === 'waiting' || gatewayState === 'waiting' || decoderState === 'waiting-keyframe');
      status.classList.toggle('is-error', isError);
      status.classList.toggle('is-connected', isDecoderPlaying);
      status.classList.toggle('is-probed', isRtspNegotiated && !isMediaConnected && !isDecoderPlaying);
      status.classList.toggle('is-pending', isPending);
      status.classList.toggle('is-demo', bridge.isDemo);
      let message = t('session.controlPlane');
      if (phase === 'negotiating' && !state.streamSession) message = t('session.negotiating');
      else if (rtspState === 'probing') message = t('session.rtspDetail');
      else if (rtspState === 'failed') message = t('session.rtspFailedDetail');
      else if (rtspState === 'unsupported') message = t('session.rtspUnsupportedDetail');
      else if (gatewayState === 'unsupported') message = t('session.browserMediaUnsupported');
      else if (gatewayState === 'failed') message = t('session.browserMediaFailed');
      else if (gatewayState === 'disconnected') message = t('session.browserMediaDisconnected');
      else if (decoderState === 'unsupported') message = t('session.videoDecoderUnsupported', videoText);
      else if (decoderState === 'decode-error') message = t('session.videoDecodeFailed', videoText);
      else if (decoderState === 'playing') message = t('session.videoPlaying', videoText);
      else if (gatewayState === 'connected' && mediaState === 'connected' && decoderState === 'waiting-keyframe') message = t('session.videoWaitingForKeyframe', videoText);
      else if (gatewayState === 'connected') message = t('session.browserMediaConnected');
      else if (rtspState === 'negotiated' && mediaState === 'waiting') message = t('session.mediaWaitingDetail');
      else if (rtspState === 'connected') message = t('session.rtspConnectedDetail');
      else if (mediaState === 'connected') message = t('session.mediaConnectedDetail');
      else if (bridge.isDemo) message = t('session.demoDetail');
      else message = t('session.notStreaming');
      status.innerHTML = '<div class="stream-spinner"></div><span>' + esc(message) + '</span>';
    }
    const enableAudio = qs('#streamEnableAudio', stream);
    if (enableAudio) enableAudio.hidden = audioDecoderState !== 'autoplay-blocked';
    stream.dataset.phase = phase;
    stream.dataset.rtspState = rtspState;
    stream.dataset.mediaState = mediaState;
    stream.dataset.gatewayState = gatewayState;
    stream.dataset.decoderState = decoderState;
    stream.dataset.audioDecoderState = audioDecoderState;
    const keepPlaying = decoderState === 'playing' || (state.hasPlayedVideo && !state.reconnect && decoderState === 'waiting-keyframe');
    stream.dataset.videoState = keepPlaying ? 'playing' : 'pending';
    hydrateIcons(stream);
  };

  const renderAll = () => {
    renderStaticCopy();
    renderBridgeStatus();
    renderPrimaryHost();
    renderSignal();
    renderLibrary();
    renderHosts();
    renderNetwork();
    renderActivity();
    renderSettings();
    if (!qs('#streamOverlay')?.hidden) renderStream(state.streamSession ? 'started' : 'negotiating');
    hydrateIcons();
  };

  const setView = (viewName) => {
    state.activeView = viewName;
    qsa('.view').forEach((view) => view.classList.toggle('is-visible', view.dataset.view === viewName));
    qsa('[data-view-target]').forEach((item) => item.classList.toggle('is-active', item.dataset.viewTarget === viewName));
    window.dispatchEvent(new CustomEvent('sunbridge:view', { detail: { view: viewName } }));
    const scroll = qs('.content-scroll'); if (scroll) scroll.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetPairModal = () => {
    const form = qs('#pairForm'); const progress = qs('#pairProgress'); if (!form || !progress) return;
    form.hidden = false; progress.hidden = true; form.reset();
    const host = currentHost();
    qs('#hostAddress').value = bridge.isDemo ? (host?.address || '192.168.1.42') : '';
    qs('#hostName').value = bridge.isDemo ? (host?.name || "Mira's Rig") : '';
    qs('#pairPin').value = bridge.isDemo ? '1234' : '';
    qsa('input, button', form).forEach((control) => { control.disabled = false; });
    qsa('.pair-step', qs('#pairStepper')).forEach((step, index) => { step.classList.toggle('is-active', index === 0); step.classList.remove('is-done'); });
    setPairProgress(0, t('pair.opening'), t('pair.waiting'), 0);
  };

  const openPairModal = () => { closeSettings(); resetPairModal(); const modal = qs('#pairModal'); if (modal) { modal.hidden = false; window.setTimeout(() => qs('#hostAddress')?.focus(), 60); } };
  const closePairModal = () => { const modal = qs('#pairModal'); if (modal) modal.hidden = true; };
  const setPairProgress = (percent, label, detail, activeStep) => {
    setText('#pairProgressPercent', percent + '%'); setText('#pairProgressLabel', label); setText('#pairProgressDetail', detail);
    const bar = qs('#pairProgressBar'); if (bar) bar.style.width = percent + '%';
    qsa('.pair-step', qs('#pairStepper')).forEach((step, index) => { step.classList.toggle('is-active', index === activeStep); step.classList.toggle('is-done', index < activeStep); });
  };

  const syncHostState = () => { state.hosts = Array.isArray(bridge.hosts) ? bridge.hosts : []; choosePrimaryHost(); };

  const refreshHost = async (host, includeApps = true) => {
    if (!host) throw new Error(t('diagnostic.noHost'));
    const info = await bridge.info(host);
    syncHostState();
    const updated = hostByRef(host.id) || host;
    if (includeApps && updated.paired) { await bridge.apps(updated); syncHostState(); }
    return info;
  };

  const stopBridgeHealthPolling = () => {
    if (state.bridgePollTimer) window.clearInterval(state.bridgePollTimer);
    state.bridgePollTimer = null;
    state.bridgePollBusy = false;
    state.bridgePollGeneration += 1;
  };

  const pollBridgeHealth = async (generation) => {
    if (bridge.isDemo || generation !== state.bridgePollGeneration || state.loading || state.bridgePollBusy) return;
    state.bridgePollBusy = true;
    const wasOnline = Boolean(state.health?.ok);
    try {
      const health = await bridge.healthCheck();
      if (generation !== state.bridgePollGeneration) return;
      state.health = health;
      if (!wasOnline) {
        try {
          await bridge.refreshHosts();
          syncHostState();
          const host = currentHost();
          if (host) {
            try { await refreshHost(host, Boolean(host.paired)); } catch (error) { host.state = 'offline'; state.lastHostError = errorMessage(error); }
          }
        } catch (error) {
          state.lastHostError = errorMessage(error);
        }
      }
    } catch (error) {
      if (generation === state.bridgePollGeneration) state.health = { ok: false, error: errorMessage(error) };
    } finally {
      if (generation === state.bridgePollGeneration) {
        state.bridgePollBusy = false;
        renderAll();
      }
    }
  };

  const startBridgeHealthPolling = () => {
    stopBridgeHealthPolling();
    if (bridge.isDemo) return;
    const generation = state.bridgePollGeneration;
    state.bridgePollTimer = window.setInterval(() => { void pollBridgeHealth(generation); }, 12000);
  };

  const initializeApp = async () => {
    loadActivity();
    renderAll();
    try {
      const result = await bridge.initialize();
      state.health = result.health;
      syncHostState();
      const host = currentHost();
      if (host) {
        try {
          await refreshHost(host, Boolean(host.paired));
          state.lastHostError = null;
          if (!bridge.isDemo) await runDiagnostic({ silent: true });
        } catch (error) {
          host.state = 'offline';
          state.lastHostError = errorMessage(error);
        }
      }
    } catch (error) {
      state.health = { ok: false, error: errorMessage(error) };
      // Keep the last known host list visible while the local Bridge is restarting.
      syncHostState();
    } finally {
      state.loading = false;
      renderAll();
      startBridgeHealthPolling();
      void refreshActiveSession();
    }
  };

  const handlePairSubmit = async (event) => {
    event.preventDefault();
    const values = { address: qs('#hostAddress').value.trim(), name: qs('#hostName').value.trim(), pin: qs('#pairPin').value.trim() };
    const form = qs('#pairForm'); const progress = qs('#pairProgress');
    if (!values.address || !values.name || !/^\d{4}$/.test(values.pin)) { showToast(t('pair.failed'), t('pair.validation'), 'warning'); return; }
    qsa('input, button', form).forEach((control) => { control.disabled = true; }); form.hidden = true; progress.hidden = false;
    try {
      setPairProgress(18, t('pair.opening'), t('pair.checking'), 0);
      await bridge.discover({ address: values.address, name: values.name });
      setPairProgress(55, t('pair.certificate'), t('pair.certificateDetail'), 1);
      const host = await bridge.pair(values);
      setPairProgress(82, t('pair.syncing'), t('pair.syncDetail'), 2);
      if (host) { state.selectedHost = host; try { await bridge.apps(host); } catch (error) { throw new Error(t('pair.failed') + ': ' + errorMessage(error)); } }
      syncHostState();
      setPairProgress(100, t('pair.done'), t('pair.doneDetail'), 3);
      recordActivity('link', host?.name || values.name, 'activity.paired');
      renderAll();
      await wait(320);
      closePairModal(); setView('hosts'); showToast(t('pair.done'), host?.name || values.name, 'success');
    } catch (error) {
      form.hidden = false; progress.hidden = true; qsa('input, button', form).forEach((control) => { control.disabled = false; });
      showToast(t('pair.failed'), errorMessage(error), 'warning');
    }
  };

  // ---------------------------------------------------------------------------
  // Browser-side checks of the diagnosis: this device and its link to the bridge.
  // ---------------------------------------------------------------------------
  // A real WebRTC connection to the bridge's UDP port (the one streams use), with its round trip.
  const testWebrtc = async () => {
    if (typeof RTCPeerConnection !== 'function') return { status: 'fail', detail: t('diag.detail.webrtcUnsupported') };
    const pc = new RTCPeerConnection({ iceServers: [] });
    const channel = pc.createDataChannel('probe');
    let target = null;
    try {
      const started = performance.now();
      await pc.setLocalDescription(await pc.createOffer());
      await new Promise((resolve) => {
        if (pc.iceGatheringState === 'complete') { resolve(); return; }
        pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') resolve(); };
        window.setTimeout(resolve, 2500);
      });
      let answer;
      try { answer = await bridge.webrtcTest(pc.localDescription.sdp); } catch (error) {
        return error?.errorCode === 'WEBRTC_UNAVAILABLE' ? { status: 'warn', detail: t('diag.detail.webrtcOff') } : { status: 'fail', detail: errorMessage(error) };
      }
      if (!answer?.sdp) return { status: 'warn', detail: t('diag.detail.webrtcOff') };
      target = answer.target;
      await pc.setRemoteDescription({ type: 'answer', sdp: answer.sdp });
      await new Promise((resolve, reject) => {
        if (channel.readyState === 'open') { resolve(); return; }
        channel.onopen = resolve;
        window.setTimeout(() => reject(new Error('timeout')), 10000);
      });
      const connectMs = Math.round(performance.now() - started);
      const rtts = [];
      for (let index = 0; index < 5; index += 1) {
        const sent = performance.now();
        await new Promise((resolve) => { channel.onmessage = resolve; channel.send(String(index)); window.setTimeout(resolve, 2000); });
        rtts.push(performance.now() - sent);
      }
      rtts.sort((a, b) => a - b);
      let path = target ? `${target.host}:${target.port}` : '';
      try {
        const stats = await pc.getStats();
        stats.forEach((item) => {
          if (item.type === 'candidate-pair' && item.state === 'succeeded' && item.nominated) {
            const remote = stats.get(item.remoteCandidateId);
            if (remote?.address || remote?.ip) path = `${remote.address || remote.ip}:${remote.port}`;
          }
        });
      } catch { /* the target is shown instead */ }
      const rtt = Math.round(rtts[Math.floor(rtts.length / 2)]);
      return { status: rtt > 150 ? 'warn' : 'ok', detail: t('diag.detail.webrtcOk', { path, connect: connectMs, rtt }), elapsedMs: connectMs, rtt, path };
    } catch {
      return { status: 'fail', detail: t('diag.detail.webrtcFail', { target: target ? `${target.host}:${target.port}` : '—' }) };
    } finally {
      try { pc.close(); } catch { /* closed */ }
    }
  };

  const testQuic = async () => {
    if (typeof window.WebTransport !== 'function') return { status: 'warn', detail: t('diag.detail.quicUnsupported') };
    let health;
    try {
      const response = await fetch('/api/bridge/health', { cache: 'no-store' });
      health = await response.json();
    } catch { health = bridge.health; }
    const quic = health?.quic;
    if (!quic?.available || !quic.mediaPort || !quic.ticket) return { status: 'warn', detail: t('diag.detail.quicOff') };
    const url = new URL(quic.path || '/api/bridge/media', window.location.origin);
    url.protocol = 'https:';
    url.port = String(quic.mediaPort);
    url.searchParams.set('probe', '1');
    url.searchParams.set('ticket', quic.ticket);
    const target = `${url.hostname}:${url.port}`;
    let transport = null;
    try {
      const started = performance.now();
      transport = new WebTransport(url.toString());
      await Promise.race([
        transport.ready,
        new Promise((_, reject) => window.setTimeout(() => reject(new Error('timeout (5s)')), 5000)),
      ]);
      const connectMs = Math.round(performance.now() - started);
      return { status: connectMs > 250 ? 'warn' : 'ok', detail: t('diag.detail.quicOk', { target, connect: connectMs }), elapsedMs: connectMs };
    } catch (error) {
      return { status: 'fail', detail: t('diag.detail.quicFail', { target, error: String(error?.message || error) }) };
    } finally {
      try { transport?.close(); } catch { /* closed */ }
    }
  };

  const browserChecks = async () => {
    const checks = [];
    const add = (id, status, detail, elapsedMs = null) => checks.push({ id, group: 'browser', status, detail, elapsedMs });
    add('browser.secure', window.isSecureContext ? 'ok' : 'fail', t(window.isSecureContext ? 'diag.detail.secureOk' : 'diag.detail.secureFail'));
    const samples = [];
    for (let index = 0; index < 5; index += 1) {
      const started = performance.now();
      try { await fetch('/api/bridge/health', { cache: 'no-store' }); samples.push(performance.now() - started); } catch { /* counted as missing */ }
    }
    samples.sort((a, b) => a - b);
    const rtt = samples.length ? Math.round(samples[Math.floor(samples.length / 2)]) : null;
    add('browser.rtt', rtt == null ? 'fail' : rtt > 150 ? 'warn' : 'ok', rtt == null ? t('diag.detail.rttFail') : t('diag.detail.rtt', { rtt, count: samples.length }), rtt);
    const webrtc = await testWebrtc();
    add('browser.webrtc', webrtc.status, webrtc.detail, webrtc.elapsedMs);
    const quic = await testQuic();
    add('browser.quic', quic.status, quic.detail, quic.elapsedMs);
    const size = adaptiveSize();
    const support = await decodableCodecs({ ...size, fps: state.settings.fps || 60 });
    const mode = (codec) => t('stats.decodeMode.' + (support[codec + 'Hw'] ? 'hw' : support[codec] ? 'sw' : 'no'));
    add('browser.decoders', support.av1Hw || support.hevcHw || support.h264Hw ? 'ok' : support.h264 ? 'warn' : 'fail',
      t('diag.detail.decoders', { size: `${size.width}×${size.height}`, av1: mode('av1'), hevc: mode('hevc'), h264: mode('h264') }));
    let opus = false;
    try { opus = (await window.AudioDecoder?.isConfigSupported?.({ codec: 'opus', sampleRate: 48000, numberOfChannels: 2 }))?.supported === true; } catch { opus = false; }
    add('browser.audio', opus && typeof window.AudioWorkletNode === 'function' ? 'ok' : 'fail', t(opus ? 'diag.detail.audioOk' : 'diag.detail.audioFail'));
    const worker = typeof window.Worker === 'function' && typeof HTMLCanvasElement !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;
    add('browser.worker', worker ? 'ok' : 'info', t(worker ? 'diag.detail.workerOk' : 'diag.detail.workerNo'));
    let clipboard = navigator.clipboard ? 'available' : 'missing';
    try { if (navigator.clipboard) clipboard = (await navigator.permissions.query({ name: 'clipboard-read' })).state; } catch { /* not queryable here */ }
    add('browser.clipboard', clipboard === 'denied' || clipboard === 'missing' ? 'warn' : 'ok', t('diag.detail.clipboard.' + clipboard));
    return checks;
  };

  const runDiagnostic = async ({ silent = false } = {}) => {
    const host = currentHost();
    if (!host) {
      state.diagnostic = { status: 'idle', result: null, error: null };
      renderNetwork();
      if (!silent) showToast(t('diagnostic.failed'), t('diagnostic.noHost'), 'warning');
      return null;
    }
    state.diagnostic = { status: 'running', result: null, error: null };
    renderNetwork();
    if (!silent) showToast(t('diagnostic.running'), t('diagnostic.copy'));
    try {
      // Silent (page load): the quick reachability ping. The button: the full diagnosis.
      const result = silent ? await bridge.ping(host) : await bridge.diagnose(host);
      if (!silent && !result?.demo) {
        result.checks = [...(result.checks || []), ...(await browserChecks())];
        result.worst = result.checks.some((check) => check.status === 'fail') ? 'fail' : result.checks.some((check) => check.status === 'warn') ? 'warn' : 'ok';
      }
      const isDemoResult = Boolean(result?.demo);
      const controlReachable = isDemoResult ? null : Array.isArray(result?.probes) ? result.probes.some((probe) => probe?.ok) : result?.latency != null;
      state.diagnostic = { status: isDemoResult ? 'demo' : controlReachable ? 'healthy' : 'failed', result, error: isDemoResult || controlReachable ? null : t('diagnostic.unreachable') };
      if (!silent && controlReachable) recordActivity('check', host.name, 'activity.diagnostic', { latency: formatMs(result.latency) });
      renderAll();
      if (!silent) {
        if (isDemoResult) showToast(t('diagnostic.demo'), t('diagnostic.demoDetail'), 'success');
        else if (result.checks) {
          const count = (status) => result.checks.filter((check) => check.status === status).length;
          showToast(t('diag.summary.' + result.worst), t('diag.counts', { ok: count('ok'), warn: count('warn'), fail: count('fail') }), result.worst === 'ok' ? 'success' : 'warning');
        } else if (controlReachable) showToast(t('diagnostic.clean'), t('diagnostic.result', { latency: formatMs(result.latency), jitter: formatMs(result.jitter), loss: formatLoss(result.loss) }), 'success');
        else showToast(t('diagnostic.failed'), t('diagnostic.unreachable'), 'warning');
      }
      return result;
    } catch (error) {
      const message = errorMessage(error);
      state.diagnostic = { status: 'failed', result: null, error: message };
      renderNetwork();
      if (!silent) showToast(t('diagnostic.failed'), message, 'warning');
      return null;
    }
  };

  const stopSessionPolling = () => {
    if (state.sessionPollTimer) window.clearInterval(state.sessionPollTimer);
    state.sessionPollTimer = null;
    state.sessionPollBusy = false;
    state.sessionPollError = null;
    state.sessionPollGeneration += 1;
  };

  const stopSessionEvents = () => {
    if (state.sessionEventClose) state.sessionEventClose();
    state.sessionEventClose = null;
    state.sessionEventConnected = false;
  };

  // Status text changes rarely; coalesce bursts (SSE, decoder, input) into at most one render per 200 ms.
  // Live numbers are drawn separately by the stats loop, never per packet.
  const STREAM_RENDER_INTERVAL_MS = 200;
  const queueStreamRender = () => {
    if (state.mediaRenderPending) return;
    state.mediaRenderPending = true;
    const wait = Math.max(0, STREAM_RENDER_INTERVAL_MS - (performance.now() - (state.lastStreamRenderAt || 0)));
    window.setTimeout(() => {
      state.mediaRenderPending = false;
      state.lastStreamRenderAt = performance.now();
      if (!qs('#streamOverlay')?.hidden) renderStream(state.streamSession ? 'started' : 'negotiating');
    }, wait);
  };

  // ---------------------------------------------------------------------------
  // Live stats (fps, traffic, latency): sampled every 500 ms, averaged over the last ~1 s.
  // ---------------------------------------------------------------------------
  const STATS_INTERVAL_MS = 500;
  const PING_INTERVAL_MS = 1000;
  // Queueing delay on the bridge -> browser path: the bridge stamps each envelope with its clock (32-bit ms);
  // arrival minus stamp includes an unknown clock offset, so only the excess over the 30 s minimum counts.
  // arrivedAt: when the message really arrived (the media worker stamps it), else now.
  const noteOneWayDelay = (receivedAt, arrivedAt = Date.now()) => {
    if (!Number.isFinite(receivedAt)) return;
    const delay = ((arrivedAt >>> 0) - receivedAt) | 0;
    const owd = state.owd;
    const second = Math.floor(performance.now() / 1000);
    const bucket = owd.buckets[owd.buckets.length - 1];
    if (!bucket || bucket.second !== second) {
      owd.buckets.push({ second, min: delay });
      while (owd.buckets.length > 30) owd.buckets.shift();
    } else if (delay < bucket.min) {
      bucket.min = delay;
    }
    const baseline = Math.min(...owd.buckets.map((item) => item.min));
    const queue = delay - baseline;
    owd.maxQueue = Math.max(owd.maxQueue, queue);
    // Backlog building up: tell the bridge now instead of at the next 500 ms tick, so it starts draining sooner.
    const now = performance.now();
    if (queue > 300 && now - (owd.urgentAt || 0) > 200 && state.mediaGatewayState === 'connected') {
      owd.urgentAt = now;
      state.mediaGateway?.send?.({ type: 'feedback', queueDelayMs: Math.round(queue), receivedKbps: Math.round((state.liveStats?.mbps || 0) * 1000), lostFrames: state.liveStats?.lostFrames || 0 });
    }
  };
  const sendFeedback = (live) => {
    if (state.mediaGatewayState !== 'connected' || !live) return;
    state.queueDelayMs = state.owd.maxQueue;
    state.mediaGateway?.send?.({ type: 'feedback', queueDelayMs: Math.round(state.owd.maxQueue), receivedKbps: Math.round(live.mbps * 1000), lostFrames: live.lostFrames });
    state.owd.maxQueue = 0;
  };

  const resetLiveStats = () => {
    state.owd = { buckets: [], maxQueue: 0 };
    state.queueDelayMs = null;
    state.net = { bytes: 0, packets: 0 };
    state.statsSamples = [];
    state.bridgeStats = null;
    state.browserRttMs = null;
    state.liveStats = null;
    state.decoderPace = null;
  };
  resetLiveStats();

  const statsSnapshot = () => {
    const video = state.videoPipeline?.stats || {};
    return {
      at: performance.now(),
      bytes: state.net.bytes,
      frames: video.frames || 0,
      decodedFrames: video.decodedFrames || 0,
      renderedFrames: video.renderedFrames || 0,
      lostFrames: video.lostFrames || 0,
      recoveredShards: video.recoveredShards || 0,
      hostProcessingSum: video.hostProcessingSum || 0, hostProcessingCount: video.hostProcessingCount || 0,
      assemblySum: video.assemblySum || 0, assemblyCount: video.assemblyCount || 0,
      decodeSum: video.decodeSum || 0, decodeCount: video.decodeCount || 0,
      decodeQueue: video.decodeQueue || 0,
      backlogResets: video.backlogResets || 0,
      codec: video.codec || null,
      decodedWidth: state.liveCanvasSize?.width || 0,
      decodedHeight: state.liveCanvasSize?.height || 0,
      // Frame transport drops whole frames for backpressure, packet transport single packets.
      droppedPackets: (state.bridgeStats?.frameTransport ? state.bridgeStats?.droppedFrames : state.bridgeStats?.droppedPackets) || 0,
      hardware: video.hardware ?? null,
    };
  };

  const computeLiveStats = () => {
    const now = statsSnapshot();
    state.statsSamples.push(now);
    while (state.statsSamples.length > 2 && now.at - state.statsSamples[1].at >= 1000) state.statsSamples.shift();
    const then = state.statsSamples[0];
    const seconds = (now.at - then.at) / 1000;
    if (seconds <= 0) return null;
    const delta = (key) => now[key] - then[key];
    const average = (sum, count) => (delta(count) > 0 ? delta(sum) / delta(count) : null);
    const bridge = state.bridgeStats || {};
    const frames = delta('frames');
    const lost = delta('lostFrames');
    const hostProcessing = average('hostProcessingSum', 'hostProcessingCount');
    const assembly = average('assemblySum', 'assemblyCount');
    const decode = average('decodeSum', 'decodeCount');
    const hostRtt = Number.isFinite(bridge.hostRttMs) ? bridge.hostRttMs : null;
    const browserRtt = state.browserRttMs;
    // One-way network ≈ half of each round trip. The display itself is not included.
    const parts = [hostProcessing, hostRtt != null ? hostRtt / 2 : null, browserRtt != null ? browserRtt / 2 : null, assembly, decode];
    const total = parts.some((value) => value != null) ? parts.reduce((sum, value) => sum + (value || 0), 0) : null;
    return {
      fps: delta('renderedFrames') / seconds,
      decodedFps: delta('decodedFrames') / seconds,
      receivedFps: frames / seconds,
      mbps: (delta('bytes') * 8) / seconds / 1e6,
      lossPercent: frames + lost > 0 ? (lost * 100) / (frames + lost) : 0,
      lostFrames: now.lostFrames,
      recoveredShards: now.recoveredShards,
      droppedPackets: now.droppedPackets,
      decodeQueue: now.decodeQueue,
      backlogResets: now.backlogResets,
      codec: now.codec,
      hardware: now.hardware,
      decodedWidth: now.decodedWidth,
      decodedHeight: now.decodedHeight,
      hostProcessing, assembly, decode, hostRtt, hostRttVariance: bridge.hostRttVarianceMs ?? null, browserRtt, total,
      target: { width: bridge.width || state.streamSession?.width, height: bridge.height || state.streamSession?.height, fps: bridge.fps || state.streamSession?.fps, kbps: bridge.bitrateKbps || state.streamSession?.bitrateKbps },
    };
  };

  const latencyLevel = (ms) => (ms == null ? 'idle' : ms < 40 ? 'good' : ms < 80 ? 'warn' : 'bad');
  const fmt = (value, digits = 0) => (value == null || !Number.isFinite(value) ? '—' : value.toFixed(digits));
  const fmtMs = (value) => (value == null ? '—' : (value < 10 ? value.toFixed(1) : Math.round(value)) + ' ms');

  const renderHud = () => {
    const hud = qs('#streamHud'); if (!hud) return;
    if (!bridge.isDemo) setText('#streamFooterTransport', state.bridgeStats?.transport === 'quic' ? 'HTTP/3 QUIC' : state.bridgeStats?.transport === 'webrtc' ? 'WebRTC' : state.bridgeStats ? 'WebSocket' : '—');
    const live = state.liveStats;
    hud.hidden = localStorage.getItem('sunbridge.setting.show-telemetry') === 'false' && !state.statsExpanded;
    setText('#hudFps', live ? fmt(live.fps) : '—');
    setText('#hudMbps', live ? fmt(live.mbps, 1) : '—');
    setText('#hudLatency', live?.total != null ? '~' + Math.round(live.total) : '—');
    hud.dataset.level = live?.fps > 0 ? latencyLevel(live.total) : 'idle';
    const detail = qs('#streamHudDetail');
    if (!detail || detail.hidden) return;
    const row = (label, value, level = '') => '<div class="hud-row' + (level ? ' is-' + level : '') + '"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
    const section = (title, rows) => '<section><h4>' + esc(title) + '</h4>' + rows.join('') + '</section>';
    const target = live?.target || {};
    const abr = state.bridgeStats?.abr || null;
    const hostLeg = state.bridgeStats?.hostLeg || null;
    const browserLeg = state.bridgeStats?.browserLeg || null;
    const mbps = (kbps, digits = 1) => fmt(kbps / 1000, digits) + ' Mbps';
    // Clipboard sync: what the host accepts, or why it is off.
    const clipboardText = () => {
      const sync = state.clipboardSync?.state;
      if (localStorage.getItem('sunbridge.setting.clipboard-sync') === 'false') return t('clipboard.state.off');
      if (!sync?.supported) return t('clipboard.state.unsupported');
      if (!sync.capability.text && !sync.capability.image) return t('clipboard.state.hostOff');
      const kinds = [sync.capability.text && t('clipboard.kind.text'), sync.capability.image && t('clipboard.kind.image')].filter(Boolean).join(t('clipboard.kind.and'));
      return kinds + (sync.readBlocked ? ' · ' + t('clipboard.state.readBlocked') : '');
    };
    // QUIC/WebRTC/WebSocket path and its fallback reason.
    const transportText = () => {
      const bridgeSide = state.bridgeStats?.transport;
      const info = state.mediaTransportInfo;
      if (bridgeSide === 'quic') return t('stats.transportQuic');
      if (bridgeSide === 'webrtc') return t('stats.transportWebrtc');
      if (info?.state === 'connecting') return t('stats.transportWebsocket') + ' · ' + t('stats.webrtcConnecting');
      const reason = info?.reason || state.bridgeStats?.webrtc?.reason;
      return t('stats.transportWebsocket') + (reason ? ' · ' + t('stats.webrtcReason', { reason: t('stats.webrtcReason.' + reason) }) : '');
    };
    const codecName = (codec) => ({ av1: 'AV1', hevc: 'HEVC', h264: 'H.264' }[codec] || codec);
    // Browser: each codec and how it decodes it (as probed for this stream's size); host: what it encodes.
    const negotiationText = (n) => (!n ? '—' : t('stats.negotiationValue', {
      browser: n.decode ? ['av1', 'hevc', 'h264'].map((codec) => codecName(codec) + ' ' + t('stats.decodeMode.' + n.decode[codec])).join(', ') : '—',
      host: n.host.map(codecName).join(' / ') + (n.hostSource === 'serverinfo' ? '' : ' (' + t('stats.hostSource.' + n.hostSource) + ')'),
    }) + (n.switchedFrom ? ' · ' + t('stats.codecSwitched', { from: codecName(n.switchedFrom) }) : ''));
    const audio = state.audioPipeline?.stats || {};
    const lossLevel = !live ? '' : live.lossPercent >= 5 ? 'bad' : live.lossPercent > 0.5 ? 'warn' : '';
    detail.innerHTML =
      section(t('stats.video'), [
        row(t('stats.stream'), target.width ? target.width + '×' + target.height + ' @ ' + target.fps + ' fps' : '—'),
        row(t('stats.decodedSize'), live?.decodedWidth ? live.decodedWidth + '×' + live.decodedHeight : '—'),
        row(t('stats.renderedFps'), live ? fmt(live.fps, 1) + ' fps' : '—'),
        row(t('stats.decodedFps'), live ? fmt(live.decodedFps, 1) + ' fps' : '—'),
        row(t('stats.receivedFps'), live ? fmt(live.receivedFps, 1) + ' fps' : '—'),
        row(t('stats.codec'), live?.codec ? String(live.codec).replace(/^avc1\..*/, 'H.264').replace(/^(hev1|hvc1)\..*/, 'HEVC').replace(/^av01\..*/, 'AV1') + ' · ' + t('stats.decoder.' + (live.hardware === true ? 'hardware' : live.hardware === false ? 'software' : 'auto')) : '—', live?.hardware === false ? 'warn' : ''),
        row(t('stats.negotiation'), negotiationText(state.bridgeStats?.codecNegotiation)),
        row(t('stats.clipboard'), clipboardText(), state.clipboardSync?.state.readBlocked ? 'warn' : ''),
        row(t('stats.mediaTransport'), transportText(), ['quic', 'webrtc'].includes(state.bridgeStats?.transport) ? '' : 'warn'),
        state.bridgeStats?.transport === 'webrtc' && state.bridgeStats.webrtc?.fecPercent ? row(t('stats.fecRecovered'), String(state.rtcRecovered || 0) + ' · ' + t('stats.fecPercent', { percent: state.bridgeStats.webrtc.fecPercent })) : '',
        row(t('stats.transport'), state.bridgeStats ? (state.bridgeStats.frameTransport ? t('stats.transportFrames', { fec: state.bridgeStats.fecPercent ?? '—' }) : t('stats.transportPackets')) + (state.bridgeStats.audioPacketMs ? ' · ' + t('stats.audioPackets', { ms: state.bridgeStats.audioPacketMs }) : '') : '—'),
        row(t('stats.decodeQueue'), live ? String(live.decodeQueue) + (live.backlogResets ? ' · ' + t('stats.backlogResets', { count: live.backlogResets }) : '') : '—', live?.decodeQueue > 2 || live?.backlogResets ? 'warn' : ''),
      ]) +
      section(t('stats.bitrateControl'), [
        row(t('stats.mode'), abr ? t('bitrate.' + abr.mode) + (abr.mode === 'auto' ? ' · ' + t('bitrate.state.' + (abr.state || 'starting')) : '') : '—', abr?.state === 'congested' ? 'warn' : ''),
        row(t('stats.targetBitrate'), abr ? mbps(abr.targetKbps) + ' / ' + mbps(abr.capKbps) : target.kbps ? mbps(target.kbps) : '—'),
        row(t('stats.limitedBy'), abr?.mode === 'auto' && abr.limitedBy ? t('stats.limitedBy.' + abr.limitedBy) : '—', abr?.limitedBy && abr.limitedBy !== 'cap' ? 'warn' : ''),
        row(t('stats.reconnects'), String(state.bridgeStats?.reconnects ?? 0)),
      ]) +
      section(t('stats.hostLeg'), [
        row(t('stats.encoderTarget'), hostLeg?.encoderKbps ? mbps(hostLeg.encoderKbps) : '—'),
        row(t('stats.hostReceived'), hostLeg?.kbps != null ? mbps(hostLeg.kbps, 2) : '—', abr && hostLeg?.kbps > abr.targetKbps * 1.25 ? 'warn' : ''),
        row(t('stats.hostLoss'), hostLeg?.lossPercent != null ? fmt(hostLeg.lossPercent, 1) + '% · ' + t('stats.lostTotal', { count: hostLeg.lostPackets }) : '—', hostLeg?.lossPercent > 2 ? 'bad' : hostLeg?.lossPercent > 0 ? 'warn' : ''),
        row(t('stats.fecRecovered'), hostLeg?.recoveredShards != null ? String(hostLeg.recoveredShards) + (hostLeg.unrecoveredFrames ? ' · ' + t('stats.unrecovered', { count: hostLeg.unrecoveredFrames }) : '') : live ? String(live.recoveredShards) : '—', hostLeg?.unrecoveredFrames ? 'warn' : ''),
        row(t('stats.segmentLimit'), hostLeg?.limitKbps ? mbps(hostLeg.limitKbps) + ' · ' + t('bitrate.state.' + (hostLeg.state || 'starting')) : '—', hostLeg?.state === 'congested' ? 'warn' : ''),
        row(t('stats.hostRtt'), live?.hostRtt != null ? fmtMs(live.hostRtt) + (live.hostRttVariance != null ? ' ± ' + Math.round(live.hostRttVariance) : '') : '—', latencyLevel(live?.hostRtt)),
      ]) +
      section(t('stats.browserLeg'), [
        row(t('stats.bridgeSent'), browserLeg?.sentKbps != null ? mbps(browserLeg.sentKbps, 2) : '—'),
        row(t('stats.browserReceived'), live ? fmt(live.mbps, 2) + ' Mbps' : '—'),
        row(t('stats.segmentLimit'), browserLeg?.limitKbps ? mbps(browserLeg.limitKbps) + ' · ' + t('bitrate.state.' + (browserLeg.state || 'starting')) : '—', browserLeg?.state === 'congested' ? 'warn' : ''),
        row(t('stats.queueDelay'), state.queueDelayMs != null ? fmtMs(state.queueDelayMs) : '—', latencyLevel(state.queueDelayMs != null ? state.queueDelayMs * 2 : null)),
        row(t('stats.congestionDrops'), live ? String(live.droppedPackets) + (state.bridgeStats?.drainEpisodes ? ' · ' + t('stats.drainEpisodes', { count: state.bridgeStats.drainEpisodes }) : '') : '—', state.bridgeStats?.draining ? 'bad' : live?.droppedPackets ? 'warn' : ''),
        row(t('stats.frameLoss'), live ? fmt(live.lossPercent, 1) + '% · ' + t('stats.lostTotal', { count: live.lostFrames }) : '—', lossLevel),
        row(t('stats.browserRtt'), fmtMs(live?.browserRtt), latencyLevel(live?.browserRtt)),
      ]) +
      section(t('stats.audio'), [
        row(t('stats.audioBuffer'), audio.bufferedMs != null ? fmtMs(audio.bufferedMs) + ' / ' + t('stats.audioTarget', { value: audio.targetBufferMs }) : '—'),
        row(t('stats.audioUnderruns'), audio.underruns != null ? String(audio.underruns) : '—', audio.underruns ? 'warn' : ''),
        row(t('stats.audioConcealed'), audio.concealedGaps != null ? t('stats.audioConcealedValue', { count: audio.concealedGaps, ms: Math.round(audio.concealedMs || 0) }) : '—', audio.concealedGaps ? 'warn' : ''),
      ]) +
      section(t('stats.latency'), [
        row(t('stats.hostProcessing'), fmtMs(live?.hostProcessing)),
        row(t('stats.networkOneWay'), live && (live.hostRtt != null || live.browserRtt != null) ? fmtMs(((live.hostRtt || 0) + (live.browserRtt || 0)) / 2) : '—'),
        row(t('stats.assembly'), fmtMs(live?.assembly)),
        row(t('stats.decode'), fmtMs(live?.decode)),
        row(t('stats.total'), live?.total != null ? '~' + fmtMs(live.total) : '—', latencyLevel(live?.total)),
      ]) +
      section(t('stats.status'), (state.streamStatusRows || []).map(([label, value]) => row(label, value))) +
      '<p class="hud-footnote">' + esc(t('stats.footnote')) + '</p>';
  };

  const STALL_IDR_PROBE_MS = 3000;
  const STALL_NOTICE_MS = 8000;
  // No media at all for this long (doubling after each try that brought nothing back, up to the cap) with the
  // socket still looking open: rebuild the gateway. A network switch can leave the socket half dead (pongs
  // still arriving through a proxy, or media on a WebRTC path that died) and nothing else notices. Longer than
  // the 12 s a disconnected WebRTC path is given to recover (media.js RTC_DISCONNECTED_GRACE_MS); a dead
  // socket is caught sooner by the ping.
  const STALL_RECONNECT_MS = 15000;
  const STALL_RECONNECT_MAX_MS = 60000;
  const checkStall = () => {
    const now = performance.now();
    if (state.net.packets !== state.stallPackets) {
      state.stallPackets = state.net.packets;
      state.lastMediaAt = now;
      state.stallReconnects = 0;
      state.stallIdrRequested = false;
      if (state.reconnect?.source === 'stall') { state.reconnect = null; renderReconnect(); }
      return;
    }
    const silentMs = now - (state.lastMediaAt || now);
    const connected = state.mediaGatewayState === 'connected' && state.streamSession;
    const reconnectAfter = Math.min(STALL_RECONNECT_MAX_MS, STALL_RECONNECT_MS * 2 ** (state.stallReconnects || 0));
    if (connected && silentMs >= STALL_IDR_PROBE_MS && !state.stallIdrRequested) {
      state.stallIdrRequested = true;
      requestIdrFrame();
    }
    if (connected && silentMs >= reconnectAfter && (!state.reconnect || state.reconnect.source === 'stall')) {
      state.stallReconnects = (state.stallReconnects || 0) + 1;
      dropDeadGateway();
    } else if (silentMs >= STALL_NOTICE_MS && connected && !state.reconnect) {
      state.reconnect = { source: 'stall', since: now - silentMs };
      renderReconnect();
    } else if (state.reconnect?.source === 'stall') {
      renderReconnect();
    }
  };

  // The media socket is dead but the browser hasn't said so (and may not for minutes: closing a socket whose
  // network is gone waits on a close handshake that never comes). Tear it down here and reconnect, without
  // waiting for its close event.
  const dropDeadGateway = () => {
    if (state.stopping || !state.streamSession || bridge.isDemo) return;
    stopMediaGateway();
    state.mediaGatewayState = 'disconnected';
    queueStreamRender();
    scheduleGatewayRetry();
  };

  // Wi-Fi to mobile data and back: the old socket usually dies without a word. Ping now and, if no pong comes
  // back soon, reconnect instead of waiting for the normal timeout.
  const NETWORK_CHANGE_PONG_MS = 3000;
  const onNetworkChange = () => {
    if (state.gatewayRetryTimer) { void retryGateway(); return; }
    if (state.mediaGatewayState !== 'connected') return;
    state.networkChangedAt = performance.now();
    sendPing();
  };

  // AV1 / HEVC decoding in software that can't hold the frame rate (backlog resets, or decoding slower than
  // frames arrive for ~3 s): switch the host to the next codec rather than drop frames for the whole session.
  const checkDecoderPace = (live) => {
    const video = state.videoPipeline?.stats;
    if (!live || !video || video.hardware === true || !['av1', 'hevc'].includes(video.codecFamily)) { state.decoderPace = null; return; }
    const now = performance.now();
    let pace = state.decoderPace;
    // Backlog resets count within a 20 s window.
    if (!pace || now - pace.since > 20000) pace = state.decoderPace = { resets: live.backlogResets, since: now, slowTicks: pace?.slowTicks || 0 };
    const frameMs = 1000 / (live.target?.fps || 60);
    pace.slowTicks = live.decode != null && live.decode > frameMs * 1.5 ? pace.slowTicks + 1 : 0;
    if (live.backlogResets - pace.resets >= 2 || pace.slowTicks >= 6) {
      state.decoderPace = null;
      fallBackFromCodec(video.codecFamily, 'slow-decode');
    }
  };

  const statsTick = () => {
    if (qs('#streamOverlay')?.hidden) return;
    checkStall();
    const canvas = qs('#streamVideoCanvas');
    state.liveCanvasSize = state.videoDecoderState === 'playing' && canvas ? videoSizeOf(canvas) : null;
    state.liveStats = computeLiveStats();
    sendFeedback(state.liveStats);
    checkDecoderPace(state.liveStats);
    renderHud();
  };

  const sendPing = () => {
    if (state.mediaGatewayState !== 'connected') return;
    // A socket that silently died (laptop sleep, network switch) never fires "close": no pong for 6 s = dead,
    // or 3 s after the network changed.
    const now = performance.now();
    const changedAt = state.networkChangedAt;
    if (changedAt && state.lastPongAt >= changedAt) state.networkChangedAt = 0;
    if ((state.lastPongAt && now - state.lastPongAt > 9000) || (state.networkChangedAt && now - state.networkChangedAt > NETWORK_CHANGE_PONG_MS)) {
      state.lastPongAt = 0;
      state.networkChangedAt = 0;
      dropDeadGateway();
      return;
    }
    state.mediaGateway?.send?.({ type: 'ping', id: (state.pingId = (state.pingId || 0) + 1), t: performance.now() });
  };

  const startStatsLoop = () => {
    stopStatsLoop();
    resetLiveStats();
    state.lastMediaAt = performance.now();
    state.stallPackets = 0;
    state.statsTimer = window.setInterval(statsTick, STATS_INTERVAL_MS);
    state.pingTimer = window.setInterval(sendPing, PING_INTERVAL_MS);
    let expanded = false;
    try { expanded = localStorage.getItem('sunbridge.stats.expanded') === 'true'; } catch { /* optional */ }
    toggleStatsDetail(expanded);
  };
  const stopStatsLoop = () => {
    window.clearInterval(state.statsTimer);
    window.clearInterval(state.pingTimer);
    state.statsTimer = null;
    state.pingTimer = null;
  };

  const toggleStatsDetail = (force) => {
    const detail = qs('#streamHudDetail'); if (!detail) return;
    state.statsExpanded = typeof force === 'boolean' ? force : detail.hidden;
    detail.hidden = !state.statsExpanded;
    qs('.stream-hud-bar')?.setAttribute('aria-expanded', String(state.statsExpanded));
    try { localStorage.setItem('sunbridge.stats.expanded', String(state.statsExpanded)); } catch { /* optional */ }
    renderHud();
  };

  const inputConnected = () => String(state.streamSession?.transport?.input?.state || '') === 'connected';
  const requestIdrFrame = () => {
    const now = Date.now();
    if (!state.mediaGateway || now - (state.lastIdrRequestAt || 0) < 1000) return;
    state.lastIdrRequestAt = now;
    state.mediaGateway.send({ type: 'request-idr' });
  };

  let refreshVideoDisplay = null;
  let disconnectVideoDisplay = null;
  const stopMediaGateway = () => {
    stopHdrPresenter();
    disconnectVideoDisplay?.();
    disconnectVideoDisplay = null;
    refreshVideoDisplay = null;
    stopStatsLoop();
    try { state.clipboardSync?.stop(); } catch { /* already stopped */ }
    state.clipboardSync = null;
    state.fileTransfer?.cancel('receive');
    state.fileTransfer = null;
    renderFilesCard();
    answerTransfer(null);
    clearTimeout(clipboardProgressTimer);
    if (qs('#streamTransfer')) qs('#streamTransfer').hidden = true;
    state.mediaGatewayGeneration += 1;
    // Before the gateway closes: held keys and gamepad sticks are let go over it.
    state.touchBar?.destroy();
    state.touchBar = null;
    try { state.inputController?.stop?.(); } catch { /* already stopped */ }
    state.inputController = null;
    try { state.mediaGateway?.close?.(1000, 'client stopped'); } catch { /* already closed */ }
    try { state.videoPipeline?.stop?.(); } catch { /* already stopped */ }
    try { state.audioPipeline?.stop?.(); } catch { /* already stopped */ }
    state.mediaGateway = null;
    state.videoPipeline = null;
    state.audioPipeline = null;
    state.mediaGatewayState = 'waiting';
    state.mediaGatewayError = null;
    state.videoDecoderState = 'waiting-keyframe';
    state.videoDecoderError = null;
    state.audioDecoderState = 'waiting';
    state.audioDecoderError = null;
  };

  const closeAudioContext = () => {
    const context = state.audioContext;
    state.audioContext = null;
    if (context && typeof context.close === 'function' && context.state !== 'closed') {
      try { void context.close(); } catch { /* already closed */ }
    }
  };

  const prepareAudioPlayback = () => {
    if (bridge.isDemo) return Promise.resolve(false);
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContextCtor !== 'function') return Promise.resolve(false);
    if (!state.audioContext || state.audioContext.state === 'closed') {
      try {
        state.audioContext = new AudioContextCtor({ latencyHint: 'interactive', sampleRate: 48000 });
      } catch {
        state.audioContext = null;
        return Promise.resolve(false);
      }
    }
    if (state.audioContext.state === 'running' || typeof state.audioContext.resume !== 'function') return Promise.resolve(state.audioContext.state === 'running');
    return Promise.resolve(state.audioContext.resume())
      .then(() => state.audioContext?.state === 'running')
      .catch(() => false);
  };

  const resumeAudio = async () => {
    if (!state.audioPipeline?.resume) return false;
    const resumed = await state.audioPipeline.resume();
    state.audioDecoderState = state.audioPipeline.state;
    state.audioDecoderError = state.audioPipeline.stats?.lastError || null;
    queueStreamRender();
    return resumed;
  };

  // A canvas handed to the media worker can't be drawn on (or handed over) again: each gateway gets a new one.
  const freshVideoCanvas = () => {
    const canvas = qs('#streamVideoCanvas');
    if (!canvas?.dataset.transferred) return canvas;
    const fresh = canvas.cloneNode(false);
    for (const key of ['transferred', 'videoWidth', 'videoHeight']) delete fresh.dataset[key];
    canvas.replaceWith(fresh);
    return fresh;
  };
  // localStorage sunbridge.video-worker = "false" keeps video on the main thread (for comparing).
  const videoWorkerAllowed = () => {
    try { return localStorage.getItem('sunbridge.video-worker') !== 'false'; } catch { return true; }
  };
  // localStorage sunbridge.webrtc = "false" keeps media on the WebSocket (for comparing).
  const webrtcAllowed = () => {
    try { return localStorage.getItem('sunbridge.webrtc') !== 'false'; } catch { return true; }
  };
  // Size of the video being shown: the media worker reports it in data attributes.
  const videoSizeOf = (canvas) => ({
    width: Number(canvas?.dataset.videoWidth) || canvas?.width || 0,
    height: Number(canvas?.dataset.videoHeight) || canvas?.height || 0,
  });

  // HDR. The host encodes 10-bit BT.2020 PQ (HEVC / AV1 Main10). A canvas, 2D or WebGL, would convert the frames
  // to SDR, so they are shown in a <video> fed by a MediaStreamTrackGenerator (Chrome, Edge), which the
  // compositor presents in HDR on an HDR screen. The canvas above it stays empty and still takes the input.
  let hdrPresenter = null;
  const hdrWanted = () => { try { return localStorage.getItem('sunbridge.setting.hdr') === 'true'; } catch { return false; } };
  const hdrOutputSupported = () => typeof window.MediaStreamTrackGenerator === 'function' && typeof window.MediaStream === 'function';
  const hdrDisplay = () => { try { return window.matchMedia('(dynamic-range: high)').matches; } catch { return false; } };
  const stopHdrPresenter = () => {
    hdrPresenter?.stop();
    hdrPresenter = null;
    const overlay = qs('#streamOverlay'); if (overlay) delete overlay.dataset.hdr;
  };
  const startHdrPresenter = () => {
    stopHdrPresenter();
    const video = qs('#streamHdrVideo');
    if (!video || !hdrOutputSupported()) return null;
    let generator;
    try { generator = new window.MediaStreamTrackGenerator({ kind: 'video' }); } catch { return null; }
    const writer = generator.writable.getWriter();
    video.srcObject = new MediaStream([generator]);
    video.hidden = false;
    void video.play?.()?.catch?.(() => { /* muted video: autoplay is allowed */ });
    const overlay = qs('#streamOverlay'); if (overlay) overlay.dataset.hdr = 'on';
    let writing = false;
    let stopped = false;
    hdrPresenter = {
      // One frame in flight at most: a frame arriving while the last is still being handed over is dropped,
      // never queued (queued frames would be latency).
      write(frame) {
        if (stopped || writing) { frame.close(); return; }
        writing = true;
        writer.write(frame).then(() => { writing = false; }, () => { writing = false; try { frame.close(); } catch { /* closed */ } });
      },
      stop() {
        stopped = true;
        try { writer.releaseLock(); } catch { /* pending write */ }
        try { generator.stop(); } catch { /* stopped */ }
        video.srcObject = null;
        video.hidden = true;
      },
    };
    return hdrPresenter;
  };
  // Codecs this device decodes in hardware at 10 bits for this stream, most efficient first, within the codec
  // setting (H.264 has no HDR).
  const hdrDecodableCodecs = async (plan) => {
    const choice = state.settings.codec || 'auto';
    const candidates = ['av1', 'hevc'].filter((codec) => choice === 'auto' || choice === codec);
    const size = { width: Number(plan.width) || 1920, height: Number(plan.height) || 1080, fps: Number(plan.fps) || 60 };
    const supported = await Promise.all(candidates.map((codec) => probeDecoder(codec, size, 'prefer-hardware', true)));
    return candidates.filter((codec, index) => supported[index]);
  };
  // Launch fields for HDR, or {} with a note why not (once per stream start, not on silent relaunches).
  const hdrLaunchFields = async (plan, { quiet = false } = {}) => {
    if (!hdrWanted()) return {};
    const problem = !hdrOutputSupported() ? 'hdr.noBrowser' : !hdrDisplay() ? 'hdr.noDisplay' : null;
    const codecs = problem ? [] : await hdrDecodableCodecs(plan);
    const reason = problem || (codecs.length ? null : 'hdr.noDecoder');
    if (reason) {
      if (!quiet) showToast(t('hdr.unavailable'), t(reason), 'warning');
      return {};
    }
    return { hdr: true, hdrCodecs: codecs };
  };
  const reportHdrSession = (session, fields) => {
    if (!fields.hdr) return;
    if (session?.hdr) showToast(t('hdr.on'), t('hdr.onDetail', { codec: String(session.videoCodec || '').toUpperCase() }), 'success');
    else showToast(t('hdr.unavailable'), t('hdr.noHost'), 'warning');
  };

  // Show the fill mode (CSS object-fit on the canvas; the GPU path renders to match) and the picture enhancement
  // level in the page, and hand them to the video pipeline.
  const applyVideoOptions = () => {
    const overlay = qs('#streamOverlay');
    if (overlay) overlay.dataset.videoFit = videoFit();
    const fit = qs('#videoFitSelect'); if (fit) fit.value = videoFit();
    const fitButton = qs('#streamFitButton');
    if (fitButton) {
      const mode = t('fit.' + videoFit());
      fitButton.innerHTML = '<span data-icon="' + (videoFit() === 'contain' ? 'compress' : 'expand') + '" aria-hidden="true"></span><span>' + esc(t('fit.button', { mode })) + '</span>';
      fitButton.title = t('fit.hint');
      hydrateIcons(fitButton);
    }
    const sharpen = qs('#videoSharpenSelect'); if (sharpen) sharpen.value = ['normal', 'strong'].includes(state.settings.videoSharpen) ? state.settings.videoSharpen : 'off';
    refreshVideoDisplay?.();
  };

  const observeVideoDisplay = (canvas, pipeline) => {
    let previous;
    const update = (entry) => {
      let display = null;
      const sharpen = state.settings.videoSharpen;
      if (sharpen === 'normal' || sharpen === 'strong') {
        const pixels = entry?.devicePixelContentBoxSize?.[0];
        const rect = pixels ? null : canvas.getBoundingClientRect();
        const width = pixels ? pixels.inlineSize : Math.round(rect.width * window.devicePixelRatio);
        const height = pixels ? pixels.blockSize : Math.round(rect.height * window.devicePixelRatio);
        if (width > 0 && height > 0) display = { width, height, fit: videoFit(), sharpen };
      }
      if (previous?.width === display?.width && previous?.height === display?.height && previous?.fit === display?.fit && previous?.sharpen === display?.sharpen) return;
      previous = display;
      pipeline.setDisplay(display);
    };
    refreshVideoDisplay = update;
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(([entry]) => update(entry)) : null;
    if (observer) {
      try { observer.observe(canvas, { box: 'device-pixel-content-box' }); } catch { observer.observe(canvas); }
    }
    const resize = () => update();
    window.addEventListener('resize', resize);
    disconnectVideoDisplay = () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
    };
    resize();
  };

  // WebRTC was the channel the strategy picked and could not be set up on this stream: skip it for the rest of
  // the stream. Next in the strategy is QUIC: reconnect over it. Nothing left and no WebSocket fallback: end.
  // (Once WebRTC has carried this stream, a drop is retried by the media worker instead, on the WebSocket.)
  const webrtcGaveUp = (reason) => {
    if (state.rtcWorkedThisStream || state.stopping || !state.streamSession) return;
    if (state.mediaGateway?.transportPlan?.first !== 'webrtc') return;
    state.transportSkip = [...new Set([...(state.transportSkip || []), 'webrtc'])];
    const next = bridge.mediaTransportPlan({ canvas: true, skip: state.transportSkip, webrtc: webrtcAllowed() });
    if (next.first) {
      // Give the bridge a moment to drop the old socket first (it replaces it anyway).
      window.setTimeout(() => { if (state.streamSession && !state.stopping) startMediaGateway(state.streamSession); }, 0);
      return;
    }
    if (!next.fallback) {
      showToast(t('error.mediaTransportUnavailable'), t('transport.webrtcFailed', { reason: reason || '' }), 'warning');
      void stopStream();
    }
  };

  const startMediaGateway = (session) => {
    stopMediaGateway();
    const generation = state.mediaGatewayGeneration;
    state.mediaTransportInfo = null;
    state.rtcRecovered = 0;
    state.mediaGatewayState = bridge.isDemo ? 'demo' : 'waiting';
    state.videoDecoderState = bridge.isDemo ? 'demo' : 'waiting-keyframe';
    state.mediaGatewayError = null;
    state.videoDecoderError = null;
    state.audioDecoderState = bridge.isDemo ? 'demo' : 'waiting';
    state.audioDecoderError = null;
    if (bridge.isDemo) {
      queueStreamRender();
      return;
    }
    const mediaApi = window.SunbridgeMedia;
    const canvas = freshVideoCanvas();
    // Video decoded and drawn in a worker that also owns the media socket (media-worker.js), unless the browser
    // can't: then here, on the main thread.
    const useWorker = Boolean(canvas && mediaApi?.createWorkerSocket && typeof window.Worker === 'function'
      && typeof canvas.transferControlToOffscreen === 'function' && !state.videoWorkerDisabled && videoWorkerAllowed());
    const hdr = Boolean(session.hdr) && Boolean(startHdrPresenter());
    if (!hdr) stopHdrPresenter();
    // A canvas kept from an SDR run (main-thread decoding) would hide the HDR <video> under its old picture.
    if (hdr && canvas && !canvas.dataset.transferred) canvas.width = canvas.width;
    const videoOptions = { videoCodec: session.videoCodec || 'h264', width: session.width, height: session.height, fps: session.fps, hdr };
    const videoCallbacks = {
      onVideoFrame: (frame) => {
        if (generation !== state.mediaGatewayGeneration || !hdrPresenter) { frame.close(); return; }
        hdrPresenter.write(frame);
      },
      onStats: (stats) => {
        if (generation !== state.mediaGatewayGeneration || !stats?.width) return;
        canvas.dataset.videoWidth = stats.width;
        canvas.dataset.videoHeight = stats.height;
      },
      onHardwareFallback: ({ codecFamily }) => {
        if (generation !== state.mediaGatewayGeneration) return;
        fallBackFromCodec(codecFamily, 'no-hardware');
      },
      onState: (next) => {
        if (generation !== state.mediaGatewayGeneration) return;
        // No WebCodecs in workers here (state "unsupported" without an error): decode on the main thread.
        if (useWorker && next.state === 'unsupported' && !next.lastError) {
          state.videoWorkerDisabled = true;
          window.setTimeout(() => { if (generation === state.mediaGatewayGeneration) startMediaGateway(state.streamSession); }, 0);
          return;
        }
        if ((next.state || next) === 'playing') state.hasPlayedVideo = true;
        if ((next.state || next) === 'playing' && state.videoDecoderState !== 'playing') window.setTimeout(() => { void checkAdaptiveResize(); }, 1000);
        state.videoDecoderState = next.state || next;
        state.videoDecoderError = next.lastError || null;
        queueStreamRender();
      },
      onFrame: (frame) => {
        if (generation !== state.mediaGatewayGeneration) return;
        if (frame?.waitingKeyframe) requestIdrFrame();
      },
      onError: (error) => {
        if (generation !== state.mediaGatewayGeneration) return;
        requestIdrFrame();
        state.videoDecoderState = 'decode-error';
        state.videoDecoderError = errorMessage(error);
        queueStreamRender();
      },
    };
    if (!mediaApi || typeof mediaApi.createVideoPipeline !== 'function') {
      state.videoDecoderState = 'unsupported';
    } else if (!useWorker) {
      state.videoPipeline = mediaApi.createVideoPipeline(canvas, { ...videoOptions, ...videoCallbacks, frameSink: hdr ? videoCallbacks.onVideoFrame : null });
      state.videoDecoderState = state.videoPipeline.state;
    }
    // With the media worker, audio too: a socket of its own (a video retransmission stall on one TCP
    // connection no longer holds audio up), decoded there and handed straight to the worklet.
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    const workerAudio = useWorker && typeof mediaApi?.createWorkerAudioOutput === 'function' && typeof window.AudioWorkletNode === 'function'
      && typeof window.MessageChannel === 'function' && Boolean(state.audioContext || AudioContextCtor);
    const audioGroup = workerAudio ? Math.random().toString(36).slice(2, 12) : null;
    const audioCallbacks = {
      onState: (next) => {
        if (generation !== state.mediaGatewayGeneration) return;
        state.audioDecoderState = next.state || next;
        state.audioDecoderError = next.lastError || null;
        queueStreamRender();
      },
      onFrame: () => {},
      onError: (error) => {
        if (generation !== state.mediaGatewayGeneration) return;
        state.audioDecoderState = 'decode-error';
        state.audioDecoderError = errorMessage(error);
        queueStreamRender();
      },
    };
    const mainThreadAudio = () => mediaApi.createAudioPipeline({ audioContext: state.audioContext, workletUrl: 'audio-worklet.js', ...audioCallbacks });
    if (!mediaApi || typeof mediaApi.createAudioPipeline !== 'function') {
      state.audioDecoderState = 'unsupported';
    } else {
      if (workerAudio) {
        try { state.audioPipeline = mediaApi.createWorkerAudioOutput({ audioContext: state.audioContext, workletUrl: 'audio-worklet.js', callbacks: { onState: audioCallbacks.onState } }); } catch { state.audioPipeline = null; }
      }
      state.audioPipeline ||= mainThreadAudio();
      state.audioDecoderState = state.audioPipeline.state;
    }
    if (!session?.id || typeof bridge.mediaGateway !== 'function') {
      state.mediaGatewayState = 'unsupported';
      state.mediaGatewayError = t('error.mediaGatewayUnsupported');
      queueStreamRender();
      return;
    }
    startStatsLoop();
    state.mediaGateway = bridge.mediaGateway({
      sessionId: session.id,
      video: useWorker ? {
        canvas,
        options: videoOptions,
        audio: workerAudio ? { sessionId: session.id, group: audioGroup } : null,
        subscribe: workerAudio ? { audio: false, group: audioGroup } : null,
        webrtc: webrtcAllowed(),
        webrtcWorked: Boolean(state.rtcWorkedThisStream),
        skip: state.transportSkip || [],
        callbacks: {
          ...videoCallbacks,
          onAudioStats: (stats) => { if (generation === state.mediaGatewayGeneration) state.audioPipeline?.decodeStats?.(stats); },
          onTransport: (info) => {
            if (generation !== state.mediaGatewayGeneration) return;
            state.mediaTransportInfo = info;
            // Remembered for the rest of this stream: a later gateway keeps retrying WebRTC as this one did.
            if (info?.state === 'webrtc') state.rtcWorkedThisStream = true;
            else if (info?.state === 'websocket' && info.reason !== 'closed') webrtcGaveUp(info.reason);
            queueStreamRender();
          },
          onRtcStats: (stats) => { if (generation === state.mediaGatewayGeneration) { state.rtcRecovered = stats.recovered; queueStreamRender(); } },
        },
      } : null,
      onOpen: (info) => {
        if (generation !== state.mediaGatewayGeneration) return;
        state.gatewayRetry = 0;
        state.lastPongAt = performance.now();
        if (state.reconnect?.source === 'bridge') { state.reconnect = null; renderReconnect(); }
        state.mediaGatewayState = info?.demo ? 'demo' : 'connected';
        state.mediaGatewayError = null;
        queueStreamRender();
      },
      onMessage: (message) => {
        if (generation !== state.mediaGatewayGeneration) return;
        if (message?.type === 'media-ready') {
          state.mediaGatewayState = 'connected';
          state.mediaGatewayError = null;
          queueStreamRender();
        } else if (message?.type === 'stats') {
          state.bridgeStats = message;
          state.clipboardSync?.setControlReady?.(message.hostRttMs != null);
          state.clipboardSync?.setCapability(message.clipboard);
        } else if (message?.type === 'clipboard') {
          void state.clipboardSync?.receive(message);
        } else if (message?.type === 'files') {
          state.fileTransfer?.receive(message);
          renderFilesCard();
        } else if (message?.type === 'file-pull') {
          void state.fileTransfer?.pull(message);
        } else if (message?.type === 'reconnecting') {
          state.reconnect = { source: 'host', attempt: message.attempt, max: message.maxAttempts, reason: message.reason };
          renderReconnect();
        } else if (message?.type === 'stream-reset') {
          // The bridge rebuilt the host connection (new RTP stream, new keyframe): start the decoders over.
          state.reconnect = null;
          state.streamSession = { ...(state.streamSession || {}), width: message.width, height: message.height, videoCodec: message.videoCodec || state.streamSession?.videoCodec, hdr: message.hdr ?? state.streamSession?.hdr };
          renderReconnect();
          renderResolutionButton();
          startMediaGateway(state.streamSession);
        } else if (message?.type === 'session-ended') {
          endStreamLocally(endedReasonKey(message.errorCode));
        } else if (message?.type === 'bitrate') {
          state.lastBitrateChange = message;
        } else if (message?.type === 'pong') {
          state.lastPongAt = performance.now();
          if (message.id === state.pingId && Number.isFinite(message.t)) {
            const sample = performance.now() - message.t;
            state.browserRttMs = state.browserRttMs == null ? sample : state.browserRttMs * 0.7 + sample * 0.3;
          }
        } else if (message?.type === 'rumble') {
          state.inputController?.rumble?.(message);
        } else if (message?.type === 'hdr') {
          // The host says whether its display is in HDR mode (Sunshine sends it at start and on every change).
          if (state.streamSession?.hdr && message.enabled === false && !state.hostHdrOffNoted) { state.hostHdrOffNoted = true; showToast(t('hdr.unavailable'), t('hdr.hostOff'), 'warning'); }
          if (message.enabled) state.hostHdrOffNoted = false;
        } else if (message?.type === 'termination') {
          state.lastTermination = message.code;
        }
      },
      onPacket: (packet, meta) => {
        if (generation !== state.mediaGatewayGeneration) return;
        state.net.packets += 1;
        // From the media worker: the video was handled there, this is the audio; meta describes the whole
        // message, timed when the worker received it.
        if (meta) {
          state.net.bytes += meta.bytes || 0;
          if (meta.receivedAt != null) noteOneWayDelay(meta.receivedAt, meta.arrivedAt);
        } else {
          state.net.bytes += packet.byteLength || 0;
        }
        // One message = one or more envelopes; parse each once and hand it to the pipeline it belongs to.
        let first = !meta;
        try {
          mediaApi.forEachEnvelope(packet, (envelope) => {
            if (first) { first = false; noteOneWayDelay(envelope.receivedAt); }
            if (envelope.stream === 'video-frame' || envelope.stream === 'video') state.videoPipeline?.ingest(envelope);
            else if (envelope.stream === 'audio') state.audioPipeline?.ingest(envelope);
          });
        } catch { /* a malformed message is dropped; the frame assembler reports the loss */ }
      },
      onError: (error) => {
        if (generation !== state.mediaGatewayGeneration) return;
        state.mediaGatewayError = errorMessage(error);
        state.mediaGatewayState = error?.errorCode === 'MEDIA_GATEWAY_UNSUPPORTED' || error?.i18nKey === 'error.mediaGatewayUnsupported'
          ? 'unsupported'
          : error?.errorCode === 'MEDIA_GATEWAY_DISCONNECTED' || error?.i18nKey === 'error.mediaGatewayDisconnected'
            ? 'disconnected'
            : 'failed';
        queueStreamRender();
      },
      onClose: (info) => {
        if (generation !== state.mediaGatewayGeneration) return;
        // Signed out (logout elsewhere, password changed, expired): the bridge has already stopped this stream.
        if (info?.code === 4401) { stopMediaGateway(); window.SunbridgeNavigation?.goToLogin(); return; }
        if (info?.expected && state.stopping) return;
        if (state.mediaGatewayState === 'connected') state.mediaGatewayState = 'disconnected';
        queueStreamRender();
        scheduleGatewayRetry();
      },
    });
    state.fileTransfer = window.SunbridgeFiles?.createFileTransfer({
      onNotice: (kind, detail = {}) => {
        if (generation !== state.mediaGatewayGeneration) return;
        if (kind === 'sent') showToast(t('files.sentTitle'), t('files.sent', { count: detail.count, size: formatBytes(detail.size) }), 'success');
        else if (kind === 'saved') showToast(t('files.savedTitle'), t('files.saved', { count: detail.count }), 'success');
        else if (kind === 'too-many') showToast(t('clipboard.title'), t('files.tooMany'), 'warning');
        else if (kind === 'save-failed') showToast(t('clipboard.title'), t('files.saveFailed', { error: errorMessage(detail.error) }), 'warning');
        else showToast(t('clipboard.title'), t('files.sendFailed', { error: errorMessage(detail.error) }), 'warning');
      },
      onProgress: (progress) => { if (generation === state.mediaGatewayGeneration) renderClipboardProgress(progress); },
    }) || null;
    state.clipboardSync = window.SunbridgeClipboard?.createClipboardSync({
      isEnabled: () => localStorage.getItem('sunbridge.setting.clipboard-sync') !== 'false',
      // Files pasted or dropped: their list goes to the host. A held Ctrl+V is let go a moment later, once the
      // host's agent has had the time to put them on its clipboard (it sends no word back for files).
      onFiles: (snap) => (state.fileTransfer
        ? state.fileTransfer.offer(snap).then(async (sent) => { if (sent) await new Promise((resolve) => setTimeout(resolve, 400)); return sent; })
        : Promise.resolve(false)),
      onNotice: (kind, content, error, file, limits) => {
        if (generation !== state.mediaGatewayGeneration) return;
        if (kind === 'received') showToast(t('clipboard.received'), content.mime === 'text/plain' ? t('clipboard.receivedText', { count: content.data.length }) : t('clipboard.receivedImage'), 'success');
        else if (kind === 'sent') showToast(t('clipboard.sent'), content.mime === 'text/plain' ? t('clipboard.receivedText', { count: content.data.length }) : t('clipboard.receivedImage'), 'success');
        else if (kind === 'empty') showToast(t('clipboard.title'), t('clipboard.empty'), 'warning');
        else if (kind === 'read-blocked') showToast(t('clipboard.title'), t('clipboard.readBlocked'), 'warning');
        else if (kind === 'send-failed') showToast(t('clipboard.title'), errorMessage(error), 'warning');
        else if (kind === 'dropped') showToast(t('clipboard.sent'), t('clipboard.dropped'), 'success');
        else if (kind === 'file-unsupported') showToast(t('clipboard.title'), t('clipboard.fileUnsupported', { name: file?.name || '' }), 'warning');
        else if (kind === 'too-large') showToast(t('clipboard.title'), t('clipboard.tooLarge', { size: formatBytes(limits.size), max: formatBytes(limits.max) }), 'warning');
      },
      onState: () => { if (generation === state.mediaGatewayGeneration) queueStreamRender(); },
      onProgress: (progress) => { if (generation === state.mediaGatewayGeneration) renderClipboardProgress(progress); },
      onConfirm: (request) => (generation === state.mediaGatewayGeneration ? askTransfer(request) : Promise.resolve(null)),
      getConfirmBytes: clipboardConfirmBytes,
    }) || null;
    if (useWorker) {
      state.videoPipeline = state.mediaGateway?.videoPipeline || null;
      state.videoDecoderState = state.videoPipeline ? state.videoPipeline.state : 'unsupported';
    }
    if (canvas && state.videoPipeline?.setDisplay) observeVideoDisplay(canvas, state.videoPipeline);
    // Hand the worklet's port to the worker once the worklet is loaded; if it can't load, decode audio here
    // (the worker then passes the audio envelopes on).
    if (state.audioPipeline?.worker) {
      const output = state.audioPipeline;
      output.ready.then((port) => {
        if (generation === state.mediaGatewayGeneration) state.mediaGateway?.workerControl?.attachAudio(port);
      }).catch(() => {
        if (generation !== state.mediaGatewayGeneration || state.audioPipeline !== output) return;
        output.stop();
        state.audioPipeline = mainThreadAudio();
        state.audioDecoderState = state.audioPipeline.state;
      });
    }
    const inputApi = window.SunbridgeInput;
    if (inputApi && canvas) {
      state.inputController = inputApi.createInputController({
        canvas,
        send: (message) => state.mediaGateway?.send?.(message),
        isEnabled: () => generation === state.mediaGatewayGeneration && !state.stopping && !qs('#streamOverlay')?.hidden && !qs('#settingsDrawer')?.classList.contains('is-open') && !document.body.classList.contains('stream-app-open') && inputConnected(),
        shouldCapturePointer: () => localStorage.getItem('sunbridge.setting.capture-pointer') !== 'false',
        onStateChange: () => { queueStreamRender(); state.touchBar?.render(); },
        onQuit: () => { void stopStream(); },
        getMode: () => state.controlMode || 'game',
        getTouchMode: touchMode,
        getTouchDpi: touchDpi,
        textInput: qs('#streamKeyboardInput'),
        keySink: qs('#streamKeySink'),
        blockLocalIme: () => localStorage.getItem('sunbridge.setting.block-local-ime') !== 'false',
        beforePaste: (options) => state.clipboardSync?.beforePaste(options) ?? null,
      });
    }
    state.touchBar?.destroy();
    state.touchBar = window.SunbridgeTouchBar?.createTouchBar({
      overlay: qs('#streamOverlay'),
      keyboardInput: qs('#streamKeyboardInput'),
      t,
      hydrateIcons,
      getState: () => ({ controlMode: state.controlMode, touchMode: touchMode(), touchDpi: touchDpi(), videoZoom: videoZoom(), videoFit: videoFit(), fullscreen: Boolean(document.fullscreenElement), sticky: state.inputController?.stats.sticky || [] }),
      showKeyboard: showSoftKeyboard,
      setTouchMode,
      setTouchDpi,
      setVideoZoom,
      setVideoFit,
      toggleControlMode,
      toggleFullscreen,
      endSession: () => stopStream(),
      pressKey: (code) => state.inputController?.pressKey(code),
      toggleModifier: (code) => state.inputController?.toggleModifier(code),
      clearModifiers: () => state.inputController?.clearModifiers(),
      gamepad: (pad) => state.inputController?.virtualGamepad(pad),
      mouseMove: (dx, dy) => state.inputController?.mouseMove(dx, dy),
      mouseButton: (button, down) => state.inputController?.mouseButton(button, down),
      mouseScroll: (amount) => state.inputController?.mouseScroll(amount),
      onFloatingChange: () => syncFloatingButtons(),
    }) || null;
    syncFloatingButtons();
    queueStreamRender();
  };

  const startSessionEvents = () => {
    stopSessionEvents();
    if (bridge.isDemo) return;
    state.sessionEventError = null;
    state.sessionEventClose = bridge.sessionEvents({
      onEvent: (event) => {
        state.sessionEventConnected = true;
        state.sessionEventError = null;
        if (event.type === 'session-stopped') {
          if (event.errorCode) { endStreamLocally(endedReasonKey(event.errorCode)); return; }
          if (!state.stopping && state.streamSession) { endStreamLocally('reconnect.stoppedElsewhere'); return; }
          stopMediaGateway();
          closeAudioContext();
          state.streamSession = null;
          renderStream('stopped');
          return;
        }
        if (event.type === 'session-idle-warning' && event.reason) {
          const seconds = Math.max(1, Math.round((Date.parse(event.endsAt) - Date.now()) / 1000));
          showToast(t('session.idleWarning'), t(event.reason === 'max' ? 'session.idleWarningMax' : 'session.idleWarningInput', { seconds }), 'warning');
        }
        if (event.type === 'session-reconnecting') { state.reconnect = { source: 'host', attempt: event.attempt, max: 7, reason: event.reason }; renderReconnect(); }
        if (event.session) state.streamSession = { ...(state.streamSession || {}), ...event.session };
        if (state.streamSession) queueStreamRender();
      },
      onError: (error) => {
        state.sessionEventConnected = false;
        state.sessionEventError = errorMessage(error);
        if (!qs('#streamOverlay')?.hidden) renderStream(state.streamSession ? 'started' : 'negotiating');
      },
    });
  };

  const pollSession = async (generation) => {
    if (generation !== state.sessionPollGeneration || state.stopping || qs('#streamOverlay')?.hidden || state.sessionPollBusy) return;
    // The SSE stream already pushes every change; polling is only the fallback while it is down.
    if (state.sessionEventConnected && state.streamSession) return;
    state.sessionPollBusy = true;
    try {
      const result = await bridge.session();
      if (generation !== state.sessionPollGeneration || state.stopping || qs('#streamOverlay')?.hidden) return;
      if (result?.session) {
        state.streamSession = { ...(state.streamSession || {}), ...result.session };
        state.sessionPollError = null;
        queueStreamRender();
      }
    } catch (error) {
      if (generation === state.sessionPollGeneration && !state.stopping) state.sessionPollError = errorMessage(error);
    } finally {
      if (generation === state.sessionPollGeneration) state.sessionPollBusy = false;
    }
  };

  const startSessionPolling = () => {
    stopSessionPolling();
    const generation = state.sessionPollGeneration;
    void pollSession(generation);
    state.sessionPollTimer = window.setInterval(() => { void pollSession(generation); }, 850);
  };

  // Adaptive resolution: the stream area in device pixels (sharp 1:1 text for remote desktop), at most 4K worth
  // of pixels, width a multiple of 8 and height even (encoder friendly).
  const MAX_ADAPTIVE_PIXELS = 3840 * 2160;
  const adaptiveSize = () => {
    const stage = qs('.stream-stage');
    const rect = stage && !qs('#streamOverlay')?.hidden ? stage.getBoundingClientRect() : { width: window.innerWidth, height: Math.max(240, window.innerHeight - 105) };
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    let width = rect.width * dpr;
    let height = rect.height * dpr;
    let scale = Math.min(1, Math.sqrt(MAX_ADAPTIVE_PIXELS / Math.max(1, width * height)));
    // Within what the hardware decoder takes for this stream's codec (see fitToHardwareDecoder).
    const limit = state.decoderLimit;
    if (limit) {
      const [longSide, shortSide] = width >= height ? [width, height] : [height, width];
      scale = Math.min(scale, limit.width / longSide, limit.height / shortSide);
    }
    width = Math.max(640, Math.round((width * scale) / 8) * 8);
    height = Math.max(360, Math.round((height * scale) / 2) * 2);
    return { width, height };
  };
  // Video codecs this browser decodes, most bandwidth-efficient first. "auto" takes AV1 or HEVC only with a
  // hardware decoder (30-50 % less bitrate than H.264 for the same picture); without one, H.264, which the host
  // can always encode and nearly every device decodes in hardware. Software AV1 / HEVC only when chosen explicitly.
  // Probed at the stream's size and frame rate: a GPU that decodes 1080p AV1 may not do 4K.
  // Luma samples per picture and per second for levels 4.0 .. 6.2 (identical in HEVC and AV1).
  const CODEC_LEVELS = [
    { pixels: 2228224, rate: 66846720, hevc: 120, av1: 8, avc: 0x28 },
    { pixels: 2228224, rate: 133693440, hevc: 123, av1: 9, avc: 0x2a },
    { pixels: 8912896, rate: 267386880, hevc: 150, av1: 12, avc: 0x32 },
    { pixels: 8912896, rate: 534773760, hevc: 153, av1: 13, avc: 0x33 },
    { pixels: 8912896, rate: 1069547520, hevc: 156, av1: 14, avc: 0x34 },
    { pixels: 35651584, rate: 2139095040, hevc: 183, av1: 17, avc: 0x3d },
    { pixels: 35651584, rate: 4278190080, hevc: 186, av1: 18, avc: 0x3e },
  ];
  const codecProbeString = (codec, width, height, fps, tenBit = false) => {
    const pixels = width * height;
    const level = CODEC_LEVELS.find((entry) => pixels <= entry.pixels && pixels * fps <= entry.rate) || CODEC_LEVELS[CODEC_LEVELS.length - 1];
    if (codec === 'av1') return 'av01.0.' + String(level.av1).padStart(2, '0') + 'M.' + (tenBit ? '10' : '08');
    if (codec === 'hevc') return tenBit ? 'hev1.2.4.L' + level.hevc + '.90' : 'hev1.1.6.L' + level.hevc + '.90';
    return 'avc1.6400' + level.avc.toString(16).padStart(2, '0');
  };
  const probeDecoder = async (codec, size, hardwareAcceleration, tenBit = false) => {
    try {
      const config = { codec: codecProbeString(codec, size.width, size.height, size.fps, tenBit), codedWidth: size.width, codedHeight: size.height, hardwareAcceleration, optimizeForLatency: true };
      return (await window.VideoDecoder?.isConfigSupported?.(config))?.supported === true;
    } catch {
      return false;
    }
  };
  const decodableCodecs = async (size = {}) => {
    const probeSize = { width: Number(size.width) || 1920, height: Number(size.height) || 1080, fps: Number(size.fps) || 60 };
    const key = probeSize.width + 'x' + probeSize.height + '@' + probeSize.fps;
    state.codecSupport ||= {};
    if (state.codecSupport[key]) return state.codecSupport[key];
    const codecs = ['av1', 'hevc', 'h264'];
    const [hardware, any] = await Promise.all(['prefer-hardware', 'no-preference'].map((mode) => Promise.all(codecs.map((codec) => probeDecoder(codec, probeSize, mode)))));
    const support = { key };
    codecs.forEach((codec, index) => { support[codec + 'Hw'] = hardware[index]; support[codec] = any[index]; });
    state.codecSupport[key] = support;
    return support;
  };
  const preferredCodecs = async (size) => {
    const support = await decodableCodecs(size);
    state.codecProbeKey = support.key;
    const choice = state.settings.codec || 'auto';
    if (choice === 'h264') return ['h264'];
    if (choice === 'av1') return support.av1 ? ['av1', 'h264'] : ['h264'];
    if (choice === 'hevc') return support.hevc ? ['hevc', 'h264'] : ['h264'];
    return [support.av1Hw && 'av1', support.hevcHw && 'hevc', 'h264'].filter(Boolean);
  };
  // Like moonlight-web's DecoderLimit: the largest picture the hardware decoder takes for a codec, asked with
  // prefer-hardware (without it browsers also say yes to sizes they then decode in software, or not at all).
  const HARDWARE_PROBE_SIZES = [[3840, 2160], [2560, 1440], [1920, 1080], [1280, 720]];
  const hardwareLimit = async (codec, fps) => {
    for (const [width, height] of HARDWARE_PROBE_SIZES) {
      if (await probeDecoder(codec, { width, height, fps }, 'prefer-hardware')) return { width, height };
    }
    return null;
  };
  // Auto resolution and codec: when no efficient codec the host encodes (AV1, HEVC) is hardware-decodable at
  // the window's size but one is at a smaller size, stream at that size rather than fall back to H.264 or
  // software decoding: the efficient codec saves more bandwidth than the extra pixels are worth, and a
  // hardware decoder keeps decode time flat. Adaptive resizes later stay within the same limit.
  const fitToHardwareDecoder = async (input, host) => {
    state.decoderLimit = null;
    if (!input.adaptive) return input;
    const plan = { ...input, ...adaptiveSize() };
    if ((state.settings.codec || 'auto') !== 'auto') return plan;
    const efficient = ['av1', 'hevc'].filter((codec) => !Array.isArray(host?.codecs) || host.codecs.includes(codec));
    const support = await decodableCodecs(plan);
    if (!efficient.length || efficient.some((codec) => support[codec + 'Hw'])) return plan;
    for (const codec of efficient) {
      const limit = await hardwareLimit(codec, plan.fps);
      if (!limit) continue;
      state.decoderLimit = limit;
      return { ...plan, ...adaptiveSize() };
    }
    return plan;
  };
  // Auto codec, and the browser can't keep up with AV1 / HEVC (no hardware decoder after all, or software
  // decoding falls behind): ask the host for the next codec down. Never the bridge: it doesn't re-encode.
  const fallBackFromCodec = (codec, reason) => {
    if ((state.settings.codec || 'auto') !== 'auto' || codec === 'h264' || state.mediaGatewayState !== 'connected') return;
    const support = state.codecSupport?.[state.codecProbeKey];
    if (support) support[codec + 'Hw'] = false;
    const order = ['av1', 'hevc', 'h264'];
    const remaining = order.slice(order.indexOf(codec) + 1).filter((next) => next === 'h264' || support?.[next + 'Hw']);
    state.codecFallback = { from: codec, reason };
    state.mediaGateway?.send?.({ type: 'switch-codec', codecs: remaining });
  };

  const isDesktopApp = (app) => /desktop|桌面|remote|mstsc|rdp/i.test(String(app?.name || app || ''));
  // Effective settings for one stream: host overrides > global settings; "auto" control mode = desktop for the Desktop app.
  const streamPlan = (host, app) => {
    const hs = host?.stream || {};
    const keepHostResolution = hs.keepHostResolution === true || (!hs.width && hs.adaptive !== true && state.settings.resolution === 'host');
    const adaptive = !keepHostResolution && (hs.adaptive === true || (!hs.width && hs.adaptive !== false && state.settings.resolution === 'auto'));
    const size = hs.width ? { width: hs.width, height: hs.height } : adaptive ? adaptiveSize() : { width: state.settings.width, height: state.settings.height };
    const globalMode = state.settings.controlMode !== 'auto' ? state.settings.controlMode : (isDesktopApp(app) ? 'desktop' : 'game');
    return { adaptive, keepHostResolution, ...size, fps: hs.fps || state.settings.fps, controlMode: hs.controlMode || globalMode, bitrateMode: hs.bitrateMode || state.settings.bitrateMode };
  };

  const applyControlModeUi = () => {
    const overlay = qs('#streamOverlay'); if (!overlay) return;
    const desktop = state.controlMode === 'desktop';
    overlay.dataset.controlMode = desktop ? 'desktop' : 'game';
    const button = qs('#streamModeButton');
    if (button) {
      button.innerHTML = '<span data-icon="' + (desktop ? 'mouse' : 'gamepad') + '" aria-hidden="true"></span><span id="streamModeLabel">' + esc(t(desktop ? 'control.desktopShort' : 'control.gameShort')) + '</span>';
      button.title = t('control.toggleHint');
      hydrateIcons(button);
    }
    const fullscreen = qs('#streamFullscreenButton');
    if (fullscreen) {
      fullscreen.innerHTML = '<span data-icon="' + (document.fullscreenElement ? 'compress' : 'expand') + '" aria-hidden="true"></span>';
      fullscreen.title = t(document.fullscreenElement ? 'control.exitFullscreen' : 'control.fullscreen');
      hydrateIcons(fullscreen);
    }
    const keyboard = qs('#streamKeyboardButton'); if (keyboard) keyboard.title = t('control.keyboard');
    renderResolutionButton();
    state.touchBar?.render();
  };
  // Touch in desktop mode: 'direct' (the cursor goes where the finger is) or 'trackpad'. Phones default to
  // the trackpad - a fingertip covers too much of a small picture to point with - tablets to direct touch.
  const touchMode = () => {
    let saved = null;
    try { saved = localStorage.getItem('sunbridge.setting.touch-mode'); } catch { /* storage blocked */ }
    if (saved === 'direct' || saved === 'trackpad') return saved;
    return Math.min(window.screen.width, window.screen.height) < 600 ? 'trackpad' : 'direct';
  };
  const setTouchMode = (mode) => {
    try { localStorage.setItem('sunbridge.setting.touch-mode', mode); } catch { /* storage blocked */ }
    showToast(t(mode === 'trackpad' ? 'touch.trackpad' : 'touch.direct'), t(mode === 'trackpad' ? 'touch.trackpadHint' : 'touch.directHint'));
  };
  const videoFit = () => {
    let saved = null;
    try { saved = localStorage.getItem('sunbridge.setting.video-fit'); } catch { /* storage blocked */ }
    return saved === 'fill' || saved === 'cover' ? saved : 'contain';
  };
  const setVideoFit = (fit) => {
    const next = fit === 'fill' || fit === 'cover' ? fit : 'contain';
    try { localStorage.setItem('sunbridge.setting.video-fit', next); } catch { /* storage blocked */ }
    const stream = qs('#streamOverlay');
    if (stream) stream.dataset.videoFit = next;
    applyVideoOptions();
  };
  const cycleVideoFit = () => {
    const modes = ['contain', 'cover', 'fill'];
    setVideoFit(modes[(modes.indexOf(videoFit()) + 1) % modes.length]);
    showToast(t('fit.changed', { mode: t('fit.' + videoFit()) }), t('fit.hint'));
  };
  const touchDpi = () => {
    let saved = null;
    try { saved = Number(localStorage.getItem('sunbridge.setting.touch-dpi') ?? NaN); } catch { /* storage blocked */ }
    return Number.isFinite(saved) ? Math.max(25, Math.min(300, saved)) : 100;
  };
  const setTouchDpi = (value) => {
    const dpi = Math.max(25, Math.min(300, Number(value) || 100));
    try { localStorage.setItem('sunbridge.setting.touch-dpi', String(dpi)); } catch { /* storage blocked */ }
  };
  // Quick settings: which floating controls (keyboard / gamepad / mouse) are open.
  const syncFloatingButtons = () => {
    qsa('[data-action="toggle-floating"]').forEach((button) => button.setAttribute('aria-pressed', String(Boolean(state.touchBar?.isPanelOpen?.(button.dataset.panel)))));
  };
  // Host display scale (Windows DPI). The slider shows the host's value for the display this stream captures
  // (target "current": with several displays, the host's primary one is often not the streamed one).
  // A value picked here is kept in this browser only, per host and per display kind (the virtual display's id
  // changes each time it is created), and applied when this browser starts or joins a stream: a phone's 150 %
  // doesn't follow the desktop, and a browser that never picked one leaves the host as it is.
  // (sunbridge.setting.stream-scale was the old picture zoom, 50-150 %; it must not be read as a DPI.)
  const DISPLAY_SCALE_STORE = 'sunbridge.display-scale.v1';
  const DISPLAY_SCALE_VALUES = [100, 125, 150, 175, 200, 225, 250, 300, 350];
  const isVirtualDisplay = (display) => [display?.displayName, display?.friendlyName, display?.deviceId]
    .some((value) => /zako|virtual/i.test(String(value || '')));
  const displayScaleKey = (host, display) => (host?.id ? `${host.id}.${isVirtualDisplay(display) ? 'virtual' : 'physical'}` : null);
  const savedDisplayScales = () => {
    try { return JSON.parse(localStorage.getItem(DISPLAY_SCALE_STORE) || '{}') || {}; } catch { return {}; }
  };
  const savedDisplayScale = (host, display) => {
    const value = Number(savedDisplayScales()[displayScaleKey(host, display)]);
    return Number.isInteger(value) && value >= 100 && value <= 350 ? value : null;
  };
  const saveDisplayScale = (host, display, value) => {
    const key = displayScaleKey(host, display);
    if (!key) return;
    const all = savedDisplayScales();
    all[key] = value;
    try { localStorage.setItem(DISPLAY_SCALE_STORE, JSON.stringify(all)); } catch { /* storage blocked */ }
  };
  const videoZoom = () => state.displayScale.current ?? 100;
  const nearestDisplayScale = (value) => {
    const values = state.displayScale.supported?.length ? state.displayScale.supported : DISPLAY_SCALE_VALUES;
    return values.reduce((best, item) => Math.abs(item - value) < Math.abs(best - value) ? item : best, values[0]);
  };
  const updateDisplayScaleControl = () => {
    const control = qs('[data-drawer-scale]');
    if (control) {
      const values = state.displayScale.supported?.length ? state.displayScale.supported : DISPLAY_SCALE_VALUES;
      control.min = String(values[0]);
      control.max = String(values[values.length - 1]);
      control.step = '1';
      control.value = String(nearestDisplayScale(videoZoom()));
    }
    const value = qs('[data-drawer-scale-value]');
    if (value) value.textContent = `${nearestDisplayScale(videoZoom())}%`;
  };
  // remember: false when applying this browser's saved value (it is already the saved one).
  const queueDisplayScale = (value, { remember = true } = {}) => {
    const scale = nearestDisplayScale(Number(value) || 100);
    state.displayScale.current = scale;
    updateDisplayScaleControl();
    if (!state.streamHost || bridge.isDemo) return;
    const host = state.streamHost;
    const display = { ...state.displayScale };
    if (remember) saveDisplayScale(host, display, scale);
    window.clearTimeout(state.displayScaleTimer);
    state.displayScaleTimer = window.setTimeout(() => {
      const generation = (state.displayScaleGeneration || 0) + 1;
      state.displayScaleGeneration = generation;
      state.displayScaleRequest = bridge.setDisplayScale(host, scale, display)
        .then((result) => {
          if (generation !== state.displayScaleGeneration) return;
          const applied = Number(result.result?.current_scale_percent);
          if (Number.isInteger(applied)) state.displayScale.current = applied;
          updateDisplayScaleControl();
        })
        .catch((error) => {
          if (generation === state.displayScaleGeneration) showToast(t('drawer.streamScale'), errorMessage(error), 'warning');
        });
    }, 350);
  };
  // The scale options of the streamed display. A host that knows target=current answers 409 until the stream's
  // capture is up: ask again for a few seconds. One that doesn't know it (Foundation Sunshine before #1188)
  // answers without "target": then ask for its default display (no selector), which is what a Sunbridge stream
  // always captures. Not a display remembered from an earlier answer (it may belong to another stream or a
  // changed primary), and not the host's /displays list, which leaves out the display being captured.
  const currentDisplayScaleOptions = async (host, generation) => {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      if (attempt) await new Promise((resolve) => window.setTimeout(resolve, 1000));
      if (generation !== state.displayScaleSync || state.streamHost !== host) return null;
      try {
        const options = (await bridge.displayScaleOptions(host, { target: 'current' })).options || {};
        if (options.target === 'current') return { options, current: true };
        return { options: (await bridge.displayScaleOptions(host, {})).options || {}, current: false };
      } catch (error) {
        if (error?.status !== 409) throw error;
      }
    }
    return null;
  };
  const syncDisplayScale = async () => {
    if (!state.streamHost) return;
    const host = state.streamHost;
    const generation = (state.displayScaleSync || 0) + 1;
    state.displayScaleSync = generation;
    try {
      const found = await currentDisplayScaleOptions(host, generation);
      if (!found || generation !== state.displayScaleSync) { updateDisplayScaleControl(); return; }
      const { options } = found;
      const supported = (Array.isArray(options.supported_scale_percents) ? options.supported_scale_percents : [])
        .map(Number).filter((value) => Number.isInteger(value) && value >= 100 && value <= 350).sort((a, b) => a - b);
      state.displayScale = {
        supported: supported.length ? [...new Set(supported)] : DISPLAY_SCALE_VALUES,
        current: Number.isInteger(Number(options.current_scale_percent)) ? Number(options.current_scale_percent) : null,
        hostId: host.id,
        target: found.current ? 'current' : null,
        displayName: options.display_name || null,
        friendlyName: options.friendly_name || null,
        deviceId: options.device_id || null,
      };
      updateDisplayScaleControl();
      const saved = savedDisplayScale(host, state.displayScale);
      if (saved != null && options.scale_set_supported !== false && nearestDisplayScale(saved) !== state.displayScale.current) {
        queueDisplayScale(saved, { remember: false });
      }
    } catch {
      updateDisplayScaleControl();
    }
  };
  const setVideoZoom = (value) => {
    queueDisplayScale(value);
  };
  // Adaptive streams: follow the window, or keep the current resolution (a window being dragged around
  // would otherwise make the host switch modes again and again).
  const resolutionMode = () => ['auto', 'fixed', 'host'].includes(state.settings.resolutionMode)
    ? state.settings.resolutionMode
    : state.settings.followWindow === false ? 'fixed' : 'auto';
  const followsWindow = () => resolutionMode() === 'auto';
  const renderResolutionButton = () => {
    const button = qs('#streamResolutionButton'); if (!button) return;
    button.hidden = !state.streamPlan?.adaptive;
    const session = state.streamSession;
    const size = session?.width ? session.width + '×' + session.height : '—';
    const mode = resolutionMode();
    const labels = { auto: 'control.resolutionAuto', fixed: 'control.resolutionFixed', host: 'control.resolutionHost' };
    const hints = { auto: 'control.resolutionAutoHint', fixed: 'control.resolutionFixedHint', host: 'control.resolutionHostHint' };
    const icons = { auto: 'expand', fixed: 'lock', host: 'server' };
    button.innerHTML = '<span data-icon="' + icons[mode] + '" aria-hidden="true"></span><span>' + esc(t(labels[mode], { size })) + '</span>';
    button.title = t(hints[mode], { size });
    button.setAttribute('aria-pressed', String(mode === 'auto'));
    button.dataset.resolutionMode = mode;
    hydrateIcons(button);
  };
  const toggleFollowWindow = () => {
    const modes = ['auto', 'fixed', 'host'];
    const mode = modes[(modes.indexOf(resolutionMode()) + 1) % modes.length];
    state.settings.resolutionMode = mode;
    state.settings.followWindow = mode === 'auto';
    saveSettings();
    renderResolutionButton();
    showToast(t({ auto: 'control.resolutionAutoOn', fixed: 'control.resolutionAutoOff', host: 'control.resolutionHostOn' }[mode]), t({ auto: 'control.resolutionAutoHint', fixed: 'control.resolutionFixedHint', host: 'control.resolutionHostHint' }[mode]));
    if (followsWindow()) void checkAdaptiveResize();
  };
  const toggleControlMode = () => {
    state.controlMode = state.controlMode === 'desktop' ? 'game' : 'desktop';
    applyControlModeUi();
    state.inputController?.modeChanged?.();
    showToast(t(state.controlMode === 'desktop' ? 'control.desktop' : 'control.game'), t(state.controlMode === 'desktop' ? 'control.desktopHint' : 'control.gameHint'));
  };
  // Keyboard lock (Win, Alt+Tab, Esc, Ctrl+W go to the page). Requests run one after another: Chromium fails
  // a pending lock() when the next one arrives. Resolves to null when granted, else the error (or 'unsupported').
  let keyboardLockQueue = Promise.resolve();
  const lockKeyboard = () => {
    if (!navigator.keyboard?.lock) return Promise.resolve('unsupported');
    const request = keyboardLockQueue.then(() => navigator.keyboard.lock().then(() => null, (error) => error));
    keyboardLockQueue = request;
    return request;
  };
  // 'granted' | 'denied' | 'prompt', or null where the browser has no keyboard-lock permission (Chrome, which
  // decided against it; Edge has it).
  const keyboardLockPermission = async () => {
    try { return (await navigator.permissions.query({ name: 'keyboard-lock' })).state; } catch { return null; }
  };
  // Fullscreen, then the keyboard lock: Chromium drops a lock granted while the tab isn't fullscreen yet.
  // Where the lock needs permission (Edge), its prompt can't show during the switch to fullscreen and counts
  // as refused ("lock() request could not be registered"), so it is asked for in the window first; answering
  // it can take longer than the click's activation lasts, and then the fullscreen needs a second click.
  // Shared by the stream and the interaction test, so the test shows what streams get.
  const enterFullscreen = async (element) => {
    const permissionBefore = await keyboardLockPermission();
    if (permissionBefore === 'prompt') await lockKeyboard();
    const permission = permissionBefore === 'prompt' ? await keyboardLockPermission() : permissionBefore;
    try {
      await element.requestFullscreen({ navigationUI: 'hide' });
    } catch (error) {
      error.permission = permission;
      error.permissionBefore = permissionBefore;
      throw error;
    }
    return { lockError: await lockKeyboard(), permission, permissionBefore };
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) { await document.exitFullscreen(); return; }
      const overlay = qs('#streamOverlay'); if (!overlay?.requestFullscreen) return;
      const { lockError, permission } = await enterFullscreen(overlay);
      if (lockError && !state.keyboardLockHinted) {
        state.keyboardLockHinted = true;
        const detail = lockError === 'unsupported' ? t(window.isSecureContext ? 'control.noKeyboardLockBrowser' : 'control.noKeyboardLockInsecure')
          : permission === 'denied' ? t('control.keyboardLockDenied')
          // Permission fine and still refused right away: this browser itself won't lock (its settings, extensions or mode).
          : t('control.keyboardLockRefused', { error: ((lockError.name || '') + ' ' + (lockError.message || '')).trim() });
        showToast(t('control.noKeyboardLock'), detail.trim(), 'warning');
      }
    } catch (error) {
      // The permission prompt was answered after the click's activation ran out: fullscreen needs another click.
      if (error?.permissionBefore === 'prompt') showToast(t(error.permission === 'granted' ? 'control.keyboardLockAllowed' : 'control.noKeyboardLock'), t(error.permission === 'granted' ? 'control.fullscreenAgain' : 'control.keyboardLockDenied'), error.permission === 'granted' ? 'success' : 'warning');
      /* otherwise not allowed (iOS Safari) */
    }
  };
  const showSoftKeyboard = () => {
    const input = qs('#streamKeyboardInput'); if (!input) return;
    const scroll = document.scrollingElement;
    const scrollTop = scroll?.scrollTop || 0;
    input.value = '';
    input.focus({ preventScroll: true });
    if (scroll && scroll.scrollTop !== scrollTop) scroll.scrollTop = scrollTop;
    requestAnimationFrame(() => { if (scroll) scroll.scrollTop = scrollTop; });
  };

  // ---------------------------------------------------------------------------
  // Reconnect. Host side (bridge <-> Sunshine) is handled by the bridge and reported here; browser side
  // (WebSocket to the bridge) retries with backoff and relaunches if the bridge lost the session (restart).
  // ---------------------------------------------------------------------------
  const GATEWAY_RETRY_DELAYS_MS = [150, 500, 1000, 2000, 4000, 8000, 15000];
  const GATEWAY_SILENT_RETRIES = 2;
  const GATEWAY_MAX_RETRIES = 20;
  const renderReconnect = () => {
    const box = qs('#streamReconnect'); if (!box) return;
    const info = state.reconnect;
    box.hidden = !info;
    if (!info) return;
    if (info.source === 'stall') {
      setText('#streamReconnectTitle', t('reconnect.stall'));
      setText('#streamReconnectDetail', t('reconnect.stallDetail', { seconds: Math.round((performance.now() - info.since) / 1000) }));
      return;
    }
    setText('#streamReconnectTitle', t(info.source === 'host' ? 'reconnect.host' : 'reconnect.bridge'));
    const reason = info.reason ? t('reconnect.reason.' + String(info.reason).replace(/^control-.*/, 'control')) : '';
    setText('#streamReconnectDetail', t('reconnect.attempt', { attempt: info.attempt, max: info.max || '∞' }) + (reason && !reason.startsWith('reconnect.') ? ' · ' + reason : ''));
  };
  const scheduleGatewayRetry = () => {
    if (state.stopping || !state.streamSession || state.gatewayRetryTimer || bridge.isDemo) return;
    const attempt = (state.gatewayRetry || 0) + 1;
    if (attempt > GATEWAY_MAX_RETRIES) { endStreamLocally('reconnect.failed'); return; }
    state.gatewayRetry = attempt;
    if (state.reconnect?.source !== 'host' && attempt > GATEWAY_SILENT_RETRIES) { state.reconnect = { source: 'bridge', attempt, max: GATEWAY_MAX_RETRIES }; renderReconnect(); }
    const delay = GATEWAY_RETRY_DELAYS_MS[Math.min(attempt - 1, GATEWAY_RETRY_DELAYS_MS.length - 1)];
    state.gatewayRetryTimer = window.setTimeout(() => { void retryGateway(); }, navigator.onLine === false ? Math.max(delay, 3000) : delay);
  };
  const retryGateway = async () => {
    window.clearTimeout(state.gatewayRetryTimer);
    state.gatewayRetryTimer = null;
    if (state.stopping || !state.streamSession) return;
    try {
      const { session } = await bridge.session();
      if (state.stopping || !state.streamSession) return;
      if (session && session.id === state.streamSession.id) {
        state.streamSession = { ...state.streamSession, ...session };
        if (bridge.health?.quic?.available && typeof bridge.refreshQuicTicket === 'function') {
          await bridge.refreshQuicTicket();
        }
        startMediaGateway(state.streamSession);
        return;
      }
      if (session) { endStreamLocally('reconnect.replaced'); return; }
      // The bridge has no session any more (it restarted): launch again; it resumes the app still running on the host.
      if (!(await confirmTwoFactor('stream'))) { endStreamLocally('reconnect.verifyCancelled'); return; }
      if (state.stopping || !state.streamSession) return;
      const host = state.streamHost; const app = state.streamApp;
      const base = state.streamPlan || streamPlan(host, app);
      const plan = await fitToHardwareDecoder(base, host);
      const fresh = await bridge.launch({ hostId: host.id, address: host.address, hostName: host.name, appId: app.id, appName: app.name, width: plan.width, height: plan.height, fps: plan.fps, keepHostResolution: Boolean(plan.keepHostResolution), bitrateMode: plan.bitrateMode, videoCodecs: await preferredCodecs(plan), codecProbe: state.codecSupport?.[state.codecProbeKey], codecChoice: state.settings.codec || 'auto', ...(await hdrLaunchFields(plan, { quiet: true })) });
      state.streamSession = fresh;
      startSessionEvents();
      void syncDisplayScale();
      startMediaGateway(fresh);
    } catch {
      scheduleGatewayRetry();
    }
  };
  const ENDED_REASON_KEYS = {
    HOST_TERMINATED: 'reconnect.hostEnded',
    HOST_DISCONNECTED: 'reconnect.hostDisconnected',
    HOST_APP_EXITED: 'reconnect.appExited',
    RECONNECT_FAILED: 'reconnect.failed',
    IDLE_NO_INPUT: 'reconnect.idleInput',
    IDLE_NO_VIEWER: 'reconnect.idleViewer',
    IDLE_MAX_DURATION: 'reconnect.idleMax',
  };
  const endedReasonKey = (errorCode) => ENDED_REASON_KEYS[errorCode] || 'reconnect.failed';
  // The session ended without the user stopping it here (host app exited, reconnect gave up, replaced).
  const endStreamLocally = (reasonKey) => {
    if (state.stopping || !state.streamSession) return;
    window.clearTimeout(state.gatewayRetryTimer);
    state.gatewayRetryTimer = null;
    state.gatewayRetry = 0;
    state.hasPlayedVideo = false;
    state.rtcWorkedThisStream = false;
    state.transportSkip = [];
    state.reconnect = null;
    renderReconnect();
    stopResizeWatcher();
    stopSessionPolling();
    stopSessionEvents();
    stopMediaGateway();
    closeAudioContext();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    state.streamSession = null; state.streamHost = null; state.streamApp = null;
    const overlay = qs('#streamOverlay'); if (overlay) overlay.hidden = true;
    document.body.style.overflow = ''; document.body.classList.remove('is-streaming'); returnToStream();
    renderAll();
    showToast(t('session.ended'), t(reasonKey), 'warning');
  };

  // Adaptive resolution: follow the stream area while streaming (live where the host supports it).
  const startResizeWatcher = () => {
    stopResizeWatcher();
    const stage = qs('.stream-stage');
    if (!stage || typeof ResizeObserver !== 'function') return;
    state.resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(state.resizeTimer);
      state.resizeTimer = window.setTimeout(() => { void checkAdaptiveResize(); }, 700);
    });
    state.resizeObserver.observe(stage);
  };
  const stopResizeWatcher = () => {
    state.resizeObserver?.disconnect();
    state.resizeObserver = null;
    window.clearTimeout(state.resizeTimer);
    window.clearTimeout(state.resizeVerifyTimer);
  };
  // At most one host mode change per RESIZE_COOLDOWN_MS; a change asked for sooner waits for the cooldown.
  const RESIZE_COOLDOWN_MS = 4000;
  const checkAdaptiveResize = async () => {
    const session = state.streamSession;
    if (!followsWindow() || !state.streamPlan?.adaptive || !session?.width || state.reconnect || state.stopping || state.videoDecoderState !== 'playing' || state.resizeBusy) return;
    const wait = (state.lastResizeAt || 0) + RESIZE_COOLDOWN_MS - Date.now();
    if (wait > 0) {
      window.clearTimeout(state.resizeTimer);
      state.resizeTimer = window.setTimeout(() => { void checkAdaptiveResize(); }, wait);
      return;
    }
    // A stage collapsed mid-layout (fullscreen switching) has no meaningful size: wait for the next resize.
    const stage = qs('.stream-stage')?.getBoundingClientRect();
    if (!stage || stage.width < 160 || stage.height < 120) return;
    const { width, height } = adaptiveSize();
    if (Math.abs(width - session.width) < 32 && Math.abs(height - session.height) < 32) return;
    state.resizeBusy = true;
    try {
      const result = await bridge.resize(width, height);
      if (!result || result.method === 'none' || !state.streamSession) return;
      state.lastResizeAt = Date.now();
      state.streamSession = { ...state.streamSession, width: result.width, height: result.height };
      renderResolutionButton();
      if (result.method === 'dynamic') {
        window.clearTimeout(state.resizeVerifyTimer);
        state.resizeVerifyTimer = window.setTimeout(async () => {
          const canvas = qs('#streamVideoCanvas');
          if (!canvas || !state.streamSession || state.reconnect) return;
          const shown = videoSizeOf(canvas);
          if (Math.abs(shown.width - result.width) <= 16 && Math.abs(shown.height - result.height) <= 16) return;
          // The host ignored the live change (stock Sunshine): reconnect at the new size instead.
          try { await bridge.resize(result.width, result.height, 'reconnect'); } catch { /* keep the current size */ }
        }, 5000);
      }
    } catch {
      /* keep the current size */
    } finally {
      state.resizeBusy = false;
    }
  };

  // A stream that is still running on the bridge (page reloaded, another tab, phone switched networks).
  const refreshActiveSession = async () => {
    if (bridge.isDemo || state.streamSession || state.stopping) return;
    try {
      const { session } = await bridge.session();
      state.activeRemoteSession = session && session.transport?.media?.state !== 'not-connected' ? session : null;
    } catch {
      state.activeRemoteSession = null;
    }
    renderResumeBar();
  };
  const renderResumeBar = () => {
    const bar = qs('#sessionResumeBar'); if (!bar) return;
    // Pages opened over the running stream ("Open all settings"): the bar leads back to it.
    const overStream = document.body.classList.contains('stream-app-open') && state.streamSession;
    const session = overStream ? { appName: state.streamApp?.name || state.streamApp, hostName: state.streamHost?.name } : state.activeRemoteSession;
    bar.hidden = !session || (!overStream && Boolean(state.streamSession));
    if (bar.hidden) return;
    setText('#sessionResumeTitle', t('resume.title'));
    setText('#sessionResumeDetail', t('resume.detail', { app: session.appName || t('common.desktop'), host: session.hostName || '' }));
    setText('#sessionResumeLabel', t('resume.return'));
    setText('#sessionEndLabel', t('resume.end'));
  };
  // Two-step verification (security.js): resolves false when the user cancels the code prompt.
  const confirmTwoFactor = (purpose, streamId) => (window.SunbridgeSecurity ? window.SunbridgeSecurity.ensure(purpose, streamId) : Promise.resolve(true));
  const resumeStream = async (session) => {
    // Unlock audio inside the click before the (possibly prompting) check yields.
    void prepareAudioPlayback();
    if (!(await confirmTwoFactor('resume', session.id))) { closeAudioContext(); return; }
    attachStream(session);
  };
  const attachStream = (session) => {
    const host = hostByRef(session.hostId) || { id: session.hostId, name: session.hostName, address: '', apps: [] };
    const app = { id: session.appId, name: session.appName };
    const overlay = qs('#streamOverlay'); if (!overlay) return;
    void prepareAudioPlayback();
    state.selectedHost = host; state.streamHost = host; state.streamApp = app; state.streamSession = session; state.activeRemoteSession = null;
    overlay.hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('is-streaming');
    state.streamPlan = streamPlan(host, app);
    state.controlMode = state.streamPlan.controlMode;
    applyControlModeUi();
    renderResumeBar();
    renderStream('started'); startSessionEvents(); startSessionPolling();
    void syncDisplayScale();
    startMediaGateway(session);
    startResizeWatcher();
  };

  const openStream = async (ref, appName, appId) => {
    const host = hostByRef(ref);
    const app = host?.apps?.find((item) => String(item.id) === String(appId) || item.name === appName) || { id: appId, name: appName || t('common.desktop') };
    if (!host) { showToast(t('session.couldNotStart'), t('diagnostic.noHost'), 'warning'); return; }
    if (!hostIsOnline(host)) { showToast(t('session.couldNotStart'), t('host.offlineHint'), 'warning'); return; }
    const overlay = qs('#streamOverlay'); if (!overlay) return;
    // Start/resume the Web Audio context from the user gesture before the async
    // Sunshine launch request yields control, so browsers are less likely to
    // classify the first decoded Opus frame as unsolicited autoplay.
    void prepareAudioPlayback();
    if (!(await confirmTwoFactor('stream'))) { closeAudioContext(); return; }
    state.selectedHost = host; state.streamHost = host; state.streamApp = app; state.streamSession = null;
    overlay.hidden = false; document.body.style.overflow = 'hidden'; document.body.classList.add('is-streaming'); renderStream('negotiating'); startSessionEvents(); startSessionPolling();
    // Plan after the overlay is visible: adaptive resolution measures the stream area.
    const plan = await fitToHardwareDecoder(streamPlan(host, app), host);
    state.streamPlan = plan;
    state.controlMode = plan.controlMode;
    applyControlModeUi();
    try {
      const videoCodecs = await preferredCodecs(plan);
      const hdrFields = await hdrLaunchFields(plan);
      const session = await bridge.launch({ hostId: host.id, address: host.address, hostName: host.name, appId: app.id, appName: app.name, width: plan.width, height: plan.height, fps: plan.fps, keepHostResolution: Boolean(plan.keepHostResolution), bitrateMode: plan.bitrateMode, videoCodecs, codecProbe: state.codecSupport?.[state.codecProbeKey], codecChoice: state.settings.codec || 'auto', ...hdrFields });
      state.streamSession = session;
      state.hostHdrOffNoted = false;
      reportHdrSession(session, hdrFields);
      state.activeRemoteSession = null;
      renderResolutionButton();
      void syncDisplayScale();
      startMediaGateway(session);
      startResizeWatcher();
      renderStream('started');
      showToast(t('session.controlStarted', { app: app.name }), t('session.mediaPending'), bridge.isDemo ? 'info' : 'success');
    } catch (error) {
      stopSessionPolling();
      stopSessionEvents();
      stopMediaGateway();
      closeAudioContext();
      overlay.hidden = true; document.body.style.overflow = ''; document.body.classList.remove('is-streaming'); returnToStream(); state.streamSession = null; showToast(t('session.couldNotStart'), errorMessage(error), 'warning');
    }
  };

  const stopStream = async () => {
    if (state.stopping) return;
    state.stopping = true;
    window.clearTimeout(state.gatewayRetryTimer);
    state.gatewayRetryTimer = null;
    state.gatewayRetry = 0;
    state.hasPlayedVideo = false;
    state.rtcWorkedThisStream = false;
    state.transportSkip = [];
    state.reconnect = null;
    renderReconnect();
    stopResizeWatcher();
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    stopSessionPolling();
    stopSessionEvents();
    stopMediaGateway();
    closeAudioContext();
    let stopError = null;
    try { await bridge.stop(); } catch (error) { stopError = error; }
    const appName = state.streamApp?.name || state.streamApp || t('common.desktop');
    if (state.streamSession) recordActivity('play', appName, 'activity.sessionEnded', { app: appName });
    state.streamSession = null; state.streamHost = null; state.streamApp = null;
    const overlay = qs('#streamOverlay'); if (overlay) overlay.hidden = true;
    document.body.style.overflow = ''; document.body.classList.remove('is-streaming'); returnToStream(); state.stopping = false; state.activeRemoteSession = null; renderAll(); renderResumeBar(); if (stopError) showToast(t('session.stopFailed'), errorMessage(stopError), 'warning'); else showToast(t('session.ended'), t('session.disconnected', { app: appName }), 'success');
  };

  // The app's pages over a running stream ("Open all settings" in the stream's quick settings). Input to the
  // host pauses meanwhile (see isEnabled), the picture keeps playing underneath.
  const streamVisible = () => Boolean(state.streamSession) && !qs('#streamOverlay')?.hidden;
  const showAppOverStream = () => {
    if (document.pointerLockElement) document.exitPointerLock?.();
    document.body.classList.add('stream-app-open');
    renderResumeBar();
    // The phone's back gesture / the browser's back button returns to the stream (popstate below) instead of leaving.
    try { history.pushState({ sunbridgeOverStream: true }, ''); } catch { /* sandboxed */ }
    // The stream in fullscreen would cover everything else on the page.
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };
  const returnToStream = () => {
    const wasOpen = document.body.classList.contains('stream-app-open');
    document.body.classList.remove('stream-app-open');
    renderResumeBar();
    // Returned with the button or Esc: drop the entry pushed above, so back leaves the page as before.
    if (wasOpen && history.state?.sunbridgeOverStream) history.back();
  };
  window.addEventListener('popstate', () => { if (document.body.classList.contains('stream-app-open')) returnToStream(); });
  const placeSettingsDrawer = () => {
    const drawer = qs('#settingsDrawer');
    const fullscreenStream = document.fullscreenElement?.id === 'streamOverlay' ? document.fullscreenElement : null;
    const parent = fullscreenStream || document.body;
    if (drawer && drawer.parentElement !== parent) parent.append(drawer);
    return drawer;
  };
  const openSettings = () => { const drawer = placeSettingsDrawer(); if (drawer) { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); } };
  const closeSettings = () => { const drawer = qs('#settingsDrawer'); if (drawer) { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); } };
  const toggleSetting = (toggle) => {
    const isOn = !toggle.classList.contains('is-on');
    const setting = toggle.dataset.toggle;
    // The same setting can have a switch on the settings page and one in the quick settings drawer.
    qsa('[data-toggle="' + setting + '"]').forEach((each) => { each.classList.toggle('is-on', isOn); each.setAttribute('aria-pressed', String(isOn)); });
    if (setting === 'reduce-motion' || setting === 'local-cursor') document.documentElement.classList.toggle(setting, isOn);
    try { localStorage.setItem('sunbridge.setting.' + setting, String(isOn)); } catch { /* private mode */ }
    // Take effect in a running stream right away: the stats bar shows / hides, a captured pointer is let go.
    if (setting === 'show-telemetry' && !qs('#streamOverlay')?.hidden) renderHud();
    if (setting === 'capture-pointer' && !isOn && document.pointerLockElement) document.exitPointerLock?.();
    if (setting === 'hdr') {
      const problem = !isOn ? null : !hdrOutputSupported() ? 'hdr.noBrowser' : !hdrDisplay() ? 'hdr.noDisplay' : null;
      if (problem) showToast(t('hdr.toggleOn'), t(problem), 'warning');
      else showToast(t(isOn ? 'hdr.toggleOn' : 'hdr.toggleOff'), t('settings.updated'), 'success');
      return;
    }
    showToast(isOn ? t('settings.enabled') : t('settings.disabled'), t('settings.updated'), 'success');
  };
  const clearActivity = () => { state.activity = []; saveActivity(); renderActivity(); showToast(t('toast.activityCleared'), t('toast.activityReady')); };

  const copyPorts = async () => {
    const host = currentHost();
    const lines = [
      'HTTPS ' + (host?.httpsPort || 47984) + '/TCP',
      'HTTP ' + (host?.httpPort || 47989) + '/TCP',
      'RTSP ' + (host?.rtspPort || 48010) + '/TCP',
      t('common.video') + ' 47998/UDP',
      t('common.input') + ' 47999/UDP',
      t('common.audio') + ' 48000/UDP',
    ];
    try { await navigator.clipboard.writeText(lines.join('\n')); showToast(t('toast.portsCopied'), t('toast.portsCopiedDetail'), 'success'); } catch { showToast(t('toast.portsCopied'), t('toast.clipboardUnavailable')); }
  };

  const handleWake = async (ref) => {
    const host = hostByRef(ref); if (!host) return;
    host.state = 'waking'; renderHosts(); showToast(t('toast.waking'), t('toast.wakingDetail', { name: host.name }));
    try { await bridge.wake(host); syncHostState(); renderAll(); showToast(t('toast.wakeSent'), t('toast.wakeSentDetail'), 'success'); } catch (error) { host.state = 'sleeping'; renderHosts(); showToast(t('toast.wakeFailed'), errorMessage(error), 'warning'); }
  };

  const handleRefreshHost = async (ref) => {
    const host = hostByRef(ref); if (!host) return;
    showToast(t('host.refresh'), host.name);
    try { await refreshHost(host, Boolean(host.paired)); renderAll(); showToast(t('host.refreshDone'), host.name, 'success'); } catch (error) { host.state = 'offline'; renderAll(); showToast(t('host.refreshFailed'), errorMessage(error), 'warning'); }
  };

  // Host management panel (the ⋯ button): connection, per-host stream settings, pairing, unpair / delete.
  const RESOLUTIONS = [[1280, 720], [1920, 1080], [2560, 1440], [3840, 2160]];
  const FRAME_RATES = [30, 60, 90, 120, 144];
  // Same rule as the bridge: ~5 Mbps for 720p30, scaled by pixels × fps, 2–150 Mbps.
  const autoBitrateKbps = (width, height, fps) => Math.min(150000, Math.max(2000, Math.round((5000 * (width * height * fps) / (1280 * 720 * 30)) / 500) * 500));
  const formatMbps = (kbps) => (Math.round(kbps / 100) / 10) + ' Mbps';
  const hostModalHost = () => state.hostModalId && state.hosts.find((host) => host.id === state.hostModalId) || null;

  const effectiveStream = (host, form) => {
    const stream = host?.stream || {};
    const fixed = (value) => /^\d+x\d+$/.test(value || '') ? value.split('x').map(Number) : null;
    const globalSize = state.settings.resolution === 'auto' ? adaptiveSize() : { width: state.settings.width, height: state.settings.height };
    const formSize = form ? (fixed(form.resolution.value) || (form.resolution.value === 'auto' ? Object.values(adaptiveSize()) : [globalSize.width, globalSize.height])) : null;
    const [width, height] = formSize || (stream.width ? [stream.width, stream.height] : stream.adaptive ? Object.values(adaptiveSize()) : [globalSize.width, globalSize.height]);
    const fps = form ? (Number(form.fps.value) || state.settings.fps) : (stream.fps || state.settings.fps);
    return { width, height, fps };
  };

  const renderHostModal = () => {
    const panel = qs('#hostPanel');
    const host = hostModalHost();
    if (!panel || !host) return;
    const status = hostStatus(host);
    const stream = host.stream || {};
    const field = (label, control, extra = '') => '<label class="host-field' + extra + '"><span>' + esc(label) + '</span>' + control + '</label>';
    const input = (name, value, placeholder, attrs = '') => '<div class="input-shell"><input name="' + name + '" value="' + esc(value ?? '') + '" placeholder="' + esc(placeholder || '') + '" autocomplete="off" ' + attrs + ' /></div>';
    const currentResolution = stream.keepHostResolution ? 'host' : stream.width ? stream.width + 'x' + stream.height : stream.adaptive ? 'auto' : '';
    const resolutionOptions = [['', t('hostm.followGlobal', { value: resolutionLabel() })], ['auto', t('settings.adaptiveWindow')], ['host', t('settings.keepHost')], ...RESOLUTIONS.map(([w, h]) => [w + 'x' + h, w + ' × ' + h])];
    if (currentResolution && !resolutionOptions.some(([value]) => value === currentResolution)) resolutionOptions.push([currentResolution, stream.width + ' × ' + stream.height]);
    const fpsOptions = [['', t('hostm.followGlobal', { value: state.settings.fps + ' fps' })], ...FRAME_RATES.map((fps) => [String(fps), fps + ' fps'])];
    const controlOptions = [['', t('hostm.followGlobal', { value: t('control.' + state.settings.controlMode) })], ['desktop', t('control.desktop')], ['game', t('control.game')]];
    const bitrateModeOptions = [['', t('hostm.followGlobal', { value: t('bitrate.' + state.settings.bitrateMode) })], ['auto', t('bitrate.auto')], ['fixed', t('bitrate.fixed')]];
    const physicalScreenOptions = [['', t('hostm.physicalHost')], ['off', t('hostm.physicalOff')], ['artwork', t('hostm.physicalArtwork')]];
    if (stream.fps && !FRAME_RATES.includes(stream.fps)) fpsOptions.push([String(stream.fps), stream.fps + ' fps']);
    const select = (name, options, value) => '<select name="' + name + '">' + options.map(([optionValue, label]) => '<option value="' + esc(optionValue) + '"' + (String(optionValue) === String(value || '') ? ' selected' : '') + '>' + esc(label) + '</option>').join('') + '</select>';
    const primaryAction = hostIsOnline(host)
      ? (host.paired ? '<button class="secondary-button" type="button" data-action="connect" data-host="' + esc(host.id) + '" data-app="Desktop">' + esc(t('host.connect')) + '<span data-icon="arrow-up-right" aria-hidden="true"></span></button>' : '')
      : host.mac ? '<button class="secondary-button" type="button" data-action="wake-host" data-host="' + esc(host.id) + '">' + esc(t('host.wake')) + '<span data-icon="sun" aria-hidden="true"></span></button>' : '';

    panel.innerHTML =
      '<button class="modal-close icon-button" type="button" data-action="close-host" aria-label="' + esc(t('aria.closeHost')) + '"><span data-icon="x" aria-hidden="true"></span></button>' +
      '<div class="modal-eyebrow"><span class="live-dot"></span> ' + esc(t('hostm.eyebrow')) + '</div>' +
      '<h2 id="host-modal-title">' + esc(host.name || host.address) + '</h2>' +
      '<div class="host-panel-meta"><span class="host-chip ' + status.className + '"><span class="status-dot ' + (status.dot === 'online' ? 'is-green' : '') + '"></span> ' + esc(t(status.key)) + '</span>' + (host.paired ? '<span class="host-chip paired"><span data-icon="lock" aria-hidden="true"></span> ' + esc(t('host.paired')) + '</span>' : '') + '<span class="host-panel-sub">' + esc([host.sunshine, host.gpu].filter((item) => item && !/^unknown/i.test(item)).join(' · ')) + '</span></div>' +
      '<div class="host-panel-actions">' + primaryAction + '<button class="secondary-button" type="button" data-action="refresh-host" data-host="' + esc(host.id) + '">' + esc(t('host.refresh')) + '<span data-icon="pulse" aria-hidden="true"></span></button></div>' +
      '<form id="hostForm" class="host-form" novalidate>' +
        '<fieldset class="host-section"><legend>' + esc(t('hostm.connection')) + '</legend>' +
          '<div class="host-grid host-grid-2">' + field(t('hostm.name'), input('name', host.name, '', 'maxlength="64" required')) + field(t('hostm.address'), input('address', host.address, t('hostm.addressPlaceholder'), 'required')) + '</div>' +
          '<div class="host-grid host-grid-3">' + field(t('hostm.httpPort'), input('httpPort', host.httpPort && host.httpPort !== 47989 ? host.httpPort : '', t('hostm.portDefault', { port: 47989 }), 'inputmode="numeric"')) + field(t('hostm.httpsPort'), input('httpsPort', host.httpsPort && host.httpsPort !== 47984 ? host.httpsPort : '', t('hostm.portDefault', { port: 47984 }), 'inputmode="numeric"')) + field(t('hostm.mac'), input('mac', host.mac, t('hostm.macPlaceholder'))) + '</div>' +
          '<p class="host-hint">' + esc(t('hostm.connectionHint')) + '</p>' +
        '</fieldset>' +
        '<fieldset class="host-section"><legend>' + esc(t('hostm.stream')) + '</legend>' +
          '<div class="host-grid host-grid-3">' + field(t('hostm.resolution'), select('resolution', resolutionOptions, currentResolution), ' host-select') + field(t('hostm.fps'), select('fps', fpsOptions, stream.fps), ' host-select') + field(t('hostm.bitrate'), input('bitrate', stream.bitrateKbps ? stream.bitrateKbps / 1000 : '', '', 'inputmode="decimal"')) + '</div>' +
          '<div class="host-grid host-grid-2">' + field(t('settings.controlMode'), select('controlMode', controlOptions, stream.controlMode), ' host-select') + field(t('settings.bitrateMode'), select('bitrateMode', bitrateModeOptions, stream.bitrateMode), ' host-select') + '</div>' +
          (host.physicalScreenModes || stream.physicalScreen ? '<div class="host-grid">' + field(t('hostm.physicalScreen'), select('physicalScreen', physicalScreenOptions, stream.physicalScreen), ' host-select') + '</div><p class="host-hint">' + esc(t('hostm.physicalHint')) + '</p>' : '') +
          '<p class="host-hint">' + esc(t('hostm.streamHint')) + '</p>' +
        '</fieldset>' +
        '<div class="host-form-footer"><button class="primary-button" type="submit"><span>' + esc(t('hostm.save')) + '</span><span data-icon="check" aria-hidden="true"></span></button></div>' +
      '</form>' +
      '<section class="host-section"><h3>' + esc(t('hostm.pairing')) + '</h3>' +
        (host.paired && host.serverFingerprint
          ? '<p class="host-hint">' + esc(t('hostm.pairedWith')) + '</p><div class="host-fingerprint"><code>' + esc(host.serverFingerprint) + '</code><button class="icon-button" type="button" data-action="copy-fingerprint" aria-label="' + esc(t('hostm.copyFingerprint')) + '"><span data-icon="copy" aria-hidden="true"></span></button></div>'
          : '<p class="host-hint">' + esc(t('hostm.notPaired')) + '</p><button class="secondary-button" type="button" data-action="pair-existing">' + esc(t('hostm.pairNow')) + '<span data-icon="link" aria-hidden="true"></span></button>') +
      '</section>' +
      '<section class="host-section host-danger"><h3>' + esc(t('hostm.danger')) + '</h3>' +
        (host.paired ? '<div class="host-danger-row"><div><strong>' + esc(t('hostm.unpair')) + '</strong><p>' + esc(t('hostm.unpairDetail')) + '</p></div><button class="danger-button" type="button" data-action="host-unpair">' + esc(t('hostm.unpair')) + '</button></div>' : '') +
        '<div class="host-danger-row"><div><strong>' + esc(t('hostm.delete')) + '</strong><p>' + esc(t('hostm.deleteDetail')) + '</p></div><button class="danger-button" type="button" data-action="host-delete">' + esc(t('hostm.delete')) + '</button></div>' +
      '</section>';
    hydrateIcons(panel);
    updateBitratePlaceholder();
  };

  const updateBitratePlaceholder = () => {
    const form = qs('#hostForm'); const host = hostModalHost();
    if (!form || !host) return;
    const { width, height, fps } = effectiveStream(host, form);
    form.bitrate.placeholder = t('hostm.bitrateAuto', { value: formatMbps(autoBitrateKbps(width, height, fps)) });
  };

  const openHostModal = (ref) => {
    const host = hostByRef(ref); if (!host) { showToast(t('toast.hostDetails'), t('diagnostic.noHost')); return; }
    closeSettings();
    state.hostModalId = host.id;
    renderHostModal();
    const modal = qs('#hostModal'); if (modal) modal.hidden = false;
    // Reset after showing: scrollTop is ignored while the panel is display:none.
    const panel = qs('#hostPanel'); if (panel) panel.scrollTop = 0;
  };
  const closeHostModal = () => { state.hostModalId = null; const modal = qs('#hostModal'); if (modal) modal.hidden = true; };

  const hostFormChanges = (form, host) => {
    const value = (name) => form[name].value.trim();
    const [width, height] = /^\d+x\d+$/.test(value('resolution')) ? value('resolution').split('x').map(Number) : [null, null];
    const keepHostResolution = value('resolution') === 'host' ? true : null;
    const adaptive = value('resolution') === 'auto' ? true : (width || keepHostResolution) ? false : null;
    const bitrate = value('bitrate').replace(',', '.');
    return {
      name: value('name'),
      address: value('address'),
      httpPort: value('httpPort') || null,
      httpsPort: value('httpsPort') || null,
      mac: value('mac') || null,
      stream: { width, height, adaptive, keepHostResolution, fps: Number(value('fps')) || null, bitrateKbps: bitrate ? Math.round(Number(bitrate) * 1000) || bitrate : null, controlMode: value('controlMode') || null, bitrateMode: value('bitrateMode') || null, physicalScreen: form.physicalScreen ? form.physicalScreen.value || null : host.stream?.physicalScreen || null },
    };
  };

  const handleHostSave = async (event) => {
    event.preventDefault();
    const form = event.target; const host = hostModalHost(); if (!host) return;
    const submit = qs('button[type="submit"]', form);
    submit.disabled = true;
    try {
      const updated = await bridge.updateHost(host.id, hostFormChanges(form, host));
      syncHostState();
      renderAll();
      renderHostModal();
      showToast(t('hostm.saved'), t('hostm.savedDetail', { name: updated?.name || host.name }), 'success');
    } catch (error) {
      submit.disabled = false;
      showToast(t('hostm.saveFailed'), errorMessage(error), 'warning');
    }
  };

  // Destructive buttons need a second click within 4 s.
  const confirmed = (button, labelKey) => {
    if (button.dataset.armed === '1') return true;
    const original = button.textContent;
    button.dataset.armed = '1'; button.classList.add('is-armed'); button.textContent = t(labelKey);
    window.setTimeout(() => { if (button.isConnected) { button.dataset.armed = ''; button.classList.remove('is-armed'); button.textContent = original; } }, 4000);
    return false;
  };

  const handleHostUnpair = async (button) => {
    const host = hostModalHost(); if (!host || !confirmed(button, 'hostm.confirmUnpair')) return;
    button.disabled = true;
    try {
      await bridge.unpairHost(host.id);
      syncHostState(); recordActivity('lock', host.name, 'hostm.unpaired'); renderAll(); renderHostModal();
      showToast(t('hostm.unpaired'), t('hostm.unpairedDetail'), 'success');
    } catch (error) { button.disabled = false; showToast(t('hostm.actionFailed'), errorMessage(error), 'warning'); }
  };

  const handleHostDelete = async (button) => {
    const host = hostModalHost(); if (!host || !confirmed(button, 'hostm.confirmDelete')) return;
    button.disabled = true;
    try {
      await bridge.deleteHost(host.id);
      if (state.selectedHost?.id === host.id) state.selectedHost = null;
      closeHostModal(); syncHostState(); recordActivity('x', host.name, 'hostm.deleted'); renderAll();
      showToast(t('hostm.deleted'), host.name, 'success');
    } catch (error) { button.disabled = false; showToast(t('hostm.actionFailed'), errorMessage(error), 'warning'); }
  };

  const pairExistingHost = () => {
    const host = hostModalHost(); if (!host) return;
    closeHostModal(); openPairModal();
    const port = host.httpPort && host.httpPort !== 47989 ? ':' + host.httpPort : '';
    qs('#hostAddress').value = (host.address.includes(':') ? '[' + host.address + ']' : host.address) + port;
    qs('#hostName').value = host.name || '';
    window.setTimeout(() => qs('#pairPin')?.focus(), 80);
  };

  const copyFingerprint = async () => {
    const host = hostModalHost(); if (!host?.serverFingerprint) return;
    try { await navigator.clipboard.writeText(host.serverFingerprint); showToast(t('hostm.copied'), host.serverFingerprint, 'success'); } catch { showToast(t('hostm.copyFingerprint'), t('toast.clipboardUnavailable')); }
  };

  document.addEventListener('click', (event) => {
    const viewTarget = event.target.closest('[data-view-target]');
    if (viewTarget) {
      event.preventDefault();
      // During a stream the app is hidden under it: bring it up over the stream (which keeps running) first.
      if (streamVisible() && !document.body.classList.contains('stream-app-open')) showAppOverStream();
      setView(viewTarget.dataset.viewTarget);
      closeSettings();
      return;
    }
    const actionTarget = event.target.closest('[data-action]'); if (!actionTarget) return;
    const action = actionTarget.dataset.action;
    if (action === 'open-pair') openPairModal();
    if (action === 'close-pair') closePairModal();
    if (action === 'open-settings') openSettings();
    if (action === 'close-settings') closeSettings();
    if (action === 'run-diagnostic') runDiagnostic();
    if (action === 'open-host-details') openHostModal(actionTarget.dataset.host);
    if (action === 'close-host') closeHostModal();
    if (action === 'toggle-stats') toggleStatsDetail();
    if (action === 'toggle-control-mode') toggleControlMode();
    if (action === 'toggle-fullscreen') void toggleFullscreen();
    if (action === 'toggle-follow-window') toggleFollowWindow();
    if (action === 'cycle-video-fit') cycleVideoFit();
    if (action === 'toggle-floating') state.touchBar?.togglePanel?.(actionTarget.dataset.panel);
    if (action === 'show-keyboard') showSoftKeyboard();
    if (action === 'send-clipboard') void state.clipboardSync?.sendNow();
    if (action === 'cancel-transfer') {
      const box = qs('#streamTransfer');
      if (box?.dataset.mime === 'files') state.fileTransfer?.cancel(box.dataset.direction);
      else state.clipboardSync?.cancel(box?.dataset.direction);
    }
    if (action === 'files-download') state.fileTransfer?.download(0);
    if (action === 'files-zip') state.fileTransfer?.download('zip');
    if (action === 'files-folder') void state.fileTransfer?.saveToFolder();
    if (action === 'dismiss-files') { state.fileTransfer?.dismiss(); renderFilesCard(); }
    const overStream = document.body.classList.contains('stream-app-open') && state.streamSession;
    if (action === 'resume-session' && overStream) returnToStream();
    else if (action === 'resume-session' && state.activeRemoteSession) void resumeStream(state.activeRemoteSession);
    if (action === 'end-active-session' && overStream) stopStream();
    else if (action === 'end-active-session') void (async () => { try { await bridge.stop(); } catch (error) { showToast(t('session.stopFailed'), errorMessage(error), 'warning'); } state.activeRemoteSession = null; renderResumeBar(); })();
    if (action === 'host-unpair') void handleHostUnpair(actionTarget);
    if (action === 'host-delete') void handleHostDelete(actionTarget);
    if (action === 'pair-existing') pairExistingHost();
    if (action === 'copy-fingerprint') void copyFingerprint();
    if (action === 'clear-activity') clearActivity();
    if (action === 'copy-ports') copyPorts();
    if (action === 'wake-host') handleWake(actionTarget.dataset.host);
    if (action === 'refresh-host' || action === 'refresh-apps') handleRefreshHost(actionTarget.dataset.host);
    if (action === 'stop-session') stopStream();
    if (action === 'logout') void (async () => { if (state.streamSession) await stopStream(); await bridge.logout(); })();
    if (action === 'enable-audio') void resumeAudio();
    if (action === 'connect') closeHostModal();
    if (action === 'connect') {
      // The app is open over a running stream: the button of what is streaming goes back to it; anything else would start a second stream.
      if (document.body.classList.contains('stream-app-open') && state.streamSession) {
        const host = hostByRef(actionTarget.dataset.host);
        const { appId, app } = actionTarget.dataset;
        const sameApp = appId && state.streamApp?.id != null ? String(appId) === String(state.streamApp.id) : (app || '') === (state.streamApp?.name || '');
        if (host && host.id === state.streamHost?.id && sameApp) returnToStream();
        else showToast(t('stream.busy', { app: state.streamApp?.name || t('common.desktop') }), t('stream.busyDetail'), 'warning');
      } else openStream(actionTarget.dataset.host, actionTarget.dataset.app, actionTarget.dataset.appId);
    }
  });

  document.addEventListener('submit', (event) => { if (event.target.matches('#pairForm')) handlePairSubmit(event); if (event.target.matches('#hostForm')) void handleHostSave(event); });
  document.addEventListener('mousedown', (event) => { if (event.target.matches('#hostModal')) closeHostModal(); });
  document.addEventListener('click', (event) => { const toggle = event.target.closest('[data-toggle]'); if (toggle) toggleSetting(toggle); });
  document.addEventListener('input', (event) => {
    if (event.target.matches('[data-drawer-scale]')) {
      setVideoZoom(event.target.value);
      const output = qs('[data-drawer-scale-value]'); if (output) output.textContent = `${nearestDisplayScale(videoZoom())}%`;
      return;
    }
    if (event.target.matches('[data-drawer-dpi]')) {
      setTouchDpi(event.target.value);
      const output = qs('[data-drawer-dpi-value]'); if (output) output.textContent = `${touchDpi()}%`;
    }
  });
  document.addEventListener('click', (event) => { const answer = event.target.closest('[data-transfer-answer]'); if (answer) answerTransfer(answer.dataset.transferAnswer); });
  // Show the saved state of each switch (the markup only has the defaults).
  qsa('[data-toggle]').forEach((toggle) => {
    let saved = null;
    try { saved = localStorage.getItem('sunbridge.setting.' + toggle.dataset.toggle); } catch { /* defaults */ }
    if (saved !== 'true' && saved !== 'false') return;
    const isOn = saved === 'true';
    toggle.classList.toggle('is-on', isOn);
    toggle.setAttribute('aria-pressed', String(isOn));
    if (toggle.dataset.toggle === 'reduce-motion') document.documentElement.classList.toggle('reduce-motion', isOn);
    if (toggle.dataset.toggle === 'local-cursor') document.documentElement.classList.toggle('local-cursor', isOn);
  });
  applyVideoOptions();
  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target.matches('#resolutionSelect')) {
      const match = String(target.value).match(/(\d+)x(\d+)/);
      if (target.value === 'auto' || target.value === 'host') state.settings.resolution = target.value;
      else if (match) Object.assign(state.settings, { resolution: target.value, width: Number(match[1]), height: Number(match[2]) });
      saveSettings(); renderAll();
    }
    if (target.matches('#controlModeSelect')) { state.settings.controlMode = target.value; saveSettings(); }
    if (target.matches('#videoFitSelect')) setVideoFit(target.value);
    if (target.matches('#videoSharpenSelect')) { state.settings.videoSharpen = target.value; saveSettings(); applyVideoOptions(); }
    if (target.matches('#bitrateModeSelect')) { state.settings.bitrateMode = target.value; saveSettings(); }
    if (target.matches('#codecSelect')) { state.settings.codec = target.value; saveSettings(); }
    if (target.matches('#clipboardConfirmSelect')) { state.settings.clipboardConfirm = target.value; saveSettings(); }
    if (target.matches('#hostForm select')) updateBitratePlaceholder();
    if (target.matches('#fpsSelect')) { const fps = Number.parseInt(target.value, 10); if (Number.isFinite(fps)) { state.settings.fps = fps; saveSettings(); renderAll(); } }
  });
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.altKey && event.shiftKey && event.code === 'KeyS' && !qs('#streamOverlay')?.hidden) { event.preventDefault(); if (!event.repeat) toggleStatsDetail(); }
    if (event.ctrlKey && event.altKey && event.shiftKey && event.code === 'KeyF' && !qs('#streamOverlay')?.hidden) { event.preventDefault(); if (!event.repeat) cycleVideoFit(); }
  });
  document.addEventListener('keydown', (event) => { if (event.key !== 'Escape') return; if (!qs('#hostModal')?.hidden) closeHostModal(); else if (!qs('#pairModal')?.hidden) closePairModal(); else if (qs('#settingsDrawer')?.classList.contains('is-open')) closeSettings(); else if (document.body.classList.contains('stream-app-open')) returnToStream(); else if (qs('#streamOverlay') && !qs('#streamOverlay').hidden && !(state.inputController && inputConnected())) stopStream(); });
  window.addEventListener('sunbridge:locale', () => { applyVideoOptions(); renderAll(); renderHostModal(); applyControlModeUi(); renderReconnect(); renderResumeBar(); });
  // Fullscreen: capture system keys (Win, Alt+Tab, Esc) for the host where the browser allows it.
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) navigator.keyboard?.unlock?.(); // enterFullscreen() locks it
    placeSettingsDrawer();
    applyControlModeUi();
  });
  // Ctrl+W, Ctrl+R and the like can't be kept from the browser outside fullscreen: ask before leaving a stream.
  window.addEventListener('beforeunload', (event) => {
    if (window.sunbridgeLeaving || !state.streamSession || state.stopping || qs('#streamOverlay')?.hidden) return;
    event.preventDefault();
    event.returnValue = '';
  });
  // Images (or text) dropped on the stream go to the host's clipboard.
  const streamStage = qs('#streamOverlay .stream-stage');
  streamStage?.addEventListener('dragover', (event) => {
    if (!state.clipboardSync || !Array.from(event.dataTransfer?.types || []).some((type) => type === 'Files' || type === 'text/plain')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  });
  streamStage?.addEventListener('drop', (event) => {
    if (!state.clipboardSync) return;
    event.preventDefault();
    void state.clipboardSync.sendDataTransfer(event.dataTransfer);
  });
  // Network back: retry right away instead of waiting for the backoff timer.
  window.addEventListener('online', onNetworkChange);
  navigator.connection?.addEventListener?.('change', onNetworkChange);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !state.streamSession) void refreshActiveSession(); });

  // For the interaction test (testbench.js): the same fullscreen / keyboard lock path and probes streams use.
  window.SunbridgeApp = {
    enterFullscreen, lockKeyboard, keyboardLockPermission, testWebrtc, adaptiveSize, decodableCodecs,
    diagnostic: () => state.diagnostic,
    settings: () => ({ ...state.settings }),
    stream: () => (state.streamSession ? {
      session: state.streamSession, plan: state.streamPlan, controlMode: state.controlMode, followWindow: followsWindow(),
      video: state.videoDecoderState, transport: state.mediaTransportInfo, input: state.inputController?.stats || null,
    } : null),
  };

  // Paint localized, state-accurate shell copy before the first asynchronous Bridge probe.
  // This keeps the initial frame in the selected language and avoids a demo/English flash.
  hydrateIcons();
  renderAll();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeApp, { once: true }); else initializeApp();
})();

// Media worker: owns the media WebSockets, decodes video and draws it on an OffscreenCanvas, decodes audio and
// hands it straight to the AudioWorklet, and passes JSON messages to the page. Off the main thread, page work
// (layout, the stats panel, input, garbage collection) can't hold up video or audio, and each message is
// timestamped when it really arrives: measured on the main thread, a busy page looked like network queueing
// and made the bridge lower the bitrate.
//
// Audio has a socket of its own when the page asks for it (open.audio): on one TCP connection, a video packet
// lost on the way held every audio packet behind it until it was retransmitted, which emptied the audio
// buffer. If that socket can't be kept up, audio moves back onto the video socket.
importScripts('media.js');

(function () {
  'use strict';
  const Media = self.SunbridgeMedia;
  const STATS_INTERVAL_MS = 250;
  const AUDIO_SOCKET_FAILURES_BEFORE_FALLBACK = 2;
  let socket = null;
  let protocol = null;
  let pipeline = null;
  let statsTimer = null;
  let closed = false;
  // The page's subscribe message on the video socket, kept to move audio onto it if needed.
  let mainSubscribe = null;
  let audio = null; // { url, sessionId, group } while audio has its own socket
  let audioSocket = null;
  let audioFailures = 0;
  let audioRetryTimer = null;
  let audioPipeline = null; // decodes here once the page hands over the worklet's port
  let audioBytes = 0; // received on the audio socket since the last report

  const post = (message, transfer = []) => self.postMessage(message, transfer);
  const postStats = () => {
    if (pipeline) post({ type: 'video-stats', stats: pipeline.stats });
    if (audioPipeline) post({ type: 'audio-stats', stats: audioPipeline.stats });
    const recovered = rtcRecoveredBefore + rtcReassembler.stats.recovered;
    if (recovered !== rtcRecoveredSent) {
      rtcRecoveredSent = recovered;
      post({ type: 'rtc-stats', recovered: rtcRecoveredSent });
    }
  };

  function open(message) {
    protocol = message.protocol;
    audio = message.transport === 'quic' ? null : (message.audio || null);
    pipeline = Media.createVideoPipeline(message.canvas, {
      ...message.video,
      onState: (stats) => post({ type: 'video-stats', stats }),
      onFrame: (frame) => { if (frame?.waitingKeyframe) post({ type: 'video-keyframe-needed' }); },
      onError: (error) => post({ type: 'video-error', name: error?.name || null, message: String(error?.message || error) }),
      onHardwareFallback: ({ codecFamily }) => post({ type: 'video-hardware-fallback', codecFamily }),
      // HDR: frames go to the page (transferred, not copied), which shows them in a <video>.
      frameSink: message.video?.hdr ? (frame) => post({ type: 'video-frame', frame }, [frame]) : null,
    });
    statsTimer = setInterval(postStats, STATS_INTERVAL_MS);
    if (message.transport === 'quic') openQuic(message);
    else openWebSocket(message);
    if (audio) openAudioSocket();
  }

  function openWebSocket(message) {
    try {
      socket = new WebSocket(message.url, protocol);
    } catch (error) {
      post({ type: 'socket-error', message: String(error?.message || error) });
      post({ type: 'socket-close', code: 1006, reason: '', wasClean: false });
      return;
    }
    socket.binaryType = 'arraybuffer';
    socket.onopen = () => post({ type: 'socket-open', protocol: socket.protocol });
    socket.onerror = () => post({ type: 'socket-error' });
    socket.onclose = (event) => post({ type: 'socket-close', code: event.code, reason: event.reason || '', wasClean: event.wasClean });
    socket.onmessage = (event) => {
      const data = event.data;
      if (typeof data === 'string') { post({ type: 'socket-text', data }); return; }
      handleMedia(data, Date.now(), 0, data.byteLength, 'websocket');
    };
  }

  function openQuic(message) {
    let transport;
    let writer = null;
    let closedOnce = false;
    const close = (event = { code: 1006, reason: 'QUIC closed', wasClean: false }) => {
      if (closedOnce) return;
      closedOnce = true;
      post({ type: 'socket-close', code: event.code, reason: event.reason || '', wasClean: event.wasClean });
    };
    try {
      transport = new WebTransport(message.url);
      socket = {
        readyState: 0,
        protocol,
        send(data) {
          if (socket.readyState !== 1 || !writer) throw new Error('QUIC transport is not open');
          const text = typeof data === 'string' ? data : JSON.stringify(data);
          const bytes = new TextEncoder().encode(text);
          const packet = new Uint8Array(bytes.length + 1);
          packet[0] = 1;
          packet.set(bytes, 1);
          void writer.write(packet).catch(() => close());
        },
        close() { try { transport.close(); } catch { /* already closed */ } close({ code: 1000, reason: '', wasClean: true }); },
      };
    } catch (error) {
      post({ type: 'socket-error', message: String(error?.message || error) });
      close();
      return;
    }
    // Type 4: a JSON message in pieces ([id u16][index u8][count u8] + piece). A message with a piece lost is
    // dropped after a while (the next stats replace it; clipboard content can be sent again).
    const jsonParts = new Map();
    const jsonPart = (payload) => {
      if (payload.length < 5) return;
      const id = (payload[0] << 8) | payload[1];
      const index = payload[2];
      const count = payload[3];
      if (!count || index >= count) return;
      const now = Date.now();
      for (const [key, entry] of jsonParts) if (now - entry.at > 5000) jsonParts.delete(key);
      let entry = jsonParts.get(id);
      if (!entry || entry.count !== count) {
        entry = { count, parts: new Array(count), got: 0, at: now };
        jsonParts.set(id, entry);
        while (jsonParts.size > 16) jsonParts.delete(jsonParts.keys().next().value);
      }
      if (entry.parts[index]) return;
      entry.parts[index] = payload.subarray(4);
      entry.got++;
      if (entry.got < count) return;
      jsonParts.delete(id);
      const bytes = new Uint8Array(entry.parts.reduce((sum, part) => sum + part.length, 0));
      let offset = 0;
      for (const part of entry.parts) { bytes.set(part, offset); offset += part.length; }
      post({ type: 'socket-text', data: new TextDecoder().decode(bytes) });
    };
    const readDatagrams = async () => {
      const reader = transport.datagrams.readable.getReader();
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const data = value instanceof Uint8Array ? value : new Uint8Array(value);
          if (!data.length) continue;
          const type = data[0];
          const payload = data.slice(1);
          if (type === 1) {
            post({ type: 'socket-text', data: new TextDecoder().decode(payload) });
          } else if (type === 2) {
            onVideoFragment(payload.buffer.slice(payload.byteOffset, payload.byteOffset + payload.byteLength));
          } else if (type === 4) {
            jsonPart(payload);
          } else if (type === 3) {
            handleMedia(payload.buffer.slice(payload.byteOffset, payload.byteOffset + payload.byteLength), Date.now(), 0, payload.byteLength, 'quic');
          }
        }
      } catch { /* closed transport */ }
      close();
    };
    transport.ready.then(async () => {
      if (closedOnce) return;
      writer = transport.datagrams.writable.getWriter();
      socket.readyState = 1;
      post({ type: 'socket-open', protocol });
      void readDatagrams();
    }).catch((error) => {
      post({ type: 'socket-error', message: String(error?.message || error) });
      close();
    });
    transport.closed.catch(() => {}).finally(() => close());
  }

  // One media message (from the socket, or a frame reassembled from the video DataChannel): video is decoded
  // here; audio too once the worklet's port has arrived, until then its envelopes go to the page. lostBefore:
  // frames lost on the way right before this one (the pipeline then waits for a keyframe and asks for one).
  // ownBytes: what to count for this message (DataChannel fragments are counted as they arrive).
  function handleMedia(data, arrivedAt, lostBefore = 0, ownBytes = data.byteLength, transport = 'websocket') {
    // Video stays here. Audio is decoded here too once the worklet's port has arrived; until then (or when
    // the page decodes it) its envelopes go to the page as one buffer.
    const forward = [];
    let forwardBytes = 0;
    let receivedAt = null;
    try {
      Media.forEachEnvelope(data, (envelope, view) => {
        if (receivedAt == null) receivedAt = envelope.receivedAt;
        if (envelope.stream === 'audio') {
          if (audioPipeline) audioPipeline.ingest(envelope);
          else { forward.push(view); forwardBytes += view.length; }
        } else if ((envelope.stream === 'video-frame' || envelope.stream === 'video') && !(transport === 'websocket' && rtcActive)) {
          if (lostBefore) { envelope.flags += lostBefore; lostBefore = 0; }
          pipeline.ingest(envelope);
        }
      });
    } catch { /* a malformed message is dropped; the frame header reports the loss */ }
    let buffer = null;
    if (forward.length) {
      const bytes = new Uint8Array(forwardBytes);
      let offset = 0;
      for (const view of forward) { bytes.set(view, offset); offset += view.length; }
      buffer = bytes.buffer;
    }
    const bytes = ownBytes + audioBytes + rtcBytes;
    audioBytes = 0;
    rtcBytes = 0;
    post({ type: 'socket-media', bytes, receivedAt, arrivedAt, audio: buffer }, buffer ? [buffer] : []);
  }

  // ----- WebRTC DataChannels (see webrtc.mjs) -----
  // video: unordered fragments, reassembled (and rebuilt from parity, media.js createRtcReassembler) into frames
  // delivered in sequence. A gap waits up to RTC_REORDER_MS for a late (retransmitted) frame, then is skipped
  // and reported as lost: long enough for SCTP's retransmission over a VPS round trip, since skipping costs a
  // keyframe round trip, which is longer. audio: each message holds a packet and the one before it (a copy covering a lost
  // message); the audio pipeline orders them and drops the duplicates.
  const RTC_REORDER_MS = 250;
  const RTC_PARTIAL_MS = 1000;
  const seqBefore = (a, b) => ((a - b) | 0) < 0;
  const rtcReady = new Map(); // sequence -> { data, at }
  let rtcExpected = null;
  let rtcBytes = 0; // fragment bytes not yet reported
  let rtcTimer = null;
  // Once the DataChannel starts delivering video, ignore stale WebSocket video that was already queued
  // before the handoff. Audio can continue on either path.
  let rtcActive = false;
  let rtcReassembler = Media.createRtcReassembler({ isStale: (sequence) => rtcExpected != null && seqBefore(sequence, rtcExpected) });
  let rtcRecoveredSent = 0;
  let rtcRecoveredBefore = 0;

  function attachRtc({ video, audio: audioChannel }) {
    // Every connection numbers its frames from the start again (server.mjs startRtc): forget the last one's
    // sequence, or each new frame would look older than it and be dropped.
    rtcReady.clear();
    rtcExpected = null;
    rtcActive = false;
    rtcRecoveredBefore += rtcReassembler.stats.recovered; // the count shown covers every connection
    rtcReassembler = Media.createRtcReassembler({ isStale: (sequence) => rtcExpected != null && seqBefore(sequence, rtcExpected) });
    for (const channel of [video, audioChannel]) channel.binaryType = 'arraybuffer';
    video.onmessage = (event) => onVideoFragment(event.data);
    audioChannel.onmessage = (event) => {
      const data = event.data;
      if (!(data instanceof ArrayBuffer)) return;
      if (!audioPipeline) {
        post({ type: 'socket-media', bytes: data.byteLength, receivedAt: null, arrivedAt: Date.now(), audio: data }, [data]);
        return;
      }
      rtcBytes += data.byteLength;
      try { Media.forEachEnvelope(data, (envelope) => { if (envelope.stream === 'audio') audioPipeline.ingest(envelope); }); } catch { /* dropped */ }
    };
    clearInterval(rtcTimer);
    rtcTimer = setInterval(() => drainRtc(performance.now()), 20);
  }

  function onVideoFragment(data) {
    rtcActive = true;
    if (data instanceof ArrayBuffer) rtcBytes += data.byteLength;
    const now = performance.now();
    const frame = rtcReassembler.add(data, now);
    if (!frame) return;
    rtcReady.set(frame.sequence, { data: frame.data, at: now });
    drainRtc(now);
  }

  function drainRtc(now) {
    rtcReassembler.expire(now, RTC_PARTIAL_MS);
    if (!rtcReady.size) return;
    if (rtcExpected == null) rtcExpected = [...rtcReady.keys()].reduce((a, b) => (seqBefore(b, a) ? b : a));
    let lost = 0;
    for (;;) {
      const entry = rtcReady.get(rtcExpected);
      if (entry) {
        rtcReady.delete(rtcExpected);
        rtcExpected = (rtcExpected + 1) >>> 0;
        handleMedia(entry.data, Date.now(), lost, 0, 'webrtc');
        lost = 0;
        continue;
      }
      if (!rtcReady.size) break;
      // A later frame is complete but this one isn't: wait a little for a retransmission, then skip it.
      const oldest = Math.min(...[...rtcReady.values()].map((item) => item.at));
      if (now - oldest < RTC_REORDER_MS) break;
      const next = [...rtcReady.keys()].reduce((a, b) => (seqBefore(b, a) ? b : a));
      lost += (next - rtcExpected) >>> 0;
      rtcReassembler.dropBefore(next);
      rtcExpected = next;
    }
  }

  function openAudioSocket() {
    audioRetryTimer = null;
    if (closed || !audio) return;
    let ws;
    try {
      ws = new WebSocket(audio.url, protocol);
    } catch {
      audioSocketFailed(false);
      return;
    }
    let opened = false;
    audioSocket = ws;
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      opened = true;
      audioFailures = 0;
      ws.send(JSON.stringify({ type: 'subscribe', sessionId: audio?.sessionId || null, frames: true, video: false, audio: true, group: audio?.group || null }));
    };
    ws.onmessage = (event) => {
      if (typeof event.data === 'string') return; // the video socket carries the JSON the page needs
      // Not decoding here (the page's worklet isn't ready, or failed): the page decodes it.
      if (!audioPipeline) {
        post({ type: 'socket-media', bytes: event.data.byteLength, receivedAt: null, arrivedAt: Date.now(), audio: event.data }, [event.data]);
        return;
      }
      audioBytes += event.data.byteLength;
      try {
        Media.forEachEnvelope(event.data, (envelope) => { if (envelope.stream === 'audio') audioPipeline.ingest(envelope); });
      } catch { /* dropped */ }
    };
    ws.onclose = () => {
      if (audioSocket === ws) audioSocket = null;
      audioSocketFailed(opened);
    };
  }

  // Reconnect a dropped audio socket; one that keeps failing to open hands audio back to the video socket.
  function audioSocketFailed(hadOpened) {
    if (closed || !audio) return;
    if (!hadOpened) audioFailures += 1;
    if (audioFailures >= AUDIO_SOCKET_FAILURES_BEFORE_FALLBACK) {
      audio = null;
      if (mainSubscribe && socket?.readyState === 1) socket.send(JSON.stringify({ ...mainSubscribe, audio: true }));
      post({ type: 'audio-socket-fallback' });
      return;
    }
    audioRetryTimer = setTimeout(openAudioSocket, hadOpened ? 500 : 2000);
  }

  function attachAudio(port) {
    try { audioPipeline?.stop(); } catch { /* already stopped */ }
    audioPipeline = Media.createAudioPipeline({
      outputPort: port,
      onState: (stats) => post({ type: 'audio-stats', stats }),
      onError: (error) => post({ type: 'audio-error', message: String(error?.message || error) }),
    });
  }

  function close(code, reason) {
    closed = true;
    clearInterval(statsTimer);
    clearInterval(rtcTimer);
    clearTimeout(audioRetryTimer);
    statsTimer = null;
    try { pipeline?.stop(); } catch { /* already stopped */ }
    try { audioPipeline?.stop(); } catch { /* already stopped */ }
    postStats();
    pipeline = null;
    audioPipeline = null;
    try { if (audioSocket && audioSocket.readyState < 2) audioSocket.close(code, reason); } catch { /* already closed */ }
    try { if (socket && socket.readyState < 2) socket.close(code, reason); } catch { /* already closed */ }
  }

  self.onmessage = (event) => {
    const message = event.data || {};
    if (message.type === 'open') open(message);
    else if (message.type === 'video-display') pipeline?.setDisplay(message.display);
    else if (message.type === 'audio-port') attachAudio(message.port);
    else if (message.type === 'rtc-channels') attachRtc(message);
    else if (message.type === 'rtc-active') rtcActive = true;
    else if (message.type === 'rtc-inactive') rtcActive = false;
    else if (message.type === 'send') {
      if (typeof message.data === 'string' && message.data.includes('"subscribe"')) {
        try { mainSubscribe = JSON.parse(message.data); } catch { /* not JSON */ }
      }
      if (socket?.readyState === 1) socket.send(message.data);
    } else if (message.type === 'close') close(message.code, message.reason);
  };
})();

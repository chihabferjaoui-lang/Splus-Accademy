(() => {
  "use strict";

  const RTC_CONFIG = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" }
    ]
  };

  const FRAME_VIDEO = 1;
  const FRAME_AUDIO = 2;
  const FRAME_SCREEN = 3;
  const RELAY_TARGET_SAMPLE_RATE = 16000;
  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  let cachedClassroomMarkup = null;
  let activeInstanceCleanup = null;

  function sanitizeRoomCode(raw) {
    return String(raw || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 24);
  }

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    const parts = String(name || "S+").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "S+";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function generateRandomRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    return `SPLUS-${suffix}`;
  }

  function isBlockedByIframePolicy() {
    try {
      const fp = document.featurePolicy || document.permissionsPolicy;
      if (fp && typeof fp.allowsFeature === "function") {
        return fp.allowsFeature("camera") === false || fp.allowsFeature("microphone") === false;
      }
    } catch {}
    return false;
  }

  function formatMediaErrorMessage(errName, errMsg = "") {
    switch (errName) {
      case "InsecureContext":
        return "InsecureContext: Camera and microphone require http://localhost:3000 or HTTPS (not file://). Open the app on http://localhost:3000 (or HTTPS) and click Allow Mic & Camera.";
      case "NotAllowedError":
      case "PermissionDeniedError":
        if (window.self !== window.top && isBlockedByIframePolicy()) {
          return "NotAllowedError: The outer preview iframe is blocking camera & microphone permissions. Reload the preview after saving permissions or click 'Open Dedicated Tab' above to launch directly in a browser tab.";
        }
        return "NotAllowedError: Camera or microphone permission was denied. Click the lock/camera icon in your browser address bar, set Camera and Microphone to Allow (and check your OS Privacy Settings for Camera & Mic), then click Allow Mic & Camera.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "NotFoundError: No camera or microphone hardware was found. Plug in your USB webcam/mic, verify it is enabled in system settings, then click Allow Mic & Camera.";
      case "NotReadableError":
      case "TrackStartError":
        return "NotReadableError: Camera or microphone is busy in another app or tab. Close any other video app or browser tab using the camera/mic, then click Allow Mic & Camera.";
      case "OverconstrainedError":
        return "OverconstrainedError: The selected camera or microphone could not match the requested settings. Choose another device below and click Allow Mic & Camera.";
      case "SecurityError":
        return "SecurityError: The browser blocked device access in this context. Click Allow Mic & Camera, or use Open Dedicated Tab as a backup.";
      case "TimeoutError":
        return "TimeoutError: Still waiting on the browser permission prompt. Click Allow in your browser dialog or click Allow Mic & Camera again.";
      default:
        return `${errName || "MediaError"}: ${errMsg || "Could not access camera or microphone."} Check browser device permissions and click Allow Mic & Camera.`;
    }
  }

  function parseExerciseForPoll(ex) {
    const raw = String(ex.answer || "");
    const parts = raw.split("->");
    const optRaw = (parts[0] || "").trim();
    const ansPart = (parts[1] || "").replace(/Answer\s*:/i, "").trim();

    if (optRaw.includes("|")) {
      const options = optRaw.split("|").map((s) => s.trim()).filter(Boolean);
      const correctIdx = options.findIndex((o) => o.toLowerCase() === ansPart.toLowerCase());
      return { question: ex.prompt, options, correctIdx: correctIdx >= 0 ? correctIdx : null };
    }
    const regex = /([A-Da-d])\)\s*([^]*?)(?=(?:\s+[A-Da-d]\))|$)/g;
    const options = [];
    const letters = [];
    let m;
    while ((m = regex.exec(optRaw)) !== null) {
      letters.push(m[1].toUpperCase());
      options.push(`${m[1].toUpperCase()}) ${m[2].trim()}`);
    }
    const targetLetter = ansPart.replace(/[^A-Da-d]/g, "").slice(0, 1).toUpperCase();
    const correctIdx = letters.indexOf(targetLetter);
    return { question: ex.prompt, options, correctIdx: correctIdx >= 0 ? correctIdx : null };
  }

  function loadLessonsFromStorage() {
    try {
      const raw = localStorage.getItem("splus_workspace_store_v1");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed?.genius_lessons) ? parsed.genius_lessons : [];
    } catch {
      return [];
    }
  }

  async function loadClassroomTemplateNodes() {
    if (!cachedClassroomMarkup) {
      const templateUrl = new URL("live-classroom.html", window.location.href).toString();
      const resp = await fetch(templateUrl, { cache: "no-store" });
      if (!resp.ok) throw new Error(`Failed to load live classroom template (${resp.status}).`);
      cachedClassroomMarkup = await resp.text();
    }
    const doc = new DOMParser().parseFromString(cachedClassroomMarkup, "text/html");
    const ids = ["greenRoomView", "waitingRoomView", "endedRoomView", "meetingRoomView", "lcToast"];
    const frag = document.createDocumentFragment();
    ids.forEach((id) => {
      const node = doc.getElementById(id);
      if (node) frag.appendChild(document.importNode(node, true));
    });
    return frag;
  }

  function startClassroomController(rootContainer, options = {}) {
    if (typeof activeInstanceCleanup === "function") {
      activeInstanceCleanup();
      activeInstanceCleanup = null;
    }

    const root = rootContainer || document;
    const isOverlay = Boolean(options.isOverlay);
    const onCloseCallback = typeof options.onClose === "function" ? options.onClose : null;
    const onRoomChangeCallback = typeof options.onRoomChange === "function" ? options.onRoomChange : null;
    const $id = (id) => (root === document ? document.getElementById(id) : root.querySelector(`#${id}`));
    const $all = (sel) => (root === document ? document.querySelectorAll(sel) : root.querySelectorAll(sel));

    let staffHostAuthorized = Boolean(options.isStaffHost);
    let staffAuthToken = String(options.staffToken || "").trim();

    const initialRoom = sanitizeRoomCode(options.room) || (staffHostAuthorized ? "SPLUS-LIVE" : "");
    const initialRole = (staffHostAuthorized && options.role === "host") ? "host" : "student";
    const initialName = String(options.name || "").trim();
    const initialTitle = String(options.title || "").trim();
    const initialLessonId = String(options.lessonId || "").trim();
    const initialLessonObj = options.lesson || null;

    // DOM References scoped to active root
    const greenRoomView = $id("greenRoomView");
    const waitingRoomView = $id("waitingRoomView");
    const endedRoomView = $id("endedRoomView");
    const meetingRoomView = $id("meetingRoomView");

    const previewVideo = $id("previewVideo");
    const previewAvatar = $id("previewAvatar");
    const previewAvatarInitials = $id("previewAvatarInitials");
    const previewMediaStatus = $id("previewMediaStatus");
    const previewAudioMeterFill = $id("previewAudioMeterFill");
    const grDeviceNoticeBox = $id("grDeviceNoticeBox");
    const grDeviceNotice = $id("grDeviceNotice");
    const grRoomTitle = $id("grRoomTitle");
    const grRoomCodeBadge = $id("grRoomCodeBadge");

    const inputDisplayName = $id("inputDisplayName");
    const selectRole = $id("selectRole");
    const selectRoleWrap = $id("selectRoleWrap");
    const roleOptionHost = $id("roleOptionHost");
    const inputRoomCode = $id("inputRoomCode");
    const btnRandomizeRoomCode = $id("btnRandomizeRoomCode");
    const btnCopyPrejoinLink = $id("btnCopyPrejoinLink");
    const selectMicDevice = $id("selectMicDevice");
    const selectCamDevice = $id("selectCamDevice");

    const btnPreAudio = $id("btnPreAudio");
    const btnPreVideo = $id("btnPreVideo");
    const preAudioIcon = $id("preAudioIcon");
    const preAudioLabel = $id("preAudioLabel");
    const preVideoIcon = $id("preVideoIcon");
    const preVideoLabel = $id("preVideoLabel");

    const stageColumn = $id("stageColumn");
    const stagePresentationArea = $id("stagePresentationArea");
    const screenShareStage = $id("screenShareStage");
    const screenShareVideo = $id("screenShareVideo");
    const screenShareRelayCanvas = $id("screenShareRelayCanvas");
    const screenShareLabel = $id("screenShareLabel");
    const btnStopScreenStage = $id("btnStopScreenStage");
    const lessonStage = $id("lessonStage");
    const stageLessonBadge = $id("stageLessonBadge");
    const stageLessonTitle = $id("stageLessonTitle");
    const stageLessonNotes = $id("stageLessonNotes");
    const stageLessonExercises = $id("stageLessonExercises");
    const btnCloseLessonStage = $id("btnCloseLessonStage");

    const videoPaginationBar = $id("videoPaginationBar");
    const relayModeBadge = $id("relayModeBadge");
    const galleryCountInfo = $id("galleryCountInfo");
    const galleryPageLabel = $id("galleryPageLabel");
    const btnPagePrev = $id("btnPagePrev");
    const btnPageNext = $id("btnPageNext");

    const videoGrid = $id("videoGrid");
    const classroomSidePanel = $id("classroomSidePanel");
    const participantsList = $id("participantsList");
    const participantsSearchInput = $id("participantsSearchInput");
    const participantsCapacityLabel = $id("participantsCapacityLabel");
    const waitingQueueSection = $id("waitingQueueSection");
    const waitingQueueCount = $id("waitingQueueCount");
    const waitingQueueList = $id("waitingQueueList");
    const hostParticipantBar = $id("hostParticipantBar");
    const chatMessages = $id("chatMessages");
    const chatTargetSelect = $id("chatTargetSelect");
    const chatForm = $id("chatForm");
    const chatInput = $id("chatInput");

    const hostTeachTools = $id("hostTeachTools");
    const studentTeachNotice = $id("studentTeachNotice");
    const hostLessonSelect = $id("hostLessonSelect");
    const activePollCard = $id("activePollCard");
    const btnClosePoll = $id("btnClosePoll");
    const pollQuestionDisplay = $id("pollQuestionDisplay");
    const pollOptionsDisplay = $id("pollOptionsDisplay");
    const pollMetaDisplay = $id("pollMetaDisplay");
    const floatingPollBanner = $id("floatingPollBanner");
    const floatingPollQuestion = $id("floatingPollQuestion");

    const lcToast = $id("lcToast");

    const selfPeerId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const selfPeerIdBytes = textEncoder.encode(selfPeerId);

    const state = {
      selfPeerId,
      roomCode: initialRoom,
      roomTitle: initialTitle || (initialRoom ? `S+ Live Class · ${initialRoom}` : "S+ Live English Session"),
      name: initialName || (initialRole === "host" ? "Chihab (Teacher)" : "Student"),
      role: initialRole,
      audioOn: false,
      videoOn: false,
      screenSharing: false,
      handRaised: false,
      layout: "gallery",
      sideTab: "participants",
      sidebarOpen: false,
      unreadChat: 0,
      joined: false,
      intentionallyLeft: false,
      destroyed: false,

      localStream: null,
      screenStream: null,
      lastMediaError: "",
      audioCtx: null,
      analyser: null,
      speaking: false,
      speakingLoopId: null,

      ws: null,
      transportMode: "ws",
      sbRef: 0,
      sbHeartbeatTimer: null,
      sbRoomTopic: "",
      sbLobbyTopic: "",
      sbLobbyJoined: false,
      sbPollVotes: new Set(),
      wsReconnectTimer: null,
      peers: new Map(),
      waiting: [],
      rtcPeers: new Map(),
      remoteStreams: new Map(),

      relayMode: false,
      maxParticipants: 100,
      pageSize: 12,
      currentPage: 0,
      participantFilter: "",
      videoNeeded: false,
      lastSubSignature: "",

      videoPublishTimer: null,
      screenPublishTimer: null,
      videoPubInFlight: false,
      screenPubInFlight: false,
      videoPubCanvas: null,
      videoPubVideo: null,
      screenPubCanvas: null,
      screenPubVideo: null,
      audioPubCtx: null,
      audioPubSource: null,
      audioPubProcessor: null,
      audioPubStreamId: "",
      audioHangover: 0,
      audioPlayCtx: null,
      remoteAudioChannels: new Map(),
      videoDecodePending: new Set(),
      screenDecodePending: false,
      gridRenderTimer: null,
      participantsRenderTimer: null,
      lastJoinToastTs: 0,
      joinToastBurst: 0,

      spotlightPeerId: null,
      locked: false,
      waitingRoomEnabled: Boolean(options.waitingRoomEnabled),
      recording: false,
      mediaRecorder: null,
      recordedChunks: [],
      stageMode: "video",
      sharedLesson: null,
      activePoll: null,
      chat: [],
      hostName: "",
      startedAt: null,
      timerInterval: null,

      availableLessons: []
    };

    let mediaAttemptSeq = 0;

    function showToast(msg) {
      if (!lcToast || state.destroyed) return;
      lcToast.textContent = msg;
      lcToast.hidden = false;
      clearTimeout(lcToast._timer);
      lcToast._timer = setTimeout(() => {
        lcToast.hidden = true;
      }, 3400);
    }

    function getStudentInviteUrl() {
      const u = new URL("live-classroom.html", window.location.href);
      u.searchParams.set("room", state.roomCode);
      u.searchParams.set("role", "student");
      return u.toString();
    }

    async function copyInviteLink() {
      const url = getStudentInviteUrl();
      try {
        await navigator.clipboard.writeText(url);
        showToast("Student invite link copied!");
      } catch {
        const inp = $id("infoInviteUrl");
        if (inp) {
          inp.value = url;
          inp.select();
          document.execCommand?.("copy");
        }
        showToast(`Invite link ready: ${url}`);
      }
    }

    function sendWs(payload) {
      if (!payload || !payload.type) return;
      if (state.transportMode === "supabase") {
        sendSupabasePayload(payload);
        return;
      }
      if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify(payload));
      }
    }

    function isInsecureContextError() {
      return window.location.protocol === "file:" || !window.isSecureContext;
    }

    function updateDirectRoomLink() {
      const directBtn = $id("btnOpenDirectRoom");
      if (directBtn) {
        if (window.location.origin && window.location.origin !== "null") {
          const u = new URL("live-classroom.html", window.location.href);
          u.searchParams.set("room", state.roomCode);
          u.searchParams.set("role", state.role);
          if (state.name) u.searchParams.set("name", state.name);
          if (state.roomTitle) u.searchParams.set("title", state.roomTitle);
          if (initialLessonId) u.searchParams.set("lessonId", initialLessonId);
          directBtn.href = u.toString();
        }
        // Only show "Open Dedicated Tab" as backup when inside an external outer iframe or insecure context
        directBtn.hidden = window.self === window.top && !isInsecureContextError();
      }
      if (onRoomChangeCallback) {
        try {
          onRoomChangeCallback({ roomCode: state.roomCode, roomTitle: state.roomTitle });
        } catch {}
      }
    }

    async function populateDevices() {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (state.destroyed) return;
        const mics = devices.filter((d) => d.kind === "audioinput");
        const cams = devices.filter((d) => d.kind === "videoinput");

        const activeMicId =
          state.localStream?.getAudioTracks?.()[0]?.getSettings?.()?.deviceId ||
          selectMicDevice?.value ||
          "";
        const activeCamId =
          state.localStream?.getVideoTracks?.()[0]?.getSettings?.()?.deviceId ||
          selectCamDevice?.value ||
          "";

        if (selectMicDevice) {
          selectMicDevice.innerHTML = mics.length
            ? mics
                .map((m, idx) => `<option value="${escapeHtml(m.deviceId)}">${escapeHtml(m.label || `Microphone ${idx + 1}`)}</option>`)
                .join("")
            : `<option value="">Default Microphone</option>`;
          if (activeMicId && mics.some((m) => m.deviceId === activeMicId)) {
            selectMicDevice.value = activeMicId;
          }
        }
        if (selectCamDevice) {
          selectCamDevice.innerHTML = cams.length
            ? cams
                .map((c, idx) => `<option value="${escapeHtml(c.deviceId)}">${escapeHtml(c.label || `Camera ${idx + 1}`)}</option>`)
                .join("")
            : `<option value="">Default Camera</option>`;
          if (activeCamId && cams.some((c) => c.deviceId === activeCamId)) {
            selectCamDevice.value = activeCamId;
          }
        }
      } catch {
        // Ignore enumerateDevices failures
      }
    }

    function stopAudioMeter() {
      if (state.speakingLoopId) {
        cancelAnimationFrame(state.speakingLoopId);
        state.speakingLoopId = null;
      }
      if (state.audioCtx) {
        try {
          state.audioCtx.close();
        } catch {}
        state.audioCtx = null;
      }
      state.analyser = null;
    }

    function startAudioMeter(stream) {
      stopAudioMeter();
      if (!stream || !stream.getAudioTracks().length) return;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      try {
        const ctx = new AudioContextClass();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        state.audioCtx = ctx;
        state.analyser = analyser;

        const data = new Uint8Array(analyser.frequencyBinCount);
        let lastSpokenEmit = 0;

        const tick = () => {
          if (!state.analyser || state.destroyed) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i];
          const avg = sum / data.length;
          const pct = Math.min(100, Math.round((avg / 64) * 100));

          if (previewAudioMeterFill) {
            previewAudioMeterFill.style.width = `${state.audioOn ? Math.max(5, pct) : 0}%`;
          }

          const nowSpeaking = state.audioOn && avg > 14;
          if (nowSpeaking !== state.speaking && Date.now() - lastSpokenEmit > 250) {
            state.speaking = nowSpeaking;
            lastSpokenEmit = Date.now();
            const selfTile = videoGrid?.querySelector(`[data-peer-tile="${state.selfPeerId}"]`);
            if (selfTile) selfTile.classList.toggle("is-speaking", state.speaking);
            if (state.joined) {
              sendWs({ type: "media:state", speaking: state.speaking });
            }
          }
          state.speakingLoopId = requestAnimationFrame(tick);
        };
        state.speakingLoopId = requestAnimationFrame(tick);
      } catch {
        // Ignore AudioContext blocks
      }
    }

    async function attachNewTracksToPeers() {
      if (!state.localStream) return;
      if (state.relayMode) {
        syncRelayLocalVideoSource();
        startRelayAudioPublisher();
        return;
      }
      const audioTrack = state.localStream.getAudioTracks()[0] || null;
      const videoTrack = state.localStream.getVideoTracks()[0] || null;
      for (const [remotePeerId, peerCtx] of state.rtcPeers.entries()) {
        const { pc } = peerCtx;
        const transceivers = pc.getTransceivers ? pc.getTransceivers() : [];
        const senders = pc.getSenders();
        let needRenegotiate = false;

        if (audioTrack) {
          const audioTrans = transceivers.find((t) => (t.sender?.track?.kind || t.receiver?.track?.kind) === "audio");
          const audioSender = audioTrans?.sender || senders.find((s) => s.track?.kind === "audio");
          if (audioSender) {
            if (audioTrans && (audioTrans.direction === "recvonly" || audioTrans.direction === "inactive")) {
              try {
                audioTrans.direction = "sendrecv";
                needRenegotiate = true;
              } catch {}
            }
            try {
              await audioSender.replaceTrack(audioTrack);
            } catch {}
          } else {
            try {
              pc.addTrack(audioTrack, state.localStream);
              needRenegotiate = true;
            } catch {}
          }
        }

        if (videoTrack && !state.screenSharing) {
          const videoTrans = transceivers.find((t) => (t.sender?.track?.kind || t.receiver?.track?.kind) === "video");
          const videoSender = videoTrans?.sender || senders.find((s) => s.track?.kind === "video");
          if (videoSender) {
            if (videoTrans && (videoTrans.direction === "recvonly" || videoTrans.direction === "inactive")) {
              try {
                videoTrans.direction = "sendrecv";
                needRenegotiate = true;
              } catch {}
            }
            try {
              await videoSender.replaceTrack(videoTrack);
            } catch {}
          } else {
            try {
              pc.addTrack(videoTrack, state.localStream);
              needRenegotiate = true;
            } catch {}
          }
        }

        if (needRenegotiate && pc.signalingState === "stable" && !peerCtx.makingOffer) {
          try {
            peerCtx.makingOffer = true;
            await pc.setLocalDescription();
            sendWs({ type: "webrtc:offer", toPeerId: remotePeerId, sdp: pc.localDescription });
          } catch {}
          finally {
            peerCtx.makingOffer = false;
          }
        }
      }
    }

    function applyTrackEnabledState() {
      if (state.localStream) {
        state.localStream.getAudioTracks().forEach((t) => {
          t.enabled = state.audioOn;
        });
        state.localStream.getVideoTracks().forEach((t) => {
          t.enabled = state.videoOn;
        });
      }
      updatePrejoinMediaUi();
      updateDockButtons();
      renderVideoGrid();
    }

    function updatePrejoinMediaUi() {
      const hasAudioTrack = Boolean(state.localStream?.getAudioTracks().length);
      const hasVideoTrack = Boolean(state.localStream?.getVideoTracks().length);
      if (previewVideo) {
        const shouldShow = Boolean(state.videoOn && hasVideoTrack);
        if (previewVideo.srcObject !== (shouldShow ? state.localStream : null)) {
          previewVideo.srcObject = shouldShow ? state.localStream : null;
        }
        previewVideo.hidden = !shouldShow;
        if (shouldShow) {
          previewVideo.play?.().catch(() => {});
        }
      }
      if (previewAvatar) {
        previewAvatar.hidden = state.videoOn && hasVideoTrack;
      }
      if (previewAvatarInitials) {
        previewAvatarInitials.textContent = getInitials(inputDisplayName?.value || state.name);
      }
      if (previewMediaStatus) {
        if (!hasAudioTrack && !hasVideoTrack) {
          previewMediaStatus.textContent = "Listen & View-only mode";
        } else if (state.videoOn && hasVideoTrack) {
          previewMediaStatus.textContent = "Camera active";
        } else {
          previewMediaStatus.textContent = "Camera is off";
        }
      }

      if (btnPreAudio) {
        btnPreAudio.classList.toggle("is-off", !state.audioOn);
        btnPreAudio.setAttribute("aria-pressed", String(state.audioOn));
        if (preAudioIcon) preAudioIcon.textContent = state.audioOn ? "🎙️" : "🔇";
        if (preAudioLabel) preAudioLabel.textContent = state.audioOn ? "Mic On" : "Muted";
      }
      if (btnPreVideo) {
        btnPreVideo.classList.toggle("is-off", !state.videoOn);
        btnPreVideo.setAttribute("aria-pressed", String(state.videoOn));
        if (preVideoIcon) preVideoIcon.textContent = state.videoOn ? "📹" : "🚫";
        if (preVideoLabel) preVideoLabel.textContent = state.videoOn ? "Cam On" : "Cam Off";
      }
    }

    async function applyCapturedMedia(audioStream, videoStream, errors, opts = {}) {
      if (state.destroyed) {
        audioStream?.getTracks?.().forEach((t) => t.stop());
        videoStream?.getTracks?.().forEach((t) => t.stop());
        return;
      }

      const nextTracks = [];
      const newAudioTrack = audioStream?.getAudioTracks?.()[0] || null;
      const newVideoTrack = videoStream?.getVideoTracks?.()[0] || null;

      // Preserve untouched track type when requesting only audio or only video
      if (newAudioTrack) {
        if (opts.stopOldAudio) state.localStream?.getAudioTracks?.().forEach((t) => t.stop());
        nextTracks.push(newAudioTrack);
      } else if (!opts.requestAudio && state.localStream?.getAudioTracks?.().length) {
        nextTracks.push(...state.localStream.getAudioTracks());
      }

      if (newVideoTrack) {
        if (opts.stopOldVideo) state.localStream?.getVideoTracks?.().forEach((t) => t.stop());
        nextTracks.push(newVideoTrack);
      } else if (!opts.requestVideo && state.localStream?.getVideoTracks?.().length) {
        nextTracks.push(...state.localStream.getVideoTracks());
      }

      const retryBtn = $id("btnRetryMedia");
      const directBtn = $id("btnOpenDirectRoom");

      if (nextTracks.length > 0) {
        const mergedStream = new MediaStream(nextTracks);
        state.localStream = mergedStream;

        const hasAudio = mergedStream.getAudioTracks().length > 0;
        const hasVideo = mergedStream.getVideoTracks().length > 0;

        if (opts.forceEnable) {
          if (newAudioTrack) state.audioOn = true;
          if (newVideoTrack) state.videoOn = true;
        } else {
          if (opts.requestAudio) state.audioOn = hasAudio;
          if (opts.requestVideo) state.videoOn = hasVideo;
        }

        // Apply enabled state on tracks before meter/UI
        mergedStream.getAudioTracks().forEach((t) => {
          t.enabled = state.audioOn;
        });
        mergedStream.getVideoTracks().forEach((t) => {
          t.enabled = state.videoOn;
        });

        const firstErr = errors.video || errors.audio || null;
        state.lastMediaError = firstErr ? formatMediaErrorMessage(firstErr.name, firstErr.message) : "";
        if (grDeviceNoticeBox) {
          grDeviceNoticeBox.classList.toggle("is-warning", Boolean(firstErr));
        }
        if (retryBtn) retryBtn.textContent = "🔄 Re-check Mic & Cam";
        if (directBtn && !firstErr) {
          directBtn.hidden = window.self === window.top && !isInsecureContextError();
        }

        if (grDeviceNotice) {
          if (hasAudio && hasVideo) {
            grDeviceNotice.textContent = "Camera and microphone ready. Hardware devices are listed below.";
          } else if (hasAudio && errors.video) {
            grDeviceNotice.textContent = `Microphone ready. Camera could not start (${formatMediaErrorMessage(errors.video.name, errors.video.message)})`;
          } else if (hasVideo && errors.audio) {
            grDeviceNotice.textContent = `Camera ready. Microphone could not start (${formatMediaErrorMessage(errors.audio.name, errors.audio.message)})`;
          } else if (hasAudio) {
            grDeviceNotice.textContent = "Microphone ready (camera off or unavailable).";
          } else {
            grDeviceNotice.textContent = "Camera ready (microphone off or unavailable).";
          }
        }

        // Re-run enumerateDevices AFTER permission is granted so hardware labels replace generic names
        await populateDevices();
        startAudioMeter(state.localStream);
        applyTrackEnabledState();

        if (state.joined) {
          await attachNewTracksToPeers();
          sendWs({ type: "media:state", audioOn: state.audioOn, videoOn: state.videoOn });
          syncSelfPeerInfo();
        }
        return true;
      }

      // Neither audio nor video succeeded
      state.localStream = null;
      state.audioOn = false;
      state.videoOn = false;
      const errObj = errors.audio || errors.video || { name: "NotFoundError", message: "No media devices available." };
      const errName = errObj?.name || "MediaError";
      state.lastMediaError = formatMediaErrorMessage(errName, errObj?.message);

      if (grDeviceNoticeBox) grDeviceNoticeBox.classList.add("is-warning");
      if (retryBtn) retryBtn.textContent = "🎥 Allow Mic & Camera";
      if (directBtn && (errName === "NotAllowedError" || errName === "SecurityError" || errName === "PermissionDeniedError" || isInsecureContextError() || window.self !== window.top)) {
        directBtn.hidden = false;
      }
      if (grDeviceNotice) {
        grDeviceNotice.textContent = state.lastMediaError;
      }

      await populateDevices();
      updatePrejoinMediaUi();
      updateDockButtons();
      return false;
    }

    /**
     * Requests audio and video SEPARATELY with zero prior `await`,
     * preserving browser user activation directly inside click handlers.
     */
    function requestMediaDirectly(audioDeviceId = "", videoDeviceId = "", opts = {}) {
      const attemptSeq = ++mediaAttemptSeq;
      const retryBtn = $id("btnRetryMedia");
      const directBtn = $id("btnOpenDirectRoom");
      updateDirectRoomLink();

      const wantAudio = opts.requestAudio !== false;
      const wantVideo = opts.requestVideo !== false;

      if (isInsecureContextError() || !navigator.mediaDevices?.getUserMedia) {
        const errName = isInsecureContextError() ? "InsecureContext" : "NotSupportedError";
        if (grDeviceNoticeBox) grDeviceNoticeBox.classList.add("is-warning");
        if (grDeviceNotice) grDeviceNotice.textContent = formatMediaErrorMessage(errName);
        if (directBtn) directBtn.hidden = false;
        updatePrejoinMediaUi();
        return Promise.resolve(false);
      }

      if (wantAudio && state.localStream) {
        state.localStream.getAudioTracks().forEach((t) => t.stop());
      }
      if (wantVideo && state.localStream) {
        state.localStream.getVideoTracks().forEach((t) => t.stop());
      }

      const audioConstraint = audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true;
      const videoConstraint = videoDeviceId
        ? { deviceId: { exact: videoDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { width: { ideal: 1280 }, height: { ideal: 720 } };

      if (retryBtn) retryBtn.textContent = "⏳ Requesting Permission…";

      // CRITICAL: invoke navigator.mediaDevices.getUserMedia synchronously before any await
      const audioPromise = wantAudio
        ? navigator.mediaDevices
            .getUserMedia({ audio: audioConstraint })
            .catch((err) => {
              if (audioDeviceId && (err?.name === "OverconstrainedError" || err?.name === "NotFoundError")) {
                return navigator.mediaDevices.getUserMedia({ audio: true });
              }
              throw err;
            })
            .then((stream) => ({ ok: true, stream }))
            .catch((err) => ({ ok: false, err }))
        : Promise.resolve({ ok: false, skipped: true });

      const videoPromise = wantVideo
        ? navigator.mediaDevices
            .getUserMedia({ video: videoConstraint })
            .catch((err) => {
              if (err?.name === "OverconstrainedError" || (videoDeviceId && err?.name === "NotFoundError")) {
                return navigator.mediaDevices.getUserMedia({ video: true });
              }
              throw err;
            })
            .then((stream) => ({ ok: true, stream }))
            .catch((err) => ({ ok: false, err }))
        : Promise.resolve({ ok: false, skipped: true });

      return Promise.all([audioPromise, videoPromise]).then(([audioRes, videoRes]) => {
        if (attemptSeq !== mediaAttemptSeq || state.destroyed) {
          if (audioRes.ok) audioRes.stream.getTracks().forEach((t) => t.stop());
          if (videoRes.ok) videoRes.stream.getTracks().forEach((t) => t.stop());
          return false;
        }
        return applyCapturedMedia(
          audioRes.ok ? audioRes.stream : null,
          videoRes.ok ? videoRes.stream : null,
          {
            audio: audioRes.ok || audioRes.skipped ? null : audioRes.err,
            video: videoRes.ok || videoRes.skipped ? null : videoRes.err
          },
          {
            requestAudio: wantAudio,
            requestVideo: wantVideo,
            stopOldAudio: false,
            stopOldVideo: false,
            forceEnable: Boolean(opts.forceEnable),
            enableAudio: Boolean(opts.enableAudio),
            enableVideo: Boolean(opts.enableVideo),
            keepDisabledOnStudentDefault: Boolean(opts.keepDisabledOnStudentDefault)
          }
        );
      });
    }

    function toggleAudio() {
      if (!state.localStream?.getAudioTracks().length) {
        showToast("Requesting microphone permission…");
        requestMediaDirectly(selectMicDevice?.value || "", selectCamDevice?.value || "", {
          requestAudio: true,
          requestVideo: false,
          forceEnable: true
        }).then((ok) => {
          if (!ok && !state.localStream?.getAudioTracks().length) {
            showToast(state.lastMediaError || "Mic blocked or unavailable — check browser permissions.");
          }
        });
        return;
      }
      state.audioOn = !state.audioOn;
      applyTrackEnabledState();
      if (state.joined) {
        sendWs({ type: "media:state", audioOn: state.audioOn });
        syncSelfPeerInfo();
      }
    }

    function toggleVideo() {
      if (!state.localStream?.getVideoTracks().length) {
        showToast("Requesting camera permission…");
        requestMediaDirectly(selectMicDevice?.value || "", selectCamDevice?.value || "", {
          requestAudio: false,
          requestVideo: true,
          forceEnable: true
        }).then((ok) => {
          if (!ok && !state.localStream?.getVideoTracks().length) {
            showToast(state.lastMediaError || "Camera blocked or unavailable — check browser permissions.");
          }
        });
        return;
      }
      state.videoOn = !state.videoOn;
      applyTrackEnabledState();
      if (state.joined) {
        sendWs({ type: "media:state", videoOn: state.videoOn });
        syncSelfPeerInfo();
      }
    }

    function syncSelfPeerInfo() {
      const self = state.peers.get(state.selfPeerId);
      if (self) {
        self.audioOn = state.audioOn;
        self.videoOn = state.videoOn;
        self.screenSharing = state.screenSharing;
        self.handRaised = state.handRaised;
        self.speaking = state.speaking;
      }
      renderParticipantsList();
      renderVideoGrid();
    }

    // =========================================================
    // WEBRTC PEER MESH & SCREEN SHARE
    // =========================================================
    function createRtcPeer(remotePeerId, initiate) {
      if (state.rtcPeers.has(remotePeerId)) {
        return state.rtcPeers.get(remotePeerId);
      }

      const pc = new RTCPeerConnection(RTC_CONFIG);
      const peerCtx = {
        pc,
        makingOffer: false,
        ignoreOffer: false,
        polite: state.selfPeerId > remotePeerId,
        allowInitialNegotiate: Boolean(initiate),
        hasNegotiated: false,
        pendingIceCandidates: []
      };
      state.rtcPeers.set(remotePeerId, peerCtx);

      const activeVideoTrack =
        state.screenSharing && state.screenStream?.getVideoTracks()[0]
          ? state.screenStream.getVideoTracks()[0]
          : state.localStream?.getVideoTracks()[0];
      const activeAudioTrack = state.localStream?.getAudioTracks()[0];

      if (activeAudioTrack) {
        pc.addTrack(activeAudioTrack, state.localStream);
      } else if (initiate) {
        try {
          pc.addTransceiver("audio", { direction: "recvonly" });
        } catch {}
      }

      if (activeVideoTrack) {
        pc.addTrack(activeVideoTrack, state.screenSharing && state.screenStream ? state.screenStream : state.localStream);
      } else if (initiate) {
        try {
          pc.addTransceiver("video", { direction: "recvonly" });
        } catch {}
      }

      pc.onicecandidate = ({ candidate }) => {
        if (candidate) {
          sendWs({
            type: "webrtc:ice",
            toPeerId: remotePeerId,
            candidate
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed" && typeof pc.restartIce === "function") {
          try {
            pc.restartIce();
          } catch {}
        }
      };

      pc.onnegotiationneeded = async () => {
        if (!peerCtx.hasNegotiated && !peerCtx.allowInitialNegotiate) {
          return;
        }
        try {
          peerCtx.hasNegotiated = true;
          peerCtx.makingOffer = true;
          await pc.setLocalDescription();
          sendWs({
            type: "webrtc:offer",
            toPeerId: remotePeerId,
            sdp: pc.localDescription
          });
        } catch (err) {
          console.warn("WebRTC negotiation warning:", err);
        } finally {
          peerCtx.makingOffer = false;
        }
      };

      pc.ontrack = (event) => {
        let stream = state.remoteStreams.get(remotePeerId);
        if (!stream) {
          stream = new MediaStream();
          state.remoteStreams.set(remotePeerId, stream);
        }
        const incoming = event.streams?.[0];
        if (incoming) {
          incoming.getTracks().forEach((t) => {
            if (!stream.getTracks().some((existing) => existing.id === t.id)) {
              stream.addTrack(t);
            }
          });
        } else if (event.track && !stream.getTracks().some((existing) => existing.id === event.track.id)) {
          stream.addTrack(event.track);
        }

        if (event.track) {
          event.track.onunmute = () => {
            renderVideoGrid();
            updatePresentationStage();
          };
        }
        renderVideoGrid();
        updatePresentationStage();
      };

      return peerCtx;
    }

    function closeRtcPeer(remotePeerId) {
      const ctx = state.rtcPeers.get(remotePeerId);
      if (ctx) {
        try {
          ctx.pc.close();
        } catch {}
        state.rtcPeers.delete(remotePeerId);
      }
      state.remoteStreams.delete(remotePeerId);
    }

    function closeAllRtcPeers() {
      for (const peerId of Array.from(state.rtcPeers.keys())) {
        closeRtcPeer(peerId);
      }
    }

    // =========================================================
    // LARGE-ROOM RELAY MODE (11–100 PARTICIPANTS)
    // =========================================================
    function sendBinaryFrame(frameType, payloadUint8) {
      if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;
      if (state.ws.bufferedAmount > 1024 * 1024) return;
      const packet = new Uint8Array(2 + selfPeerIdBytes.length + payloadUint8.length);
      packet[0] = frameType;
      packet[1] = selfPeerIdBytes.length;
      packet.set(selfPeerIdBytes, 2);
      packet.set(payloadUint8, 2 + selfPeerIdBytes.length);
      state.ws.send(packet);
    }

    function ensureAudioPlaybackCtx() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!state.audioPlayCtx) {
        try {
          state.audioPlayCtx = new AudioContextClass();
        } catch {
          return null;
        }
      }
      if (state.audioPlayCtx.state === "suspended") {
        state.audioPlayCtx.resume().catch(() => {});
      }
      return state.audioPlayCtx;
    }

    function syncRelayLocalVideoSource() {
      if (!state.relayMode || !state.joined) return;
      if (!state.videoPubVideo) {
        state.videoPubVideo = document.createElement("video");
        state.videoPubVideo.muted = true;
        state.videoPubVideo.playsInline = true;
      }
      const nextStream = state.localStream?.getVideoTracks().length ? state.localStream : null;
      if (state.videoPubVideo.srcObject !== nextStream) {
        state.videoPubVideo.srcObject = nextStream;
        if (nextStream) state.videoPubVideo.play?.().catch(() => {});
      }
    }

    function syncRelayScreenSource() {
      if (!state.relayMode || !state.joined) return;
      if (!state.screenPubVideo) {
        state.screenPubVideo = document.createElement("video");
        state.screenPubVideo.muted = true;
        state.screenPubVideo.playsInline = true;
      }
      const nextStream = state.screenSharing && state.screenStream?.getVideoTracks().length ? state.screenStream : null;
      if (state.screenPubVideo.srcObject !== nextStream) {
        state.screenPubVideo.srcObject = nextStream;
        if (nextStream) state.screenPubVideo.play?.().catch(() => {});
      }
    }

    function startRelayVideoPublishers() {
      syncRelayLocalVideoSource();
      syncRelayScreenSource();

      if (!state.videoPublishTimer) {
        state.videoPublishTimer = setInterval(() => {
          if (
            state.destroyed ||
            !state.relayMode ||
            !state.joined ||
            !state.videoOn ||
            !state.videoNeeded ||
            state.screenSharing ||
            state.videoPubInFlight ||
            !state.videoPubVideo ||
            state.videoPubVideo.readyState < 2 ||
            !state.ws ||
            state.ws.readyState !== WebSocket.OPEN ||
            state.ws.bufferedAmount > 512 * 1024
          ) {
            return;
          }

          if (!state.videoPubCanvas) {
            state.videoPubCanvas = document.createElement("canvas");
            state.videoPubCanvas.width = 240;
            state.videoPubCanvas.height = 135;
          }
          const ctx = state.videoPubCanvas.getContext("2d");
          if (!ctx) return;

          state.videoPubInFlight = true;
          ctx.drawImage(state.videoPubVideo, 0, 0, state.videoPubCanvas.width, state.videoPubCanvas.height);
          state.videoPubCanvas.toBlob(
            (blob) => {
              if (!blob) {
                state.videoPubInFlight = false;
                return;
              }
              blob
                .arrayBuffer()
                .then((ab) => {
                  if (state.relayMode && state.joined && state.videoOn && state.videoNeeded) {
                    sendBinaryFrame(FRAME_VIDEO, new Uint8Array(ab));
                  }
                })
                .catch(() => {})
                .finally(() => {
                  state.videoPubInFlight = false;
                });
            },
            "image/jpeg",
            0.52
          );
        }, 125);
      }

      if (!state.screenPublishTimer) {
        state.screenPublishTimer = setInterval(() => {
          if (
            state.destroyed ||
            !state.relayMode ||
            !state.joined ||
            !state.screenSharing ||
            state.screenPubInFlight ||
            !state.screenPubVideo ||
            state.screenPubVideo.readyState < 2 ||
            !state.ws ||
            state.ws.readyState !== WebSocket.OPEN ||
            state.ws.bufferedAmount > 768 * 1024
          ) {
            return;
          }

          if (!state.screenPubCanvas) {
            state.screenPubCanvas = document.createElement("canvas");
          }
          const vw = state.screenPubVideo.videoWidth || 960;
          const vh = state.screenPubVideo.videoHeight || 540;
          const scale = Math.min(1, 960 / vw, 540 / vh);
          state.screenPubCanvas.width = Math.max(320, Math.round(vw * scale));
          state.screenPubCanvas.height = Math.max(180, Math.round(vh * scale));
          const ctx = state.screenPubCanvas.getContext("2d");
          if (!ctx) return;

          state.screenPubInFlight = true;
          ctx.drawImage(state.screenPubVideo, 0, 0, state.screenPubCanvas.width, state.screenPubCanvas.height);
          state.screenPubCanvas.toBlob(
            (blob) => {
              if (!blob) {
                state.screenPubInFlight = false;
                return;
              }
              blob
                .arrayBuffer()
                .then((ab) => {
                  if (state.relayMode && state.joined && state.screenSharing) {
                    sendBinaryFrame(FRAME_SCREEN, new Uint8Array(ab));
                  }
                })
                .catch(() => {})
                .finally(() => {
                  state.screenPubInFlight = false;
                });
            },
            "image/jpeg",
            0.62
          );
        }, 200);
      }
    }

    function stopRelayAudioPublisher() {
      if (state.audioPubProcessor) {
        try {
          state.audioPubProcessor.disconnect();
        } catch {}
        state.audioPubProcessor.onaudioprocess = null;
        state.audioPubProcessor = null;
      }
      if (state.audioPubSource) {
        try {
          state.audioPubSource.disconnect();
        } catch {}
        state.audioPubSource = null;
      }
      if (state.audioPubCtx) {
        try {
          state.audioPubCtx.close();
        } catch {}
        state.audioPubCtx = null;
      }
      state.audioPubStreamId = "";
      state.audioHangover = 0;
    }

    function startRelayAudioPublisher() {
      if (!state.relayMode || !state.joined || state.destroyed) return;
      const audioTrack = state.localStream?.getAudioTracks?.()[0];
      if (!audioTrack) {
        stopRelayAudioPublisher();
        return;
      }
      if (state.audioPubProcessor && state.audioPubStreamId === audioTrack.id) return;

      stopRelayAudioPublisher();
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      try {
        const ctx = new AudioContextClass();
        const audioOnlyStream = new MediaStream([audioTrack]);
        const source = ctx.createMediaStreamSource(audioOnlyStream);
        const processor = ctx.createScriptProcessor(2048, 1, 1);

        processor.onaudioprocess = (ev) => {
          if (state.destroyed || !state.relayMode || !state.joined || !state.audioOn) return;
          if (!state.ws || state.ws.readyState !== WebSocket.OPEN || state.ws.bufferedAmount > 512 * 1024) return;

          const input = ev.inputBuffer.getChannelData(0);
          let sumSq = 0;
          for (let i = 0; i < input.length; i += 1) {
            sumSq += input[i] * input[i];
          }
          const rms = Math.sqrt(sumSq / input.length);
          if (rms > 0.008) {
            state.audioHangover = 6;
          } else if (state.audioHangover > 0) {
            state.audioHangover -= 1;
          } else {
            return; // Silence / VAD gate: 0 bytes sent when silent
          }

          const srcRate = ctx.sampleRate || 48000;
          const ratio = srcRate / RELAY_TARGET_SAMPLE_RATE;
          const outLen = Math.max(1, Math.floor(input.length / ratio));
          const pcm = new Int16Array(outLen);
          for (let i = 0; i < outLen; i += 1) {
            const sample = input[Math.min(input.length - 1, Math.floor(i * ratio))];
            const clamped = Math.max(-1, Math.min(1, sample));
            pcm[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
          }
          sendBinaryFrame(FRAME_AUDIO, new Uint8Array(pcm.buffer));
        };

        source.connect(processor);
        processor.connect(ctx.destination);

        state.audioPubCtx = ctx;
        state.audioPubSource = source;
        state.audioPubProcessor = processor;
        state.audioPubStreamId = audioTrack.id;
      } catch {
        // Ignore audio capture setup failure
      }
    }

    function startRelayPublishers() {
      startRelayVideoPublishers();
      startRelayAudioPublisher();
    }

    function stopRelayMedia() {
      clearInterval(state.videoPublishTimer);
      clearInterval(state.screenPublishTimer);
      state.videoPublishTimer = null;
      state.screenPublishTimer = null;
      state.videoPubInFlight = false;
      state.screenPubInFlight = false;
      state.videoNeeded = false;
      state.lastSubSignature = "";
      if (state.videoPubVideo) state.videoPubVideo.srcObject = null;
      if (state.screenPubVideo) state.screenPubVideo.srcObject = null;
      stopRelayAudioPublisher();
      state.remoteAudioChannels.clear();
      state.videoDecodePending.clear();
      state.screenDecodePending = false;
      if (state.audioPlayCtx) {
        try {
          state.audioPlayCtx.close();
        } catch {}
        state.audioPlayCtx = null;
      }
    }

    function setRelayMode(enabled, maxCap = 100) {
      state.maxParticipants = maxCap || 100;
      const nextMode = Boolean(enabled);
      if (state.relayMode === nextMode) return;
      state.relayMode = nextMode;

      if (nextMode) {
        closeAllRtcPeers();
        if (state.joined) {
          startRelayPublishers();
          showToast(`Large Class Mode active — supports up to ${state.maxParticipants} participants.`);
        }
      } else {
        stopRelayMedia();
        if (state.joined) {
          for (const p of state.peers.values()) {
            if (p.peerId !== state.selfPeerId) {
              createRtcPeer(p.peerId, state.selfPeerId < p.peerId);
            }
          }
          showToast("Switched to Direct HD peer mode.");
        }
      }
      scheduleGridRender();
      scheduleParticipantsRender();
    }

    function drawBlobToCanvas(blob, canvas, mirror = false) {
      if (!canvas) return Promise.resolve();
      const ctx = canvas.getContext("2d");
      if (!ctx) return Promise.resolve();

      if (typeof createImageBitmap === "function") {
        return createImageBitmap(blob).then((bitmap) => {
          if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
          }
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          bitmap.close?.();
        });
      }

      return new Promise((resolve) => {
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
            canvas.width = img.naturalWidth || 240;
            canvas.height = img.naturalHeight || 135;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve();
        };
        img.src = url;
      });
    }

    function handleRelayAudioFrame(peerId, payloadUint8) {
      const ctx = ensureAudioPlaybackCtx();
      if (!ctx || ctx.state !== "running") return;
      if (payloadUint8.byteLength < 2) return;

      const alignedCopy = new Uint8Array(payloadUint8.byteLength);
      alignedCopy.set(payloadUint8);
      const pcm = new Int16Array(alignedCopy.buffer);
      if (pcm.length === 0) return;

      const audioBuf = ctx.createBuffer(1, pcm.length, RELAY_TARGET_SAMPLE_RATE);
      const channelData = audioBuf.getChannelData(0);
      for (let i = 0; i < pcm.length; i += 1) {
        channelData[i] = pcm[i] / 32768;
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBuf;
      source.connect(ctx.destination);

      let chan = state.remoteAudioChannels.get(peerId);
      if (!chan) {
        chan = { nextPlayTime: 0 };
        state.remoteAudioChannels.set(peerId, chan);
      }

      const now = ctx.currentTime;
      if (chan.nextPlayTime < now + 0.02 || chan.nextPlayTime > now + 0.4) {
        chan.nextPlayTime = now + 0.05;
      }
      source.start(chan.nextPlayTime);
      chan.nextPlayTime += audioBuf.duration;
    }

    function handleWsBinary(arrayBuffer) {
      if (state.destroyed || !state.joined) return;
      const view = new Uint8Array(arrayBuffer);
      if (view.length < 3) return;
      const frameType = view[0];
      const idLen = view[1];
      if (idLen <= 0 || view.length < 2 + idLen) return;
      const senderPeerId = textDecoder.decode(view.subarray(2, 2 + idLen));
      if (!senderPeerId || senderPeerId === state.selfPeerId) return;
      const payload = view.subarray(2 + idLen);

      if (frameType === FRAME_AUDIO) {
        handleRelayAudioFrame(senderPeerId, payload);
        return;
      }

      if (frameType === FRAME_VIDEO) {
        if (state.videoDecodePending.has(senderPeerId)) return;
        const tile = videoGrid?.querySelector(`[data-peer-tile="${senderPeerId}"]`);
        const canvas = tile?.querySelector("canvas.lc-tile-canvas");
        if (!canvas || canvas.hidden) return;
        state.videoDecodePending.add(senderPeerId);
        const blob = new Blob([payload], { type: "image/jpeg" });
        drawBlobToCanvas(blob, canvas)
          .catch(() => {})
          .finally(() => {
            state.videoDecodePending.delete(senderPeerId);
          });
        return;
      }

      if (frameType === FRAME_SCREEN) {
        if (state.screenDecodePending || !screenShareRelayCanvas || screenShareRelayCanvas.hidden) return;
        state.screenDecodePending = true;
        const blob = new Blob([payload], { type: "image/jpeg" });
        drawBlobToCanvas(blob, screenShareRelayCanvas)
          .catch(() => {})
          .finally(() => {
            state.screenDecodePending = false;
          });
      }
    }

    function scheduleGridRender() {
      if (state.gridRenderTimer || state.destroyed) return;
      state.gridRenderTimer = setTimeout(() => {
        state.gridRenderTimer = null;
        if (!state.destroyed && state.joined) renderVideoGrid();
      }, 90);
    }

    function scheduleParticipantsRender() {
      if (state.participantsRenderTimer || state.destroyed) return;
      state.participantsRenderTimer = setTimeout(() => {
        state.participantsRenderTimer = null;
        if (!state.destroyed && state.joined) renderParticipantsList();
      }, 140);
    }

    async function flushPendingIce(peerCtx) {
      const { pc, pendingIceCandidates } = peerCtx;
      if (!pc.remoteDescription || !pendingIceCandidates.length) return;
      while (pendingIceCandidates.length) {
        const cand = pendingIceCandidates.shift();
        try {
          await pc.addIceCandidate(cand);
        } catch (err) {
          if (!peerCtx.ignoreOffer) {
            console.warn("ICE candidate warning:", err);
          }
        }
      }
    }

    async function handleWebRtcSignal(msg) {
      if (state.relayMode) return;
      const fromId = msg.fromPeerId;
      if (!fromId) return;
      const ctx = createRtcPeer(fromId, false);
      const { pc } = ctx;

      try {
        if (msg.type === "webrtc:offer" || msg.type === "webrtc:answer") {
          const description = msg.sdp;
          const offerCollision = description.type === "offer" && (ctx.makingOffer || pc.signalingState !== "stable");
          ctx.ignoreOffer = !ctx.polite && offerCollision;
          if (ctx.ignoreOffer) {
            return;
          }
          ctx.hasNegotiated = true;
          ctx.allowInitialNegotiate = true;
          await pc.setRemoteDescription(description);
          await flushPendingIce(ctx);
          if (description.type === "offer") {
            await pc.setLocalDescription();
            sendWs({
              type: "webrtc:answer",
              toPeerId: fromId,
              sdp: pc.localDescription
            });
          }
        } else if (msg.type === "webrtc:ice" && msg.candidate) {
          if (!pc.remoteDescription) {
            ctx.pendingIceCandidates.push(msg.candidate);
          } else {
            try {
              await pc.addIceCandidate(msg.candidate);
            } catch (err) {
              if (!ctx.ignoreOffer) {
                console.warn("ICE candidate warning:", err);
              }
            }
          }
        }
      } catch (err) {
        console.warn("Signal handling error:", err);
      }
    }

    async function toggleScreenShare() {
      if (state.screenSharing) {
        stopScreenShare();
        return;
      }
      if (!navigator.mediaDevices?.getDisplayMedia) {
        showToast("Screen sharing is not supported in this browser.");
        return;
      }
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        state.screenStream = displayStream;
        state.screenSharing = true;

        const screenTrack = displayStream.getVideoTracks()[0];
        if (screenTrack) {
          screenTrack.onended = () => stopScreenShare();
          if (state.relayMode) {
            syncRelayScreenSource();
          } else {
            for (const { pc } of state.rtcPeers.values()) {
              const sender = pc.getSenders().find((s) => s.track && s.track.kind === "video");
              if (sender) {
                await sender.replaceTrack(screenTrack);
              } else {
                pc.addTrack(screenTrack, displayStream);
              }
            }
          }
        }

        sendWs({ type: "media:state", screenSharing: true });
        syncSelfPeerInfo();
        updateDockButtons();
        updatePresentationStage();
        showToast("Screen sharing started.");
      } catch {
        showToast("Screen share was cancelled.");
      }
    }

    async function stopScreenShare() {
      if (!state.screenSharing) return;
      if (state.screenStream) {
        state.screenStream.getTracks().forEach((t) => t.stop());
        state.screenStream = null;
      }
      state.screenSharing = false;
      syncRelayScreenSource();

      if (!state.relayMode) {
        const camTrack = state.localStream?.getVideoTracks()[0] || null;
        for (const { pc } of state.rtcPeers.values()) {
          const sender = pc.getSenders().find((s) => s.track && s.track.kind === "video");
          if (sender) {
            try {
              await sender.replaceTrack(camTrack);
            } catch {}
          }
        }
      }

      sendWs({ type: "media:state", screenSharing: false });
      syncSelfPeerInfo();
      updateDockButtons();
      updatePresentationStage();
      showToast("Screen sharing stopped.");
    }

    async function toggleRecording() {
      if (state.role !== "host") {
        showToast("Only the teacher/host can record the live class.");
        return;
      }
      if (state.recording) {
        if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
          state.mediaRecorder.stop();
        }
        state.recording = false;
        sendWs({ type: "host:recording", recording: false });
        updateHeaderBadges();
        updateDockButtons();
        return;
      }

      let captureStream = state.screenStream || state.localStream;
      if (!captureStream && navigator.mediaDevices?.getDisplayMedia) {
        try {
          captureStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        } catch {
          captureStream = null;
        }
      }

      if (captureStream && typeof MediaRecorder !== "undefined") {
        try {
          state.recordedChunks = [];
          const recorder = new MediaRecorder(captureStream);
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) state.recordedChunks.push(ev.data);
          };
          recorder.onstop = () => {
            if (state.recordedChunks.length > 0) {
              const blob = new Blob(state.recordedChunks, { type: "video/webm" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `${state.roomCode}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}.webm`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 5000);
              showToast("Class recording saved as WebM!");
            }
          };
          recorder.start(1000);
          state.mediaRecorder = recorder;
        } catch {
          state.mediaRecorder = null;
        }
      }

      state.recording = true;
      sendWs({ type: "host:recording", recording: true });
      updateHeaderBadges();
      updateDockButtons();
      showToast("Recording started.");
    }

    // =========================================================
    // WEBSOCKET CONNECTION & ROOM SYNC
    // =========================================================
    function setJoinButtonState(joining) {
      const btn = $id("btnJoinRoom");
      if (!btn) return;
      btn.disabled = joining;
      btn.textContent = joining ? "Joining Class…" : "Join Live Class";
    }

    function getSupabaseRealtimeUrl() {
      const cfg = window.SPLUS_SUPABASE_CONFIG;
      if (!cfg?.url || !cfg?.publishableKey) return null;
      const host = String(cfg.url).replace(/^https?:\/\//i, "").replace(/\/+$/, "");
      return `wss://${host}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.publishableKey)}&vsn=1.0.0`;
    }

    function sbSendFrame(topic, event, payload) {
      if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;
      state.sbRef += 1;
      state.ws.send(JSON.stringify({ topic, event, payload, ref: String(state.sbRef) }));
    }

    function getSelfPeerSnapshot() {
      return {
        peerId: state.selfPeerId,
        name: state.name,
        role: state.role,
        audioOn: state.audioOn,
        videoOn: state.videoOn,
        screenSharing: state.screenSharing,
        handRaised: state.handRaised,
        speaking: state.speaking
      };
    }

    function sbTrackSelf() {
      if (state.transportMode !== "supabase" || !state.sbRoomTopic) return;
      sbSendFrame(state.sbRoomTopic, "presence", {
        type: "presence",
        event: "track",
        payload: getSelfPeerSnapshot()
      });
    }

    function sbTrackLobby() {
      if (state.transportMode !== "supabase" || state.role !== "host" || !state.sbLobbyJoined) return;
      sbSendFrame(state.sbLobbyTopic, "presence", {
        type: "presence",
        event: "track",
        payload: {
          code: state.roomCode,
          title: state.roomTitle,
          program: state.roomTitle,
          hostName: state.name,
          lessonTitle: state.sharedLesson?.title || "",
          status: "live",
          locked: state.locked,
          startedAt: state.startedAt || Date.now(),
          participantCount: Math.max(1, state.peers.size)
        }
      });
    }

    function sbBroadcast(msgPayload) {
      if (state.transportMode !== "supabase" || !state.sbRoomTopic) return;
      sbSendFrame(state.sbRoomTopic, "broadcast", {
        type: "broadcast",
        event: "lc",
        payload: { ...msgPayload, fromPeerId: state.selfPeerId }
      });
    }

    function sendSupabasePayload(payload) {
      switch (payload.type) {
        case "media:state": {
          if (typeof payload.audioOn === "boolean") state.audioOn = payload.audioOn;
          if (typeof payload.videoOn === "boolean") state.videoOn = payload.videoOn;
          if (typeof payload.screenSharing === "boolean") state.screenSharing = payload.screenSharing;
          if (typeof payload.speaking === "boolean") state.speaking = payload.speaking;
          const self = state.peers.get(state.selfPeerId);
          if (self) Object.assign(self, getSelfPeerSnapshot());
          sbTrackSelf();
          sbBroadcast({ type: "peer:updated", peer: getSelfPeerSnapshot() });
          break;
        }
        case "hand:toggle": {
          state.handRaised = Boolean(payload.handRaised);
          const self = state.peers.get(state.selfPeerId);
          if (self) self.handRaised = state.handRaised;
          sbTrackSelf();
          sbBroadcast({ type: "peer:updated", peer: getSelfPeerSnapshot() });
          break;
        }
        case "webrtc:offer":
        case "webrtc:answer":
        case "webrtc:ice":
          sbBroadcast({
            type: payload.type,
            fromPeerId: state.selfPeerId,
            toPeerId: payload.toPeerId,
            sdp: payload.sdp,
            candidate: payload.candidate
          });
          break;
        case "chat:send": {
          const text = String(payload.text || "").trim().slice(0, 1000);
          if (!text) break;
          const m = {
            id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            peerId: state.selfPeerId,
            name: state.name,
            role: state.role,
            text,
            targetPeerId: payload.targetPeerId || "all",
            ts: Date.now()
          };
          handleWsMessage({ type: "chat:message", message: m });
          sbBroadcast({ type: "chat:message", toPeerId: m.targetPeerId === "all" ? "" : m.targetPeerId, message: m });
          break;
        }
        case "reaction:send":
          handleWsMessage({ type: "reaction:burst", peerId: state.selfPeerId, emoji: payload.emoji });
          sbBroadcast({ type: "reaction:burst", peerId: state.selfPeerId, emoji: payload.emoji });
          break;
        case "lesson:share": {
          if (state.role !== "host") break;
          const lesson = payload.lesson || null;
          const nextStage = lesson ? "lesson" : (state.screenSharing ? "screen" : "video");
          handleWsMessage({ type: "lesson:updated", sharedLesson: lesson, stageMode: nextStage });
          sbBroadcast({ type: "lesson:updated", sharedLesson: lesson, stageMode: nextStage });
          sbTrackLobby();
          break;
        }
        case "poll:create": {
          if (state.role !== "host") break;
          const poll = {
            id: `poll-${Date.now()}`,
            question: String(payload.question || "").trim(),
            options: Array.isArray(payload.options) ? payload.options : [],
            counts: new Array((payload.options || []).length).fill(0),
            totalVotes: 0,
            closed: false
          };
          state.sbPollVotes.clear();
          handleWsMessage({ type: "poll:updated", poll });
          sbBroadcast({ type: "poll:updated", poll });
          break;
        }
        case "poll:vote": {
          if (!state.activePoll || state.activePoll.id !== payload.pollId || state.activePoll.closed) break;
          const idx = Number(payload.optionIndex);
          if (!Number.isInteger(idx) || idx < 0 || idx >= state.activePoll.options.length) break;
          const vKey = `${payload.pollId}:${state.selfPeerId}`;
          if (!state.sbPollVotes.has(vKey)) {
            state.sbPollVotes.add(vKey);
            state.activePoll.counts[idx] = (state.activePoll.counts[idx] || 0) + 1;
            state.activePoll.totalVotes = (state.activePoll.totalVotes || 0) + 1;
            renderPollUi();
            sbBroadcast({ type: "poll:vote-cast", pollId: payload.pollId, optionIndex: idx, voterKey: vKey });
          }
          break;
        }
        case "poll:close": {
          if (state.role !== "host" || !state.activePoll) break;
          state.activePoll.closed = true;
          renderPollUi();
          sbBroadcast({ type: "poll:updated", poll: state.activePoll });
          break;
        }
        case "host:mute-peer":
          if (state.role === "host") sbBroadcast({ type: "host:force-mute", toPeerId: payload.targetPeerId });
          break;
        case "host:mute-all":
          if (state.role === "host") sbBroadcast({ type: "host:force-mute" });
          break;
        case "host:set-media":
          if (state.role === "host") {
            sbBroadcast({
              type: "host:set-media",
              toPeerId: payload.targetPeerId,
              audioOn: payload.audioOn,
              videoOn: payload.videoOn
            });
          }
          break;
        case "host:spotlight":
          if (state.role === "host") {
            const settings = {
              type: "room:settings",
              spotlightPeerId: payload.targetPeerId || null,
              locked: state.locked,
              waitingRoomEnabled: state.waitingRoomEnabled,
              recording: state.recording
            };
            handleWsMessage(settings);
            sbBroadcast(settings);
          }
          break;
        case "host:lock":
          if (state.role === "host") {
            const settings = {
              type: "room:settings",
              spotlightPeerId: state.spotlightPeerId,
              locked: Boolean(payload.locked),
              waitingRoomEnabled: state.waitingRoomEnabled,
              recording: state.recording
            };
            handleWsMessage(settings);
            sbBroadcast(settings);
            sbTrackLobby();
          }
          break;
        case "host:recording":
          if (state.role === "host") {
            const settings = {
              type: "room:settings",
              spotlightPeerId: state.spotlightPeerId,
              locked: state.locked,
              waitingRoomEnabled: state.waitingRoomEnabled,
              recording: Boolean(payload.recording)
            };
            handleWsMessage(settings);
            sbBroadcast(settings);
          }
          break;
        case "host:remove":
          if (state.role === "host") {
            sbBroadcast({ type: "room:ended", toPeerId: payload.targetPeerId, reason: "Removed by teacher." });
          }
          break;
        case "host:end":
          if (state.role === "host") {
            sbBroadcast({ type: "room:ended", reason: "The teacher ended the live classroom." });
          }
          break;
        default:
          break;
      }
    }

    function connectAndJoinSupabase() {
      const sbUrl = getSupabaseRealtimeUrl();
      if (!sbUrl) {
        setJoinButtonState(false);
        showToast("Could not connect to live classroom signaling service.");
        return;
      }

      clearTimeout(state.wsReconnectTimer);
      clearInterval(state.sbHeartbeatTimer);
      if (state.ws && (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)) {
        try { state.ws.close(); } catch {}
      }

      state.transportMode = "supabase";
      state.sbLobbyJoined = false;
      state.sbRoomTopic = `realtime:splus-room-${state.roomCode}`;
      state.sbLobbyTopic = "realtime:splus-lobby";

      setJoinButtonState(true);
      let ws;
      try {
        ws = new WebSocket(sbUrl);
      } catch {
        setJoinButtonState(false);
        showToast("Unable to open cloud classroom connection.");
        return;
      }
      state.ws = ws;

      const connBadge = $id("wsConnBadge");
      if (connBadge) {
        connBadge.textContent = "● Connecting";
        connBadge.classList.add("is-reconnecting");
      }

      let roomJoinRef = "";
      let lobbyJoinRef = "";
      const pendingLeaveTimers = new Map();

      ws.onopen = () => {
        state.sbHeartbeatTimer = setInterval(() => {
          sbSendFrame("phoenix", "heartbeat", {});
        }, 25000);

        state.sbRef += 1;
        roomJoinRef = String(state.sbRef);
        ws.send(JSON.stringify({
          topic: state.sbRoomTopic,
          event: "phx_join",
          payload: { config: { broadcast: { self: false, ack: false }, presence: { key: state.selfPeerId } } },
          ref: roomJoinRef
        }));

        if (state.role === "host") {
          state.sbRef += 1;
          lobbyJoinRef = String(state.sbRef);
          ws.send(JSON.stringify({
            topic: state.sbLobbyTopic,
            event: "phx_join",
            payload: { config: { broadcast: { self: false, ack: false }, presence: { key: state.roomCode } } },
            ref: lobbyJoinRef
          }));
        }
      };

      const applyPresenceJoin = (pid, meta) => {
        if (!meta || pid === state.selfPeerId) return;
        if (pendingLeaveTimers.has(pid)) {
          clearTimeout(pendingLeaveTimers.get(pid));
          pendingLeaveTimers.delete(pid);
        }
        const peer = {
          peerId: pid,
          name: meta.name || "Participant",
          role: meta.role === "host" ? "host" : "student",
          audioOn: Boolean(meta.audioOn),
          videoOn: Boolean(meta.videoOn),
          screenSharing: Boolean(meta.screenSharing),
          handRaised: Boolean(meta.handRaised),
          speaking: Boolean(meta.speaking)
        };
        if (state.peers.has(pid)) {
          handleWsMessage({ type: "peer:updated", peer });
        } else {
          handleWsMessage({ type: "peer:joined", peer });
          if (state.role === "host") {
            sbBroadcast({
              type: "room:sync",
              toPeerId: pid,
              hostName: state.name,
              startedAt: state.startedAt,
              locked: state.locked,
              spotlightPeerId: state.spotlightPeerId,
              stageMode: state.stageMode,
              sharedLesson: state.sharedLesson,
              activePoll: state.activePoll,
              recording: state.recording
            });
            sbTrackLobby();
          }
        }
      };

      ws.onmessage = (event) => {
        let frame = null;
        try { frame = JSON.parse(event.data); } catch { return; }
        if (!frame) return;

        if (frame.event === "phx_reply" && frame.ref === lobbyJoinRef && frame.payload?.status === "ok") {
          state.sbLobbyJoined = true;
          sbTrackLobby();
          return;
        }

        if (frame.event === "phx_reply" && frame.ref === roomJoinRef) {
          if (frame.payload?.status !== "ok") {
            setJoinButtonState(false);
            showToast("Could not join cloud classroom channel.");
            return;
          }
          if (connBadge) {
            connBadge.textContent = "● Live";
            connBadge.classList.remove("is-reconnecting");
          }
          let initialLesson = initialLessonObj;
          if (!initialLesson && initialLessonId && state.role === "host") {
            initialLesson = state.availableLessons.find((l) => l.id === initialLessonId) || null;
          }
          const selfPeer = getSelfPeerSnapshot();
          handleWsMessage({
            type: "room:init",
            room: {
              code: state.roomCode,
              title: state.roomTitle,
              hostName: state.role === "host" ? state.name : "S+ Teacher",
              startedAt: Date.now(),
              locked: false,
              waitingRoomEnabled: false,
              recording: false,
              relayMode: false,
              maxParticipants: 100,
              spotlightPeerId: null,
              stageMode: initialLesson ? "lesson" : "video",
              sharedLesson: initialLesson || null,
              activePoll: null,
              chat: [],
              waiting: [],
              peers: [selfPeer]
            }
          });
          sbTrackSelf();
          return;
        }

        if (frame.topic !== state.sbRoomTopic) return;

        if (frame.event === "presence_state" && frame.payload) {
          Object.entries(frame.payload).forEach(([pid, entry]) => {
            const meta = entry?.metas?.[entry.metas.length - 1];
            applyPresenceJoin(pid, meta);
          });
          return;
        }

        if (frame.event === "presence_diff" && frame.payload) {
          const joins = frame.payload.joins || {};
          const leaves = frame.payload.leaves || {};
          Object.entries(joins).forEach(([pid, entry]) => {
            const meta = entry?.metas?.[entry.metas.length - 1];
            applyPresenceJoin(pid, meta);
          });
          Object.keys(leaves).forEach((pid) => {
            if (pid === state.selfPeerId || joins[pid]) return;
            if (pendingLeaveTimers.has(pid)) clearTimeout(pendingLeaveTimers.get(pid));
            pendingLeaveTimers.set(pid, setTimeout(() => {
              pendingLeaveTimers.delete(pid);
              if (state.peers.has(pid) && !state.destroyed) {
                handleWsMessage({ type: "peer:left", peerId: pid });
                sbTrackLobby();
              }
            }, 350));
          });
          return;
        }

        if (frame.event === "broadcast") {
          const msg = frame.payload?.payload;
          if (!msg || !msg.type) return;
          if (msg.toPeerId && msg.toPeerId !== state.selfPeerId) return;
          if (msg.fromPeerId === state.selfPeerId) return;

          if (msg.type === "room:sync") {
            state.hostName = msg.hostName || state.hostName;
            state.startedAt = msg.startedAt || state.startedAt;
            state.locked = Boolean(msg.locked);
            state.spotlightPeerId = msg.spotlightPeerId || null;
            state.stageMode = msg.stageMode || "video";
            state.sharedLesson = msg.sharedLesson || null;
            state.activePoll = msg.activePoll || null;
            state.recording = Boolean(msg.recording);
            updateHeaderBadges();
            updatePresentationStage();
            renderPollUi();
            renderVideoGrid();
            return;
          }

          if (msg.type === "poll:vote-cast") {
            if (state.activePoll && state.activePoll.id === msg.pollId && !state.sbPollVotes.has(msg.voterKey)) {
              state.sbPollVotes.add(msg.voterKey);
              const idx = Number(msg.optionIndex);
              if (Number.isInteger(idx) && idx >= 0 && idx < state.activePoll.options.length) {
                state.activePoll.counts[idx] = (state.activePoll.counts[idx] || 0) + 1;
                state.activePoll.totalVotes = (state.activePoll.totalVotes || 0) + 1;
                renderPollUi();
              }
            }
            return;
          }

          handleWsMessage(msg);
        }
      };

      ws.onerror = () => {
        setJoinButtonState(false);
        if (!state.joined) showToast("Could not connect to cloud classroom service.");
      };

      ws.onclose = () => {
        clearInterval(state.sbHeartbeatTimer);
        setJoinButtonState(false);
        if (state.intentionallyLeft || state.destroyed) return;
        if (connBadge) {
          connBadge.textContent = "● Reconnecting…";
          connBadge.classList.add("is-reconnecting");
        }
        state.wsReconnectTimer = setTimeout(() => {
          if (!state.intentionallyLeft && !state.destroyed && state.joined) {
            connectAndJoinSupabase();
          }
        }, 2000);
      };
    }

    function connectAndJoin() {
      clearTimeout(state.wsReconnectTimer);
      clearInterval(state.sbHeartbeatTimer);
      if (state.ws && (state.ws.readyState === WebSocket.OPEN || state.ws.readyState === WebSocket.CONNECTING)) {
        try {
          state.ws.close();
        } catch {}
      }

      if (window.location.hostname.endsWith(".github.io") && getSupabaseRealtimeUrl()) {
        connectAndJoinSupabase();
        return;
      }

      state.transportMode = "ws";
      setJoinButtonState(true);
      const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${wsProto}//${window.location.host}/ws/classroom`;
      let ws;
      let fellBackToCloud = false;
      try {
        ws = new WebSocket(wsUrl);
        ws.binaryType = "arraybuffer";
      } catch {
        if (getSupabaseRealtimeUrl()) {
          connectAndJoinSupabase();
          return;
        }
        setJoinButtonState(false);
        showToast("Unable to open live classroom connection.");
        return;
      }
      state.ws = ws;

      const connBadge = $id("wsConnBadge");
      if (connBadge) {
        connBadge.textContent = "● Connecting";
        connBadge.classList.add("is-reconnecting");
      }

      ws.onopen = () => {
        if (connBadge) {
          connBadge.textContent = "● Live";
          connBadge.classList.remove("is-reconnecting");
        }

        let initialLesson = initialLessonObj;
        if (!initialLesson && initialLessonId && state.role === "host") {
          initialLesson = state.availableLessons.find((l) => l.id === initialLessonId) || null;
        }

        sendWs({
          type: "room:join",
          roomCode: state.roomCode,
          roomTitle: state.roomTitle,
          peerId: state.selfPeerId,
          name: state.name,
          role: staffHostAuthorized ? state.role : "student",
          staffToken: staffAuthToken || undefined,
          audioOn: state.audioOn,
          videoOn: state.videoOn,
          lesson: initialLesson,
          waitingRoomEnabled: state.waitingRoomEnabled
        });
      };

      ws.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          handleWsBinary(event.data);
          return;
        }
        let msg = null;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!msg || !msg.type) return;
        handleWsMessage(msg);
      };

      ws.onerror = () => {
        if (!state.joined && !fellBackToCloud && getSupabaseRealtimeUrl()) {
          fellBackToCloud = true;
          connectAndJoinSupabase();
          return;
        }
        setJoinButtonState(false);
        if (!state.joined) {
          showToast("Could not connect to live classroom server.");
        }
      };

      ws.onclose = () => {
        if (fellBackToCloud) return;
        if (!state.joined && !state.intentionallyLeft && !state.destroyed && getSupabaseRealtimeUrl()) {
          fellBackToCloud = true;
          connectAndJoinSupabase();
          return;
        }
        setJoinButtonState(false);
        if (state.intentionallyLeft || state.destroyed) return;
        if (connBadge) {
          connBadge.textContent = "● Reconnecting…";
          connBadge.classList.add("is-reconnecting");
        }
        state.wsReconnectTimer = setTimeout(() => {
          if (!state.intentionallyLeft && !state.destroyed && state.joined) {
            connectAndJoin();
          }
        }, 2000);
      };
    }

    function handleWsMessage(msg) {
      switch (msg.type) {
        case "room:waiting": {
          setJoinButtonState(false);
          if (greenRoomView) greenRoomView.hidden = true;
          if (meetingRoomView) meetingRoomView.hidden = true;
          if (endedRoomView) endedRoomView.hidden = true;
          if (waitingRoomView) waitingRoomView.hidden = false;
          const desc = $id("waitingRoomDesc");
          if (desc) {
            desc.textContent = `You are waiting to enter "${msg.title || state.roomCode}". Your teacher will admit you shortly.`;
          }
          break;
        }

        case "room:init": {
          setJoinButtonState(false);
          const room = msg.room;
          state.joined = true;
          state.roomCode = room.code;
          state.roomTitle = room.title;
          state.hostName = room.hostName || "S+ Teacher";
          state.startedAt = room.startedAt || Date.now();
          state.locked = Boolean(room.locked);
          state.waitingRoomEnabled = Boolean(room.waitingRoomEnabled);
          state.recording = Boolean(room.recording);
          state.relayMode = Boolean(room.relayMode);
          state.maxParticipants = Number(room.maxParticipants) || 100;
          state.currentPage = 0;
          state.lastSubSignature = "";
          state.spotlightPeerId = room.spotlightPeerId || null;
          state.stageMode = room.stageMode || "video";
          state.sharedLesson = room.sharedLesson || null;
          state.activePoll = room.activePoll || null;
          state.chat = Array.isArray(room.chat) ? room.chat : [];
          state.waiting = Array.isArray(room.waiting) ? room.waiting : [];

          state.peers.clear();
          (room.peers || []).forEach((p) => state.peers.set(p.peerId, p));

          const selfEntry = state.peers.get(state.selfPeerId);
          if (selfEntry && state.role === "student") {
            state.audioOn = Boolean(selfEntry.audioOn);
            state.videoOn = Boolean(selfEntry.videoOn);
            applyTrackEnabledState();
          }

          if (greenRoomView) greenRoomView.hidden = true;
          if (waitingRoomView) waitingRoomView.hidden = true;
          if (endedRoomView) endedRoomView.hidden = true;
          if (meetingRoomView) meetingRoomView.hidden = false;

          setupHostUiVisibility();
          updateHeaderBadges();
          updateDockButtons();
          renderParticipantsList();
          renderChatMessages();
          renderPollUi();
          renderVideoGrid();
          updatePresentationStage();
          startMeetingTimer();

          if (state.relayMode) {
            closeAllRtcPeers();
            startRelayPublishers();
          } else {
            for (const p of room.peers || []) {
              if (p.peerId !== state.selfPeerId) {
                createRtcPeer(p.peerId, state.selfPeerId < p.peerId);
              }
            }
          }
          break;
        }

        case "room:mode": {
          setRelayMode(Boolean(msg.relayMode), Number(msg.maxParticipants) || 100);
          break;
        }

        case "relay:demand": {
          state.videoNeeded = Boolean(msg.videoNeeded);
          break;
        }

        case "peer:joined": {
          const peer = msg.peer;
          if (!peer) return;
          state.peers.set(peer.peerId, peer);
          scheduleParticipantsRender();
          scheduleGridRender();
          updateDockButtons();
          if (peer.peerId !== state.selfPeerId) {
            if (!state.relayMode) {
              createRtcPeer(peer.peerId, state.selfPeerId < peer.peerId);
            }
            const now = Date.now();
            if (now - state.lastJoinToastTs < 1500) {
              state.joinToastBurst += 1;
            } else {
              state.joinToastBurst = 0;
            }
            state.lastJoinToastTs = now;
            if (state.joinToastBurst < 2) {
              showToast(`${peer.name} joined the classroom.`);
            }
          }
          break;
        }

        case "peer:speaking": {
          const peer = state.peers.get(msg.peerId);
          if (peer) {
            peer.speaking = Boolean(msg.speaking);
            const tile = videoGrid?.querySelector(`[data-peer-tile="${peer.peerId}"]`);
            if (tile) tile.classList.toggle("is-speaking", peer.speaking);
          }
          break;
        }

        case "peer:updated": {
          const peer = msg.peer;
          if (!peer) return;
          state.peers.set(peer.peerId, peer);
          scheduleParticipantsRender();
          scheduleGridRender();
          updatePresentationStage();
          break;
        }

        case "peers:updated": {
          const list = Array.isArray(msg.peers) ? msg.peers : [];
          list.forEach((p) => {
            if (p?.peerId) state.peers.set(p.peerId, p);
          });
          scheduleParticipantsRender();
          scheduleGridRender();
          updatePresentationStage();
          break;
        }

        case "peer:left": {
          const peerId = msg.peerId;
          const leftPeer = state.peers.get(peerId);
          state.peers.delete(peerId);
          state.remoteAudioChannels.delete(peerId);
          state.videoDecodePending.delete(peerId);
          closeRtcPeer(peerId);
          if (state.spotlightPeerId === peerId) state.spotlightPeerId = null;
          scheduleParticipantsRender();
          scheduleGridRender();
          updatePresentationStage();
          updateDockButtons();
          if (leftPeer && state.peers.size < 25) showToast(`${leftPeer.name} left the class.`);
          break;
        }

        case "waiting:update": {
          state.waiting = Array.isArray(msg.waiting) ? msg.waiting : [];
          renderParticipantsList();
          updateDockButtons();
          if (state.waiting.length > 0 && state.role === "host") {
            showToast(`${state.waiting[0].name} is in the Waiting Room.`);
          }
          break;
        }

        case "webrtc:offer":
        case "webrtc:answer":
        case "webrtc:ice":
          handleWebRtcSignal(msg);
          break;

        case "host:force-mute": {
          if (state.audioOn) {
            state.audioOn = false;
            applyTrackEnabledState();
            showToast("The teacher muted your microphone.");
          }
          break;
        }

        case "host:set-media": {
          const wantEnableAudio = msg.audioOn === true && !state.localStream?.getAudioTracks().length;
          const wantEnableVideo = msg.videoOn === true && !state.localStream?.getVideoTracks().length;

          if (wantEnableAudio || wantEnableVideo) {
            requestMediaDirectly(selectMicDevice?.value || "", selectCamDevice?.value || "", {
              requestAudio: wantEnableAudio,
              requestVideo: wantEnableVideo,
              forceEnable: true
            }).then(() => {
              state.audioOn = msg.audioOn === false ? false : Boolean(state.localStream?.getAudioTracks().length && (msg.audioOn === true || state.audioOn));
              state.videoOn = msg.videoOn === false ? false : Boolean(state.localStream?.getVideoTracks().length && (msg.videoOn === true || state.videoOn));
              applyTrackEnabledState();
              sendWs({ type: "media:state", audioOn: state.audioOn, videoOn: state.videoOn });
              syncSelfPeerInfo();
              if ((wantEnableAudio && !state.audioOn) || (wantEnableVideo && !state.videoOn)) {
                showToast("Teacher requested your mic/camera — click Unmute or Start Video below to allow.");
              } else {
                showToast("Teacher enabled your mic/camera.");
              }
            });
          } else {
            if (typeof msg.audioOn === "boolean") state.audioOn = msg.audioOn;
            if (typeof msg.videoOn === "boolean") state.videoOn = msg.videoOn;
            applyTrackEnabledState();
            sendWs({ type: "media:state", audioOn: state.audioOn, videoOn: state.videoOn });
            syncSelfPeerInfo();

            const changedParts = [];
            if (typeof msg.audioOn === "boolean") changedParts.push(msg.audioOn ? "mic ON" : "mic muted");
            if (typeof msg.videoOn === "boolean") changedParts.push(msg.videoOn ? "camera ON" : "camera OFF");
            if (changedParts.length) {
              showToast(`Teacher set your ${changedParts.join(" & ")}.`);
            }
          }
          break;
        }

        case "room:settings": {
          state.spotlightPeerId = msg.spotlightPeerId || null;
          state.locked = Boolean(msg.locked);
          state.waitingRoomEnabled = Boolean(msg.waitingRoomEnabled);
          state.recording = Boolean(msg.recording);
          updateHeaderBadges();
          renderParticipantsList();
          renderVideoGrid();
          break;
        }

        case "reaction:burst": {
          triggerReactionOnTile(msg.peerId, msg.emoji);
          break;
        }

        case "chat:message": {
          const m = msg.message;
          if (!m || state.chat.some((x) => x.id === m.id)) break;
          state.chat.push(m);
          if (!state.sidebarOpen || state.sideTab !== "chat") {
            state.unreadChat += 1;
            updateDockButtons();
          }
          renderChatMessages();
          break;
        }

        case "stage:updated": {
          state.stageMode = msg.stageMode || "video";
          updatePresentationStage();
          updateDockButtons();
          break;
        }

        case "lesson:updated": {
          state.sharedLesson = msg.sharedLesson || null;
          state.stageMode = msg.stageMode || "video";
          updatePresentationStage();
          updateDockButtons();
          if (state.sharedLesson) {
            showToast(`Teacher projected: ${state.sharedLesson.title}`);
          }
          break;
        }

        case "poll:updated": {
          state.activePoll = msg.poll || null;
          renderPollUi();
          if (state.activePoll && !state.activePoll.closed && (!state.sidebarOpen || state.sideTab !== "teach")) {
            if (floatingPollBanner) floatingPollBanner.hidden = false;
            if (floatingPollQuestion) floatingPollQuestion.textContent = state.activePoll.question;
          }
          break;
        }

        case "room:rejected": {
          const isFull = msg.code === "ROOM_FULL";
          const heading = isFull ? "Room is full" : "Unable to join room";
          const reason = msg.reason || (isFull ? `Room is full (maximum ${state.maxParticipants} participants allowed).` : "You could not join this classroom.");
          showToast(heading);
          leaveSessionCleanly(false, reason, heading);
          break;
        }

        case "room:ended": {
          leaveSessionCleanly(false, msg.reason || "Session ended.", "Classroom Session Ended");
          break;
        }

        default:
          break;
      }
    }

    // =========================================================
    // RENDERING: HEADER, VIDEO GRID, PARTICIPANTS, CHAT, STAGE
    // =========================================================
    function setupHostUiVisibility() {
      const isHost = state.role === "host";
      const btnSec = $id("btnDockSecurity");
      const tabSec = $id("tabSecurityBtn");
      const btnLeave = $id("btnLeaveOrEnd");
      if (btnSec) btnSec.hidden = !isHost;
      if (tabSec) tabSec.hidden = !isHost;
      if (hostParticipantBar) hostParticipantBar.hidden = !isHost;
      if (hostTeachTools) hostTeachTools.hidden = !isHost;
      if (studentTeachNotice) studentTeachNotice.hidden = isHost;
      if (btnCloseLessonStage) btnCloseLessonStage.hidden = !isHost;
      if (btnClosePoll) btnClosePoll.hidden = !isHost;
      if (btnLeave) btnLeave.textContent = isHost ? "End / Leave" : "Leave";
    }

    function updateHeaderBadges() {
      const topTitle = $id("topRoomTitle");
      const topCode = $id("topRoomCode");
      const infoCode = $id("infoRoomCode");
      const infoHost = $id("infoHostName");
      const infoUrl = $id("infoInviteUrl");
      const recInd = $id("recIndicator");
      const lockInd = $id("lockIndicator");

      if (topTitle) topTitle.textContent = state.roomTitle;
      if (topCode) topCode.textContent = state.roomCode;
      if (infoCode) infoCode.textContent = state.roomCode;
      if (infoHost) infoHost.textContent = state.hostName || "S+ Teacher";
      if (infoUrl) infoUrl.value = getStudentInviteUrl();
      if (recInd) recInd.hidden = !state.recording;
      if (lockInd) lockInd.hidden = !state.locked;

      const chkLock = $id("chkLockRoom");
      const chkWait = $id("chkWaitingRoom");
      if (chkLock) chkLock.checked = state.locked;
      if (chkWait) chkWait.checked = state.waitingRoomEnabled;
    }

    function updateDockButtons() {
      const btnAudio = $id("btnToggleAudio");
      const btnVideo = $id("btnToggleVideo");
      const btnScreen = $id("btnToggleScreen");
      const btnRec = $id("btnToggleRecord");
      const btnHand = $id("btnToggleHand");

      if (btnAudio) {
        btnAudio.classList.toggle("is-off", !state.audioOn);
        const icon = $id("dockAudioIcon");
        const lbl = $id("dockAudioLbl");
        if (icon) icon.textContent = state.audioOn ? "🎙️" : "🔇";
        if (lbl) lbl.textContent = state.audioOn ? "Mute" : "Unmute";
      }

      if (btnVideo) {
        btnVideo.classList.toggle("is-off", !state.videoOn);
        const icon = $id("dockVideoIcon");
        const lbl = $id("dockVideoLbl");
        if (icon) icon.textContent = state.videoOn ? "📹" : "🚫";
        if (lbl) lbl.textContent = state.videoOn ? "Stop Video" : "Start Video";
      }

      if (btnScreen) {
        btnScreen.classList.toggle("is-active", state.screenSharing);
        const lbl = $id("dockScreenLbl");
        if (lbl) lbl.textContent = state.screenSharing ? "Stop Share" : "Share Screen";
      }

      if (btnRec) {
        btnRec.classList.toggle("is-active", state.recording);
        const lbl = $id("dockRecordLbl");
        if (lbl) lbl.textContent = state.recording ? "Stop Rec" : "Record";
      }

      if (btnHand) {
        btnHand.textContent = state.handRaised ? "✋ Lower Hand" : "✋ Raise Hand";
      }

      const partBadge = $id("participantsCountBadge");
      const waitBadge = $id("waitingCountBadge");
      const chatBadge = $id("chatUnreadBadge");
      if (partBadge) partBadge.textContent = String(Math.max(1, state.peers.size));
      if (waitBadge) {
        waitBadge.hidden = !(state.role === "host" && state.waiting.length > 0);
        waitBadge.textContent = String(state.waiting.length);
      }
      if (chatBadge) {
        chatBadge.hidden = state.unreadChat <= 0;
        chatBadge.textContent = String(state.unreadChat);
      }
    }

    function startMeetingTimer() {
      clearInterval(state.timerInterval);
      const el = $id("meetingTimer");
      const update = () => {
        if (!state.startedAt || !el || state.destroyed) return;
        const secs = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
        const h = Math.floor(secs / 3600);
        const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
        const s = String(secs % 60).padStart(2, "0");
        el.textContent = h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
      };
      update();
      state.timerInterval = setInterval(update, 1000);
    }

    function renderVideoGrid() {
      if (!videoGrid) return;
      const allPeers = Array.from(state.peers.values());
      const hasPresentation = stagePresentationArea ? !stagePresentationArea.hidden : false;

      const ordered = [...allPeers].sort((a, b) => {
        if (a.peerId === state.spotlightPeerId) return -1;
        if (b.peerId === state.spotlightPeerId) return 1;
        if (a.role === "host" && b.role !== "host") return -1;
        if (b.role === "host" && a.role !== "host") return 1;
        return (a.joinedAt || 0) - (b.joinedAt || 0);
      });

      let visiblePeers = ordered;
      let totalPages = 1;
      let rangeLabel = `Showing ${ordered.length} of ${ordered.length}`;

      if (ordered.length > state.pageSize) {
        const pinned = ordered.filter((p) => p.peerId === state.spotlightPeerId || p.role === "host").slice(0, 2);
        const pinnedSet = new Set(pinned.map((p) => p.peerId));
        const rest = ordered.filter((p) => !pinnedSet.has(p.peerId));
        const perPage = Math.max(4, state.pageSize - pinned.length);
        totalPages = Math.max(1, Math.ceil(rest.length / perPage));
        if (state.currentPage >= totalPages) state.currentPage = totalPages - 1;
        if (state.currentPage < 0) state.currentPage = 0;
        const startIdx = state.currentPage * perPage;
        const slice = rest.slice(startIdx, startIdx + perPage);
        visiblePeers = [...pinned, ...slice];
        const shownStart = rest.length ? startIdx + 1 : 0;
        const shownEnd = startIdx + slice.length;
        rangeLabel = `Page ${state.currentPage + 1} (${shownStart}–${shownEnd} + host · ${ordered.length} total)`;
      } else {
        state.currentPage = 0;
      }

      if (videoPaginationBar) {
        videoPaginationBar.hidden = totalPages <= 1 && !state.relayMode;
      }
      if (relayModeBadge) relayModeBadge.hidden = !state.relayMode;
      if (galleryCountInfo) galleryCountInfo.textContent = rangeLabel;
      if (galleryPageLabel) galleryPageLabel.textContent = `Page ${state.currentPage + 1} / ${totalPages}`;
      if (btnPagePrev) btnPagePrev.disabled = state.currentPage <= 0;
      if (btnPageNext) btnPageNext.disabled = state.currentPage >= totalPages - 1;

      if (state.relayMode && state.joined) {
        const subIds = visiblePeers.map((p) => p.peerId).filter((id) => id !== state.selfPeerId);
        const sig = subIds.join(",");
        if (sig !== state.lastSubSignature) {
          state.lastSubSignature = sig;
          sendWs({ type: "relay:subscribe", peerIds: subIds });
        }
      }

      videoGrid.classList.toggle("is-single", !hasPresentation && visiblePeers.length <= 1);
      videoGrid.classList.toggle("is-filmstrip", hasPresentation);
      videoGrid.classList.toggle("is-speaker-mode", !hasPresentation && state.layout === "speaker");

      const seenIds = new Set();

      visiblePeers.forEach((peer) => {
        seenIds.add(peer.peerId);
        const isSelf = peer.peerId === state.selfPeerId;
        let tile = videoGrid.querySelector(`[data-peer-tile="${peer.peerId}"]`);
        if (!tile) {
          tile = document.createElement("div");
          tile.className = "lc-tile";
          tile.dataset.peerTile = peer.peerId;
          tile.innerHTML = `
            <video autoplay playsinline ${isSelf ? "muted" : ""}></video>
            <canvas class="lc-tile-canvas" width="240" height="135" hidden></canvas>
            <div class="lc-tile-avatar">
              <div class="lc-tile-avatar-badge"></div>
            </div>
            <div class="lc-hand-pill" hidden>✋ Hand Raised</div>
            <div class="lc-tile-footer">
              <div class="lc-tile-nameplate">
                <span class="lc-tile-mic">🎙️</span>
                <span class="lc-tile-name"></span>
                <span class="lc-role-tag" hidden>HOST</span>
              </div>
              <button type="button" class="lc-pin-btn" data-pin-peer="${escapeHtml(peer.peerId)}">Pin</button>
            </div>
          `;
          videoGrid.appendChild(tile);
        }

        tile.classList.toggle("is-self", isSelf);
        tile.classList.toggle("is-speaking", Boolean(peer.speaking));
        tile.classList.toggle("is-spotlight", peer.peerId === state.spotlightPeerId);

        const videoEl = tile.querySelector("video");
        const canvasEl = tile.querySelector("canvas.lc-tile-canvas");
        const avatarEl = tile.querySelector(".lc-tile-avatar");
        const badgeEl = tile.querySelector(".lc-tile-avatar-badge");
        const nameEl = tile.querySelector(".lc-tile-name");
        const roleEl = tile.querySelector(".lc-role-tag");
        const micEl = tile.querySelector(".lc-tile-mic");
        const handEl = tile.querySelector(".lc-hand-pill");
        const pinBtn = tile.querySelector(".lc-pin-btn");

        badgeEl.textContent = getInitials(peer.name);
        nameEl.textContent = isSelf ? `${peer.name} (You)` : peer.name;
        roleEl.hidden = peer.role !== "host";
        micEl.textContent = peer.audioOn ? "🎙️" : "🔇";
        handEl.hidden = !peer.handRaised;
        if (pinBtn) {
          pinBtn.hidden = state.role !== "host";
          pinBtn.textContent = state.spotlightPeerId === peer.peerId ? "Unpin" : "Spotlight";
        }

        if (state.relayMode && !isSelf) {
          if (videoEl.srcObject) videoEl.srcObject = null;
          videoEl.hidden = true;
          if (peer.videoOn) {
            if (canvasEl) canvasEl.hidden = false;
            avatarEl.hidden = true;
          } else {
            if (canvasEl) canvasEl.hidden = true;
            avatarEl.hidden = false;
          }
        } else {
          if (canvasEl) canvasEl.hidden = true;
          const stream = isSelf ? state.localStream : state.remoteStreams.get(peer.peerId);
          const showVideo = Boolean(stream && stream.getVideoTracks().length > 0 && peer.videoOn);
          if (stream && videoEl.srcObject !== stream) {
            videoEl.srcObject = stream;
          } else if (!stream && videoEl.srcObject) {
            videoEl.srcObject = null;
          }
          if (showVideo) {
            videoEl.hidden = false;
            avatarEl.hidden = true;
            videoEl.play?.().catch(() => {});
          } else {
            // Keep remote video element un-hidden underneath avatar so audio track playback never suspends
            videoEl.hidden = isSelf || !stream;
            avatarEl.hidden = false;
            if (!isSelf && stream) {
              videoEl.play?.().catch(() => {});
            }
          }
        }
      });

      videoGrid.querySelectorAll("[data-peer-tile]").forEach((tile) => {
        if (!seenIds.has(tile.dataset.peerTile)) {
          tile.remove();
        }
      });
    }

    function updatePresentationStage() {
      if (!stagePresentationArea || !stageColumn) return;
      const allPeers = Array.from(state.peers.values());
      const sharer = allPeers.find((p) => p.screenSharing);

      const showScreen = Boolean(sharer);
      const showLesson = !showScreen && state.stageMode === "lesson" && Boolean(state.sharedLesson);
      const anyPresentation = showScreen || showLesson;

      stagePresentationArea.hidden = !anyPresentation;
      stageColumn.classList.toggle("has-presentation", anyPresentation);

      if (screenShareStage) screenShareStage.hidden = !showScreen;
      if (lessonStage) lessonStage.hidden = !showLesson;

      if (showScreen && sharer) {
        const isSelfSharing = sharer.peerId === state.selfPeerId;
        if (screenShareLabel) {
          screenShareLabel.textContent = isSelfSharing ? "🖥️ You are sharing your screen" : `🖥️ ${sharer.name} is sharing screen`;
        }
        if (btnStopScreenStage) btnStopScreenStage.hidden = !isSelfSharing;

        if (state.relayMode && !isSelfSharing) {
          if (screenShareVideo) {
            screenShareVideo.hidden = true;
            screenShareVideo.srcObject = null;
          }
          if (screenShareRelayCanvas) screenShareRelayCanvas.hidden = false;
        } else {
          if (screenShareRelayCanvas) screenShareRelayCanvas.hidden = true;
          if (screenShareVideo) {
            screenShareVideo.hidden = false;
            const stream = isSelfSharing ? state.screenStream : state.remoteStreams.get(sharer.peerId);
            if (stream && screenShareVideo.srcObject !== stream) {
              screenShareVideo.srcObject = stream;
            }
            screenShareVideo.play?.().catch(() => {});
          }
        }
      } else {
        if (screenShareVideo) screenShareVideo.srcObject = null;
        if (screenShareRelayCanvas) screenShareRelayCanvas.hidden = true;
      }

      if (showLesson && state.sharedLesson) {
        renderLessonStage(state.sharedLesson);
      }

      renderVideoGrid();
    }

    function renderLessonStage(lesson) {
      if (stageLessonBadge) {
        stageLessonBadge.textContent = `${lesson.level || "B1"}${lesson.track ? ` · ${lesson.track}` : ""}`;
      }
      if (stageLessonTitle) stageLessonTitle.textContent = lesson.title || "S+ Live Lesson";
      if (stageLessonNotes) {
        stageLessonNotes.textContent = "";
        stageLessonNotes.hidden = true;
      }

      let orderedHtml = "";
      if (Array.isArray(lesson.customSteps) && lesson.customSteps.length > 0) {
        let exGlobalIdx = 0;
        let stepNum = 0;
        orderedHtml = lesson.customSteps
          .map((s) => {
            if (s.kind === "rules" && ((s.rulesFormula || "").trim() || (s.rulesText || "").trim())) {
              stepNum += 1;
              return `
                <div class="lc-stage-ex-card" style="border-left:4px solid #38bdf8;flex-direction:column;align-items:stretch;">
                  <div class="lc-stage-ex-type" style="color:#0284c7;">Step ${stepNum} · Rules &amp; Form</div>
                  ${s.rulesFormula ? `<div style="font-weight:800;color:#0369a1;background:#ddf4ff;padding:6px 10px;border-radius:8px;margin-top:4px;">${escapeHtml(s.rulesFormula)}</div>` : ""}
                  ${s.rulesText ? `<div class="lc-stage-ex-prompt" style="margin-top:6px;white-space:pre-line;">${escapeHtml(s.rulesText)}</div>` : ""}
                </div>
              `;
            }
            if (s.kind === "examples" && Array.isArray(s.examples) && s.examples.length) {
              stepNum += 1;
              return `
                <div class="lc-stage-ex-card" style="border-left:4px solid #a855f7;flex-direction:column;align-items:stretch;">
                  <div class="lc-stage-ex-type" style="color:#7e22ce;">Step ${stepNum} · Examples</div>
                  <div style="display:grid;gap:6px;margin-top:6px;">
                    ${s.examples.map((exm, i) => `
                      <div style="font-size:13.5px;">
                        <strong>${i + 1}. ${escapeHtml(exm.sentence)}</strong>
                        ${exm.note ? `<div style="font-size:12px;color:#64748b;">${escapeHtml(exm.note)}</div>` : ""}
                      </div>
                    `).join("")}
                  </div>
                </div>
              `;
            }
            if (s.kind === "exercises" && Array.isArray(s.exercises) && s.exercises.length) {
              stepNum += 1;
              return s.exercises.map((ex) => {
                const idx = exGlobalIdx;
                exGlobalIdx += 1;
                const canPoll = state.role === "host" && (ex.type === "Multiple Choice" || ex.type === "Fill in the Blank");
                return `
                  <div class="lc-stage-ex-card">
                    <div>
                      <div class="lc-stage-ex-type">Step ${stepNum} · ${escapeHtml(ex.type)}</div>
                      <div class="lc-stage-ex-prompt">${escapeHtml(ex.prompt)}</div>
                    </div>
                    ${canPoll ? `<button type="button" class="lc-btn-sm" data-launch-ex-poll="${idx}">Launch Live Poll</button>` : ""}
                  </div>
                `;
              }).join("");
            }
            return "";
          })
          .join("");
      } else {
        const rulesHtml = (lesson.rulesFormula || lesson.rulesText)
          ? `
            <div class="lc-stage-ex-card" style="border-left:4px solid #38bdf8;flex-direction:column;align-items:stretch;">
              <div class="lc-stage-ex-type" style="color:#0284c7;">Step 1 · Rules &amp; Form</div>
              ${lesson.rulesFormula ? `<div style="font-weight:800;color:#0369a1;background:#ddf4ff;padding:6px 10px;border-radius:8px;margin-top:4px;">${escapeHtml(lesson.rulesFormula)}</div>` : ""}
              ${lesson.rulesText ? `<div class="lc-stage-ex-prompt" style="margin-top:6px;white-space:pre-line;">${escapeHtml(lesson.rulesText)}</div>` : ""}
            </div>
          `
          : "";

        const examplesList = Array.isArray(lesson.examples) ? lesson.examples : [];
        const examplesHtml = examplesList.length
          ? `
            <div class="lc-stage-ex-card" style="border-left:4px solid #a855f7;flex-direction:column;align-items:stretch;">
              <div class="lc-stage-ex-type" style="color:#7e22ce;">Step 2 · Examples</div>
              <div style="display:grid;gap:6px;margin-top:6px;">
                ${examplesList.map((exm, i) => `
                  <div style="font-size:13.5px;">
                    <strong>${i + 1}. ${escapeHtml(exm.sentence)}</strong>
                    ${exm.note ? `<div style="font-size:12px;color:#64748b;">${escapeHtml(exm.note)}</div>` : ""}
                  </div>
                `).join("")}
              </div>
            </div>
          `
          : "";

        const exercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
        const exHtml = exercises
          .map((ex, idx) => {
            const canPoll = state.role === "host" && (ex.type === "Multiple Choice" || ex.type === "Fill in the Blank");
            return `
              <div class="lc-stage-ex-card">
                <div>
                  <div class="lc-stage-ex-type">${escapeHtml(ex.type)}</div>
                  <div class="lc-stage-ex-prompt">${escapeHtml(ex.prompt)}</div>
                </div>
                ${canPoll ? `<button type="button" class="lc-btn-sm" data-launch-ex-poll="${idx}">Launch Live Poll</button>` : ""}
              </div>
            `;
          })
          .join("");

        orderedHtml = `${rulesHtml}${examplesHtml}${exHtml}`;
      }

      if (stageLessonExercises) {
        stageLessonExercises.innerHTML =
          orderedHtml ||
          `<div class="lc-muted-text" style="color:#64748b;">Use live chat or spoken practice to work through this topic.</div>`;
      }
    }

    function renderParticipantsList() {
      if (!participantsList) return;
      const isHost = state.role === "host";
      if (waitingQueueSection) waitingQueueSection.hidden = !(isHost && state.waiting.length > 0);
      if (waitingQueueCount) waitingQueueCount.textContent = String(state.waiting.length);
      if (waitingQueueList) {
        waitingQueueList.innerHTML = state.waiting
          .map(
            (w) => `
          <div class="lc-waiting-row">
            <span>${escapeHtml(w.name)}</span>
            <div class="lc-part-actions">
              <button type="button" class="lc-btn-xs" data-admit-peer="${escapeHtml(w.peerId)}">Admit</button>
              <button type="button" class="lc-btn-xs" data-deny-peer="${escapeHtml(w.peerId)}">Deny</button>
            </div>
          </div>
        `
          )
          .join("");
      }

      const peers = Array.from(state.peers.values());
      if (participantsCapacityLabel) {
        participantsCapacityLabel.textContent = `${peers.length} / ${state.maxParticipants}`;
      }
      const query = state.participantFilter.trim().toLowerCase();
      const filteredPeers = query
        ? peers.filter((p) => String(p.name || "").toLowerCase().includes(query))
        : peers;

      participantsList.innerHTML = filteredPeers
        .map((p) => {
          const isSelf = p.peerId === state.selfPeerId;
          return `
            <div class="lc-participant-row">
              <div>
                <strong>${escapeHtml(p.name)}</strong>${isSelf ? " (You)" : ""}
                ${p.role === "host" ? `<span class="lc-role-tag" style="margin-left:5px;">Host</span>` : ""}
                ${p.handRaised ? `<span title="Hand raised"> ✋</span>` : ""}
              </div>
              <div class="lc-part-actions">
                <span>${p.audioOn ? "🎙️" : "🔇"}</span>
                <span>${p.videoOn ? "📹" : "🚫"}</span>
                ${
                  isHost && !isSelf
                    ? `
                  <button type="button" class="lc-btn-xs ${p.audioOn ? "is-on" : ""}" data-host-toggle-mic="${escapeHtml(p.peerId)}" data-next="${!p.audioOn}" title="${p.audioOn ? "Mute participant mic" : "Turn on participant mic"}">${p.audioOn ? "Mute Mic" : "Mic On"}</button>
                  <button type="button" class="lc-btn-xs ${p.videoOn ? "is-on" : ""}" data-host-toggle-cam="${escapeHtml(p.peerId)}" data-next="${!p.videoOn}" title="${p.videoOn ? "Turn off participant camera" : "Turn on participant camera"}">${p.videoOn ? "Cam Off" : "Cam On"}</button>
                  <button type="button" class="lc-btn-xs" data-remove-peer="${escapeHtml(p.peerId)}" title="Remove">×</button>
                `
                    : ""
                }
              </div>
            </div>
          `;
        })
        .join("") || `<div class="lc-muted-text" style="text-align:center;margin-top:12px;">No matching participants.</div>`;

      if (chatTargetSelect) {
        const prevVal = chatTargetSelect.value;
        const otherPeers = peers.filter((p) => p.peerId !== state.selfPeerId);
        chatTargetSelect.innerHTML =
          `<option value="">Everyone</option>` +
          otherPeers.map((p) => `<option value="${escapeHtml(p.peerId)}">${escapeHtml(p.name)} (DM)</option>`).join("");
        if (otherPeers.some((p) => p.peerId === prevVal)) {
          chatTargetSelect.value = prevVal;
        }
      }
    }

    function renderChatMessages() {
      if (!chatMessages) return;
      if (!state.chat.length) {
        chatMessages.innerHTML = `<div class="lc-muted-text" style="text-align:center;margin-top:20px;">Say hello to the class! Messages sync in real time.</div>`;
        return;
      }
      chatMessages.innerHTML = state.chat
        .map((m) => {
          const timeStr = new Date(m.ts || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          const dmTag = m.targetPeerId ? ` · Private DM` : "";
          return `
            <div class="lc-chat-msg ${m.targetPeerId ? "is-dm" : ""}">
              <div class="lc-chat-meta">
                <span><strong>${escapeHtml(m.fromName)}</strong>${m.fromRole === "host" ? " (Host)" : ""}${dmTag}</span>
                <span>${escapeHtml(timeStr)}</span>
              </div>
              <div>${escapeHtml(m.text)}</div>
            </div>
          `;
        })
        .join("");
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function renderPollUi() {
      const poll = state.activePoll;
      if (!poll) {
        if (activePollCard) activePollCard.hidden = true;
        if (floatingPollBanner) floatingPollBanner.hidden = true;
        return;
      }
      if (activePollCard) activePollCard.hidden = false;
      if (pollQuestionDisplay) pollQuestionDisplay.textContent = poll.question;
      const votesMap = poll.votes || {};
      const totalVotes = Object.keys(votesMap).length;
      const myVote = votesMap[state.selfPeerId];

      if (pollOptionsDisplay) {
        pollOptionsDisplay.innerHTML = poll.options
          .map((opt) => {
            const count = Object.values(votesMap).filter((v) => v === opt.idx).length;
            const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
            const isVoted = myVote === opt.idx;
            const isCorrectReveal = poll.closed && poll.correctIdx === opt.idx;
            return `
              <button type="button" class="lc-poll-opt-btn ${isVoted ? "is-voted" : ""}" data-vote-idx="${opt.idx}" ${poll.closed ? "disabled" : ""}>
                <div class="lc-poll-opt-bar" style="width:${pct}%"></div>
                <span>${isCorrectReveal ? "✅ " : ""}${escapeHtml(opt.text)}</span>
                <span>${pct}% (${count})</span>
              </button>
            `;
          })
          .join("");
      }

      if (pollMetaDisplay) {
        pollMetaDisplay.textContent = poll.closed
          ? `Poll closed · ${totalVotes} total vote${totalVotes === 1 ? "" : "s"}`
          : `Live · ${totalVotes} vote${totalVotes === 1 ? "" : "s"} recorded`;
      }
    }

    function triggerReactionOnTile(peerId, emoji) {
      const tile = videoGrid?.querySelector(`[data-peer-tile="${peerId}"]`);
      if (!tile) return;
      const el = document.createElement("div");
      el.className = "lc-reaction-float";
      el.textContent = emoji;
      tile.appendChild(el);
      setTimeout(() => el.remove(), 2200);
    }

    function openSidebarTab(tabName) {
      state.sideTab = tabName;
      state.sidebarOpen = true;
      if (classroomSidePanel) classroomSidePanel.hidden = false;
      if (tabName === "chat") {
        state.unreadChat = 0;
        updateDockButtons();
      }
      $all("[data-side-tab]").forEach((b) => {
        b.classList.toggle("active", b.dataset.sideTab === tabName);
      });
      $all("[data-side-panel]").forEach((p) => {
        p.hidden = p.dataset.sidePanel !== tabName;
      });
    }

    // =========================================================
    // LEAVE / EXIT / UNMOUNT HANDLING
    // =========================================================
    function leaveSessionCleanly(endForAll = false, reasonText = "You left the live classroom.", headingText = "") {
      state.intentionallyLeft = true;
      clearInterval(state.timerInterval);
      clearInterval(state.sbHeartbeatTimer);
      clearTimeout(state.wsReconnectTimer);
      clearTimeout(state.gridRenderTimer);
      clearTimeout(state.participantsRenderTimer);
      state.gridRenderTimer = null;
      state.participantsRenderTimer = null;

      if (endForAll && state.role === "host") {
        sendWs({ type: "host:end" });
      }
      stopRelayMedia();
      state.relayMode = false;
      if (state.ws) {
        try {
          state.ws.close();
        } catch {}
        state.ws = null;
      }
      closeAllRtcPeers();
      if (state.screenStream) {
        state.screenStream.getTracks().forEach((t) => t.stop());
        state.screenStream = null;
      }
      if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
        try {
          state.mediaRecorder.stop();
        } catch {}
      }

      state.joined = false;
      if (meetingRoomView) meetingRoomView.hidden = true;
      if (waitingRoomView) waitingRoomView.hidden = true;
      if (greenRoomView) greenRoomView.hidden = true;
      if (endedRoomView) endedRoomView.hidden = false;
      const titleEl = $id("endedTitle");
      const msgEl = $id("endedMessage");
      if (titleEl) {
        titleEl.textContent = headingText || (endForAll ? "Class Ended for All" : "Classroom Session Ended");
      }
      if (msgEl) msgEl.textContent = reasonText;
    }

    function exitToPortal() {
      if (onCloseCallback) {
        onCloseCallback();
      } else if (window.self !== window.top && window.parent) {
        window.parent.postMessage({ type: "splus:live-classroom-closed", roomCode: state.roomCode }, "*");
      } else {
        window.location.href = state.role === "host" ? "admin.html" : "student.html";
      }
    }

    function populateHostLessonDropdown() {
      state.availableLessons = loadLessonsFromStorage();
      if (!hostLessonSelect) return;
      if (!state.availableLessons.length) {
        hostLessonSelect.innerHTML = `<option value="">Open Lessons Library in Admin first</option>`;
        return;
      }
      hostLessonSelect.innerHTML = state.availableLessons
        .map((l) => `<option value="${escapeHtml(l.id)}">[${escapeHtml(l.level || "B1")}] ${escapeHtml(l.title)}</option>`)
        .join("");
      if (initialLessonId) {
        hostLessonSelect.value = initialLessonId;
      }
    }

    function bindAllEvents() {
      inputDisplayName?.addEventListener("input", () => {
        state.name = inputDisplayName.value.trim() || "Participant";
        if (previewAvatarInitials) previewAvatarInitials.textContent = getInitials(state.name);
        updateDirectRoomLink();
      });

      selectRole?.addEventListener("change", () => {
        state.role = (staffHostAuthorized && selectRole.value === "host") ? "host" : "student";
        if (!staffHostAuthorized && selectRole) selectRole.value = "student";
        updatePrejoinMediaUi();
        updateDirectRoomLink();
      });

      inputRoomCode?.addEventListener("input", () => {
        const clean = sanitizeRoomCode(inputRoomCode.value);
        state.roomCode = clean || (staffHostAuthorized ? "SPLUS-LIVE" : "");
        if (grRoomCodeBadge) grRoomCodeBadge.textContent = state.roomCode || "ENTER CODE";
        updateDirectRoomLink();
      });

      btnRandomizeRoomCode?.addEventListener("click", () => {
        if (!staffHostAuthorized) {
          showToast("Only the owner and teachers can generate random room codes.");
          return;
        }
        const nextCode = generateRandomRoomCode();
        state.roomCode = nextCode;
        if (inputRoomCode) inputRoomCode.value = nextCode;
        if (grRoomCodeBadge) grRoomCodeBadge.textContent = nextCode;
        if (!initialTitle || state.roomTitle.startsWith("S+ Live Class")) {
          state.roomTitle = `S+ Live Class · ${nextCode}`;
          if (grRoomTitle) grRoomTitle.textContent = state.roomTitle;
        }
        const infoCode = $id("infoRoomCode");
        if (infoCode) infoCode.textContent = nextCode;
        updateDirectRoomLink();
        showToast(`Room code changed to ${nextCode}`);
      });

      // Request audio and video directly from click handler with zero prior await
      $id("btnRetryMedia")?.addEventListener("click", () => {
        requestMediaDirectly(selectMicDevice?.value || "", selectCamDevice?.value || "", {
          requestAudio: true,
          requestVideo: true,
          enableAudio: true,
          enableVideo: true,
          forceEnable: true
        });
      });

      selectMicDevice?.addEventListener("change", () => {
        requestMediaDirectly(selectMicDevice.value, "", {
          requestAudio: true,
          requestVideo: false,
          forceEnable: true
        });
      });

      selectCamDevice?.addEventListener("change", () => {
        requestMediaDirectly("", selectCamDevice.value, {
          requestAudio: false,
          requestVideo: true,
          forceEnable: true
        });
      });

      btnPreAudio?.addEventListener("click", toggleAudio);
      btnPreVideo?.addEventListener("click", toggleVideo);
      btnCopyPrejoinLink?.addEventListener("click", copyInviteLink);
      $id("btnCopyInviteTop")?.addEventListener("click", copyInviteLink);
      $id("btnInfoCopyUrl")?.addEventListener("click", copyInviteLink);

      $id("btnJoinRoom")?.addEventListener("click", () => {
        const enteredCode = sanitizeRoomCode(inputRoomCode?.value);
        if (!enteredCode && !staffHostAuthorized) {
          showToast("Please enter the room code shared by your teacher.");
          inputRoomCode?.focus();
          return;
        }
        ensureAudioPlaybackCtx();
        state.role = (staffHostAuthorized && selectRole?.value === "host") ? "host" : "student";
        state.name = inputDisplayName?.value.trim() || (state.role === "host" ? "Chihab (Teacher)" : "Student");
        state.roomCode = enteredCode || (staffHostAuthorized ? "SPLUS-LIVE" : "");
        if (grRoomCodeBadge) grRoomCodeBadge.textContent = state.roomCode || "ENTER CODE";
        state.intentionallyLeft = false;
        connectAndJoin();
      });

      btnPagePrev?.addEventListener("click", () => {
        if (state.currentPage > 0) {
          state.currentPage -= 1;
          renderVideoGrid();
        }
      });
      btnPageNext?.addEventListener("click", () => {
        state.currentPage += 1;
        renderVideoGrid();
      });
      participantsSearchInput?.addEventListener("input", () => {
        state.participantFilter = participantsSearchInput.value || "";
        renderParticipantsList();
      });

      $id("btnExitToPortal")?.addEventListener("click", exitToPortal);
      $id("btnLeaveWaiting")?.addEventListener("click", () => leaveSessionCleanly(false, "Left waiting room."));
      $id("btnRejoinRoom")?.addEventListener("click", () => {
        state.intentionallyLeft = false;
        if (endedRoomView) endedRoomView.hidden = true;
        if (greenRoomView) greenRoomView.hidden = false;
      });
      $id("btnCloseEnded")?.addEventListener("click", exitToPortal);

      $id("btnRoomInfo")?.addEventListener("click", () => {
        const pop = $id("roomInfoPopover");
        if (pop) pop.hidden = !pop.hidden;
      });

      $all("[data-layout]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.layout = btn.dataset.layout === "speaker" ? "speaker" : "gallery";
          $all("[data-layout]").forEach((b) => b.classList.toggle("active", b === btn));
          renderVideoGrid();
        });
      });

      $id("btnToggleAudio")?.addEventListener("click", toggleAudio);
      $id("btnToggleVideo")?.addEventListener("click", toggleVideo);
      $id("btnToggleScreen")?.addEventListener("click", toggleScreenShare);
      btnStopScreenStage?.addEventListener("click", stopScreenShare);
      $id("btnToggleRecord")?.addEventListener("click", toggleRecording);

      $id("btnDockParticipants")?.addEventListener("click", () => {
        if (state.sidebarOpen && state.sideTab === "participants") {
          state.sidebarOpen = false;
          if (classroomSidePanel) classroomSidePanel.hidden = true;
        } else {
          openSidebarTab("participants");
        }
      });
      $id("btnDockChat")?.addEventListener("click", () => {
        if (state.sidebarOpen && state.sideTab === "chat") {
          state.sidebarOpen = false;
          if (classroomSidePanel) classroomSidePanel.hidden = true;
        } else {
          openSidebarTab("chat");
        }
      });
      $id("btnDockLesson")?.addEventListener("click", () => {
        if (state.sidebarOpen && state.sideTab === "teach") {
          state.sidebarOpen = false;
          if (classroomSidePanel) classroomSidePanel.hidden = true;
        } else {
          openSidebarTab("teach");
        }
      });
      $id("btnDockSecurity")?.addEventListener("click", () => {
        if (state.sidebarOpen && state.sideTab === "security") {
          state.sidebarOpen = false;
          if (classroomSidePanel) classroomSidePanel.hidden = true;
        } else {
          openSidebarTab("security");
        }
      });
      $id("btnOpenPollSidebar")?.addEventListener("click", () => {
        if (floatingPollBanner) floatingPollBanner.hidden = true;
        openSidebarTab("teach");
      });
      $id("btnCloseSidebar")?.addEventListener("click", () => {
        state.sidebarOpen = false;
        if (classroomSidePanel) classroomSidePanel.hidden = true;
      });

      $all("[data-side-tab]").forEach((tab) => {
        tab.addEventListener("click", () => openSidebarTab(tab.dataset.sideTab));
      });

      $id("btnProjectSelectedLesson")?.addEventListener("click", () => {
        const id = hostLessonSelect?.value;
        const found = state.availableLessons.find((l) => l.id === id);
        if (found) sendWs({ type: "lesson:share", lesson: found });
      });
      btnCloseLessonStage?.addEventListener("click", () => {
        if (state.role === "host") sendWs({ type: "lesson:share", lesson: null });
      });
      $id("btnSpeakLessonNote")?.addEventListener("click", () => {
        if (!("speechSynthesis" in window) || !state.sharedLesson) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(`${state.sharedLesson.title || ""}`);
        u.lang = "en-US";
        u.rate = 0.96;
        window.speechSynthesis.speak(u);
      });
      stageLessonExercises?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-launch-ex-poll]");
        if (!btn || state.role !== "host" || !state.sharedLesson) return;
        const ex = state.sharedLesson.exercises?.[Number(btn.dataset.launchExPoll)];
        if (!ex) return;
        const parsed = parseExerciseForPoll(ex);
        if (parsed.options.length >= 2) {
          sendWs({
            type: "poll:create",
            question: parsed.question,
            options: parsed.options,
            correctIdx: parsed.correctIdx
          });
          openSidebarTab("teach");
          showToast("Live poll launched to class!");
        }
      });
      $id("btnLaunchCustomPoll")?.addEventListener("click", () => {
        const qInput = $id("pollQuestionInput");
        const oInput = $id("pollOptionsInput");
        const q = qInput?.value.trim() || "";
        const opts = (oInput?.value || "").split("|").map((s) => s.trim()).filter(Boolean);
        if (!q || opts.length < 2) {
          showToast("Enter a question and at least 2 options separated by |");
          return;
        }
        sendWs({ type: "poll:create", question: q, options: opts });
        if (qInput) qInput.value = "";
        if (oInput) oInput.value = "";
      });
      pollOptionsDisplay?.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-vote-idx]");
        if (!btn || !state.activePoll) return;
        sendWs({ type: "poll:vote", pollId: state.activePoll.id, optionIndex: Number(btn.dataset.voteIdx) });
      });
      btnClosePoll?.addEventListener("click", () => sendWs({ type: "poll:close" }));

      $id("btnDockReactions")?.addEventListener("click", () => {
        const pop = $id("reactionsPopover");
        if (pop) pop.hidden = !pop.hidden;
      });
      $all("[data-emoji]").forEach((btn) => {
        btn.addEventListener("click", () => {
          sendWs({ type: "reaction:send", emoji: btn.dataset.emoji });
          const pop = $id("reactionsPopover");
          if (pop) pop.hidden = true;
        });
      });
      $id("btnToggleHand")?.addEventListener("click", () => {
        state.handRaised = !state.handRaised;
        sendWs({ type: "hand:toggle", handRaised: state.handRaised });
        syncSelfPeerInfo();
        updateDockButtons();
        const pop = $id("reactionsPopover");
        if (pop) pop.hidden = true;
      });

      chatForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = chatInput?.value.trim() || "";
        if (!text) return;
        sendWs({
          type: "chat:send",
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text,
          targetPeerId: chatTargetSelect?.value || null
        });
        if (chatInput) chatInput.value = "";
      });

      $id("btnAdmitAll")?.addEventListener("click", () => sendWs({ type: "host:admit-all" }));
      $id("btnMuteAll")?.addEventListener("click", () => sendWs({ type: "host:mute-all" }));

      participantsList?.addEventListener("click", (e) => {
        const micToggleBtn = e.target.closest("[data-host-toggle-mic]");
        if (micToggleBtn) {
          sendWs({
            type: "host:set-peer-media",
            targetPeerId: micToggleBtn.dataset.hostToggleMic,
            audioOn: micToggleBtn.dataset.next === "true"
          });
          return;
        }
        const camToggleBtn = e.target.closest("[data-host-toggle-cam]");
        if (camToggleBtn) {
          sendWs({
            type: "host:set-peer-media",
            targetPeerId: camToggleBtn.dataset.hostToggleCam,
            videoOn: camToggleBtn.dataset.next === "true"
          });
          return;
        }
        const muteBtn = e.target.closest("[data-mute-peer]");
        if (muteBtn) return sendWs({ type: "host:mute-peer", targetPeerId: muteBtn.dataset.mutePeer });
        const remBtn = e.target.closest("[data-remove-peer]");
        if (remBtn) return sendWs({ type: "host:remove", targetPeerId: remBtn.dataset.removePeer });
      });

      waitingQueueList?.addEventListener("click", (e) => {
        const admitBtn = e.target.closest("[data-admit-peer]");
        if (admitBtn) return sendWs({ type: "host:admit", targetPeerId: admitBtn.dataset.admitPeer });
        const denyBtn = e.target.closest("[data-deny-peer]");
        if (denyBtn) return sendWs({ type: "host:deny", targetPeerId: denyBtn.dataset.denyPeer });
      });

      videoGrid?.addEventListener("click", (e) => {
        const pinBtn = e.target.closest("[data-pin-peer]");
        if (!pinBtn || state.role !== "host") return;
        const targetId = pinBtn.dataset.pinPeer;
        const nextSpotlight = state.spotlightPeerId === targetId ? null : targetId;
        sendWs({ type: "host:spotlight", targetPeerId: nextSpotlight });
      });

      $id("chkLockRoom")?.addEventListener("change", (e) => {
        sendWs({ type: "host:lock", locked: e.target.checked });
      });
      $id("chkWaitingRoom")?.addEventListener("change", (e) => {
        sendWs({ type: "host:waiting-room", enabled: e.target.checked });
      });

      $id("btnLeaveOrEnd")?.addEventListener("click", () => {
        if (state.role === "host") {
          const pop = $id("hostLeavePopover");
          if (pop) pop.hidden = !pop.hidden;
        } else {
          leaveSessionCleanly(false);
        }
      });
      $id("btnEndForAll")?.addEventListener("click", () =>
        leaveSessionCleanly(true, "You ended the live class for all students.", "Class Ended for All")
      );
      $id("btnLeaveOnly")?.addEventListener("click", () =>
        leaveSessionCleanly(false, "You left the live class.", "You left the classroom")
      );
    }

    const onDeviceChange = () => populateDevices();
    navigator.mediaDevices?.addEventListener?.("devicechange", onDeviceChange);

    function applyClassroomStaffVisibility() {
      if (btnRandomizeRoomCode) btnRandomizeRoomCode.hidden = !staffHostAuthorized;
      if (btnCopyPrejoinLink) btnCopyPrejoinLink.hidden = !staffHostAuthorized;
      if (selectRoleWrap) selectRoleWrap.hidden = !staffHostAuthorized;
      if (roleOptionHost) roleOptionHost.hidden = !staffHostAuthorized;
      if (!staffHostAuthorized) {
        state.role = "student";
        if (selectRole) selectRole.value = "student";
      } else if (selectRole) {
        selectRole.value = state.role;
      }
      if (grRoomCodeBadge) {
        grRoomCodeBadge.textContent = state.roomCode || (staffHostAuthorized ? "SPLUS-LIVE" : "ENTER CODE");
      }
    }

    async function verifyStandaloneStaffAccess() {
      if (staffHostAuthorized || options.isOverlay) return;
      if (window.location.protocol === "file:" || window.location.hostname.endsWith(".github.io")) return;

      let candidateToken = "";
      try {
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i) || "";
          if (/^sb-[a-z0-9-]+-auth-token$/i.test(k)) {
            const parsed = JSON.parse(localStorage.getItem(k) || "{}");
            if (parsed?.access_token) {
              candidateToken = String(parsed.access_token);
              break;
            }
          }
        }
      } catch {}

      try {
        const headers = candidateToken ? { Authorization: `Bearer ${candidateToken}` } : {};
        const resp = await fetch("api/auth/session", {
          credentials: "same-origin",
          cache: "no-store",
          headers
        });
        if (!resp.ok || state.destroyed) return;
        const data = await resp.json().catch(() => null);
        if (data?.authenticated && (data.role === "admin" || data.role === "teacher")) {
          staffHostAuthorized = true;
          if (candidateToken) staffAuthToken = candidateToken;
          if (options.role === "host") state.role = "host";
          if (!state.roomCode) {
            state.roomCode = "SPLUS-LIVE";
            if (inputRoomCode) inputRoomCode.value = state.roomCode;
          }
          if (!initialName && data.user?.fullName) {
            state.name = data.role === "teacher" ? `${data.user.fullName} (Teacher)` : data.user.fullName;
            if (inputDisplayName) inputDisplayName.value = state.name;
          }
          applyClassroomStaffVisibility();
          updateDirectRoomLink();
        }
      } catch {}
    }

    // Bootstrap active instance
    if (inputDisplayName) inputDisplayName.value = state.name;
    if (inputRoomCode) inputRoomCode.value = state.roomCode;
    if (grRoomTitle) grRoomTitle.textContent = state.roomTitle;
    applyClassroomStaffVisibility();

    bindAllEvents();
    populateHostLessonDropdown();
    updateDirectRoomLink();
    updatePrejoinMediaUi();
    verifyStandaloneStaffAccess();

    if (state.roomCode && window.location.protocol !== "file:" && !window.location.hostname.endsWith(".github.io")) {
      fetch(`api/live-rooms/${encodeURIComponent(state.roomCode)}`)
        .then((resp) => (resp.ok ? resp.json() : null))
        .then((data) => {
          if (!state.destroyed && data?.room?.title) {
            state.roomTitle = data.room.title;
            if (grRoomTitle) grRoomTitle.textContent = state.roomTitle;
          }
        })
        .catch(() => {});
    }

    if (isInsecureContextError() || !navigator.mediaDevices?.getUserMedia) {
      if (grDeviceNoticeBox) grDeviceNoticeBox.classList.add("is-warning");
      if (grDeviceNotice) {
        grDeviceNotice.textContent = formatMediaErrorMessage(
          isInsecureContextError() ? "InsecureContext" : "NotSupportedError"
        );
      }
      const directBtn = $id("btnOpenDirectRoom");
      if (directBtn) directBtn.hidden = false;
    } else {
      const preStream = options.initialStream || null;
      const hasPreAudio = Boolean(preStream?.getAudioTracks?.().some((t) => t.readyState === "live"));
      const hasPreVideo = Boolean(preStream?.getVideoTracks?.().some((t) => t.readyState === "live"));

      populateDevices();
      if (hasPreAudio || hasPreVideo) {
        applyCapturedMedia(
          hasPreAudio ? preStream : null,
          hasPreVideo ? preStream : null,
          { audio: null, video: null },
          {
            requestAudio: hasPreAudio,
            requestVideo: hasPreVideo,
            enableAudio: true,
            enableVideo: true,
            forceEnable: true
          }
        );
        if (!hasPreAudio || !hasPreVideo) {
          requestMediaDirectly("", "", {
            requestAudio: !hasPreAudio,
            requestVideo: !hasPreVideo,
            enableAudio: true,
            enableVideo: true,
            forceEnable: true
          });
        }
      } else {
        if (grDeviceNotice) {
          grDeviceNotice.textContent = "Activating your microphone and camera… Click Allow if prompted by your browser.";
        }
        requestMediaDirectly("", "", {
          requestAudio: true,
          requestVideo: true,
          enableAudio: true,
          enableVideo: true,
          forceEnable: true
        });
      }
    }

    activeInstanceCleanup = () => {
      state.destroyed = true;
      state.intentionallyLeft = true;
      clearInterval(state.timerInterval);
      clearInterval(state.sbHeartbeatTimer);
      clearTimeout(state.wsReconnectTimer);
      clearTimeout(state.gridRenderTimer);
      clearTimeout(state.participantsRenderTimer);
      stopRelayMedia();
      stopAudioMeter();
      navigator.mediaDevices?.removeEventListener?.("devicechange", onDeviceChange);
      if (state.ws) {
        try {
          state.ws.close();
        } catch {}
        state.ws = null;
      }
      closeAllRtcPeers();
      if (state.localStream) {
        state.localStream.getTracks().forEach((t) => t.stop());
        state.localStream = null;
      }
      if (state.screenStream) {
        state.screenStream.getTracks().forEach((t) => t.stop());
        state.screenStream = null;
      }
      if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
        try {
          state.mediaRecorder.stop();
        } catch {}
      }
      if (isOverlay && root && root !== document) {
        root.innerHTML = "";
      }
    };
  }

  async function fetchLobbyRoomsFromCloud() {
    const cfg = window.SPLUS_SUPABASE_CONFIG;
    if (!cfg?.url || !cfg?.publishableKey) return [];
    const host = String(cfg.url).replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    const wsUrl = `wss://${host}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.publishableKey)}&vsn=1.0.0`;
    return new Promise((resolve) => {
      let settled = false;
      let ws;
      const done = (rooms) => {
        if (settled) return;
        settled = true;
        try { ws?.close(); } catch {}
        resolve(rooms);
      };
      const timer = setTimeout(() => done([]), 2200);
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        clearTimeout(timer);
        return done([]);
      }
      ws.onopen = () => {
        ws.send(JSON.stringify({
          topic: "realtime:splus-lobby",
          event: "phx_join",
          payload: { config: { broadcast: { self: false }, presence: { key: `peek-${Date.now()}` } } },
          ref: "1"
        }));
      };
      ws.onmessage = (ev) => {
        try {
          const f = JSON.parse(ev.data);
          if (f.event === "presence_state" && f.payload) {
            clearTimeout(timer);
            const rooms = Object.values(f.payload)
              .map((entry) => entry?.metas?.[entry.metas.length - 1])
              .filter((r) => r && r.code);
            done(rooms);
          }
        } catch {}
      };
      ws.onerror = () => {
        clearTimeout(timer);
        done([]);
      };
    });
  }

  window.SPlusLiveClassroom = {
    fetchLobbyRooms: fetchLobbyRoomsFromCloud,
    async mount(containerEl, opts = {}) {
      if (!containerEl) throw new Error("Missing container element for Live Classroom mount.");
      if (typeof activeInstanceCleanup === "function") {
        activeInstanceCleanup();
        activeInstanceCleanup = null;
      }
      const frag = await loadClassroomTemplateNodes();
      containerEl.replaceChildren(frag);
      startClassroomController(containerEl, { ...opts, isOverlay: true });
    },
    unmount() {
      if (typeof activeInstanceCleanup === "function") {
        activeInstanceCleanup();
        activeInstanceCleanup = null;
      }
    }
  };

  // Auto-boot when opened standalone at /live-classroom.html
  if (document.body?.classList?.contains("lc-body") && document.getElementById("greenRoomView")) {
    const params = new URLSearchParams(window.location.search);
    startClassroomController(document, {
      isOverlay: false,
      isStaffHost: false,
      room: params.get("room") || "",
      role: params.get("role") === "host" ? "host" : "student",
      name: params.get("name") || "",
      title: params.get("title") || "",
      lessonId: params.get("lessonId") || ""
    });
  }
})();

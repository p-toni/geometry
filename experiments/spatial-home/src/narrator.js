import { ENCOUNTER_SCRIPTS } from './encounters-script.js';

// Unified Guided Narration Controller for spatial-home.
// Priority order when Voice is On:
//   1. Pre-rendered studio TTS audio clips listed in ./audio/manifest.json (e.g. Gemini 3.8 Flash TTS)
//   2. Live browser SpeechSynthesis fallback so Play narrates immediately even before clips are rendered
//   3. Calm timed reading progression when Voice is Muted (with smooth beat progress bar)

const MANIFEST_URL = './audio/manifest.json';

export function createNarrator({ onBeatChange, onStateChange, onProgress }) {
  let manifest = {};
  let activeEncounter = null;
  let beatIdx = 0;
  let playing = false;
  let voiceEnabled = true;
  let speaking = false;
  let activeSource = 'none'; // 'studio' | 'speech' | 'timer' | 'none'

  let audioEl = null;
  let preloadEl = null;
  let timerId = null;
  let advanceTimeout = null;
  let beatStartMs = 0;
  let beatDurationMs = 9000;
  let progressRaf = 0;

  function preloadNextBeat() {
    const script = getScript();
    if (!script) return;
    const nextBeat = script.beats[beatIdx + 1];
    const nextUrl = nextBeat ? manifest[nextBeat.id] : null;
    if (!nextUrl) return;
    preloadEl = new Audio(nextUrl);
    preloadEl.preload = 'auto';
  }

  // Load studio TTS manifest once cleanly (empty {} when no audio files generated yet -> zero 404s!)
  fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      if (data && typeof data === 'object') manifest = data;
      emitState();
    })
    .catch(() => {
      manifest = {};
    });

  function getScript(encKey = activeEncounter) {
    return encKey ? ENCOUNTER_SCRIPTS[encKey] || null : null;
  }

  function getCurrentBeat() {
    const script = getScript();
    if (!script) return null;
    return script.beats[beatIdx] || null;
  }

  function hasStudioAudio(encKey = activeEncounter) {
    const script = getScript(encKey);
    if (!script) return false;
    return script.beats.some((b) => Boolean(manifest[b.id]));
  }

  function emitState() {
    const script = getScript();
    onStateChange?.({
      encounter: activeEncounter,
      beatIdx,
      beatCount: script ? script.beats.length : 0,
      beat: getCurrentBeat(),
      playing,
      voiceEnabled,
      speaking,
      activeSource,
      hasStudioAudio: hasStudioAudio(),
    });
  }

  function stopProgressLoop() {
    if (progressRaf) {
      cancelAnimationFrame(progressRaf);
      progressRaf = 0;
    }
  }

  function tickProgress() {
    progressRaf = 0;
    if (!playing) return;
    let frac = 0;
    if (activeSource === 'studio' && audioEl && audioEl.duration > 0 && Number.isFinite(audioEl.duration)) {
      frac = Math.min(1, audioEl.currentTime / audioEl.duration);
    } else {
      frac = Math.min(1, (performance.now() - beatStartMs) / Math.max(1000, beatDurationMs));
    }
    onProgress?.(frac);
    progressRaf = requestAnimationFrame(tickProgress);
  }

  function clearAudioAndTimers() {
    stopProgressLoop();
    if (timerId) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    if (advanceTimeout) {
      window.clearTimeout(advanceTimeout);
      advanceTimeout = null;
    }
    if (audioEl) {
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.pause();
      audioEl.src = '';
      audioEl = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speaking = false;
    activeSource = 'none';
  }

  function scheduleNextBeat(pauseMs) {
    if (!playing) return;
    const script = getScript();
    if (!script) return;
    if (beatIdx >= script.beats.length - 1) {
      // Reached the final beat — rest peacefully on the conclusion
      playing = false;
      speaking = false;
      activeSource = 'none';
      onProgress?.(1);
      emitState();
      return;
    }
    advanceTimeout = window.setTimeout(() => {
      advanceTimeout = null;
      if (!playing) return;
      goToBeat(beatIdx + 1, { keepPlaying: true });
    }, pauseMs);
  }

  function pickPreferredVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const preferred = [
      'Daniel',
      'Samantha',
      'Karen',
      'Moira',
      'Google UK English Male',
      'Google UK English Female',
      'Google US English',
    ];
    for (const name of preferred) {
      const hit = voices.find((v) => v.name.includes(name));
      if (hit) return hit;
    }
    return voices.find((v) => /^en(-|_)/i.test(v.lang)) || voices[0];
  }

  function startBeatPlayback(beat) {
    clearAudioAndTimers();
    if (!playing || !beat) return;

    beatStartMs = performance.now();
    beatDurationMs = (beat.durationSec || 9.5) * 1000;
    onProgress?.(0);

    const clipPath = manifest[beat.id];

    // 1. Studio pre-rendered TTS audio file (ElevenLabs / Gemini TTS)
    if (voiceEnabled && clipPath) {
      const el = new Audio(clipPath);
      el.preload = 'auto';
      audioEl = el;
      activeSource = 'studio';
      speaking = true;
      emitState();
      progressRaf = requestAnimationFrame(tickProgress);
      preloadNextBeat();

      el.onended = () => {
        speaking = false;
        onProgress?.(1);
        emitState();
        scheduleNextBeat(1350);
      };
      el.onerror = () => {
        // Fallback gracefully to timed reading if file fails to decode
        speaking = false;
        startTimedReading(beat);
      };
      el.play().catch(() => {
        // Autoplay policy blocked or file error -> fall back cleanly
        speaking = false;
        startTimedReading(beat);
      });
      return;
    }

    // 2. Live browser SpeechSynthesis TTS preview (when Voice On and no studio clip yet)
    if (voiceEnabled && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function') {
      try {
        const utt = new window.SpeechSynthesisUtterance(beat.narration || beat.caption);
        const v = pickPreferredVoice();
        if (v) utt.voice = v;
        utt.lang = 'en-US';
        utt.rate = 0.94;
        utt.pitch = 0.96;
        utt.volume = 0.92;

        let settled = false;
        activeSource = 'speech';
        speaking = true;
        emitState();
        progressRaf = requestAnimationFrame(tickProgress);

        // Safety watchdog in case a headless browser never fires SpeechSynthesis onend
        const watchdogMs = Math.max(beatDurationMs + 4500, 14000);
        timerId = window.setTimeout(() => {
          if (settled) return;
          settled = true;
          speaking = false;
          emitState();
          scheduleNextBeat(900);
        }, watchdogMs);

        utt.onend = () => {
          if (settled) return;
          settled = true;
          if (timerId) {
            window.clearTimeout(timerId);
            timerId = null;
          }
          speaking = false;
          onProgress?.(1);
          emitState();
          scheduleNextBeat(1250);
        };
        utt.onerror = () => {
          if (settled) return;
          settled = true;
          speaking = false;
          startTimedReading(beat);
        };

        window.speechSynthesis.speak(utt);
        return;
      } catch {
        // Fall through to silent timed reading
      }
    }

    // 3. Calm timed reading progression (Voice muted or no SpeechSynthesis)
    startTimedReading(beat);
  }

  function startTimedReading(beat) {
    clearAudioAndTimers();
    if (!playing || !beat) return;
    beatStartMs = performance.now();
    beatDurationMs = (beat.durationSec || 9.5) * 1000;
    activeSource = 'timer';
    speaking = false;
    emitState();
    progressRaf = requestAnimationFrame(tickProgress);

    timerId = window.setTimeout(() => {
      timerId = null;
      onProgress?.(1);
      scheduleNextBeat(650);
    }, beatDurationMs);
  }

  function goToBeat(idx, { keepPlaying = false } = {}) {
    const script = getScript();
    if (!script) return;
    const clamped = Math.max(0, Math.min(script.beats.length - 1, idx));
    beatIdx = clamped;
    const beat = script.beats[beatIdx];

    clearAudioAndTimers();
    playing = keepPlaying;
    onProgress?.(0);
    onBeatChange?.(activeEncounter, beat, beatIdx);
    emitState();

    if (playing) {
      startBeatPlayback(beat);
    }
  }

  return {
    enter(encKey, startIdx = 0) {
      clearAudioAndTimers();
      activeEncounter = encKey;
      const script = getScript();
      const maxIdx = script ? Math.max(0, script.beats.length - 1) : 0;
      beatIdx = Math.max(0, Math.min(maxIdx, startIdx));
      playing = false;
      const initialBeat = script ? script.beats[beatIdx] : null;
      onProgress?.(0);
      if (initialBeat) onBeatChange?.(encKey, initialBeat, beatIdx);
      emitState();
    },

    exit() {
      clearAudioAndTimers();
      activeEncounter = null;
      playing = false;
      onProgress?.(0);
      emitState();
    },

    togglePlay() {
      const script = getScript();
      if (!script) return false;
      if (playing) {
        clearAudioAndTimers();
        playing = false;
        emitState();
        return false;
      }
      // If paused at the final beat, restart from Beat 0!
      if (beatIdx >= script.beats.length - 1) {
        goToBeat(0, { keepPlaying: true });
        return true;
      }
      playing = true;
      startBeatPlayback(getCurrentBeat());
      return true;
    },

    pause() {
      if (!playing && !speaking) return;
      clearAudioAndTimers();
      playing = false;
      emitState();
    },

    next() {
      const script = getScript();
      if (!script) return;
      if (beatIdx < script.beats.length - 1) {
        goToBeat(beatIdx + 1, { keepPlaying: playing });
      }
    },

    prev() {
      if (beatIdx > 0) {
        goToBeat(beatIdx - 1, { keepPlaying: playing });
      }
    },

    jump(idx) {
      goToBeat(idx, { keepPlaying: playing });
    },

    toggleVoice() {
      voiceEnabled = !voiceEnabled;
      if (playing) {
        startBeatPlayback(getCurrentBeat());
      } else {
        emitState();
      }
      return voiceEnabled;
    },

    getState() {
      const script = getScript();
      return {
        encounter: activeEncounter,
        beatIdx,
        beatCount: script ? script.beats.length : 0,
        beat: getCurrentBeat(),
        playing,
        voiceEnabled,
        speaking,
        activeSource,
        hasStudioAudio: hasStudioAudio(),
      };
    },
  };
}

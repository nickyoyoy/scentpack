/**
 * Audio & haptic feedback helpers for warehouse barcode/QR scanning.
 * Uses a shared AudioContext unlocked on user tap so mobile browsers
 * (Android Chrome & iOS Safari) play sound even after async network calls.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (sharedAudioCtx && sharedAudioCtx.state !== 'closed') {
      return sharedAudioCtx;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/**
 * Call synchronously inside user tap/click handlers (e.g. Kamera, Auto, Beep ON)
 * so mobile browsers unlock AudioContext for subsequent async scan callbacks.
 */
export function unlockScanAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    // Silent 1-sample buffer unlock for iOS Safari / strict mobile WebViews
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // ignore
  }
}

export function triggerScanFeedback(ok: boolean, soundEnabled: boolean): void {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(ok ? 65 : [130, 60, 130]);
    }
  } catch {
    // ignore unsupported vibration
  }

  if (!soundEnabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const playSequence = () => {
    try {
      const now = ctx.currentTime;
      const playTone = (
        freq: number,
        startOffset: number,
        duration: number,
        type: OscillatorType,
        vol: number,
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(vol, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration);
      };

      if (ok) {
        // Crisp ascending double-beep for valid scan
        playTone(1250, 0, 0.085, 'sine', 0.24);
        playTone(1680, 0.09, 0.11, 'sine', 0.26);
      } else {
        // Low warning buzzer for duplicate / invalid prefix
        playTone(250, 0, 0.13, 'sawtooth', 0.2);
        playTone(180, 0.15, 0.16, 'sawtooth', 0.2);
      }
    } catch {
      // ignore audio scheduling errors
    }
  };

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().then(playSequence).catch(() => {});
    } else {
      playSequence();
    }
  } catch {
    // ignore
  }
}

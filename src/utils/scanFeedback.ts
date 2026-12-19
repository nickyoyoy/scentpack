/**
 * Audio & haptic feedback helpers for warehouse barcode/QR scanning.
 */

export function triggerScanFeedback(ok: boolean, soundEnabled: boolean): void {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(ok ? 55 : [120, 60, 120]);
    }
  } catch {
    // ignore unsupported vibration
  }

  if (!soundEnabled) return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number, type: OscillatorType, vol: number) => {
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
      playTone(1180, 0, 0.065, 'sine', 0.1);
      playTone(1560, 0.07, 0.08, 'sine', 0.1);
    } else {
      // Low warning buzzer for duplicate / invalid prefix
      playTone(250, 0, 0.11, 'sawtooth', 0.09);
      playTone(185, 0.13, 0.14, 'sawtooth', 0.09);
    }

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 380);
  } catch {
    // ignore browser audio restrictions
  }
}

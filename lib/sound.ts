let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function triggerHaptic(ms = 40) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(ms);
    } catch {
      // ignore unsupported devices
    }
  }
}

export function playChime(type: "goal" | "substep" | "victory" | "hype", enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (freq: number, start: number, duration: number, gainPeak = 0.12) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === "hype" ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };

  if (type === "substep") {
    playNote(660, now, 0.12, 0.08);
    playNote(880, now + 0.06, 0.15, 0.08);
    return;
  }

  if (type === "goal") {
    playNote(523.25, now, 0.18, 0.11); // C5
    playNote(659.25, now + 0.08, 0.2, 0.11); // E5
    playNote(783.99, now + 0.16, 0.26, 0.12); // G5
    playNote(1046.5, now + 0.24, 0.4, 0.14); // C6
    return;
  }

  if (type === "victory") {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      playNote(n, now + idx * 0.09, 0.45, 0.14);
    });
    return;
  }

  if (type === "hype") {
    playNote(440, now, 0.12, 0.09);
    playNote(554.37, now + 0.07, 0.14, 0.1);
    playNote(659.25, now + 0.14, 0.22, 0.11);
  }
}

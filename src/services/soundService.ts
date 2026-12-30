/**
 * Genera avisos sonoros localmente usando Web Audio API (100% offline, sin archivos MP3 externos).
 */
export function playTone(frequency = 880, durationMs = 180, volume = 0.2): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
    setTimeout(() => {
      void ctx.close();
    }, durationMs + 100);
  } catch {
    // Silencioso si el dispositivo bloquea audio sin gesto previo
  }
}

export function playRoundChime(): void {
  playTone(660, 140, 0.22);
  setTimeout(() => playTone(880, 220, 0.24), 170);
}

export function playCompleteChime(): void {
  playTone(523.25, 130, 0.22);
  setTimeout(() => playTone(659.25, 130, 0.22), 150);
  setTimeout(() => playTone(783.99, 280, 0.25), 300);
}

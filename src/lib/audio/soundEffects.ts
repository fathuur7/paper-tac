import type { Player } from "@/types/game";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + durationSec + 0.01);
}

export function playPlaceSound(player: Player): void {
  const freq = player === "X" ? 392 : 523.25;
  playTone(freq, 0.085, "triangle", 0.09);
}

export function playWinSound(): void {
  playTone(523.25, 0.12, "triangle", 0.09, 0);
  playTone(659.25, 0.12, "triangle", 0.09, 0.08);
  playTone(783.99, 0.22, "triangle", 0.1, 0.16);
}

export function playDrawSound(): void {
  playTone(349.23, 0.12, "sine", 0.07, 0);
  playTone(311.13, 0.18, "sine", 0.07, 0.1);
}

export function playResetSound(): void {
  playTone(440, 0.07, "sine", 0.05);
}

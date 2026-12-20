import type {Outcome} from '../data/pythonSource';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(frequency: number, duration: number, startOffset: number, volume = 0.06, type: OscillatorType = 'triangle') {
  const ctx = getContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playOutcomeSound(outcome: Outcome, enabled: boolean): void {
  if (!enabled) return;
  try {
    if (outcome === 'win') {
      playTone(523.25, 0.14, 0, 0.065);
      playTone(659.25, 0.2, 0.075, 0.065);
    } else if (outcome === 'lose') {
      playTone(311.13, 0.16, 0, 0.055, 'sine');
      playTone(233.08, 0.24, 0.09, 0.055, 'sine');
    } else {
      playTone(440, 0.12, 0, 0.045, 'sine');
    }
  } catch {
    // Ignore audio errors on restricted devices.
  }
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    playTone(360, 0.05, 0, 0.035, 'sine');
  } catch {
    // Ignore audio errors on restricted devices.
  }
}

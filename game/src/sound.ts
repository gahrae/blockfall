import type { GameEvent } from './game.ts';

let audio: AudioContext | null = null;

// Play a short tone: frequency in Hz (higher = higher pitch),
// starting delayMs from now
export function beep(frequency: number, durationMs: number, delayMs = 0): void {
  audio ??= new AudioContext();
  // Browsers keep audio switched off until the player has pressed a key
  if (audio.state === 'suspended') void audio.resume();

  const start = audio.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'square';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.08, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, end); // fade out quickly
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(end);
}

// Turn a game event into a sound
export function playSound(event: GameEvent): void {
  switch (event) {
    case 'move':
      beep(220, 30);
      break;
    case 'rotate':
      beep(440, 50);
      break;
    case 'lock':
      beep(110, 80);
      break;
    case 'clear':
      // three rising notes
      beep(523, 90);
      beep(659, 90, 80);
      beep(784, 140, 160);
      break;
    case 'gameover':
      // three falling notes
      beep(330, 200);
      beep(247, 200, 200);
      beep(165, 500, 400);
      break;
  }
}

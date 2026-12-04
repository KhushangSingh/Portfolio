export const restViseme = 0;

// Keep these pose indices in sync with scripts/render-clock-voice.py.
export const clockMouthPoses = [
  { width: 0.125, opening: 0.016, teeth: 0, tongue: 0 }, // Pause
  { width: 0.137, opening: 0.009, teeth: 0, tongue: 0 }, // P, B, M
  { width: 0.134, opening: 0.048, teeth: 0.85, tongue: 0 }, // F, V
  { width: 0.212, opening: 0.053, teeth: 0.95, tongue: 0 }, // EE, IH
  { width: 0.096, opening: 0.108, teeth: 0.14, tongue: 0.16 }, // OH, OO
  { width: 0.176, opening: 0.124, teeth: 0.38, tongue: 0.52 }, // AH, AE
  { width: 0.144, opening: 0.082, teeth: 0.36, tongue: 0.98 }, // L, TH
  { width: 0.143, opening: 0.041, teeth: 0.78, tongue: 0 }, // S, SH
  { width: 0.15, opening: 0.062, teeth: 0.33, tongue: 0.27 }, // Other consonants
];

export function clockVisemeAt(cues, seconds) {
  const time = seconds * 1000;
  let first = 0;
  let end = cues.length / 2;
  while (first < end) {
    const middle = (first + end) >>> 1;
    if (time >= cues[middle * 2]) first = middle + 1;
    else end = middle;
  }
  return cues[first * 2 + 1] ?? restViseme;
}

const speechMouthSequence = [3, 8, 5, 1, 4, 2, 6, 0];

export function approximateSpeechViseme(seconds) {
  return speechMouthSequence[Math.floor(seconds * 11) % speechMouthSequence.length];
}

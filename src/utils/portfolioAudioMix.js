import { useSyncExternalStore } from 'react';

export const mascotVoiceVolume = .92;
const musicVolume = .33;
const musicDuringSpeech = .14;
let narrationAudible = false;
const listeners = new Set();

export function setNarrationAudible(audible) {
  if (audible === narrationAudible) return;
  narrationAudible = audible;
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getMusicVolume() {
  return narrationAudible ? musicDuringSpeech : musicVolume;
}

export function useMusicVolume() {
  return useSyncExternalStore(subscribe, getMusicVolume, () => musicVolume);
}

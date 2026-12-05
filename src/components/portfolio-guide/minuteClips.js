const preloadedClips = new Map();

export function minuteClipSource(clip) {
  return `/audio/minute/${clip}.mp3`;
}

export function preloadMinuteClip(clip) {
  if (preloadedClips.has(clip)) return;
  const player = new Audio();
  player.preload = 'auto';
  player.src = minuteClipSource(clip);
  preloadedClips.set(clip, player);
}

export function preloadMinuteIntro() {
  for (const clip of ['hello', 'invite']) preloadMinuteClip(clip);
}

export function getPreloadedMinuteClip(clip) {
  return preloadedClips.get(clip);
}

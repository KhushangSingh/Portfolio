const introClips = new Map();

export function minuteClipSource(clip) {
  return `/audio/minute/${clip}.mp3`;
}

export function preloadMinuteIntro() {
  for (const clip of ['hello', 'invite']) {
    if (introClips.has(clip)) continue;
    const player = new Audio();
    player.preload = 'auto';
    player.src = minuteClipSource(clip);
    introClips.set(clip, player);
  }
}

export function getPreloadedMinuteClip(clip) {
  return introClips.get(clip);
}

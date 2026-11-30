export const mascotName = 'Miss Minutes';

export const ownerPronunciation = {
  firstName: 'khoo SHAHNG',
  lastName: 'sing',
  // Kokoro phonemes for the recorded narration. Browser read-aloud uses the spelling above.
  firstNamePhonemes: 'kuˈʃɑŋ',
  lastNamePhonemes: 'sɪŋ',
};

export function pronunciationForSpeech(text) {
  return text
    .replace(/\bKhushang\b/gi, ownerPronunciation.firstName)
    .replace(/\bSingh\b/gi, ownerPronunciation.lastName);
}

import { useCallback, useEffect, useRef, useState } from 'react';

import { pronunciationForSpeech } from './mascotIdentity';
import { approximateSpeechViseme, clockVisemeAt, restViseme } from './clockVisemes';
import { mascotVoiceVolume, setNarrationAudible } from '../../utils/portfolioAudioMix';
import clockVisemeTimings from './clockVisemeTimings.json';

const voices = [
  /\b(aria|jenny|ava)\b/i, /google us english/i, /\b(samantha|zira|allison|karen)\b/i,
  /\b(sonia|serena|stephanie|hazel)\b/i, /uk english female/i, /\bfemale\b/i,
];

export function selectMinuteVoice(available) {
  const supported = available.filter(({ lang }) => /^en[-_](US|GB)$/i.test(lang));
  for (const preferred of voices) {
    const voice = supported.find(({ name }) => preferred.test(name));
    if (voice) return voice;
  }
  return null;
}

function enabledAtStart() {
  try {
    return localStorage.getItem('portfolio-minute-voice') !== 'off';
  } catch {
    return true;
  }
}

function playClip(player, clip, onStart, onEnd, onError) {
  player.volume = mascotVoiceVolume;
  player.onplaying = onStart;
  player.onended = onEnd;
  player.onerror = onError;
  player.src = '/audio/minute/' + clip + '.mp3';
  return player.play();
}

export function useMinuteVoice() {
  const [enabled, setEnabled] = useState(enabledAtStart);
  const [playing, setPlaying] = useState(null);
  const audio = useRef(null);
  const utterance = useRef(null);
  const activeCues = useRef(null);
  const deviceSpeechStarted = useRef(null);
  const sequence = useRef(0);

  const stop = useCallback(() => {
    const wasSpeaking = Boolean((audio.current && !audio.current.paused && !audio.current.ended)
      || (utterance.current && window.speechSynthesis.speaking));
    sequence.current += 1;
    activeCues.current = null;
    deviceSpeechStarted.current = null;
    if (audio.current) {
      audio.current.pause();
      audio.current.onplaying = null;
      audio.current.onended = null;
      audio.current.onerror = null;
    }
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
    setPlaying(null);
    setNarrationAudible(false);
    return wasSpeaking;
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stop();
    };
  }, [stop]);

  function setVoiceEnabled(next) {
    setEnabled(next);
    if (!next) stop();
    try {
      localStorage.setItem('portfolio-minute-voice', next ? 'on' : 'off');
    } catch {
      // The preference still applies to this visit.
    }
  }

  const speak = useCallback((text, clip, id, leadIn) => {
    stop();
    const request = sequence.current;
    const finish = () => {
      if (request !== sequence.current) return;
      activeCues.current = null;
      deviceSpeechStarted.current = null;
      utterance.current = null;
      setPlaying(null);
      setNarrationAudible(false);
    };

    function speakWithDevice(spokenText) {
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance || request !== sequence.current) return false;
      const chosen = selectMinuteVoice(synth.getVoices());
      if (!chosen) return false;
      const speech = new SpeechSynthesisUtterance(pronunciationForSpeech(spokenText));
      speech.voice = chosen;
      speech.lang = chosen.lang;
      speech.rate = 0.93;
      speech.pitch = 1.08;
      speech.volume = mascotVoiceVolume;
      speech.onstart = () => {
        if (request !== sequence.current) return;
        deviceSpeechStarted.current = performance.now();
        setPlaying(id);
        setNarrationAudible(true);
      };
      speech.onend = finish;
      speech.onerror = finish;
      utterance.current = speech;
      synth.speak(speech);
      return true;
    }

    const fullText = leadIn ? `${leadIn.text} ${text}` : text;
    if (!clip) return speakWithDevice(fullText);

    const player = audio.current || new Audio();
    audio.current = player;
    const start = () => {
      if (request !== sequence.current) return;
      setPlaying(id);
      setNarrationAudible(!player.muted && player.volume > 0);
    };

    function play(key, next, fallbackText) {
      if (request !== sequence.current) return;
      activeCues.current = clockVisemeTimings[key] || null;
      // A network or decoding error can arrive through either the media event or play().
      let failed = false;
      const fallback = (error) => {
        if (failed || request !== sequence.current) return;
        failed = true;
        activeCues.current = null;
        if (error?.name !== 'NotAllowedError' && error?.name !== 'AbortError') {
          if (speakWithDevice(fallbackText) !== false) return;
        }
        finish();
      };
      playClip(player, key, start, () => { if (!failed) next(); }, () => fallback()).catch(fallback);
    }

    const playLine = () => play(clip, finish, text);
    if (leadIn) play(leadIn.clip, playLine, fullText);
    else playLine();
  }, [stop]);

  const readViseme = useCallback(() => {
    const cues = activeCues.current;
    const player = audio.current;
    if (cues && player && !player.paused && !player.ended && !player.muted && player.volume > 0) {
      return player.readyState < 3 || player.currentTime === 0 ? restViseme : clockVisemeAt(cues, player.currentTime);
    }

    if (deviceSpeechStarted.current !== null && window.speechSynthesis.speaking) {
      return window.speechSynthesis.paused ? restViseme
        : approximateSpeechViseme((performance.now() - deviceSpeechStarted.current) / 1000);
    }
    return null;
  }, []);

  return { enabled, setVoiceEnabled, playing, speak, stop, readViseme };
}

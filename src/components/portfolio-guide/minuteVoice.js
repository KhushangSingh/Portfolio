import { useCallback, useEffect, useRef, useState } from 'react';

import { pronunciationForSpeech } from './mascotIdentity';
import { approximateSpeechViseme, clockVisemeAt, restViseme } from './clockVisemes';
import { mascotVoiceVolume, setNarrationAudible } from '../../utils/portfolioAudioMix';
import clockVisemeTimings from './clockVisemeTimings.json';
import { getPreloadedMinuteClip, minuteClipSource } from './minuteClips';

const INTRO_AUDIO_STALL_MS = 12_000;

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

function clearMediaHandlers(player) {
  player.onplaying = null;
  player.onended = null;
  player.onerror = null;
  player.ontimeupdate = null;
}

export function useMinuteVoice() {
  const [enabled, setEnabled] = useState(enabledAtStart);
  const [playing, setPlaying] = useState(null);
  const audio = useRef(null);
  const onDemandAudio = useRef(null);
  const utterance = useRef(null);
  const stallTimer = useRef(null);
  const activeCues = useRef(null);
  const deviceSpeechStarted = useRef(null);
  const sequence = useRef(0);

  const isSpeaking = useCallback(() => Boolean((audio.current && !audio.current.paused && !audio.current.ended)
    || (utterance.current && window.speechSynthesis?.speaking)), []);

  const stop = useCallback(() => {
    const wasSpeaking = isSpeaking();
    sequence.current += 1;
    clearTimeout(stallTimer.current);
    activeCues.current = null;
    deviceSpeechStarted.current = null;
    if (audio.current) {
      clearMediaHandlers(audio.current);
      audio.current.pause();
    }
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
    setPlaying(null);
    setNarrationAudible(false);
    return wasSpeaking;
  }, [isSpeaking]);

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

  const speak = useCallback((text, clip, id, leadIn, onComplete) => {
    stop();
    const request = sequence.current;
    const finish = (result) => {
      if (request !== sequence.current) return;
      clearTimeout(stallTimer.current);
      if (audio.current) clearMediaHandlers(audio.current);
      activeCues.current = null;
      deviceSpeechStarted.current = null;
      utterance.current = null;
      setPlaying(null);
      setNarrationAudible(false);
      onComplete?.(result);
    };
    const watchForStall = (onStall) => {
      if (!onComplete) return;
      clearTimeout(stallTimer.current);
      stallTimer.current = setTimeout(onStall, INTRO_AUDIO_STALL_MS);
    };

    function speakWithDevice(spokenText) {
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance || request !== sequence.current) return false;
      const available = synth.getVoices();
      const chosen = selectMinuteVoice(available) || available.find(({ lang }) => /^en\b/i.test(lang));
      const speech = new SpeechSynthesisUtterance(pronunciationForSpeech(spokenText));
      if (chosen) speech.voice = chosen;
      speech.lang = chosen?.lang || 'en-US';
      speech.rate = 0.93;
      speech.pitch = 1.08;
      speech.volume = mascotVoiceVolume;
      const cancelStalledSpeech = () => {
        if (request !== sequence.current || utterance.current !== speech) return;
        speech.onend = null;
        speech.onerror = null;
        synth.cancel();
        finish('unavailable');
      };
      speech.onstart = () => {
        if (request !== sequence.current) return;
        watchForStall(cancelStalledSpeech);
        deviceSpeechStarted.current = performance.now();
        setPlaying(id);
        setNarrationAudible(true);
      };
      speech.onend = () => finish('ended');
      speech.onerror = () => finish('unavailable');
      utterance.current = speech;
      watchForStall(cancelStalledSpeech);
      synth.speak(speech);
      return true;
    }

    const fullText = leadIn ? `${leadIn.text} ${text}` : text;

    function play(key, next, fallbackText) {
      if (request !== sequence.current) return;
      const player = getPreloadedMinuteClip(key) || (onDemandAudio.current ||= new Audio());
      if (audio.current && audio.current !== player) clearMediaHandlers(audio.current);
      audio.current = player;
      activeCues.current = clockVisemeTimings[key] || null;
      // A network or decoding error can arrive through either the media event or play().
      let failed = false;
      const fallback = (error) => {
        if (failed || request !== sequence.current) return;
        failed = true;
        clearTimeout(stallTimer.current);
        clearMediaHandlers(player);
        player.pause();
        activeCues.current = null;
        setPlaying(null);
        setNarrationAudible(false);
        if (error?.name === 'NotAllowedError') finish('blocked');
        else if (error?.name === 'AbortError' || !speakWithDevice(fallbackText)) finish('unavailable');
      };
      const refreshStallTimer = () => watchForStall(() => fallback());
      let lastTime = 0;
      player.volume = mascotVoiceVolume;
      player.onplaying = () => {
        if (request !== sequence.current) return;
        refreshStallTimer();
        setPlaying(key === leadIn?.clip ? leadIn.clip : id);
        setNarrationAudible(!player.muted && player.volume > 0);
      };
      player.ontimeupdate = onComplete ? () => {
        if (player.currentTime <= lastTime) return;
        lastTime = player.currentTime;
        refreshStallTimer();
      } : null;
      player.onended = () => { if (!failed) next(); };
      player.onerror = () => fallback();
      const source = minuteClipSource(key);
      if (player.getAttribute('src') !== source) player.src = source;
      else if (player.currentTime > 0) player.currentTime = 0;
      refreshStallTimer();
      player.play().catch(fallback);
    }

    const playLine = () => {
      if (clip) play(clip, () => finish('ended'), text);
      else if (!speakWithDevice(text)) finish('unavailable');
    };
    if (leadIn) play(leadIn.clip, playLine, fullText);
    else playLine();
  }, [stop]);

  const readViseme = useCallback(() => {
    const cues = activeCues.current;
    const player = audio.current;
    if (cues && player && !player.paused && !player.ended && !player.muted && player.volume > 0) {
      return player.readyState < 3 || player.currentTime === 0 ? null : clockVisemeAt(cues, player.currentTime);
    }

    if (deviceSpeechStarted.current !== null && window.speechSynthesis.speaking) {
      return window.speechSynthesis.paused ? restViseme
        : approximateSpeechViseme((performance.now() - deviceSpeechStarted.current) / 1000);
    }
    return null;
  }, []);

  return { enabled, setVoiceEnabled, playing, isSpeaking, speak, stop, readViseme };
}

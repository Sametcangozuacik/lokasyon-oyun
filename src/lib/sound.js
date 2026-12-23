import { useCallback } from "react";
import { useStoredJSON, writeJSON } from "./storage";

const SOUND_KEY = "lokasyon_sound_enabled";

// Her ses: [frekans, dalga tipi, süre, gecikme, ses düzeyi]
const SOUNDS = {
  correct: [
    [523.25, "sine", 0.12, 0, 0.09],
    [659.25, "sine", 0.16, 0.06, 0.09],
  ],
  wrong: [
    [220, "triangle", 0.18, 0, 0.1],
    [175, "triangle", 0.24, 0.1, 0.1],
  ],
  streak: [
    [523.25, "sine", 0.12, 0, 0.09],
    [659.25, "sine", 0.12, 0.08, 0.09],
    [783.99, "sine", 0.22, 0.16, 0.11],
  ],
  tick: [[880, "sine", 0.05, 0, 0.04]],
  over: [
    [440, "sine", 0.15, 0, 0.08],
    [392, "sine", 0.15, 0.12, 0.08],
    [349.23, "sine", 0.3, 0.24, 0.09],
  ],
};

let context = null;

function getContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!context && AudioCtx) context = new AudioCtx();
  if (context?.state === "suspended") context.resume();
  return context;
}

function play(name) {
  const audio = getContext();
  if (!audio) return;

  SOUNDS[name].forEach(([frequency, type, length, delay, volume]) => {
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  });
}

export function useSound() {
  const soundOn = Boolean(useStoredJSON(SOUND_KEY, true));

  const playSound = useCallback((name) => soundOn && play(name), [soundOn]);
  const toggleSound = () => writeJSON(SOUND_KEY, !soundOn);

  return { soundOn, toggleSound, playSound };
}

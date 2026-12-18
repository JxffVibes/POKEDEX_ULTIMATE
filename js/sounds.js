
import { getData } from "./storage.js";

let audioContext = null;

export function playSound(type = "click") {
  if (!getData().settings.sounds) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    audioContext ||= new AudioContext();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const settings = {
      click: [520, 0.07],
      success: [760, 0.16],
      open: [420, 0.12],
      shiny: [1100, 0.22]
    };

    const [frequency, duration] = settings[type] || settings.click;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 1.4,
      audioContext.currentTime + duration
    );

    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Sound unavailable:", error);
  }
}

// Tiny synthesized sound effects for EMBER RUSH, built with the Web Audio
// API at run time. No audio files are loaded, so the game stays fully local.
export function createSound() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context === null) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function blip(startFreq, endFreq, seconds, kind, loudness) {
    if (muted) return;
    const audio = ensureContext();
    if (audio === null) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = kind;
    oscillator.frequency.setValueAtTime(startFreq, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), audio.currentTime + seconds);
    gain.gain.setValueAtTime(loudness, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
  }

  return {
    pickup(golden) {
      if (golden) blip(880, 1560, 0.16, 'sine', 0.12);
      else blip(620, 940, 0.1, 'sine', 0.09);
    },
    hit() {
      blip(220, 55, 0.35, 'sawtooth', 0.16);
    },
    wave() {
      blip(392, 784, 0.3, 'triangle', 0.12);
    },
    over() {
      blip(330, 82, 0.7, 'triangle', 0.14);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}

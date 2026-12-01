// Synthesized sound for GULLROCK — plain WebAudio, no audio files,
// no network. Every effect is a few oscillators / filtered noise
// bursts. Created lazily on the first user gesture, so browsers
// that block autoplay stay quiet until play starts.

let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ac() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 800) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  chop() { noise(0.09, 0.16, 500); tone(140, 0.08, 'triangle', 0.1, 70); },
  pickup() { tone(660, 0.09, 'sine', 0.1, 990); },
  build() { noise(0.18, 0.18, 350); tone(90, 0.2, 'triangle', 0.14, 55); },
  eat() { tone(420, 0.08, 'sine', 0.1, 300); tone(520, 0.1, 'sine', 0.08, 380); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.12, 90); },
  howl() { tone(520, 0.9, 'sine', 0.07, 880); tone(780, 0.7, 'sine', 0.04, 1040); },
  fire() { noise(0.5, 0.05, 1200); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 140)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 180)); },
  click() { tone(880, 0.05, 'sine', 0.07); },
};

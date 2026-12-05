export function hexToSolfeggioHz(hex: string): number {
  const clean = hex.replace('#', '').toLowerCase();
  const r = parseInt(clean.slice(0, 2) || '7c', 16);
  const g = parseInt(clean.slice(2, 4) || '3a', 16);
  const b = parseInt(clean.slice(4, 6) || 'ed', 16);

  // Map RGB dominance to Solfeggio frequencies (396, 417, 528, 639, 741, 852, 963 Hz)
  if (r > 200 && g < 100 && b < 100) return 396; // Root - Red
  if (r > 200 && g > 100 && b < 90) return 417; // Sacral - Orange/Amber
  if (r > 180 && g > 140 && b < 120) return 528; // Solar Plexus - Gold
  if (g >= r && g >= b) return 639; // Heart - Emerald/Turquoise
  if (b >= r && b >= g && r < 100) return 741; // Throat - Deep Blue
  if (r > 100 && b > 180) return 852; // Third Eye - Indigo/Violet
  return 963; // Crown - Luminous White/Violet
}

function writeString(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function encodeWavFromBuffer(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const arrayBuffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(arrayBuffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export async function generateAuraResonanceWav(primaryColorHex: string): Promise<Blob> {
  const sampleRate = 22050;
  const durationSec = 12;
  const totalSamples = sampleRate * durationSec;
  const offlineCtx = new OfflineAudioContext(1, totalSamples, sampleRate);

  const baseFreq = hexToSolfeggioHz(primaryColorHex);
  const harmonicFreq = baseFreq * 1.5; // Perfect fifth
  const subFreq = baseFreq * 0.5;

  const masterGain = offlineCtx.createGain();
  masterGain.gain.setValueAtTime(0.001, 0);
  masterGain.gain.exponentialRampToValueAtTime(0.28, 2.0);
  masterGain.gain.setValueAtTime(0.25, durationSec - 3.0);
  masterGain.gain.exponentialRampToValueAtTime(0.001, durationSec);
  masterGain.connect(offlineCtx.destination);

  const osc1 = offlineCtx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(baseFreq, 0);

  const osc2 = offlineCtx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(harmonicFreq, 0);

  const osc3 = offlineCtx.createOscillator();
  osc3.type = 'triangle';
  osc3.frequency.setValueAtTime(subFreq, 0);

  const g1 = offlineCtx.createGain();
  g1.gain.value = 0.55;
  const g2 = offlineCtx.createGain();
  g2.gain.value = 0.22;
  const g3 = offlineCtx.createGain();
  g3.gain.value = 0.2;

  osc1.connect(g1).connect(masterGain);
  osc2.connect(g2).connect(masterGain);
  osc3.connect(g3).connect(masterGain);

  osc1.start(0);
  osc2.start(0);
  osc3.start(0);
  osc1.stop(durationSec);
  osc2.stop(durationSec);
  osc3.stop(durationSec);

  const rendered = await offlineCtx.startRendering();
  return encodeWavFromBuffer(rendered);
}

export class AuraAmbientPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];

  public start(primaryColorHex: string): boolean {
    try {
      this.stopImmediate();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      const baseFreq = hexToSolfeggioHz(primaryColorHex);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 1.4);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = Math.min(1800, baseFreq * 2.2);

      filter.connect(masterGain).connect(ctx.destination);

      // Gentle breathing LFO modulating harmonic shimmer
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.16; // slow ~6s breath cycle
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.025;
      lfo.connect(lfoGain).connect(masterGain.gain);

      const oscMain = ctx.createOscillator();
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(baseFreq, ctx.currentTime);

      const oscFifth = ctx.createOscillator();
      oscFifth.type = 'sine';
      oscFifth.frequency.setValueAtTime(baseFreq * 1.5, ctx.currentTime);

      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.setValueAtTime(baseFreq * 0.5, ctx.currentTime);

      const gMain = ctx.createGain();
      gMain.gain.value = 0.55;
      const gFifth = ctx.createGain();
      gFifth.gain.value = 0.2;
      const gSub = ctx.createGain();
      gSub.gain.value = 0.18;

      oscMain.connect(gMain).connect(filter);
      oscFifth.connect(gFifth).connect(filter);
      oscSub.connect(gSub).connect(filter);

      oscMain.start();
      oscFifth.start();
      oscSub.start();
      lfo.start();

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.oscs = [oscMain, oscFifth, oscSub, lfo];
      return true;
    } catch {
      this.stopImmediate();
      return false;
    }
  }

  public stop(): void {
    const ctx = this.ctx;
    const masterGain = this.masterGain;
    const oscs = this.oscs;
    this.ctx = null;
    this.masterGain = null;
    this.oscs = [];

    if (!ctx || !masterGain) return;
    try {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // Ignore already stopped
          }
        });
        ctx.close().catch(() => {});
      }, 550);
    } catch {
      ctx.close().catch(() => {});
    }
  }

  private stopImmediate(): void {
    this.oscs.forEach((o) => {
      try {
        o.stop();
      } catch {
        // Ignore
      }
    });
    this.oscs = [];
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
  }
}

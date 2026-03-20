import { fft } from "fft-js";

const FFT_SIZE = 4096;
const HOP = FFT_SIZE / 2;

export function analyzeSpectral(buffer: Float32Array, sampleRate: number) {
  const bands = {
    sub: 0,
    bass: 0,
    lowMid: 0,
    mid: 0,
    highMid: 0,
    air: 0
  };

  let frames = 0;

  for (let i = 0; i < buffer.length - FFT_SIZE; i += HOP) {
    const slice = buffer.slice(i, i + FFT_SIZE);
    const phasors = fft(Array.from(slice));

    phasors.forEach((c: any, index: number) => {
      const freq = (index * sampleRate) / FFT_SIZE;
      const mag = Math.sqrt(c[0] ** 2 + c[1] ** 2);

      if (freq >= 20 && freq < 60) bands.sub += mag;
      else if (freq < 150) bands.bass += mag;
      else if (freq < 400) bands.lowMid += mag;
      else if (freq < 2000) bands.mid += mag;
      else if (freq < 6000) bands.highMid += mag;
      else if (freq <= 20000) bands.air += mag;
    });

    frames++;
  }

  const total =
    bands.sub +
    bands.bass +
    bands.lowMid +
    bands.mid +
    bands.highMid +
    bands.air;

  Object.keys(bands).forEach(key => {
    bands[key as keyof typeof bands] /= total || 1;
  });

  return bands;
}
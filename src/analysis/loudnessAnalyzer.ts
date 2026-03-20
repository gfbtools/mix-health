export function analyzeLoudness(buffer: Float32Array) {
  let sum = 0;
  let peak = 0;

  for (let i = 0; i < buffer.length; i++) {
    const s = buffer[i];
    sum += s * s;
    peak = Math.max(peak, Math.abs(s));
  }

  const rms = Math.sqrt(sum / buffer.length);
  const rmsDb = 20 * Math.log10(rms + 1e-9);
  const peakDb = 20 * Math.log10(peak + 1e-9);
  const crest = peakDb - rmsDb;

  return { rms: rmsDb, peak: peakDb, crest };
}
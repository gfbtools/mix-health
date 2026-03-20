export function analyzeTransients(buffer: Float32Array, sampleRate: number) {
  let peaks = 0;
  const threshold = 0.6;
  let lastPeak = 0;

  for (let i = 1; i < buffer.length; i++) {
    if (buffer[i] > threshold && i - lastPeak > sampleRate * 0.05) {
      peaks++;
      lastPeak = i;
    }
  }

  const duration = buffer.length / sampleRate;

  return { peakDensity: peaks / duration };
}
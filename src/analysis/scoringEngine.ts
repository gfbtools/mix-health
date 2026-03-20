export function scoreMix(metrics: any) {
  let score = 100;

  if (metrics.rms < -18) score -= 15;
  if (metrics.crest < 6) score -= 20;
  if (metrics.correlation < 0) score -= 20;
  if (metrics.widthIndex < 0.2) score -= 10;

  return Math.max(0, Math.round(score));
}
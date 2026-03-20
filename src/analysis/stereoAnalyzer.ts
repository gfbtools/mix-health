export function analyzeStereo(left: Float32Array, right: Float32Array) {
  let midEnergy = 0;
  let sideEnergy = 0;
  let correlation = 0;

  for (let i = 0; i < left.length; i++) {
    const L = left[i];
    const R = right[i];

    const mid = (L + R) / 2;
    const side = (L - R) / 2;

    midEnergy += mid * mid;
    sideEnergy += side * side;
    correlation += L * R;
  }

  correlation /= left.length;

  return {
    widthIndex: sideEnergy / (midEnergy + 1e-9),
    correlation
  };
} 
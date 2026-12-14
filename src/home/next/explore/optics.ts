// Bloom's pair. Equal strength point scatterers, coherent 1-D far field.
export const rulers = [
  [0, 1, 4, 10, 12, 17],
  [0, 1, 8, 11, 13, 17],
];
export function distances(xs: number[]) {
  return xs.flatMap((x, i) => xs.slice(i + 1).map((y) => Math.abs(y - x))).sort((a, b) => a - b);
}
export function field(xs: number[], f: number) {
  let re = 0,
    im = 0;
  for (const x of xs) {
    re += Math.cos(2 * Math.PI * x * f);
    im -= Math.sin(2 * Math.PI * x * f);
  }
  re /= xs.length;
  im /= xs.length;
  return { re, im, power: re * re + im * im };
}
export function specimen(i: number, reference: boolean) {
  return [...rulers[i]!, ...(reference ? [20] : [])];
}

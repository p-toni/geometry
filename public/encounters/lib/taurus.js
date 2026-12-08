// Naked-eye stars around the horns of Taurus. J2000 right ascension (hours), declination (deg), V magnitude.
// Bright-star catalogue values, rounded; enough to reproduce the patterns the eye knows.
export const STARS = [
  ['Aldebaran', 4.5987, 16.5093, 0.85], ['Elnath', 5.4382, 28.6075, 1.65], ['ζ Tau', 5.6274, 21.1425, 3.0],
  ['Alcyone', 3.7914, 24.1051, 2.87], ['Atlas', 3.8193, 24.0534, 3.62], ['Electra', 3.7479, 24.1133, 3.7],
  ['Maia', 3.7639, 24.3678, 3.87], ['Merope', 3.7721, 23.9483, 4.18], ['Taygeta', 3.7534, 24.4672, 4.3],
  ['Pleione', 3.8197, 24.1367, 5.05], ['Celaeno', 3.7466, 24.2894, 5.45], ['Asterope', 3.765, 24.5544, 5.76],
  ['γ Tau', 4.33, 15.6276, 3.65], ['δ¹ Tau', 4.3823, 17.5425, 3.76], ['ε Tau', 4.4769, 19.1804, 3.53],
  ['θ² Tau', 4.4778, 15.8708, 3.4], ['θ¹ Tau', 4.4763, 15.9622, 3.84], ['κ Tau', 4.4228, 22.2939, 4.21],
  ['υ Tau', 4.4383, 22.8136, 4.28], ['λ Tau', 4.0114, 12.4903, 3.47], ['ο Tau', 3.4136, 9.0289, 3.6],
  ['ξ Tau', 3.4528, 9.7328, 3.74], ['τ Tau', 4.7042, 22.9569, 4.27], ['ι Tau', 5.0498, 21.59, 4.64],
  ['119 Tau', 5.5313, 18.594, 4.38], ['136 Tau', 5.8916, 27.6122, 4.58],
  ['Betelgeuse', 5.9195, 7.4071, 0.5], ['Bellatrix', 5.4189, 6.3497, 1.64], ['Meissa', 5.5856, 9.9342, 3.39],
  ['φ¹ Ori', 5.5786, 9.4897, 4.39], ['φ² Ori', 5.6153, 9.2914, 4.09], ['χ¹ Ori', 5.9066, 20.2761, 4.39],
  ['χ² Ori', 6.0647, 20.1386, 4.63], ['ν Ori', 6.126, 14.7684, 4.42], ['ξ Ori', 6.2032, 14.2088, 4.45],
  ['π³ Ori', 4.8304, 6.9613, 3.19], ['π² Ori', 4.8434, 8.9003, 4.35], ['π⁴ Ori', 4.8535, 5.605, 3.69],
  ['μ Gem', 6.3827, 22.5136, 2.87], ['η Gem', 6.2479, 22.5068, 3.28], ['Alhena', 6.6285, 16.3993, 1.93],
  ['Mebsuta', 6.7322, 25.1311, 2.98], ['θ Aur', 5.9954, 37.2126, 2.62], ['Hassaleh', 4.9497, 33.1661, 2.69],
  ['η Aur', 5.1086, 41.2345, 3.17], ['ε Aur', 5.0328, 43.8233, 2.99], ['Capella', 5.2782, 45.998, 0.08],
  ['Menkalinan', 5.9921, 44.9474, 1.9],
];

// The Crab pulsar, the centre of Messier 1.
export const M1 = { ra: 5 + 34 / 60 + 31.94 / 3600, dec: 22 + 52.2 / 3600 };

// Gnomonic projection about (ra0, dec0). Returns degrees on the sky plane, x toward the west (east is left).
export function project(raH, decD, ra0 = M1.ra, dec0 = M1.dec) {
  const r = Math.PI / 180;
  const a = raH * 15 * r;
  const d = decD * r;
  const a0 = ra0 * 15 * r;
  const d0 = dec0 * r;
  const cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a - a0);
  const xi = (Math.cos(d) * Math.sin(a - a0)) / cosc;
  const eta = (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a - a0)) / cosc;
  return [-xi / r, eta / r];
}

// Galilean satellite positions, Meeus "Astronomical Algorithms" (2nd ed.) ch. 44, lower-accuracy method.
// Returns apparent offsets from Jupiter in Jupiter equatorial radii: x > 0 toward the west, y > 0 north.

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);

export function julianDay(year, month, day, hourUT = 0) {
  let y = year;
  let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + hourUT / 24 + b - 1524.5;
}

export function moons(jd) {
  const d = jd - 2451545.0;
  const V = 172.74 + 0.00111588 * d;
  const M = 357.529 + 0.9856003 * d;
  const N = 20.02 + 0.0830853 * d + 0.329 * sin(V);
  const J = 66.115 + 0.9025179 * d - 0.329 * sin(V);
  const A = 1.915 * sin(M) + 0.02 * sin(2 * M);
  const B = 5.555 * sin(N) + 0.168 * sin(2 * N);
  const K = J + A - B;
  const R = 1.00014 - 0.01671 * cos(M) - 0.00014 * cos(2 * M);
  const r = 5.20872 - 0.25208 * cos(N) - 0.00611 * cos(2 * N);
  const delta = Math.sqrt(r * r + R * R - 2 * r * R * cos(K));
  const psi = Math.asin((R / delta) * sin(K)) / RAD;
  const lambda = 34.35 + 0.083091 * d + 0.329 * sin(V) + B;
  const DS = 3.12 * sin(lambda + 42.8);
  const DE = DS - 2.22 * sin(psi) * cos(lambda + 22) - 1.3 * ((r - delta) / delta) * sin(lambda - 100.5);
  const t = d - delta / 173;
  let u1 = 163.8069 + 203.4058646 * t + psi - B;
  let u2 = 358.414 + 101.2916335 * t + psi - B;
  let u3 = 5.7176 + 50.234518 * t + psi - B;
  let u4 = 224.8092 + 21.48798 * t + psi - B;
  const G = 331.18 + 50.310482 * t;
  const H = 87.45 + 21.569231 * t;
  const c1 = 0.473 * sin(2 * (u1 - u2));
  const c2 = 1.065 * sin(2 * (u2 - u3));
  const c3 = 0.165 * sin(G);
  const c4 = 0.843 * sin(H);
  const r1 = 5.9057 - 0.0244 * cos(2 * (u1 - u2));
  const r2 = 9.3966 - 0.0882 * cos(2 * (u2 - u3));
  const r3 = 14.9883 - 0.0216 * cos(G);
  const r4 = 26.3627 - 0.1939 * cos(H);
  const us = [u1 + c1, u2 + c2, u3 + c3, u4 + c4];
  const rs = [r1, r2, r3, r4];
  return us.map((u, i) => ({
    name: ['Io', 'Europa', 'Ganymede', 'Callisto'][i],
    u,
    r: rs[i],
    x: rs[i] * sin(u),
    y: -rs[i] * cos(u) * sin(DE),
    // z > 0: the satellite is nearer to us than Jupiter is
    z: -rs[i] * cos(u),
  })).map((m) => ({ ...m, DE, delta }));
}

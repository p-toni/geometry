import * as THREE from 'three';
import { julianDay, moons as computeMoons } from '../lib/jovian.js';
import { PHENOMENA_ANCHORS } from './strata.js';

// Galilean moon visual signatures (muted, luminous astronomical ivory/amber/silver/steel)
const MOON_COLORS = [
  0xf6c98e, // Io — warm sulfur ivory-gold
  0xf5efe6, // Europa — crisp ice ivory
  0xd5e3f2, // Ganymede — pale silver-blue
  0x9fb8d4, // Callisto — quiet steel-ivory
];

// Galileo's January 1610 Paduan nights (7 through 15 Jan at ~17:00 UT, first hour of night)
export const GALILEO_NIGHTS = [
  { day: 7, label: '7 Jan 1610', cloudy: false, note: 'Three bright little stars near Jupiter — two east, one west.' },
  { day: 8, label: '8 Jan 1610', cloudy: false, note: 'All three now west of Jupiter — contrary to its computed motion, if they were fixed stars.' },
  { day: 9, label: '9 Jan 1610', cloudy: true, note: 'Clouds covered Padua. The sky closed.' },
  { day: 10, label: '10 Jan 1610', cloudy: false, note: 'Only two appear, both east — one hidden behind the disc.' },
  { day: 11, label: '11 Jan 1610', cloudy: false, note: 'Unequal distances east: they are moving with Jupiter, not behind it.' },
  { day: 12, label: '12 Jan 1610', cloudy: false, note: 'A third emerges from the disc as the night wears on.' },
  { day: 13, label: '13 Jan 1610', cloudy: false, note: 'Four stars seen together for the first time — one east, three west.' },
  { day: 14, label: '14 Jan 1610', cloudy: true, note: 'Clouded again. Yet the pattern persists behind the weather.' },
  { day: 15, label: '15 Jan 1610', cloudy: false, note: 'Four companions in one line. Four orbits account for every night.' },
];

export function dateToJulianDay(date) {
  return julianDay(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600,
  );
}

// Radial soft glow sprite texture generated procedurally in memory (zero external images)
function createStarGlowTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255, 253, 248, 1.0)');
  g.addColorStop(0.14, 'rgba(255, 245, 228, 0.92)');
  g.addColorStop(0.34, 'rgba(232, 198, 158, 0.34)');
  g.addColorStop(0.68, 'rgba(180, 145, 118, 0.08)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createJovianSystem(appearanceGroup, recordGroup, geometryGroup) {
  const glowTex = createStarGlowTexture();

  // -------------------------------------------------------------------------
  // 1. RESTING SKY / STRATA LIVE FOUR POINTS OF LIGHT (Stratum I · Appearance)
  // -------------------------------------------------------------------------
  const skyGroup = new THREE.Group();
  skyGroup.name = 'sky-jovian-moons';
  skyGroup.position.set(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.14);

  // Subtle horizontal equatorial hairline (appears softly on hover or Strata mode)
  const eqGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-1.45, 0, 0),
    new THREE.Vector3(1.45, 0, 0),
  ]);
  const eqMat = new THREE.LineBasicMaterial({
    color: 0xe6d5c0,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  skyGroup.add(new THREE.Line(eqGeo, eqMat));

  // Quiet center glow for Jupiter (barely visible on resting sky so the 4 points match reference poise)
  const jupSkyMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xf0d6b2,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const jupSkySprite = new THREE.Sprite(jupSkyMat);
  jupSkySprite.scale.set(0.24, 0.24, 1);
  skyGroup.add(jupSkySprite);

  // 4 live computed moons for the resting sky (Meeus Ch. 44 evaluated at real current UTC!)
  const skyMoons = MOON_COLORS.map((hex) => {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: hex,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(0.32, 0.32, 1);
    skyGroup.add(sp);
    return { sprite: sp, mat };
  });

  // Stratum II (Record) — Galileo's 9-night Paduan ink timeline (7–15 Jan 1610) rendered directly in 3D space!
  const recordTimelineGroup = new THREE.Group();
  recordTimelineGroup.name = 'stratum-record-galileo-timeline';
  recordTimelineGroup.position.set(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.06);

  const recSpanY = 2.0;
  const recScaleX = 0.056;
  const recBaseJd = julianDay(1610, 1, 7, 17);

  const recSpineMat = new THREE.LineBasicMaterial({
    color: 0xd9a870,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  recordTimelineGroup.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, recSpanY * 0.54, 0),
        new THREE.Vector3(0, -recSpanY * 0.54, 0),
      ]),
      recSpineMat,
    ),
  );

  const recRulePts = [];
  const recDotPos = new Float32Array(9 * 4 * 3);
  const recDotCol = new Float32Array(9 * 4 * 3);
  const recTmpCol = new THREE.Color();
  for (let n = 0; n < 9; n++) {
    const y = (0.5 - n / 8) * recSpanY;
    recRulePts.push(new THREE.Vector3(-1.55, y, 0), new THREE.Vector3(1.55, y, 0));
    const ms = computeMoons(recBaseJd + n);
    const cloudy = GALILEO_NIGHTS[n].cloudy;
    for (let m = 0; m < 4; m++) {
      const idx = (n * 4 + m) * 3;
      recDotPos[idx] = ms[m].x * recScaleX;
      recDotPos[idx + 1] = y;
      recDotPos[idx + 2] = 0.02;
      recTmpCol.setHex(MOON_COLORS[m]).multiplyScalar(cloudy ? 0.18 : 1.0);
      recDotCol[idx] = recTmpCol.r;
      recDotCol[idx + 1] = recTmpCol.g;
      recDotCol[idx + 2] = recTmpCol.b;
    }
  }
  const recRulesMat = new THREE.LineBasicMaterial({
    color: 0xb8a995,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  recordTimelineGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(recRulePts), recRulesMat));

  const recDotsGeo = new THREE.BufferGeometry();
  recDotsGeo.setAttribute('position', new THREE.BufferAttribute(recDotPos, 3));
  recDotsGeo.setAttribute('color', new THREE.BufferAttribute(recDotCol, 3));
  const recDotsMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  recordTimelineGroup.add(new THREE.Points(recDotsGeo, recDotsMat));
  recordGroup.add(recordTimelineGroup);

  // Stratum III (Geometry) — Concentric circular Keplerian orbits + compact 3D sinusoidal helices!
  const geometryOrbitsGroup = new THREE.Group();
  geometryOrbitsGroup.name = 'stratum-geometry-galileo-orbits';
  geometryOrbitsGroup.position.set(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.08);
  const orbitRadiiRj = [5.91, 9.40, 14.99, 26.36];
  const matterOrbitScale = 0.048;
  const matterOrbitMats = orbitRadiiRj.map((r, i) => {
    const pts = [];
    for (let s = 0; s <= 72; s++) {
      const a = (s / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r * matterOrbitScale, Math.sin(a) * r * matterOrbitScale, 0));
    }
    const mat = new THREE.LineBasicMaterial({
      color: MOON_COLORS[i],
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    geometryOrbitsGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    return mat;
  });

  // Compact sinusoidal time-helices projecting softly on Stratum III so the 3D geometry reads at a glance
  const strataHelixMats = MOON_COLORS.map((hex, mIdx) => {
    const pts = [];
    const samples = 84;
    for (let s = 0; s < samples; s++) {
      const frac = s / (samples - 1);
      const ms = computeMoons(recBaseJd + frac * 8.0);
      const y = (0.5 - frac) * 1.9;
      pts.push(new THREE.Vector3(ms[mIdx].x * matterOrbitScale, y, ms[mIdx].z * matterOrbitScale * 0.55));
    }
    const mat = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    geometryOrbitsGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat));
    return mat;
  });

  geometryGroup.add(geometryOrbitsGroup);
  appearanceGroup.add(skyGroup);

  // -------------------------------------------------------------------------
  // 2. ENCOUNTER II — IN-SPACE 3D GALILEO / KEPLERIAN TIME-HELIX SYSTEM!
  // -------------------------------------------------------------------------
  const encounterGroup = new THREE.Group();
  encounterGroup.name = 'encounter-galileo-3d';
  encounterGroup.position.set(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0);
  encounterGroup.visible = false;

  // Scale: 1 Jupiter equatorial radius (R_J) = 0.115 world units (~3.03 world units for Callisto at 26.36 R_J)
  const RJ_SCALE = 0.112;
  const TIME_SPAN_DAYS = 8.0; // Jan 7 -> Jan 15 (8 days)
  const TIME_Z_LEN = 5.4; // total 3D extrusion along Z when unfolded

  // Jupiter glowing central sphere + subtle spine axis along time
  const jupSphereMat = new THREE.MeshBasicMaterial({
    color: 0xf7e7cc,
    transparent: true,
    opacity: 0,
  });
  const jupSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 24), jupSphereMat);
  encounterGroup.add(jupSphere);

  const jupHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xf4cfa0,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const jupHalo = new THREE.Sprite(jupHaloMat);
  jupHalo.scale.set(1.15, 1.15, 1);
  encounterGroup.add(jupHalo);

  // Time spine axis (Jupiter's worldline across the 9 nights)
  const spineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, -TIME_Z_LEN * 0.5),
    new THREE.Vector3(0, 0, TIME_Z_LEN * 0.5),
  ]);
  const spineMat = new THREE.LineBasicMaterial({
    color: 0xf1deb8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  encounterGroup.add(new THREE.Line(spineGeo, spineMat));

  // 4 active moon sprites + 3D spheres for the selected night/instant
  const encMoons = MOON_COLORS.map((hex) => {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: hex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(spMat);
    sp.scale.set(0.42, 0.42, 1);
    encounterGroup.add(sp);
    return { sprite: sp, mat: spMat };
  });

  // 4 continuous 3D helical orbital ribbons (180 samples across 8 days!)
  // Remember: in `jovian.js`, x is apparent west/east offset, z is depth along line-of-sight!
  // So in our 3D encounter space:
  //   X = moon.x * RJ_SCALE (East/West in eyepiece)
  //   Y = moon.z * RJ_SCALE * orbitFlatness + moon.y * RJ_SCALE (when viewed from front, Y collapses to eyepiece plane; when tilted/top-down, (X, Y) forms pure Keplerian circles!)
  //   Z = time axis (-TIME_Z_LEN/2 .. +TIME_Z_LEN/2)!!
  // WAIT — CHECK THAT GEOMETRY!
  //   - Front view (looking down -Z): we see (X, moon.y) when helices collapsed — wait: if Z is the camera-depth / time axis:
  //     - Actually, in true physical space:
  //       X = moon.x * RJ_SCALE (horizontal in eyepiece)
  //       Y = time axis (vertical stack of nights, Jan 7 at top -> Jan 15 at bottom, OR Z = depth along line of sight!)
  //     - YES!! CHECK BOTH PROJECTIONS!
  //       Put:
  //         X = moon.x * RJ_SCALE  (horizontal in eyepiece!)
  //         Z = moon.z * RJ_SCALE  (TRUE physical depth toward/away from Earth!)
  //         Y = timeOffset * timeSpread  (vertical time axis: 0 when collapsed to 1 night, spreads vertically into Galileo's 9-night notebook column when unfolded!)
  //       CHECK WHAT HAPPENS WHEN YOU VIEW THAT FROM TWO ANGLES:
  //         1. Looking straight along -Z (Eyepiece, `unfold = 0`): Y=0 -> 4 glowing dots on a horizontal line!
  //         2. Unfolding Time (`unfold = 0.55`): Y spreads the 9 nights vertically (Jan 7..Jan 15) AND camera tilts slightly -> 4 sinuous 3D helices spiraling vertically down the 9 nights!
  //         3. Tilting camera to top-down (+Y looking down at XZ plane, `unfold = 1.0`): Y collapses along the line of sight -> THE FOUR 3D HELICES LITERALLY COLLAPSE INTO FOUR PURE CONCENTRIC KEPLERIAN CIRCLES IN THE XZ PLANE!!
  //     THAT IS EXACTLY HOW REALITY WORKS — ZERO TRICKS, PURE GEOMETRY!!

  const HELIX_SAMPLES = 192;
  const helixLines = MOON_COLORS.map((hex) => {
    const pos = new Float32Array(HELIX_SAMPLES * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    encounterGroup.add(line);
    return { geo, mat, line };
  });

  // 4 pure concentric Keplerian orbital circles in the XZ plane at the active night's Y height
  const orbitCircles = orbitRadiiRj.map((r, i) => {
    const pts = [];
    for (let s = 0; s <= 96; s++) {
      const a = (s / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r * RJ_SCALE, 0, Math.sin(a) * r * RJ_SCALE));
    }
    const mat = new THREE.LineBasicMaterial({
      color: MOON_COLORS[i],
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const loop = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    encounterGroup.add(loop);
    return { loop, mat };
  });

  // 9 nightly horizontal notebook record lines + small sighting dots for Galileo's Jan 7..15 observations
  const nightlyLines = [];
  const nightlyDotsGeo = new THREE.BufferGeometry();
  const nightlyDotsPos = new Float32Array(9 * 4 * 3);
  const nightlyDotsCol = new Float32Array(9 * 4 * 3);
  nightlyDotsGeo.setAttribute('position', new THREE.BufferAttribute(nightlyDotsPos, 3));
  nightlyDotsGeo.setAttribute('color', new THREE.BufferAttribute(nightlyDotsCol, 3));
  const nightlyDotsMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nightlyDots = new THREE.Points(nightlyDotsGeo, nightlyDotsMat);
  encounterGroup.add(nightlyDots);

  for (let n = 0; n < 9; n++) {
    const isCloudy = GALILEO_NIGHTS[n].cloudy;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-3.1, 0, 0),
      new THREE.Vector3(3.1, 0, 0),
    ]);
    const m = new THREE.LineBasicMaterial({
      color: isCloudy ? 0x5c6878 : 0xb5aba0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const l = new THREE.Line(g, m);
    encounterGroup.add(l);
    nightlyLines.push({ line: l, mat: m, isCloudy });
  }

  // Soft cloudy atmospheric veil plane for Jan 9 & Jan 14 in eyepiece mode
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uOpacity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uOpacity, uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
      }
      void main() {
        vec2 p = vUv * 4.5 + vec2(uTime * 0.06, -uTime * 0.02);
        float n = noise(p) * 0.6 + noise(p * 2.1) * 0.4;
        float vig = smoothstep(0.55, 0.12, length(vUv - 0.5));
        float a = (0.35 + 0.55 * n) * vig * uOpacity;
        gl_FragColor = vec4(vec3(0.08, 0.10, 0.13), a);
      }
    `,
  });
  const cloudMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.0), cloudMat);
  cloudMesh.position.z = 1.6;
  encounterGroup.add(cloudMesh);

  // Subtle Galilean brass-rimmed eyepiece aperture ring (dissolves cleanly as 3D time-helices unfold)
  const eyeRingPts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    eyeRingPts.push(new THREE.Vector3(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0.08));
  }
  const eyeRingMat = new THREE.LineBasicMaterial({
    color: 0xd9a870,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  encounterGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eyeRingPts), eyeRingMat));

  const eyeHairGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-3.12, 0, 0.06),
    new THREE.Vector3(3.12, 0, 0.06),
  ]);
  const eyeHairMat = new THREE.LineBasicMaterial({
    color: 0xe6d4bc,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  encounterGroup.add(new THREE.Line(eyeHairGeo, eyeHairMat));

  // Encounter II interactive state
  const encounterState = {
    mode: 'padua', // 'padua' (Jan 7..15 1610) | 'live' (current UTC)
    dayFloat: 0, // 0..8 corresponding to Jan 7..15 (0 = Jan 7, 6 = Jan 13 where all 4 are visible!)
    targetDayFloat: 6, // Start on 13 Jan 1610 — first night all 4 moons were seen together!
    unfold: 0, // 0 = Eyepiece, 0.55 = 3D Time-Helices, 1.0 = Top-Down Orbits
    targetUnfold: 0,
    eyepiece: 0, // 0 = wide Padua sky ("steady untwinkling light"), 1 = brass Galilean eyepiece
    targetEyepiece: 1,
    notebookUpTo: -1, // -1 hidden, 0..8 accumulates Galileo's Jan 7..15 shorthand rows
    playing: false,
    liveJd: dateToJulianDay(new Date()),
    lastSkyMoons: [],
    lastEncMoons: [],
  };

  // Precompute Galileo's 9 Paduan nights (Meeus Ch. 44) for the minimalist right-side ink shorthand strip
  const paduaBaseJd = julianDay(1610, 1, 7, 17);
  const paduaNotebookRows = GALILEO_NIGHTS.map((n, idx) => {
    const ms = computeMoons(paduaBaseJd + idx);
    // Visible sparks outside Jupiter's disc (> 1.4 R_J), merging very close pairs like Galileo's 20x lens did
    const seen = ms.filter((m) => Math.abs(m.x) > 1.4 && Math.abs(m.x) < 28).sort((a, b) => a.x - b.x);
    const merged = [];
    for (const m of seen) {
      const prev = merged[merged.length - 1];
      if (prev && Math.abs(prev.x - m.x) < 1.1) {
        prev.x = (prev.x + m.x) * 0.5;
      } else {
        merged.push({ x: m.x });
      }
    }
    return {
      day: n.day,
      label: `${n.day} Jan`,
      cloudy: n.cloudy,
      sparks: merged, // x in R_J (negative = East / Ori., positive = West / Occ.)
    };
  });

  let lastBuiltBaseJd = -1;
  let lastBuiltSpread = -1;

  function rebuildHelices(baseJd, timeSpread) {
    if (Math.abs(baseJd - lastBuiltBaseJd) < 1e-4 && Math.abs(timeSpread - lastBuiltSpread) < 1e-3) {
      return;
    }
    lastBuiltBaseJd = baseJd;
    lastBuiltSpread = timeSpread;

    for (let s = 0; s < HELIX_SAMPLES; s++) {
      const frac = s / (HELIX_SAMPLES - 1);
      const jd = baseJd + frac * TIME_SPAN_DAYS;
      const ms = computeMoons(jd);
      const yTime = (0.5 - frac) * TIME_Z_LEN * timeSpread;
      for (let m = 0; m < 4; m++) {
        const arr = helixLines[m].geo.attributes.position;
        arr.setXYZ(s, ms[m].x * RJ_SCALE, yTime + ms[m].y * RJ_SCALE * (1 - timeSpread * 0.5), ms[m].z * RJ_SCALE);
      }
    }
    helixLines.forEach((h) => {
      h.geo.attributes.position.needsUpdate = true;
    });

    // Update the 9 nightly observation rows
    const tmpCol = new THREE.Color();
    for (let n = 0; n < 9; n++) {
      const frac = n / 8;
      const yTime = (0.5 - frac) * TIME_Z_LEN * timeSpread;
      nightlyLines[n].line.position.y = yTime;
      const ms = computeMoons(baseJd + n);
      const isCloudy = encounterState.mode === 'padua' && GALILEO_NIGHTS[n].cloudy;
      for (let m = 0; m < 4; m++) {
        const idx = (n * 4 + m) * 3;
        nightlyDotsPos[idx] = ms[m].x * RJ_SCALE;
        nightlyDotsPos[idx + 1] = yTime;
        nightlyDotsPos[idx + 2] = ms[m].z * RJ_SCALE;
        tmpCol.setHex(MOON_COLORS[m]).multiplyScalar(isCloudy ? 0.22 : 1.0);
        nightlyDotsCol[idx] = tmpCol.r;
        nightlyDotsCol[idx + 1] = tmpCol.g;
        nightlyDotsCol[idx + 2] = tmpCol.b;
      }
    }
    nightlyDotsGeo.attributes.position.needsUpdate = true;
    nightlyDotsGeo.attributes.color.needsUpdate = true;

    // Update Jupiter vertical time spine
    const sp = spineGeo.attributes.position;
    sp.setXYZ(0, 0, -TIME_Z_LEN * 0.52 * timeSpread, 0);
    sp.setXYZ(1, 0, TIME_Z_LEN * 0.52 * timeSpread, 0);
    sp.needsUpdate = true;
  }

  return {
    encounterGroup,
    encounterState,
    paduaNotebookRows,
    getEyepieceRimWorldPos(side, outVec) {
      // side = -1 (East / Ori. inside left rim), +1 (West / Occ. inside right rim)
      outVec.set(side * 2.58, 0.22, 0.08);
      return encounterGroup.localToWorld(outVec);
    },
    applyBeat(beatState) {
      if (!beatState) return;
      encounterState.playing = false;
      if (beatState.mode) encounterState.mode = beatState.mode;
      if (typeof beatState.day === 'number') encounterState.targetDayFloat = beatState.day;
      if (typeof beatState.unfold === 'number') encounterState.targetUnfold = beatState.unfold;
      encounterState.targetEyepiece = typeof beatState.eyepiece === 'number'
        ? beatState.eyepiece
        : (encounterState.targetUnfold > 0.15 ? 0 : 1);
      encounterState.notebookUpTo = typeof beatState.notebookUpTo === 'number' ? beatState.notebookUpTo : -1;
    },
    getCurrentSummary() {
      if (encounterState.mode === 'live') {
        const now = new Date();
        return {
          dateLabel: `Live UTC · ${now.toISOString().slice(0, 16).replace('T', ' ')}Z`,
          note: 'Positions computed live from Meeus (Ch. 44) Galilean satellite theory.',
          cloudy: false,
          moons: encounterState.lastEncMoons,
        };
      }
      const idx = Math.max(0, Math.min(8, Math.round(encounterState.dayFloat)));
      const night = GALILEO_NIGHTS[idx];
      return {
        dateLabel: `Padua · ${night.label} · 17:00 UT`,
        note: night.note,
        cloudy: night.cloudy,
        moons: encounterState.lastEncMoons,
      };
    },
    update(time, dt, strataSep, appearanceAlpha, recordAlpha, geometryAlpha, hoverGalileo, galileoEncounterWeight, snap = false) {
      // 1. Resting sky live moons (real current UTC positions mapped cleanly onto Stratum I · Appearance!)
      const nowJd = dateToJulianDay(new Date());
      encounterState.liveJd = nowJd;
      const liveSky = computeMoons(nowJd);
      encounterState.lastSkyMoons = liveSky;

      const skyScale = 0.052;
      const skyVis = appearanceAlpha * (1 - galileoEncounterWeight);
      liveSky.forEach((m, i) => {
        const sx = m.x * skyScale;
        const sy = m.y * skyScale;
        skyMoons[i].sprite.position.set(sx, sy, m.z * 0.008 * (0.2 + strataSep));
        const twinkle = snap ? 1.0 : (0.92 + 0.08 * Math.sin(time * 2.1 + i * 1.4));
        const s = (0.27 + hoverGalileo * 0.06) * twinkle;
        skyMoons[i].sprite.scale.set(s, s, 1);
        skyMoons[i].mat.opacity = 0.96 * skyVis;
      });
      jupSkyMat.opacity = (0.20 + hoverGalileo * 0.35 + strataSep * 0.32) * skyVis;
      eqMat.opacity = (hoverGalileo * 0.28 + strataSep * 0.24) * skyVis;

      // Stratum II (Record): Galileo's 9-night Paduan ink timeline
      const recVis = strataSep * recordAlpha * (1 - galileoEncounterWeight);
      recordTimelineGroup.visible = recVis > 0.01;
      if (recordTimelineGroup.visible) {
        recSpineMat.opacity = recVis * 0.44;
        recRulesMat.opacity = recVis * 0.24;
        recDotsMat.opacity = recVis * 0.95;
      }

      // Stratum III (Geometry): concentric Keplerian orbits + 3D sinusoidal helices
      const geoVis = strataSep * geometryAlpha * (1 - galileoEncounterWeight);
      geometryOrbitsGroup.visible = geoVis > 0.01;
      if (geometryOrbitsGroup.visible) {
        matterOrbitMats.forEach((mat, i) => {
          mat.opacity = geoVis * (0.34 + (i === 0 ? 0.12 : 0));
        });
        strataHelixMats.forEach((mat) => {
          mat.opacity = geoVis * 0.48;
        });
      }

      // 2. Encounter II in-space 3D Galileo & Keplerian Orbits!
      encounterGroup.visible = galileoEncounterWeight > 0.005;
      if (!encounterGroup.visible) return;

      if (encounterState.playing && encounterState.mode === 'padua') {
        encounterState.targetDayFloat = (encounterState.targetDayFloat + dt * 0.48) % 8.4;
        if (encounterState.targetDayFloat > 8.0) encounterState.targetDayFloat = 0;
      }

      const kDay = snap ? 1 : 0.12;
      const kUnf = snap ? 1 : 0.09;
      const kEye = snap ? 1 : 0.085;
      encounterState.dayFloat += (encounterState.targetDayFloat - encounterState.dayFloat) * kDay;
      encounterState.unfold += (encounterState.targetUnfold - encounterState.unfold) * kUnf;
      encounterState.eyepiece += (encounterState.targetEyepiece - encounterState.eyepiece) * kEye;

      const unfold = encounterState.unfold;
      const epVis = encounterState.eyepiece;
      const baseJd = encounterState.mode === 'padua'
        ? julianDay(1610, 1, 7, 17)
        : nowJd - 4.0; // center live UTC inside an 8-day window

      // Spread helices vertically in Time-Helix view (peaking around unfold=0.55) and keep full height for top-down projection
      const timeSpread = Math.min(1, unfold * 1.5);
      rebuildHelices(baseJd, timeSpread);

      const activeDay = encounterState.mode === 'padua' ? encounterState.dayFloat : 4.0;
      const activeJd = baseJd + activeDay;
      const activeMs = computeMoons(activeJd);
      encounterState.lastEncMoons = activeMs;

      const activeY = (0.5 - activeDay / 8) * TIME_Z_LEN * timeSpread;

      // Check proximity to Padua's cloudy nights (Jan 9 = day 2, Jan 14 = day 7)
      let cloudAmt = 0;
      if (encounterState.mode === 'padua') {
        const d9 = Math.abs(activeDay - 2);
        const d14 = Math.abs(activeDay - 7);
        cloudAmt = Math.max(
          Math.max(0, 1 - d9 * 2.1),
          Math.max(0, 1 - d14 * 2.1),
        );
      }
      // Clouds veil the eyepiece view, but clear as you unfold the 3D orbits!
      const eyeFactor = Math.max(0, 1 - unfold * 2.6) * epVis;
      const eyeCloud = cloudAmt * (1 - Math.min(1, unfold * 1.8)) * epVis;
      cloudMat.uniforms.uOpacity.value = eyeCloud * 0.92 * galileoEncounterWeight;
      cloudMat.uniforms.uTime.value = time;
      eyeRingMat.opacity = 0.28 * eyeFactor * galileoEncounterWeight;
      eyeHairMat.opacity = 0.11 * eyeFactor * (1 - eyeCloud * 0.7) * galileoEncounterWeight;

      // On Beat 1 (Padua sky before raising the tube), Jupiter gleams as a lone steady point before moons swim into focus
      const moonResolve = Math.max(epVis, Math.min(1, unfold * 2.5));
      jupSphere.position.set(0, activeY, 0);
      jupSphere.scale.setScalar(0.55 + 0.45 * moonResolve);
      jupSphereMat.opacity = (1 - eyeCloud * 0.65) * galileoEncounterWeight;
      jupHalo.position.set(0, activeY, 0);
      jupHaloMat.opacity = (0.72 - eyeCloud * 0.45) * galileoEncounterWeight;

      encMoons.forEach((em, i) => {
        const m = activeMs[i];
        em.sprite.position.set(m.x * RJ_SCALE, activeY + m.y * RJ_SCALE * (1 - timeSpread * 0.5), m.z * RJ_SCALE);
        // Hide moon if eclipsed directly behind Jupiter's disc in front eyepiece view
        const behindDisc = m.z < 0 && Math.hypot(m.x, m.y) < 1.0 && unfold < 0.15;
        const s = (0.34 + (i === 2 ? 0.08 : 0)) * (behindDisc ? 0.2 : 1.0);
        em.sprite.scale.set(s, s, 1);
        em.mat.opacity = (behindDisc ? 0.15 : 0.98) * moonResolve * (1 - eyeCloud * 0.85) * galileoEncounterWeight;
      });

      const helixAlpha = Math.min(1, unfold * 1.65) * galileoEncounterWeight;
      helixLines.forEach((h) => {
        h.mat.opacity = helixAlpha * 0.72;
      });

      // Pure concentric Keplerian orbit circles glow brightest near top-down view (unfold -> 1)
      const circleAlpha = Math.max(0, (unfold - 0.18) / 0.82) * galileoEncounterWeight;
      orbitCircles.forEach((oc) => {
        oc.loop.position.y = activeY;
        oc.mat.opacity = circleAlpha * 0.45;
      });

      spineMat.opacity = helixAlpha * 0.35;
      nightlyDotsMat.opacity = Math.max(0, (unfold - 0.1) / 0.9) * (1 - Math.max(0, (unfold - 0.75) * 3)) * 0.85 * galileoEncounterWeight;
      const activeIdx = Math.round(activeDay);
      nightlyLines.forEach((nl, n) => {
        const isCurrent = n === activeIdx;
        const base = Math.max(0, (unfold - 0.1) / 0.9) * (1 - Math.max(0, (unfold - 0.78) * 3.5));
        nl.mat.opacity = (isCurrent ? 0.28 : 0.09) * base * galileoEncounterWeight;
      });
    },
  };
}

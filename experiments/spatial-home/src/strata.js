import * as THREE from 'three';
import { STAGE_W, STAGE_H } from './starfield.js';

// Four epistemic Modes of Observation — how the same reality becomes intelligible
// across different representations (no website layers, no forced thesis mappings).
export const STRATA_DEFS = [
  {
    id: 0,
    numeral: 'I',
    name: 'Appearance',
    subtitle: 'What meets the eye or film',
    desc: 'Direct perception before reconstruction — the 1054 guest star beside Taurus, four sparks along one line, an unexplained X-ray shadow.',
    note: 'Crab: the 1054 guest star · Jupiter: 1D line of four points · DNA: diffraction shadow',
    accent: 0xf1ede8,
  },
  {
    id: 1,
    numeral: 'II',
    name: 'Record',
    subtitle: 'What instruments & patience register',
    desc: 'Separated measurements across wavelength, time, and scattering angle — where hidden patterns first begin to diverge from direct sight.',
    note: 'Crab: five aligned wavelengths · Jupiter: nine January nights · DNA: Bragg layer lines',
    accent: 0xd9a870,
  },
  {
    id: 2,
    numeral: 'III',
    name: 'Geometry',
    subtitle: 'What representation reconstructs',
    desc: 'The underlying three-dimensional physical structures that account for the record — a shock shell and spinning core, circular orbits, a double helix.',
    note: 'Crab: 3D shell & pulsar axis · Jupiter: circular orbits · DNA: double-helix scatterer',
    accent: 0x7db8e8,
  },
  {
    id: 3,
    numeral: 'IV',
    name: 'Field',
    subtitle: 'The larger sky in which everything sits',
    desc: 'Forty-eight J2000 stars across the horns of Taurus and the surrounding dark sky — the stable reference frame against which change becomes legible.',
    note: '48 J2000 Taurus coordinates · gnomonic sky projection',
    accent: 0x6286b0,
  },
];

// Anchors of the 3 phenomena on the 16x12 spatial plane
export const PHENOMENA_ANCHORS = {
  crab: new THREE.Vector2(4.97, 3.10),
  galileo: new THREE.Vector2(0.90, 0.54),
  photo51: new THREE.Vector2(-3.25, -1.82),
};

function createCircleLoop(radius, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

export function createStrataArchitecture(stratumGroups) {
  const slabs = [];
  const pickMeshes = [];

  const slabW = STAGE_W;
  const slabH = STAGE_H;

  STRATA_DEFS.forEach((def, idx) => {
    const holder = new THREE.Group();
    holder.name = `slab-chrome-${idx}`;

    // Translucent obsidian-slate observation plane (completely invisible at strataSep = 0!)
    const fillMat = new THREE.MeshBasicMaterial({
      color: idx === 3 ? 0x070b14 : 0x0c1321,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fillMesh = new THREE.Mesh(new THREE.PlaneGeometry(slabW, slabH), fillMat);
    fillMesh.userData.stratumIdx = idx;
    holder.add(fillMesh);
    pickMeshes.push(fillMesh);

    // Subtle extruded glass perimeter
    const rimPts = [
      new THREE.Vector3(-slabW / 2, slabH / 2, 0),
      new THREE.Vector3(slabW / 2, slabH / 2, 0),
      new THREE.Vector3(slabW / 2, -slabH / 2, 0),
      new THREE.Vector3(-slabW / 2, -slabH / 2, 0),
      new THREE.Vector3(-slabW / 2, slabH / 2, 0),
    ];
    const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPts);
    const rimMat = new THREE.LineBasicMaterial({
      color: 0x8fb4d8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    holder.add(new THREE.Line(rimGeo, rimMat));

    const subRimPts = rimPts.map((p) => new THREE.Vector3(p.x, p.y, -0.16));
    const subRimMat = new THREE.LineBasicMaterial({
      color: 0x4b6a8a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    holder.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(subRimPts), subRimMat));

    const postPts = [];
    for (let c = 0; c < 4; c++) {
      postPts.push(rimPts[c], subRimPts[c]);
    }
    holder.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(postPts), subRimMat));

    // Minimalist scientific calibration markings distinct to each observation mode
    const detailGroup = new THREE.Group();
    const detailMat = new THREE.LineBasicMaterial({
      color: def.accent,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    if (idx === 0) {
      // Stratum I (Appearance): three optical aperture rings marking the three phenomena
      Object.values(PHENOMENA_ANCHORS).forEach((pos) => {
        const ring = new THREE.Line(createCircleLoop(0.58, 48), detailMat);
        ring.position.set(pos.x, pos.y, 0.02);
        detailGroup.add(ring);
      });
    } else if (idx === 1) {
      // Stratum II (Record): subtle diagonal connecting the three measurement records + central reference reticle
      detailGroup.add(new THREE.Line(createCircleLoop(2.6, 84), detailMat));
      const axesGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0.02),
        new THREE.Vector3(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.02),
        new THREE.Vector3(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.02),
        new THREE.Vector3(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.02),
      ]);
      detailGroup.add(new THREE.LineSegments(axesGeo, detailMat));
    } else if (idx === 3) {
      // Stratum IV (Field): whisper-fine celestial coordinate grid
      const gridPts = [];
      for (let gx = -7; gx <= 7; gx += 2) {
        gridPts.push(new THREE.Vector3(gx, -5.6, 0.01), new THREE.Vector3(gx, 5.6, 0.01));
      }
      for (let gy = -5; gy <= 5; gy += 2) {
        gridPts.push(new THREE.Vector3(-7.6, gy, 0.01), new THREE.Vector3(7.6, gy, 0.01));
      }
      detailGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), detailMat));
    }

    holder.add(detailGroup);
    stratumGroups[idx].add(holder);

    slabs.push({
      idx,
      holder,
      fillMat,
      rimMat,
      subRimMat,
      detailMat,
      detailGroup,
      calloutLocal: new THREE.Vector3(-slabW * 0.5, 0, 0),
    });
  });

  // Vertical luminous projection sightlines piercing all 4 epistemic strata at the 3 phenomena
  const pillarsGroup = new THREE.Group();
  pillarsGroup.name = 'vertical-sightlines';

  const pillarConfigs = [
    { key: 'crab', pos: PHENOMENA_ANCHORS.crab, color: 0xe4aa68 },
    { key: 'galileo', pos: PHENOMENA_ANCHORS.galileo, color: 0xf5eedb },
    { key: 'photo51', pos: PHENOMENA_ANCHORS.photo51, color: 0x86c0ee },
  ];

  const pillars = pillarConfigs.map((cfg) => {
    const lineGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array([cfg.pos.x, cfg.pos.y, -4.5, cfg.pos.x, cfg.pos.y, 4.5]);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pillarsGroup.add(new THREE.Line(lineGeo, lineMat));

    const moteCount = 4;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: cfg.color,
      size: 0.13,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    pillarsGroup.add(new THREE.Points(moteGeo, moteMat));

    return { cfg, lineGeo, lineMat, moteGeo, moteMat, moteCount };
  });

  // Subtle exterior reference grid beneath Stratum IV (visible only in Strata mode)
  const floorGridGroup = new THREE.Group();
  const floorMat = new THREE.LineBasicMaterial({
    color: 0x5d84ab,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const extPts = [];
  for (let gx = -12; gx <= 12; gx += 2) {
    extPts.push(new THREE.Vector3(gx, -10, 0), new THREE.Vector3(gx, 10, 0));
  }
  for (let gy = -10; gy <= 10; gy += 2) {
    extPts.push(new THREE.Vector3(-12, gy, 0), new THREE.Vector3(12, gy, 0));
  }
  floorGridGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(extPts), floorMat));

  return {
    slabs,
    pickMeshes,
    pillarsGroup,
    floorGridGroup,
    update(time, strataSep, layerZs, isolatedIdx, hoveredIdx, encounterAlpha) {
      const visible = strataSep * (1 - encounterAlpha);
      slabs.forEach((s, idx) => {
        const isIso = isolatedIdx === idx;
        const isDim = isolatedIdx !== null && !isIso;
        const isHov = hoveredIdx === idx;

        const dimMult = isDim ? 0.22 : 1.0;
        const baseFill = idx === 3 ? 0.40 : 0.18;
        s.fillMat.opacity = visible * baseFill * dimMult;

        s.rimMat.color.setHex(isIso ? 0xe4aa68 : isHov ? 0xf5eedb : 0x7ea5cc);
        s.rimMat.opacity = visible * (isIso ? 0.85 : isHov ? 0.65 : 0.34) * dimMult;
        s.subRimMat.opacity = visible * 0.22 * dimMult;

        const detailBase = idx === 1 ? 0.22 : idx === 0 ? 0.26 : 0.14;
        s.detailMat.opacity = visible * (isIso ? detailBase * 1.6 : detailBase) * dimMult;
      });

      const zTop = layerZs[0];
      const zBot = layerZs[3];
      const pillarFade = Math.max(0, (strataSep - 0.08) / 0.92) * (1 - encounterAlpha);
      const isoMult = isolatedIdx !== null ? 0.24 : 0.56;

      pillars.forEach((p, pIdx) => {
        const pos = p.lineGeo.attributes.position;
        pos.setXYZ(0, p.cfg.pos.x, p.cfg.pos.y, zBot);
        pos.setXYZ(1, p.cfg.pos.x, p.cfg.pos.y, zTop);
        pos.needsUpdate = true;
        p.lineMat.opacity = pillarFade * isoMult;

        const mPos = p.moteGeo.attributes.position;
        for (let m = 0; m < p.moteCount; m++) {
          const frac = (time * 0.16 + pIdx * 0.31 + m / p.moteCount) % 1;
          const mz = zBot + (zTop - zBot) * frac;
          mPos.setXYZ(m, p.cfg.pos.x, p.cfg.pos.y, mz);
        }
        mPos.needsUpdate = true;
        p.moteMat.opacity = pillarFade * (isolatedIdx !== null ? 0.35 : 0.82);
      });

      floorGridGroup.position.z = zBot - 1.3;
      floorMat.opacity = pillarFade * 0.08;
    },
  };
}

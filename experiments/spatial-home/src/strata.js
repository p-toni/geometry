import * as THREE from 'three';
import { STAGE_W, STAGE_H } from './starfield.js';

export const STRATA_DEFS = [
  {
    id: 0,
    numeral: 'I',
    name: 'Language',
    role: 'Typography, purpose & navigation',
    thesis: 'What it understands changes what it can discover next.',
    note: 'Editorial plane · Junicode VF & Aileron',
    accent: 0xf1ede8,
  },
  {
    id: 1,
    numeral: 'II',
    name: 'Phenomena',
    role: 'Three live encounters with reality',
    thesis: 'Contact with reality transforms both its understanding and its instruments.',
    note: 'Meeus Ch. 44 ephemeris · GPU Bessel J₀ · NASA 5-band Crab',
    accent: 0xd99b6c,
  },
  {
    id: 2,
    numeral: 'III',
    name: 'Optics',
    role: 'Light, diffraction & spectral instruments',
    thesis: 'Construction allows it to reach further.',
    note: 'Diffraction geometry · wavelength dispersion · optical corona',
    accent: 0xe4aa68,
  },
  {
    id: 3,
    numeral: 'IV',
    name: 'Matter',
    role: 'Nebular filaments, orbits & molecular geometry',
    thesis: 'Representation allows it to see differently.',
    note: 'Volumetric M1 relief · helical scatterers · Keplerian paths',
    accent: 0x7db8e8,
  },
  {
    id: 4,
    numeral: 'V',
    name: 'Field',
    role: 'Deep-space Taurus J2000 sky substrate',
    thesis: 'A bounded learner cannot carry the whole world.',
    note: '48 J2000 Taurus bright-star coordinates · gnomonic projection',
    accent: 0x5d84ab,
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

  // Build one translucent glass slab frame + luminous rim + subtle corner ticks per stratum
  STRATA_DEFS.forEach((def, idx) => {
    const holder = new THREE.Group();
    holder.name = `slab-chrome-${idx}`;

    // Translucent obsidian-slate glass fill (invisible at strataSep = 0!)
    const fillMat = new THREE.MeshBasicMaterial({
      color: idx === 4 ? 0x070b14 : 0x0d1524,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const fillMesh = new THREE.Mesh(new THREE.PlaneGeometry(slabW, slabH), fillMat);
    fillMesh.userData.stratumIdx = idx;
    holder.add(fillMesh);
    pickMeshes.push(fillMesh);

    // Subtle extruded thickness lip on the slab perimeter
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
    const rimLine = new THREE.Line(rimGeo, rimMat);
    holder.add(rimLine);

    // Lower rim edge to give glass slab physical depth (-0.18 Z thickness)
    const subRimPts = rimPts.map((p) => new THREE.Vector3(p.x, p.y, -0.18));
    const subRimGeo = new THREE.BufferGeometry().setFromPoints(subRimPts);
    const subRimMat = new THREE.LineBasicMaterial({
      color: 0x4b6a8a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const subRimLine = new THREE.Line(subRimGeo, subRimMat);
    holder.add(subRimLine);

    // Corner vertical posts connecting top & bottom rims
    const postPts = [];
    for (let c = 0; c < 4; c++) {
      postPts.push(rimPts[c], subRimPts[c]);
    }
    const postLine = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(postPts), subRimMat);
    holder.add(postLine);

    // Architectural calibration hairline ticks unique to each stratum
    const detailGroup = new THREE.Group();
    const detailMat = new THREE.LineBasicMaterial({
      color: def.accent,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    if (idx === 0) {
      // Stratum I (Language): subtle editorial margin guides & 3 optical aperture circles over the phenomena
      const marginGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-slabW * 0.456, slabH * 0.46, 0.02),
        new THREE.Vector3(-slabW * 0.456, -slabH * 0.46, 0.02),
        new THREE.Vector3(-slabW * 0.456, slabH * 0.42, 0.02),
        new THREE.Vector3(slabW * 0.46, slabH * 0.42, 0.02),
      ]);
      detailGroup.add(new THREE.LineSegments(marginGeo, detailMat));
      Object.values(PHENOMENA_ANCHORS).forEach((pos) => {
        const ring = new THREE.Line(createCircleLoop(0.62, 48), detailMat);
        ring.position.set(pos.x, pos.y, 0.02);
        detailGroup.add(ring);
      });
    } else if (idx === 2) {
      // Stratum III (Optics): central optical astrolabe / calibration rings & diagonal constellation axis
      [1.4, 2.8, 4.4].forEach((r) => {
        detailGroup.add(new THREE.Line(createCircleLoop(r, 96), detailMat));
      });
      const axesGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-slabW * 0.46, 0, 0.02),
        new THREE.Vector3(slabW * 0.46, 0, 0.02),
        new THREE.Vector3(0, -slabH * 0.46, 0.02),
        new THREE.Vector3(0, slabH * 0.46, 0.02),
        // Subtle diagonal connecting the 3 phenomena
        new THREE.Vector3(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0.03),
        new THREE.Vector3(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.03),
        new THREE.Vector3(PHENOMENA_ANCHORS.galileo.x, PHENOMENA_ANCHORS.galileo.y, 0.03),
        new THREE.Vector3(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.03),
      ]);
      detailGroup.add(new THREE.LineSegments(axesGeo, detailMat));

      // Degree tick ring on r = 2.8
      const tickPts = [];
      for (let t = 0; t < 36; t++) {
        const a = (t / 36) * Math.PI * 2;
        const rIn = t % 3 === 0 ? 2.60 : 2.70;
        tickPts.push(new THREE.Vector3(Math.cos(a) * rIn, Math.sin(a) * rIn, 0.02));
        tickPts.push(new THREE.Vector3(Math.cos(a) * 2.88, Math.sin(a) * 2.88, 0.02));
      }
      detailGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tickPts), detailMat));
    } else if (idx === 4) {
      // Stratum V (Field): fine celestial coordinate grid on the substrate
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
      // Anchor on left-middle edge of each slab so projected stratum pills space cleanly without ever crowding the top edge
      calloutLocal: new THREE.Vector3(-slabW * 0.5, 0, 0),
    });
  });

  // Vertical luminous optical sightlines piercing all 5 strata at the 3 phenomena anchors!
  const pillarsGroup = new THREE.Group();
  pillarsGroup.name = 'vertical-sightlines';

  const pillarConfigs = [
    { key: 'crab', pos: PHENOMENA_ANCHORS.crab, color: 0xe4aa68 },
    { key: 'galileo', pos: PHENOMENA_ANCHORS.galileo, color: 0xf5eedb },
    { key: 'photo51', pos: PHENOMENA_ANCHORS.photo51, color: 0x86c0ee },
  ];

  const pillars = pillarConfigs.map((cfg) => {
    const lineGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array([cfg.pos.x, cfg.pos.y, -5, cfg.pos.x, cfg.pos.y, 5]);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    pillarsGroup.add(line);

    // Traveling luminous photon motes rising along each sightline
    const moteCount = 5;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: cfg.color,
      size: 0.14,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    pillarsGroup.add(motes);

    return { cfg, lineGeo, lineMat, moteGeo, moteMat, moteCount };
  });

  // Subtle exterior compass arcs around the 3D rig (visible only in Strata mode)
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
        const baseFill = idx === 4 ? 0.42 : 0.20;
        s.fillMat.opacity = visible * baseFill * dimMult;

        s.rimMat.color.setHex(isIso ? 0xe4aa68 : isHov ? 0xf5eedb : 0x7ea5cc);
        s.rimMat.opacity = visible * (isIso ? 0.85 : isHov ? 0.65 : 0.34) * dimMult;
        s.subRimMat.opacity = visible * 0.22 * dimMult;

        const detailBase = idx === 2 ? 0.34 : idx === 0 ? 0.24 : 0.16;
        s.detailMat.opacity = visible * (isIso ? detailBase * 1.6 : detailBase) * dimMult;

        // Subtle rotation of optics calibration ring in Strata mode
        if (idx === 2) {
          s.detailGroup.rotation.z = Math.sin(time * 0.12) * 0.04;
        }
      });

      // Update vertical optical sightlines from Stratum V (z4) up to Stratum I (z0)
      const zTop = layerZs[0];
      const zBot = layerZs[4];
      const pillarFade = Math.max(0, (strataSep - 0.08) / 0.92) * (1 - encounterAlpha);
      const isoMult = isolatedIdx !== null ? 0.22 : 0.55;

      pillars.forEach((p, pIdx) => {
        const pos = p.lineGeo.attributes.position;
        pos.setXYZ(0, p.cfg.pos.x, p.cfg.pos.y, zBot);
        pos.setXYZ(1, p.cfg.pos.x, p.cfg.pos.y, zTop);
        pos.needsUpdate = true;
        p.lineMat.opacity = pillarFade * isoMult;

        const mPos = p.moteGeo.attributes.position;
        for (let m = 0; m < p.moteCount; m++) {
          const frac = (time * 0.18 + pIdx * 0.29 + m / p.moteCount) % 1;
          const mz = zBot + (zTop - zBot) * frac;
          mPos.setXYZ(m, p.cfg.pos.x, p.cfg.pos.y, mz);
        }
        mPos.needsUpdate = true;
        p.moteMat.opacity = pillarFade * (isolatedIdx !== null ? 0.35 : 0.85);
      });

      floorGridGroup.position.z = zBot - 1.4;
      floorMat.opacity = pillarFade * 0.09;
    },
  };
}

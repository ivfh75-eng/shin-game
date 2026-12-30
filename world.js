(() => {
  'use strict';

  const WORLD_SIZE = 3600;
  const VILLAGE_CENTER = 1800;
  const VILLAGE_RADIUS = 310;
  const DOME_HEIGHT = 28.0;
  const TERRAIN_CHUNK_SIZE = 240;
  const TERRAIN_GRID_STEP = 10;
  const WATER_LEVEL = -0.78;

  // Точные высоты мощения в деревне (1:1 с 3D-геометрией)
  const H_ROAD = 0.16;
  const H_CURB = 0.30;
  const H_PLAZA = 0.16;
  const H_TERRACE = 0.30;
  const H_POLY_FLOOR = 0.14;

  const OUTDOOR_POLYGONS = [
    { x: VILLAGE_CENTER + 455, z: VILLAGE_CENTER + 58, r: 44, id: 'east' },
    { x: VILLAGE_CENTER - 455, z: VILLAGE_CENTER - 58, r: 44, id: 'west' }
  ];

  // ==================== 5 ВЕЛИКИХ ЗЕМЕЛЬ (КАЖДАЯ 3600 × 3600 М) ====================
  const LOCATIONS = [
    {
      id: 'konoha',
      name: 'Скрытый Лист',
      region: 'Страна Огня',
      kanji: '火',
      emblem: 'leaf',
      inkColor: '#255422',
      fillColor: 'rgba(126, 178, 102, 0.42)',
      mapPos: [0.51, 0.56],
      skyTop: '#3672ad', skyMid: '#8bc0de', skyHor: '#efe3cb', fogColor: 0xc4dce6,
      biome: 'forest',
      seed: 101,
      desc: 'Великая земля высоких раскидистых лесов, холмов, рек и цветущей сакуры. В центре возвышается открытая Резиденция Каге, вокруг — крепостная стена с башенными воротами, додзё и полигоны с манекенами.',
      palette: {
        wall: 0xf0e4cc, trim: 0x5c3a21, roof: 0x2c5933, wood: 0x855835,
        leaf: 0x3b7838, sakura: 0xf2a9c0, plaza: 0xcab89b, road: 0xb9a78a, curb: 0x8a8278,
        lantern: 0xffe4a1, gate: 0xa62522, domeStone: 0x857e74, banner: 0x2e6635,
        carpet: 0x9c2320, grassLow: 0x5d8b4a, grassHigh: 0x4c743e, cliff: 0x7a736b, bank: 0xc0ae8b, moss: 0x576f45
      },
      countryPoly: [
        [0.37, 0.44], [0.49, 0.41], [0.61, 0.47], [0.65, 0.58],
        [0.57, 0.72], [0.43, 0.72], [0.36, 0.60]
      ]
    },
    {
      id: 'suna',
      name: 'Скрытый Песок',
      region: 'Страна Ветра',
      kanji: '風',
      emblem: 'sand',
      inkColor: '#8c5616',
      fillColor: 'rgba(218, 184, 114, 0.46)',
      mapPos: [0.21, 0.69],
      skyTop: '#4a81b0', skyMid: '#a5cadb', skyHor: '#f2dac0', fogColor: 0xded0b5,
      biome: 'desert',
      seed: 202,
      desc: 'Бескрайние золотые дюны, глубокие каньоны из песчаника и древний оазис. Селение укрыто массивным песчаниковым сводом с четырьмя крепостными воротами и полигонами.',
      palette: {
        wall: 0xe6cfa2, trim: 0x856338, roof: 0xa16025, wood: 0x91673f,
        leaf: 0x6a7a3c, sakura: 0xdba866, plaza: 0xd4bb8c, road: 0xc4a97a, curb: 0x9c8663,
        lantern: 0xffd584, gate: 0x9c391d, domeStone: 0xb89f76, banner: 0xb37126,
        carpet: 0xa3431c, grassLow: 0xcfb17a, grassHigh: 0xb8955e, cliff: 0x9e7854, bank: 0xbfa06c, moss: 0xab8e5d
      },
      countryPoly: [
        [0.06, 0.49], [0.25, 0.50], [0.36, 0.60], [0.37, 0.76],
        [0.24, 0.88], [0.09, 0.84], [0.05, 0.66]
      ]
    },
    {
      id: 'kiri',
      name: 'Скрытый Туман',
      region: 'Страна Воды',
      kanji: '水',
      emblem: 'mist',
      inkColor: '#1b506e',
      fillColor: 'rgba(116, 174, 172, 0.42)',
      mapPos: [0.83, 0.66],
      skyTop: '#4c7691', skyMid: '#94b7c4', skyHor: '#d6e4e8', fogColor: 0xbdcfd6,
      biome: 'mist',
      seed: 303,
      desc: 'Островная держава широких рек, скалистых берегов и туманных кедровых рощ. Открытая Резиденция Мизукаге, базальтовые стены и прибрежные полигоны.',
      palette: {
        wall: 0xdee6e8, trim: 0x3b4d59, roof: 0x224a66, wood: 0x5c4c42,
        leaf: 0x2b665b, sakura: 0x8cc2da, plaza: 0x9eacb0, road: 0x8c9ca1, curb: 0x67757a,
        lantern: 0xc4f2ff, gate: 0x285070, domeStone: 0x6b7b82, banner: 0x235978,
        carpet: 0x1f4f6e, grassLow: 0x4c7a67, grassHigh: 0x3b6355, cliff: 0x5c686e, bank: 0x96a39c, moss: 0x47665c
      },
      countryPoly: [
        [0.77, 0.52], [0.89, 0.55], [0.93, 0.68], [0.86, 0.80],
        [0.75, 0.77], [0.73, 0.62]
      ]
    },
    {
      id: 'iwa',
      name: 'Скрытый Камень',
      region: 'Страна Земли',
      kanji: '土',
      emblem: 'stone',
      inkColor: '#7a2c1e',
      fillColor: 'rgba(186, 140, 108, 0.44)',
      mapPos: [0.24, 0.27],
      skyTop: '#4270a3', skyMid: '#9bb9cf', skyHor: '#ebd9c5', fogColor: 0xcfd0ca,
      biome: 'canyon',
      seed: 404,
      desc: 'Горная держава красных скал, глубоких ущелий и ступенчатых плато. В центре — открытая Резиденция Цучикаге, красная крепостная стена и горные полигоны.',
      palette: {
        wall: 0xdcc5b4, trim: 0x61382d, roof: 0x7d281f, wood: 0x734b35,
        leaf: 0x5a6d37, sakura: 0xd97d64, plaza: 0xb69c8c, road: 0xa68c7c, curb: 0x7d6559,
        lantern: 0xffc98a, gate: 0x8e251a, domeStone: 0x8f6758, banner: 0x8a2d22,
        carpet: 0x87271d, grassLow: 0x967d63, grassHigh: 0x7c6451, cliff: 0x745546, bank: 0xad9379, moss: 0x7a654f
      },
      countryPoly: [
        [0.06, 0.12], [0.39, 0.10], [0.46, 0.28], [0.37, 0.44],
        [0.21, 0.48], [0.06, 0.45]
      ]
    },
    {
      id: 'kumo',
      name: 'Скрытое Облако',
      region: 'Страна Молнии',
      kanji: '雷',
      emblem: 'cloud',
      inkColor: '#3f3d75',
      fillColor: 'rgba(148, 152, 194, 0.42)',
      mapPos: [0.76, 0.24],
      skyTop: '#2e5a99', skyMid: '#7da5d1', skyHor: '#e0e6ee', fogColor: 0xc1cddb,
      biome: 'highlands',
      seed: 505,
      desc: 'Высокогорный край отвесных утёсов, горных потоков и светлых храмов. Открытая Резиденция Райкаге, гранитная стена и горные тренировочные поля.',
      palette: {
        wall: 0xebebf0, trim: 0x4d5369, roof: 0x333960, wood: 0x635d6e,
        leaf: 0x3e6d5b, sakura: 0xc2c9ed, plaza: 0xc2c6d2, road: 0xb0b5c4, curb: 0x7d8394,
        lantern: 0xfff0a6, gate: 0x3b467a, domeStone: 0x7f8594, banner: 0x474e85,
        carpet: 0x353d73, grassLow: 0x5c8168, grassHigh: 0x4d6b5e, cliff: 0x6d7380, bank: 0xb0b5bd, moss: 0x546e63
      },
      countryPoly: [
        [0.57, 0.10], [0.92, 0.12], [0.94, 0.34], [0.80, 0.41],
        [0.64, 0.38], [0.54, 0.25]
      ]
    }
  ];

  const WORLD_MAP_GEO = {
    mainland: [
      [0.04, 0.09], [0.43, 0.07], [0.52, 0.14], [0.58, 0.09], [0.94, 0.10],
      [0.96, 0.34], [0.84, 0.42], [0.71, 0.39], [0.64, 0.45], [0.68, 0.59],
      [0.62, 0.72], [0.55, 0.78], [0.44, 0.76], [0.38, 0.84], [0.24, 0.90],
      [0.08, 0.86], [0.03, 0.65], [0.04, 0.45]
    ],
    islands: [
      [[0.75, 0.51], [0.90, 0.54], [0.94, 0.69], [0.87, 0.82], [0.74, 0.78], [0.71, 0.62]],
      [[0.70, 0.44], [0.75, 0.45], [0.74, 0.50], [0.69, 0.49]],
      [[0.89, 0.43], [0.95, 0.44], [0.94, 0.49], [0.88, 0.48]],
      [[0.64, 0.79], [0.71, 0.80], [0.70, 0.86], [0.63, 0.85]],
      [[0.46, 0.82], [0.54, 0.83], [0.52, 0.89], [0.45, 0.88]]
    ]
  };

  let activeLand = LOCATIONS[0];

  function setActiveLand(landOrId) {
    if (typeof landOrId === 'string') {
      const found = LOCATIONS.find(l => l.id === landOrId);
      if (found) activeLand = found;
    } else if (landOrId && landOrId.id) {
      activeLand = landOrId;
    }
    rebuildActiveBridges();
    return activeLand;
  }

  function getActiveLand() {
    return activeLand;
  }

  // ==================== ПРОСТРАНСТВЕННАЯ СЕТКА КОЛЛАЙДЕРОВ ====================
  class SpatialColliderGrid {
    constructor(cellSize = 24) {
      this.cellSize = cellSize;
      this.inv = 1 / cellSize;
      this.cells = new Map();
      this.stamp = 0;
    }
    clear() { this.cells.clear(); }
    insert(box) {
      const x0 = Math.floor(box.minX * this.inv);
      const x1 = Math.floor(box.maxX * this.inv);
      const z0 = Math.floor(box.minZ * this.inv);
      const z1 = Math.floor(box.maxZ * this.inv);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gz = z0; gz <= z1; gz++) {
          const key = (gx << 12) ^ gz;
          let arr = this.cells.get(key);
          if (!arr) { arr = []; this.cells.set(key, arr); }
          arr.push(box);
        }
      }
    }
    insertAll(list) {
      for (let i = 0; i < list.length; i++) this.insert(list[i]);
    }
    query(minX, maxX, minZ, maxZ, out) {
      out.length = 0;
      const st = ++this.stamp;
      const x0 = Math.floor(minX * this.inv);
      const x1 = Math.floor(maxX * this.inv);
      const z0 = Math.floor(minZ * this.inv);
      const z1 = Math.floor(maxZ * this.inv);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gz = z0; gz <= z1; gz++) {
          const arr = this.cells.get((gx << 12) ^ gz);
          if (!arr) continue;
          for (let i = 0; i < arr.length; i++) {
            const b = arr[i];
            if (b._qs !== st) {
              b._qs = st;
              out.push(b);
            }
          }
        }
      }
      return out;
    }
  }

  // ==================== ГЛАДКАЯ 3D-ФОРМУЛА КРЕПОСТНОГО СВОДА ====================
  function getDomeProfileAtT(t) {
    const tc = Math.max(0, Math.min(1, t));
    const y = tc * DOME_HEIGHT;
    const curveIn = 9.6 * tc * tc;
    const thick = 6.0 - 1.2 * tc;
    const rMid = VILLAGE_RADIUS - curveIn;
    return { rOuter: rMid + thick * 0.5, rInner: rMid - thick * 0.5, y };
  }

  function getDomeSurfaceAt(theta, y, side) {
    const t = Math.max(0, Math.min(1, y / DOME_HEIGHT));
    const pr = getDomeProfileAtT(t);
    const r = side > 0 ? pr.rOuter : pr.rInner;
    const rx = Math.cos(theta), rz = Math.sin(theta);

    const drdy = (-19.2 * t + (side > 0 ? -0.6 : 0.6)) / DOME_HEIGHT;
    const invLen = 1 / Math.hypot(drdy, 1);

    const tx = rx * drdy * invLen;
    const ty = invLen;
    const tz = rz * drdy * invLen;

    const nx = (side > 0 ? rx : -rx) * invLen;
    const ny = (side > 0 ? -drdy : drdy) * invLen;
    const nz = (side > 0 ? rz : -rz) * invLen;

    return {
      x: VILLAGE_CENTER + rx * r,
      y: t * DOME_HEIGHT,
      z: VILLAGE_CENTER + rz * r,
      r, nx, ny, nz, tx, ty, tz
    };
  }

  function isInGatehouseZone(dx, dz) {
    const adx = Math.abs(dx), adz = Math.abs(dz);
    return (adx < 16.0 && adz > 286) || (adz < 16.0 && adx > 286);
  }

  function resolveDomeCollision(pos, pRad, pHeight, stepUpMax, velY, groundYOut) {
    const dx = pos.x - VILLAGE_CENTER;
    const dz = pos.z - VILLAGE_CENTER;
    const dist = Math.hypot(dx, dz);
    if (dist < 290 || dist > 320) return groundYOut;
    if (isInGatehouseZone(dx, dz)) return groundYOut;

    const topProf = getDomeProfileAtT(1.0);
    if (pos.y >= DOME_HEIGHT - stepUpMax && velY <= 0.8) {
      if (dist >= topProf.rInner - 1.2 - pRad && dist <= topProf.rOuter + 1.2 + pRad) {
        return Math.max(groundYOut, DOME_HEIGHT);
      }
      return groundYOut;
    }

    if (pos.y < DOME_HEIGHT - stepUpMax && pos.y + pHeight > -2.0) {
      const yLow = Math.max(0, Math.min(DOME_HEIGHT, pos.y + 0.25));
      const yHigh = Math.max(0, Math.min(DOME_HEIGHT, pos.y + pHeight - 0.15));
      const pLow = getDomeProfileAtT(yLow / DOME_HEIGHT);
      const pHigh = getDomeProfileAtT(yHigh / DOME_HEIGHT);
      const rIn = Math.min(pLow.rInner, pHigh.rInner);
      const rOut = Math.max(pLow.rOuter, pHigh.rOuter);

      if (dist + pRad > rIn && dist - pRad < rOut) {
        const invD = 1 / Math.max(0.001, dist);
        const rx = dx * invD, rz = dz * invD;
        const rMid = (rIn + rOut) * 0.5;
        if (dist < rMid) {
          const tgt = rIn - pRad;
          pos.x = VILLAGE_CENTER + rx * tgt;
          pos.z = VILLAGE_CENTER + rz * tgt;
        } else {
          const tgt = rOut + pRad;
          pos.x = VILLAGE_CENTER + rx * tgt;
          pos.z = VILLAGE_CENTER + rz * tgt;
        }
      }
    }
    return groundYOut;
  }

  // ==================== РЕЛЬЕФ, РЕКИ, МОЩЕНИЕ И ДОРОГИ ====================
  function mulberry32(seed) {
    return function() {
      let t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function getWildMask(x, z) {
    const d = Math.hypot(x - VILLAGE_CENTER, z - VILLAGE_CENTER);
    let m = d <= VILLAGE_RADIUS + 20 ? 0 : smoothstep(VILLAGE_RADIUS + 20, VILLAGE_RADIUS + 94, d);

    for (let i = 0; i < OUTDOOR_POLYGONS.length; i++) {
      const p = OUTDOOR_POLYGONS[i];
      const dp = Math.hypot(x - p.x, z - p.z);
      if (dp < p.r + 36) {
        const pm = smoothstep(p.r - 4, p.r + 36, dp);
        if (pm < m) m = pm;
      }
    }
    return m;
  }

  function getNorthRiverZ(x, land = activeLand) {
    const ph = (land.seed % 17) * 0.4;
    return 1120 + Math.sin(x * 0.0027 + ph) * 115 + Math.cos(x * 0.0062) * 35;
  }
  function getSouthRiverZ(x, land = activeLand) {
    const ph = (land.seed % 13) * 0.5;
    return 2480 + Math.cos(x * 0.0025 + ph) * 115 + Math.sin(x * 0.0058) * 35;
  }

  function getRiverDepth(x, z, wildMask, land) {
    if (wildMask <= 0.04) return 0;
    const d1 = Math.abs(z - getNorthRiverZ(x, land));
    const d2 = Math.abs(z - getSouthRiverZ(x, land));
    const minD = Math.min(d1, d2);
    const halfW = land.biome === 'mist' ? 30 : (land.biome === 'desert' ? 18 : 24);
    if (minD > halfW + 18) return 0;
    return (1 - smoothstep(halfW - 6, halfW + 18, minD)) * wildMask;
  }

  function getRoadDist(x, z) {
    const dx = Math.abs(x - VILLAGE_CENTER);
    const dz = Math.abs(z - VILLAGE_CENTER);
    return Math.min(dx, dz);
  }

  function getAnalyticalHeight(x, z, land = activeLand) {
    const wild = getWildMask(x, z);
    if (wild <= 0.001) return 0;

    const ph = land.seed * 0.73;
    let amp1 = 17.5, amp2 = 6.8, amp3 = 2.6, ridgeAmp = 9.5, base = 5.4;
    if (land.biome === 'desert') { amp1 = 13.5; amp2 = 5.0; amp3 = 1.6; ridgeAmp = 6.0; base = 4.0; }
    else if (land.biome === 'canyon') { amp1 = 21.0; amp2 = 8.4; amp3 = 3.2; ridgeAmp = 14.0; base = 7.4; }
    else if (land.biome === 'highlands') { amp1 = 23.0; amp2 = 8.8; amp3 = 3.4; ridgeAmp = 16.0; base = 8.0; }
    else if (land.biome === 'mist') { amp1 = 14.5; amp2 = 5.8; amp3 = 2.2; ridgeAmp = 8.0; base = 4.2; }

    const h1 = Math.sin(x * 0.0030 + ph) * Math.cos(z * 0.0028 - ph * 0.6) * amp1;
    const h2 = Math.sin(x * 0.0088 + ph * 1.3) * Math.sin(z * 0.0081 - 0.7) * amp2;
    const h3 = Math.cos((x - z) * 0.019 + ph) * amp3;
    const ridgeRaw = 1 - Math.abs(Math.sin(x * 0.0046 + z * 0.0038 + ph));
    const ridge = Math.pow(ridgeRaw, 2.4) * ridgeAmp;

    let h = (h1 + h2 + h3 + ridge + base) * wild;
    if (h < 0.35 * wild) h = 0.35 * wild;

    const rd = getRoadDist(x, z);
    if (rd < 24) {
      const roadSmooth = 1 - smoothstep(6, 24, rd);
      h = h * (1 - roadSmooth * 0.52) + 1.4 * roadSmooth;
    }

    const river = getRiverDepth(x, z, wild, land);
    if (river > 0) h = h * (1 - river) - 2.6 * river;
    return h;
  }

  function getTerrainHeight(x, z, land = activeLand) {
    const step = TERRAIN_GRID_STEP;
    const cx = Math.max(0, Math.min(WORLD_SIZE - step, Math.floor(x / step) * step));
    const cz = Math.max(0, Math.min(WORLD_SIZE - step, Math.floor(z / step) * step));
    const u = Math.max(0, Math.min(1, (x - cx) / step));
    const v = Math.max(0, Math.min(1, (z - cz) / step));

    const ha = getAnalyticalHeight(cx, cz, land);
    const hd = getAnalyticalHeight(cx + step, cz, land);
    const hb = getAnalyticalHeight(cx, cz + step, land);
    const hc = getAnalyticalHeight(cx + step, cz + step, land);

    if (u + v <= 1) return ha + u * (hd - ha) + v * (hb - ha);
    return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
  }

  function getFootprintMinHeight(x, z, r, land) {
    return Math.min(
      getTerrainHeight(x, z, land),
      getTerrainHeight(x - r, z - r, land),
      getTerrainHeight(x + r, z - r, land),
      getTerrainHeight(x - r, z + r, land),
      getTerrainHeight(x + r, z + r, land)
    );
  }

  function getPavingHeight(x, z) {
    const dx = Math.abs(x - VILLAGE_CENTER);
    const dz = Math.abs(z - VILLAGE_CENTER);
    const dist = Math.hypot(dx, dz);

    if (dx <= 22.0 && dz <= 22.0) return H_TERRACE;
    if (dx <= 38.0 && dz <= 38.0) return H_PLAZA;

    if (dist <= VILLAGE_RADIUS + 16) {
      if ((dx <= 7.0 && dz <= VILLAGE_RADIUS + 14) || (dz <= 7.0 && dx <= VILLAGE_RADIUS + 14)) {
        return H_ROAD;
      }
      const inRingGap = (val) => (val >= 99.0 && val <= 109.0) || (val >= 205.0 && val <= 215.0);
      if (dx > 7.0 && dx <= 7.9 && dz >= 38.0 && dz <= 296.0 && !inRingGap(dz)) return H_CURB;
      if (dz > 7.0 && dz <= 7.9 && dx >= 38.0 && dx <= 296.0 && !inRingGap(dx)) return H_CURB;

      for (const rr of [104, 210]) {
        const dr = Math.abs(dist - rr);
        if (dr <= 5.0 && dx > 7.0 && dz > 7.0) return H_ROAD;
        if (dr > 5.0 && dr <= 5.7 && dx > 7.9 && dz > 7.9) return H_CURB;
      }

      if (Math.abs(x - (VILLAGE_CENTER - 68)) <= 22.0 && Math.abs(z - (VILLAGE_CENTER - 68)) <= 22.0) {
        return H_POLY_FLOOR;
      }
    }

    for (let i = 0; i < OUTDOOR_POLYGONS.length; i++) {
      const p = OUTDOOR_POLYGONS[i];
      if (Math.abs(x - p.x) <= 28.0 && Math.abs(z - p.z) <= 28.0) return H_POLY_FLOOR;
    }

    return 0;
  }

  let activeBridges = [];
  function rebuildActiveBridges() {
    const land = activeLand;
    const nZ = getNorthRiverZ(VILLAGE_CENTER, land);
    const sZ = getSouthRiverZ(VILLAGE_CENTER, land);
    const list = [
      { x: VILLAGE_CENTER, z: nZ, len: 64, width: 9.8, rotY: 0, archH: 2.9, isGarden: false },
      { x: VILLAGE_CENTER, z: sZ, len: 64, width: 9.8, rotY: 0, archH: 2.9, isGarden: false },
      { x: VILLAGE_CENTER + 72, z: VILLAGE_CENTER - 72, len: 20, width: 4.6, rotY: 0, archH: 1.6, baseY: 0.42, isGarden: true }
    ];
    for (const b of list) {
      if (b.baseY === undefined) {
        const hA = getTerrainHeight(b.x, b.z - b.len * 0.5, land);
        const hB = getTerrainHeight(b.x, b.z + b.len * 0.5, land);
        b.baseY = Math.max(0.38, (hA + hB) * 0.5);
      }
    }
    activeBridges = list;
  }
  rebuildActiveBridges();

  function getBridgeHeight(x, z) {
    for (let i = 0; i < activeBridges.length; i++) {
      const b = activeBridges[i];
      const dx = x - b.x, dz = z - b.z;
      const cos = Math.cos(-b.rotY), sin = Math.sin(-b.rotY);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= b.width * 0.5 && Math.abs(lz) <= b.len * 0.5) {
        const u = lz / (b.len * 0.5);
        return b.baseY + Math.cos(u * Math.PI * 0.5) * b.archH;
      }
    }
    return null;
  }

  function getWaterHeight(x, z) {
    const px = VILLAGE_CENTER + 72, pz = VILLAGE_CENTER - 72;
    if (Math.abs(x - px) < 12.2 && Math.abs(z - pz) < 9.2) return 0.46;
    const th = getTerrainHeight(x, z);
    if (th < WATER_LEVEL - 0.04) return WATER_LEVEL;
    return null;
  }

  function getSurfaceHeight(x, z) {
    let h = getTerrainHeight(x, z);
    const pv = getPavingHeight(x, z);
    if (pv > h) h = pv;
    const bh = getBridgeHeight(x, z);
    if (bh !== null && bh >= h - 0.7) h = bh;
    return h;
  }

  function getSurfaceType(x, z) {
    if (getBridgeHeight(x, z) !== null) return 'wood';
    if (getWaterHeight(x, z) !== null) return 'water';
    if (Math.abs(x - VILLAGE_CENTER) < 15 && Math.abs(z - VILLAGE_CENTER) < 14) return 'wood';
    if (Math.abs(x - (VILLAGE_CENTER - 54)) < 13 && Math.abs(z - (VILLAGE_CENTER + 56)) < 10) return 'wood';
    if (Math.abs(x - (VILLAGE_CENTER + 34)) < 8 && Math.abs(z - (VILLAGE_CENTER + 46)) < 6) return 'wood';
    if (getPavingHeight(x, z) > 0.01) return 'stone';
    if (getRoadDist(x, z) < 8.5) return 'stone';
    return 'grass';
  }

  // ==================== ЭМБЛЕМЫ ПЯТИ ДЕРЕВЕНЬ ====================
  function drawEmblem(ctx, type, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.9, r * 0.14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (type === 'leaf') {
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 3.15; t += 0.15) {
        const rad = (t / (Math.PI * 3.2)) * r * 0.62;
        const px = Math.cos(t - 0.6) * rad;
        const py = Math.sin(t - 0.6) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.lineTo(-r * 0.86, r * 0.46);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.44, -r * 0.25);
      ctx.lineTo(r * 0.88, -r * 0.46);
      ctx.lineTo(r * 0.48, r * 0.16);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'sand') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.72);
      ctx.lineTo(r * 0.62, -r * 0.72);
      ctx.lineTo(-r * 0.62, r * 0.72);
      ctx.lineTo(r * 0.62, r * 0.72);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.56);
      ctx.lineTo(r * 0.34, r * 0.56);
      ctx.lineTo(0, r * 0.12);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'mist') {
      for (let i = -1.5; i <= 1.5; i += 1) {
        const ox = i * r * 0.31;
        ctx.beginPath();
        ctx.moveTo(ox - r * 0.14, -r * 0.66);
        ctx.quadraticCurveTo(ox + r * 0.16, -r * 0.2, ox - r * 0.08, r * 0.12);
        ctx.quadraticCurveTo(ox - r * 0.22, r * 0.4, ox + r * 0.08, r * 0.68);
        ctx.stroke();
      }
    } else if (type === 'stone') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, r * 0.6);
      ctx.lineTo(-r * 0.58, -r * 0.35);
      ctx.lineTo(-r * 0.05, -r * 0.68);
      ctx.lineTo(r * 0.25, -r * 0.15);
      ctx.lineTo(r * 0.62, -r * 0.35);
      ctx.lineTo(r * 0.72, r * 0.6);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, r * 0.6);
      ctx.lineTo(-r * 0.05, -r * 0.05);
      ctx.lineTo(r * 0.35, r * 0.6);
      ctx.stroke();
    } else if (type === 'cloud') {
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.12, r * 0.34, Math.PI * 0.7, Math.PI * 2.1);
      ctx.arc(r * 0.24, -r * 0.18, r * 0.32, Math.PI * 1.1, Math.PI * 2.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-r * 0.18, r * 0.32, r * 0.26, Math.PI * 0.9, Math.PI * 2.1);
      ctx.arc(r * 0.32, r * 0.26, r * 0.28, Math.PI * 0.8, Math.PI * 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==================== ТЕКСТУРЫ 64x64 С МИПМАПАМИ И АНИЗОТРОПИЕЙ ====================
  let TEX_CACHE = null;
  let CLOUD_GROUP = null;
  let MAX_ANISO = 4;

  function applyTextureFiltering(renderer) {
    if (renderer && renderer.capabilities) {
      MAX_ANISO = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);
    }
    if (!TEX_CACHE) return;
    for (const k of Object.keys(TEX_CACHE)) {
      TEX_CACHE[k].anisotropy = MAX_ANISO;
      TEX_CACHE[k].needsUpdate = true;
    }
  }

  function makePixelTex(size, drawFn, repeatX = 1, repeatY = 1, forceRepeat = false) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = MAX_ANISO;
    if (forceRepeat || repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    return tex;
  }

  function bakeAO(ctx, s, topA = 0.08, botA = 0.18) {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, `rgba(255,250,238,${topA})`);
    g.addColorStop(0.48, 'rgba(255,255,255,0)');
    g.addColorStop(1, `rgba(18,12,8,${botA})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }

  function getTextures() {
    if (TEX_CACHE) return TEX_CACHE;
    const rng = mulberry32(9917);

    const ground = makePixelTex(64, (ctx, s) => {
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const ax = (x / s) * Math.PI * 2, ay = (y / s) * Math.PI * 2;
          const wave = Math.sin(ax) * Math.cos(ay) * 8 + Math.cos(ax * 2 - ay) * 5;
          const v = Math.max(194, Math.min(244, Math.round(222 + wave + (rng() * 18 - 9))));
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
        }
      }
      for (let i = 0; i < 68; i++) {
        const x = Math.floor(rng() * 32) * 2, y = Math.floor(rng() * 32) * 2;
        ctx.fillStyle = rng() > 0.45 ? 'rgba(0,0,0,0.08)' : 'rgba(255,252,240,0.10)';
        ctx.fillRect(x, y, 2, 4);
        if (y >= s - 2) ctx.fillRect(x, 0, 2, 2);
      }
    }, TERRAIN_CHUNK_SIZE / 10, TERRAIN_CHUNK_SIZE / 10, true);

    const road = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#a89f8e';
      ctx.fillRect(0, 0, s, s);
      const rows = [
        { y: 1, h: 14, ws: [18, 24, 20] },
        { y: 17, h: 14, ws: [24, 16, 22] },
        { y: 33, h: 14, ws: [14, 26, 22] },
        { y: 49, h: 14, ws: [22, 20, 20] }
      ];
      for (const r of rows) {
        let x = 1;
        for (const w of r.ws) {
          const v = 204 + Math.floor(rng() * 32);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, r.y, w - 2, r.h - 2);
          ctx.fillStyle = 'rgba(255,252,244,0.22)'; ctx.fillRect(x, r.y, w - 2, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x, r.y + r.h - 4, w - 2, 2);
          x += w;
        }
      }
    }, 1, 1, true);

    const plaza = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#9e9688';
      ctx.fillRect(0, 0, s, s);
      for (let py = 0; py < 2; py++) {
        for (let px = 0; px < 2; px++) {
          const bx = px * 32 + 1, by = py * 32 + 1;
          const v = 218 + ((px + py) % 2) * 12;
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(bx, by, 30, 30);
          ctx.fillStyle = 'rgba(255,252,244,0.22)'; ctx.fillRect(bx, by, 30, 2); ctx.fillRect(bx, by, 2, 30);
          ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(bx, by + 28, 30, 2); ctx.fillRect(bx + 28, by, 2, 30);
          ctx.strokeStyle = 'rgba(110,98,82,0.22)'; ctx.lineWidth = 1;
          ctx.strokeRect(bx + 5.5, by + 5.5, 19, 19);
        }
      }
    }, 1, 1, true);

    const curb = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#b4b0a8';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 16) {
        const v = 198 + Math.floor(rng() * 28);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x + 1, 2, 14, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x + 1, 2, 14, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.fillRect(x + 1, s - 6, 14, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(x, 0, 1, s);
      }
    }, 1, 1, true);

    const foundation = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#5c5852';
      ctx.fillRect(0, 0, s, s);
      const rows = [
        { y: 1, h: 15, ws: [22, 18, 22] },
        { y: 17, h: 15, ws: [15, 25, 22] },
        { y: 33, h: 15, ws: [24, 18, 20] },
        { y: 49, h: 14, ws: [19, 23, 20] }
      ];
      for (const r of rows) {
        let x = 1;
        for (const w of r.ws) {
          const v = 178 + Math.floor(rng() * 44);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, r.y, w - 2, r.h - 2);
          ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(x, r.y, w - 2, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.fillRect(x, r.y + r.h - 4, w - 2, 2);
          x += w;
        }
      }
      bakeAO(ctx, s, 0.06, 0.22);
    }, 1, 1, true);

    const wall = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 4) {
          const v = 232 + Math.floor(rng() * 16);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 4, 4);
        }
      }
      ctx.fillStyle = 'rgba(54, 34, 20, 0.52)';
      ctx.fillRect(0, 0, s, 4); ctx.fillRect(0, s - 4, s, 4);
      ctx.fillRect(0, 0, 4, s); ctx.fillRect(s - 4, 0, 4, s);
      ctx.fillRect(0, 30, s, 3); ctx.fillRect(30, 0, 3, s);
      ctx.fillStyle = 'rgba(54, 34, 20, 0.20)';
      ctx.fillRect(15, 0, 2, s); ctx.fillRect(47, 0, 2, s);
      ctx.fillStyle = 'rgba(46, 28, 16, 0.26)';
      ctx.fillRect(4, s - 16, s - 8, 12);
      bakeAO(ctx, s, 0.08, 0.16);
    });

    const roof = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#cecece';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8) {
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < s + 8; x += 8) {
          const rx = x + off;
          ctx.fillStyle = '#eaeaea'; ctx.fillRect(rx, y, 7, 6);
          ctx.fillStyle = '#fafafa'; ctx.fillRect(rx + 1, y + 1, 5, 2);
          ctx.fillStyle = '#828282'; ctx.fillRect(rx, y + 6, 8, 2);
          ctx.fillRect(rx + 7, y, 1, 8);
        }
      }
      bakeAO(ctx, s, 0.10, 0.20);
    }, 1, 1, true);

    const wood = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#d4d4d4';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8) {
        const v = 194 + Math.floor(rng() * 36);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(0, y, s, 7);
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, y, s, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, y + 7, s, 1);
      }
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(Math.floor(rng() * 54), Math.floor(rng() * 8) * 8 + 3, 8, 2);
      }
      bakeAO(ctx, s, 0.08, 0.15);
    });

    const trim = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#cccccc';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 4) {
        const v = 188 + Math.floor(rng() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 4, s);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(6, 0, 4, s);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, 4, s); ctx.fillRect(s - 4, 0, 4, s);
      bakeAO(ctx, s, 0.10, 0.20);
    });

    const gateDoor = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 8) {
        const v = 185 + Math.floor(rng() * 32);
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 7, s);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + 7, 0, 1, s);
      }
      for (const y of [8, 28, 48]) {
        ctx.fillStyle = '#38383c'; ctx.fillRect(0, y, s, 6);
        ctx.fillStyle = '#70747d';
        for (let rx = 4; rx < s; rx += 12) ctx.fillRect(rx, y + 2, 3, 2);
      }
      bakeAO(ctx, s, 0.08, 0.20);
    });

    const bark = makePixelTex(64, (ctx, s) => {
      for (let x = 0; x < s; x += 2) {
        const groove = Math.sin((x / s) * Math.PI * 12) * 18;
        for (let y = 0; y < s; y += 4) {
          const v = Math.max(115, Math.min(242, Math.round(188 + groove + (rng() * 26 - 13))));
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 4);
        }
      }
      const rootBlend = ctx.createLinearGradient(0, s * 0.70, 0, s);
      rootBlend.addColorStop(0, 'rgba(54, 68, 40, 0)');
      rootBlend.addColorStop(1, 'rgba(48, 58, 34, 0.42)');
      ctx.fillStyle = rootBlend;
      ctx.fillRect(0, s * 0.70, s, s * 0.30);
      bakeAO(ctx, s, 0.06, 0.18);
    });

    const domeStone = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#5c5955';
      ctx.fillRect(0, 0, s, s);
      const rows = [
        { y: 0, h: 16, ws: [22, 20, 22] },
        { y: 16, h: 16, ws: [14, 26, 24] },
        { y: 32, h: 16, ws: [26, 18, 20] },
        { y: 48, h: 16, ws: [18, 24, 22] }
      ];
      for (const r of rows) {
        let x = 0;
        for (const w of r.ws) {
          const v = 180 + Math.floor(rng() * 44);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x + 1, r.y + 1, w - 2, r.h - 2);
          ctx.fillStyle = 'rgba(255,252,244,0.22)'; ctx.fillRect(x + 1, r.y + 1, w - 2, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fillRect(x + 1, r.y + r.h - 3, w - 2, 2);
          if (rng() > 0.5) { ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(x + 5, r.y + 6, 4, 3); }
          x += w;
        }
      }
    }, 1, 1, true);

    const domeRoof = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#c4c4c4';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8) {
        const off = ((y / 8) % 2) * 4;
        for (let x = -8; x < s + 8; x += 8) {
          const rx = x + off;
          ctx.fillStyle = '#e8e8e8'; ctx.fillRect(rx, y, 7, 6);
          ctx.fillStyle = '#fafafa'; ctx.fillRect(rx + 1, y + 1, 5, 2);
          ctx.fillStyle = '#7e7e7e'; ctx.fillRect(rx, y + 6, 8, 2);
          ctx.fillRect(rx + 7, y, 1, 8);
        }
      }
    }, 1, 1, true);

    const rock = makePixelTex(64, (ctx, s) => {
      for (let y = 0; y < s; y += 2) {
        const strata = Math.sin(y * 0.25) * 15 + Math.cos(y * 0.6) * 6;
        for (let x = 0; x < s; x += 2) {
          const ax = (x / s) * Math.PI * 2;
          const v = Math.max(122, Math.min(242, Math.round(190 + strata + Math.sin(ax * 2) * 7 + (rng() * 22 - 11))));
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.fillRect(8, 18, 20, 2); ctx.fillRect(26, 20, 2, 12); ctx.fillRect(36, 38, 18, 2);
      ctx.fillStyle = 'rgba(255,252,244,0.18)';
      ctx.fillRect(8, 16, 18, 2); ctx.fillRect(36, 36, 16, 2);
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0.0, 'rgba(255, 252, 240, 0.16)');
      g.addColorStop(0.60, 'rgba(255, 255, 255, 0)');
      g.addColorStop(0.84, 'rgba(62, 74, 46, 0.22)');
      g.addColorStop(1.0, 'rgba(50, 60, 36, 0.40)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });

    const soilBlend = makePixelTex(64, (ctx, s) => {
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const v = Math.max(176, Math.min(240, Math.round(212 + (rng() * 24 - 12))));
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
        }
      }
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.14)' : 'rgba(255,250,235,0.14)';
        ctx.fillRect(Math.floor(rng() * 30) * 2, Math.floor(rng() * 30) * 2, 4, 2);
      }
      bakeAO(ctx, s, 0.08, 0.16);
    });

    const leaf = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#bcbcbc';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 4) {
          const v = 162 + Math.floor(rng() * 88);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 4, 4);
        }
      }
      for (let i = 0; i < 52; i++) {
        const x = Math.floor(rng() * 15) * 4, y = Math.floor(rng() * 15) * 4;
        ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.fillRect(x, y, 4, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + 2, y + 4, 4, 2);
      }
      bakeAO(ctx, s, 0.12, 0.22);
    });

    const sakura = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 4) {
          const v = 198 + Math.floor(rng() * 54);
          ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 4, 4);
        }
      }
      ctx.fillStyle = 'rgba(74, 46, 38, 0.36)';
      for (let i = 0; i < 16; i++) ctx.fillRect(Math.floor(rng() * 14) * 4, Math.floor(rng() * 14) * 4, 6, 2);
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(255, 252, 254, 0.52)';
        ctx.fillRect(Math.floor(rng() * 15) * 4, Math.floor(rng() * 15) * 4, 4, 4);
      }
      bakeAO(ctx, s, 0.12, 0.18);
    });

    const water = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#297699';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 8) {
          const r = rng();
          ctx.fillStyle = r > 0.78 ? '#7ac0d9' : (r > 0.45 ? '#3184a8' : '#24698a');
          ctx.fillRect(x, y, 8, 4);
          if (r > 0.86) { ctx.fillStyle = '#d8f3fc'; ctx.fillRect(x + 2, y + 1, 4, 2); }
        }
      }
    }, TERRAIN_CHUNK_SIZE / 20, TERRAIN_CHUNK_SIZE / 20, true);

    const lantern = makePixelTex(32, (ctx, s) => {
      ctx.fillStyle = '#fff6df';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255, 196, 95, 0.36)';
      ctx.fillRect(4, 4, s - 8, s - 8);
      ctx.fillStyle = 'rgba(84, 52, 26, 0.50)';
      ctx.fillRect(0, 0, s, 2); ctx.fillRect(0, s - 2, s, 2);
      ctx.fillRect(0, 0, 2, s); ctx.fillRect(s - 2, 0, 2, s);
      ctx.fillRect(0, 10, s, 2); ctx.fillRect(0, 21, s, 2);
      ctx.fillRect(15, 0, 2, s);
    });

    const banner = makePixelTex(32, (ctx, s) => {
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 4, s, 4); ctx.fillRect(0, s - 8, s, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.fillRect(10, 12, 12, 8);
      bakeAO(ctx, s, 0.08, 0.14);
    });

    const tatami = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#d4c89a';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = y % 4 === 0 ? 'rgba(255,250,220,0.16)' : 'rgba(90,78,42,0.10)';
        ctx.fillRect(0, y, s, 1);
      }
      ctx.fillStyle = '#3c4d36';
      ctx.fillRect(0, 0, s, 4); ctx.fillRect(0, s - 4, s, 4);
      ctx.fillRect(0, 0, 4, s); ctx.fillRect(s - 4, 0, 4, s);
      ctx.fillRect(30, 0, 4, s);
      ctx.fillStyle = 'rgba(218, 186, 114, 0.45)';
      for (let i = 4; i < s - 4; i += 8) {
        ctx.fillRect(i, 1, 3, 2);
        ctx.fillRect(i, s - 3, 3, 2);
      }
    });

    const carpet = makePixelTex(64, (ctx, s) => {
      ctx.fillStyle = '#d8d8d8';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          ctx.fillStyle = ((x + y) % 4 === 0) ? '#e2e2e2' : '#cfcfcf';
          ctx.fillRect(x, y, 2, 2);
        }
      }
      ctx.fillStyle = '#e8c470';
      ctx.fillRect(0, 3, s, 3); ctx.fillRect(0, s - 6, s, 3);
      ctx.fillRect(3, 0, 3, s); ctx.fillRect(s - 6, 0, 3, s);
    });

    const cloud = makePixelTex(32, (ctx, s) => {
      ctx.fillStyle = '#f5f2ea';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 4) {
        for (let x = 0; x < s; x += 4) {
          const v = 236 + Math.floor(rng() * 19);
          ctx.fillStyle = `rgb(${v},${v},${v - 3})`; ctx.fillRect(x, y, 4, 4);
        }
      }
      ctx.fillStyle = 'rgba(180, 186, 200, 0.22)';
      ctx.fillRect(0, s - 8, s, 8);
    });

    TEX_CACHE = {
      ground, road, plaza, curb, foundation, wall, roof,
      wood, trim, gateDoor, bark, domeStone, domeRoof, rock, soilBlend,
      leaf, sakura, water, lantern, banner, tatami, carpet, cloud
    };
    return TEX_CACHE;
  }

  let SHARED_BOX_GEO = null;
  function getBoxGeo() {
    if (!SHARED_BOX_GEO) SHARED_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);
    return SHARED_BOX_GEO;
  }

  // ==================== ИНТЕРАКТИВНЫЕ ТРЕНИРОВОЧНЫЕ МАНЕКЕНЫ (1 DRAW CALL НА ЗОНУ!) ====================
  let SHARED_DUMMY_GEO = null;
  function getMergedDummyGeo() {
    if (SHARED_DUMMY_GEO) return SHARED_DUMMY_GEO;

    const parts = [
      // Каменная опора
      { x: 0, y: 0.14, z: 0, w: 0.86, h: 0.28, d: 0.86, c: 0x6e6860 },
      // Деревянный столб
      { x: 0, y: 0.96, z: 0, w: 0.24, h: 1.40, d: 0.24, c: 0x734a28 },
      // Соломенно-бинтовой торс
      { x: 0, y: 1.38, z: 0, w: 0.62, h: 0.82, d: 0.44, c: 0xd9c79e },
      // Красная полоса-мишень на груди
      { x: 0, y: 1.42, z: 0, w: 0.65, h: 0.22, d: 0.47, c: 0xb82b24 },
      // Перекладина-руки
      { x: 0, y: 1.56, z: 0, w: 1.42, h: 0.18, d: 0.18, c: 0x7a502d },
      // Голова манекена + повязка
      { x: 0, y: 2.04, z: 0, w: 0.44, h: 0.44, d: 0.44, c: 0xe3d3ad },
      { x: 0, y: 2.15, z: 0, w: 0.47, h: 0.11, d: 0.47, c: 0xa62622 }
    ];

    const posArr = [], normArr = [], uvArr = [], colArr = [], idxArr = [];
    const col = new THREE.Color();
    let vOffset = 0;

    for (const pt of parts) {
      const bg = new THREE.BoxGeometry(pt.w, pt.h, pt.d);
      bg.translate(pt.x, pt.y, pt.z);
      const p = bg.attributes.position;
      const n = bg.attributes.normal;
      const u = bg.attributes.uv;
      const idx = bg.index;
      col.setHex(pt.c);

      for (let i = 0; i < p.count; i++) {
        posArr.push(p.getX(i), p.getY(i), p.getZ(i));
        normArr.push(n.getX(i), n.getY(i), n.getZ(i));
        uvArr.push(u.getX(i), u.getY(i));
        colArr.push(col.r, col.g, col.b);
      }
      for (let i = 0; i < idx.count; i++) {
        idxArr.push(idx.getX(i) + vOffset);
      }
      vOffset += p.count;
      bg.dispose();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
    geo.setIndex(idxArr);
    SHARED_DUMMY_GEO = geo;
    return geo;
  }

  const _dummyObj = new THREE.Object3D();
  const _dummyCol = new THREE.Color();

  function buildDummySystem(defs, batchForColliders) {
    if (!defs || defs.length === 0) return null;
    const tex = getTextures();
    const mat = new THREE.MeshLambertMaterial({ map: tex.wood, vertexColors: true });
    const mesh = new THREE.InstancedMesh(getMergedDummyGeo(), mat, defs.length);
    mesh.frustumCulled = false;
    mesh.userData.sharedGeo = true;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const list = [];
    for (let i = 0; i < defs.length; i++) {
      const d = defs[i];
      const sc = d.scale || 1.0;
      const baseHex = d.tier >= 2 ? 0xffe4b8 : 0xffffff;
      const item = {
        index: i,
        x: d.x, y: d.y, z: d.z,
        rotY: d.rotY || 0,
        scale: sc,
        radius: 0.58 * sc,
        tier: d.tier || 1,
        xpReward: d.xpReward || 24,
        ryoReward: d.ryoReward || 6,
        baseHex,
        tiltX: 0, tiltZ: 0,
        velX: 0, velZ: 0,
        flash: 0
      };
      list.push(item);

      _dummyObj.position.set(item.x, item.y, item.z);
      _dummyObj.rotation.set(0, item.rotY, 0);
      _dummyObj.scale.setScalar(sc);
      _dummyObj.updateMatrix();
      mesh.setMatrixAt(i, _dummyObj.matrix);
      _dummyCol.setHex(baseHex);
      mesh.setColorAt(i, _dummyCol);

      if (batchForColliders) {
        batchForColliders.addCollider(item.x, item.z, 0.42 * sc, 0.42 * sc, item.y + 2.30 * sc, item.y - 0.5, false);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    return { mesh, list };
  }

  function animateDummies(systems, dt) {
    for (let s = 0; s < systems.length; s++) {
      const sys = systems[s];
      if (!sys) continue;
      let matDirty = false;
      let colDirty = false;
      const list = sys.list;

      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        const moving = Math.abs(d.tiltX) > 0.0015 || Math.abs(d.tiltZ) > 0.0015 ||
                       Math.abs(d.velX) > 0.0015 || Math.abs(d.velZ) > 0.0015;
        if (moving) {
          // Упругая физика возвратной пружины при ударе по манекену
          d.velX += (-155 * d.tiltX - 11.5 * d.velX) * dt;
          d.velZ += (-155 * d.tiltZ - 11.5 * d.velZ) * dt;
          d.tiltX = Math.max(-0.55, Math.min(0.55, d.tiltX + d.velX * dt));
          d.tiltZ = Math.max(-0.55, Math.min(0.55, d.tiltZ + d.velZ * dt));

          if (Math.abs(d.tiltX) < 0.0015 && Math.abs(d.velX) < 0.005) { d.tiltX = 0; d.velX = 0; }
          if (Math.abs(d.tiltZ) < 0.0015 && Math.abs(d.velZ) < 0.005) { d.tiltZ = 0; d.velZ = 0; }

          _dummyObj.position.set(d.x, d.y, d.z);
          _dummyObj.rotation.set(d.tiltX, d.rotY, d.tiltZ);
          _dummyObj.scale.setScalar(d.scale);
          _dummyObj.updateMatrix();
          sys.mesh.setMatrixAt(d.index, _dummyObj.matrix);
          matDirty = true;
        }
        if (d.flash > 0) {
          d.flash = Math.max(0, d.flash - dt * 5.2);
          _dummyCol.setHex(d.baseHex).lerp(new THREE.Color(0xff9a7a), d.flash * 0.72);
          sys.mesh.setColorAt(d.index, _dummyCol);
          colDirty = true;
        }
      }
      if (matDirty) sys.mesh.instanceMatrix.needsUpdate = true;
      if (colDirty && sys.mesh.instanceColor) sys.mesh.instanceColor.needsUpdate = true;
    }
  }

  // ==================== БЫСТРЫЙ ВОКСЕЛЬНЫЙ БАТЧЕР ====================
  class TexturedVoxelBatcher {
    constructor() {
      this.buckets = {
        road: [], plaza: [], curb: [], foundation: [], wall: [], roof: [],
        wood: [], trim: [], gateDoor: [], bark: [], rock: [], rockBase: [],
        leaf: [], sakura: [], banner: [], tatami: [], carpet: [], glow: []
      };
      this.colliders = [];
      this.dummyDefs = [];
    }
    add(matKey, x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) {
      this.buckets[matKey].push({ x, y, z, w, h, d, c: color, ry, rx, rz });
    }
    addCollider(cx, cz, halfW, halfD, maxY, minY = -10, climbable = true) {
      this.colliders.push({
        minX: cx - halfW, maxX: cx + halfW,
        minZ: cz - halfD, maxZ: cz + halfD,
        minY, maxY, climbable
      });
    }
    addSolid(matKey, x, y, z, w, h, d, color, climbable = true) {
      this.add(matKey, x, y, z, w, h, d, color);
      this.addCollider(x, z, w * 0.5, d * 0.5, y + h * 0.5, y - h * 0.5, climbable);
    }
    addDummy(x, y, z, rotY = 0, tier = 1) {
      this.dummyDefs.push({
        x, y, z, rotY, tier,
        scale: tier >= 2 ? 1.18 : 1.0,
        xpReward: tier === 1 ? 26 : (tier === 2 ? 42 : 65),
        ryoReward: tier === 1 ? 6 : (tier === 2 ? 12 : 20)
      });
    }
    build() {
      const tex = getTextures();
      const boxGeo = getBoxGeo();
      const lam = (map) => new THREE.MeshLambertMaterial({ map, color: 0xffffff });

      const matMap = {
        road: lam(tex.road),
        plaza: lam(tex.plaza),
        curb: lam(tex.curb),
        foundation: lam(tex.foundation),
        wall: lam(tex.wall),
        roof: lam(tex.roof),
        wood: lam(tex.wood),
        trim: lam(tex.trim),
        gateDoor: lam(tex.gateDoor),
        bark: lam(tex.bark),
        rock: lam(tex.rock),
        rockBase: lam(tex.soilBlend),
        leaf: lam(tex.leaf),
        sakura: lam(tex.sakura),
        banner: lam(tex.banner),
        tatami: lam(tex.tatami),
        carpet: lam(tex.carpet),
        glow: new THREE.MeshBasicMaterial({ map: tex.lantern, color: 0xffffff })
      };

      const group = new THREE.Group();
      const dummy = new THREE.Object3D();
      const col = new THREE.Color();

      for (const key of Object.keys(this.buckets)) {
        const arr = this.buckets[key];
        if (arr.length === 0) continue;
        const mesh = new THREE.InstancedMesh(boxGeo, matMap[key], arr.length);
        mesh.frustumCulled = false;
        mesh.userData.sharedGeo = true;
        if (key !== 'glow') {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
        for (let i = 0; i < arr.length; i++) {
          const b = arr[i];
          dummy.position.set(b.x, b.y, b.z);
          dummy.rotation.set(b.rx, b.ry, b.rz);
          dummy.scale.set(b.w, b.h, b.d);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          col.setHex(b.c);
          mesh.setColorAt(i, col);
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        group.add(mesh);
      }

      const dummySystem = buildDummySystem(this.dummyDefs, this);
      if (dummySystem) group.add(dummySystem.mesh);

      return { group, colliders: this.colliders, dummySystem };
    }
  }

  // ==================== СКЛЕЕННЫЕ КОЛЬЦЕВЫЕ ДОРОГИ (2 DRAW CALL) ====================
  function buildRingRoadsMesh(cx, cz, pal) {
    const tex = getTextures();
    const group = new THREE.Group();
    group.position.set(cx, 0, cz);

    const roadBuf = { pos: [], uv: [], idx: [] };
    const curbBuf = { pos: [], uv: [], idx: [] };

    function pushArc(buf, rIn, rOut, yTop, startA, endA, segs, uvScale) {
      const addQ = (ax, ay, az, bx, by, bz, cx2, cy2, cz2, dx, dy, dz, u0, u1, v0, v1) => {
        const base = buf.pos.length / 3;
        buf.pos.push(ax, ay, az, bx, by, bz, cx2, cy2, cz2, dx, dy, dz);
        buf.uv.push(u0, v0, u1, v0, u0, v1, u1, v1);
        buf.idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      };
      const arcLen = (endA - startA) * ((rIn + rOut) * 0.5);
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs, t1 = (i + 1) / segs;
        const a0 = startA + t0 * (endA - startA), a1 = startA + t1 * (endA - startA);
        const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        const u0 = t0 * arcLen / uvScale, u1 = t1 * arcLen / uvScale;
        const vSpan = (rOut - rIn) / uvScale;

        addQ(c0*rIn, yTop, s0*rIn, c1*rIn, yTop, s1*rIn, c0*rOut, yTop, s0*rOut, c1*rOut, yTop, s1*rOut, u0, u1, 0, vSpan);
        addQ(c0*rOut, yTop, s0*rOut, c1*rOut, yTop, s1*rOut, c0*rOut, -0.05, s0*rOut, c1*rOut, -0.05, s1*rOut, u0, u1, 0, 0.4);
        addQ(c1*rIn, yTop, s1*rIn, c0*rIn, yTop, s0*rIn, c1*rIn, -0.05, s1*rIn, c0*rIn, -0.05, s0*rIn, u1, u0, 0, 0.4);
      }
    }

    for (const rr of [104, 210]) {
      const rIn = rr - 5.0, rOut = rr + 5.0;
      const roadPadA = Math.asin(7.05 / rIn);
      const curbPadA = Math.asin(7.95 / (rIn - 0.7));
      const segs = rr > 150 ? 18 : 14;
      for (let q = 0; q < 4; q++) {
        const qa0 = q * (Math.PI / 2), qa1 = (q + 1) * (Math.PI / 2);
        pushArc(roadBuf, rIn, rOut, H_ROAD, qa0 + roadPadA, qa1 - roadPadA, segs, 5.0);
        pushArc(curbBuf, rIn - 0.7, rIn - 0.01, H_CURB, qa0 + curbPadA, qa1 - curbPadA, segs, 4.0);
        pushArc(curbBuf, rOut + 0.01, rOut + 0.7, H_CURB, qa0 + curbPadA, qa1 - curbPadA, segs, 4.0);
      }
    }

    const toMesh = (buf, mat) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
      geo.setIndex(buf.idx);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true;
      return m;
    };

    group.add(toMesh(roadBuf, new THREE.MeshLambertMaterial({ map: tex.road, color: pal.road })));
    group.add(toMesh(curbBuf, new THREE.MeshLambertMaterial({ map: tex.curb, color: pal.curb })));
    return group;
  }

  // ==================== СКЛЕЕННЫЙ КРЕПОСТНОЙ СВОД (3 DRAW CALL) ====================
  function buildAncientStoneDome(cx, cz, pal) {
    const tex = getTextures();
    const domeGroup = new THREE.Group();
    domeGroup.position.set(cx, 0, cz);

    const gateHalfAngle = Math.asin(15.2 / VILLAGE_RADIUS);
    const rings = 7;
    const segsPerArc = 22;

    const stoneBuf = { pos: [], uv: [], idx: [] };
    const roofBuf = { pos: [], uv: [], idx: [] };

    function pushCurvedBand(buf, startAng, endAng, t0, t1, extraOut, extraIn, tileSize) {
      const positions = buf.pos, uvs = buf.uv, indices = buf.idx;
      const rSteps = (t1 - t0) > 0.25 ? rings : 1;
      const arcSpan = (endAng - startAng) * VILLAGE_RADIUS;
      const hSpan = (t1 - t0) * DOME_HEIGHT;

      const addFaceGrid = (isOuter) => {
        const baseIdx = positions.length / 3;
        for (let r = 0; r <= rSteps; r++) {
          const vNorm = r / rSteps;
          const t = t0 + vNorm * (t1 - t0);
          const pr = getDomeProfileAtT(t);
          const rad = isOuter ? (pr.rOuter + extraOut) : (pr.rInner - extraIn);
          for (let s = 0; s <= segsPerArc; s++) {
            const uNorm = s / segsPerArc;
            const a = startAng + uNorm * (endAng - startAng);
            positions.push(Math.cos(a) * rad, pr.y, Math.sin(a) * rad);
            uvs.push((uNorm * arcSpan) / tileSize, (vNorm * hSpan) / tileSize);
          }
        }
        const stride = segsPerArc + 1;
        for (let r = 0; r < rSteps; r++) {
          for (let s = 0; s < segsPerArc; s++) {
            const a = baseIdx + r * stride + s;
            const b = a + 1, c = a + stride, d = c + 1;
            if (isOuter) indices.push(a, c, b, b, c, d);
            else indices.push(a, b, c, b, d, c);
          }
        }
      };

      addFaceGrid(true);
      addFaceGrid(false);

      const topBase = positions.length / 3;
      const pTop = getDomeProfileAtT(t1);
      const topW = (pTop.rOuter + extraOut) - (pTop.rInner - extraIn);
      for (let s = 0; s <= segsPerArc; s++) {
        const uNorm = s / segsPerArc;
        const a = startAng + uNorm * (endAng - startAng);
        const ca = Math.cos(a), sa = Math.sin(a);
        const uWorld = (uNorm * arcSpan) / tileSize;
        positions.push(ca * (pTop.rOuter + extraOut), pTop.y, sa * (pTop.rOuter + extraOut));
        uvs.push(uWorld, 0);
        positions.push(ca * (pTop.rInner - extraIn), pTop.y, sa * (pTop.rInner - extraIn));
        uvs.push(uWorld, topW / tileSize);
      }
      for (let s = 0; s < segsPerArc; s++) {
        const i0 = topBase + s * 2;
        indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
      }

      if (extraOut > 0 || extraIn > 0) {
        const botBase = positions.length / 3;
        const pBot = getDomeProfileAtT(t0);
        const botW = (pBot.rOuter + extraOut) - (pBot.rInner - extraIn);
        for (let s = 0; s <= segsPerArc; s++) {
          const uNorm = s / segsPerArc;
          const a = startAng + uNorm * (endAng - startAng);
          const ca = Math.cos(a), sa = Math.sin(a);
          const uWorld = (uNorm * arcSpan) / tileSize;
          positions.push(ca * (pBot.rInner - extraIn), pBot.y, sa * (pBot.rInner - extraIn));
          uvs.push(uWorld, 0);
          positions.push(ca * (pBot.rOuter + extraOut), pBot.y, sa * (pBot.rOuter + extraOut));
          uvs.push(uWorld, botW / tileSize);
        }
        for (let s = 0; s < segsPerArc; s++) {
          const i0 = botBase + s * 2;
          indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
        }
      }

      for (const endA of [startAng, endAng]) {
        const capBase = positions.length / 3;
        const ca = Math.cos(endA), sa = Math.sin(endA);
        const flip = endA === startAng;
        for (let r = 0; r <= rSteps; r++) {
          const vNorm = r / rSteps;
          const t = t0 + vNorm * (t1 - t0);
          const pr = getDomeProfileAtT(t);
          const wCap = (pr.rOuter + extraOut) - (pr.rInner - extraIn);
          positions.push(ca * (pr.rOuter + extraOut), pr.y, sa * (pr.rOuter + extraOut));
          uvs.push(0, (vNorm * hSpan) / tileSize);
          positions.push(ca * (pr.rInner - extraIn), pr.y, sa * (pr.rInner - extraIn));
          uvs.push(wCap / tileSize, (vNorm * hSpan) / tileSize);
        }
        for (let r = 0; r < rSteps; r++) {
          const i0 = capBase + r * 2;
          if (flip) indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
          else indices.push(i0, i0 + 2, i0 + 1, i0 + 1, i0 + 2, i0 + 3);
        }
      }
    }

    const ribInst = new THREE.InstancedMesh(
      getBoxGeo(),
      new THREE.MeshLambertMaterial({ map: tex.trim, color: pal.trim }),
      20
    );
    ribInst.frustumCulled = false;
    ribInst.userData.sharedGeo = true;
    const dummy = new THREE.Object3D();
    let ribIdx = 0;

    for (let q = 0; q < 4; q++) {
      const a0 = q * (Math.PI / 2) + gateHalfAngle;
      const a1 = (q + 1) * (Math.PI / 2) - gateHalfAngle;

      pushCurvedBand(stoneBuf, a0, a1, 0, 0.90, 0, 0, 6.0);
      pushCurvedBand(roofBuf, a0, a1, 0.902, 1.0, 1.2, 1.2, 4.0);

      for (let i = 1; i <= 5; i++) {
        const a = a0 + (i / 6) * (a1 - a0);
        const ca = Math.cos(a), sa = Math.sin(a);
        const pMid = getDomeProfileAtT(0.42);
        const rMid = (pMid.rOuter + pMid.rInner) * 0.5;
        dummy.position.set(ca * rMid, DOME_HEIGHT * 0.43, sa * rMid);
        dummy.rotation.set(0, -a + Math.PI / 2, 0);
        dummy.scale.set(2.0, DOME_HEIGHT * 0.84, 6.6);
        dummy.updateMatrix();
        ribInst.setMatrixAt(ribIdx++, dummy.matrix);
      }
    }
    ribInst.instanceMatrix.needsUpdate = true;

    const toMesh = (buf, mat) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(buf.pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(buf.uv, 2));
      geo.setIndex(buf.idx);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    };

    domeGroup.add(toMesh(stoneBuf, new THREE.MeshLambertMaterial({ map: tex.domeStone, color: pal.domeStone })));
    domeGroup.add(toMesh(roofBuf, new THREE.MeshLambertMaterial({ map: tex.domeRoof, color: pal.roof })));
    domeGroup.add(ribInst);
    return domeGroup;
  }

  // ==================== ИНТЕГРИРОВАННЫЕ КРЕПОСТНЫЕ ВОРОТА ЯГУРАМОН ====================
  function addFortressGatehouse(batch, cx, cz, rotSteps, pal) {
    const ry = rotSteps * (Math.PI / 2);
    const cos = Math.round(Math.cos(ry)), sin = Math.round(Math.sin(ry));
    const tx = (lx, lz) => cx + lx * cos - lz * sin;
    const tz = (lx, lz) => cz + lx * sin + lz * cos;
    const rw = (bw, bd) => (sin !== 0 ? bd : bw);
    const rd = (bw, bd) => (sin !== 0 ? bw : bd);

    for (const side of [-1, 1]) {
      batch.addSolid('foundation', tx(side * 12.2, 0), 7.5, tz(side * 12.2, 0), rw(10.2, 16.0), 15.0, rd(10.2, 16.0), pal.domeStone, true);
      batch.addSolid('foundation', tx(side * 12.6, 0), 20.2, tz(side * 12.6, 0), rw(9.4, 14.6), 10.4, rd(9.4, 14.6), pal.domeStone, true);
      batch.addSolid('trim', tx(side * 7.25, -5.2), 5.8, tz(side * 7.25, -5.2), rw(1.2, 1.4), 11.6, rd(1.2, 1.4), pal.gate, false);
      batch.addSolid('trim', tx(side * 7.25,  5.2), 5.8, tz(side * 7.25,  5.2), rw(1.2, 1.4), 11.6, rd(1.2, 1.4), pal.gate, false);

      batch.addSolid('gateDoor', tx(side * 6.85, 0), 5.0, tz(side * 6.85, 0), rw(0.55, 8.6), 9.6, rd(0.55, 8.6), pal.gate, false);

      for (const zDir of [-1, 1]) {
        addStoneLantern(batch, tx(side * 9.8, zDir * 9.6), 0, tz(side * 9.8, zDir * 9.6), pal.lantern);
        batch.add('banner', tx(side * 11.8, zDir * 8.12), 10.2, tz(side * 11.8, zDir * 8.12), rw(2.8, 0.14), 6.2, rd(2.8, 0.14), pal.banner);
      }
    }

    batch.addSolid('trim', tx(0, 0), 13.2, tz(0, 0), rw(14.38, 14.8), 3.6, rd(14.38, 14.8), pal.trim, false);
    batch.add('glow', tx(0,  7.50), 13.2, tz(0,  7.50), rw(4.6, 0.18), 1.9, rd(4.6, 0.18), pal.lantern);
    batch.add('glow', tx(0, -7.50), 13.2, tz(0, -7.50), rw(4.6, 0.18), 1.9, rd(4.6, 0.18), pal.lantern);

    batch.addSolid('roof', tx(0, 0), 15.45, tz(0, 0), rw(36.8, 18.2), 0.90, rd(36.8, 18.2), pal.roof, false);
    batch.addSolid('wall', tx(0, 0), 18.6, tz(0, 0), rw(17.2, 10.6), 5.4, rd(17.2, 10.6), pal.wall, true);
    batch.add('glow', tx(0,  5.38), 18.8, tz(0,  5.38), rw(9.6, 0.14), 2.1, rd(9.6, 0.14), pal.lantern);
    batch.add('glow', tx(0, -5.38), 18.8, tz(0, -5.38), rw(9.6, 0.14), 2.1, rd(9.6, 0.14), pal.lantern);

    batch.addSolid('roof', tx(0, 0), 21.85, tz(0, 0), rw(22.4, 14.0), 1.1, rd(22.4, 14.0), pal.roof, true);
    batch.addSolid('wall', tx(0, 0), 24.1, tz(0, 0), rw(13.0, 8.2), 3.4, rd(13.0, 8.2), pal.wall, true);
    batch.add('glow', tx(0,  4.18), 24.1, tz(0,  4.18), rw(6.2, 0.14), 1.5, rd(6.2, 0.14), pal.lantern);
    batch.add('glow', tx(0, -4.18), 24.1, tz(0, -4.18), rw(6.2, 0.14), 1.5, rd(6.2, 0.14), pal.lantern);

    batch.addSolid('roof', tx(0, 0), 26.35, tz(0, 0), rw(18.0, 12.0), 1.1, rd(18.0, 12.0), pal.roof, false);
    batch.addSolid('roof', tx(0, 0), 27.45, tz(0, 0), rw(13.2, 8.0), 1.1, rd(13.2, 8.0), pal.roof, false);
    batch.addSolid('roof', tx(0, 0), 28.45, tz(0, 0), rw(11.6, 1.4), 0.9, rd(11.6, 1.4), 0x221f1d, false);
    batch.add('glow', tx(-5.6, 0), 29.35, tz(-5.6, 0), 0.75, 0.95, 0.75, 0xe8c474);
    batch.add('glow', tx( 5.6, 0), 29.35, tz( 5.6, 0), 0.75, 0.95, 0.75, 0xe8c474);
  }

  // ==================== НЕБО, СОЛНЦЕ И ОБЛАКА ====================
  function buildSkyAndClouds(land = activeLand) {
    const tex = getTextures();
    const group = new THREE.Group();

    const skyC = document.createElement('canvas');
    skyC.width = 4; skyC.height = 128;
    const sctx = skyC.getContext('2d');
    const grad = sctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, land.skyTop);
    grad.addColorStop(0.42, land.skyMid);
    grad.addColorStop(0.80, land.skyHor);
    grad.addColorStop(1.0, land.skyHor);
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 4, 128);

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(540, 18, 12),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyC), side: THREE.BackSide, fog: false, depthWrite: false })
    );
    group.add(skyDome);

    const sunC = document.createElement('canvas');
    sunC.width = 64; sunC.height = 64;
    const uctx = sunC.getContext('2d');
    const sg = uctx.createRadialGradient(32, 32, 8, 32, 32, 32);
    sg.addColorStop(0, '#fffdf2');
    sg.addColorStop(0.5, '#ffefc4');
    sg.addColorStop(1, 'rgba(255, 239, 196, 0)');
    uctx.fillStyle = sg;
    uctx.fillRect(0, 0, 64, 64);
    const sunDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sunC), transparent: true, fog: false, depthWrite: false })
    );
    sunDisc.position.set(230, 290, 140);
    sunDisc.lookAt(0, 0, 0);
    group.add(sunDisc);

    const cloudGroup = new THREE.Group();
    const rng = mulberry32(land.seed * 79 + 31);
    const cGeo = new THREE.BoxGeometry(1, 1, 1);
    const cMat = new THREE.MeshBasicMaterial({ map: tex.cloud, color: 0xffffff, transparent: true, opacity: 0.86, fog: false });
    const count = 48;
    const inst = new THREE.InstancedMesh(cGeo, cMat, count);
    inst.frustumCulled = false;
    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const dist = 90 + rng() * 360;
      dummy.position.set(Math.cos(a) * dist, 125 + rng() * 60, Math.sin(a) * dist);
      dummy.rotation.set(0, rng() * 0.6, 0);
      dummy.scale.set(26 + rng() * 44, 4.5 + rng() * 6.5, 16 + rng() * 30);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    cloudGroup.add(inst);
    group.add(cloudGroup);
    CLOUD_GROUP = cloudGroup;

    return group;
  }

  function animateEnvironment(dt) {
    if (TEX_CACHE) {
      TEX_CACHE.water.offset.x = (TEX_CACHE.water.offset.x + dt * 0.09) % 1;
      TEX_CACHE.water.offset.y = (TEX_CACHE.water.offset.y + dt * 0.03) % 1;
    }
    if (CLOUD_GROUP) CLOUD_GROUP.rotation.y += dt * 0.002;
  }

  // ==================== ОТКРЫТАЯ РЕЗИДЕНЦИЯ КАГЕ ====================
  function addKageResidence(batch, cx, cz, pal) {
    const W = 26, D = 20;
    const baseBot = H_TERRACE;
    const f1Base = 1.00;
    const floorThick = 0.08;
    const f1Y = f1Base + floorThick;
    const h1 = 5.0;
    const f2Base = f1Y + h1 + 0.36;
    const f2Y = f2Base + floorThick;
    const h2 = 4.6;
    const wt = 1.0;

    const baseH = f1Base - baseBot;
    batch.addSolid('foundation', cx, baseBot + baseH * 0.5, cz, W + 2.0, baseH, D + 2.0, 0x7a736a, false);
    batch.addSolid('curb', cx, baseBot + 0.19, cz + D * 0.5 + 2.7, 8.8, 0.38, 1.4, pal.curb, false);
    batch.addSolid('curb', cx, baseBot + 0.38, cz + D * 0.5 + 1.5, 8.8, 0.76, 1.0, pal.curb, false);

    batch.addSolid('carpet', cx, f1Base + floorThick * 0.5, cz, 6.4, floorThick, D - 2.0, pal.carpet, false);
    batch.addSolid('tatami', cx - 7.6, f1Base + floorThick * 0.5, cz, 8.8, floorThick, D - 2.0, 0xffffff, false);
    batch.addSolid('tatami', cx + 7.6, f1Base + floorThick * 0.5, cz, 8.8, floorThick, D - 2.0, 0xffffff, false);

    batch.addSolid('wall', cx, f1Y + h1 * 0.5, cz - D * 0.5 + wt * 0.5, W, h1, wt, pal.wall, true);
    batch.addSolid('wall', cx - W * 0.5 + wt * 0.5, f1Y + h1 * 0.5, cz, wt, h1, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx + W * 0.5 - wt * 0.5, f1Y + h1 * 0.5, cz, wt, h1, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx - 8.2, f1Y + h1 * 0.5, cz + D * 0.5 - wt * 0.5, 9.6, h1, wt, pal.wall, true);
    batch.addSolid('wall', cx + 8.2, f1Y + h1 * 0.5, cz + D * 0.5 - wt * 0.5, 9.6, h1, wt, pal.wall, true);
    batch.addSolid('trim', cx, f1Y + h1 - 0.55, cz + D * 0.5 - wt * 0.5, 6.78, 1.08, wt, pal.gate, false);
    batch.add('glow', cx, f1Y + h1 - 0.55, cz + D * 0.5 + 0.08, 3.6, 0.72, 0.14, pal.lantern);

    for (const side of [-1, 1]) {
      batch.add('glow', cx + side * 8.2, f1Y + 2.6, cz + D * 0.5 + 0.07, 4.2, 2.0, 0.12, pal.lantern);
      batch.add('glow', cx + side * (W * 0.5 + 0.07), f1Y + 2.6, cz, 0.12, 2.0, 8.0, pal.lantern);
      batch.addSolid('trim', cx + side * 4.2, f1Y + h1 * 0.5, cz + 3.2, 0.84, h1, 0.84, pal.gate, false);
      batch.addSolid('trim', cx + side * 4.2, f1Y + h1 * 0.5, cz - 3.6, 0.84, h1, 0.84, pal.gate, false);
      batch.add('glow', cx + side * 3.8, f1Y + 3.6, cz + D * 0.5 + 0.45, 0.52, 0.82, 0.52, 0xff7048);
    }

    batch.addSolid('wood', cx + 8.6, f1Y + 0.60, cz + 2.4, 4.4, 1.20, 1.4, pal.wood, false);
    batch.add('glow', cx + 8.6, f1Y + 1.55, cz + 2.4, 0.45, 0.65, 0.45, pal.lantern);
    batch.addSolid('trim', cx, f1Y + 1.5, cz - D * 0.5 + 1.6, 7.6, 3.0, 1.0, pal.trim, false);
    batch.add('banner', cx, f1Y + 2.7, cz - D * 0.5 + 2.18, 2.6, 3.4, 0.08, pal.banner);

    const stairX = cx - 9.2;
    const stairSteps = 14;
    const stepH = (f2Y - f1Y) / stairSteps;
    for (let i = 0; i < stairSteps; i++) {
      const sy = f1Y + (i + 1) * stepH;
      const sz = 4.2 - i * 0.78;
      batch.addSolid('wood', stairX, sy - stepH * 0.5, cz + sz, 3.4, stepH, 0.76, pal.wood, false);
    }

    const slabH = 0.36;
    batch.addSolid('wood', cx + 2.9, f2Base - slabH * 0.5, cz, 20.2, slabH, D, pal.wood, false);
    batch.addSolid('wood', cx - 10.1, f2Base - slabH * 0.5, cz - 8.25, 5.8, slabH, 3.5, pal.wood, false);
    batch.addSolid('wood', cx - 10.1, f2Base - slabH * 0.5, cz + 7.5, 5.8, slabH, 5.0, pal.wood, false);

    batch.addSolid('wood', cx, f2Y - 0.22, cz + D * 0.5 + 2.2, 14.0, 0.44, 4.38, pal.wood, false);
    batch.addSolid('trim', cx, f2Y + 0.55, cz + D * 0.5 + 4.22, 14.0, 1.1, 0.34, pal.gate, false);
    batch.addSolid('trim', cx - 6.83, f2Y + 0.55, cz + D * 0.5 + 2.02, 0.34, 1.1, 4.04, pal.gate, false);
    batch.addSolid('trim', cx + 6.83, f2Y + 0.55, cz + D * 0.5 + 2.02, 0.34, 1.1, 4.04, pal.gate, false);

    batch.addSolid('roof', cx, f2Base, cz - D * 0.5 - 1.2, W + 4.8, 0.52, 2.38, pal.roof, false);
    batch.addSolid('roof', cx - W * 0.5 - 1.2, f2Base, cz + 0.05, 2.38, 0.52, D + 0.1, pal.roof, false);
    batch.addSolid('roof', cx + W * 0.5 + 1.2, f2Base, cz + 0.05, 2.38, 0.52, D + 0.1, pal.roof, false);

    batch.addSolid('carpet', cx + 2.0, f2Base + floorThick * 0.5, cz, 11.0, floorThick, 14.0, pal.carpet, false);
    batch.addSolid('tatami', cx - 5.3, f2Base + floorThick * 0.5, cz, 3.6, floorThick, 14.0, 0xffffff, false);
    batch.addSolid('tatami', cx + 9.75, f2Base + floorThick * 0.5, cz, 4.5, floorThick, 14.0, 0xffffff, false);
    batch.addSolid('tatami', cx + 2.5, f2Base + floorThick * 0.5, cz - 8.0, 19.0, floorThick, 2.0, 0xffffff, false);
    batch.addSolid('tatami', cx + 2.5, f2Base + floorThick * 0.5, cz + 8.0, 19.0, floorThick, 2.0, 0xffffff, false);

    batch.addSolid('wall', cx, f2Y + h2 * 0.5, cz - D * 0.5 + wt * 0.5, W, h2, wt, pal.wall, true);
    batch.addSolid('wall', cx - W * 0.5 + wt * 0.5, f2Y + h2 * 0.5, cz, wt, h2, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx + W * 0.5 - wt * 0.5, f2Y + h2 * 0.5, cz, wt, h2, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx - 8.2, f2Y + h2 * 0.5, cz + D * 0.5 - wt * 0.5, 9.6, h2, wt, pal.wall, true);
    batch.addSolid('wall', cx + 8.2, f2Y + h2 * 0.5, cz + D * 0.5 - wt * 0.5, 9.6, h2, wt, pal.wall, true);
    batch.addSolid('trim', cx, f2Y + h2 - 0.5, cz + D * 0.5 - wt * 0.5, 6.78, 0.98, wt, pal.gate, false);

    batch.addSolid('trim', cx + 2.0, f2Y + 0.65, cz - 3.6, 5.4, 1.30, 2.0, pal.trim, false);
    batch.addSolid('wall', cx + 0.4, f2Y + 1.48, cz - 3.4, 0.9, 0.36, 0.7, 0xf4ead2, false);
    batch.addSolid('wall', cx + 3.6, f2Y + 1.54, cz - 3.5, 0.8, 0.48, 0.7, 0xf4ead2, false);
    batch.addSolid('trim', cx + 2.0, f2Y + 0.95, cz - 5.6, 1.8, 1.9, 1.4, pal.gate, false);
    batch.add('banner', cx - 2.0, f2Y + 2.5, cz - D * 0.5 + 1.15, 2.2, 3.4, 0.08, pal.banner);
    batch.add('banner', cx + 6.0, f2Y + 2.5, cz - D * 0.5 + 1.15, 2.2, 3.4, 0.08, pal.banner);
    batch.add('glow', cx + 2.0, f2Y + 3.2, cz - D * 0.5 + 1.15, 3.2, 1.8, 0.12, pal.lantern);

    let ry = f2Y + h2;
    batch.addSolid('roof', cx, ry + 0.45, cz, W + 4.4, 0.90, D + 4.4, pal.roof, true);
    ry += 0.90;

    for (let tier = 0; tier < 3; tier++) {
      const tw = 15.6 - tier * 3.4;
      const td = 12.6 - tier * 2.6;
      const th = 3.2;
      batch.addSolid('wall', cx, ry + th * 0.5, cz, tw, th, td, pal.wall, true);
      batch.add('glow', cx, ry + th * 0.52, cz + td * 0.5 + 0.07, tw * 0.52, 1.35, 0.12, pal.lantern);
      batch.add('glow', cx, ry + th * 0.52, cz - td * 0.5 - 0.07, tw * 0.52, 1.35, 0.12, pal.lantern);
      ry += th;
      const rw = tw + 4.6, rd = td + 4.2;
      batch.addSolid('roof', cx, ry + 0.42, cz, rw, 0.84, rd, pal.roof, true);
      for (const [lx, lz] of [[-rw/2,-rd/2],[rw/2,-rd/2],[-rw/2,rd/2],[rw/2,rd/2]]) {
        batch.add('glow', cx + lx, ry + 1.02, cz + lz, 0.34, 0.34, 0.34, 0xe8c474);
      }
      ry += 0.84;
    }
    batch.add('glow', cx, ry + 3.2, cz, 0.65, 6.4, 0.65, 0xf0d282);

    addVillageBanner(batch, cx - 8.2, H_TERRACE, cz + D * 0.5 + 4.4, 0, pal.banner);
    addVillageBanner(batch, cx + 8.2, H_TERRACE, cz + D * 0.5 + 4.4, Math.PI, pal.banner);
  }

  // ==================== ОТКРЫТОЕ ДОДЗЁ (С 3 ТРЕНИРОВОЧНЫМИ МАНЕКЕНАМИ ВНУТРИ!) ====================
  function addOpenDojoHall(batch, cx, cz, pal) {
    const W = 22, D = 16, baseH = 0.56, floorT = 0.08, fY = baseH + floorT, H = 5.2, wt = 0.9;
    batch.addSolid('foundation', cx, baseH * 0.5, cz, W + 2.2, baseH, D + 2.2, 0x736c63, false);
    batch.addSolid('curb', cx, 0.18, cz + D * 0.5 + 1.8, 7.0, 0.36, 1.4, pal.curb, false);

    batch.addSolid('carpet', cx, baseH + floorT * 0.5, cz, 10.0, floorT, 8.0, pal.carpet, false);
    batch.addSolid('tatami', cx - 7.55, baseH + floorT * 0.5, cz, 5.1, floorT, 14.2, 0xffffff, false);
    batch.addSolid('tatami', cx + 7.55, baseH + floorT * 0.5, cz, 5.1, floorT, 14.2, 0xffffff, false);
    batch.addSolid('tatami', cx, baseH + floorT * 0.5, cz - 5.55, 10.0, floorT, 3.1, 0xffffff, false);
    batch.addSolid('tatami', cx, baseH + floorT * 0.5, cz + 5.55, 10.0, floorT, 3.1, 0xffffff, false);

    batch.addSolid('wall', cx, fY + H * 0.5, cz - D * 0.5 + wt * 0.5, W, H, wt, pal.wall, true);
    batch.addSolid('wall', cx - W * 0.5 + wt * 0.5, fY + H * 0.5, cz, wt, H, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx + W * 0.5 - wt * 0.5, fY + H * 0.5, cz, wt, H, D - wt * 2, pal.wall, true);
    batch.addSolid('wall', cx - 7.1, fY + H * 0.5, cz + D * 0.5 - wt * 0.5, 7.8, H, wt, pal.wall, true);
    batch.addSolid('wall', cx + 7.1, fY + H * 0.5, cz + D * 0.5 - wt * 0.5, 7.8, H, wt, pal.wall, true);
    batch.addSolid('trim', cx, fY + H - 0.55, cz + D * 0.5 - wt * 0.5, 6.38, 1.08, wt, pal.gate, false);

    batch.addSolid('trim', cx, fY + 0.85, cz - D * 0.5 + 1.8, 5.2, 1.7, 1.2, pal.trim, false);
    batch.add('banner', cx, fY + 3.0, cz - D * 0.5 + 1.12, 2.2, 3.0, 0.08, pal.banner);
    batch.add('glow', cx - 2.2, fY + 2.05, cz - D * 0.5 + 1.8, 0.45, 0.65, 0.45, pal.lantern);
    batch.add('glow', cx + 2.2, fY + 2.05, cz - D * 0.5 + 1.8, 0.45, 0.65, 0.45, pal.lantern);

    // 3 интерактивных тренировочных манекена прямо внутри Додзё
    batch.addDummy(cx - 5.2, fY, cz - 2.2, 0.35, 1);
    batch.addDummy(cx,       fY, cz - 2.8, 0.0,  1);
    batch.addDummy(cx + 5.2, fY, cz - 2.2, -0.35, 1);

    for (const side of [-1, 1]) {
      batch.addSolid('wood', cx + side * (W * 0.5 - 1.6), fY + 1.0, cz - 1.5, 0.7, 2.0, 4.6, pal.wood, false);
      batch.add('glow', cx + side * (W * 0.5 + 0.07), fY + 2.8, cz, 0.12, 1.8, 7.0, pal.lantern);
    }

    let ry = fY + H;
    for (let s = 0; s < 5; s++) {
      const sw = (W + 4.4) - s * 3.2;
      const sd = (D + 4.0) - s * 2.2;
      batch.addSolid('roof', cx, ry + 0.37, cz, sw, 0.74, sd, pal.roof, s < 2);
      ry += 0.74;
    }
    batch.addSolid('roof', cx, ry + 0.37, cz, W - 4, 0.74, 1.3, 0x221f1d, false);
  }

  function addOpenRamenShop(batch, cx, cz, pal) {
    const W = 12, D = 8.4, baseH = 0.40, floorT = 0.08, fY = baseH + floorT, H = 4.4, wt = 0.75;
    batch.addSolid('foundation', cx, baseH * 0.5, cz, W + 1.4, baseH, D + 1.4, 0x736c63, false);
    batch.addSolid('wood', cx, baseH + floorT * 0.5, cz, W - 1.0, floorT, D - 1.0, 0x996d46, false);

    batch.addSolid('wall', cx, fY + H * 0.5, cz - D * 0.5 + wt * 0.5, W, H, wt, pal.wall, true);
    batch.addSolid('wall', cx - W * 0.5 + wt * 0.5, fY + H * 0.5, cz + wt * 0.5, wt, H, D - wt, pal.wall, true);
    batch.addSolid('wall', cx + W * 0.5 - wt * 0.5, fY + H * 0.5, cz + wt * 0.5, wt, H, D - wt, pal.wall, true);

    batch.addSolid('wood', cx, fY + 0.58, cz - 0.6, 8.6, 1.16, 1.3, pal.wood, false);
    batch.addSolid('wall', cx - 2.4, fY + 1.33, cz - 0.6, 0.55, 0.34, 0.55, 0xf2e8d4, false);
    batch.addSolid('wall', cx + 1.6, fY + 1.33, cz - 0.6, 0.55, 0.34, 0.55, 0xf2e8d4, false);
    batch.add('glow', cx, fY + 2.4, cz - D * 0.5 + 1.1, 5.2, 1.6, 0.25, 0xffe49e);

    for (const sx of [-3.3, -1.1, 1.1, 3.3]) {
      batch.addSolid('trim', cx + sx, fY + 0.38, cz + 1.3, 0.65, 0.76, 0.65, pal.trim, false);
      batch.add('banner', cx + sx, fY + H - 0.75, cz + D * 0.5 - 0.2, 2.0, 0.95, 0.14, 0xb82924);
    }
    batch.add('glow', cx - 5.2, fY + 3.0, cz + D * 0.5 + 0.6, 0.58, 0.92, 0.58, 0xff5a3d);
    batch.add('glow', cx + 5.2, fY + 3.0, cz + D * 0.5 + 0.6, 0.58, 0.92, 0.58, 0xff5a3d);

    batch.addSolid('roof', cx, fY + H + 0.42, cz, W + 3.6, 0.84, D + 3.6, pal.roof, true);
    batch.addSolid('roof', cx, fY + H + 1.20, cz, W + 1.0, 0.72, D + 1.4, pal.roof, false);
  }

  function addOpenJapaneseHouse(batch, cx, cz, rotSteps, pal) {
    const W = 12, D = 10, baseH = 0.40, floorT = 0.08, fY = baseH + floorT, H = 4.4, wt = 0.8;
    const ry = rotSteps * (Math.PI / 2);
    const cos = Math.round(Math.cos(ry)), sin = Math.round(Math.sin(ry));
    const tx = (lx, lz) => cx + lx * cos - lz * sin;
    const tz = (lx, lz) => cz + lx * sin + lz * cos;
    const rw = (bw, bd) => (sin !== 0 ? bd : bw);
    const rd = (bw, bd) => (sin !== 0 ? bw : bd);

    batch.addSolid('foundation', cx, baseH * 0.5, cz, rw(W + 1.4, D + 1.4), baseH, rd(W + 1.4, D + 1.4), 0x706a62, false);
    batch.addSolid('tatami', cx, baseH + floorT * 0.5, cz, rw(W - 1.4, D - 1.4), floorT, rd(W - 1.4, D - 1.4), 0xffffff, false);
    batch.addSolid('curb', tx(0, D * 0.5 + 1.3), 0.16, tz(0, D * 0.5 + 1.3), rw(4.4, 1.2), 0.32, rd(4.4, 1.2), pal.curb, false);

    batch.addSolid('wall', tx(0, -D * 0.5 + wt * 0.5), fY + H * 0.5, tz(0, -D * 0.5 + wt * 0.5), rw(W, wt), H, rd(W, wt), pal.wall, true);
    batch.addSolid('wall', tx(-W * 0.5 + wt * 0.5, 0), fY + H * 0.5, tz(-W * 0.5 + wt * 0.5, 0), rw(wt, D - wt * 2), H, rd(wt, D - wt * 2), pal.wall, true);
    batch.addSolid('wall', tx(W * 0.5 - wt * 0.5, 0), fY + H * 0.5, tz(W * 0.5 - wt * 0.5, 0), rw(wt, D - wt * 2), H, rd(wt, D - wt * 2), pal.wall, true);
    batch.addSolid('wall', tx(-4.0, D * 0.5 - wt * 0.5), fY + H * 0.5, tz(-4.0, D * 0.5 - wt * 0.5), rw(4.0, wt), H, rd(4.0, wt), pal.wall, true);
    batch.addSolid('wall', tx(4.0, D * 0.5 - wt * 0.5), fY + H * 0.5, tz(4.0, D * 0.5 - wt * 0.5), rw(4.0, wt), H, rd(4.0, wt), pal.wall, true);
    batch.addSolid('trim', tx(0, D * 0.5 - wt * 0.5), fY + H - 0.45, tz(0, D * 0.5 - wt * 0.5), rw(3.98, wt), 0.9, rd(3.98, wt), pal.trim, false);
    batch.add('banner', tx(0, D * 0.5 + 0.14), fY + H - 1.15, tz(0, D * 0.5 + 0.14), rw(3.8, 0.12), 0.72, rd(3.8, 0.12), pal.banner);
    batch.add('glow', tx(2.5, D * 0.5 + 0.35), fY + 2.8, tz(2.5, D * 0.5 + 0.35), 0.38, 0.58, 0.38, 0xff7b54);

    batch.addSolid('wood', tx(0, -0.4), fY + 0.38, tz(0, -0.4), rw(2.8, 1.8), 0.76, rd(2.8, 1.8), pal.wood, false);
    batch.addSolid('carpet', tx(-2.1, -0.4), fY + 0.08, tz(-2.1, -0.4), 0.9, 0.16, 0.9, pal.carpet, false);
    batch.addSolid('carpet', tx(2.1, -0.4), fY + 0.08, tz(2.1, -0.4), 0.9, 0.16, 0.9, pal.carpet, false);
    batch.addSolid('glow', tx(-4.2, -3.2), fY + 0.72, tz(-4.2, -3.2), 0.55, 1.44, 0.55, pal.lantern, false);
    batch.addSolid('trim', tx(3.6, -3.4), fY + 1.2, tz(3.6, -3.4), rw(2.6, 1.1), 2.4, rd(2.6, 1.1), pal.trim, false);

    let ryCur = fY + H;
    for (let s = 0; s < 4; s++) {
      const sw = (W + 3.2) - s * 2.8;
      const sd = (D + 2.8) - s * 1.4;
      batch.addSolid('roof', cx, ryCur + 0.30, cz, rw(sw, sd), 0.60, rd(sw, sd), pal.roof, s < 2);
      ryCur += 0.60;
    }
    batch.addSolid('roof', cx, ryCur + 0.29, cz, rw(W - 1.2, 0.95), 0.58, rd(W - 1.2, 0.95), 0x221f1d, false);
  }

  // ==================== ОБЫЧНЫЕ ДОМА, ЛАВКИ И ОФОРМЛЕНИЕ ====================
  function addToriiGate(batch, x, y, z, rotY, scale, gateColor) {
    const cos = Math.cos(rotY), sin = Math.sin(rotY);
    const tx = (lx, lz) => x + lx * cos - lz * sin;
    const tz = (lx, lz) => z + lx * sin + lz * cos;
    const s = scale;

    for (const side of [-1, 1]) {
      const px = tx(side * 4.6 * s, 0), pz = tz(side * 4.6 * s, 0);
      batch.add('foundation', px, y + 0.8 * s, pz, 1.6 * s, 1.6 * s, 1.6 * s, 0x45413c, rotY);
      batch.add('trim', px, y + 5.2 * s, pz, 0.96 * s, 8.2 * s, 0.96 * s, gateColor, rotY);
      batch.add('trim', px, y + 1.8 * s, pz, 1.20 * s, 0.35 * s, 1.20 * s, 0x24211f, rotY);
      batch.addCollider(px, pz, 0.82 * s, 0.82 * s, y + 9.2 * s, y - 2, true);
    }
    batch.add('trim', x, y + 7.2 * s, z, 12.2 * s, 0.80 * s, 0.74 * s, gateColor, rotY);
    batch.add('trim', x, y + 8.8 * s, z, 13.6 * s, 0.96 * s, 1.24 * s, gateColor, rotY);
    batch.add('roof', x, y + 9.58 * s, z, 14.4 * s, 0.60 * s, 1.56 * s, 0x22201e, rotY);
    batch.add('trim', x, y + 8.0 * s, z, 1.35 * s, 1.12 * s, 0.48 * s, 0x1a1816, rotY);
    batch.add('glow', x, y + 8.0 * s, z, 0.74 * s, 0.74 * s, 0.56 * s, 0xf2d488, rotY);
  }

  function addVillageBanner(batch, x, y, z, rotY, color) {
    const cos = Math.cos(rotY), sin = Math.sin(rotY);
    batch.addSolid('foundation', x, y + 0.22, z, 0.65, 0.44, 0.65, 0x6e6860, false);
    batch.add('trim', x, y + 2.8, z, 0.18, 5.2, 0.18, 0x4a3320);
    batch.add('trim', x + cos * 0.55, y + 5.15, z + sin * 0.55, 1.15, 0.12, 0.12, 0x4a3320, rotY);
    batch.add('banner', x + cos * 0.58, y + 3.55, z + sin * 0.58, 1.05, 3.05, 0.08, color, rotY);
    batch.add('glow', x, y + 5.45, z, 0.24, 0.24, 0.24, 0xe8c474);
    batch.addCollider(x, z, 0.24, 0.24, y + 5.5, y - 1, false);
  }

  function addStoneLantern(batch, x, y, z, glowColor) {
    batch.addSolid('foundation', x, y + 0.20, z, 1.02, 0.60, 1.02, 0x878178, false);
    batch.add('curb', x, y + 1.25, z, 0.42, 1.50, 0.42, 0x918b82);
    batch.add('curb', x, y + 2.04, z, 0.85, 0.18, 0.85, 0x7d776e);
    batch.add('glow', x, y + 2.40, z, 0.56, 0.56, 0.56, glowColor);
    batch.addSolid('roof', x, y + 2.86, z, 1.28, 0.36, 1.28, 0x6c665e, false);
    batch.addCollider(x, z, 0.45, 0.45, y + 2.68, y - 1, false);
  }

  function addStreetProps(batch, x, z, pal) {
    batch.addSolid('wood', x, 0.55, z, 1.15, 1.1, 1.15, pal.wood, false);
    batch.addSolid('trim', x + 1.25, 0.48, z + 0.1, 0.95, 0.96, 0.95, pal.trim, false);
  }

  function addJapaneseHouse(batch, cx, cz, rotSteps, pal, rng) {
    const w = 10 + Math.floor(rng() * 3) * 2;
    const d = 9 + Math.floor(rng() * 2) * 2;
    const rRoll = rng();
    const floors = rRoll > 0.78 ? 3 : (rRoll > 0.30 ? 2 : 1);
    const ry = rotSteps * (Math.PI / 2);
    const cos = Math.round(Math.cos(ry)), sin = Math.round(Math.sin(ry));
    const tx = (lx, lz) => cx + lx * cos - lz * sin;
    const tz = (lx, lz) => cz + lx * sin + lz * cos;
    const rw = (bw, bd) => (sin !== 0 ? bd : bw);
    const rd = (bw, bd) => (sin !== 0 ? bw : bd);

    batch.addSolid('foundation', cx, 0.42, cz, rw(w + 1.4, d + 1.4), 0.84, rd(w + 1.4, d + 1.4), 0x706a62, false);
    batch.addSolid('wood', tx(0, d / 2 + 1.35), 0.36, tz(0, d / 2 + 1.35), rw(w + 0.4, 1.3), 0.72, rd(w + 0.4, 1.3), pal.wood, false);
    batch.addSolid('curb', tx(0, d / 2 + 2.50), 0.18, tz(0, d / 2 + 2.50), rw(3.0, 1.0), 0.36, rd(3.0, 1.0), pal.curb, false);

    const h1 = 4.0;
    batch.addSolid('wall', cx, 0.84 + h1 / 2, cz, rw(w, d), h1, rd(w, d), pal.wall, true);
    for (const [lx, lz] of [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]]) {
      batch.add('trim', tx(lx, lz), 0.84 + h1 / 2, tz(lx, lz), 0.56, h1, 0.56, pal.trim);
    }
    batch.add('glow', tx(0, d/2 + 0.08), 2.35, tz(0, d/2 + 0.08), rw(2.8, 0.14), 2.5, rd(2.8, 0.14), pal.lantern);
    batch.add('trim', tx(0, d/2 + 0.16), 2.35, tz(0, d/2 + 0.16), rw(0.18, 0.14), 2.55, rd(0.18, 0.14), pal.trim);
    batch.add('banner', tx(0, d/2 + 0.36), 3.25, tz(0, d/2 + 0.36), rw(2.7, 0.12), 0.82, rd(2.7, 0.12), pal.banner);
    batch.add('glow', tx(2.1, d/2 + 0.48), 3.1, tz(2.1, d/2 + 0.48), 0.40, 0.62, 0.40, 0xff7b54);
    batch.add('glow', tx(-2.1, d/2 + 0.48), 3.1, tz(-2.1, d/2 + 0.48), 0.40, 0.62, 0.40, 0xff7b54);
    for (const side of [-1, 1]) {
      batch.add('glow', tx(side * w * 0.34, d/2 + 0.07), 2.6, tz(side * w * 0.34, d/2 + 0.07), rw(1.6, 0.12), 1.4, rd(1.6, 0.12), pal.lantern);
      batch.add('glow', tx(side * (w/2 + 0.07), 0), 2.6, tz(side * (w/2 + 0.07), 0), rw(0.12, 2.2), 1.4, rd(0.12, 2.2), pal.lantern);
    }

    let curY = 0.84 + h1;
    batch.addSolid('roof', cx, curY + 0.30, cz, rw(w + 3.0, d + 3.0), 0.60, rd(w + 3.0, d + 3.0), pal.roof, true);
    curY += 0.60;

    let topW = w, topD = d;
    for (let f = 2; f <= floors; f++) {
      topW -= 1.6; topD -= 1.4;
      const hf = 3.5;
      batch.addSolid('wall', cx, curY + hf / 2, cz, rw(topW, topD), hf, rd(topW, topD), pal.wall, true);
      batch.add('glow', tx(0, topD/2 + 0.07), curY + hf * 0.5, tz(0, topD/2 + 0.07), rw(3.4, 0.12), 1.5, rd(3.4, 0.12), pal.lantern);
      batch.add('glow', tx(0, -topD/2 - 0.07), curY + hf * 0.5, tz(0, -topD/2 - 0.07), rw(3.0, 0.12), 1.4, rd(3.0, 0.12), pal.lantern);
      batch.addSolid('wood', tx(0, topD/2 + 0.45), curY + 0.55, tz(0, topD/2 + 0.45), rw(topW * 0.78, 0.88), 0.24, rd(topW * 0.78, 0.88), pal.trim, false);
      curY += hf;
      if (f < floors) {
        batch.addSolid('roof', cx, curY + 0.28, cz, rw(topW + 2.8, topD + 2.8), 0.56, rd(topW + 2.8, topD + 2.8), pal.roof, true);
        curY += 0.56;
      }
    }

    for (let s = 0; s < 4; s++) {
      const sw = (topW + 3.2) - s * ((topW + 1.0) / 4.0);
      const sd = (topD + 2.8) - s * 0.40;
      batch.addSolid('roof', cx, curY + 0.30, cz, rw(sw, sd), 0.60, rd(sw, sd), pal.roof, s < 2);
      curY += 0.60;
    }
    batch.addSolid('roof', cx, curY + 0.30, cz, rw(topW + 1.8, 1.0), 0.60, rd(topW + 1.8, 1.0), 0x221f1d, false);
    batch.add('glow', tx(-topW/2 - 0.9, 0), curY + 0.75, tz(-topW/2 - 0.9, 0), 0.50, 0.56, 0.50, 0xe4c274);
    batch.add('glow', tx(topW/2 + 0.9, 0), curY + 0.75, tz(topW/2 + 0.9, 0), 0.50, 0.56, 0.50, 0xe4c274);

    if (rng() > 0.45) addStreetProps(batch, tx(w * 0.42, d / 2 + 2.4), tz(w * 0.42, d / 2 + 2.4), pal);
  }

  function addMarketStall(batch, x, z, rotSteps, pal) {
    const ry = rotSteps * (Math.PI / 2);
    const cos = Math.round(Math.cos(ry)), sin = Math.round(Math.sin(ry));
    const tx = (lx, lz) => x + lx * cos - lz * sin;
    const tz = (lx, lz) => z + lx * sin + lz * cos;
    const rw = (bw, bd) => (sin !== 0 ? bd : bw);
    const rd = (bw, bd) => (sin !== 0 ? bw : bd);

    batch.addSolid('wood', x, 0.58, z, rw(5.2, 2.8), 1.16, rd(5.2, 2.8), pal.wood, false);
    batch.addSolid('wall', tx(-1.2, 0.3), 1.33, tz(-1.2, 0.3), 0.6, 0.34, 0.6, 0xf2e8d4, false);
    batch.addSolid('wall', tx(1.0, 0.2), 1.36, tz(1.0, 0.2), 0.7, 0.40, 0.7, 0xd4a45a, false);
    for (const [lx, lz] of [[-2.4,-1.2],[2.4,-1.2],[-2.4,1.2],[2.4,1.2]]) {
      batch.add('trim', tx(lx, lz), 1.72, tz(lx, lz), 0.30, 3.44, 0.30, pal.trim);
    }
    batch.addSolid('roof', x, 3.70, z, rw(6.2, 4.0), 0.52, rd(6.2, 4.0), pal.roof, false);
    for (const ox of [-1.6, -0.52, 0.52, 1.6]) {
      batch.add('banner', tx(ox, 1.3), 3.02, tz(ox, 1.3), rw(0.86, 0.12), 0.80, rd(0.86, 0.12), pal.gate);
    }
    batch.add('glow', tx(-2.1, 1.6), 2.85, tz(-2.1, 1.6), 0.46, 0.72, 0.46, 0xff6b4a);
    batch.add('glow', tx(2.1, 1.6), 2.85, tz(2.1, 1.6), 0.46, 0.72, 0.46, 0xff6b4a);
  }

  // ==================== ВЫСОКИЕ РАСКИДИСТЫЕ ДЕРЕВЬЯ ШИНОБИ (С ШИРОКИМИ ТВЁРДЫМИ ВЕТВЯМИ!) ====================
  function addLargeClimbableTree(batch, x, y, z, leafColor, isSakura, rng, pal, land = activeLand, branchScale = 1.0) {
    const h = (10.2 + rng() * 6.4) * (branchScale > 0.9 ? 1.0 : 0.88);
    const trunkW = (1.65 + rng() * 0.48) * (branchScale > 0.9 ? 1.0 : 0.88);
    const minY = getFootprintMinHeight(x, z, trunkW * 1.15, land);
    const embedBottom = minY - 0.70;
    const top = y + h;

    // 1. Почвенно-мшистый постамент и мощные корни
    const soilTop = y + 0.42;
    const soilH = Math.max(0.80, soilTop - embedBottom);
    batch.addSolid('rockBase', x, embedBottom + soilH * 0.5, z, trunkW * 2.2, soilH, trunkW * 2.2, pal.moss, false);

    const rootTop = y + 1.25;
    const rootH = rootTop - soilTop;
    batch.addSolid('bark', x, soilTop + rootH * 0.5, z, trunkW * 1.48, rootH, trunkW * 1.48, 0x523620, false);

    // 2. Высокий ствол с корой (можно бегать вверх на чакре!)
    const trunkH = top - rootTop;
    batch.addSolid('bark', x, rootTop + trunkH * 0.5, z, trunkW, trunkH, trunkW, 0x634026, true);

    const matKey = isSakura ? 'sakura' : 'leaf';
    const bThick = 0.86;
    const bHeight = 0.76;

    // 3. Многоуровневые прочные ветви-площадки в 4 стороны (для паркура, бега и засад!)
    const dirOrder = Math.floor(rng() * 4);
    const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const branchLevels = [0.46, 0.62, 0.76, 0.88];

    for (let bi = 0; bi < branchLevels.length; bi++) {
      const [dx, dz] = dirs[(dirOrder + bi) % 4];
      const by = y + h * branchLevels[bi];
      const bLen = (3.8 + rng() * 2.0) * branchScale;
      const bw = dx !== 0 ? bLen : bThick;
      const bd = dz !== 0 ? bLen : bThick;
      const bx = x + dx * (trunkW * 0.5 + bLen * 0.5);
      const bz = z + dz * (trunkW * 0.5 + bLen * 0.5);

      // Основная прочная ветвь (1:1 твёрдая — шиноби свободно бежит и стоит на ней!)
      batch.addSolid('bark', bx, by, bz, bw, bHeight, bd, 0x5a3820, false);

      // Боковое ответвление на нижних ветвях (развилка для прыжков и укрытий!)
      if (bi < 2 && branchScale >= 0.9) {
        const perpSign = (bi % 2 === 0) ? 1 : -1;
        const subLen = 2.4 * branchScale;
        const sx = bx + dx * (bLen * 0.25) + (-dz * perpSign) * (bThick * 0.5 + subLen * 0.5);
        const sz = bz + dz * (bLen * 0.25) + (dx * perpSign) * (bThick * 0.5 + subLen * 0.5);
        const sw = dz !== 0 ? subLen : 0.68;
        const sd = dx !== 0 ? subLen : 0.68;
        batch.addSolid('bark', sx, by + 0.16, sz, sw, 0.62, sd, 0x5a3820, false);
      }

      // Навес листвы над концом ветви (создаёт укрытие прямо над ветвью, с чистым просветом для героя!)
      const tipX = x + dx * (trunkW * 0.5 + bLen * 0.88);
      const tipZ = z + dz * (trunkW * 0.5 + bLen * 0.88);
      const podW = (3.6 + rng() * 1.4) * branchScale;
      batch.addSolid(matKey, tipX, by + 2.35, tipZ, podW, 1.55, podW, leafColor, false);
    }

    // 4. Грандиозная многоярусная крона на вершине дерева (непересекающиеся уровни — 0% мигания!)
    if (isSakura) {
      batch.addSolid(matKey, x, top + 1.10, z, 9.4 * branchScale, 2.2, 9.0 * branchScale, leafColor, true);
      batch.addSolid(matKey, x, top + 3.20, z, 6.4 * branchScale, 2.0, 6.2 * branchScale, leafColor, false);
      batch.addSolid(matKey, x, top + 4.90, z, 3.6 * branchScale, 1.4, 3.6 * branchScale, leafColor, false);
    } else {
      batch.addSolid(matKey, x, top + 0.95, z, 8.8 * branchScale, 1.9, 8.8 * branchScale, leafColor, true);
      batch.addSolid(matKey, x, top + 2.85, z, 6.6 * branchScale, 1.9, 6.6 * branchScale, leafColor, true);
      batch.addSolid(matKey, x, top + 4.65, z, 4.4 * branchScale, 1.7, 4.4 * branchScale, leafColor, false);
      batch.addSolid(matKey, x, top + 6.20, z, 2.4 * branchScale, 1.4, 2.4 * branchScale, leafColor, false);
    }
  }

  function addVoxelSolidRock(batch, x, y, z, scale, pal, rng, isCliff = false, land = activeLand) {
    const s = scale;
    const baseCol = pal.cliff;
    const darkerCol = new THREE.Color(baseCol).multiplyScalar(0.86).getHex();
    const lightCol = new THREE.Color(baseCol).lerp(new THREE.Color(0xffffff), 0.09).getHex();
    const soilCol = new THREE.Color(pal.moss).lerp(new THREE.Color(pal.cliff), 0.30).getHex();

    const footR = 1.65 * s;
    const minY = getFootprintMinHeight(x, z, footR, land);
    const embedBottom = minY - 0.70;

    const soilTop = y + 0.38 * s;
    const soilH = Math.max(0.80, soilTop - embedBottom);
    batch.addSolid('rockBase', x, embedBottom + soilH * 0.5, z, 3.2 * s, soilH, 2.9 * s, soilCol, false);

    const h1 = 1.25 * s;
    const top1 = soilTop + h1;
    const w1 = 2.45 * s, d1 = 2.20 * s;
    batch.addSolid('rock', x, soilTop + h1 * 0.5, z, w1, h1, d1, baseCol, h1 >= 1.6);

    const x2 = x + 0.38 * s, z2 = z - 0.20 * s;
    const h2 = 0.92 * s;
    const top2 = top1 + h2;
    batch.addSolid('rock', x2, top1 + h2 * 0.5, z2, 1.50 * s, h2, 1.42 * s, darkerCol, true);

    const x3 = x - (w1 * 0.5 + 0.56 * s);
    const z3 = z + 0.32 * s;
    const y3 = getTerrainHeight(x3, z3, land);
    const top3 = y3 + 0.85 * s;
    const h3 = Math.max(0.75, top3 - embedBottom);
    batch.addSolid('rock', x3, embedBottom + h3 * 0.5, z3, 1.12 * s, h3, 1.25 * s, lightCol, false);

    if (isCliff) {
      const h4 = 1.75 * s;
      const top4 = top2 + h4;
      batch.addSolid('rock', x2 - 0.15 * s, top2 + h4 * 0.5, z2 + 0.10 * s, 1.25 * s, h4, 1.20 * s, darkerCol, true);
      const h5 = 0.95 * s;
      batch.addSolid('rock', x2 - 0.10 * s, top4 + h5 * 0.5, z2 + 0.05 * s, 0.86 * s, h5, 0.84 * s, lightCol, false);
    }
  }

  // ==================== ПОЛНОЦЕННЫЙ ТРЕНИРОВОЧНЫЙ ПОЛИГОН С МАНЕКЕНАМИ ====================
  function addFullTrainingPolygon(batch, cx, cz, baseY, pal, isOutdoor = false) {
    const size = isOutdoor ? 56 : 44;
    const half = size * 0.5;
    const floorY = baseY + H_POLY_FLOOR;
    batch.add('plaza', cx, baseY + H_POLY_FLOOR * 0.5, cz, size, H_POLY_FLOOR, size, 0xc8b28c);

    for (let i = -half + 3; i <= half - 3; i += 4.5) {
      if (Math.abs(i) < 5) continue;
      batch.addSolid('wood', cx + i, floorY + 0.75, cz + half, 4.2, 1.5, 0.36, pal.wood, false);
      batch.addSolid('wood', cx + i, floorY + 0.75, cz - half, 4.2, 1.5, 0.36, pal.wood, false);
      batch.addSolid('wood', cx + half, floorY + 0.75, cz + i, 0.36, 1.5, 4.2, pal.wood, false);
      batch.addSolid('wood', cx - half, floorY + 0.75, cz + i, 0.36, 1.5, 4.2, pal.wood, false);
    }
    addToriiGate(batch, cx, floorY, cz + half, 0, 0.85, pal.gate);

    // 7 ИНТЕРАКТИВНЫХ МАКЕТОВ-МАНЕКЕНОВ (для прокачки уровня, мастери и Рё!)
    const baseTier = isOutdoor ? 2 : 1;
    const bossTier = isOutdoor ? 3 : 2;
    batch.addDummy(cx - 10.5, floorY, cz - 7.5, 0.25, baseTier);
    batch.addDummy(cx - 6.5,  floorY, cz - 7.5, 0.10, baseTier);
    batch.addDummy(cx + 6.5,  floorY, cz - 7.5, -0.10, baseTier);
    batch.addDummy(cx + 10.5, floorY, cz - 7.5, -0.25, baseTier);
    batch.addDummy(cx - 8.5,  floorY, cz + 9.5, 0.0, baseTier);
    batch.addDummy(cx + 8.5,  floorY, cz + 9.5, 0.0, baseTier);
    // Усиленный мастер-манекен на центральной арене спарринга
    batch.addSolid('wood', cx, floorY + 0.20, cz, 12.0, 0.40, 12.0, pal.wood, false);
    batch.addSolid('tatami', cx, floorY + 0.44, cz, 10.6, 0.08, 10.6, 0xffffff, false);
    batch.addDummy(cx, floorY + 0.48, cz - 1.8, 0, bossTier);

    const wallZ = cz - half + 4.5;
    batch.addSolid('trim', cx - 10, floorY + 5.5, wallZ, 9.5, 11.0, 1.8, pal.trim, true);
    batch.addSolid('wood', cx - 10, floorY + 11.2, wallZ - 1.2, 9.5, 0.4, 3.6, pal.wood, false);
    batch.add('banner', cx - 10, floorY + 7.5, wallZ + 0.96, 2.2, 4.0, 0.08, pal.banner);

    const pillars = [
      [half - 7, -8, 1.8], [half - 7, -3.2, 3.1], [half - 7, 1.6, 4.6],
      [half - 7, 6.4, 6.2], [half - 12, 6.4, 7.6]
    ];
    for (const [ox, oz, ph] of pillars) {
      batch.addSolid('foundation', cx + ox, floorY + ph * 0.5, cz + oz, 2.2, ph, 2.2, 0x857e74, true);
    }

    for (const ox of [3, 7, 11, 15]) {
      batch.addSolid('trim', cx + ox, floorY + 1.3, wallZ, 0.28, 2.6, 0.28, pal.wood, false);
      batch.add('wall', cx + ox, floorY + 1.85, wallZ + 0.24, 1.5, 1.5, 0.20, 0xf2e7d0);
      batch.add('glow', cx + ox, floorY + 1.85, wallZ + 0.38, 0.58, 0.58, 0.08, 0xb82925);
    }

    addStoneLantern(batch, cx - 5.5, floorY, cz + half - 2.5, pal.lantern);
    addStoneLantern(batch, cx + 5.5, floorY, cz + half - 2.5, pal.lantern);
  }

  function addVillageGarden(batch, cx, cz, pal, rng, land) {
    batch.addSolid('foundation', cx, 0.30, cz - 10.1, 28.0, 0.60, 1.8, 0x7a756c, false);
    batch.addSolid('foundation', cx, 0.30, cz + 10.1, 28.0, 0.60, 1.8, 0x7a756c, false);
    batch.addSolid('foundation', cx - 13.1, 0.30, cz, 1.8, 0.60, 18.4, 0x7a756c, false);
    batch.addSolid('foundation', cx + 13.1, 0.30, cz, 1.8, 0.60, 18.4, 0x7a756c, false);

    batch.add('foundation', cx, 0.06, cz, 24.4, 0.12, 18.4, 0x3b677d);
    addVoxelSolidRock(batch, cx - 11.2, 0.05, cz - 7.5, 1.05, pal, rng, false, land);
    addVoxelSolidRock(batch, cx + 11.2, 0.05, cz + 7.5, 0.95, pal, rng, false, land);
    addLargeClimbableTree(batch, cx - 19, 0, cz + 7, pal.sakura, true, rng, pal, land, 1.0);
    addLargeClimbableTree(batch, cx + 19, 0, cz - 7, pal.sakura, true, rng, pal, land, 1.0);

    const gx = cx + 16, gz = cz + 14;
    batch.addSolid('wood', gx, 0.30, gz, 7.0, 0.60, 7.0, pal.wood, false);
    batch.addSolid('tatami', gx, 0.64, gz, 6.2, 0.08, 6.2, 0xffffff, false);
    for (const [lx, lz] of [[-3.0,-3.0],[3.0,-3.0],[-3.0,3.0],[3.0,3.0]]) {
      batch.addSolid('trim', gx + lx, 2.38, gz + lz, 0.38, 3.56, 0.38, pal.trim, false);
    }
    batch.addSolid('roof', gx, 4.45, gz, 8.6, 0.58, 8.6, pal.roof, false);
    batch.addSolid('roof', gx, 5.02, gz, 5.2, 0.56, 5.2, pal.roof, false);
    batch.add('glow', gx, 3.6, gz, 0.58, 0.68, 0.58, pal.lantern);
  }

  // ==================== ГЕНЕРАЦИЯ ДЕРЕВНИ ====================
  function generateVillageZone(land = activeLand) {
    const batch = new TexturedVoxelBatcher();
    const tex = getTextures();
    const rng = mulberry32(land.seed * 919 + 41);
    const pal = land.palette;
    const cx = VILLAGE_CENTER, cz = VILLAGE_CENTER, R = VILLAGE_RADIUS;

    batch.add('plaza', cx, H_TERRACE * 0.5, cz, 44, H_TERRACE, 44, 0xaba08e);
    batch.add('plaza', cx, H_PLAZA * 0.5, cz - 30, 76, H_PLAZA, 16, pal.plaza);
    batch.add('plaza', cx, H_PLAZA * 0.5, cz + 30, 76, H_PLAZA, 16, pal.plaza);
    batch.add('plaza', cx - 30, H_PLAZA * 0.5, cz, 16, H_PLAZA, 44, pal.plaza);
    batch.add('plaza', cx + 30, H_PLAZA * 0.5, cz, 16, H_PLAZA, 44, pal.plaza);

    addKageResidence(batch, cx, cz, pal);

    const tileStep = 14.0;
    for (let d = 38; d < R + 14; d += tileStep) {
      const len = Math.min(tileStep, (R + 14) - d);
      const mid = d + len * 0.5;
      batch.add('road', cx, H_ROAD * 0.5, cz - mid, 14.0, H_ROAD, len, pal.road);
      batch.add('road', cx, H_ROAD * 0.5, cz + mid, 14.0, H_ROAD, len, pal.road);
      batch.add('road', cx - mid, H_ROAD * 0.5, cz, len, H_ROAD, 14.0, pal.road);
      batch.add('road', cx + mid, H_ROAD * 0.5, cz, len, H_ROAD, 14.0, pal.road);
    }

    const curbRuns = [[38, 99], [109, 205], [215, 294]];
    for (const [s0, s1] of curbRuns) {
      for (let d = s0; d < s1; d += 12) {
        const len = Math.min(12, s1 - d);
        const mid = d + len * 0.5;
        for (const side of [-1, 1]) {
          batch.add('curb', cx + side * 7.45, H_CURB * 0.5, cz - mid, 0.90, H_CURB, len, pal.curb);
          batch.add('curb', cx + side * 7.45, H_CURB * 0.5, cz + mid, 0.90, H_CURB, len, pal.curb);
          batch.add('curb', cx - mid, H_CURB * 0.5, cz + side * 7.45, len, H_CURB, 0.90, pal.curb);
          batch.add('curb', cx + mid, H_CURB * 0.5, cz + side * 7.45, len, H_CURB, 0.90, pal.curb);
        }
      }
    }

    for (let d = 44; d <= R - 38; d += 32) {
      if ((d > 94 && d < 114) || (d > 200 && d < 220)) continue;
      addStoneLantern(batch, cx + 9.2, 0, cz + d, pal.lantern);
      addStoneLantern(batch, cx - 9.2, 0, cz - d, pal.lantern);
      addStoneLantern(batch, cx + d, 0, cz - 9.2, pal.lantern);
      addStoneLantern(batch, cx - d, 0, cz + 9.2, pal.lantern);
      if (d % 64 === 44) {
        addLargeClimbableTree(batch, cx - 15.8, 0, cz + d, pal.sakura, true, rng, pal, land, 0.80);
        addLargeClimbableTree(batch, cx + 15.8, 0, cz - d, pal.sakura, true, rng, pal, land, 0.80);
      } else {
        addVillageBanner(batch, cx - 9.4, 0, cz + d, 0, pal.banner);
        addVillageBanner(batch, cx + 9.4, 0, cz - d, Math.PI, pal.banner);
      }
    }

    const stalls = [
      [24, 28, 2], [-24, 28, 2], [28, -24, 1], [-28, -24, 3],
      [16, 54, 3], [-16, 54, 1], [16, 70, 3], [-16, 70, 1],
      [54, 16, 0], [70, 16, 0], [-54, 16, 0], [-70, 16, 0]
    ];
    for (const [ox, oz, rStep] of stalls) addMarketStall(batch, cx + ox, cz + oz, rStep, pal);

    addOpenRamenShop(batch, cx + 34, cz + 46, pal);
    addOpenDojoHall(batch, cx - 54, cz + 56, pal);

    addToriiGate(batch, cx, H_PLAZA, cz + 38, 0, 0.92, pal.gate);
    addToriiGate(batch, cx, H_PLAZA, cz - 38, 0, 0.92, pal.gate);
    addToriiGate(batch, cx + 38, H_PLAZA, cz, Math.PI / 2, 0.92, pal.gate);
    addToriiGate(batch, cx - 38, H_PLAZA, cz, Math.PI / 2, 0.92, pal.gate);

    addVillageGarden(batch, cx + 72, cz - 72, pal, rng, land);
    addFullTrainingPolygon(batch, cx - 68, cz - 68, 0, pal, false);

    const featuredOpenHouses = [
      [cx + 34, cz + 68, 3],
      [cx - 34, cz + 46, 1],
      [cx + 66, cz + 34, 2],
      [cx + 34, cz - 46, 0]
    ];
    for (const [hx, hz, rot] of featuredOpenHouses) addOpenJapaneseHouse(batch, hx, hz, rot, pal);

    const gateR = R - 3;
    addFortressGatehouse(batch, cx, cz - gateR, 0, pal);
    addFortressGatehouse(batch, cx, cz + gateR, 0, pal);
    addFortressGatehouse(batch, cx - gateR, cz, 1, pal);
    addFortressGatehouse(batch, cx + gateR, cz, 1, pal);

    const houses = featuredOpenHouses.map(h => ({ x: h[0], z: h[1] }));
    for (let attempt = 0; attempt < 440 && houses.length < 56; attempt++) {
      const r = 54 + rng() * (R - 86);
      const a = rng() * Math.PI * 2;
      const hx = cx + Math.cos(a) * r;
      const hz = cz + Math.sin(a) * r;

      if (Math.abs(hx - cx) < 25 || Math.abs(hz - cz) < 25) continue;
      if (Math.abs(r - 104) < 19 || Math.abs(r - 210) < 19) continue;
      if (Math.hypot(hx - (cx + 72), hz - (cz - 72)) < 36) continue;
      if (Math.hypot(hx - (cx - 68), hz - (cz - 68)) < 36) continue;
      if (Math.hypot(hx - (cx - 54), hz - (cz + 56)) < 28) continue;
      if (Math.hypot(hx - (cx + 34), hz - (cz + 46)) < 22) continue;

      let clash = false;
      for (const h of houses) {
        if (Math.hypot(hx - h.x, hz - h.z) < 24.5) { clash = true; break; }
      }
      if (clash) continue;
      houses.push({ x: hx, z: hz });

      if (houses.length % 4 === 0) addOpenJapaneseHouse(batch, hx, hz, Math.floor(rng() * 4), pal);
      else addJapaneseHouse(batch, hx, hz, Math.floor(rng() * 4), pal, rng);
    }

    // Большие парковые деревья с раскидистыми ветвями для паркура по деревне
    for (let t = 0; t < 74; t++) {
      const r = 46 + rng() * (R - 72);
      const a = rng() * Math.PI * 2;
      const tx = cx + Math.cos(a) * r;
      const tz = cz + Math.sin(a) * r;
      if (Math.abs(tx - cx) < 18 || Math.abs(tz - cz) < 18) continue;
      if (Math.abs(r - 104) < 14 || Math.abs(r - 210) < 14) continue;
      if (Math.hypot(tx - (cx + 72), tz - (cz - 72)) < 30) continue;
      if (Math.hypot(tx - (cx - 68), tz - (cz - 68)) < 32) continue;
      if (Math.hypot(tx - (cx - 54), tz - (cz + 56)) < 22) continue;
      let near = false;
      for (const h of houses) {
        if (Math.hypot(tx - h.x, tz - h.z) < 17) { near = true; break; }
      }
      if (near) continue;
      const sakura = rng() > 0.45;
      addLargeClimbableTree(batch, tx, 0, tz, sakura ? pal.sakura : pal.leaf, sakura, rng, pal, land, 1.0);
    }

    const built = batch.build();
    built.group.add(buildRingRoadsMesh(cx, cz, pal));

    const pondGeo = new THREE.PlaneGeometry(24.3, 18.3);
    pondGeo.rotateX(-Math.PI / 2);
    const pondWater = new THREE.Mesh(
      pondGeo,
      new THREE.MeshLambertMaterial({ map: tex.water, transparent: true, opacity: 0.85 })
    );
    pondWater.position.set(cx + 72, 0.46, cz - 72);
    built.group.add(pondWater);

    built.group.add(buildAncientStoneDome(cx, cz, pal));
    return built;
  }

  // ==================== УСКОРЕННЫЙ ЧАНК РЕЛЬЕФА 240x240 ====================
  function generateTerrainChunk(cxIdx, czIdx, land = activeLand) {
    const tex = getTextures();
    const pal = land.palette;
    const size = TERRAIN_CHUNK_SIZE;
    const segs = size / TERRAIN_GRID_STEP;
    const x0 = cxIdx * size;
    const z0 = czIdx * size;

    const stride = segs + 2;
    const hGrid = new Float32Array(stride * stride);
    for (let iz = 0; iz < stride; iz++) {
      const wz = z0 + iz * TERRAIN_GRID_STEP;
      for (let ix = 0; ix < stride; ix++) {
        const wx = x0 + ix * TERRAIN_GRID_STEP;
        hGrid[iz * stride + ix] = getAnalyticalHeight(wx, wz, land);
      }
    }

    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cLow   = new THREE.Color(pal.grassLow);
    const cHigh  = new THREE.Color(pal.grassHigh);
    const cCliff = new THREE.Color(pal.cliff);
    const cRoad  = new THREE.Color(pal.road);
    const cBank  = new THREE.Color(pal.bank);
    const cBed   = new THREE.Color(0x5b513f);
    const cOut   = new THREE.Color();
    let hasRiver = false;

    const vertsPerRow = segs + 1;
    const invStep = 1 / TERRAIN_GRID_STEP;

    for (let iz = 0; iz < vertsPerRow; iz++) {
      const wz = z0 + iz * TERRAIN_GRID_STEP;
      for (let ix = 0; ix < vertsPerRow; ix++) {
        const i = iz * vertsPerRow + ix;
        const wx = x0 + ix * TERRAIN_GRID_STEP;
        const h = hGrid[iz * stride + ix];
        pos.setY(i, h);
        if (h < WATER_LEVEL + 0.1) hasRiver = true;

        const hx = hGrid[iz * stride + (ix + 1)];
        const hz = hGrid[(iz + 1) * stride + ix];
        const slope = Math.hypot(hx - h, hz - h) * invStep;

        const rd = getRoadDist(wx, wz);
        const wild = getWildMask(wx, wz);

        const highK = smoothstep(3.2, 11.0, h);
        cOut.copy(cLow).lerp(cHigh, highK);

        const rockK = Math.max(smoothstep(0.32, 0.72, slope), smoothstep(10.5, 16.5, h));
        if (rockK > 0.001) cOut.lerp(cCliff, rockK * 0.92);

        if (wild > 0.05 && rd < 14.5) {
          const roadK = (1 - smoothstep(5.5, 14.5, rd)) * smoothstep(0.05, 0.35, wild);
          cOut.lerp(cRoad, roadK);
        }

        if (wild > 0.10 && h < 1.1) {
          const bankK = (1 - smoothstep(-0.2, 1.1, h)) * smoothstep(0.10, 0.30, wild);
          cOut.lerp(cBank, bankK * 0.90);
          if (h < WATER_LEVEL + 0.15) {
            const bedK = 1 - smoothstep(WATER_LEVEL - 0.95, WATER_LEVEL + 0.15, h);
            cOut.lerp(cBed, bedK);
          }
        }

        colors[i * 3] = cOut.r;
        colors[i * 3 + 1] = cOut.g;
        colors[i * 3 + 2] = cOut.b;
      }
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrain = new THREE.Mesh(
      geo,
      new THREE.MeshLambertMaterial({
        map: tex.ground,
        vertexColors: true,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2
      })
    );
    terrain.position.set(x0 + size * 0.5, 0, z0 + size * 0.5);
    terrain.receiveShadow = true;

    const group = new THREE.Group();
    group.add(terrain);

    if (hasRiver) {
      const wGeo = new THREE.PlaneGeometry(size, size);
      wGeo.rotateX(-Math.PI / 2);
      const water = new THREE.Mesh(
        wGeo,
        new THREE.MeshLambertMaterial({ map: tex.water, transparent: true, opacity: 0.85 })
      );
      water.position.set(x0 + size * 0.5, WATER_LEVEL, z0 + size * 0.5);
      group.add(water);
    }

    return {
      group,
      boundSphere: new THREE.Sphere(new THREE.Vector3(x0 + size * 0.5, 10, z0 + size * 0.5), size * 0.78)
    };
  }

  // ==================== ЧАНК ДИКОЙ ПРИРОДЫ (ВЕЛИКАНСКИЕ ДЕРЕВЬЯ ШИНОБИ + ЛЕСНЫЕ ПОЛИГОНЫ) ====================
  function generateWildChunk(cxIdx, czIdx, land = activeLand) {
    const batch = new TexturedVoxelBatcher();
    const size = TERRAIN_CHUNK_SIZE;
    const rng = mulberry32((cxIdx * 73856093 ^ czIdx * 19349663 ^ land.seed * 83492791) >>> 0);
    const pal = land.palette;
    const x0 = cxIdx * size;
    const z0 = czIdx * size;

    for (const poly of OUTDOOR_POLYGONS) {
      if (poly.x >= x0 && poly.x < x0 + size && poly.z >= z0 && poly.z < z0 + size) {
        addFullTrainingPolygon(batch, poly.x, poly.z, 0, pal, true);
      }
    }

    // В лесах деревья ещё крупнее и с длинными ветвями для прыжков по кронам!
    const treeCount = land.biome === 'desert' ? 6 : (land.biome === 'canyon' ? 11 : 17);
    for (let i = 0; i < treeCount; i++) {
      const x = x0 + rng() * size;
      const z = z0 + rng() * size;
      if (getWildMask(x, z) < 0.36) continue;
      if (getRoadDist(x, z) < 15) continue;
      const y = getTerrainHeight(x, z, land);
      if (y < 0.35) continue;
      const sakura = rng() > 0.78;
      addLargeClimbableTree(batch, x, y, z, sakura ? pal.sakura : pal.leaf, sakura, rng, pal, land, 1.15);
    }

    const rockCount = (land.biome === 'canyon' || land.biome === 'highlands') ? 18 : 13;
    for (let i = 0; i < rockCount; i++) {
      const x = x0 + rng() * size;
      const z = z0 + rng() * size;
      if (getWildMask(x, z) < 0.32) continue;
      if (getRoadDist(x, z) < 13) continue;
      const y = getTerrainHeight(x, z, land);
      if (y < -0.2) continue;
      const isCliff = rng() > 0.62 && y > 4.2;
      const scale = isCliff ? (2.3 + rng() * 2.1) : (0.95 + rng() * 1.25);
      addVoxelSolidRock(batch, x, y, z, scale, pal, rng, isCliff, land);
    }

    for (let p = 0; p < size; p += 80) {
      if (VILLAGE_CENTER >= x0 && VILLAGE_CENTER < x0 + size) {
        const rz = z0 + p + 40;
        if (getWildMask(VILLAGE_CENTER, rz) > 0.45) {
          const ly = getTerrainHeight(VILLAGE_CENTER + 8, rz, land);
          if (ly > 0.3) addStoneLantern(batch, VILLAGE_CENTER + 8, ly, rz, pal.lantern);
        }
      }
      if (VILLAGE_CENTER >= z0 && VILLAGE_CENTER < z0 + size) {
        const rx = x0 + p + 40;
        if (getWildMask(rx, VILLAGE_CENTER) > 0.45) {
          const ly = getTerrainHeight(rx, VILLAGE_CENTER + 8, land);
          if (ly > 0.3) addStoneLantern(batch, rx, ly, VILLAGE_CENTER + 8, pal.lantern);
        }
      }
    }

    const built = batch.build();
    built.boundSphere = new THREE.Sphere(new THREE.Vector3(x0 + size * 0.5, 18, z0 + size * 0.5), size * 0.82);
    return built;
  }

  // ==================== АРОЧНЫЕ ДЕРЕВЯННЫЕ МОСТЫ ====================
  function buildBridgesGroup(land = activeLand) {
    const batch = new TexturedVoxelBatcher();
    const pal = land.palette;
    for (const b of activeBridges) {
      const steps = b.isGarden ? 14 : 22;
      const stepL = b.len / steps;
      const cos = Math.cos(b.rotY), sin = Math.sin(b.rotY);

      for (let i = 0; i < steps; i++) {
        const u = -1 + ((i + 0.5) / steps) * 2;
        const lz = u * (b.len * 0.5);
        const y = b.baseY + Math.cos(u * Math.PI * 0.5) * b.archH;
        const slope = Math.atan((Math.sin(u * Math.PI * 0.5) * b.archH * Math.PI * 0.5) / (b.len * 0.5));
        const wx = b.x - lz * sin;
        const wz = b.z + lz * cos;

        batch.add('wood', wx, y - 0.16, wz, b.width, 0.32, Math.max(0.4, stepL - 0.08), 0x8f623c, b.rotY, slope);
        for (const side of [-1, 1]) {
          const lx = side * (b.width * 0.38);
          batch.add('trim', b.x + lx * cos - lz * sin, y - 0.52, b.z + lx * sin + lz * cos, 0.44, 0.40, stepL + 0.02, pal.trim, b.rotY, slope);
        }

        if (i % 2 === 0) {
          for (const side of [-1, 1]) {
            const lx = side * (b.width * 0.46);
            const px = b.x + lx * cos - lz * sin;
            const pz = b.z + lx * sin + lz * cos;
            batch.add('trim', px, y + 0.64, pz, 0.35, 1.28, 0.35, pal.gate, b.rotY);
            batch.add('glow', px, y + 1.38, pz, 0.40, 0.24, 0.40, pal.lantern, b.rotY);
            batch.addCollider(px, pz, 0.26, 0.26, y + 1.5, y - 2, false);
          }
        }
        if (!b.isGarden && (i === 5 || i === 10 || i === 16)) {
          for (const side of [-1, 1]) {
            const lx = side * (b.width * 0.40);
            const px = b.x + lx * cos - lz * sin;
            const pz = b.z + lx * sin + lz * cos;
            batch.add('trim', px, y - 3.1, pz, 0.74, 5.4, 0.74, 0x4d321f, b.rotY);
          }
        }
      }
    }
    return batch.build();
  }

  // ==================== ПОИСК ВЕРТИКАЛЬНОЙ СТЕНЫ И КУПОЛА ====================
  const _queryBuf = [];

  function findClimbableWall(px, py, pz, dirX, dirZ, colliderGrid, reach = 1.05) {
    let best = null;
    let bestDist = reach;

    const list = colliderGrid.query(px - reach, px + reach, pz - reach, pz + reach, _queryBuf);
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (!b.climbable) continue;
      if (b.maxY - b.minY < 1.5) continue;
      if (py + 1.5 < b.minY || py > b.maxY - 0.15) continue;

      const clX = Math.max(b.minX, Math.min(b.maxX, px));
      const clZ = Math.max(b.minZ, Math.min(b.maxZ, pz));
      const dx = px - clX, dz = pz - clZ;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.001 && dist < bestDist) {
        const nx = dx / dist, nz = dz / dist;
        if (dirX * nx + dirZ * nz <= 0.40) {
          bestDist = dist;
          best = { nx, ny: 0, nz, contactX: clX, contactZ: clZ, minY: b.minY, maxY: b.maxY, box: b, isDome: false };
        }
      }
    }

    const dxC = px - VILLAGE_CENTER, dzC = pz - VILLAGE_CENTER;
    const distC = Math.hypot(dxC, dzC);
    if (distC > 288 && distC < 322 && !isInGatehouseZone(dxC, dzC) && py >= -1 && py < DOME_HEIGHT - 0.25) {
      const theta = Math.atan2(dzC, dxC);
      const pr = getDomeProfileAtT(Math.max(0, Math.min(1, py / DOME_HEIGHT)));

      const dInner = Math.abs(pr.rInner - distC);
      if (distC <= pr.rInner + 0.65 && dInner < bestDist) {
        const surf = getDomeSurfaceAt(theta, py, -1);
        if (dirX * surf.nx + dirZ * surf.nz <= 0.55) {
          bestDist = dInner;
          best = {
            nx: surf.nx, ny: surf.ny, nz: surf.nz,
            contactX: surf.x, contactZ: surf.z,
            minY: 0, maxY: DOME_HEIGHT, isDome: true, domeSide: -1, theta
          };
        }
      }
      const dOuter = Math.abs(distC - pr.rOuter);
      if (distC >= pr.rOuter - 0.65 && dOuter < bestDist) {
        const surf = getDomeSurfaceAt(theta, py, 1);
        if (dirX * surf.nx + dirZ * surf.nz <= 0.55) {
          bestDist = dOuter;
          best = {
            nx: surf.nx, ny: surf.ny, nz: surf.nz,
            contactX: surf.x, contactZ: surf.z,
            minY: 0, maxY: DOME_HEIGHT, isDome: true, domeSide: 1, theta
          };
        }
      }
    }

    return best;
  }

  // ==================== БЫСТРАЯ КОЛЛИЗИЯ КАМЕРЫ ====================
  const _camBuf = [];

  function clipCameraRay(tx, ty, tz, cx, cy, cz, colliderGrid) {
    const dx = cx - tx, dy = cy - ty, dz = cz - tz;
    let bestT = 1.0;
    const pad = 0.24;

    const minRayX = (tx < cx ? tx : cx) - pad, maxRayX = (tx > cx ? tx : cx) + pad;
    const minRayZ = (tz < cz ? tz : cz) - pad, maxRayZ = (tz > cz ? tz : cz) + pad;

    const list = colliderGrid.query(minRayX, maxRayX, minRayZ, maxRayZ, _camBuf);
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.maxX + pad < minRayX || b.minX - pad > maxRayX) continue;
      if (b.maxZ + pad < minRayZ || b.minZ - pad > maxRayZ) continue;

      let tMin = 0.0, tMax = bestT;

      if (Math.abs(dx) < 1e-6) {
        if (tx < b.minX - pad || tx > b.maxX + pad) continue;
      } else {
        let t1 = (b.minX - pad - tx) / dx, t2 = (b.maxX + pad - tx) / dx;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      if (Math.abs(dy) < 1e-6) {
        if (ty < b.minY - pad || ty > b.maxY + pad) continue;
      } else {
        let t1 = (b.minY - pad - ty) / dy, t2 = (b.maxY + pad - ty) / dy;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      if (Math.abs(dz) < 1e-6) {
        if (tz < b.minZ - pad || tz > b.maxZ + pad) continue;
      } else {
        let t1 = (b.minZ - pad - tz) / dz, t2 = (b.maxZ + pad - tz) / dz;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tMin = Math.max(tMin, t1); tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      if (tMin > 0.05 && tMin < bestT) bestT = tMin;
    }

    const rT = Math.hypot(tx - VILLAGE_CENTER, tz - VILLAGE_CENTER);
    const checkDome = rT > 265 && rT < 345;
    const steps = checkDome ? 8 : 4;

    for (let s = 1; s <= steps; s++) {
      const f = (s / steps) * bestT;
      const px = tx + dx * f, py = ty + dy * f, pz = tz + dz * f;
      if (py < getSurfaceHeight(px, pz) + 0.28) {
        bestT = Math.min(bestT, Math.max(0.18, f - 0.06));
        break;
      }
      if (checkDome && py >= 0 && py <= DOME_HEIGHT + 0.3) {
        const ddx = px - VILLAGE_CENTER, ddz = pz - VILLAGE_CENTER;
        if (!isInGatehouseZone(ddx, ddz)) {
          const dd = Math.hypot(ddx, ddz);
          const pr = getDomeProfileAtT(Math.min(1, py / DOME_HEIGHT));
          if (dd >= pr.rInner - 0.3 && dd <= pr.rOuter + 0.3) {
            bestT = Math.min(bestT, Math.max(0.18, f - 0.08));
            break;
          }
        }
      }
    }

    const finalT = Math.max(0.18, bestT - 0.02);
    const fx = tx + dx * finalT;
    const fz = tz + dz * finalT;
    const fy = Math.max(getSurfaceHeight(fx, fz) + 0.28, ty + dy * finalT);
    return { x: fx, y: fy, z: fz };
  }

  window.WORLD = {
    WORLD_SIZE,
    VILLAGE_CENTER,
    VILLAGE_RADIUS,
    DOME_HEIGHT,
    TERRAIN_CHUNK_SIZE,
    WATER_LEVEL,
    OUTDOOR_POLYGONS,
    LOCATIONS,
    WORLD_MAP_GEO,
    SpatialColliderGrid,
    resolveDomeCollision,
    getDomeSurfaceAt,
    isInGatehouseZone,
    applyTextureFiltering,
    setActiveLand,
    getActiveLand,
    getNorthRiverZ,
    getSouthRiverZ,
    drawEmblem,
    getAnalyticalHeight,
    getTerrainHeight,
    getWaterHeight,
    getSurfaceHeight,
    getSurfaceType,
    generateTerrainChunk,
    generateWildChunk,
    generateVillageZone,
    buildBridgesGroup,
    buildSkyAndClouds,
    animateEnvironment,
    animateDummies,
    findClimbableWall,
    clipCameraRay
  };
})();

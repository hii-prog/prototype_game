import * as T from '../assets/three.module.min.js';
import { halo } from './jelly.js';
import { cloneCC0Model, getMatcapTexture } from './visuals.js';

const cream = 0xfff5de, berry = 0xff5083, mint = 0x39dbbc, candy = [berry, 0xffab2e, 0x7f61e9, mint];
const shared = new Map();

function paint(color, lit = false, finish = 'std') {
  const key = color + ':' + lit + ':' + finish;
  if (!shared.has(key)) {
    let mat;
    if (lit) {
      mat = new T.MeshBasicMaterial({ color });
    } else if (finish === 'gold') {
      mat = new T.MeshMatcapMaterial({ color, matcap: getMatcapTexture('gold') });
    } else if (finish === 'candy') {
      mat = new T.MeshMatcapMaterial({ color, matcap: getMatcapTexture('candy') });
    } else if (finish === 'ceramic') {
      mat = new T.MeshMatcapMaterial({ color, matcap: getMatcapTexture('ceramic') });
    } else if (finish === 'neon') {
      mat = new T.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        roughness: 0.24,
        metalness: 0.28,
        envMapIntensity: 1.15
      });
    } else {
      mat = new T.MeshStandardMaterial({
        color,
        roughness: finish === 'matte' ? 0.72 : 0.42,
        metalness: finish === 'metal' ? 0.32 : 0.06,
        envMapIntensity: 0.95
      });
    }
    shared.set(key, mat);
  }
  return shared.get(key);
}

const stripe = new T.CylinderGeometry(.232, .336, .245, 16);
const ball = new T.SphereGeometry(.5, 18, 12);
const doughnut = new T.TorusGeometry(.37, .19, 10, 24);
const wafer = new T.CylinderGeometry(.5, .5, 1, 24);
const flag = new T.ConeGeometry(.73, .65, 4);
const wheelRim = new T.TorusGeometry(1.0, 0.065, 10, 28);
const pool = halo(0xff8731, 4, .78);
const glow = new T.Sprite(new T.SpriteMaterial({
  map: pool.material.map, color: 0xff952a, transparent: true, opacity: .65, blending: T.AdditiveBlending, depthWrite: false
}));
const spiralMat = new Map();

function lollipop(color) {
  if (spiralMat.has(color)) return spiralMat.get(color);
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#fff5ea'; g.fillRect(0, 0, 128, 128);
  g.lineWidth = 12; g.strokeStyle = '#' + color.toString(16).padStart(6, '0'); g.beginPath();
  for (let i = 0; i < 200; i++) {
    const a = i * .09; g.lineTo(64 + Math.cos(a) * a * 4, 64 + Math.sin(a) * a * 4);
  }
  g.stroke();
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.25, metalness: 0.05, envMapIntensity: 1.0 });
  spiralMat.set(color, mat);
  return mat;
}

export function decorate(group, parts, kind, s, stage, geo, idx) {
  const night = stage === 'ring', sweet = stage === 'plaza', hill = stage === 'hill', pinball = stage === 'pinball', canal = stage === 'canal', maze = stage === 'maze';
  const parfaitPalette = [0xff5a7e, 0x3ec4d6, 0xffba38, 0x49dfc8];
  const arcadePalette = [0xff4b6e, 0xffd23a, 0x2de6c5, 0x4f8bff];
  const royalPalette = [0xff5c8a, 0x3dd9be, 0xffc845, 0x9c72f0];
  const tone = hill ? parfaitPalette[idx % 4] : pinball ? arcadePalette[idx % 4] : maze ? royalPalette[idx % 4] : candy[idx % 4];
  const dark = night ? 0x191633 : pinball ? 0x152c48 : maze ? 0x3d3352 : 0x52414e;

  function add(shape, color, x, y, z, w, h, d, lit = false, finish = 'std') {
    const obj = new T.Mesh(shape, typeof color === 'number' ? paint(color, lit, finish) : color);
    obj.position.set(x * s, y * s, z * s); obj.scale.set(w * s, h * s, d * s);
    obj.castShadow = !lit;
    obj.receiveShadow = !lit;
    group.add(obj); return obj;
  }
  const box = (...p) => add(geo.box, ...p);
  const orb = (x, y, z, d, c, lit = false, finish = 'candy') => add(ball, c, x, y, z, d, d, d, lit, finish);
  function shine(size) {
    const spot = pool.clone();
    spot.position.y = .02; spot.scale.setScalar(s * size); group.add(spot);
  }

  // =========================================================================
  // NEW MEGA-LANDMARKS & CLIMAX FINISH HERO STRUCTURES (All 5 Expanded Arenas!)
  // =========================================================================
  if (kind === 'ferris') {
    group.clear();
    // Twin A-frame support legs + plush base plinth
    add(wafer, 0xfff8eb, 0, .2, 0, 2.3, .4, 2.3, false, 'ceramic');
    for (const side of [-1, 1]) {
      const leg1 = box(0xfffdf8, side * .62, 1.3, .38, .16, 2.5, .16, false, 'metal');
      leg1.rotation.x = -.22;
      const leg2 = box(0xfffdf8, side * .62, 1.3, -.38, .16, 2.5, .16, false, 'metal');
      leg2.rotation.x = .22;
    }
    const wheelGroup = new T.Group();
    wheelGroup.position.set(0, 2.4 * s, 0);
    const rimMesh = new T.Mesh(wheelRim, paint(0xff5a8a, false, 'candy'));
    rimMesh.scale.setScalar(1.38 * s);
    rimMesh.castShadow = true;
    wheelGroup.add(rimMesh);
    const innerRim = new T.Mesh(wheelRim, paint(0xffd242, false, 'gold'));
    innerRim.scale.setScalar(0.82 * s);
    wheelGroup.add(innerRim);
    const hub = new T.Mesh(wafer, paint(0x39dbbc, false, 'candy'));
    hub.rotation.x = Math.PI / 2;
    hub.scale.set(0.45 * s, 1.35 * s, 0.45 * s);
    wheelGroup.add(hub);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new T.Mesh(geo.box, paint(0xfffdf5, false, 'metal'));
      spoke.scale.set(0.06 * s, 2.75 * s, 0.06 * s);
      spoke.rotation.z = a;
      wheelGroup.add(spoke);
      const pod = new T.Mesh(ball, paint(candy[i % 4], false, 'candy'));
      pod.scale.set(0.44 * s, 0.48 * s, 0.56 * s);
      pod.position.set(Math.cos(a) * 1.38 * s, Math.sin(a) * 1.38 * s, 0);
      pod.castShadow = true;
      wheelGroup.add(pod);
    }
    group.add(wheelGroup);
    group.userData.spinWheel = wheelGroup;
    return;
  }

  if (kind === 'lighthouse') {
    group.clear();
    // Striped coastal tower + observation gallery + rotating beacon
    add(wafer, 0xd8d3ca, 0, .25, 0, 1.85, .5, 1.85, false, 'matte');
    for (let k = 0; k < 5; k++) {
      const w = 1.48 - k * 0.14;
      add(wafer, k % 2 === 0 ? 0xfffcf5 : 0xe84855, 0, .75 + k * .62, 0, w, .64, w, false, 'ceramic');
    }
    add(wafer, 0x26466d, 0, 3.65, 0, 1.24, .18, 1.24, false, 'metal');
    add(wafer, 0xfff6c2, 0, 4.05, 0, .82, .68, .82, true);
    add(flag, 0xe84855, 0, 4.65, 0, .98, .75, .98, false, 'ceramic');
    const beamGroup = new T.Group();
    beamGroup.position.set(0, 4.05 * s, 0);
    const beamGeo = new T.ConeGeometry(0.95 * s, 5.2 * s, 12, 1, true);
    beamGeo.rotateZ(-Math.PI / 2);
    const beamMat = new T.MeshBasicMaterial({ color: 0xfff4a3, transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false });
    const b1 = new T.Mesh(beamGeo, beamMat); b1.position.x = 2.6 * s;
    const b2 = new T.Mesh(beamGeo, beamMat); b2.rotation.y = Math.PI; b2.position.x = -2.6 * s;
    beamGroup.add(b1, b2);
    group.add(beamGroup);
    group.userData.spinBeacon = beamGroup;
    return;
  }

  if (kind === 'torii') {
    group.clear();
    const verm = 0xe83b2e;
    for (const side of [-1, 1]) {
      add(wafer, 0x241d2e, side * .95, .24, 0, .44, .48, .44, false, 'matte');
      add(wafer, verm, side * .95, 1.65, 0, .32, 2.75, .32, false, 'ceramic');
    }
    box(verm, 0, 2.38, 0, 2.55, .22, .26, false, 'ceramic');
    box(verm, 0, 2.95, 0, 3.15, .30, .42, false, 'ceramic');
    box(0x1f1933, 0, 3.18, 0, 3.32, .16, .48, false, 'matte');
    box(0xffd24c, 0, 2.66, 0, .36, .44, .18, true);
    // Hanging festival lanterns
    for (const lx of [-.55, 0, .55]) {
      orb(lx, 2.04, 0, .34, lx === 0 ? 0xffdf5c : 0xff5a36, true);
    }
    if (night) shine(5.2);
    return;
  }

  if (kind === 'pagoda') {
    group.clear();
    add(geo.box, 0x383254, 0, .24, 0, 1.9, .48, 1.9, false, 'matte');
    for (let t = 0; t < 4; t++) {
      const sc = 1.48 - t * 0.22;
      const y = .52 + t * .88;
      box(0xfff1d6, 0, y + .34, 0, sc * .86, .66, sc * .86, false, 'ceramic');
      // Warm glowing windows
      box(0xffdb66, 0, y + .34, sc * .45, sc * .46, .34, .05, true);
      box(0xffdb66, 0, y + .34, -sc * .45, sc * .46, .34, .05, true);
      add(flag, 0x2a2d62, 0, y + .78, 0, sc * 1.46, .34, sc * 1.46, false, 'ceramic').rotation.y = Math.PI / 4;
    }
    add(wafer, 0xffd24c, 0, 4.35, 0, .14, 1.05, .14, false, 'gold');
    orb(0, 4.85, 0, .34, 0xffe46b, true);
    if (night) shine(5.6);
    return;
  }

  if (kind === 'climax') {
    // Super-Giant Climax Finish Structure (Stage-themed Golden Mega-Monument!)
    group.clear();
    add(wafer, 0xfff8e2, 0, .32, 0, 2.25, .64, 2.25, false, 'ceramic');
    add(wafer, 0xffc838, 0, .92, 0, 1.85, .65, 1.85, false, 'gold');
    if (pinball) {
      // Neon Jackpot Crystal Tower
      box(0x164c6b, 0, 2.05, 0, 1.35, 1.75, 1.35, false, 'metal');
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        orb(Math.cos(a) * .82, 2.15, Math.sin(a) * .82, .38, arcadePalette[i], true);
      }
      add(geo.octa, 0xffe252, 0, 3.65, 0, 1.35, 1.85, 1.35, false, 'gold');
    } else if (hill || sweet) {
      // Mega Golden Parfait / Cake Crown Tower
      add(wafer, 0xfffaf0, 0, 1.72, 0, 1.46, .95, 1.46, false, 'candy');
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        orb(Math.cos(a) * .68, 2.28, Math.sin(a) * .68, .38, 0xfffdf8, false, 'candy');
      }
      add(wafer, 0xffd245, 0, 2.68, 0, 1.05, .82, 1.05, false, 'gold');
      orb(0, 3.42, 0, .78, 0xff4578, false, 'candy');
      add(geo.octa, 0xfff288, 0, 4.15, 0, .65, .75, .65, true);
    } else if (maze) {
      // Wonder Maze Royal Golden Crown Pavilion / Gazebo
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        add(wafer, 0xfff8eb, Math.cos(a) * .78, 1.85, Math.sin(a) * .78, .22, 1.75, .22, false, 'ceramic');
        orb(Math.cos(a) * .78, 2.75, Math.sin(a) * .78, .32, 0xffd24c, false, 'gold');
      }
      // Crimson velvet cushion + royal golden crown dome
      add(wafer, 0xe83b68, 0, 1.56, 0, 1.18, .44, 1.18, false, 'candy');
      add(wafer, 0xffd245, 0, 2.86, 0, 1.64, .32, 1.64, false, 'gold');
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2;
        add(flag, 0xffd952, Math.cos(a) * .62, 3.35, Math.sin(a) * .62, .42, .65, .42, false, 'gold');
        orb(Math.cos(a) * .62, 3.74, Math.sin(a) * .62, .24, j % 2 ? 0xff4f87 : 0x45e8d4, true);
      }
      add(geo.octa, 0xfff288, 0, 4.18, 0, .82, 1.15, .82, false, 'gold');
    } else {
      // Grand Golden Crown Spire (Canal / Ring)
      add(wafer, 0xffd95a, 0, 2.0, 0, 1.24, 1.85, 1.24, false, 'gold');
      add(geo.octa, 0xfff08a, 0, 3.55, 0, 1.28, 1.72, 1.28, false, 'gold');
    }
    const crownSpin = new T.Mesh(wheelRim, paint(0xffe966, true));
    crownSpin.rotation.x = Math.PI / 2;
    crownSpin.scale.setScalar(1.32 * s);
    crownSpin.position.y = 2.6 * s;
    group.add(crownSpin);
    group.userData.climaxRing = crownSpin;
    shine(5.2);
    return;
  }

  // =========================================================================
  // CC0 KENNEY GLB HERO MODEL INTEGRATION (With seamless procedural fallback!)
  // =========================================================================
  if (hill && kind === 'house') {
    const glb = cloneCC0Model(idx % 2 === 0 ? 'houseA' : 'houseB', s * 2.2, idx % 3 === 0 ? 0xffdfc4 : 0xfffdf5);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if (hill && kind === 'kiosk') {
    const glb = cloneCC0Model('garage', s * 1.55, 0xffe6cc);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if ((hill || canal || maze) && kind === 'fountain') {
    const glb = cloneCC0Model('fountain', s * 1.32);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if ((hill || canal || maze) && kind === 'tree' && idx % 2 === 0) {
    const glb = cloneCC0Model('trees', s * 2.35);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if (pinball && kind === 'kiosk') {
    const glb = cloneCC0Model('blockCoin', s * 1.55);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if (pinball && kind === 'arch') {
    const glb = cloneCC0Model('gantry', s * 2.05);
    if (glb) { group.clear(); group.add(glb); return; }
  }
  if (pinball && kind === 'planter' && idx % 2 === 0) {
    const glb = cloneCC0Model('coin', s * 1.45);
    if (glb) { group.clear(); group.add(glb); return; }
  }

  // =========================================================================
  // STAGE-THEMED HIGH-CRAFT PROCEDURAL PROPS (MatCap & PBR Standard)
  // =========================================================================
  if (maze && ['cone', 'bollard', 'person', 'bush', 'tree', 'planter', 'bench', 'umbrella'].includes(kind)) {
    group.clear();
    if (kind === 'cone' || kind === 'bollard' || kind === 'person') {
      // Wonderland Royal Teacup & Chess Pawn Finial!
      if (idx % 2 === 0) {
        add(wafer, 0xfffaf0, 0, .14, 0, 1.15, .14, 1.15, false, 'ceramic'); // saucer
        add(wafer, tone, 0, .52, 0, .78, .68, .78, false, 'candy'); // teacup body
        add(wafer, 0xffd559, 0, .86, 0, .84, .10, .84, false, 'gold'); // gold rim
        add(doughnut, 0xffd559, .45, .52, 0, .44, .44, .44, false, 'gold'); // handle
      } else {
        // Ivory & Gold Royal Chess Pawn
        add(wafer, 0xfff8eb, 0, .18, 0, .88, .28, .88, false, 'ceramic');
        add(stripe, idx % 4 === 1 ? 0xff5c8a : 0x3b3252, 0, .64, 0, .64, .76, .64, false, 'ceramic');
        add(wafer, 0xffd559, 0, 1.02, 0, .56, .12, .56, false, 'gold');
        orb(0, 1.28, 0, .56, 0xfffaf0, false, 'ceramic');
      }
    } else if (kind === 'bush' || kind === 'planter') {
      // Sculpted Royal Marble Urn + Boxwood Rose Topiary
      add(wafer, 0xfff8eb, 0, .28, 0, .82, .56, .82, false, 'ceramic');
      add(wafer, 0xffd559, 0, .56, 0, .92, .10, .92, false, 'gold');
      orb(0, .96, 0, .98, 0x38b365, false, 'ceramic');
      orb(.32, 1.14, .22, .30, 0xff5c8a, false, 'candy');
      orb(-.28, 1.06, -.18, .28, 0xffe066, false, 'candy');
      orb(0, 1.40, 0, .30, tone, false, 'candy');
    } else if (kind === 'tree') {
      // Double-Tiered Palace Topiary Tree with Golden Crown Tip
      add(wafer, 0xfff8eb, 0, .32, 0, .90, .64, .90, false, 'ceramic');
      add(wafer, 0x8a5a3c, 0, 1.05, 0, .22, 1.05, .22, false, 'matte');
      orb(0, 1.32, 0, 1.08, 0x3ec472, false, 'ceramic');
      orb(0, 2.02, 0, .74, 0x52d682, false, 'ceramic');
      orb(0, 2.48, 0, .32, 0xffd559, false, 'gold');
    } else if (kind === 'umbrella') {
      // Royal Tea-Party Rose Parasol
      add(wafer, 0xffd559, 0, .78, 0, .12, 1.56, .12, false, 'gold');
      add(flag, tone, 0, 1.54, 0, 1.82, .54, 1.82, false, 'candy');
      add(wafer, 0xfffaf0, 0, .50, 0, .86, .14, .86, false, 'ceramic');
    } else {
      // Carved Marble Garden Bench with Plush Royal Cushion
      box(0xfff8eb, 0, .22, 0, 1.54, .34, .68, false, 'ceramic');
      box(tone, 0, .48, 0, 1.38, .22, .56, false, 'candy');
      orb(-.56, .66, 0, .24, 0xffd559, false, 'gold');
      orb(.56, .66, 0, .24, 0xffd559, false, 'gold');
    }
    return;
  }

  if (sweet && ['cone', 'bollard', 'person', 'bush', 'tree', 'planter', 'bench', 'lamp'].includes(kind)) {
    group.clear();
    if (kind === 'tree' || kind === 'lamp') {
      box(cream, 0, .82, 0, .12, 1.64, .12, false, 'ceramic');
      add(wafer, lollipop(tone), 0, 1.8, 0, 1.28, .24, 1.28).rotation.x = 1.08;
      orb(-.21, 1.2, 0, .36, mint); orb(.21, 1.2, 0, .36, mint);
      group.rotation.y = 0;
    } else if (kind === 'bench' || kind === 'planter') {
      add(wafer, 0xc87842, 0, .24, 0, 1, .4, 1, false, 'matte');
      for (let i = 0; i < 3; i++) add(wafer, i === 1 ? cream : tone, 0, .43 + i * .18, 0, 1.12, .2, 1.12, false, 'candy');
      orb(0, .98, 0, .44, berry);
    } else if (kind === 'cone' || kind === 'person') {
      add(doughnut, tone, 0, .62, 0, 1.12, 1.12, 1.12, false, 'candy').rotation.x = -.55;
      for (let i = 0; i < 7; i++) {
        const a = i * .9;
        box(i % 2 ? cream : 0xffdb43, .41 * Math.cos(a), .71 + .35 * Math.sin(a), .15 - .21 * Math.sin(a), .08, .16, .06, false, 'candy').rotation.z = i;
      }
    } else {
      add(wafer, tone, 0, .32, 0, 1, .48, 1, false, 'candy');
      for (let j = 0; j < 3; j++) orb(0, .64 + .22 * j, 0, .94 - .22 * j, cream);
      orb(0, 1.38, 0, .35, 0xff2346);
    }
    return;
  }

  if (hill && ['cone', 'bollard', 'person', 'bush', 'tree', 'planter', 'bench', 'umbrella'].includes(kind)) {
    group.clear();
    if (kind === 'tree') {
      // Mediterranean Citrus & Cypress Parfait Tree
      add(wafer, 0xc97f45, 0, .65, 0, .30, 1.3, .30, false, 'matte');
      orb(0, 1.52, 0, 1.18, 0x52c778, false, 'ceramic');
      orb(.34, 1.92, .22, .48, tone, false, 'candy');
      orb(-.28, 1.78, -.18, .44, 0xfff5c9, false, 'candy');
    } else if (kind === 'umbrella') {
      // Sunlit Riviera Resort Parasol
      add(wafer, 0xfffaf0, 0, .72, 0, .12, 1.44, .12, false, 'metal');
      add(flag, idx % 2 === 0 ? 0x1ea8d6 : 0xff6b7a, 0, 1.46, 0, 1.75, .52, 1.75, false, 'ceramic');
      add(wafer, 0xfff6e2, 0, .52, 0, .78, .12, .78, false, 'ceramic');
    } else if (kind === 'bush' || kind === 'planter') {
      // Terracotta Citrus Planter / Mini Parfait Cup
      add(wafer, 0xd8784c, 0, .34, 0, .88, .68, .88, false, 'matte');
      orb(0, .80, 0, .94, 0x62cf79, false, 'ceramic');
      orb(.20, 1.08, .12, .38, tone, false, 'candy');
      orb(-.20, 1.02, -.10, .34, cream, false, 'candy');
    } else if (kind === 'bench') {
      // Sunlit Waffle / Ceramic Terrace Bench
      box(0xd9914b, 0, .22, 0, 1.48, .26, .66, false, 'ceramic');
      box(cream, 0, .44, 0, 1.40, .22, .60, false, 'candy');
      box(0x28a4cc, 0, .64, 0, 1.48, .20, .66, false, 'ceramic');
      orb(0, .88, 0, .36, tone);
    } else {
      // Gelato Cone / Terracotta Amphora
      add(stripe, 0xe2a05e, 0, .36, 0, .76, .72, .76, false, 'ceramic');
      orb(0, .84, 0, .78, tone, false, 'candy');
      orb(0, 1.24, 0, .32, cream, false, 'candy');
    }
    return;
  }

  if (pinball && ['cone', 'bollard', 'person', 'bush', 'tree', 'planter', 'bench'].includes(kind)) {
    group.clear();
    if (kind === 'cone' || kind === 'bollard' || kind === 'person') {
      // Chrome-rimmed Glowing Arcade Pinball Peg
      add(wafer, 0xfffbf0, 0, .42, 0, .58, .84, .58, false, 'metal');
      orb(0, .98, 0, .76, tone, false, 'neon');
      add(wafer, tone, 0, .1, 0, .96, .14, .96, true);
    } else if (kind === 'bench' || kind === 'planter') {
      // Glossy Toy Dice
      box(tone, 0, .48, 0, .96, .96, .96, false, 'candy');
      for (const [dx, dz] of [[-.22, -.22], [.22, .22], [-.22, .22], [.22, -.22]]) {
        orb(dx, .98, dz, .2, 0xfffbf0, true);
      }
    } else {
      // Stacked Neon Arcade Blocks + Glowing Star Finial
      box(tone, 0, .42, 0, .96, .84, .96, false, 'candy');
      box(arcadePalette[(idx + 2) % 4], 0, 1.12, 0, .72, .64, .72, false, 'neon');
      orb(0, 1.62, 0, .48, 0xffea61, true);
    }
    return;
  }

  // Default architectural props upgraded to PBR Standard / MatCap
  for (const [index, { mesh, role }] of parts.entries()) {
    let color = night ? 0x434077 : sweet ? 0xf5ab6c : (hill || maze) ? 0xfff6e8 : pinball ? 0xeaf8ff : 0xfff8e9;
    let finish = 'std';
    if (role === 'detail') { color = maze ? 0xffd559 : dark; finish = maze ? 'gold' : 'metal'; }
    if (role === 'roof') { color = night ? 0x29336a : hill ? (idx % 2 ? 0x1e8ec9 : 0xe8704a) : (sweet || pinball || maze) ? tone : 0xf0e3ce; finish = (hill || maze) ? 'ceramic' : 'std'; }
    if (role === 'facade') { color = night ? 0x453266 : sweet ? 0xffbc82 : (hill || maze) ? 0xfffaf2 : pinball ? 0x185d7c : 0xf9ead9; finish = 'ceramic'; }
    if (role === 'trunk') { color = 0x945536; finish = 'matte'; }
    if (role === 'canopy') { color = night ? 0x12625f : (hill || maze) ? 0x48c474 : 0x74c974; finish = 'ceramic'; }
    if (kind === 'bench' && role !== 'detail') color = 0xd48345;
    if (kind === 'bollard') color = index === 1 ? 0xffdd82 : 0x48485c;
    if (kind === 'cone') color = 0xff591e;
    if (kind === 'car' || kind === 'van') {
      color = role === 'detail' ? dark : role === 'roof' ? 0x6bcbd4 : night ? 0x6567a8 : (sweet || hill || pinball || maze) ? tone : cream;
      finish = role === 'body' ? 'candy' : 'std';
    }
    if (role === 'drop' || role === 'dropcap') {
      color = role === 'drop' ? mint : 0xffee9b;
      finish = role === 'dropcap' ? 'gold' : 'neon';
    }
    mesh.material = paint(color, (night || pinball) && (role === 'drop' || (kind === 'bollard' && index === 1)), finish);
  }

  if (kind === 'cone') add(stripe, cream, 0, .86, 0, .76, 1.15, .76, false, 'ceramic');
  if (kind === 'lamp' || kind === 'garland') {
    group.clear();
    const span = kind === 'garland' ? 4.7 : 0;
    for (const side of span ? [-1, 1] : [0]) box(dark, span * .5 * side, 1.18, 0, .1, 2.36, .1, false, 'metal');
    if (span) box(dark, 0, 2.3, 0, span, .05, .05, false, 'metal');
    for (let j = span ? -2 : 0; j <= (span ? 2 : 0); j++) {
      const y = 2.06 + (span ? Math.abs(j) * .083 : 0);
      add(ball, (pinball || maze) ? tone : (j % 2 ? 0xff4f25 : 0xffc870), j, y, 0, .63, .8, .63, true);
      if (night || pinball) {
        const bulb = glow.clone(); bulb.scale.setScalar(2.4 * s);
        bulb.position.set(j * s, y * s, .3 * s); group.add(bulb);
        orb(j, y, .3, .2, 0xfff5c9, true);
      }
      for (const sign of [-1, 1]) box(dark, j, y + sign * .33, 0, .3, .09, .3, false, 'metal');
    }
    if (night) shine(6);
  }

  if (!['kiosk', 'tower', 'twin', 'house', 'midrise', 'landmark'].includes(kind)) return;
  const height = kind === 'kiosk' ? 1.4 : kind === 'house' ? 2 : kind === 'midrise' ? 2.2 : kind === 'landmark' ? 3.6 : 2.6;
  for (let y = .6; y < height - .1; y += .68) {
    for (const x of [-.38, 0, .38]) {
      box((night || pinball) ? 0xffe168 : hill ? 0x2692c7 : maze ? 0x52c4d6 : 0x7496a4, x, y, .64, .24, .35, .04, night || pinball);
    }
  }
  if (sweet) {
    add(wafer, cream, 0, height, 0, 1.65, .27, 1.65, false, 'candy');
    for (let j = 0; j < 7; j++) orb(Math.cos(j * .9) * .58, height + .2, Math.sin(j * .9) * .58, .41, cream);
    orb(0, height + .47, 0, .72, tone);
    for (let j = -2; j <= 2; j++) box(j % 2 ? cream : tone, j * .28, 1.13, .79, .28, .13, .55, false, 'candy').rotation.x = .25;
  } else if (maze) {
    // Royal Palace Pavilion Roof + Golden Finial Spire
    add(wafer, 0xfffaf0, 0, height + .06, 0, 1.60, .20, 1.60, false, 'ceramic');
    add(flag, tone, 0, height + .52, 0, 1.54, .88, 1.54, false, 'candy').rotation.y = Math.PI / 4;
    orb(0, height + 1.06, 0, .34, 0xffd559, false, 'gold');
    for (let j = -2; j <= 2; j++) box(j % 2 ? 0xfffdf8 : tone, j * .28, 1.10, .78, .28, .12, .50, false, 'ceramic').rotation.x = .22;
  } else if (hill) {
    // Mediterranean Cobalt Dome / Terracotta Roof + Cream Parfait Accent!
    const domeCol = idx % 2 === 0 ? 0x1d96d6 : 0xeb6e4b;
    add(wafer, 0xfffaf0, 0, height + .06, 0, 1.56, .20, 1.56, false, 'ceramic');
    orb(0, height + .42, 0, 1.15, domeCol, false, 'ceramic');
    orb(0, height + 1.02, 0, .32, 0xffd24c, false, 'gold');
    for (let j = -2; j <= 2; j++) box(j % 2 ? 0xfffdf8 : domeCol, j * .28, 1.12, .78, .28, .12, .52, false, 'ceramic').rotation.x = .24;
  } else if (pinball) {
    // Glowing Neon Cap & Studs on Pinball Arcade Buildings
    box(tone, 0, height + .14, 0, 1.52, .22, 1.52, false, 'neon');
    for (const [dx, dz] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) {
      add(wafer, 0xfff6c4, dx, height + .34, dz, .34, .22, .34, true);
    }
    if (kind === 'landmark') orb(0, height + .95, 0, .92, 0xffdf42, false, 'gold');
  } else if (night) {
    add(flag, 0x242858, 0, height + .28, 0, 1.68, .95, 1.68, false, 'ceramic').rotation.y = Math.PI / 4;
    shine(3.3);
  } else {
    box(0x7ad9be, 0, 1.04, .76, 1.3, .13, .41, false, 'ceramic').rotation.x = .3;
  }
}

export function paving(ctx, stage, width, arenaHalf = 86) {
  if (stage === 'hill' || stage === 'pinball' || stage === 'maze') return;
  const night = stage === 'ring', sweet = stage === 'plaza';
  const span = arenaHalf * 2;
  ctx.save();
  const scale = width / span;
  ctx.translate(width / 2, width / 2);
  ctx.scale(scale, scale);
  if (night || sweet) {
    ctx.fillStyle = night ? '#242348' : '#ffe9bf';
    ctx.fillRect(-arenaHalf, -arenaHalf, span, span);
    function road(w, c) {
      ctx.lineWidth = w; ctx.strokeStyle = c;
      ctx.beginPath();
      for (const r of night ? [28, 52, 72] : [38, 66]) {
        ctx.moveTo(r, 0); ctx.arc(0, 0, r, 0, Math.PI * 2);
      }
      ctx.moveTo(-arenaHalf, 0); ctx.lineTo(arenaHalf, 0);
      ctx.moveTo(0, -arenaHalf); ctx.lineTo(0, arenaHalf);
      ctx.stroke();
    }
    road(11, night ? '#474777' : '#fff9ee'); road(10.4, night ? '#151937' : '#ffa8ab');
    ctx.setLineDash([1.2, 1]); road(.15, night ? '#8584a6' : 'white'); ctx.setLineDash([]);
  }
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = night ? '#8c8fae' : '#fff9ed';
    for (let j = -3; j <= 3; j++) ctx.fillRect(j * .7, 8.8, .36, 1.55);
  }
  ctx.fillStyle = night ? '#303363' : sweet ? '#ffdad2' : '#efe6dd';
  ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill();
  for (const r of [8.28, 8.52]) {
    ctx.strokeStyle = night ? '#59e9ff' : sweet ? '#fffdf0' : '#86ccc6';
    ctx.lineWidth = .08; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  }
  if (sweet) {
    ctx.lineWidth = .28; ctx.lineCap = 'round';
    for (let i = 0; i < 56; i++) {
      ctx.rotate(Math.PI / 28);
      ctx.strokeStyle = i % 2 ? '#ff90a7' : '#fffdf9';
      ctx.beginPath(); ctx.moveTo(7.73, 0); ctx.lineTo(8, .42); ctx.stroke();
    }
  }
  if (night) {
    for (let x = -arenaHalf; x < arenaHalf; x += 3.0) for (let z = -arenaHalf; z < arenaHalf; z += 3.0) {
      ctx.fillStyle = 'rgba(4,10,57,' + Math.random() * .16 + ')';
      ctx.fillRect(x, z, 2.95, 2.95);
    }
    for (const x of [-4.8, 4.8]) for (const z of [-6.5, 6.5]) {
      const tint = ctx.createRadialGradient(x, z, 0, x, z, 3);
      tint.addColorStop(0, '#ff865f80'); tint.addColorStop(1, '#ff863300');
      ctx.fillStyle = tint; ctx.fillRect(x - 3, z - 3, 6, 6);
    }
  }
  if (night || sweet) {
    for (let x = -arenaHalf; x < arenaHalf; x += 2.0) for (let z = -arenaHalf; z < arenaHalf; z += 2.0) {
      ctx.fillStyle = 'rgba(255,255,255,' + Math.random() * .055 + ')';
      ctx.fillRect(x, z, 1.95, 1.95);
    }
  }
  ctx.restore();
}

// Only swap materials for scenery between the camera and the player's face.
// Works seamlessly on both procedural meshes, nested CC0 GLB hierarchies, and tall maze walls!
const ghostMaterials = new WeakMap();
function getGhostMaterial(src, opacity = 0.18) {
  let map = ghostMaterials.get(src);
  if (!map) {
    const mat = src.clone();
    mat.transparent = true;
    mat.opacity = opacity;
    mat.depthWrite = false;
    ghostMaterials.set(src, mat);
    return mat;
  }
  return map;
}

export function revealPlayer(objects, player, camera, stageWalls = null) {
  if (!player?.alive) return;
  const r = player.effectiveRadius;
  const py = player.y || 0;
  const distance = camera.position.z - player.z;
  if (distance <= 0) return;
  for (const o of objects) {
    if (o.size < 1.05 || o.isDrop || o.isBomb || o.isClimax) continue;
    const dz = o.z - player.z;
    const oy = o.y || 0;
    const sightX = player.x + (camera.position.x - player.x) * dz / distance;
    const height = o.size * (o.kind === 'tower' || o.kind === 'landmark' || o.kind === 'ferris' || o.kind === 'lighthouse' || o.kind === 'pagoda' ? 4.8 : 2.9);
    const sightY = py + .55 * r + (camera.position.y - (py + .55 * r)) * dz / distance;
    const blocking = !o.swallowing && dz > 0 && dz < distance && oy + height > py + .3 && sightY < oy + height + r * .68 &&
      Math.abs(o.x - sightX) < o.size * .85 + r * .85;
    if (blocking === !!o.faded) continue;
    o.faded = blocking;
    o.group.traverse((part) => {
      if (!part.isMesh || !part.material) return;
      if (blocking) {
        const src = part.userData.solid || part.material;
        if (src.transparent) return;
        part.userData.solid = src;
        part.material = getGhostMaterial(src, 0.18);
      } else if (part.userData.solid) {
        part.material = part.userData.solid;
      }
    });
  }

  // Auto-fade tall front-side Wonder Maze walls between camera and player so corridors stay crystal clear!
  if (stageWalls && stageWalls.length) {
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      if (!w.mesh || w.kind === 'hedge' || w.h < 3.5) continue;
      const curTop = w.h + (w.sinkY || 0);
      let blocking = false;
      if (curTop > py + 1.2 && w.maxZ > player.z + 0.4 && w.minZ < camera.position.z - 1.0) {
        const sampleZ = Math.max(w.minZ, Math.min(w.maxZ, player.z + Math.min(distance * 0.45, w.maxZ - player.z)));
        const dz = sampleZ - player.z;
        if (dz > 0 && dz < distance) {
          const sightX = player.x + (camera.position.x - player.x) * dz / distance;
          const sightY = py + 0.55 * r + (camera.position.y - (py + 0.55 * r)) * dz / distance;
          if (sightX >= w.minX - r * 1.15 && sightX <= w.maxX + r * 1.15 && sightY < curTop + r * 0.9) {
            blocking = true;
          }
        }
      }
      if (blocking === !!w.faded) continue;
      w.faded = blocking;
      w.mesh.traverse((part) => {
        if (!part.isMesh || !part.material) return;
        if (blocking) {
          const src = part.userData.solid || part.material;
          if (src.transparent) return;
          part.userData.solid = src;
          part.material = getGhostMaterial(src, 0.24);
        } else if (part.userData.solid) {
          part.material = part.userData.solid;
        }
      });
    }
  }
}

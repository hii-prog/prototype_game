import * as THREE from '../assets/three.module.min.js';
import { sound } from './audio.js';
import { createJelly, trails, COLORS as flavors } from './jelly.js';
import { decorate, paving, revealPlayer } from './town.js';
import { setupMenu } from './menu.js';
import { levels, rankOf, contacts } from './rules.js';

const options={mode:'versus',stage:'plaza',level:'Easy',assist:false,low:false,steady:false,bgm:true,sfx:true};
let difficulty=levels.Easy;
const COLORS={bg:0xffedcd,ink:0x3f2446,inkMid:0xb760fa,accent:0x0acfd7};
const ARENA_HALF = 66;
const MATCH_DURATION = 60;
const START_RADIUS = 1.50;
const MAX_RADIUS = 15.0;
const EAT_RATIO = 0.90;
const NEAR_RATIO = 1.34;
const RIVAL_EAT_RATIO = 1.28;
const GRACE_SECONDS = 15.0;
const DROP_TRIGGER_TIME = 25.0; // Comeback high-mass monolith drop at 25s remaining!
const GOLDEN_TIME_SEC = 15.0;
const BOMB_TRIGGER_RADIUS = 2.6;
const BOMB_RESPAWN_DELAY = 12.0;
const BOMB_COUNT = 3;
const RANK_LABELS = ['1ST', '2ND', '3RD', '4TH'];

// =========================================================================
// PROCEDURAL TEXTURES FOR ALL 3 ARCHITECTURAL STAGES
// =========================================================================
const groundTextures = {};

function createStageGroundTexture(stageId) {
  if (groundTextures[stageId]) return groundTextures[stageId];
  const size = 2048;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  const worldSpan = ARENA_HALF * 2;
  const toPx = (u) => ((u + ARENA_HALF) / worldSpan) * size;
  const scalePx = (len) => (len / worldSpan) * size;

  // Archival Swiss paper base
  ctx.fillStyle = '#f3f2ee';
  ctx.fillRect(0, 0, size, size);

  // Subtle drafting grid
  ctx.strokeStyle = 'rgba(22, 22, 26, 0.032)';
  ctx.lineWidth = 1.5;
  for (let g = -ARENA_HALF; g <= ARENA_HALF; g += 4) {
    const p = toPx(g);
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
  }

  const fillBlock = (x, z, w, h, color, r = 1.2) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(toPx(x - w / 2), toPx(z - h / 2), scalePx(w), scalePx(h), scalePx(r));
    ctx.fill();
  };

  const strokeBlock = (x, z, w, h, color, lw = 2, r = 1.2) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.roundRect(toPx(x - w / 2), toPx(z - h / 2), scalePx(w), scalePx(h), scalePx(r));
    ctx.stroke();
  };

  const drawCrosswalk = (cx, cz, horiz) => {
    ctx.fillStyle = '#faf9f6';
    for (let s = -2; s <= 2; s++) {
      if (horiz) {
        ctx.fillRect(toPx(cx - 1.4), toPx(cz + s * 1.4 - 0.35), scalePx(2.8), scalePx(0.7));
      } else {
        ctx.fillRect(toPx(cx + s * 1.4 - 0.35), toPx(cz - 1.4), scalePx(0.7), scalePx(2.8));
      }
    }
  };

  if (stageId === 'plaza') {
    // STAGE 01: PLAZA (Classic Swiss City Masterplan)
    const drawRoad = (x, z, w, h) => {
      ctx.fillStyle = '#dfddd4';
      ctx.fillRect(toPx(x - w / 2), toPx(z - h / 2), scalePx(w), scalePx(h));
    };
    drawRoad(0, 0, 124, 9.6);
    drawRoad(0, 0, 9.6, 124);
    drawRoad(0, -56, 124, 7.6);
    drawRoad(0, 56, 124, 7.6);
    drawRoad(-56, 0, 7.6, 124);
    drawRoad(56, 0, 7.6, 124);

    ctx.strokeStyle = 'rgba(22, 22, 26, 0.14)';
    ctx.lineWidth = 2.5;
    [-4.8, 4.8].forEach((o) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-62), toPx(o)); ctx.lineTo(toPx(62), toPx(o));
      ctx.moveTo(toPx(o), toPx(-62)); ctx.lineTo(toPx(o), toPx(62));
      ctx.stroke();
    });

    ctx.save();
    ctx.strokeStyle = '#faf9f5';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([scalePx(2.2), scalePx(2.2)]);
    ctx.beginPath();
    ctx.moveTo(toPx(-52), toPx(0)); ctx.lineTo(toPx(52), toPx(0));
    ctx.moveTo(toPx(0), toPx(-52)); ctx.lineTo(toPx(0), toPx(52));
    ctx.stroke();
    ctx.restore();

    // Central Park
    fillBlock(0, 0, 34, 34, '#faf9f5', 4.5);
    strokeBlock(0, 0, 34, 34, 'rgba(22, 22, 26, 0.15)', 3, 4.5);
    fillBlock(0, 0, 29.5, 29.5, '#dde6de', 3.4);

    ctx.strokeStyle = '#f5f4f0';
    ctx.lineWidth = scalePx(2.8);
    ctx.beginPath();
    ctx.moveTo(toPx(-15), toPx(0)); ctx.lineTo(toPx(15), toPx(0));
    ctx.moveTo(toPx(0), toPx(-15)); ctx.lineTo(toPx(0), toPx(15));
    ctx.stroke();

    ctx.fillStyle = '#f7f6f2';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(7.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.30)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(22, 22, 26, 0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(4.2), 0, Math.PI * 2);
    ctx.stroke();

    drawCrosswalk(-19, 0, true);
    drawCrosswalk(19, 0, true);
    drawCrosswalk(0, -19, false);
    drawCrosswalk(0, 19, false);

    // 4 District plinths
    fillBlock(31, 31, 38, 38, '#efeee9', 2.0);
    strokeBlock(31, 31, 38, 38, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    ctx.strokeStyle = 'rgba(22, 22, 26, 0.14)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 2; row++) {
      const rz = 21 + row * 12;
      for (let bay = 0; bay < 5; bay++) {
        const bx = 17 + bay * 6.5;
        ctx.strokeRect(toPx(bx - 2.2), toPx(rz - 3.0), scalePx(4.4), scalePx(6.0));
      }
    }
    fillBlock(-31, 31, 38, 38, '#f6f5f0', 2.0);
    strokeBlock(-31, 31, 38, 38, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    fillBlock(-31, 31, 14, 14, '#dde6de', 7);
    fillBlock(-31, -31, 38, 38, '#f5f4ef', 2.0);
    strokeBlock(-31, -31, 38, 38, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    fillBlock(31, -31, 38, 38, '#eceae3', 2.0);
    strokeBlock(31, -31, 38, 38, 'rgba(22, 22, 26, 0.11)', 2, 2.0);
  } else if (stageId === 'canal') {
    // STAGE 02: CANAL (Twin Islands Linked by 3 Architectural Bridges)
    // North & South Island Plinths
    fillBlock(0, -37, 118, 46, '#f6f5f0', 2.5);
    fillBlock(0, 37, 118, 46, '#f6f5f0', 2.5);

    // Canal-side boulevards
    ctx.fillStyle = '#dfddd4';
    ctx.fillRect(toPx(-60), toPx(-18), scalePx(120), scalePx(8));
    ctx.fillRect(toPx(-60), toPx(10), scalePx(120), scalePx(8));

    // Central Teal-Tinted Architectural Water Canal (z in [-8, 8])
    ctx.fillStyle = '#cfe5e2';
    ctx.fillRect(toPx(-66), toPx(-8), scalePx(132), scalePx(16));
    // Subtle architectural water contour lines
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.18)';
    ctx.lineWidth = 2;
    [-4.5, 0, 4.5].forEach((wz) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-66), toPx(wz));
      ctx.lineTo(toPx(66), toPx(wz));
      ctx.stroke();
    });

    // Concrete canal embankments
    ctx.strokeStyle = 'rgba(22, 22, 26, 0.35)';
    ctx.lineWidth = 5;
    [-8.1, 8.1].forEach((ez) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-66), toPx(ez)); ctx.lineTo(toPx(66), toPx(ez));
      ctx.stroke();
    });

    // 3 Architectural Bridges crossing the canal!
    // Grand Central Civic Bridge Plaza (x in [-11, 11])
    fillBlock(0, 0, 22, 20, '#faf9f5', 1.4);
    strokeBlock(0, 0, 22, 20, 'rgba(22, 22, 26, 0.25)', 3.5, 1.4);
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.32)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(6.5), 0, Math.PI * 2);
    ctx.stroke();

    // West & East Traffic Bridges (x = -38, x = +38, width 12)
    [-38, 38].forEach((bx) => {
      fillBlock(bx, 0, 12, 20, '#e5e3da', 0.8);
      strokeBlock(bx, 0, 12, 20, 'rgba(22, 22, 26, 0.24)', 3, 0.8);
      ctx.save();
      ctx.strokeStyle = '#faf9f6';
      ctx.lineWidth = 3;
      ctx.setLineDash([scalePx(1.8), scalePx(1.8)]);
      ctx.beginPath();
      ctx.moveTo(toPx(bx), toPx(-14)); ctx.lineTo(toPx(bx), toPx(14));
      ctx.stroke();
      ctx.restore();
    });

    // North & South Park Gardens
    fillBlock(0, -34, 34, 20, '#dde6de', 3);
    fillBlock(0, 34, 34, 20, '#dde6de', 3);

    // Road center dashes along embankments
    ctx.save();
    ctx.strokeStyle = '#faf9f6';
    ctx.lineWidth = 3;
    ctx.setLineDash([scalePx(2.4), scalePx(2.4)]);
    ctx.beginPath();
    ctx.moveTo(toPx(-56), toPx(-14)); ctx.lineTo(toPx(56), toPx(-14));
    ctx.moveTo(toPx(-56), toPx(14)); ctx.lineTo(toPx(56), toPx(14));
    ctx.stroke();
    ctx.restore();
  } else if (stageId === 'hill') {
    // STAGE 04: PARFAIT HILL (Warm Vanilla Cream & Mint Promenade + Berry Plaza)
    ctx.fillStyle = '#fff1d8';
    ctx.fillRect(0, 0, size, size);

    // Subtle pastel waffle grid
    ctx.strokeStyle = 'rgba(217, 146, 76, 0.085)';
    ctx.lineWidth = 2;
    for (let g = -ARENA_HALF; g <= ARENA_HALF; g += 4) {
      const p = toPx(g);
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
    }

    // Main sunlit cream avenues leading toward the ramps
    ctx.fillStyle = '#ffdfc4';
    ctx.fillRect(toPx(-9), toPx(-20), scalePx(18), scalePx(54));
    ctx.fillRect(toPx(-26), toPx(4), scalePx(52), scalePx(14));
    ctx.fillRect(toPx(-52), toPx(26), scalePx(104), scalePx(10));

    // Mint lawn margins on lower floor
    fillBlock(-38, 44, 28, 16, '#dff5dd', 4);
    fillBlock(38, 44, 28, 16, '#dff5dd', 4);

    // Central Parfait Plaza circle (y=0, matches opening spawns)
    ctx.fillStyle = '#ffe5db';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(11.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffaf2';
    ctx.lineWidth = scalePx(0.9);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 114, 150, 0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(8.5), 0, Math.PI * 2);
    ctx.stroke();

    // Decorative sprinkles on lower plaza
    const sprinkleCols = ['#ff6b8b', '#52d6b3', '#ffbe3b', '#87d86c'];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.fillStyle = sprinkleCols[i % 4];
      ctx.beginPath();
      ctx.arc(toPx(Math.cos(a) * 9.8), toPx(Math.sin(a) * 9.8), scalePx(0.32), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stageId === 'pinball') {
    // STAGE 05: POP PINBALL (Vibrant Turquoise & Cream Arcade Pinball Playfield!)
    const grad = ctx.createRadialGradient(toPx(0), toPx(4), scalePx(6), toPx(0), toPx(0), scalePx(78));
    grad.addColorStop(0, '#2bb6cc');
    grad.addColorStop(0.55, '#198ca8');
    grad.addColorStop(1, '#115d78');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle arcade dot grid
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let gx = -60; gx <= 60; gx += 4) {
      for (let gz = -60; gz <= 60; gz += 4) {
        ctx.beginPath();
        ctx.arc(toPx(gx), toPx(gz), scalePx(0.18), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center cream pinball diamond & star ring
    ctx.save();
    ctx.translate(toPx(0), toPx(2));
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-scalePx(12.5), -scalePx(12.5), scalePx(25), scalePx(25));
    ctx.strokeStyle = '#ff5983';
    ctx.lineWidth = scalePx(0.8);
    ctx.strokeRect(-scalePx(12.5), -scalePx(12.5), scalePx(25), scalePx(25));
    ctx.restore();

    // Glowing cyan playfield rails & shooter lanes (west & east)
    fillBlock(-48, 4, 11, 56, 'rgba(13, 62, 84, 0.45)', 3);
    strokeBlock(-48, 4, 11, 56, '#5cf2ff', 5, 3);
    fillBlock(48, 4, 11, 56, 'rgba(13, 62, 84, 0.45)', 3);
    strokeBlock(48, 4, 11, 56, '#5cf2ff', 5, 3);

    // South flipper-style chevron V lanes
    ctx.strokeStyle = '#ffe052';
    ctx.lineWidth = scalePx(1.1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(toPx(-40), toPx(34)); ctx.lineTo(toPx(-10), toPx(48));
    ctx.moveTo(toPx(40), toPx(34)); ctx.lineTo(toPx(10), toPx(48));
    ctx.stroke();

    // Central luminous bonus rings around bumper diamond
    ctx.strokeStyle = 'rgba(255, 224, 82, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(2), scalePx(22), 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(92, 242, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(2), scalePx(9.2), 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // STAGE 03: RING (Concentric Swiss Arena — Outer Parks -> Central Citadel!)
    // Outer lush park ring (r = 58)
    ctx.fillStyle = '#dde6de';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(59), 0, Math.PI * 2);
    ctx.fill();

    // Outer circular boulevard (r = 45)
    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(9.5);
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(44), 0, Math.PI * 2);
    ctx.stroke();

    // Mid residential ring (r = 39)
    ctx.fillStyle = '#f5f4ef';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(39), 0, Math.PI * 2);
    ctx.fill();

    // Inner ring road (r = 25)
    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(7.5);
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(25), 0, Math.PI * 2);
    ctx.stroke();

    // Cardinal radial spokes
    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(7);
    ctx.beginPath();
    ctx.moveTo(toPx(-58), toPx(0)); ctx.lineTo(toPx(58), toPx(0));
    ctx.moveTo(toPx(0), toPx(-58)); ctx.lineTo(toPx(0), toPx(58));
    ctx.stroke();

    // Central Citadel Monolith Plaza (r = 18)
    ctx.fillStyle = '#eae8e0';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(19), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // 4 Outer Spawn Park Courtyards at N/S/E/W (r = 46)
    [[0, 46], [0, -46], [46, 0], [-46, 0]].forEach(([px, pz]) => {
      ctx.fillStyle = '#faf9f5';
      ctx.beginPath();
      ctx.arc(toPx(px), toPx(pz), scalePx(8.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 158, 145, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }

  // Outer architectural frame
  strokeBlock(0, 0, ARENA_HALF * 2 - 2, ARENA_HALF * 2 - 2, stageId === 'pinball' ? '#5cf2ff' : 'rgba(22, 22, 26, 0.28)', stageId === 'pinball' ? 8 : 4, 0.5);

  paving(ctx,stageId,size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  groundTextures[stageId] = tex;
  return tex;
}

// =========================================================================
// DOM ELEMENTS
// =========================================================================
const canvasWrap = document.getElementById('canvas-wrap');
const hud = document.getElementById('hud');
const rankBadge = document.getElementById('rank-badge');
const rankText = document.getElementById('rank-text');
const badgeIconCrown = document.getElementById('badge-icon-crown');
const badgeIconPct = document.getElementById('badge-icon-pct');
const miniStandings = document.getElementById('mini-standings');
const buffPill = document.getElementById('buff-pill');
const buffLabel = document.getElementById('buff-label');
const buffFill = document.getElementById('buff-fill');
const timerBox = document.getElementById('timer-box');
const timerVal = document.getElementById('timer-val');
const sizeVal = document.getElementById('size-val');
const eventToast = document.getElementById('event-toast');
const eventToastIcon = document.getElementById('event-toast-icon');
const eventToastVal = document.getElementById('event-toast-val');
const comboBadge = document.getElementById('combo-badge');
const comboVal = document.getElementById('combo-val');
const respawnIndicator = document.getElementById('respawn-indicator');
const respawnVal = document.getElementById('respawn-val');
const screenFx = document.getElementById('screen-fx');
const joystickEl = document.getElementById('joystick');
const joystickKnob = document.getElementById('joystick-knob');

const threatGlowEl = document.getElementById('presence-threat-glow');
const markerThreatEl = document.getElementById('marker-threat');
const markerPreyEl = document.getElementById('marker-prey');
const markerDropEl = document.getElementById('marker-drop');

const startOverlay = document.getElementById('start-overlay');
const resultOverlay = document.getElementById('result-overlay');
const hint=document.getElementById('hint');
const playBtn = document.getElementById('play-btn');
const replayBtn = document.getElementById('replay-btn');



const resultRank = document.getElementById('result-rank');
const resultTag = document.getElementById('result-tag');
const statSize = document.getElementById('stat-size');
const statMidLabel = document.getElementById('stat-mid-label');
const statEaten = document.getElementById('stat-eaten');
const statCombo = document.getElementById('stat-combo');
const resultBoard = document.getElementById('result-board');
// =========================================================================
// THREE.JS SCENE & STUDIO MAQUETTE LIGHTING + SOFT SHADOWS
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(COLORS.bg);
scene.fog = new THREE.Fog(COLORS.bg, 30, 84);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 320);
camera.position.set(0, 20, 15);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.low?1:1.65));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping;
renderer.toneMappingExposure = 1.08;
canvasWrap.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xfffefb, 0xd8d7ce, 1.32);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffdf7, 1.42);
sunLight.position.set(32, 62, 26);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 180;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight);
scene.add(sunLight.target);

const fillLight = new THREE.DirectionalLight(0xe4f3f1, 0.42);
fillLight.position.set(-40, 28, -32);
scene.add(fillLight);

const skirt = new THREE.Mesh(
  new THREE.PlaneGeometry(520, 520),
  new THREE.MeshBasicMaterial({ color: COLORS.bg })
);
skirt.rotation.x = -Math.PI / 2;
skirt.position.y = -0.04;
scene.add(skirt);

const groundGeo = new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2);
const groundMat = new THREE.MeshBasicMaterial({ map: createStageGroundTexture('plaza') });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

const shadowPlane = new THREE.Mesh(
  groundGeo,
  new THREE.ShadowMaterial({ color: 0x16161a, opacity: 0.145 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = 0.008;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// =========================================================================
// SHARED GEOMETRIES & ARCHITECTURAL MATERIALS
// =========================================================================
const GEOS = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cylLow: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cone: new THREE.ConeGeometry(0.58, 1.25, 8),
  sphere: new THREE.SphereGeometry(0.52, 10, 8),
  dodeca: new THREE.DodecahedronGeometry(0.55, 0),
  octa: new THREE.OctahedronGeometry(0.6, 0),
  pulseRing: new THREE.RingGeometry(1.0, 1.14, 36),
  crownRing: new THREE.RingGeometry(1.18, 1.26, 36),
  itemRing: new THREE.RingGeometry(0.85, 1.05, 24),
  particle: new THREE.SphereGeometry(.16,8,6)
};
GEOS.pulseRing.rotateX(-Math.PI / 2);
GEOS.crownRing.rotateX(-Math.PI / 2);
GEOS.itemRing.rotateX(-Math.PI / 2);

const jellyTrails=trails(scene);
const MATS = {
  pale: Array.from({length:3},()=>new THREE.MeshBasicMaterial()),
  crownTeal:new THREE.MeshBasicMaterial({color:0xffc92a}),
  itemRingMat:new THREE.MeshBasicMaterial({color:0x5cffe2,transparent:true,opacity:.7}),
  itemTeal:new THREE.MeshPhongMaterial({color:0x05efdb,emissive:0x03796a,flatShading:true}),
  itemInk:new THREE.MeshPhongMaterial({color:0x9e32ff,emissive:0x4712aa}),
  rush:new THREE.MeshBasicMaterial({color:0xffc624}),
  dropCap:new THREE.MeshBasicMaterial({color:0xffeb66}),
  dropTeal:new THREE.MeshBasicMaterial({color:0x20ebd6}),
  particlePaper:new THREE.MeshBasicMaterial({color:0xfff9cc}),
  particleTeal:new THREE.MeshPhongMaterial({color:0x32efff}),
  particleInk:new THREE.MeshBasicMaterial({color:0xff99cf}),
  particleBomb:new THREE.MeshBasicMaterial({color:0xff3358}),
  bombBody:new THREE.MeshPhongMaterial({color:0x8c1142,emissive:0x3d051a,shininess:46}),
  bombSpike:new THREE.MeshPhongMaterial({color:0xff2d55,emissive:0x55061a,flatShading:true}),
  bombRing:new THREE.MeshBasicMaterial({color:0xff2e54,transparent:true,opacity:0.74,depthWrite:false}),
  feastBody:new THREE.MeshPhongMaterial({color:0xff9f1c,emissive:0x783500,shininess:72}),
  feastCap:new THREE.MeshBasicMaterial({color:0xfff3b0}),
  leaderBeam:new THREE.MeshBasicMaterial({color:0xffd24c,transparent:true,opacity:0.24,depthWrite:false}),
};
const spark=new THREE.Shape();
for(let i=0;i<10;i++){
  const a=i*Math.PI/5, r=i%2?.26:.61;
  spark[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
}
const star=new THREE.ExtrudeGeometry(spark,{depth:.14,bevelSize:.04,bevelThickness:.04});
const beamMaterial=new THREE.MeshBasicMaterial({color:0x3fffdc,transparent:true,opacity:.14,depthWrite:false});

// =========================================================================
// SPATIAL HASH GRID & PARTICLE POOL
// =========================================================================
const CELL_SIZE = 10;
const spatialGrid = new Map();
const cellKey = (cx, cz) => (cx + 32) * 64 + (cz + 32);

function gridInsert(obj) {
  const k = cellKey(Math.floor(obj.x / CELL_SIZE), Math.floor(obj.z / CELL_SIZE));
  obj._cellKey = k;
  let b = spatialGrid.get(k);
  if (!b) { b = []; spatialGrid.set(k, b); }
  b.push(obj);
}

function gridRemove(obj) {
  const b = spatialGrid.get(obj._cellKey);
  if (!b) return;
  const idx = b.indexOf(obj);
  if (idx !== -1) b.splice(idx, 1);
}

function gridUpdate(obj) {
  const k = cellKey(Math.floor(obj.x / CELL_SIZE), Math.floor(obj.z / CELL_SIZE));
  if (k !== obj._cellKey) {
    gridRemove(obj);
    obj._cellKey = k;
    let b = spatialGrid.get(k);
    if (!b) { b = []; spatialGrid.set(k, b); }
    b.push(obj);
  }
}

const _nearbyBuf = [];
function queryNearby(x, z, r) {
  _nearbyBuf.length = 0;
  const minX = Math.floor((x - r) / CELL_SIZE), maxX = Math.floor((x + r) / CELL_SIZE);
  const minZ = Math.floor((z - r) / CELL_SIZE), maxZ = Math.floor((z + r) / CELL_SIZE);
  for (let cx = minX; cx <= maxX; cx++) {
    for (let cz = minZ; cz <= maxZ; cz++) {
      const b = spatialGrid.get(cellKey(cx, cz));
      if (!b) continue;
      for (let i = 0; i < b.length; i++) _nearbyBuf.push(b[i]);
    }
  }
  return _nearbyBuf;
}

const fxGroup = new THREE.Group();
scene.add(fxGroup);

const PARTICLE_COUNT = 60;
const particles = [];
for (let i = 0; i < PARTICLE_COUNT; i++) {
  const mesh = new THREE.Mesh(GEOS.particle, MATS.particleTeal);
  mesh.visible = false;
  fxGroup.add(mesh);
  particles.push({ mesh, active: false, vx: 0, vy: 0, vz: 0, floorY: 0, life: 0, maxLife: 0.4, rot: 0, baseScale: 1 });
}
let particleCursor = 0;

function emitParticles(x, z, count, spread, mat, scale = 1, baseY = 0) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor];
    particleCursor = (particleCursor + 1) % PARTICLE_COUNT;
    const ang = Math.random() * Math.PI * 2;
    const spd = (1.6 + Math.random() * 3.4) * spread;
    p.active = true;
    p.life = 0;
    p.maxLife = 0.28 + Math.random() * 0.22;
    p.vx = Math.cos(ang) * spd;
    p.vz = Math.sin(ang) * spd;
    p.vy = 2.6 + Math.random() * 3.0;
    p.floorY = baseY;
    p.rot = (Math.random() - 0.5) * 10;
    p.baseScale = scale * (0.65 + Math.random() * 0.7);
    p.mesh.material = mat;
    const offset=mat===MATS.particleTeal ? Math.max(spread*.4,entities[0].effectiveRadius*.91) : spread*.4;
    p.mesh.position.set(x+Math.cos(ang)*offset, baseY + .33, z+Math.sin(ang)*offset);
    p.mesh.scale.setScalar(p.baseScale);
    p.mesh.visible = true;
  }
}

// =========================================================================
// WORLD PROPS, 5 STAGES, 3D TERRAIN, JUMP PADS, BUMPERS & BOOST LANES
// =========================================================================
const worldGroup = new THREE.Group();
scene.add(worldGroup);

const stageGroup = new THREE.Group();
scene.add(stageGroup);

const stagePlatforms = []; // { minX, maxX, minZ, maxZ, h }
const stageSlopes = [];    // { minX, maxX, minZ, maxZ, h0, h1, axis }
const stageJumpPads = [];  // { x, z, y, r, vx, vy, vz, group, cap, ring, arrow, phase, bounceAnim }
const stageBumpers = [];   // { x, z, y, r, power, color, group, body, ring, capMat, baseColor, hitAnim }
const stageBoostPads = []; // { x, z, y, halfW, halfD, dirX, dirZ, boostSpeed, chevrons, phase }

function getSurfaceHeight(x, z) {
  if (stagePlatforms.length === 0 && stageSlopes.length === 0) return 0;
  let maxH = 0;
  for (let i = 0; i < stagePlatforms.length; i++) {
    const p = stagePlatforms[i];
    if (x >= p.minX && x <= p.maxX && z >= p.minZ && z <= p.maxZ && p.h > maxH) {
      maxH = p.h;
    }
  }
  for (let i = 0; i < stageSlopes.length; i++) {
    const s = stageSlopes[i];
    if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
      const t = s.axis === 'x'
        ? (x - s.minX) / Math.max(0.001, s.maxX - s.minX)
        : (z - s.minZ) / Math.max(0.001, s.maxZ - s.minZ);
      const h = s.h0 + (s.h1 - s.h0) * THREE.MathUtils.clamp(t, 0, 1);
      if (h > maxH) maxH = h;
    }
  }
  return maxH;
}

function addStagePlatform(minX, maxX, minZ, maxZ, h, topColor, sideColor, trimColor = 0xfff8eb) {
  stagePlatforms.push({ minX, maxX, minZ, maxZ, h });
  const w = maxX - minX, d = maxZ - minZ;
  const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;

  const sideMat = new THREE.MeshPhongMaterial({ color: sideColor, shininess: 22 });
  const body = new THREE.Mesh(GEOS.box, sideMat);
  body.scale.set(w, h, d);
  body.position.set(cx, h * 0.5, cz);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.ownedMat = true;
  stageGroup.add(body);

  const topMat = new THREE.MeshPhongMaterial({ color: topColor, shininess: 28 });
  const deck = new THREE.Mesh(GEOS.box, topMat);
  deck.scale.set(w + 0.36, 0.34, d + 0.36);
  deck.position.set(cx, h - 0.14, cz);
  deck.receiveShadow = true;
  deck.castShadow = true;
  deck.userData.ownedMat = true;
  stageGroup.add(deck);

  const trimMat = new THREE.MeshBasicMaterial({ color: trimColor });
  const trim = new THREE.Mesh(GEOS.box, trimMat);
  trim.scale.set(w + 0.56, 0.14, d + 0.56);
  trim.position.set(cx, h - 0.32, cz);
  trim.userData.ownedMat = true;
  stageGroup.add(trim);
}

function addStageSlope(minX, maxX, minZ, maxZ, h0, h1, axis, rampColor = 0xf59e3d, stripeColor = 0xfff6dd) {
  stageSlopes.push({ minX, maxX, minZ, maxZ, h0, h1, axis });
  const w = maxX - minX, d = maxZ - minZ;
  const span = axis === 'x' ? w : d;
  const width = axis === 'x' ? d : w;

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(span, 0);
  shape.lineTo(span, Math.max(0.05, h1));
  shape.lineTo(0, Math.max(0.05, h0));
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  const mat = new THREE.MeshPhongMaterial({ color: rampColor, shininess: 40 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.ownedGeo = true;
  mesh.userData.ownedMat = true;

  if (axis === 'x') {
    mesh.position.set(minX, 0, minZ);
  } else {
    // Rotate +X -> +Z via -PI/2 around Y (local +Z maps to -X, so start at maxX)
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(maxX, 0, minZ);
  }
  stageGroup.add(mesh);

  // Visual step stripes on the ramp surface so slopes read immediately from top-down camera
  const stripeMat = new THREE.MeshBasicMaterial({ color: stripeColor });
  const tilt = Math.atan2(h1 - h0, span);
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    const bar = new THREE.Mesh(GEOS.box, stripeMat);
    bar.userData.ownedMat = k === 1;
    const sy = h0 + (h1 - h0) * t + 0.06;
    if (axis === 'x') {
      bar.scale.set(0.45, 0.08, width * 0.78);
      bar.position.set(minX + span * t, sy, (minZ + maxZ) * 0.5);
      bar.rotation.z = tilt;
    } else {
      bar.scale.set(width * 0.78, 0.08, 0.45);
      bar.position.set((minX + maxX) * 0.5, sy, minZ + span * t);
      bar.rotation.x = -tilt;
    }
    stageGroup.add(bar);
  }

  // Crisp side curb rails along the ramp edges for instant 3D elevation readability
  const railLen = Math.hypot(span, h1 - h0);
  const railMidY = (h0 + h1) * 0.5 + 0.14;
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(GEOS.box, stripeMat);
    if (axis === 'x') {
      rail.scale.set(railLen, 0.24, 0.34);
      rail.position.set((minX + maxX) * 0.5, railMidY, (minZ + maxZ) * 0.5 + side * (width * 0.5 - 0.16));
      rail.rotation.z = tilt;
    } else {
      rail.scale.set(0.34, 0.24, railLen);
      rail.position.set((minX + maxX) * 0.5 + side * (width * 0.5 - 0.16), railMidY, (minZ + maxZ) * 0.5);
      rail.rotation.x = -tilt;
    }
    stageGroup.add(rail);
  }
}

function addJumpPad(x, z, r, vx, vy, vz, colorHex = 0x3ef5c8) {
  const y = getSurfaceHeight(x, z);
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const baseMat = new THREE.MeshPhongMaterial({ color: 0xfff8eb, shininess: 35 });
  const base = new THREE.Mesh(GEOS.cyl, baseMat);
  base.scale.set(r * 2.05, 0.28, r * 2.05);
  base.position.y = 0.14;
  base.receiveShadow = true;
  base.userData.ownedMat = true;
  group.add(base);

  const capMat = new THREE.MeshPhongMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.35, shininess: 90 });
  const cap = new THREE.Mesh(GEOS.sphere, capMat);
  cap.scale.set(r * 1.75, 0.78, r * 1.75);
  cap.position.y = 0.36;
  cap.castShadow = true;
  cap.userData.ownedMat = true;
  group.add(cap);

  const ringMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.78, depthWrite: false });
  const ring = new THREE.Mesh(GEOS.itemRing, ringMat);
  ring.position.y = 0.06;
  ring.scale.setScalar(r * 1.28);
  ring.userData.ownedMat = true;
  group.add(ring);

  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  const arrow = new THREE.Mesh(GEOS.cone, arrowMat);
  arrow.scale.set(0.52, 0.65, 0.52);
  arrow.position.y = 1.45;
  arrow.userData.ownedMat = true;
  group.add(arrow);

  stageGroup.add(group);
  stageJumpPads.push({ x, z, y, r, vx, vy, vz, group, cap, ring, arrow, phase: Math.random() * Math.PI * 2, bounceAnim: 0 });
}

function addPinballBumper(x, z, r, power, colorHex) {
  const y = getSurfaceHeight(x, z);
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const baseMat = new THREE.MeshPhongMaterial({ color: 0xfffaf0, shininess: 40 });
  const stem = new THREE.Mesh(GEOS.cyl, baseMat);
  stem.scale.set(r * 1.68, 1.3, r * 1.68);
  stem.position.y = 0.65;
  stem.castShadow = true;
  stem.receiveShadow = true;
  stem.userData.ownedMat = true;
  group.add(stem);

  const capMat = new THREE.MeshPhongMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.42, shininess: 85 });
  const cap = new THREE.Mesh(GEOS.cyl, capMat);
  cap.scale.set(r * 2.06, 0.64, r * 2.06);
  cap.position.y = 1.38;
  cap.castShadow = true;
  cap.userData.ownedMat = true;
  group.add(cap);

  const emblemMat = new THREE.MeshBasicMaterial({ color: 0xfffbe0 });
  const emblem = new THREE.Mesh(star, emblemMat);
  emblem.rotation.x = -Math.PI / 2;
  emblem.scale.setScalar(r * 0.96);
  emblem.position.y = 1.72;
  emblem.userData.ownedMat = true;
  group.add(emblem);

  const ringMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, depthWrite: false });
  const ring = new THREE.Mesh(GEOS.itemRing, ringMat);
  ring.position.y = 0.06;
  ring.scale.setScalar(r * 1.34);
  ring.userData.ownedMat = true;
  group.add(ring);

  stageGroup.add(group);
  stageBumpers.push({ x, z, y, r, power, color: colorHex, group, cap, ring, capMat, hitAnim: 0 });
}

function addBoostPad(x, z, halfW, halfD, dirX, dirZ, boostSpeed = 23, colorHex = 0x4df5ff) {
  const y = getSurfaceHeight(x, z);
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len, nz = dirZ / len;
  const group = new THREE.Group();
  group.position.set(x, y + 0.04, z);

  // Dark arcade border + vibrant translucent pad for strong contrast on both dark & cream surfaces
  const borderMat = new THREE.MeshBasicMaterial({ color: 0x16425b });
  const border = new THREE.Mesh(GEOS.box, borderMat);
  border.scale.set(halfW * 2 + 0.42, 0.03, halfD * 2 + 0.42);
  border.userData.ownedMat = true;
  group.add(border);

  const padMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, depthWrite: false });
  const pad = new THREE.Mesh(GEOS.box, padMat);
  pad.position.y = 0.02;
  pad.scale.set(halfW * 2, 0.04, halfD * 2);
  pad.userData.ownedMat = true;
  group.add(pad);

  const chevrons = [];
  const dirHalf = Math.abs(nx) > Math.abs(nz) ? halfW : halfD;
  const crossHalf = Math.abs(nx) > Math.abs(nz) ? halfD : halfW;
  const count = Math.max(2, Math.min(6, Math.round(dirHalf * 0.34)));
  const span = Math.max(0.8, dirHalf * 1.28);
  const rotY = Math.atan2(nx, nz);
  const chevW = Math.min(2.6, crossHalf * 0.92);
  const chevL = Math.min(1.55, (span / Math.max(1, count)) * 0.85);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2;
    const cm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false });
    const c = new THREE.Mesh(GEOS.cone, cm);
    c.rotation.order = 'YXZ';
    c.rotation.y = rotY;
    c.rotation.x = Math.PI / 2;
    c.scale.set(chevW, chevL, 0.14);
    c.position.set(nx * t * span * 0.5, 0.06, nz * t * span * 0.5);
    c.userData.ownedMat = true;
    group.add(c);
    chevrons.push(c);
  }

  stageGroup.add(group);
  stageBoostPads.push({ x, z, y, halfW, halfD, dirX: nx, dirZ: nz, boostSpeed, chevrons, phase: Math.random() * 6 });
}

function clearStageStructures() {
  stageGroup.traverse((node) => {
    if (node.userData?.ownedGeo && node.geometry) node.geometry.dispose();
    if (node.userData?.ownedMat && node.material) node.material.dispose();
  });
  stageGroup.clear();
  stagePlatforms.length = 0;
  stageSlopes.length = 0;
  stageJumpPads.length = 0;
  stageBumpers.length = 0;
  stageBoostPads.length = 0;
}

const objects = [];
const movingObjects = [];
const dropObjects = []; // High-mass comeback monoliths active on field
const bombRespawnTimers = [];
let initialTotalObjects = 1;

const baseFogColor = new THREE.Color(COLORS.bg);
const baseSunColor = new THREE.Color(0xfff2e1);
const goldFogTarget = new THREE.Color(0xffe09c);
const goldSunTarget = new THREE.Color(0xffcf6e);

function isCanalDry(x, z, pad = 0.9) {
  if (currentStage !== 'canal') return true;
  if (Math.abs(z) >= 8.0 + pad) return true;
  if (Math.abs(x) <= 10.6 - pad) return true;
  if (Math.abs(x + 38) <= 5.6 - pad) return true;
  if (Math.abs(x - 38) <= 5.6 - pad) return true;
  return false;
}

function clampToDryLand(x, z, pad = 1.0, prevX = null, prevZ = null) {
  const limit = ARENA_HALF - 2.4 - pad;
  let cx = THREE.MathUtils.clamp(x, -limit, limit);
  let cz = THREE.MathUtils.clamp(z, -limit, limit);
  if (currentStage !== 'canal' || isCanalDry(cx, cz, pad)) {
    return { x: cx, z: cz };
  }
  // If pushed laterally while already on a bridge deck, keep on that bridge
  if (prevX !== null && prevZ !== null && Math.abs(prevZ) < 8.0 + pad) {
    if (Math.abs(prevX) <= 10.6) {
      cx = THREE.MathUtils.clamp(cx, -(10.6 - pad), 10.6 - pad);
      return { x: cx, z: cz };
    }
    if (Math.abs(prevX + 38) <= 5.6) {
      cx = THREE.MathUtils.clamp(cx, -38 - (5.6 - pad), -38 + (5.6 - pad));
      return { x: cx, z: cz };
    }
    if (Math.abs(prevX - 38) <= 5.6) {
      cx = THREE.MathUtils.clamp(cx, 38 - (5.6 - pad), 38 + (5.6 - pad));
      return { x: cx, z: cz };
    }
  }
  // Otherwise snap cleanly onto the nearest embankment
  const bankSign = cz !== 0 ? Math.sign(cz) : (prevZ !== null && prevZ < 0 ? -1 : 1);
  cz = bankSign * (8.0 + pad + 0.45);
  return { x: cx, z: THREE.MathUtils.clamp(cz, -limit, limit) };
}

function buildArchitecturalProp(kind, size) {
  const group = new THREE.Group();
  const parts = [];
  const shadeIdx = Math.floor(Math.random() * 3);

  const add = (geo, role, sx, sy, sz, px, py, pz, ry = 0, castShadow = true) => {
    const m = new THREE.Mesh(geo, MATS.pale[shadeIdx]);
    m.scale.set(sx, sy, sz);
    m.position.set(px, py, pz);
    if (ry) m.rotation.y = ry;
    m.castShadow = castShadow;
    m.receiveShadow = true;
    group.add(m);
    parts.push({ mesh: m, role });
    return m;
  };

  if (kind === 'cone') {
    add(GEOS.box, 'detail', size * 0.9, size * 0.14, size * 0.9, 0, size * 0.07, 0);
    add(GEOS.cone, 'body', size * 0.76, size * 1.28, size * 0.76, 0, size * 0.76, 0);
  } else if (kind === 'bollard') {
    add(GEOS.cylLow, 'body', size * 0.52, size * 1.32, size * 0.52, 0, size * 0.66, 0);
    add(GEOS.cylLow, 'roof', size * 0.58, size * 0.16, size * 0.58, 0, size * 1.36, 0);
  } else if (kind === 'planter') {
    add(GEOS.box, 'body', size * 1.15, size * 0.58, size * 1.15, 0, size * 0.29, 0);
    add(GEOS.dodeca, 'canopy', size * 0.92, size * 0.72, size * 0.92, 0, size * 0.85, 0);
  } else if (kind === 'person') {
    add(GEOS.cylLow, 'body', size * 0.48, size * 1.05, size * 0.48, 0, size * 0.52, 0);
    add(GEOS.sphere, 'roof', size * 0.46, size * 0.46, size * 0.46, 0, size * 1.24, 0);
  } else if (kind === 'bench') {
    add(GEOS.box, 'detail', size * 0.14, size * 0.34, size * 0.52, -size * 0.54, size * 0.17, 0);
    add(GEOS.box, 'detail', size * 0.14, size * 0.34, size * 0.52, size * 0.54, size * 0.17, 0);
    add(GEOS.box, 'body', size * 1.5, size * 0.14, size * 0.58, 0, size * 0.38, 0);
    add(GEOS.box, 'roof', size * 1.5, size * 0.34, size * 0.12, 0, size * 0.62, -size * 0.24);
  } else if (kind === 'lamp') {
    add(GEOS.cylLow, 'detail', size * 0.16, size * 2.2, size * 0.16, 0, size * 1.1, 0);
    add(GEOS.box, 'roof', size * 0.58, size * 0.14, size * 0.28, size * 0.22, size * 2.2, 0);
  } else if (kind === 'kiosk') {
    add(GEOS.box, 'body', size * 1.05, size * 1.35, size * 0.92, 0, size * 0.675, 0);
    add(GEOS.box, 'detail', size * 0.84, size * 0.46, size * 0.96, 0, size * 0.95, 0);
    add(GEOS.box, 'roof', size * 1.28, size * 0.16, size * 1.16, 0, size * 1.43, 0);
  } else if (kind === 'bush') {
    add(GEOS.cylLow, 'trunk', size * 0.2, size * 0.5, size * 0.2, 0, size * 0.25, 0);
    add(GEOS.dodeca, 'canopy', size * 1.1, size * 0.95, size * 1.1, 0, size * 0.82, 0);
    add(GEOS.dodeca, 'canopy', size * 0.72, size * 0.7, size * 0.72, size * 0.35, size * 0.65, size * 0.2);
  } else if (kind === 'umbrella') {
    add(GEOS.cylLow, 'detail', size * 0.1, size * 1.35, size * 0.1, 0, size * 0.67, 0);
    add(GEOS.cylLow, 'body', size * 0.7, size * 0.12, size * 0.7, 0, size * 0.56, 0);
    add(GEOS.cone, 'roof', size * 1.42, size * 0.42, size * 1.42, 0, size * 1.42, 0);
  } else if (kind === 'car') {
    add(GEOS.box, 'body', size * 1.72, size * 0.46, size * 0.92, 0, size * 0.35, 0);
    add(GEOS.box, 'roof', size * 0.94, size * 0.38, size * 0.78, -size * 0.08, size * 0.74, 0);
    add(GEOS.box, 'detail', size * 0.98, size * 0.26, size * 0.72, -size * 0.08, size * 0.72, 0);
    const wx = size * 0.52, wz = size * 0.46;
    add(GEOS.cylLow, 'detail', size * 0.32, size * 0.14, size * 0.32, -wx, size * 0.16, wz, 0, false).rotation.x = Math.PI / 2;
    add(GEOS.cylLow, 'detail', size * 0.32, size * 0.14, size * 0.32, wx, size * 0.16, wz, 0, false).rotation.x = Math.PI / 2;
    add(GEOS.cylLow, 'detail', size * 0.32, size * 0.14, size * 0.32, -wx, size * 0.16, -wz, 0, false).rotation.x = Math.PI / 2;
    add(GEOS.cylLow, 'detail', size * 0.32, size * 0.14, size * 0.32, wx, size * 0.16, -wz, 0, false).rotation.x = Math.PI / 2;
  } else if (kind === 'van') {
    add(GEOS.box, 'body', size * 1.85, size * 0.74, size * 0.96, 0, size * 0.52, 0);
    add(GEOS.box, 'detail', size * 0.5, size * 0.3, size * 0.88, size * 0.69, size * 0.68, 0);
    add(GEOS.box, 'roof', size * 1.78, size * 0.1, size * 0.9, 0, size * 0.92, 0);
  } else if (kind === 'tree') {
    add(GEOS.cylLow, 'trunk', size * 0.22, size * 1.15, size * 0.22, 0, size * 0.57, 0);
    add(GEOS.cone, 'canopy', size * 1.15, size * 1.45, size * 1.15, 0, size * 1.55, 0);
    add(GEOS.cone, 'canopy', size * 0.82, size * 1.1, size * 0.82, 0, size * 2.25, 0);
  } else if (kind === 'house') {
    add(GEOS.box, 'facade', size * 1.38, size * 1.32, size * 1.18, 0, size * 0.66, 0);
    add(GEOS.box, 'roof', size * 1.46, size * 0.12, size * 1.26, 0, size * 1.36, 0);
    add(GEOS.box, 'body', size * 0.74, size * 0.66, size * 0.74, size * 0.22, size * 1.72, -size * 0.1);
    add(GEOS.box, 'roof', size * 0.82, size * 0.1, size * 0.82, size * 0.22, size * 2.08, -size * 0.1);
  } else if (kind === 'arch') {
    add(GEOS.box, 'body', size * 0.38, size * 1.75, size * 0.76, -size * 0.48, size * 0.875, 0);
    add(GEOS.box, 'body', size * 0.38, size * 1.75, size * 0.76, size * 0.48, size * 0.875, 0);
    add(GEOS.box, 'roof', size * 1.48, size * 0.42, size * 0.86, 0, size * 1.92, 0);
  } else if (kind === 'midrise') {
    add(GEOS.box, 'facade', size * 1.34, size * 2.05, size * 1.24, 0, size * 1.025, 0);
    add(GEOS.box, 'roof', size * 1.42, size * 0.14, size * 1.32, 0, size * 2.1, 0);
    add(GEOS.box, 'body', size * 0.44, size * 0.32, size * 0.44, -size * 0.22, size * 2.32, size * 0.16);
  } else if (kind === 'tower') {
    add(GEOS.box, 'facade', size * 1.26, size * 2.45, size * 1.26, 0, size * 1.225, 0);
    add(GEOS.box, 'roof', size * 1.34, size * 0.14, size * 1.34, 0, size * 2.5, 0);
    add(GEOS.box, 'facade', size * 0.84, size * 1.15, size * 0.84, 0, size * 3.12, 0);
    add(GEOS.box, 'roof', size * 0.92, size * 0.12, size * 0.92, 0, size * 3.74, 0);
  } else if (kind === 'landmark') {
    // Signature Civic Monument / Parfait Summit / Jackpot Tower
    add(GEOS.box, 'body', size * 1.48, size * 0.7, size * 1.48, 0, size * 0.35, 0);
    add(GEOS.box, 'facade', size * 1.04, size * 2.8, size * 1.04, 0, size * 2.1, 0);
    add(GEOS.box, 'roof', size * 1.16, size * 0.2, size * 1.16, 0, size * 3.55, 0);
    add(GEOS.octa, 'roof', size * 0.85, size * 1.35, size * 0.85, 0, size * 4.35, 0);
  } else if (kind === 'dropcube') {
    // Glowing Comeback High-Mass Teal Monolith
    add(GEOS.box, 'drop', size * 1.12, size * 1.5, size * 1.12, 0, size * 0.75, 0);
    add(GEOS.box, 'dropcap', size * 1.22, size * 0.16, size * 1.22, 0, size * 1.56, 0);
  } else if (kind === 'bomb') {
    // Spiked Bomb: deep crimson-purple core + radiating conical spikes + pulsing red base ring
    const cy = size * 0.84;
    const core = add(GEOS.sphere, 'bomb', size * 1.48, size * 1.48, size * 1.48, 0, cy, 0);
    core.material = MATS.bombBody;

    const up = new THREE.Vector3(0, 1, 0);
    const spikeDirs = [
      [0, 1, 0],
      [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
      [0.62, 0.72, 0.62], [-0.62, 0.72, 0.62], [0.62, 0.72, -0.62], [-0.62, 0.72, -0.62]
    ];
    for (let s = 0; s < spikeDirs.length; s++) {
      const dir = new THREE.Vector3(spikeDirs[s][0], spikeDirs[s][1], spikeDirs[s][2]).normalize();
      const sp = add(
        GEOS.cone,
        'bombSpike',
        size * 0.34,
        size * 0.44,
        size * 0.34,
        dir.x * size * 0.78,
        cy + dir.y * size * 0.78,
        dir.z * size * 0.78
      );
      sp.material = MATS.bombSpike;
      sp.quaternion.setFromUnitVectors(up, dir);
    }

    const bombRing = new THREE.Mesh(GEOS.itemRing, MATS.bombRing);
    bombRing.position.y = 0.06;
    bombRing.scale.setScalar(size * 1.38);
    group.add(bombRing);
    return { group, parts, shadeIdx, bombRing };
  } else if (kind === 'feastorb') {
    // High-nutrition glowing Feast Orb scattered from a detonated bomb
    const orb = add(GEOS.sphere, 'drop', size * 1.34, size * 1.34, size * 1.34, 0, size * 0.74, 0);
    orb.material = MATS.feastBody;
    const crest = add(GEOS.octa, 'dropcap', size * 0.56, size * 0.56, size * 0.56, 0, size * 1.46, 0, 0, false);
    crest.material = MATS.feastCap;
  } else {
    // Twin monolith tower
    add(GEOS.box, 'body', size * 1.42, size * 0.65, size * 1.15, 0, size * 0.325, 0);
    add(GEOS.box, 'facade', size * 0.56, size * 2.35, size * 0.8, -size * 0.36, size * 1.82, 0);
    add(GEOS.box, 'facade', size * 0.56, size * 1.85, size * 0.8, size * 0.36, size * 1.57, 0);
    add(GEOS.box, 'roof', size * 1.24, size * 0.18, size * 0.5, 0, size * 2.15, 0);
  }

  return { group, parts, shadeIdx, bombRing: null };
}

function addCityObject(kind, size, x, z, rotY = 0, massMult = 1.0, motion = null, extra = {}) {
  const { group, parts, shadeIdx, bombRing } = buildArchitecturalProp(kind, size);
  const baseY = extra.baseY !== undefined ? extra.baseY : getSurfaceHeight(x, z);
  const startOffsetY = extra.startY || 0;
  group.position.set(x, baseY + startOffsetY, z);
  group.rotation.y = rotY;
  if (kind !== 'bomb' && kind !== 'feastorb') {
    decorate(group,parts,kind,size,currentStage,GEOS,objects.length);
  }
  worldGroup.add(group);

  const obj = {
    group,
    parts,
    shadeIdx,
    kind,
    size,
    colliderR: size * 0.66,
    mass: size * size * massMult,
    x,
    y: baseY,
    z,
    rotY,
    visualState: -1,
    hopTimer: 0,
    dropY: startOffsetY,
    dropVel: 0,
    flyTime: 0,
    flyDur: extra.flyDur || 0,
    flyStartX: x,
    flyStartY: extra.flyStartY !== undefined ? extra.flyStartY : baseY,
    flyStartZ: z,
    flyEndX: extra.flyEndX ?? x,
    flyEndY: extra.flyEndY !== undefined ? extra.flyEndY : baseY,
    flyEndZ: extra.flyEndZ ?? z,
    flyArcH: extra.flyArcH || 0,
    isLandmark: !!extra.isLandmark,
    isDrop: !!extra.isDrop,
    isBomb: !!extra.isBomb,
    bombRing: bombRing || null,
    bombPhase: Math.random() * Math.PI * 2,
    bombVx: 0,
    bombVy: 0,
    bombVz: 0,
    wobbleAngle: 0,
    wobbleVel: 0,
    wobbleAxisX: 0,
    wobbleAxisZ: 1,
    swallowing: false,
    swallowTime: 0,
    swallowBy: null,
    startX: x,
    startY: baseY,
    startZ: z,
    tiltDirX: 0,
    tiltDirZ: 0,
    alive: true,
    motion,
    _cellKey: 0
  };

  objects.push(obj);
  gridInsert(obj);
  if (motion) movingObjects.push(obj);
  if (obj.isDrop) dropObjects.push(obj);
  return obj;
}

function clearWorld() {
  for (let i = 0; i < objects.length; i++) worldGroup.remove(objects[i].group);
  objects.length = 0;
  movingObjects.length = 0;
  dropObjects.length = 0;
  bombRespawnTimers.length = 0;
  spatialGrid.clear();
  clearStageStructures();
}

function buildStage(stageId) {
  clearWorld();

  const night = stageId === 'ring';
  const pinball = stageId === 'pinball';
  const hill = stageId === 'hill';
  const bgHex = night ? 0x242249 : pinball ? 0x166d87 : hill ? 0xffdfc8 : stageId === 'plaza' ? 0xffd4ce : 0xf8f0e7;
  scene.background.set(bgHex);
  scene.fog.color.copy(scene.background);
  skirt.material.color.copy(scene.background);
  hemiLight.intensity = night ? 1.31 : pinball ? 1.72 : 1.85;
  sunLight.intensity = night ? 1.35 : pinball ? 1.92 : 2.14;
  sunLight.color.set(night ? 0xb2bdff : hill ? 0xffeacc : pinball ? 0xf2fbff : 0xfff2e1);
  baseFogColor.copy(scene.fog.color);
  baseSunColor.copy(sunLight.color);
  goldFogTarget.copy(baseFogColor).lerp(new THREE.Color(night ? 0x7a5648 : pinball ? 0x7c7455 : 0xffe099), night ? 0.34 : 0.30);
  goldSunTarget.copy(baseSunColor).lerp(new THREE.Color(0xffd268), night ? 0.55 : 0.45);
  goldenBlend = 0;
  jellyTrails.reset(night || pinball);
  groundMat.map = createStageGroundTexture(stageId);
  groundMat.needsUpdate = true;

  if (stageId === 'plaza') {
    buildStagePlaza();
  } else if (stageId === 'canal') {
    buildStageCanal();
  } else if (stageId === 'hill') {
    buildStageHill();
  } else if (stageId === 'pinball') {
    buildStagePinball();
  } else {
    buildStageRing();
  }

  // A common opening plaza keeps all four contestants visible on a phone.
  for(const side of [-1,1]){
    for(const z of [-1,1]){
      addCityObject('house',1.95,side*5.82,z*10.4,0,1);
      addCityObject('tree',1.2,side*4.1,z*9.5);
      if(night){
        addCityObject('garland',.89,side*4.9,z*6.86,side*z*.58);
        addCityObject('lamp',.76,side*5.55,z*4.4);
      }
      else addCityObject('lamp',.82,side*6.9,z*5.4);
      addCityObject('bench',.86,side*2.3,z*5.55,side*z*.27);
      addCityObject('cone',.61,side*4.9,z*2.15);
      addCityObject('bollard',.56,side*1.82,z*1.36);
    }
    addCityObject('cone',.64,side*.49,side*6.4);
    addCityObject('bollard',.66,side*6.22,0);
    for(let j=0;j<4;j++){
      const x=side*(9.7+j*4.2);
      addCityObject('bench',.76,x,side*4,.3);
      addCityObject('cone',.55,x,-side*3.4);
    }
  }
  initialTotalObjects = objects.length;
}

function buildStagePlaza() {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    for (let k = 0; k < 3; k++) {
      addCityObject('planter', 0.48, sx * (4.8 + k * 2.5), sz * 13.0, 0, 0.78);
      addCityObject('cone', 0.42, sx * 13.0, sz * (4.8 + k * 2.5), 0, 0.72);
    }
    addCityObject('bush', 0.82, sx * 7.8, sz * 9.8, Math.random() * 6, 0.88);
    addCityObject('bush', 0.88, sx * 10.2, sz * 6.8, Math.random() * 6, 0.88);
    addCityObject('tree', 1.48, sx * 12.2, sz * 12.2, Math.random() * 6, 0.98);
    addCityObject('lamp', 0.74, sx * 15.2, sz * 3.8, sx > 0 ? Math.PI : 0, 0.82);
  });

  // Main Boulevards + 3-vehicle Convoys!
  for (let d = 22; d <= 52; d += 5.5) {
    addCityObject('lamp', 0.76, d, -5.6, Math.PI / 2, 0.82);
    addCityObject('lamp', 0.76, -d, 5.6, -Math.PI / 2, 0.82);
    addCityObject('lamp', 0.76, -5.6, -d, 0, 0.82);
    addCityObject('lamp', 0.76, 5.6, d, Math.PI, 0.82);
    addCityObject('bollard', 0.46, d, 5.4, 0, 0.72);
    addCityObject('bollard', 0.46, -d, -5.4, 0, 0.72);
    addCityObject('bollard', 0.46, 5.4, -d, 0, 0.72);
    addCityObject('bollard', 0.46, -5.4, d, 0, 0.72);
  }

  // Moving convoys (3 tightly spaced cars per boulevard!)
  const convoys = [
    { axis: 'x', fixed: 2.2, min: 20, max: 56, dir: 1 },
    { axis: 'x', fixed: -2.2, min: -56, max: -20, dir: -1 },
    { axis: 'z', fixed: 2.2, min: 20, max: 56, dir: 1 },
    { axis: 'z', fixed: -2.2, min: -56, max: -20, dir: -1 }
  ];
  convoys.forEach((lane, idx) => {
    for (let c = 0; c < 3; c++) {
      const t = lane.min + 8 + c * 5.2;
      const x = lane.axis === 'x' ? t : lane.fixed;
      const z = lane.axis === 'z' ? t : lane.fixed;
      const rotY = lane.axis === 'x' ? (lane.dir > 0 ? 0 : Math.PI) : (lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.62 : 1.44, x, z, rotY, 1.05, {
        type: 'lane', axis: lane.axis, min: lane.min, max: lane.max, dir: lane.dir, speed: 3.6 + (idx % 2) * 0.7
      });
    }
  });

  // SE Parking & Market
  for (let row = 0; row < 2; row++) {
    const rz = 21 + row * 12;
    for (let bay = 0; bay < 5; bay++) {
      const bx = 17 + bay * 6.5;
      const isVan = (row + bay) % 4 === 0;
      addCityObject(isVan ? 'van' : 'car', isVan ? 1.66 : 1.46, bx, rz, Math.PI / 2, 1.05);
    }
  }
  for (let i = 0; i < 6; i++) {
    addCityObject(i % 2 === 0 ? 'kiosk' : 'umbrella', i % 2 === 0 ? 1.02 : 0.88, 16 + i * 5.8, 43.5, 0, 0.92);
    addCityObject('cone', 0.48, 15 + i * 5.8, 15.2, 0, 0.72);
  }
  addCityObject('midrise', 2.65, 44, 43, 0, 1.18);

  // SW Café Courtyard
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'umbrella' : 'bench', i % 2 === 0 ? 0.84 : 0.70, -31 + Math.cos(a) * 9.5, 31 + Math.sin(a) * 9.5, -a, 0.88);
    addCityObject('planter', 0.52, -31 + Math.cos(a + 0.35) * 6.2, 31 + Math.sin(a + 0.35) * 6.2, 0, 0.75);
  }
  [
    ['kiosk', 1.06, -18, 19], ['kiosk', 1.12, -18, 31], ['tree', 1.52, -18, 43],
    ['tree', 1.56, -44, 19], ['house', 2.05, -43, 31], ['house', 2.25, -43, 44],
    ['house', 1.98, -31, 45], ['arch', 2.15, -31, 17], ['car', 1.48, -22, 14]
  ].forEach(([k, s, x, z]) => addCityObject(k, s, x, z, Math.random() * 0.4, 1.05));

  // NW Modernist Residential
  [
    ['house', 1.95, -20, -20], ['house', 2.18, -32, -20], ['house', 2.38, -44, -20],
    ['house', 2.08, -20, -32], ['arch',  2.42, -32, -32], ['midrise', 2.75, -44, -32],
    ['house', 2.22, -20, -44], ['midrise', 2.85, -32, -44], ['midrise', 3.05, -44, -44]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), 1.12);
    addCityObject('bush', 0.86, x + 4.4, z + 3.6, 0, 0.85);
    addCityObject('tree', 1.52, x - 4.2, z + 4.2, 0, 0.96);
  });
  for (let i = 0; i < 4; i++) addCityObject('car', 1.48, -16 - i * 8, -13.5, 0, 1.04);

  // NE Downtown Skyline + Signature Landmark Clocktower!
  [
    ['midrise', 2.55, 20, -19], ['midrise', 2.88, 32, -19], ['tower', 3.55, 44, -19],
    ['midrise', 2.78, 20, -31], ['landmark', 3.65, 32, -31], ['twin', 4.35, 44, -31],
    ['tower',   3.45, 20, -44], ['twin',    4.15, 32, -44], ['tower', 4.85, 44, -44]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), k === 'landmark' ? 2.1 : 1.28, null, { isLandmark: k === 'landmark' });
    addCityObject('planter', 0.56, x - 4.6, z + 4.8, 0, 0.78);
    addCityObject('bench', 0.72, x + 4.4, z + 4.8, 0, 0.82);
  });

  for (let p = -56; p <= 56; p += 9.5) {
    addCityObject('tree', 1.54 + (Math.abs(p) % 3) * 0.14, p, -61.5, p, 0.98);
    addCityObject('tree', 1.54 + (Math.abs(p) % 3) * 0.14, p, 61.5, p, 0.98);
    addCityObject('tree', 1.54 + (Math.abs(p) % 3) * 0.14, -61.5, p, p, 0.98);
    addCityObject('tree', 1.54 + (Math.abs(p) % 3) * 0.14, 61.5, p, p, 0.98);
  }
}

function buildStageCanal() {
  // Canal embankment promenades (North z=-10.2, South z=+10.2) — super satisfying long lines!
  for (let x = -54; x <= 54; x += 5.5) {
    if (Math.abs(x) < 11 || Math.abs(Math.abs(x) - 38) < 6.5) continue;
    addCityObject('bollard', 0.46, x, -9.8, 0, 0.72);
    addCityObject('bollard', 0.46, x, 9.8, 0, 0.72);
    addCityObject('bench', 0.70, x, -19.5, 0, 0.84);
    addCityObject('bench', 0.70, x, 19.5, Math.PI, 0.84);
  }

  // Canal-side traffic convoys (4 moving cars per side!)
  [
    { fixed: -14, min: -56, max: 56, dir: 1 },
    { fixed: 14,  min: -56, max: 56, dir: -1 }
  ].forEach((lane) => {
    for (let g = 0; g < 2; g++) {
      for (let c = 0; c < 3; c++) {
        const x = -46 + g * 54 + c * 5.0;
        addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.62 : 1.44, x, lane.fixed, lane.dir > 0 ? 0 : Math.PI, 1.05, {
          type: 'lane', axis: 'x', min: lane.min, max: lane.max, dir: lane.dir, speed: 3.9
        });
      }
    }
  });

  // Parked cars neatly queued on the West & East Bridges (x = -38, +38)!
  [-38, 38].forEach((bx) => {
    for (let bz = -6; bz <= 6; bz += 4.0) {
      addCityObject('car', 1.46, bx + (bz === 0 ? -1.8 : 1.8), bz, Math.PI / 2, 1.06);
    }
  });

  // North & South Park Gardens (z = +-34)
  [-1, 1].forEach((sz) => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'umbrella' : 'planter', i % 2 === 0 ? 0.84 : 0.52, Math.cos(a) * 8.5, sz * 34 + Math.sin(a) * 6.5, a, 0.85);
    }
    addCityObject('bush', 0.88, -11, sz * 30, 0, 0.88);
    addCityObject('bush', 0.88, 11, sz * 30, 0, 0.88);
    addCityObject('tree', 1.50, -14, sz * 38, 0, 0.98);
    addCityObject('tree', 1.50, 14, sz * 38, 0, 0.98);
    addCityObject('kiosk', 1.04, 0, sz * 26, 0, 0.92);
    // Strolling people in both parks
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      addCityObject('person', 0.46, Math.cos(ang) * 5.2, sz * 34 + Math.sin(ang) * 5.2, ang, 0.85, {
        type: 'orbit', cx: 0, cz: sz * 34, r: 5.2, angle: ang, speed: sz * 0.34
      });
    }
  });

  // South Island West/East: Modernist Villas & Shops
  [
    ['house', 1.98, -28, 30], ['house', 2.18, -46, 30], ['arch', 2.25, -28, 46], ['midrise', 2.72, -46, 46],
    ['house', 2.02,  28, 30], ['house', 2.24,  46, 30], ['midrise', 2.65, 28, 46], ['tower', 3.45, 46, 46]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), 1.15);
    addCityObject('tree', 1.52, x + 5.2, z - 4.4, 0, 0.98);
  });

  // North Island West/East: Skyline Towers & Grand Canal Landmark!
  [
    ['midrise', 2.62, -28, -30], ['tower', 3.55, -46, -30], ['tower', 3.85, -28, -47], ['twin', 4.35, -46, -47],
    ['midrise', 2.68,  28, -30], ['tower', 3.65,  46, -30], ['landmark', 3.75, 28, -47], ['twin', 4.55, 46, -47]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), k === 'landmark' ? 2.1 : 1.25, null, { isLandmark: k === 'landmark' });
    addCityObject('planter', 0.54, x - 4.5, z + 5.0, 0, 0.78);
  });
}

function buildStageRing() {
  // STAGE 03: RING — Inverted Concentric Arena! Outer Parks -> Central Citadel!
  // 4 Outer Spawn Park Courtyards packed with immediate opening combos
  [[0, 46], [0, -46], [46, 0], [-46, 0]].forEach(([px, pz]) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'bollard' : 'cone', 0.44, px + Math.cos(a) * 5.0, pz + Math.sin(a) * 5.0, a, 0.75);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      addCityObject('bench', 0.68, px + Math.cos(a) * 7.8, pz + Math.sin(a) * 7.8, -a + Math.PI / 2, 0.84);
    }
  });

  // Outer lush park ring (r = 53): dense shrubs, planters, umbrellas, trees!
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const kind = i % 4 === 0 ? 'tree' : i % 4 === 1 ? 'bush' : i % 4 === 2 ? 'umbrella' : 'planter';
    const sz = kind === 'tree' ? 1.50 : kind === 'bush' ? 0.86 : kind === 'umbrella' ? 0.84 : 0.50;
    addCityObject(kind, sz, Math.cos(a) * 53.5, Math.sin(a) * 53.5, -a, 0.9);
  }

  // Outer ring road (r = 44): orbiting minimalist car convoys!
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addCityObject(i % 3 === 0 ? 'van' : 'car', i % 3 === 0 ? 1.62 : 1.44, Math.cos(a) * 44, Math.sin(a) * 44, -a, 1.05, {
      type: 'orbit', cx: 0, cz: 0, r: 44, angle: a, speed: 0.095
    });
  }

  // Mid ring (r = 33): Modernist Houses, Arches, Kiosks & Lamps
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.19;
    const kind = i % 4 === 0 ? 'arch' : i % 4 === 1 ? 'kiosk' : 'house';
    const sz = kind === 'kiosk' ? 1.06 : kind === 'arch' ? 2.18 : 2.02 + (i % 3) * 0.14;
    addCityObject(kind, sz, Math.cos(a) * 33.5, Math.sin(a) * 33.5, -a, 1.1);
    addCityObject('lamp', 0.74, Math.cos(a) * 26.5, Math.sin(a) * 26.5, -a, 0.82);
  }

  // Inner Citadel Ring (r = 13.5): High-rise Towers surrounding the Central Landmark!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'midrise' : 'tower', i % 2 === 0 ? 2.75 : 3.55, Math.cos(a) * 13.5, Math.sin(a) * 13.5, -a, 1.25);
  }
  // Grand Central Landmark Monument at (0, 0)!
  addCityObject('landmark', 4.15, 0, -33, Math.PI / 4, 2.4, null, { isLandmark: true });

  // Strolling figures along inner boulevard (r = 21)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addCityObject('person', 0.46, Math.cos(a) * 21, Math.sin(a) * 21, -a, 0.85, {
      type: 'orbit', cx: 0, cz: 0, r: 21, angle: a, speed: -0.18
    });
  }
}

function buildStageHill() {
  // STAGE 04: PARFAIT HILL — 3-Tiered Dessert Amphitheater with Ramps, Drop-offs & Jelly Jump Pads!
  // 2F Terraces (y = 2.8)
  addStagePlatform(-46, 46, -44, -20, 2.8, 0x9be88b, 0xd9924c, 0xfff8eb); // North Matcha Terrace
  addStagePlatform(-56, -26, -18, 24, 2.8, 0xfff1c9, 0xd9924c, 0xffc6d3); // West Vanilla Terrace
  addStagePlatform(26, 56, -18, 24, 2.8, 0xa4f4e1, 0xd9924c, 0xfff8eb);   // East Mint Terrace
  addStagePlatform(-20, 20, 34, 56, 2.8, 0xffdc85, 0xd9924c, 0xfff8eb);   // South Mango Overlook

  // 3F Summit Parfait Crown (y = 5.6)
  addStagePlatform(-18, 18, -58, -38, 5.6, 0xffacc5, 0xe09645, 0xfffdf5);

  // Caramel-Syrup Ramps connecting 1F <-> 2F <-> 3F
  addStageSlope(-7.5, 7.5, -20, -12.5, 2.8, 0, 'z', 0xf59e3d, 0xfff7e2); // Center-North 1F -> 2F
  addStageSlope(-26, -18, 9, 19, 2.8, 0, 'x', 0xf59e3d, 0xfff7e2);       // West 1F -> 2F
  addStageSlope(18, 26, 9, 19, 0, 2.8, 'x', 0xf59e3d, 0xfff7e2);         // East 1F -> 2F
  addStageSlope(-7.5, 7.5, 26.5, 34, 0, 2.8, 'z', 0xf59e3d, 0xfff7e2);   // South 1F -> 2F
  addStageSlope(-26, -18, -44, -37, 2.8, 5.6, 'x', 0xff7da4, 0xfff7e2);  // North-West 2F -> 3F
  addStageSlope(18, 26, -44, -37, 5.6, 2.8, 'x', 0xff7da4, 0xfff7e2);    // North-East 2F -> 3F

  // Bouncy Jelly Jump Pads (1F -> 2F & 2F -> 3F shortcuts!)
  addJumpPad(-15, -15, 2.1, -1.5, 19.5, -11.5, 0x3ef5c8);
  addJumpPad(15, -15, 2.1, 1.5, 19.5, -11.5, 0x3ef5c8);
  addJumpPad(0, -31, 2.2, 0, 20.5, -13.5, 0xffdf42);
  addJumpPad(-15, 29, 2.0, 4.0, 19.5, 10.5, 0x3ef5c8);
  addJumpPad(15, 29, 2.0, -4.0, 19.5, 10.5, 0x3ef5c8);
  addJumpPad(-38, 30, 2.0, 0, 19.5, -11.5, 0xff7da4);
  addJumpPad(38, 30, 2.0, 0, 19.5, -11.5, 0xff7da4);

  // 1F Lower Ring: Parfait Convoys & Quick Opening Snacks
  [
    { fixed: 21.5, min: -52, max: 52, dir: 1 },
    { fixed: 29.5, min: -52, max: 52, dir: -1 }
  ].forEach((lane) => {
    for (let g = 0; g < 2; g++) {
      for (let c = 0; c < 3; c++) {
        const x = -42 + g * 48 + c * 5.2;
        addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.58 : 1.40, x, lane.fixed, lane.dir > 0 ? 0 : Math.PI, 1.05, {
          type: 'lane', axis: 'x', min: lane.min, max: lane.max, dir: lane.dir, speed: 3.8
        });
      }
    }
  });

  // 1F South-West & South-East Dessert Gardens
  [-1, 1].forEach((sx) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'planter' : 'cone', i % 2 === 0 ? 0.56 : 0.46, sx * 38 + Math.cos(a) * 8.5, 45 + Math.sin(a) * 6.5, a, 0.82);
    }
    addCityObject('kiosk', 1.08, sx * 38, 45, 0, 0.96);
    addCityObject('tree', 1.48, sx * 48, 38, 0, 0.98);
    addCityObject('tree', 1.52, sx * 48, 52, 0, 0.98);
    addCityObject('house', 2.05, sx * 55, 44, 0, 1.12);
  });

  // 2F West & East Terraces (Medium growth zone: benches, kiosks, trees, houses, midrises)
  [-1, 1].forEach((sx) => {
    for (let z = -14; z <= 18; z += 8) {
      addCityObject(Math.abs(z) % 16 === 0 ? 'bench' : 'bush', Math.abs(z) % 16 === 0 ? 0.78 : 0.88, sx * 31, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0.88);
    }
    [
      ['kiosk', 1.06, 39, -12], ['tree', 1.48, 39, 0], ['house', 2.02, 39, 14],
      ['house', 2.18, 49, -10], ['midrise', 2.68, 49, 4], ['tower', 3.45, 49, 17]
    ].forEach(([k, s, x, z]) => addCityObject(k, s, sx * x, z, sx > 0 ? 0 : Math.PI, 1.12));
  });

  // 2F South Mango Overlook
  for (let x = -14; x <= 14; x += 7) {
    addCityObject('planter', 0.56, x, 38, 0, 0.82);
  }
  addCityObject('arch', 2.22, 0, 45, 0, 1.16);
  addCityObject('house', 2.08, -12, 48, 0.2, 1.12);
  addCityObject('house', 2.08, 12, 48, -0.2, 1.12);
  addCityObject('tree', 1.54, -15, 38, 0, 0.98);
  addCityObject('tree', 1.54, 15, 38, 0, 0.98);

  // 2F North Matcha Terrace (Rich mid-to-large zone framing the 3F Summit!)
  for (let x = -40; x <= 40; x += 8) {
    if (Math.abs(x) < 10) continue;
    addCityObject(Math.abs(x) % 16 === 0 ? 'kiosk' : 'bush', Math.abs(x) % 16 === 0 ? 1.08 : 0.86, x, -25, 0, 0.92);
  }
  [
    ['house', 2.06, -34, -33], ['midrise', 2.75, -40, -39], ['tree', 1.54, -30, -28],
    ['house', 2.06,  34, -33], ['midrise', 2.75,  40, -39], ['tree', 1.54,  30, -28],
    ['tower', 3.55, -52, -32], ['tower', 3.55, 52, -32], ['midrise', 2.88, -52, -48], ['midrise', 2.88, 52, -48]
  ].forEach(([k, s, x, z]) => addCityObject(k, s, x, z, 0, 1.18));

  // 3F Summit Parfait Crown (High-value king-of-the-hill summit!)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'cone' : 'bush', i % 2 === 0 ? 0.56 : 0.92, Math.cos(a) * 11, -48 + Math.sin(a) * 6.8, a, 1.15);
  }
  addCityObject('landmark', 3.75, 0, -49, Math.PI / 4, 2.3, null, { isLandmark: true });
  addCityObject('midrise', 2.65, -13, -52, 0, 1.25);
  addCityObject('midrise', 2.65, 13, -52, 0, 1.25);
}

function buildStagePinball() {
  // STAGE 05: POP PINBALL — Playful Retro-Pop Pinball Arena with Glowing Bumpers, Boost Lanes & Upper Launcher Deck!
  // Upper Pinball Launcher Deck (y = 2.6)
  addStagePlatform(-38, 38, -56, -34, 2.6, 0xfff5db, 0x156f8f, 0x5cf2ff);

  // Twin Shooter Ramps leading straight up to the Upper Deck
  addStageSlope(-36, -24, -34, -24, 2.6, 0, 'z', 0xff5e87, 0xfff5c0);
  addStageSlope(24, 36, -34, -24, 2.6, 0, 'z', 0xff5e87, 0xfff5c0);

  // Center Launch Jump Pad + South-Side Shooter Jump Pads
  addJumpPad(0, -24, 2.15, 0, 19.5, -16.2, 0xffe042);
  addJumpPad(-48, 34, 2.1, 0, 14.5, -16.0, 0x5cf2ff);
  addJumpPad(48, 34, 2.1, 0, 14.5, -16.0, 0x5cf2ff);

  // 7 Giant Glowing Star Pinball Bumpers (bounce slimes AND ricochet spiked bombs!)
  addPinballBumper(-15, -14, 2.8, 22.5, 0xff477e);
  addPinballBumper(15, -14, 2.8, 22.5, 0xffd23f);
  addPinballBumper(-17, 15, 2.8, 22.5, 0x2de6c5);
  addPinballBumper(17, 15, 2.8, 22.5, 0xa855f7);
  addPinballBumper(0, 27, 3.0, 23.5, 0xff477e);
  addPinballBumper(-33, 4, 2.6, 21.5, 0xffd23f);
  addPinballBumper(33, 4, 2.6, 21.5, 0x2de6c5);

  // 5 Glowing Turbo Chevron Boost Lanes
  addBoostPad(-48, -2, 4.4, 20, 0, -1, 26, 0x5cf2ff);  // West Shooter Lane (North)
  addBoostPad(48, -2, 4.4, 20, 0, -1, 26, 0x5cf2ff);   // East Shooter Lane (North)
  addBoostPad(0, -39, 5.2, 4.0, 0, 1, 25, 0xff477e);   // Upper Deck Dive Launcher (South!)
  addBoostPad(-24, 44, 11, 3.8, 1, 0, 24, 0xff5e87);   // South-West Flipper Lane (East)
  addBoostPad(24, 44, 11, 3.8, -1, 0, 24, 0xff5e87);   // South-East Flipper Lane (West)

  // Pinball Pegs & Orbiting Arcade Targets around the center bumper ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'cone' : 'bollard', i % 2 === 0 ? 0.50 : 0.54, Math.cos(a) * 21, 2 + Math.sin(a) * 21, -a, 0.92, {
      type: 'orbit', cx: 0, cz: 2, r: 21, angle: a, speed: 0.24
    });
  }

  // Toy Blocks, Dice & Mini Cars along the pinball alleys
  for (let z = -22; z <= 22; z += 7.5) {
    addCityObject('bollard', 0.48, -48, z, 0, 0.78);
    addCityObject('bollard', 0.48, 48, z, 0, 0.78);
  }
  [-1, 1].forEach((sx) => {
    for (let i = 0; i < 5; i++) {
      addCityObject(i % 2 === 0 ? 'planter' : 'bench', i % 2 === 0 ? 0.62 : 0.76, sx * (24 + i * 3.8), 35, 0, 0.88);
    }
    addCityObject('kiosk', 1.08, sx * 27, -14, 0, 0.98);
    addCityObject('kiosk', 1.08, sx * 27, 22, 0, 0.98);
    addCityObject('tree', 1.48, sx * 40, -18, 0, 1.02);
    addCityObject('tree', 1.48, sx * 40, 22, 0, 1.02);
    addCityObject('house', 2.08, sx * 57, -18, 0, 1.15);
    addCityObject('house', 2.18, sx * 57, 2, 0, 1.15);
    addCityObject('midrise', 2.68, sx * 57, 24, 0, 1.2);
    addCityObject('tower', 3.45, sx * 55, 48, 0, 1.26);
    addCityObject('house', 2.12, sx * 32, 54, 0, 1.14);
    addCityObject('car', 1.48, sx * 12, 44, sx > 0 ? Math.PI : 0, 1.06);
  });
  addCityObject('arch', 2.25, 0, 52, 0, 1.18);

  // Upper Deck Jackpot Plaza (y = 2.6): High-Value Towers, Bonus Pegs & Jackpot Landmark!
  for (let x = -30; x <= 30; x += 10) {
    if (Math.abs(x) < 8) continue;
    addCityObject('planter', 0.62, x, -40, 0, 0.92);
    addCityObject('house', 2.08, x, -50, 0, 1.16);
  }
  addCityObject('midrise', 2.75, -26, -46, 0, 1.22);
  addCityObject('midrise', 2.75, 26, -46, 0, 1.22);
  addCityObject('tower', 3.55, -50, -46, 0, 1.25);
  addCityObject('tower', 3.55, 50, -46, 0, 1.25);
  addCityObject('landmark', 3.85, 0, -50, Math.PI / 4, 2.35, null, { isLandmark: true });
}

// =========================================================================
// FIELD POWER-UP ITEMS (MAGNET / SURGE / RUSH) & 25S COMEBACK DROP
// =========================================================================
const itemsGroup = new THREE.Group();
scene.add(itemsGroup);
const fieldItems = []; // { mesh, ring, kind, x, y, z, phase, alive }
let itemSpawnTimer = 0;
let dropTriggered = false;

const ITEM_TYPES = [
  { kind: 'magnet', label: 'MAGNET', dur: 6.0 },
  { kind: 'surge',  label: 'SURGE',  dur: 5.0 },
  { kind: 'rush',   label: 'RUSH',   dur: 5.0 }
];

function getStageItemSpots() {
  if (currentStage === 'canal') {
    return [
      { x: -24, z: -14 }, { x: 24, z: -14 }, { x: -24, z: 14 }, { x: 24, z: 14 },
      { x: 0, z: -22 }, { x: 0, z: 22 }, { x: -38, z: 0 }, { x: 38, z: 0 }
    ];
  }
  if (currentStage === 'ring') {
    return [
      { x: 28, z: 28 }, { x: -28, z: 28 }, { x: 28, z: -28 }, { x: -28, z: -28 },
      { x: 0, z: 25 }, { x: 0, z: -25 }, { x: 25, z: 0 }, { x: -25, z: 0 }
    ];
  }
  if (currentStage === 'hill') {
    return [
      { x: -36, z: 4 }, { x: 36, z: 4 }, { x: -28, z: -28 }, { x: 28, z: -28 },
      { x: 0, z: -43 }, { x: 0, z: 42 }, { x: -24, z: 36 }, { x: 24, z: 36 }
    ];
  }
  if (currentStage === 'pinball') {
    return [
      { x: -24, z: 0 }, { x: 24, z: 0 }, { x: 0, z: -44 }, { x: -24, z: -44 },
      { x: 24, z: -44 }, { x: -26, z: 28 }, { x: 26, z: 28 }, { x: 0, z: 38 }
    ];
  }
  return [
    { x: -22, z: 0 }, { x: 22, z: 0 }, { x: 0, z: -22 }, { x: 0, z: 22 },
    { x: 28, z: 28 }, { x: -28, z: 28 }, { x: -28, z: -28 }, { x: 28, z: -28 }
  ];
}

function clearFieldItems() {
  for (let i = 0; i < fieldItems.length; i++) {
    itemsGroup.remove(fieldItems[i].group);
  }
  fieldItems.length = 0;
}

function spawnFieldItem(forcedKind = null, forcedPos = null) {
  if (fieldItems.length >= 3) return;
  const spots = getStageItemSpots();
  let chosen = forcedPos || spots[Math.floor(Math.random() * spots.length)];
  if (!forcedPos) {
    for (let tries = 0; tries < 8; tries++) {
      const cand = spots[Math.floor(Math.random() * spots.length)];
      const occupied = fieldItems.some((it) => Math.hypot(it.x - cand.x, it.z - cand.z) < 10);
      if (!occupied) { chosen = cand; break; }
    }
  }

  const def = forcedKind
    ? ITEM_TYPES.find((t) => t.kind === forcedKind)
    : ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];

  const group = new THREE.Group();

  const crystal = def.kind==='rush'? new THREE.Mesh(star,MATS.rush):
    def.kind==='surge'?new THREE.Mesh(GEOS.sphere,MATS.itemInk):new THREE.Mesh(GEOS.octa,MATS.itemTeal);
  crystal.scale.set(.98, 1.16, .98);
  crystal.position.y = 1.75;
  crystal.castShadow = true;
  group.add(crystal);

  // Subtle architectural vertical light spire for effortless long-range readability
  const beam=new THREE.Mesh(GEOS.cylLow,beamMaterial);
  beam.scale.set(0.32, 4.6, 0.32);
  beam.position.y = 2.3;
  group.add(beam);

  const ring = new THREE.Mesh(GEOS.itemRing, MATS.itemRingMat);
  ring.position.y = 0.05;
  ring.scale.setScalar(1.45);
  group.add(ring);

  const baseY = getSurfaceHeight(chosen.x, chosen.z);
  group.position.set(chosen.x, baseY, chosen.z);
  itemsGroup.add(group);

  fieldItems.push({
    group,
    crystal,
    ring,
    kind: def.kind,
    label: def.label,
    dur: def.kind==='magnet'?difficulty.duration:def.dur,
    x: chosen.x,
    y: baseY,
    z: chosen.z,
    phase: Math.random() * Math.PI * 2,
    alive: true
  });
}

function spawnBomb(showPulse = false) {
  const spots = getStageItemSpots().filter((s) => isCanalDry(s.x, s.z, 1.3));
  const pool = spots.length ? spots : [{ x: 0, z: 22 }, { x: 0, z: -22 }, { x: 22, z: 0 }];
  const order = pool.slice().sort(() => Math.random() - 0.5);

  let chosen = order[0];
  let bestClearance = -1;
  for (let i = 0; i < order.length; i++) {
    const cand = order[i];
    let minBombD = Infinity;
    for (let o = 0; o < objects.length; o++) {
      if (objects[o].alive && objects[o].isBomb) {
        const d = Math.hypot(objects[o].x - cand.x, objects[o].z - cand.z);
        if (d < minBombD) minBombD = d;
      }
    }
    let minItemD = Infinity;
    for (let f = 0; f < fieldItems.length; f++) {
      const d = Math.hypot(fieldItems[f].x - cand.x, fieldItems[f].z - cand.z);
      if (d < minItemD) minItemD = d;
    }
    let minEntD = Infinity;
    for (let e = 0; e < entities.length; e++) {
      if (!entities[e].alive) continue;
      const d = Math.hypot(entities[e].x - cand.x, entities[e].z - cand.z);
      if (d < minEntD) minEntD = d;
    }
    if (minBombD >= 12 && minItemD >= 7 && minEntD >= 10) {
      chosen = cand;
      break;
    }
    const clearance = Math.min(minBombD, minEntD * 1.1, minItemD * 1.4);
    if (clearance > bestClearance) {
      bestClearance = clearance;
      chosen = cand;
    }
  }

  const pos = clampToDryLand(chosen.x, chosen.z, 1.3);
  const bomb = addCityObject('bomb', 1.15, pos.x, pos.z, Math.random() * Math.PI * 2, 1.0, null, { isBomb: true });
  bomb.visualState = 99;
  if (showPulse) {
    spawnPulse(pos.x, pos.z, 1.9, 0xff2e54, 0.42, bomb.y);
  }
  return bomb;
}

function detonateBomb(obj, ent) {
  if (!obj.alive) return;
  const bx = obj.x;
  const by = obj.y || 0;
  const bz = obj.z;

  obj.alive = false;
  gridRemove(obj);
  worldGroup.remove(obj.group);
  const idx = objects.indexOf(obj);
  if (idx !== -1) objects.splice(idx, 1);
  bombRespawnTimers.push(BOMB_RESPAWN_DELAY);

  emitParticles(bx, bz, 18, 2.4, MATS.particleBomb, 1.35, by);
  spawnPulse(bx, bz, Math.max(2.6, ent.effectiveRadius * 1.15), 0xff2e54, 0.52, by);
  camShake = Math.max(camShake, 0.65);
  sound.playBombPop();

  ent.targetRadius = Math.max(START_RADIUS * 1.15, ent.targetRadius * 0.78);
  ent.bounceVel = -2.2;
  if (ent.isPlayer) {
    comboCount = 0;
    comboTimer = 0;
    comboBadge.classList.remove('show', 'fever');
    showEventToast('!', 'BOMB POP!', true);
    fxTimer = Math.max(fxTimer, 0.35);
    screenFx.classList.add('active');
  }

  const baseAng = Math.random() * Math.PI * 2;
  for (let i = 0; i < 6; i++) {
    const a = baseAng + (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
    const spreadDist = 5.4 + Math.random() * 2.8 + ent.effectiveRadius * 0.42;
    const target = clampToDryLand(bx + Math.cos(a) * spreadDist, bz + Math.sin(a) * spreadDist, 1.1, bx, bz);
    const endY = getSurfaceHeight(target.x, target.z);
    const orb = addCityObject('feastorb', 0.95, bx, bz, a, 2.6, null, {
      isDrop: true,
      baseY: endY,
      startY: 1.25,
      flyDur: 0.56 + i * 0.04,
      flyStartY: by,
      flyEndX: target.x,
      flyEndY: endY,
      flyEndZ: target.z,
      flyArcH: 6.4 + (i % 2) * 1.8
    });
    orb.visualState = 99;
  }
}

function triggerComebackDrop() {
  dropTriggered = true;
  // Pick an open plaza spot depending on stage (biased toward underdog player in 3rd/4th!)
  let dropCenter =
    currentStage === 'canal'   ? { x: 0, z: 0 } :
    currentStage === 'ring'    ? { x: 0, z: 25 } :
    currentStage === 'hill'    ? { x: 0, z: -28 } :
    currentStage === 'pinball' ? { x: 0, z: -44 } :
                                 { x: 0, z: 0 };

  const player = entities[0];
  if (gameMode !== 'solo' && player && rankOf(player, entities) >= 2) {
    const leader = entities.find((e) => rankOf(e, entities) === 0) || entities[1];
    const candidates = getStageItemSpots().filter((s) => isCanalDry(s.x, s.z, 1.5));
    let bestSpot = null;
    let bestScore = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const s = candidates[i];
      const dPlayer = Math.hypot(s.x - player.x, s.z - player.z);
      const dLeader = leader ? Math.hypot(s.x - leader.x, s.z - leader.z) : 0;
      const score = dLeader - dPlayer * 1.15;
      if (score > bestScore) {
        bestScore = score;
        bestSpot = s;
      }
    }
    if (bestSpot) dropCenter = bestSpot;
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pos = clampToDryLand(
      dropCenter.x + Math.cos(a) * 4.4,
      dropCenter.z + Math.sin(a) * 4.4,
      1.1,
      dropCenter.x,
      dropCenter.z
    );
    // Small edible size (1.12) with 3.4x massive growth value!
    const obj = addCityObject('dropcube', 1.12, pos.x, pos.z, a, 3.4, null, { isDrop: true, startY: 22 + i * 2.2 });
    obj.visualState = 99;
    for (let p = 0; p < obj.parts.length; p++) {
      obj.parts[p].mesh.material = obj.parts[p].role === 'dropcap' ? MATS.dropCap : MATS.dropTeal;
    }
  }

  sound.playDropImpact();
  spawnPulse(dropCenter.x, dropCenter.z, 3.5, COLORS.accent, 0.38, getSurfaceHeight(dropCenter.x, dropCenter.z));
  showEventToast('◆', 'BONUS DROP', false);
  camShake = Math.max(camShake, 0.35);
}

// =========================================================================
// ENTITIES (PLAYER + 3 CPU RIVALS + LEADER CROWN + SURGE SUPPORT)
// =========================================================================
const entitiesGroup = new THREE.Group();
scene.add(entitiesGroup);

const entities = [];
const pulses = [];

function spawnPulse(x, z, startRadius, colorHex = COLORS.accent, dur = 0.38, baseY = 0) {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.7,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(GEOS.pulseRing, mat);
  mesh.position.set(x, baseY + 0.055, z);
  mesh.scale.setScalar(startRadius);
  entitiesGroup.add(mesh);
  pulses.push({ mesh, mat, t: 0, dur, startRadius });
}

function createEntity(id, name, isPlayer, startX, startZ, aiProfile = null) {
  const group = new THREE.Group();

  const animate=createJelly(group,entities.length,currentStage==='ring');
  // Subtle leader crown double-ring
  const crownRing = new THREE.Mesh(GEOS.crownRing, MATS.crownTeal);
  crownRing.position.y = 0.034;
  crownRing.visible = false;
  group.add(crownRing);

  // Golden Time tall leader beacon pillar
  const leaderBeam = new THREE.Mesh(GEOS.cylLow, MATS.leaderBeam);
  leaderBeam.scale.set(0.22, 9.5, 0.22);
  leaderBeam.position.y = 4.75;
  leaderBeam.visible = false;
  group.add(leaderBeam);

  // Fever / Buff aura ring (player)
  let aura = null, auraMat = null;
  if (isPlayer) {
    auraMat = new THREE.MeshBasicMaterial({
      color: COLORS.accent,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    aura = new THREE.Mesh(GEOS.pulseRing, auraMat);
    aura.position.y = 0.03;
    aura.scale.setScalar(1.22);
    group.add(aura);
  }

  const startY = getSurfaceHeight(startX, startZ);
  group.position.set(startX, startY, startZ);
  group.scale.setScalar(START_RADIUS);
  entitiesGroup.add(group);

  return {
    id,
    name,
    isPlayer,
    group,
    animate,cityCount:0,
    crownRing,
    leaderBeam,
    aura,
    auraMat,
    x: startX,
    y: startY,
    z: startZ,
    vx: 0,
    vy: 0,
    vz: 0,
    groundY: startY,
    airMaxY: startY,
    bumperCooldown: 0,
    boostTimer: 0,
    bumperStreak: 0,
    bumperStreakTimer: 0,
    radius: START_RADIUS,
    targetRadius: START_RADIUS,
    effectiveRadius: START_RADIUS,
    maxRadius: START_RADIUS,
    bounceScale: 1,
    bounceVel: 0,
    eatenCount: 0,
    alive: true,
    respawnTimer: 0,
    invulnTimer: 0,
    pullTimer: 0,
    shrinkAnim: 0,
    swallowTarget: null,
    buffKind: null,    // 'magnet' | 'surge' | 'rush'
    buffTimer: 0,
    buffDur: 1,
    isLeader: false,
    aiDirX: 0,
    aiDirZ: 0,
    aiDecisionTimer: 0,
    aiTargetObj: null,
    aiProfile: aiProfile || { speedMult: 1, decisionDelay: 0.4, aggro: 0 }
  };
}

function getStageSpawns() {

  return [{x:0,z:3.1},{x:3.46,z:-3.05},{x:-3.67,z:-1.04},{x:3.91,z:3.1}];
}

function initEntities() {
  for(const e of entities){
    entitiesGroup.remove(e.group);
    e.group.traverse(node=>{
      if(node.material && node.material!==MATS.crownTeal && node.material!==MATS.leaderBeam)node.material.dispose();
    });
  }
  entities.length = 0;

  const sp = getStageSpawns();
  entities.push(createEntity('you', 'YOU', true, sp[0].x, sp[0].z));

  if (gameMode !== 'solo') {
    entities.push(createEntity('cpu1', 'Peach', false, sp[1].x, sp[1].z, { speedMult: 0.72, decisionDelay: 0.95, aggro: 0.35 }));
    entities.push(createEntity('cpu2', 'Grape', false, sp[2].x, sp[2].z, { speedMult: 0.80, decisionDelay: 0.75, aggro: 0.55 }));
    entities.push(createEntity('cpu3', 'Lemon', false, sp[3].x, sp[3].z, { speedMult: 0.86, decisionDelay: 0.62, aggro: 0.75 }));
  }
}

// =========================================================================
// STAGE TERRAIN COLLISION (Canal Bridges + 3D Elevation, Slopes & Gravity!)
// =========================================================================
function triggerLandingFx(ent, dropH, groundY) {
  ent.bounceVel = -Math.min(2.8, 1.35 + dropH * 0.28);
  spawnPulse(ent.x, ent.z, ent.effectiveRadius * 1.15, ent.isPlayer ? COLORS.accent : COLORS.inkMid, 0.36, groundY);
  emitParticles(ent.x, ent.z, 7, 1.25, MATS.particleTeal, 0.85, groundY);
  if (ent.isPlayer) {
    sound.playLand(dropH);
    camShake = Math.max(camShake, Math.min(0.28, dropH * 0.055));
  }
}

function resolveStageTerrain(ent, prevX = ent.x, prevZ = ent.z, dt = 1 / 60) {
  if (currentStage === 'canal') {
    // Canal water band: z in [-8, 8], EXCEPT on the 3 bridges:
    // Center bridge: |x| <= 10.6, West bridge: |x + 38| <= 5.6, East bridge: |x - 38| <= 5.6
    const onCenter = Math.abs(ent.x) <= 10.6;
    const onWest = Math.abs(ent.x + 38) <= 5.6;
    const onEast = Math.abs(ent.x - 38) <= 5.6;
    if (!onCenter && !onWest && !onEast) {
      const waterHalf = 8.0 + ent.effectiveRadius * 0.85;
      if (Math.abs(ent.z) < waterHalf) {
        if (ent.z >= 0) {
          ent.z = waterHalf;
          if (ent.vz < 0) ent.vz = 0;
        } else {
          ent.z = -waterHalf;
          if (ent.vz > 0) ent.vz = 0;
        }
      }
    }
    return;
  }

  if (stagePlatforms.length === 0 && stageSlopes.length === 0) {
    ent.y = 0;
    ent.vy = 0;
    ent.groundY = 0;
    ent.airMaxY = 0;
    return;
  }

  // Block walking horizontally up sheer ledges (> 0.72 higher than feet), allowing smooth wall-slide!
  const maxStepUp = 0.74;
  const hTarget = getSurfaceHeight(ent.x, ent.z);
  if (hTarget > ent.y + maxStepUp) {
    const hSlideX = getSurfaceHeight(ent.x, prevZ);
    const hSlideZ = getSurfaceHeight(prevX, ent.z);
    if (hSlideX <= ent.y + maxStepUp) {
      ent.z = prevZ;
      ent.vz = 0;
    } else if (hSlideZ <= ent.y + maxStepUp) {
      ent.x = prevX;
      ent.vx = 0;
    } else {
      ent.x = prevX;
      ent.z = prevZ;
      ent.vx *= 0.2;
      ent.vz *= 0.2;
    }
  }

  const gY = getSurfaceHeight(ent.x, ent.z);
  ent.groundY = gY;

  if (ent.y <= gY + 0.16 && ent.vy <= 0) {
    const slopeDelta = gY - ent.y;
    if (slopeDelta > 0.015) {
      // Gentle uphill resistance
      ent.vx *= 0.965;
      ent.vz *= 0.965;
    } else if (slopeDelta < -0.015) {
      // Fun downhill slide acceleration
      ent.vx *= 1.032;
      ent.vz *= 1.032;
    }
    if (ent.airMaxY - gY > 1.05) {
      triggerLandingFx(ent, ent.airMaxY - gY, gY);
    }
    ent.y = gY;
    ent.vy = 0;
    ent.airMaxY = gY;
  } else {
    // Airborne (jumping from pad or diving off a terrace!)
    ent.vy -= 38 * dt;
    ent.y += ent.vy * dt;
    if (ent.y > ent.airMaxY) ent.airMaxY = ent.y;
    if (ent.y <= gY) {
      const dropH = ent.airMaxY - gY;
      ent.y = gY;
      ent.vy = 0;
      ent.airMaxY = gY;
      if (dropH > 0.95) {
        triggerLandingFx(ent, dropH, gY);
      }
    }
  }
}

function resolveStageGimmicks(ent, dt) {
  if (ent.bumperCooldown > 0) ent.bumperCooldown = Math.max(0, ent.bumperCooldown - dt);
  if (ent.boostTimer > 0) ent.boostTimer = Math.max(0, ent.boostTimer - dt);
  if (ent.bumperStreakTimer > 0) {
    ent.bumperStreakTimer -= dt;
    if (ent.bumperStreakTimer <= 0) ent.bumperStreak = 0;
  }

  // 1. Jelly Jump Pads
  for (let i = 0; i < stageJumpPads.length; i++) {
    const pad = stageJumpPads[i];
    if (Math.abs(ent.y - pad.y) > 1.15 || ent.vy > 2.5) continue;
    const d = Math.hypot(ent.x - pad.x, ent.z - pad.z);
    if (d < pad.r + ent.effectiveRadius * 0.42) {
      ent.vx = pad.vx;
      ent.vz = pad.vz;
      ent.vy = pad.vy;
      ent.y = Math.max(ent.y, pad.y) + 0.28;
      ent.airMaxY = ent.y;
      ent.bounceVel = 2.6;
      pad.bounceAnim = 1.0;
      spawnPulse(pad.x, pad.z, pad.r * 1.45, 0x3ef5c8, 0.42, pad.y);
      emitParticles(pad.x, pad.z, 9, 1.5, MATS.particleTeal, 1.0, pad.y);
      if (ent.isPlayer) {
        sound.playJumpPad();
        camShake = Math.max(camShake, 0.18);
      }
    }
  }

  // 2. Pinball Star Bumpers
  for (let i = 0; i < stageBumpers.length; i++) {
    const b = stageBumpers[i];
    if (Math.abs(ent.y - b.y) > 2.2) continue;
    const dx = ent.x - b.x;
    const dz = ent.z - b.z;
    const minSep = ent.effectiveRadius * 0.90 + b.r;
    const dSq = dx * dx + dz * dz;
    if (dSq < minSep * minSep) {
      const dist = Math.sqrt(dSq) || 0.001;
      const nx = dx / dist;
      const nz = dz / dist;
      ent.x = b.x + nx * (minSep + 0.08);
      ent.z = b.z + nz * (minSep + 0.08);
      ent.vx = nx * b.power;
      ent.vz = nz * b.power;
      ent.bounceVel = 2.5;
      b.hitAnim = 1.0;
      if (ent.bumperCooldown <= 0) {
        ent.bumperCooldown = 0.22;
        ent.bumperStreak = (ent.bumperStreak || 0) + 1;
        ent.bumperStreakTimer = 1.8;
        applyGrowth(ent, 0.14);
        spawnPulse(b.x, b.z, b.r * 1.45, b.color, 0.36, b.y);
        emitParticles(b.x + nx * b.r, b.z + nz * b.r, 8, 1.8, MATS.particlePaper, 0.95, b.y + 0.6);
        if (ent.isPlayer) {
          sound.playBumper(ent.bumperStreak);
          camShake = Math.max(camShake, 0.24);
          if (comboCount > 0) comboTimer = Math.max(comboTimer, 1.8);
        }
      }
    }
  }

  // 3. Turbo Chevron Boost Lanes
  for (let i = 0; i < stageBoostPads.length; i++) {
    const pad = stageBoostPads[i];
    if (Math.abs(ent.y - pad.y) > 1.2) continue;
    if (Math.abs(ent.x - pad.x) < pad.halfW && Math.abs(ent.z - pad.z) < pad.halfD) {
      ent.boostTimer = 0.22;
      const proj = ent.vx * pad.dirX + ent.vz * pad.dirZ;
      if (proj < pad.boostSpeed) {
        const add = Math.min(pad.boostSpeed - proj, 120 * dt);
        ent.vx += pad.dirX * add;
        ent.vz += pad.dirZ * add;
      }
      if (ent.isPlayer) {
        sound.playBoostPad();
        if (Math.random() < 0.3) {
          emitParticles(ent.x, ent.z, 2, 0.9, MATS.particleTeal, 0.65, ent.y);
        }
      }
    }
  }
}

// =========================================================================
// INPUT: SHORT-THROW FLOATING VIRTUAL JOYSTICK + WASD / ARROWS
// =========================================================================
const input = {
  joyActive: false,
  pointerId: null,
  originX: 0,
  originY: 0,
  joyX: 0,
  joyY: 0,
  keys: new Set()
};
const JOY_MAX_R = 34;

function updateJoystickVisual(dx, dy) {
  joystickEl.style.transform = `translate3d(${input.originX}px, ${input.originY}px, 0)`;
  joystickKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
}

function handlePointerDown(e) {
  if (gameState !== 'playing') return;
  if (e.target.closest('button')) return;
  sound.unlock();
  if (input.joyActive) return;

  if(e.target.hasPointerCapture && !e.target.hasPointerCapture(e.pointerId))e.target.setPointerCapture(e.pointerId);
  input.joyActive = true;
  input.pointerId = e.pointerId;
  input.originX = e.clientX;
  input.originY = e.clientY;
  input.joyX = 0;
  input.joyY = 0;
  joystickEl.classList.add('visible');
  updateJoystickVisual(0, 0);
}

function handlePointerMove(e) {
  if (!input.joyActive || e.pointerId !== input.pointerId) return;
  const dx = e.clientX - input.originX;
  const dy = e.clientY - input.originY;
  const dist = Math.hypot(dx, dy);

  if (dist > JOY_MAX_R) {
    const nx = dx / dist;
    const ny = dy / dist;
    if (dist > JOY_MAX_R * 1.25) {
      input.originX = e.clientX - nx * JOY_MAX_R * 1.25;
      input.originY = e.clientY - ny * JOY_MAX_R * 1.25;
    }
    input.joyX = nx;
    input.joyY = ny;
    updateJoystickVisual(nx * JOY_MAX_R, ny * JOY_MAX_R);
  } else if (dist > 3) {
    input.joyX = dx / JOY_MAX_R;
    input.joyY = dy / JOY_MAX_R;
    updateJoystickVisual(dx, dy);
  } else {
    input.joyX = 0;
    input.joyY = 0;
    updateJoystickVisual(0, 0);
  }
}

function handlePointerEnd(e) {
  if (!input.joyActive || e.pointerId !== input.pointerId) return;
  input.joyActive = false;
  input.pointerId = null;
  input.joyX = 0;
  input.joyY = 0;
  joystickEl.classList.remove('visible');
}

const domEl = renderer.domElement;
domEl.addEventListener('pointerdown', handlePointerDown);
window.addEventListener('pointermove', handlePointerMove, { passive: true });
window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);
domEl.addEventListener('touchstart', (e) => { if (gameState === 'playing') e.preventDefault(); }, { passive: false });
domEl.addEventListener('touchmove', (e) => { if (gameState === 'playing') e.preventDefault(); }, { passive: false });

window.addEventListener('keydown', (e) => {
  if(gameState!=='playing')return;
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(code)) {
    sound.unlock();
    input.keys.add(code);
    if (gameState === 'playing') e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => input.keys.delete(e.code));
window.addEventListener('blur', () => {
  input.keys.clear();
  input.joyActive = false;
  input.joyX = 0;
  input.joyY = 0;
  joystickEl.classList.remove('visible');
});

function getPlayerInputDir() {
  let ix = 0, iz = 0;
  if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) ix -= 1;
  if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) ix += 1;
  if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) iz -= 1;
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) iz += 1;
  if (ix !== 0 || iz !== 0) {
    const len = Math.hypot(ix, iz);
    return { x: ix / len, z: iz / len, mag: 1 };
  }
  if (input.joyActive) {
    return { x: input.joyX, z: input.joyY, mag: Math.min(1, Math.hypot(input.joyX, input.joyY)) };
  }
  return { x: 0, z: 0, mag: 0 };
}

// =========================================================================
// GAME STATE, MODES, STAGES & EVENT TOASTS
// =========================================================================
let gameState = 'menu';
let gameMode = 'versus';    // 'solo' | 'versus' | 'onelife'
let currentStage = 'plaza'; // 'plaza' | 'canal' | 'ring' | 'hill' | 'pinball'
let timeLeft = MATCH_DURATION;
let elapsedMatch = 0;
let lastWholeSec = MATCH_DURATION;
let comboCount = 0;
let maxCombo = 0;
let comboTimer = 0;
let camShake = 0;
let fxTimer = 0;
let hudSyncTimer = 0;
let currentTierLevel = 1;
let eventToastTimer = 0;
let goldenTimeTriggered = false;
let goldenBlend = 0;

const TIER_MILESTONES = [
  { r: 2.10, label: 'LV 2' },
  { r: 3.10, label: 'LV 3' },
  { r: 4.50, label: 'LV 4' },
  { r: 6.30, label: 'LV 5' }
];

const camState = { x: 0, z: 0, y: 19, targetY: 0, back: 14, fogNear: 30, fogFar: 84 };

function showEventToast(icon, text, dark = false) {
  eventToastIcon.textContent = icon;
  eventToastVal.textContent = text;
  eventToast.classList.toggle('dark', dark);
  eventToast.classList.add('show');
  eventToastTimer = 1.9;
}


function clearInput(){
  input.keys.clear();
  input.pointerId=null;
  input.joyActive=false;
  input.joyX=input.joyY=0;
  joystickEl.classList.remove('visible');
}

function screens(state){
  gameState=state;
  clearInput();
  for(const [el,key] of [[hud,'playing'],[startOverlay,'menu'],[resultOverlay,'result']]){
    const hide=key!==state;
    el.inert=hide;
    el.classList.toggle('hidden',hide);
  }
  hint.classList.toggle('on',state==='playing');
  screenFx.classList.remove('active');
  for(const m of [markerThreatEl,markerPreyEl,markerDropEl])m.classList.remove('show');
  threatGlowEl.style.opacity='0';
}

function startMatch(){
  if(!['menu','result'].includes(gameState))return;
  sound.unlock();
  gameMode=options.mode;
  currentStage=options.stage;
  difficulty=levels[options.level];
  renderer.shadowMap.enabled=!options.low;
  shadowPlane.visible=!options.low;
  onResize();
  screens('playing');
  domEl.tabIndex=-1;
  domEl.focus({preventScroll:true});
  timeLeft = MATCH_DURATION;
  elapsedMatch = 0;
  lastWholeSec = MATCH_DURATION;
  comboCount = 0;
  maxCombo = 0;
  comboTimer = 0;
  camShake = 0;
  fxTimer = 0;
  currentTierLevel = 1;
  eventToastTimer = 0;
  itemSpawnTimer = 4.0; // First field item appears quickly at ~4s
  dropTriggered = false;
  goldenTimeTriggered = false;
  goldenBlend = 0;

  for (let i = 0; i < pulses.length; i++) {
    entitiesGroup.remove(pulses[i].mesh);
    pulses[i].mat.dispose();
  }
  pulses.length = 0;

  for (let i = 0; i < particles.length; i++) {
    particles[i].active = false;
    particles[i].mesh.visible = false;
  }

  clearFieldItems();
  buildStage(currentStage);
  initEntities();

  spawnFieldItem('magnet',{x:0,z:-2.8});
  spawnFieldItem('rush');
  spawnFieldItem('surge');
  for (let b = 0; b < BOMB_COUNT; b++) spawnBomb(false);
  updateObjectVisualStates(START_RADIUS, true);

  const p = entities[0];
  camState.x = p.x;
  camState.z = p.z-3.3;
  camState.y = 18;
  camState.targetY = p.y;
  camState.back = 18;

  const isSolo = gameMode === 'solo';
  badgeIconCrown.style.display = isSolo ? 'none' : 'block';
  badgeIconPct.style.display = isSolo ? 'block' : 'none';
  miniStandings.classList.toggle('hidden', isSolo);

  startOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  hud.classList.remove('hidden');
  timerBox.classList.remove('urgent', 'pulse');
  timerVal.textContent = String(MATCH_DURATION);
  comboBadge.classList.remove('show', 'fever');
  eventToast.classList.remove('show');
  buffPill.classList.remove('show');
  respawnIndicator.classList.remove('show');
  screenFx.classList.remove('active');
  threatGlowEl.style.opacity = '0';
  markerThreatEl.classList.remove('show');
  markerPreyEl.classList.remove('show');
  markerDropEl.classList.remove('show');
  sound.setBgmMuted(!options.bgm);
  sound.setSfxMuted(!options.sfx);
  sound.setFeverMix(false);
  sound.startBGM(currentStage);
  updateHUD(true);

  advance(0,0,performance.now());
  revealPlayer(objects,entities[0],camera);
  renderer.render(scene,camera);
  lastTime=null;
}

playBtn.addEventListener('click', startMatch);
replayBtn.addEventListener('click', startMatch);

function finishMatch(reasonTag) {
  if (gameState === 'result') return;
  screens('result');
  sound.setFeverMix(false);
  sound.setThreatIntensity(0);

  const player = entities[0];
  const clearedPct = Math.min(100, Math.round((player.cityCount / Math.max(1, initialTotalObjects)) * 100));

  resultTag.classList.remove('win', 'lose');

  if (gameMode === 'solo') {
    const grade = clearedPct >= 70 ? 'S' : clearedPct >= 45 ? 'A' : clearedPct >= 25 ? 'B' : 'C';
    resultRank.textContent = clearedPct + '%';
    resultRank.classList.toggle('win', clearedPct >= 45);
    resultTag.textContent = 'RANK ' + grade;
    resultTag.classList.add(clearedPct >= 45 ? 'win' : 'lose');
    statSize.textContent = player.maxRadius.toFixed(1);
    statMidLabel.textContent = '食べた数';
    statEaten.textContent = String(player.eatenCount);
    statCombo.textContent = '×' + maxCombo;
    resultBoard.classList.add('hidden');
    sound.playFinish(clearedPct >= 45);
  } else {
    const isEliminated = reasonTag === 'EATEN';
    const sorted = [...entities].sort((a, b) => b.radius - a.radius);
    const myRankIdx = rankOf(player, sorted);
    const isWin = !isEliminated && myRankIdx === 0;

    resultRank.textContent = isEliminated ? 'OUT' : (RANK_LABELS[myRankIdx] || '4TH');
    resultRank.classList.toggle('win', isWin);
    resultTag.textContent = isEliminated ? 'DEFEAT' : isWin ? 'WIN' : 'LOSE';
    resultTag.classList.add(isWin ? 'win' : 'lose');

    statSize.textContent = player.maxRadius.toFixed(1);
    statMidLabel.textContent = '食べた数';
    statEaten.textContent = String(player.eatenCount);
    statCombo.textContent = '×' + maxCombo;

    resultBoard.classList.remove('hidden');
    resultBoard.innerHTML = '';
    sorted.forEach((ent, idx) => {
      const row = document.createElement('div');
      row.className = 'board-row' + (ent.isPlayer ? ' me' : '');
      row.innerHTML = `
        <span class="board-pos">${RANK_LABELS[rankOf(ent,sorted)]}</span>
        <span class="board-name"><i style="background:${flavors[entities.indexOf(ent)]}"></i>${ent.name}</span>
        <span class="board-score">Ø ${ent.radius.toFixed(1)}</span>
      `;
      resultBoard.appendChild(row);
    });
    sound.playFinish(isWin);
  }

  replayBtn.focus({preventScroll:true});
}
function updateObjectVisualStates(effectiveRadius, immediate = false) {
  const edibleThresh = effectiveRadius * EAT_RATIO;
  const nearThresh = effectiveRadius * NEAR_RATIO;
  const primeLower = effectiveRadius * 0.46;

  for (let i = 0; i < objects.length; i++) {
    const obj = objects[i];
    if (!obj.alive || obj.swallowing || obj.isDrop || obj.isBomb) continue;

    let nextState = 0;
    if (obj.size < edibleThresh) nextState = obj.size >= primeLower ? 3 : 2;
    else if (obj.size < nearThresh) nextState = 1;

    if (nextState !== obj.visualState) {
      const newlyEdible = obj.visualState < 2 && nextState >= 2;
      obj.visualState = nextState;
      if (!immediate && newlyEdible) obj.hopTimer = 0.3;

    }
  }
}

// =========================================================================
// GROWTH, ITEMS, BOUNTY & RIVAL SWALLOW
// =========================================================================
function applyGrowth(entity, massGain) {
  const earlyBoost = entity.targetRadius < 2.6 ? 1.55 : entity.targetRadius < 4.5 ? 1.18 : 0.92;
  const roleMult = entity.isPlayer ? 1.0 : 0.56;
  const scaleDamp = 1 / (1 + entity.targetRadius * 0.048);
  const goldenMult = (goldenTimeTriggered && gameMode !== 'solo') ? 1.75 : 1.0;
  const nextR = Math.sqrt(entity.targetRadius * entity.targetRadius + massGain * 0.72 * earlyBoost * roleMult * scaleDamp * goldenMult);
  entity.targetRadius = Math.min(MAX_RADIUS, nextR);
  if (entity.targetRadius > entity.maxRadius) entity.maxRadius = entity.targetRadius;
  entity.bite=1;
  entity.eatenCount += 1;
  entity.bounceVel = Math.min(2.2, entity.bounceVel + 1.15);

  if (entity.isPlayer) {
    for (let m = currentTierLevel - 1; m < TIER_MILESTONES.length; m++) {
      if (entity.targetRadius >= TIER_MILESTONES[m].r) {
        currentTierLevel = m + 2;
        showEventToast('↑', TIER_MILESTONES[m].label, false);
        sound.playLevelUp();
        spawnPulse(entity.x, entity.z, entity.effectiveRadius * 1.15, COLORS.accent, 0.38, entity.y);
        camShake = Math.max(camShake, 0.24);
      }
    }
  }
}

function applyItemBuff(ent, item) {
  ent.buffKind = item.kind;
  ent.buffTimer = item.dur;
  ent.buffDur = item.dur;
  spawnPulse(item.x, item.z, ent.effectiveRadius * 1.3, COLORS.accent, 0.38, item.y || 0);
  emitParticles(item.x, item.z, 10, 1.4, MATS.particleTeal, 1.1, item.y || 0);

  if (ent.isPlayer) {
    sound.playItem(item.kind);
    showEventToast('◆', item.label, item.kind === 'surge');
    buffLabel.textContent = item.label;
    buffPill.classList.toggle('accent', item.kind !== 'surge');
    buffPill.classList.add('show');
    camShake = Math.max(camShake, 0.22);
  }
}

function handleEntityEaten(predator, victim) {
  if (!predator.alive || !victim.alive || victim.invulnTimer > 0) return;

  const isBounty = victim.isLeader && !victim.isPlayer;
  victim.alive = false;
  victim.buffKind=null;
  victim.buffTimer=0;
  victim.shrinkAnim = 0.34;
  victim.swallowTarget = predator;
  victim.pullTimer = 0;

  const bountyMult = isBounty ? 1.5 : 1.0;
  applyGrowth(predator, victim.radius * victim.radius * 0.85 * bountyMult);
  spawnPulse(predator.x, predator.z, predator.effectiveRadius, predator.isPlayer ? COLORS.accent : COLORS.ink, 0.48, predator.y);
  emitParticles(victim.x, victim.z, 14, victim.radius * 0.9, predator.isPlayer ? MATS.particleTeal : MATS.particleInk, 1.35, victim.y);

  if (predator.isPlayer) {
    comboCount += isBounty ? 5 : 3;
    if (comboCount > maxCombo) maxCombo = comboCount;
    comboTimer = 2.4;
    showCombo();
    sound.playRivalEat(isBounty);
    if (isBounty) showEventToast('★', 'LEADER KO', false);
    camShake = Math.max(camShake, isBounty ? 0.55 : 0.4);
  }

  if (victim.isPlayer) {
    sound.playEaten();
    camShake = 0.8;
    fxTimer = 0.52;
    screenFx.classList.add('active');
    comboCount = 0;
    comboBadge.classList.remove('show', 'fever');
    victim.buffKind = null;
    victim.buffTimer = 0;
    buffPill.classList.remove('show');

    if (gameMode === 'onelife') {
      victim.respawnTimer = 0.72;
    } else {
      victim.respawnTimer = 2.0;
      respawnIndicator.classList.add('show');
    }
  } else {
    victim.respawnTimer = 3.5;
  }
}

function respawnEntity(ent) {
  const candidates = getStageSpawns().concat(getStageItemSpots());
  let best = candidates[0];
  let bestMinD = -1;
  for (let c = 0; c < candidates.length; c++) {
    let minD = Infinity;
    for (let i = 0; i < entities.length; i++) {
      const other = entities[i];
      if (other === ent || !other.alive) continue;
      const d = Math.hypot(candidates[c].x - other.x, candidates[c].z - other.z);
      if (d < minD) minD = d;
    }
    if (minD > bestMinD) { bestMinD = minD; best = candidates[c]; }
  }

  const spawnY = getSurfaceHeight(best.x, best.z);
  ent.x = best.x;
  ent.y = spawnY;
  ent.z = best.z;
  ent.vx = 0;
  ent.vy = 0;
  ent.vz = 0;
  ent.groundY = spawnY;
  ent.airMaxY = spawnY;
  const resetR = Math.max(START_RADIUS, ent.radius * 0.74);
  ent.radius = resetR;
  ent.targetRadius = resetR;
  ent.effectiveRadius = resetR;
  ent.alive = true;
  ent.shrinkAnim = 0;
  ent.swallowTarget = null;
  ent.pullTimer = 0;
  ent.invulnTimer = 2.5;
  ent.group.visible = true;
  ent.group.position.set(ent.x, ent.y, ent.z);
  ent.group.scale.setScalar(ent.radius);
  spawnPulse(ent.x, ent.z, ent.radius, ent.isPlayer ? COLORS.accent : COLORS.inkMid, 0.38, ent.y);

  if(ent.isPlayer){
    respawnIndicator.classList.remove('show');
    camState.x=ent.x; camState.z=ent.z; camState.targetY=ent.y;
  }
}

function showCombo() {
  if (comboCount >= 2) {
    comboVal.textContent = String(comboCount);
    comboBadge.classList.add('show');
    comboBadge.classList.toggle('fever', comboCount >= 5);
  }
}

function getMoveSpeed(ent, isFever = false) {
  let base = 12.8 - Math.min(3.2, Math.pow(Math.max(0, ent.radius - START_RADIUS), 0.65) * 0.68);
  if (isFever) base *= 1.12;
  if (ent.buffKind === 'rush') base *= 1.38;
  if (gameMode !== 'solo' && timeLeft <= GOLDEN_TIME_SEC) {
    base *= ent.isLeader ? 0.90 : 1.08;
  }
  return base;
}

// =========================================================================
// PHYSICAL COLLISION + WOBBLE + MAGNET SWALLOWING + OFF-SCREEN RUMBLE
// =========================================================================
function resolveEntityObjectPhysics(ent, dt) {
  const effR = ent.effectiveRadius;
  const magnetBoost = ent.buffKind === 'magnet' ? (ent.isPlayer?difficulty.magnet:1.85) : 1.0;
  const searchR = effR * magnetBoost + 6.5;
  const nearby = queryNearby(ent.x, ent.z, searchR);
  const edibleThresh = effR * EAT_RATIO;
  const nearThresh = effR * NEAR_RATIO;

  for (let i = 0; i < nearby.length; i++) {
    const obj = nearby[i];
    if (!obj.alive || obj.swallowing || obj.dropY > 0.6) continue;

    // Separate objects on different vertical tiers!
    const dy = Math.abs((ent.y || 0) - (obj.y || 0));
    if (dy > Math.max(1.55, effR * 0.62 + obj.size * 0.45)) continue;

    const dx = ent.x - obj.x;
    const dz = ent.z - obj.z;
    const distSq = dx * dx + dz * dz;

    if (obj.isBomb) {
      if (effR < BOMB_TRIGGER_RADIUS) {
        const contactR = effR * 0.94 + obj.colliderR;
        if (distSq < contactR * contactR) {
          const dist = Math.sqrt(distSq) || 0.001;
          const nx = -dx / dist;
          const nz = -dz / dist;
          const overlap = contactR - dist;
          const prevX = obj.x;
          const prevZ = obj.z;
          const spd = Math.hypot(ent.vx, ent.vz);
          const carry = Math.min(8.5, spd * 0.55) * dt;
          const pushX = nx * (overlap * 0.92 + carry) + (spd > 0.5 ? (ent.vx / spd) * carry * 0.45 : 0);
          const pushZ = nz * (overlap * 0.92 + carry) + (spd > 0.5 ? (ent.vz / spd) * carry * 0.45 : 0);
          const nextPos = clampToDryLand(obj.x + pushX, obj.z + pushZ, obj.colliderR + 0.35, prevX, prevZ);
          const nextH = getSurfaceHeight(nextPos.x, nextPos.z);
          if (nextH <= (obj.y || 0) + 0.72) {
            obj.x = nextPos.x;
            obj.z = nextPos.z;
            // Give slight rolling momentum so bombs can roll off ledges or into pinball bumpers!
            const rollSpd = Math.min(13, Math.max(4.5, spd * 0.85));
            obj.bombVx = nx * rollSpd;
            obj.bombVz = nz * rollSpd;
            obj.group.position.x = obj.x;
            obj.group.position.z = obj.z;
            gridUpdate(obj);
          }

          const remDx = ent.x - obj.x;
          const remDz = ent.z - obj.z;
          const remDist = Math.hypot(remDx, remDz) || 0.001;
          if (remDist < contactR) {
            const sep = (contactR - remDist) * 0.65;
            ent.x += (remDx / remDist) * sep;
            ent.z += (remDz / remDist) * sep;
          }
          obj.wobbleAxisX = nz;
          obj.wobbleAxisZ = -nx;
          obj.wobbleVel = Math.max(obj.wobbleVel, 4.2);
        }
      } else {
        const triggerR = effR * 0.78;
        if (distSq < triggerR * triggerR) {
          detonateBomb(obj, ent);
        }
      }
      continue;
    }

    if (obj.size >= edibleThresh) {
      // Physical wall collision + smooth sliding
      const minSep = effR * 0.92 + obj.colliderR;
      if (distSq < minSep * minSep) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minSep - dist;
        ent.x += nx * overlap;
        ent.z += nz * overlap;

        const vn = ent.vx * nx + ent.vz * nz;
        if (vn < 0) {
          ent.vx -= vn * nx;
          ent.vz -= vn * nz;
        }

        if (ent.isPlayer && obj.size < nearThresh) {
          obj.wobbleAxisX = -nz;
          obj.wobbleAxisZ = nx;
          obj.wobbleVel = Math.max(obj.wobbleVel, 6.2);
          sound.playKnock(obj.size);
          emitParticles(obj.x + nx * obj.colliderR, obj.z + nz * obj.colliderR, 2, 0.7, MATS.particleTeal, 0.7, obj.y || 0);
        }
      }
    } else {
      // Edible: rim magnet pull (boosted by MAGNET item!) + realistic tip-and-drop
      const magnetR = (effR * 1.18 + obj.size * 0.14) * magnetBoost;
      if (distSq < magnetR * magnetR) {
        const dist = Math.sqrt(distSq) || 0.001;
        const captureR = Math.max(effR * 0.96 - obj.size * 0.14, effR * 0.58) * (ent.isPlayer?difficulty.reach:1) * (ent.buffKind === 'magnet' ? (ent.isPlayer?difficulty.capture:1.25) : 1.0);

        if (dist < captureR) {
          obj.swallowing = true;
          obj.swallowTime = 0;
          obj.swallowBy = ent;
          obj.startX = obj.x;
          obj.startY = obj.y || 0;
          obj.startZ = obj.z;
          obj.tiltDirX = -(dz / dist);
          obj.tiltDirZ = dx / dist;
          gridRemove(obj);
          if(!obj.isDrop)ent.cityCount++;
          applyGrowth(ent, obj.mass);

          if (ent.isPlayer) {
            comboCount += obj.isDrop ? 2 : 1;
            if (comboCount > maxCombo) maxCombo = comboCount;
            comboTimer = 1.7;
            showCombo();
            sound.playSwallow(comboCount, obj.size, obj.isLandmark, obj.isDrop);
            const pMat = obj.isDrop ? MATS.particlePaper : MATS.particleTeal;
            emitParticles(obj.x, obj.z, obj.size > 1.8 || obj.isDrop ? 9 : 4, Math.min(2.4, obj.size * 0.8 + 0.5), pMat, Math.min(1.6, 0.7 + obj.size * 0.22), obj.y || 0);
            if (obj.isLandmark) {
              showEventToast('★', 'LANDMARK', false);
              spawnPulse(ent.x, ent.z, effR * 1.6, COLORS.accent, 0.55, ent.y);
              camShake = Math.max(camShake, 0.55);
            } else if (obj.size >= 1.6 || obj.isDrop) {
              spawnPulse(ent.x, ent.z, effR, COLORS.accent, 0.38, ent.y);
              camShake = Math.max(camShake, Math.min(0.32, obj.size * 0.075));
            }
          } else if (obj.size >= 2.1) {
            // Off-screen presence leak when a rival swallows a building nearby!
            const player = entities[0];
            if (player && player.alive) {
              const rDist = Math.hypot(ent.x - player.x, ent.z - player.z);
              if (rDist < 42) {
                const att = Math.max(0.15, 1 - rDist / 42);
                const pan = THREE.MathUtils.clamp((ent.x - player.x) / 26, -0.9, 0.9);
                sound.playDistantRumble(att, pan);
                spawnPulse(ent.x, ent.z, effR * 1.4, COLORS.ink, 0.55, ent.y);
              }
            }
          }
        } else {
          // Pull smoothly toward hole when Magnet active, or lean over rim
          if (ent.buffKind === 'magnet') {
            const pullSpd = Math.min(12.5 * dt,dist);
            obj.x += (dx / dist) * pullSpd;
            obj.z += (dz / dist) * pullSpd;
            obj.y = getSurfaceHeight(obj.x, obj.z);
            obj.group.position.set(obj.x, obj.y, obj.z);
            gridUpdate(obj);
          }
          const pullFactor = 1 - (dist - captureR) / Math.max(0.01, magnetR - captureR);
          obj.wobbleAxisX = -(dz / dist);
          obj.wobbleAxisZ = dx / dist;
          obj.wobbleAngle = Math.max(obj.wobbleAngle, pullFactor * 0.24);
        }
      }
    }
  }
}

// =========================================================================
// CPU AI (Fair Pacing, Bridge Navigation, Elevation & Drop Seeking)
// =========================================================================
function updateCPU(cpu, dt) {
  if (elapsedMatch < 1.2) {
    cpu.vx *= 0.85;
    cpu.vz *= 0.85;
    return;
  }

  cpu.aiDecisionTimer -= dt;
  const player = entities[0];
  const canHuntPlayer = elapsedMatch >= GRACE_SECONDS;

  let steerX = 0, steerZ = 0, mode = 'forage';
  let closestThreat = null, closestThreatDistSq = Infinity;
  let closestPrey = null, closestPreyDistSq = Infinity;

  for (let i = 0; i < entities.length; i++) {
    const other = entities[i];
    if (other === cpu || !other.alive || other.invulnTimer > 0) continue;
    if (Math.abs((other.y || 0) - (cpu.y || 0)) > 2.4) continue;
    const dx = other.x - cpu.x;
    const dz = other.z - cpu.z;
    const dSq = dx * dx + dz * dz;

    if (other.effectiveRadius > cpu.effectiveRadius * RIVAL_EAT_RATIO) {
      const fleeR = (other.effectiveRadius + cpu.effectiveRadius) * 3.2 + 7;
      if (dSq < fleeR * fleeR && dSq < closestThreatDistSq) {
        closestThreatDistSq = dSq;
        closestThreat = other;
      }
    } else if (cpu.effectiveRadius > other.effectiveRadius * RIVAL_EAT_RATIO) {
      if (other.isPlayer && !canHuntPlayer) continue;
      const chaseR = ((cpu.effectiveRadius + other.effectiveRadius) * 3.4 + 6) * cpu.aiProfile.aggro;
      if (dSq < chaseR * chaseR && dSq < closestPreyDistSq) {
        closestPreyDistSq = dSq;
        closestPrey = other;
      }
    }
  }

  if (closestThreat) {
    mode = 'flee';
    const dx = cpu.x - closestThreat.x, dz = cpu.z - closestThreat.z;
    const d = Math.hypot(dx, dz) || 1;
    steerX = dx / d; steerZ = dz / d;
  } else if (closestPrey) {
    mode = 'chase';
    const dx = closestPrey.x - cpu.x, dz = closestPrey.z - cpu.z;
    const d = Math.hypot(dx, dz) || 1;
    steerX = dx / d; steerZ = dz / d;
  } else {
    // Check nearby active drop cubes during late-game climax
    let targetDrop = null;
    for (let i = 0; i < dropObjects.length; i++) {
      const dp = dropObjects[i];
      if (dp.alive && !dp.swallowing && dp.dropY <= 0.6 && dp.size < cpu.effectiveRadius * EAT_RATIO) {
        if (Math.hypot(dp.x - cpu.x, dp.z - cpu.z) < 36 && (dp.y || 0) <= (cpu.y || 0) + 1.2) { targetDrop = dp; break; }
      }
    }

    if (targetDrop) {
      const dx = targetDrop.x - cpu.x, dz = targetDrop.z - cpu.z;
      const d = Math.hypot(dx, dz) || 1;
      steerX = dx / d; steerZ = dz / d;
    } else {
      if (
        cpu.aiDecisionTimer <= 0 ||
        !cpu.aiTargetObj ||
        !cpu.aiTargetObj.alive ||
        cpu.aiTargetObj.swallowing ||
        cpu.aiTargetObj.isBomb ||
        cpu.aiTargetObj.size >= cpu.effectiveRadius * EAT_RATIO
      ) {
        cpu.aiDecisionTimer = cpu.aiProfile.decisionDelay + Math.random() * 0.45;
        const maxEdible = cpu.effectiveRadius * EAT_RATIO;
        const nearby = queryNearby(cpu.x, cpu.z, 24 + cpu.effectiveRadius * 3.5);
        let bestScore = -1, bestObj = null;

        for (let i = 0; i < nearby.length; i++) {
          const obj = nearby[i];
          if (!obj.alive || obj.swallowing || obj.isBomb || obj.size >= maxEdible) continue;
          // On canal stage, prefer objects on the same island unless already on a bridge
          if (currentStage === 'canal' && Math.sign(obj.z) !== Math.sign(cpu.z) && Math.abs(cpu.z) > 10 && Math.abs(obj.z) > 10) {
            continue;
          }
          // On elevated stages, prefer objects reachable on current or lower elevation
          if ((obj.y || 0) > (cpu.y || 0) + 1.1) continue;
          const dist = Math.hypot(obj.x - cpu.x, obj.z - cpu.z);
          const score = ((obj.mass + 0.2) / (dist + 3.5)) * (0.75 + Math.random() * 0.5);
          if (score > bestScore) { bestScore = score; bestObj = obj; }
        }
        cpu.aiTargetObj = bestObj;
      }

      if (cpu.aiTargetObj) {
        const dx = cpu.aiTargetObj.x - cpu.x, dz = cpu.aiTargetObj.z - cpu.z;
        const d = Math.hypot(dx, dz) || 1;
        steerX = dx / d; steerZ = dz / d;
      } else {
        const d = Math.hypot(cpu.x, cpu.z) || 1;
        steerX = -cpu.x / d; steerZ = -cpu.z / d;
      }
    }
  }

  // Weak bomb avoidance for large CPUs (>= 2.6) so players can still bait or push bombs into them
  if (cpu.effectiveRadius >= BOMB_TRIGGER_RADIUS) {
    const avoidR = cpu.effectiveRadius + 4.5;
    const nearbyBombs = queryNearby(cpu.x, cpu.z, avoidR);
    let avoidX = 0, avoidZ = 0;
    for (let i = 0; i < nearbyBombs.length; i++) {
      const b = nearbyBombs[i];
      if (!b.alive || !b.isBomb || Math.abs((b.y || 0) - (cpu.y || 0)) > 1.8) continue;
      const bdx = cpu.x - b.x;
      const bdz = cpu.z - b.z;
      const bd = Math.hypot(bdx, bdz);
      if (bd > 0.001 && bd < avoidR) {
        const str = 1 - bd / avoidR;
        avoidX += (bdx / bd) * str;
        avoidZ += (bdz / bd) * str;
      }
    }
    if (avoidX !== 0 || avoidZ !== 0) {
      const avoidWeight = mode === 'forage' ? 0.65 : 0.18;
      steerX += avoidX * avoidWeight;
      steerZ += avoidZ * avoidWeight;
    }
  }

  const margin = Math.max(8, cpu.effectiveRadius * 1.4);
  const limit = ARENA_HALF - margin;
  if (cpu.x > limit) steerX -= (cpu.x - limit) * 0.4;
  if (cpu.x < -limit) steerX += (-limit - cpu.x) * 0.4;
  if (cpu.z > limit) steerZ -= (cpu.z - limit) * 0.4;
  if (cpu.z < -limit) steerZ += (-limit - cpu.z) * 0.4;

  const sLen = Math.hypot(steerX, steerZ);
  if (sLen > 0.001) { steerX /= sLen; steerZ /= sLen; }

  const turnRate = mode === 'flee' ? 8.5 : 5.5;
  cpu.aiDirX += (steerX - cpu.aiDirX) * Math.min(1, turnRate * dt);
  cpu.aiDirZ += (steerZ - cpu.aiDirZ) * Math.min(1, turnRate * dt);

  let paceFactor = cpu.aiProfile.speedMult;
  if (player && player.alive && cpu.radius > player.radius * 1.15) {
    paceFactor *= 0.70;
  }

  // While airborne (e.g. from jump pad) keep existing momentum gently blended
  const speed = getMoveSpeed(cpu, false) * paceFactor;
  const dLen = Math.hypot(cpu.aiDirX, cpu.aiDirZ) || 1;
  const desiredVx = (cpu.aiDirX / dLen) * speed;
  const desiredVz = (cpu.aiDirZ / dLen) * speed;
  const airBlend = (cpu.y > cpu.groundY + 0.25 || cpu.bumperCooldown > 0 || cpu.boostTimer > 0) ? Math.min(1, dt * 1.4) : 1;
  cpu.vx += (desiredVx - cpu.vx) * airBlend;
  cpu.vz += (desiredVz - cpu.vz) * airBlend;
}

// =========================================================================
// OFF-SCREEN PRESENCE SYSTEM (Threat Arc + Heartbeat + Prey + Drop Beacon)
// =========================================================================
const _proj = new THREE.Vector3();

function projectToEdge(wx, wz, padX = 24, padY = 42, wy = 0) {
  _proj.set(wx, wy, wz).project(camera);
  const behind = _proj.z > 1;
  let px = behind ? -_proj.x : _proj.x;
  let py = behind ? -_proj.y : _proj.y;
  const onScreen = !behind && Math.abs(px) < 0.92 && Math.abs(py) < 0.9;
  if (onScreen) return { onScreen: true, ox: 0, oy: 0, angle: 0, pan: 0 };

  const angle = Math.atan2(-py, px);
  const hw = window.innerWidth * 0.5 - padX;
  const hh = window.innerHeight * 0.5 - padY;
  const ca = Math.cos(angle), sa = Math.sin(angle);
  const tx = Math.abs(ca) > 0.001 ? hw / Math.abs(ca) : 1e6;
  const ty = Math.abs(sa) > 0.001 ? hh / Math.abs(sa) : 1e6;
  const t = Math.min(tx, ty);
  return {
    onScreen: false,
    ox: ca * t,
    oy: sa * t,
    angle,
    pan: THREE.MathUtils.clamp(ca, -0.9, 0.9)
  };
}

function updatePresenceSystem(player) {
  if (!player || !player.alive || gameState !== 'playing') {
    threatGlowEl.style.opacity = '0';
    markerThreatEl.classList.remove('show');
    markerPreyEl.classList.remove('show');
    markerDropEl.classList.remove('show');
    sound.setThreatIntensity(0);
    return;
  }

  // 1. Closest off-screen THREAT (larger rival) & PREY (smaller rival)
  let nearThreat = null, threatDist = Infinity;
  let nearPrey = null, preyDist = Infinity;

  if (gameMode !== 'solo') {
    for (let i = 1; i < entities.length; i++) {
      const cpu = entities[i];
      if (!cpu.alive) continue;
      const d = Math.hypot(cpu.x - player.x, cpu.z - player.z);
      if (cpu.effectiveRadius > player.effectiveRadius * RIVAL_EAT_RATIO && elapsedMatch >= GRACE_SECONDS) {
        const alertR = (cpu.effectiveRadius + player.effectiveRadius) * 4.5 + 16;
        if (d < alertR && d < threatDist) { threatDist = d; nearThreat = cpu; }
      } else if (player.effectiveRadius > cpu.effectiveRadius * RIVAL_EAT_RATIO) {
        const huntR = (player.effectiveRadius + cpu.effectiveRadius) * 5.0 + 22;
        if (d < huntR && d < preyDist) { preyDist = d; nearPrey = cpu; }
      }
    }
  }

  if (nearThreat) {
    const edge = projectToEdge(nearThreat.x, nearThreat.z, 26, 62, nearThreat.y || 0);
    const maxRange = (nearThreat.effectiveRadius + player.effectiveRadius) * 4.5 + 16;
    const intensity = THREE.MathUtils.clamp(1 - threatDist / maxRange, 0.08, 1.0);

    // Heartbeat, subtle tremor & BGM danger filter!
    sound.playHeartbeat(intensity, edge.pan);
    sound.setThreatIntensity(intensity);
    if (intensity > 0.55) {
      camShake = Math.max(camShake, (intensity - 0.55) * 0.14);
    }

    if (!edge.onScreen) {
      const deg = (edge.angle * 180) / Math.PI + 90;
      const scale = 0.85 + intensity * 0.55;
      markerThreatEl.style.transform = `translate3d(${edge.ox.toFixed(1)}px, ${edge.oy.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      markerThreatEl.classList.add('show');

      const glowX = edge.ox * 1.12;
      const glowY = edge.oy * 1.12;
      threatGlowEl.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0) scale(${(0.8 + intensity * 0.9).toFixed(2)})`;
      threatGlowEl.style.opacity = (intensity * 0.88).toFixed(2);
    } else {
      markerThreatEl.classList.remove('show');
      threatGlowEl.style.opacity = '0';
    }
  } else {
    markerThreatEl.classList.remove('show');
    threatGlowEl.style.opacity = '0';
    sound.setThreatIntensity(0);
  }

  if (nearPrey) {
    const edge = projectToEdge(nearPrey.x, nearPrey.z, 24, 62);
    if (!edge.onScreen) {
      const deg = (edge.angle * 180) / Math.PI + 90;
      markerPreyEl.style.transform = `translate3d(${edge.ox.toFixed(1)}px, ${edge.oy.toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
      markerPreyEl.classList.add('show');
    } else {
      markerPreyEl.classList.remove('show');
    }
  } else {
    markerPreyEl.classList.remove('show');
  }

  // 2. Active Comeback Drop Beacon
  let activeDrop = null;
  for (let i = 0; i < dropObjects.length; i++) {
    if (dropObjects[i].alive && !dropObjects[i].swallowing) { activeDrop = dropObjects[i]; break; }
  }
  if (activeDrop) {
    const edge = projectToEdge(activeDrop.x, activeDrop.z, 26, 66);
    if (!edge.onScreen) {
      markerDropEl.style.transform = `translate3d(${edge.ox.toFixed(1)}px, ${edge.oy.toFixed(1)}px, 0)`;
      markerDropEl.classList.add('show');
    } else {
      markerDropEl.classList.remove('show');
    }
  } else {
    markerDropEl.classList.remove('show');
  }
}

// =========================================================================
// HUD UPDATES
// =========================================================================
function updateHUD(force = false) {
  const player = entities[0];
  if (!player) return;

  sizeVal.textContent = player.radius.toFixed(1);

  if (gameMode === 'solo') {
    const pct = Math.min(100, Math.round((player.cityCount / Math.max(1, initialTotalObjects)) * 100));
    rankText.textContent = pct + '%';
    rankBadge.classList.add('is-first');
    player.crownRing.visible = false;
    player.leaderBeam.visible = false;
  } else {
    const sorted = [...entities].sort((a, b) => b.radius - a.radius);
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].isLeader = rankOf(sorted[i],sorted) === 0;
      const showCrown = sorted[i].isLeader && sorted[i].alive && (elapsedMatch > 3.0 || goldenTimeTriggered);
      sorted[i].crownRing.visible = showCrown;
      sorted[i].leaderBeam.visible = showCrown && goldenTimeTriggered;
    }
    const myRankIdx = rankOf(player, sorted);
    rankText.textContent = RANK_LABELS[myRankIdx] || '4TH';
    rankBadge.classList.toggle('is-first', myRankIdx === 0);

    let html = '';
    for (let i = 0; i < sorted.length; i++) {
      const e = sorted[i];
      html += `<span class="mini-dot${e.isPlayer ? ' me' : ''}"><i style="background:${flavors[entities.indexOf(e)]}"></i>${e.radius.toFixed(1)}</span>`;
    }
    if(miniStandings.dataset.rows!==html){
      miniStandings.innerHTML=html;
      miniStandings.dataset.rows=html;
    }
  }

  if (force) timerVal.textContent = String(Math.ceil(timeLeft));
}


let lastTime=performance.now();
function tick(now){
  requestAnimationFrame(tick);
  if(gameState!=='playing')return;
  const wall=lastTime===null ? 0 : Math.max(0,(now-lastTime)/1000);
  lastTime=now;
  // Bound work after a slow render, but never stretch the match clock.
  const span=Math.min(wall,.25);
  const count=Math.max(1,Math.ceil(span*60));
  for(let i=0;i<count&&gameState==='playing';i++){
    advance(span/count,wall/count,now);
  }
  revealPlayer(objects,entities[0],camera);
  renderer.render(scene,camera);
}

function advance(dt,clockDt,now){
  // Living city motion (convoys + park pedestrians)
  for (let i = 0; i < movingObjects.length; i++) {
    const obj = movingObjects[i];
    if (!obj.alive || obj.swallowing || !obj.motion) continue;
    const m = obj.motion;
    if (m.type === 'orbit') {
      m.angle += m.speed * dt;
      obj.x = m.cx + Math.cos(m.angle) * m.r;
      obj.z = m.cz + Math.sin(m.angle) * m.r;
      obj.group.rotation.y = -m.angle;
    } else if (m.type === 'lane') {
      if (m.axis === 'x') {
        obj.x += m.dir * m.speed * dt;
        if (obj.x > m.max) obj.x = m.min;
        if (obj.x < m.min) obj.x = m.max;
      } else {
        obj.z += m.dir * m.speed * dt;
        if (obj.z > m.max) obj.z = m.min;
        if (obj.z < m.min) obj.z = m.max;
      }
    }
    obj.y = getSurfaceHeight(obj.x, obj.z);
    obj.group.position.set(obj.x, obj.y, obj.z);
    gridUpdate(obj);
  }

  const player = entities[0];

  if (gameState === 'playing') {
    // 1. Timer + Comeback Drop Trigger at 25s + Golden Time at 15s
    elapsedMatch += clockDt;
    timeLeft = Math.max(0, timeLeft - clockDt);
    const wholeSec = Math.ceil(timeLeft);

    if (!dropTriggered && timeLeft <= DROP_TRIGGER_TIME) {
      triggerComebackDrop();
    }

    if (!goldenTimeTriggered && timeLeft <= GOLDEN_TIME_SEC) {
      goldenTimeTriggered = true;
      showEventToast('★', 'GOLDEN TIME', false);
      sound.playGoldenTime();
      spawnPulse(player.x, player.z, Math.max(2.2, player.effectiveRadius * 1.6), 0xffc92a, 0.55, player.y);
      camShake = Math.max(camShake, 0.24);
      updateHUD();
    }

    if (goldenTimeTriggered) {
      goldenBlend = Math.min(1, goldenBlend + dt * 1.15);
      scene.fog.color.copy(baseFogColor).lerp(goldFogTarget, goldenBlend);
      scene.background.copy(scene.fog.color);
      skirt.material.color.copy(scene.fog.color);
      sunLight.color.copy(baseSunColor).lerp(goldSunTarget, goldenBlend);
    }

    if (timeLeft <= 10.0) {
      timerBox.classList.add('urgent');
      timerVal.textContent = timeLeft.toFixed(1);
      if (wholeSec < lastWholeSec && wholeSec > 0) {
        sound.playTick(wholeSec);
        timerBox.classList.add('pulse');
        setTimeout(() => timerBox.classList.remove('pulse'), 140);
      }
    } else if (wholeSec !== lastWholeSec) {
      timerVal.textContent = String(wholeSec);
    }
    lastWholeSec = wholeSec;

    if (timeLeft <= 0) {
      finishMatch(!player.alive && gameMode==='onelife'?'EATEN':'TIME UP');
      return;
    }

    // 2. Combo, Fever Delay, Toast, Bomb Respawns & Field Item Spawning
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        comboCount = 0;
        comboBadge.classList.remove('show', 'fever');
      }
    }
    if (eventToastTimer > 0) {
      eventToastTimer -= dt;
      if (eventToastTimer <= 0) eventToast.classList.remove('show');
    }
    if (fxTimer > 0) {
      fxTimer -= dt;
      if (fxTimer <= 0) screenFx.classList.remove('active');
    }

    const isFever = comboCount >= 5;
    sound.setFeverMix(isFever || !!player.buffKind);

    for (let i = bombRespawnTimers.length - 1; i >= 0; i--) {
      bombRespawnTimers[i] -= dt;
      if (bombRespawnTimers[i] <= 0) {
        bombRespawnTimers.splice(i, 1);
        spawnBomb(true);
      }
    }

    itemSpawnTimer -= dt;
    if (itemSpawnTimer <= 0) {
      itemSpawnTimer = 11.5;
      spawnFieldItem();
    }

    // Animate stage gimmicks (Jump Pads, Pinball Bumpers, Boost Chevrons)
    for (let i = 0; i < stageJumpPads.length; i++) {
      const pad = stageJumpPads[i];
      pad.phase += dt * 4.2;
      if (pad.bounceAnim > 0) pad.bounceAnim = Math.max(0, pad.bounceAnim - dt * 3.8);
      const boing = Math.sin(pad.bounceAnim * Math.PI) * 0.45;
      pad.cap.scale.set(pad.r * (1.75 - boing * 0.35), 0.78 + boing * 0.9, pad.r * (1.75 - boing * 0.35));
      pad.ring.scale.setScalar(pad.r * (1.22 + Math.sin(pad.phase) * 0.1 + boing * 0.3));
      pad.arrow.position.y = 1.45 + Math.sin(pad.phase * 1.2) * 0.25 + boing * 0.7;
    }
    for (let i = 0; i < stageBumpers.length; i++) {
      const b = stageBumpers[i];
      if (b.hitAnim > 0) {
        b.hitAnim = Math.max(0, b.hitAnim - dt * 4.8);
        const pop = Math.sin(b.hitAnim * Math.PI);
        b.group.scale.set(1 + pop * 0.24, 1 + pop * 0.12, 1 + pop * 0.24);
        b.capMat.emissiveIntensity = 0.42 + pop * 0.85;
      } else {
        b.group.scale.setScalar(1);
        b.capMat.emissiveIntensity = 0.42;
      }
      b.ring.scale.setScalar(b.r * (1.30 + 0.08 * Math.sin(now * 0.006 + i)));
    }
    for (let i = 0; i < stageBoostPads.length; i++) {
      const pad = stageBoostPads[i];
      pad.phase += dt * 7.5;
      for (let c = 0; c < pad.chevrons.length; c++) {
        const wave = 0.5 + 0.5 * Math.sin(pad.phase - c * 1.15);
        pad.chevrons[c].material.opacity = 0.35 + wave * 0.65;
      }
    }

    // Animate field items & check pickup
    for (let i = fieldItems.length - 1; i >= 0; i--) {
      const it = fieldItems[i];
      it.phase += dt * 3.0;
      it.crystal.position.y = 1.18 + Math.sin(it.phase) * 0.35;
      it.crystal.rotation.y += dt * 2.2;
      it.ring.scale.setScalar(.95 + Math.sin(it.phase * 1.4) * 0.10);

      let picked = false;
      for (let e = 0; e < entities.length; e++) {
        const ent = entities[e];
        if (!ent.alive) continue;
        // Prioritize player pickup slightly; CPUs can also grab items later
        if (!ent.isPlayer && elapsedMatch < 14) continue;
        if (Math.abs((ent.y || 0) - (it.y || 0)) > Math.max(2.0, ent.effectiveRadius + 0.8)) continue;
        const d = Math.hypot(ent.x - it.x, ent.z - it.z);
        if (d < ent.effectiveRadius + 1.15) {
          applyItemBuff(ent, it);
          itemsGroup.remove(it.group);
          fieldItems.splice(i, 1);
          picked = true;
          break;
        }
      }
      if (picked) continue;
    }

    // 3. Entity updates
    for (let i = 0; i < entities.length; i++) {
      const ent = entities[i];

      if (!ent.alive) {
        ent.crownRing.visible = false;
        ent.leaderBeam.visible = false;
        if (ent.shrinkAnim > 0) {
          ent.shrinkAnim -= dt;
          const t = Math.max(0, ent.shrinkAnim / 0.34);
          if (ent.swallowTarget) {
            ent.x += (ent.swallowTarget.x - ent.x) * Math.min(1, dt * 14);
            ent.y += ((ent.swallowTarget.y || 0) - (ent.y || 0)) * Math.min(1, dt * 14);
            ent.z += (ent.swallowTarget.z - ent.z) * Math.min(1, dt * 14);
          }
          ent.group.position.set(ent.x, ent.y || 0, ent.z);
          ent.group.scale.setScalar(Math.max(0.01, ent.effectiveRadius * t));
          if (ent.shrinkAnim <= 0) ent.group.visible = false;
        }

        ent.respawnTimer -= dt;
        if (ent.isPlayer && gameMode === 'versus') {
          respawnVal.textContent = Math.max(0, ent.respawnTimer).toFixed(1);
        }
        if (ent.respawnTimer <= 0) {
          if (ent.isPlayer && gameMode === 'onelife') {
            finishMatch('EATEN');
            return;
          }
          respawnEntity(ent);
        }
        continue;
      }

      if (ent.invulnTimer > 0) {
        ent.invulnTimer -= dt;
        ent.group.visible = Math.floor(ent.invulnTimer * 12) % 2 === 0 || ent.invulnTimer <= 0;
      } else {
        ent.group.visible = true;
      }

      // Buff countdown & SURGE temporary +32% inflation!
      if (ent.buffTimer > 0) {
        ent.buffTimer -= dt;
        if (ent.isPlayer) {
          buffFill.style.transform = `scaleX(${Math.max(0, ent.buffTimer / ent.buffDur).toFixed(3)})`;
        }
        if (ent.buffTimer <= 0) {
          ent.buffKind = null;
          ent.buffTimer = 0;
          if (ent.isPlayer) buffPill.classList.remove('show');
        }
      }

      ent.radius += (ent.targetRadius - ent.radius) * Math.min(1, dt * 9.5);
      const surgeMult = ent.buffKind === 'surge' ? 1.32 : 1.0;
      ent.effectiveRadius += (ent.radius * surgeMult - ent.effectiveRadius) * Math.min(1, dt * 11);

      ent.bounceVel += (1 - ent.bounceScale) * 140 * dt;
      ent.bounceVel *= Math.pow(0.002, dt);
      ent.bounceScale = THREE.MathUtils.clamp(ent.bounceScale + ent.bounceVel * dt, 0.9, 1.18);
      ent.group.scale.setScalar(ent.effectiveRadius * ent.bounceScale);

      if (gameMode !== 'solo' && goldenTimeTriggered && ent.isLeader) {
        const gPulse = 0.5 + 0.5 * Math.sin(now * 0.014);
        ent.crownRing.visible = true;
        ent.crownRing.scale.setScalar(1.16 + gPulse * 0.22);
        ent.leaderBeam.visible = true;
        const bw = 0.20 + gPulse * 0.08;
        ent.leaderBeam.scale.set(bw, 9.5, bw);
      } else {
        ent.crownRing.scale.setScalar(1.0);
        ent.leaderBeam.visible = false;
      }

      const prevX = ent.x;
      const prevZ = ent.z;
      const airborne = (ent.y || 0) > (ent.groundY || 0) + 0.25;

      if (ent.isPlayer) {
        const dir = getPlayerInputDir();
        const speed = getMoveSpeed(ent, isFever);
        const freeFlight = airborne || ent.bumperCooldown > 0 || ent.boostTimer > 0;
        const accel = freeFlight ? (dir.mag > 0.01 ? 3.8 : 0.65) : (dir.mag > 0.01 ? 22 : 14);
        ent.vx += (dir.x * speed - ent.vx) * Math.min(1, accel * dt);
        ent.vz += (dir.z * speed - ent.vz) * Math.min(1, accel * dt);

        if (ent.aura) {
          const auraActive = isFever || !!ent.buffKind;
          const targetOp = auraActive ? 0.36 + 0.14 * Math.sin(now * 0.011) : 0;
          ent.auraMat.opacity += (targetOp - ent.auraMat.opacity) * Math.min(1, dt * 8);
          ent.aura.scale.setScalar((ent.buffKind === 'magnet' ? 1.48 : 1.24) + 0.06 * Math.sin(now * 0.011));
        }
      } else {
        updateCPU(ent, dt);
      }

      ent.x += ent.vx * dt;
      ent.z += ent.vz * dt;

      resolveStageTerrain(ent, prevX, prevZ, dt);
      resolveStageGimmicks(ent, dt);
      resolveEntityObjectPhysics(ent, dt);

      const bound = ARENA_HALF - ent.effectiveRadius * 0.85 - 1.0;
      ent.x = THREE.MathUtils.clamp(ent.x, -bound, bound);
      ent.z = THREE.MathUtils.clamp(ent.z, -bound, bound);
      ent.group.position.set(ent.x, ent.y || 0, ent.z);

      const danger = ent.effectiveRadius > player.effectiveRadius * RIVAL_EAT_RATIO && elapsedMatch >= GRACE_SECONDS;
      const prey = player.effectiveRadius > ent.effectiveRadius * RIVAL_EAT_RATIO;
      ent.animate(ent,elapsedMatch,dt,danger?-1:prey?1:0);
    }
    jellyTrails.tick(dt,entities,currentStage==='ring' || currentStage==='pinball');
    const pulling=contacts(entities,dt,elapsedMatch>=GRACE_SECONDS,RIVAL_EAT_RATIO,options.assist?.65:.42,handleEntityEaten);
    screenFx.classList.toggle('active',pulling||fxTimer>0);
    hint.classList.toggle('on',elapsedMatch<3 && !input.joyActive && input.keys.size===0);
    // 5. Object animations (parabolic feast orbs, falling drop monoliths, bombs, swallow tip-drop, wobble, unlock hop)
    MATS.bombRing.opacity = 0.50 + 0.36 * (0.5 + 0.5 * Math.sin(now * 0.008));
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      if (!obj.alive) continue;

      if (obj.flyDur > 0 && obj.flyTime < obj.flyDur) {
        obj.flyTime = Math.min(obj.flyDur, obj.flyTime + dt);
        const t = obj.flyTime / obj.flyDur;
        obj.x = obj.flyStartX + (obj.flyEndX - obj.flyStartX) * t;
        obj.z = obj.flyStartZ + (obj.flyEndZ - obj.flyStartZ) * t;
        const baseLerpY = obj.flyStartY + (obj.flyEndY - obj.flyStartY) * t;
        const arcOffset = (1 - t) * 1.25 + Math.sin(t * Math.PI) * obj.flyArcH;
        obj.dropY = arcOffset;
        obj.group.position.set(obj.x, baseLerpY + arcOffset, obj.z);
        obj.group.rotation.y += dt * 5.2;
        if (t >= 1) {
          obj.y = obj.flyEndY;
          obj.dropY = 0;
          obj.flyDur = 0;
          obj.group.position.set(obj.x, obj.y, obj.z);
          gridUpdate(obj);
          emitParticles(obj.x, obj.z, 5, 1.1, MATS.particlePaper, 0.8, obj.y);
        }
        continue;
      }

      if (obj.dropY > 0) {
        obj.dropVel += 52 * dt;
        obj.dropY = Math.max(0, obj.dropY - obj.dropVel * dt);
        obj.group.position.y = (obj.y || 0) + obj.dropY;
        if (obj.dropY === 0) {
          emitParticles(obj.x, obj.z, 6, 1.4, MATS.particleTeal, 0.9, obj.y || 0);
        }
        continue;
      }

      if (obj.isBomb) {
        obj.bombPhase += dt * 4.4;
        obj.group.rotation.y += dt * 0.9;
        if (obj.bombRing) {
          obj.bombRing.scale.setScalar(obj.size * (1.28 + Math.sin(obj.bombPhase) * 0.16));
        }

        // Bomb boost lanes, rolling momentum, gravity drop-off & pinball bumper ricochet!
        for (let bp = 0; bp < stageBoostPads.length; bp++) {
          const pad = stageBoostPads[bp];
          if (Math.abs((obj.y || 0) - pad.y) < 1.2 && Math.abs(obj.x - pad.x) < pad.halfW && Math.abs(obj.z - pad.z) < pad.halfD) {
            obj.bombVx = pad.dirX * Math.max(20, pad.boostSpeed * 0.9);
            obj.bombVz = pad.dirZ * Math.max(20, pad.boostSpeed * 0.9);
          }
        }
        for (let jp = 0; jp < stageJumpPads.length; jp++) {
          const pad = stageJumpPads[jp];
          if (Math.abs((obj.y || 0) - pad.y) < 1.0 && obj.bombVy <= 1.0 && Math.hypot(obj.x - pad.x, obj.z - pad.z) < pad.r + 0.7) {
            obj.bombVx = pad.vx * 0.95;
            obj.bombVz = pad.vz * 0.95;
            obj.bombVy = pad.vy * 0.95;
            obj.y = (obj.y || 0) + 0.25;
            pad.bounceAnim = 1.0;
          }
        }

        const bSpdSq = obj.bombVx * obj.bombVx + obj.bombVz * obj.bombVz;
        const gY = getSurfaceHeight(obj.x, obj.z);
        if (bSpdSq > 0.04 || (obj.y || 0) > gY + 0.05 || obj.bombVy !== 0) {
          const prevBX = obj.x, prevBZ = obj.z;
          const nextPos = clampToDryLand(obj.x + obj.bombVx * dt, obj.z + obj.bombVz * dt, obj.colliderR + 0.35, prevBX, prevBZ);
          const nextH = getSurfaceHeight(nextPos.x, nextPos.z);
          if (nextH <= (obj.y || 0) + 0.72) {
            obj.x = nextPos.x;
            obj.z = nextPos.z;
          } else {
            obj.bombVx *= -0.5;
            obj.bombVz *= -0.5;
          }

          // Pinball bumper ricochet for bombs!
          for (let bm = 0; bm < stageBumpers.length; bm++) {
            const b = stageBumpers[bm];
            if (Math.abs((obj.y || 0) - b.y) > 2.0) continue;
            const bdx = obj.x - b.x, bdz = obj.z - b.z;
            const minSep = obj.colliderR + b.r;
            const dSq = bdx * bdx + bdz * bdz;
            if (dSq < minSep * minSep) {
              const d = Math.sqrt(dSq) || 0.001;
              const nx = bdx / d, nz = bdz / d;
              obj.x = b.x + nx * (minSep + 0.1);
              obj.z = b.z + nz * (minSep + 0.1);
              obj.bombVx = nx * 22;
              obj.bombVz = nz * 22;
              b.hitAnim = 1.0;
              spawnPulse(b.x, b.z, b.r * 1.4, b.color, 0.34, b.y);
              sound.playBumper(3);
            }
          }

          const newGY = getSurfaceHeight(obj.x, obj.z);
          if ((obj.y || 0) > newGY + 0.05 || obj.bombVy > 0) {
            obj.bombVy -= 36 * dt;
            obj.y = (obj.y || 0) + obj.bombVy * dt;
            if (obj.y <= newGY) {
              obj.y = newGY;
              obj.bombVy = 0;
              emitParticles(obj.x, obj.z, 5, 1.0, MATS.particleBomb, 0.7, newGY);
            }
          } else {
            obj.y = newGY;
            obj.bombVy = 0;
          }

          const damp = Math.pow(0.08, dt);
          obj.bombVx *= damp;
          obj.bombVz *= damp;
          if (Math.hypot(obj.bombVx, obj.bombVz) < 0.2) { obj.bombVx = 0; obj.bombVz = 0; }
          obj.group.position.set(obj.x, obj.y || 0, obj.z);
          gridUpdate(obj);
        }
      }

      if (obj.swallowing) {
        obj.swallowTime += dt;
        const p = Math.min(1, obj.swallowTime / 0.28);
        const ease = p * p;
        const tx = obj.swallowBy ? obj.swallowBy.x : obj.startX;
        const slime = obj.swallowBy;
        const r = slime.effectiveRadius;
        const syBase = obj.startY || 0;
        const tyBase = slime.y || 0;
        // Lift into the visible front of the jelly, then disappear inside it.
        const tz = slime.z + r*(1.24 - .45*ease);
        const pull = 1 - Math.pow(1-p, 3);
        obj.group.position.set(
          obj.startX + (tx + .18*r*Math.tanh(slime.vx/11) - obj.startX) * pull,
          syBase + (tyBase - syBase) * pull + r*(.72*pull + .22*Math.sin(Math.PI*p)),
          obj.startZ + (tz - obj.startZ) * pull
        );
        obj.group.rotation.x = obj.tiltDirX * Math.min(1.15, p * 1.5);
        obj.group.rotation.z = obj.tiltDirZ * Math.min(1.15, p * 1.5);
        obj.group.scale.setScalar(Math.max(.02,1-.63*p-.37*ease));

        if (p >= 1) {
          obj.alive = false;
          worldGroup.remove(obj.group);
          objects.splice(i, 1);
        }
        continue;
      }

      if (Math.abs(obj.wobbleAngle) > 0.002 || Math.abs(obj.wobbleVel) > 0.002) {
        obj.wobbleVel += -obj.wobbleAngle * 110 * dt;
        obj.wobbleVel *= Math.pow(0.008, dt);
        obj.wobbleAngle = THREE.MathUtils.clamp(obj.wobbleAngle + obj.wobbleVel * dt, -0.32, 0.32);
        obj.group.rotation.x = obj.wobbleAxisX * obj.wobbleAngle;
        obj.group.rotation.z = obj.wobbleAxisZ * obj.wobbleAngle;
      } else if (obj.group.rotation.x !== 0 || obj.group.rotation.z !== 0) {
        obj.group.rotation.x = 0;
        obj.group.rotation.z = 0;
      }

      const baseObjY = obj.y || 0;
      if (obj.hopTimer > 0) {
        obj.hopTimer = Math.max(0, obj.hopTimer - dt);
        const hp = Math.sin((obj.hopTimer / 0.3) * Math.PI);
        obj.group.position.y = baseObjY + hp * Math.min(0.55, obj.size * 0.25);
        obj.group.scale.setScalar(1 + hp * 0.09);
      } else if (obj.group.position.y !== baseObjY) {
        obj.group.position.y = baseObjY;
        obj.group.scale.setScalar(1);
      }
    }

    // 6. Particles & pulses
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) { p.active = false; p.mesh.visible = false; continue; }
      const t = p.life / p.maxLife;
      p.vy -= 14 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max((p.floorY || 0) + 0.04, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.rot * dt;
      p.mesh.rotation.y += p.rot * dt;
      const size=p.baseScale*(1-t);
      p.mesh.scale.set(size,size*(1.45-t*.6),size);
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const pl = pulses[i];
      pl.t += dt;
      const p = pl.t / pl.dur;
      if (p >= 1) {
        entitiesGroup.remove(pl.mesh);
        pl.mat.dispose();
        pulses.splice(i, 1);
      } else {
        const ease = 1 - (1 - p) * (1 - p);
        pl.mesh.scale.setScalar(pl.startRadius * (1 + ease * 0.65));
        pl.mat.opacity = (1 - p) * 0.65;
      }
    }

    // 7. Visual states, Camera (with smooth elevation follow!), Fog & Shadow Frustum
    updateObjectVisualStates(player.effectiveRadius);

    const aspect = window.innerWidth / window.innerHeight;
    const portraitBoost = aspect < .75 ? Math.max(.93,.562/aspect) : .815;
    const r = player.effectiveRadius;

    const desiredHeight = (11.2 + r * 4.12) * portraitBoost;
    const desiredBack = (11.5 + r * 3.52) * portraitBoost;
    const desiredFogNear = (28 + r * 5.4) * portraitBoost;
    const desiredFogFar = (80 + r * 12.0) * portraitBoost;

    const camLerp = dt===0 ? 1 : Math.min(1, dt * 4.5);
    camState.x += (player.x - camState.x) * Math.min(1, dt * 8.0);
    camState.z += (player.z - (2.6*Math.max(0,1-elapsedMatch/4)+.7) - camState.z) * Math.min(1, dt * 8.0);
    camState.y += (desiredHeight - camState.y) * camLerp;
    camState.targetY += ((player.y || 0) - camState.targetY) * (dt === 0 ? 1 : Math.min(1, dt * 6.0));
    camState.back += (desiredBack - camState.back) * camLerp;
    camState.fogNear += (desiredFogNear - camState.fogNear) * camLerp;
    camState.fogFar += (desiredFogFar - camState.fogFar) * camLerp;

    scene.fog.near = camState.fogNear;
    scene.fog.far = camState.fogFar;

    const shadowSpan = Math.min(76, 28 + r * 5.2);
    const snap = (shadowSpan * 2) / 1024;
    const sx = Math.round(camState.x / snap) * snap;
    const sz = Math.round(camState.z / snap) * snap;
    sunLight.shadow.camera.left = -shadowSpan;
    sunLight.shadow.camera.right = shadowSpan;
    sunLight.shadow.camera.top = shadowSpan;
    sunLight.shadow.camera.bottom = -shadowSpan;
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.target.position.set(sx, camState.targetY, sz);
    sunLight.position.set(sx + 32, 62 + camState.targetY, sz + 26);

    let shakeX = 0, shakeZ = 0;
    if (!options.steady && camShake > 0.005) {
      shakeX = (Math.random() - 0.5) * camShake * (1 + r * 0.16);
      shakeZ = (Math.random() - 0.5) * camShake * (1 + r * 0.16);
      camShake *= Math.pow(0.02, dt);
    } else {
      camShake = 0;
    }

    camera.position.set(camState.x + shakeX, camState.y + camState.targetY, camState.z + camState.back + shakeZ);
    camera.lookAt(camState.x, camState.targetY, camState.z - r * 0.14);

    // 8. HUD & Off-screen Presence System
    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.12) {
      hudSyncTimer = 0;
      updateHUD();
    }
    camera.updateMatrixWorld();
    updatePresenceSystem(player);
  }

}

// =========================================================================
// RESIZE HANDLER
// =========================================================================
function onResize() {
  const w = Math.max(1,window.innerWidth), h = Math.max(1,window.innerHeight);
  camera.aspect = w / h;
  camera.fov = w / h < 0.75 ? 48 : 43;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.low?1:1.65));
  renderer.setSize(w, h);
}
renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  if(gameState==='playing')document.getElementById('pause').click();
  document.getElementById('error').hidden=false;
});
renderer.domElement.addEventListener('webglcontextrestored',()=>{document.getElementById('error').hidden=true});
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
onResize();

setupMenu(options,{
  sound,
  playing:()=>gameState==='playing',
  pause:()=>{clearInput();gameState='paused';sound.pauseBGM();sound.ctx?.suspend()},
  resume:()=>{
    if(gameState!=='paused')return;
    sound.unlock();sound.resumeBGM();lastTime=performance.now();gameState='playing';domEl.focus();
  },
  quit:()=>{screens('menu');sound.stopBGM();sound.unlock();playBtn.focus()}
});
playBtn.disabled=false;
requestAnimationFrame(tick);

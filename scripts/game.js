import * as THREE from '../assets/three.module.min.js';
import { sound } from './audio.js';
import { createJelly, trails, COLORS as flavors } from './jelly.js';
import { decorate, paving, revealPlayer } from './town.js';
import { setupMenu } from './menu.js';
import { levels, rankOf, contacts } from './rules.js';
import {
  getStageEnvironment,
  createSkyDome,
  createTerrainAutoMaterial,
  createFrostedGlassMaterial,
  addLedgeAOBand,
  addBeveledCornice,
  addTerraceRailing,
  preloadCC0Models,
  buildInstancedScenery,
  createRisingTide,
  createUpdraftVortices,
  createSpeedStreaks,
  getMazeWallMaterials,
  createWarpPortalMesh
} from './visuals.js';

preloadCC0Models();

const options={mode:'versus',stage:'plaza',level:'Easy',assist:false,low:false,steady:false,bgm:true,sfx:true};
let difficulty=levels.Easy;
const COLORS={bg:0xffedcd,ink:0x3f2446,inkMid:0xb760fa,accent:0x0acfd7};
const BASE_ARENA_HALF = 86;
let ARENA_HALF = BASE_ARENA_HALF;
const MAZE_MAX_RADIUS = 10.5;
const HEDGE_STRADDLE_RADIUS = 4.4;
const MATCH_DURATION = 60;
const START_RADIUS = 1.50;
const MAX_RADIUS = 17.5;
const EAT_RATIO = 0.90;
const NEAR_RATIO = 1.34;
const RIVAL_EAT_RATIO = 1.28;
const GRACE_SECONDS = 15.0;
const MID_PHASE_TIME = 40.0;      // Mid-game bonus blocks rise at 40s remaining!
const DROP_TRIGGER_TIME = 25.0;   // Comeback monoliths + dynamic structures at 25s!
const GOLDEN_TIME_SEC = 15.0;     // Climax mega-structure + tide/updrafts at 15s!
const BOMB_TRIGGER_RADIUS = 2.6;
const BOMB_RESPAWN_DELAY = 12.0;
const BOMB_COUNT = 4;
const BURST_DURATION = 0.48;
const BURST_COOLDOWN = 3.0;
const RANK_LABELS = ['1ST', '2ND', '3RD', '4TH'];

// =========================================================================
// PROCEDURAL TEXTURES FOR ALL 5 EXPANDED ARCHITECTURAL STAGES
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
    // STAGE 01: PLAZA (Expanded Candy City + Outer Mega-Landmark Ring)
    const drawRoad = (x, z, w, h) => {
      ctx.fillStyle = '#dfddd4';
      ctx.fillRect(toPx(x - w / 2), toPx(z - h / 2), scalePx(w), scalePx(h));
    };
    drawRoad(0, 0, 164, 9.6);
    drawRoad(0, 0, 9.6, 164);
    drawRoad(0, -64, 164, 8.2);
    drawRoad(0, 64, 164, 8.2);
    drawRoad(-64, 0, 8.2, 164);
    drawRoad(64, 0, 8.2, 164);

    ctx.strokeStyle = 'rgba(22, 22, 26, 0.14)';
    ctx.lineWidth = 2.5;
    [-4.8, 4.8].forEach((o) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-82), toPx(o)); ctx.lineTo(toPx(82), toPx(o));
      ctx.moveTo(toPx(o), toPx(-82)); ctx.lineTo(toPx(o), toPx(82));
      ctx.stroke();
    });

    ctx.save();
    ctx.strokeStyle = '#faf9f5';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([scalePx(2.2), scalePx(2.2)]);
    ctx.beginPath();
    ctx.moveTo(toPx(-74), toPx(0)); ctx.lineTo(toPx(74), toPx(0));
    ctx.moveTo(toPx(0), toPx(-74)); ctx.lineTo(toPx(0), toPx(74));
    ctx.stroke();
    ctx.restore();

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

    drawCrosswalk(-19, 0, true);
    drawCrosswalk(19, 0, true);
    drawCrosswalk(0, -19, false);
    drawCrosswalk(0, 19, false);

    // 4 Expanded District plinths + outer landmark plazas
    fillBlock(33, 33, 44, 44, '#efeee9', 2.0);
    strokeBlock(33, 33, 44, 44, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    fillBlock(-33, 33, 44, 44, '#f6f5f0', 2.0);
    strokeBlock(-33, 33, 44, 44, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    fillBlock(-33, -33, 44, 44, '#f5f4ef', 2.0);
    strokeBlock(-33, -33, 44, 44, 'rgba(22, 22, 26, 0.09)', 2, 2.0);
    fillBlock(33, -33, 44, 44, '#eceae3', 2.0);
    strokeBlock(33, -33, 44, 44, 'rgba(22, 22, 26, 0.11)', 2, 2.0);
  } else if (stageId === 'canal') {
    // STAGE 02: CANAL (Expanded Twin Islands + 3 Bridges + Coastal Lighthouses)
    fillBlock(0, -48, 158, 66, '#f6f5f0', 3.0);
    fillBlock(0, 48, 158, 66, '#f6f5f0', 3.0);

    // Canal-side boulevards
    ctx.fillStyle = '#dfddd4';
    ctx.fillRect(toPx(-80), toPx(-18), scalePx(160), scalePx(8));
    ctx.fillRect(toPx(-80), toPx(10), scalePx(160), scalePx(8));

    // Central Teal-Tinted Architectural Water Canal (z in [-8, 8])
    const wGrad = ctx.createLinearGradient(0, toPx(-8), 0, toPx(8));
    wGrad.addColorStop(0, '#9bdcd6');
    wGrad.addColorStop(0.5, '#bcebe6');
    wGrad.addColorStop(1, '#9bdcd6');
    ctx.fillStyle = wGrad;
    ctx.fillRect(toPx(-ARENA_HALF), toPx(-8), scalePx(worldSpan), scalePx(16));
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.22)';
    ctx.lineWidth = 2;
    [-4.5, 0, 4.5].forEach((wz) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-ARENA_HALF), toPx(wz));
      ctx.lineTo(toPx(ARENA_HALF), toPx(wz));
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(22, 22, 26, 0.35)';
    ctx.lineWidth = 5;
    [-8.1, 8.1].forEach((ez) => {
      ctx.beginPath();
      ctx.moveTo(toPx(-ARENA_HALF), toPx(ez)); ctx.lineTo(toPx(ARENA_HALF), toPx(ez));
      ctx.stroke();
    });

    // 3 Bridges crossing the canal: Center (x in [-11.5, 11.5]), West (-48), East (+48)
    fillBlock(0, 0, 23, 20, '#faf9f5', 1.4);
    strokeBlock(0, 0, 23, 20, 'rgba(22, 22, 26, 0.25)', 3.5, 1.4);
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.32)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(6.5), 0, Math.PI * 2);
    ctx.stroke();

    [-48, 48].forEach((bx) => {
      fillBlock(bx, 0, 13, 20, '#e5e3da', 0.8);
      strokeBlock(bx, 0, 13, 20, 'rgba(22, 22, 26, 0.24)', 3, 0.8);
      ctx.save();
      ctx.strokeStyle = '#faf9f6';
      ctx.lineWidth = 3;
      ctx.setLineDash([scalePx(1.8), scalePx(1.8)]);
      ctx.beginPath();
      ctx.moveTo(toPx(bx), toPx(-14)); ctx.lineTo(toPx(bx), toPx(14));
      ctx.stroke();
      ctx.restore();
    });

    fillBlock(0, -38, 40, 22, '#dde6de', 3);
    fillBlock(0, 38, 40, 22, '#dde6de', 3);
    // Outer Coastal Lighthouse Plazas
    [[-66, -62], [66, 62], [-66, 62], [66, -62]].forEach(([px, pz]) => {
      fillBlock(px, pz, 24, 24, '#e6ece9', 5);
      strokeBlock(px, pz, 24, 24, 'rgba(0, 158, 145, 0.25)', 2.5, 5);
    });

    ctx.save();
    ctx.strokeStyle = '#faf9f6';
    ctx.lineWidth = 3;
    ctx.setLineDash([scalePx(2.4), scalePx(2.4)]);
    ctx.beginPath();
    ctx.moveTo(toPx(-76), toPx(-14)); ctx.lineTo(toPx(76), toPx(-14));
    ctx.moveTo(toPx(-76), toPx(14)); ctx.lineTo(toPx(76), toPx(14));
    ctx.stroke();
    ctx.restore();
  } else if (stageId === 'hill') {
    // STAGE 04: PARFAIT HILL — Sunlit Mediterranean-Dessert Terrace Resort!
    const bgGrad = ctx.createRadialGradient(toPx(0), toPx(0), scalePx(10), toPx(0), toPx(0), scalePx(105));
    bgGrad.addColorStop(0, '#fff5e4');
    bgGrad.addColorStop(0.65, '#ffe8cb');
    bgGrad.addColorStop(1, '#f7d5b2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Sunlit limestone tile grid
    ctx.strokeStyle = 'rgba(196, 132, 76, 0.11)';
    ctx.lineWidth = 2;
    for (let g = -ARENA_HALF; g <= ARENA_HALF; g += 4) {
      const p = toPx(g);
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
    }

    // Coastal turquoise water-slide run-out pools & sunlit avenues
    ctx.fillStyle = '#ffdfc4';
    ctx.fillRect(toPx(-11), toPx(-26), scalePx(22), scalePx(68));
    ctx.fillRect(toPx(-34), toPx(4), scalePx(68), scalePx(16));
    ctx.fillRect(toPx(-70), toPx(28), scalePx(140), scalePx(12));

    // Turquoise splash pools at the bottom of the two water-slides
    [[-24, -14], [24, -14]].forEach(([px, pz]) => {
      ctx.fillStyle = '#8ef0e8';
      ctx.beginPath();
      ctx.arc(toPx(px), toPx(pz), scalePx(5.2), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.stroke();
    });

    // Sunlit resort gardens on lower floor
    fillBlock(-54, 58, 36, 26, '#d9f2d8', 5);
    fillBlock(54, 58, 36, 26, '#d9f2d8', 5);

    // Central Riviera Parfait Mosaic Plaza (y=0, matches opening spawns)
    ctx.fillStyle = '#ffe5db';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(12.0), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fffaf2';
    ctx.lineWidth = scalePx(1.0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(29, 150, 214, 0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(8.8), 0, Math.PI * 2);
    ctx.stroke();

    const mosaicCols = ['#1d96d6', '#ff6b8b', '#ffbe3b', '#49dfc8'];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.fillStyle = mosaicCols[i % 4];
      ctx.beginPath();
      ctx.arc(toPx(Math.cos(a) * 10.4), toPx(Math.sin(a) * 10.4), scalePx(0.36), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stageId === 'pinball') {
    // STAGE 05: POP PINBALL — Neon Translucent Glass-Deck Arcade Playfield!
    const grad = ctx.createRadialGradient(toPx(0), toPx(4), scalePx(8), toPx(0), toPx(0), scalePx(104));
    grad.addColorStop(0, '#24b7d1');
    grad.addColorStop(0.55, '#137b9c');
    grad.addColorStop(1, '#0b3c59');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Glowing arcade dot-matrix & circuit tracks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    for (let gx = -80; gx <= 80; gx += 4) {
      for (let gz = -80; gz <= 80; gz += 4) {
        ctx.beginPath();
        ctx.arc(toPx(gx), toPx(gz), scalePx(0.18), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center cream pinball diamond
    ctx.save();
    ctx.translate(toPx(0), toPx(2));
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(-scalePx(13.5), -scalePx(13.5), scalePx(27), scalePx(27));
    ctx.strokeStyle = '#ff4b84';
    ctx.lineWidth = scalePx(0.9);
    ctx.strokeRect(-scalePx(13.5), -scalePx(13.5), scalePx(27), scalePx(27));
    ctx.restore();

    // Glowing cyan playfield rails & outer shooter lanes
    fillBlock(-50, 4, 11, 76, 'rgba(9, 44, 68, 0.5)', 3);
    strokeBlock(-50, 4, 11, 76, '#5cf2ff', 5, 3);
    fillBlock(50, 4, 11, 76, 'rgba(9, 44, 68, 0.5)', 3);
    strokeBlock(50, 4, 11, 76, '#5cf2ff', 5, 3);

    // South flipper chevron rails
    ctx.strokeStyle = '#ffe052';
    ctx.lineWidth = scalePx(1.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(toPx(-46), toPx(42)); ctx.lineTo(toPx(-12), toPx(62));
    ctx.moveTo(toPx(46), toPx(42)); ctx.lineTo(toPx(12), toPx(62));
    ctx.stroke();

    // Luminous rings visible straight through translucent glass sky-decks!
    [10.2, 24.5, 42.0, 66.0].forEach((rr, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(92, 242, 255, 0.48)' : 'rgba(255, 224, 82, 0.42)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(toPx(0), toPx(2), scalePx(rr), 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (stageId === 'maze') {
    // STAGE 06: WONDER MAZE — Sunlit Alice-in-Wonderland Royal Palace Garden (±116)!
    ctx.fillStyle = '#efe3cc';
    ctx.fillRect(0, 0, size, size);

    // 4 Saturated Pastel Royal Garden Quadrants (vividly distinct even under bright ACES sunlight!)
    fillBlock(-56, -56, 98, 98, '#f5c7d7', 6); // NW Rose Garden
    fillBlock(56, -56, 98, 98, '#bee8d4', 6);  // NE Mint Conservatory
    fillBlock(-56, 56, 98, 98, '#f7df9f', 6);  // SW Golden Tea Terrace
    fillBlock(56, 56, 98, 98, '#dac6f5', 6);   // SE Lavender Parlor

    // Soft pastel garden flagstone grid inside the 4 quadrants
    ctx.strokeStyle = 'rgba(255, 252, 245, 0.36)';
    ctx.lineWidth = 2.5;
    for (let g = -112; g <= 112; g += 8) {
      const p = toPx(g);
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
    }

    // Outer Grand Boulevard Warm Sandstone Ring (|x/z| in [94, 112])
    ctx.strokeStyle = '#e7d7bc';
    ctx.lineWidth = scalePx(18);
    ctx.strokeRect(toPx(-103), toPx(-103), scalePx(206), scalePx(206));
    ctx.strokeStyle = 'rgba(196, 142, 48, 0.48)';
    ctx.lineWidth = 4;
    ctx.strokeRect(toPx(-103), toPx(-103), scalePx(206), scalePx(206));

    // Grand Royal Cross Arteries (N/S & E/W)
    ctx.fillStyle = '#f2e6cf';
    ctx.fillRect(toPx(-11), toPx(-112), scalePx(22), scalePx(224));
    ctx.fillRect(toPx(-112), toPx(-11), scalePx(224), scalePx(22));

    // Crisp Wonderland checkerboard marble tiles along the Grand Cross
    ctx.fillStyle = 'rgba(194, 142, 54, 0.22)';
    for (let u = -108; u < 108; u += 4) {
      if ((Math.floor(u / 4)) % 2 === 0) {
        ctx.fillRect(toPx(-4), toPx(u), scalePx(4), scalePx(4));
        ctx.fillRect(toPx(0), toPx(u + 4), scalePx(4), scalePx(4));
        ctx.fillRect(toPx(u), toPx(-4), scalePx(4), scalePx(4));
        ctx.fillRect(toPx(u + 4), toPx(0), scalePx(4), scalePx(4));
      }
    }

    // 4 Mid-Courtyard Royal Medallions (Warp Portal landings at (±44, ±44))
    const qCols = [[-44, -44, '#e85284'], [44, -44, '#24b89e'], [-44, 44, '#de9c26'], [44, 44, '#8354e6']];
    qCols.forEach(([qx, qz, col]) => {
      ctx.fillStyle = '#faf0dc';
      ctx.beginPath();
      ctx.arc(toPx(qx), toPx(qz), scalePx(10.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.stroke();
    });

    // 4 Secret Corner Treasure Alcoves ((±82, ±82))
    [[-82, -82], [82, -82], [-82, 82], [82, 82]].forEach(([ax, az]) => {
      fillBlock(ax, az, 15, 15, '#faebc4', 3);
      strokeBlock(ax, az, 15, 15, '#d99a2b', 5, 3);
    });

    // Central Royal Marble Courtyard (±24) with Warm Champagne Checkerboard & Rose Compass!
    fillBlock(0, 0, 48, 48, '#f6e8cc', 5);
    ctx.fillStyle = 'rgba(218, 174, 96, 0.24)';
    for (let x = -24; x < 24; x += 4) {
      for (let z = -24; z < 24; z += 4) {
        if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) {
          ctx.fillRect(toPx(x), toPx(z), scalePx(4), scalePx(4));
        }
      }
    }
    strokeBlock(0, 0, 48, 48, 'rgba(202, 146, 42, 0.62)', 5, 5);
    ctx.fillStyle = '#fae5cf';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(13.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d99a2b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(235, 76, 126, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(8.5), 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // STAGE 03: RING (Expanded Concentric Festival Arena — Outer Torii & Pagoda Ring!)
    ctx.fillStyle = '#dde6de';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(78), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(9.5);
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(52), 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f5f4ef';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(45), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(7.5);
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(28), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#dfddd4';
    ctx.lineWidth = scalePx(7);
    ctx.beginPath();
    ctx.moveTo(toPx(-78), toPx(0)); ctx.lineTo(toPx(78), toPx(0));
    ctx.moveTo(toPx(0), toPx(-78)); ctx.lineTo(toPx(0), toPx(78));
    ctx.stroke();

    ctx.fillStyle = '#eae8e0';
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), scalePx(19), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 158, 145, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    [[0, 52], [0, -52], [52, 0], [-52, 0]].forEach(([px, pz]) => {
      ctx.fillStyle = '#faf9f5';
      ctx.beginPath();
      ctx.arc(toPx(px), toPx(pz), scalePx(9.0), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 158, 145, 0.28)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });
  }

  // Outer architectural frame
  strokeBlock(0, 0, ARENA_HALF * 2 - 2, ARENA_HALF * 2 - 2, stageId === 'pinball' ? '#5cf2ff' : stageId === 'maze' ? '#d9a43c' : 'rgba(22, 22, 26, 0.28)', stageId === 'pinball' ? 8 : 4, 0.5);

  paving(ctx, stageId, size, ARENA_HALF);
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
const burstBtn = document.getElementById('burst-btn');
const burstCdEl = document.getElementById('burst-cd');
const mazeMinimapEl = document.getElementById('maze-minimap');
const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;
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
// THREE.JS SCENE, PMREM ENVIRONMENT, SKY DOME & SOFT SHADOWS
// =========================================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(COLORS.bg);
scene.fog = new THREE.Fog(COLORS.bg, 34, 108);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 480);
camera.position.set(0, 20, 15);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.low ? 1 : 1.65));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
canvasWrap.appendChild(renderer.domElement);

const skyDome = createSkyDome();
scene.add(skyDome.mesh);

const hemiLight = new THREE.HemisphereLight(0xfffefb, 0xd8d7ce, 1.32);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffdf7, 1.48);
sunLight.position.set(36, 70, 30);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 240;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight);
scene.add(sunLight.target);

const fillLight = new THREE.DirectionalLight(0xc2f5f2, 0.55);
fillLight.position.set(-48, 34, -38);
scene.add(fillLight);

const skirt = new THREE.Mesh(
  new THREE.PlaneGeometry(760, 760),
  new THREE.MeshBasicMaterial({ color: COLORS.bg })
);
skirt.rotation.x = -Math.PI / 2;
skirt.position.y = -0.04;
scene.add(skirt);

const groundGeo = new THREE.PlaneGeometry(ARENA_HALF * 2, ARENA_HALF * 2);
const groundMat = new THREE.MeshStandardMaterial({
  map: createStageGroundTexture('plaza'),
  roughness: 0.82,
  metalness: 0.02,
  envMapIntensity: 0.45
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
ground.receiveShadow = true;
scene.add(ground);

const shadowPlane = new THREE.Mesh(
  groundGeo,
  new THREE.ShadowMaterial({ color: 0x16161a, opacity: 0.145 })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = 0.008;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

const risingTide = createRisingTide(ARENA_HALF);
scene.add(risingTide.mesh);

const speedStreaks = createSpeedStreaks(scene);
let updraftSystem = null;
let instancedScenery = null;

// =========================================================================
// SHARED GEOMETRIES & PBR ARCHITECTURAL MATERIALS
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
  pale: Array.from({length:3},()=>new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 })),
  crownTeal:new THREE.MeshBasicMaterial({color:0xffc92a}),
  itemRingMat:new THREE.MeshBasicMaterial({color:0x5cffe2,transparent:true,opacity:.7}),
  itemTeal:new THREE.MeshStandardMaterial({color:0x05efdb,emissive:0x03796a,emissiveIntensity:0.5,roughness:0.22,metalness:0.15,flatShading:true}),
  itemInk:new THREE.MeshStandardMaterial({color:0x9e32ff,emissive:0x4712aa,emissiveIntensity:0.5,roughness:0.25,metalness:0.2}),
  rush:new THREE.MeshStandardMaterial({color:0xffc624,emissive:0x8a5200,emissiveIntensity:0.45,roughness:0.25,metalness:0.25}),
  dropCap:new THREE.MeshBasicMaterial({color:0xffeb66}),
  dropTeal:new THREE.MeshStandardMaterial({color:0x20ebd6,emissive:0x096b64,emissiveIntensity:0.35,roughness:0.25}),
  particlePaper:new THREE.MeshBasicMaterial({color:0xfff9cc}),
  particleTeal:new THREE.MeshBasicMaterial({color:0x32efff}),
  particleInk:new THREE.MeshBasicMaterial({color:0xff99cf}),
  particleBomb:new THREE.MeshBasicMaterial({color:0xff3358}),
  particleGold:new THREE.MeshBasicMaterial({color:0xffe259}),
  particleDust:new THREE.MeshBasicMaterial({color:0xfff2dc}),
  bombBody:new THREE.MeshStandardMaterial({color:0x8c1142,emissive:0x3d051a,emissiveIntensity:0.55,roughness:0.28,metalness:0.25}),
  bombSpike:new THREE.MeshStandardMaterial({color:0xff2d55,emissive:0x55061a,emissiveIntensity:0.45,roughness:0.3,metalness:0.2,flatShading:true}),
  bombRing:new THREE.MeshBasicMaterial({color:0xff2e54,transparent:true,opacity:0.74,depthWrite:false}),
  feastBody:new THREE.MeshStandardMaterial({color:0xffa928,emissive:0x8a4200,emissiveIntensity:0.45,roughness:0.22,metalness:0.22}),
  feastCap:new THREE.MeshBasicMaterial({color:0xfff3b0}),
  leaderBeam:new THREE.MeshBasicMaterial({color:0xffd24c,transparent:true,opacity:0.26,depthWrite:false}),
  homingCore:new THREE.MeshStandardMaterial({color:0xff3b6e,emissive:0xff124f,emissiveIntensity:0.7,roughness:0.2,metalness:0.3}),
  homingWing:new THREE.MeshBasicMaterial({color:0xffe85c})
};
const spark=new THREE.Shape();
for(let i=0;i<10;i++){
  const a=i*Math.PI/5, r=i%2?.26:.61;
  spark[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
}
const star=new THREE.ExtrudeGeometry(spark,{depth:.14,bevelSize:.04,bevelThickness:.04});
const beamMaterial=new THREE.MeshBasicMaterial({color:0x3fffdc,transparent:true,opacity:.15,depthWrite:false});

// =========================================================================
// SPATIAL HASH GRID (Expanded for ARENA_HALF = 86) & PARTICLE POOL
// =========================================================================
const CELL_SIZE = 10;
const spatialGrid = new Map();
const cellKey = (cx, cz) => (cx + 64) * 128 + (cz + 64);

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

const PARTICLE_COUNT = 96;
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
    p.maxLife = 0.28 + Math.random() * 0.24;
    p.vx = Math.cos(ang) * spd;
    p.vz = Math.sin(ang) * spd;
    p.vy = 2.8 + Math.random() * 3.4;
    p.floorY = baseY;
    p.rot = (Math.random() - 0.5) * 10;
    p.baseScale = scale * (0.65 + Math.random() * 0.7);
    p.mesh.material = mat;
    const p0 = entities[0];
    const offset = mat === MATS.particleTeal && p0 ? Math.max(spread * .4, p0.effectiveRadius * .91) : spread * .4;
    p.mesh.position.set(x + Math.cos(ang) * offset, baseY + .33, z + Math.sin(ang) * offset);
    p.mesh.scale.setScalar(p.baseScale);
    p.mesh.visible = true;
  }
}

// =========================================================================
// WORLD PROPS, 5 EXPANDED STAGES, AUTO-SHADED 3D TERRAIN, JUMP PADS & BUMPERS
// =========================================================================
const worldGroup = new THREE.Group();
scene.add(worldGroup);

const stageGroup = new THREE.Group();
scene.add(stageGroup);

const stagePlatforms = []; // { minX, maxX, minZ, maxZ, h }
const stageSlopes = [];    // { minX, maxX, minZ, maxZ, h0, h1, axis, steep, narrow, gradX, gradZ }
const stageJumpPads = [];  // { x, z, y, r, vx, vy, vz, group, cap, ring, arrow, phase, bounceAnim }
const stageBumpers = [];   // { x, z, y, r, power, color, group, cap, ring, capMat, hitAnim }
const stageBoostPads = []; // { x, z, y, halfW, halfD, dirX, dirZ, boostSpeed, chevrons, phase }
const stageWalls = [];     // { minX, maxX, minZ, maxZ, h, kind, walkableTop, sinkY, targetSinkY, mesh, faded }
const stagePortals = [];   // { x, z, tx, tz, r, color, mesh, phase }
const mazeNavNodes = [];   // { x, z, links: number[] }
const homingMissiles = []; // { group, x, y, z, vx, vz, owner, target, life }

function getSurfaceInfo(x, z) {
  if (stagePlatforms.length === 0 && stageSlopes.length === 0) return { h: 0, slope: null };
  let maxH = 0;
  let activeSlope = null;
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
      if (h >= maxH - 0.02) {
        maxH = h;
        activeSlope = s;
      }
    }
  }
  return { h: maxH, slope: activeSlope };
}

function getSurfaceHeight(x, z) {
  return getSurfaceInfo(x, z).h;
}

function addStagePlatform(minX, maxX, minZ, maxZ, h, topColor, sideColor, trimColor = 0xfff8eb, opts = {}) {
  stagePlatforms.push({ minX, maxX, minZ, maxZ, h });
  const w = maxX - minX, d = maxZ - minZ;
  const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
  const baseY = opts.baseY || 0;
  const wallH = Math.max(0.3, h - baseY);

  if (opts.glass) {
    // Stage 5 Translucent Frosted Glass Sky-Deck with Glowing Chrome Support Pillars!
    const glassMat = createFrostedGlassMaterial(topColor);
    const deck = new THREE.Mesh(GEOS.box, glassMat);
    deck.scale.set(w, 0.34, d);
    deck.position.set(cx, h - 0.17, cz);
    deck.receiveShadow = true;
    deck.userData.ownedMat = true;
    stageGroup.add(deck);

    // Glowing neon edge frame
    const edgeMat = new THREE.MeshStandardMaterial({ color: trimColor, emissive: trimColor, emissiveIntensity: 0.65, roughness: 0.2, metalness: 0.4 });
    for (const sz of [minZ, maxZ]) {
      const bar = new THREE.Mesh(GEOS.box, edgeMat);
      bar.scale.set(w + 0.4, 0.26, 0.36);
      bar.position.set(cx, h - 0.16, sz);
      bar.userData.ownedMat = sz === minZ;
      stageGroup.add(bar);
    }
    for (const sx of [minX, maxX]) {
      const bar = new THREE.Mesh(GEOS.box, edgeMat);
      bar.scale.set(0.36, 0.26, d + 0.4);
      bar.position.set(sx, h - 0.16, cz);
      stageGroup.add(bar);
    }
    // Corner support pillars anchored to ground below
    const pillarMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.28, metalness: 0.55 });
    const corners = [
      [minX + 1.4, minZ + 1.4], [maxX - 1.4, minZ + 1.4],
      [minX + 1.4, maxZ - 1.4], [maxX - 1.4, maxZ - 1.4]
    ];
    corners.forEach(([px, pz], ci) => {
      const col = new THREE.Mesh(GEOS.cyl, pillarMat);
      col.scale.set(1.25, wallH, 1.25);
      col.position.set(px, baseY + wallH * 0.5, pz);
      col.castShadow = true;
      col.userData.ownedMat = ci === 0;
      stageGroup.add(col);
    });
    addLedgeAOBand(stageGroup, minX, maxX, minZ, maxZ, baseY, 2.2);
    return;
  }

  // World-Normal Auto-Material Terrain Block (Top tile/grass + Side stratified cliff + Height Fog!)
  const terrMat = createTerrainAutoMaterial({
    topColor,
    topAccent: opts.topAccent || topColor,
    sideColor,
    sideStripe: opts.sideStripe || sideColor,
    heightFogColor: opts.fogColor || 0xffdfc8,
    heightFogTop: 4.5,
    patternMode: opts.patternMode || 0
  });
  const body = new THREE.Mesh(GEOS.box, terrMat);
  body.scale.set(w, wallH, d);
  body.position.set(cx, baseY + wallH * 0.5, cz);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.ownedMat = true;
  stageGroup.add(body);

  // Monument Valley / Mario 3D World bright beveled cornice + ground contact AO skirt!
  addBeveledCornice(stageGroup, minX, maxX, minZ, maxZ, h, trimColor);
  addLedgeAOBand(stageGroup, minX, maxX, minZ, maxZ, baseY, 2.8);
}

function addStageSlope(minX, maxX, minZ, maxZ, h0, h1, axis, rampColor = 0xf59e3d, stripeColor = 0xfff6dd, opts = {}) {
  const w = maxX - minX, d = maxZ - minZ;
  const span = axis === 'x' ? w : d;
  const width = axis === 'x' ? d : w;
  const grade = (h1 - h0) / Math.max(0.001, span);
  const gradX = axis === 'x' ? grade : 0;
  const gradZ = axis === 'z' ? grade : 0;
  stageSlopes.push({
    minX, maxX, minZ, maxZ, h0, h1, axis,
    steep: !!opts.steep,
    narrow: !!opts.narrow,
    slide: !!opts.slide,
    gradX, gradZ
  });

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(span, 0);
  shape.lineTo(span, Math.max(0.05, h1));
  shape.lineTo(0, Math.max(0.05, h0));
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
  const mat = opts.glass
    ? createFrostedGlassMaterial(rampColor)
    : new THREE.MeshStandardMaterial({
        color: rampColor,
        roughness: opts.slide ? 0.16 : 0.36,
        metalness: opts.slide ? 0.12 : 0.06,
        emissive: opts.slide ? 0x0a5e6b : 0x000000,
        emissiveIntensity: opts.slide ? 0.25 : 0,
        envMapIntensity: opts.slide ? 1.3 : 0.9
      });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.ownedGeo = true;
  mesh.userData.ownedMat = true;

  if (axis === 'x') {
    mesh.position.set(minX, 0, minZ);
  } else {
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(maxX, 0, minZ);
  }
  stageGroup.add(mesh);

  // Crisp step stripes or water-slide chevrons on slope surface
  const stripeMat = new THREE.MeshBasicMaterial({ color: stripeColor });
  const tilt = Math.atan2(h1 - h0, span);
  const steps = opts.narrow ? 5 : 3;
  for (let k = 1; k <= steps; k++) {
    const t = k / (steps + 1);
    const bar = new THREE.Mesh(GEOS.box, stripeMat);
    bar.userData.ownedMat = k === 1;
    const sy = h0 + (h1 - h0) * t + 0.07;
    if (axis === 'x') {
      bar.scale.set(opts.narrow ? 0.38 : 0.48, 0.09, width * 0.78);
      bar.position.set(minX + span * t, sy, (minZ + maxZ) * 0.5);
      bar.rotation.z = tilt;
    } else {
      bar.scale.set(width * 0.78, 0.09, opts.narrow ? 0.38 : 0.48);
      bar.position.set((minX + maxX) * 0.5, sy, minZ + span * t);
      bar.rotation.x = -tilt;
    }
    stageGroup.add(bar);
  }

  // Side curb rails along ramp edges for crisp 3D elevation & narrow-shortcut readability
  const railMat = new THREE.MeshStandardMaterial({
    color: opts.narrow ? 0xffe042 : stripeColor,
    roughness: 0.3,
    metalness: 0.1
  });
  const railLen = Math.hypot(span, h1 - h0);
  const railMidY = (h0 + h1) * 0.5 + 0.16;
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(GEOS.box, railMat);
    rail.userData.ownedMat = side === -1;
    if (axis === 'x') {
      rail.scale.set(railLen, 0.28, 0.36);
      rail.position.set((minX + maxX) * 0.5, railMidY, (minZ + maxZ) * 0.5 + side * (width * 0.5 - 0.18));
      rail.rotation.z = tilt;
    } else {
      rail.scale.set(0.36, 0.28, railLen);
      rail.position.set((minX + maxX) * 0.5 + side * (width * 0.5 - 0.18), railMidY, (minZ + maxZ) * 0.5);
      rail.rotation.x = -tilt;
    }
    stageGroup.add(rail);
  }
}

function addJumpPad(x, z, r, vx, vy, vz, colorHex = 0x3ef5c8) {
  const y = getSurfaceHeight(x, z);
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const baseMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.35, metalness: 0.15 });
  const base = new THREE.Mesh(GEOS.cyl, baseMat);
  base.scale.set(r * 2.05, 0.30, r * 2.05);
  base.position.y = 0.15;
  base.receiveShadow = true;
  base.userData.ownedMat = true;
  group.add(base);

  const capMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.42, roughness: 0.18, metalness: 0.12 });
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

  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const arrow = new THREE.Mesh(GEOS.cone, arrowMat);
  arrow.scale.set(0.52, 0.65, 0.52);
  arrow.position.y = 1.48;
  arrow.userData.ownedMat = true;
  group.add(arrow);

  stageGroup.add(group);
  stageJumpPads.push({ x, z, y, r, vx, vy, vz, group, cap, ring, arrow, phase: Math.random() * Math.PI * 2, bounceAnim: 0 });
}

function addPinballBumper(x, z, r, power, colorHex) {
  const y = getSurfaceHeight(x, z);
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.18, metalness: 0.55, envMapIntensity: 1.3 });
  const stem = new THREE.Mesh(GEOS.cyl, baseMat);
  stem.scale.set(r * 1.68, 1.3, r * 1.68);
  stem.position.y = 0.65;
  stem.castShadow = true;
  stem.receiveShadow = true;
  stem.userData.ownedMat = true;
  group.add(stem);

  const capMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.48, roughness: 0.2, metalness: 0.22 });
  const cap = new THREE.Mesh(GEOS.cyl, capMat);
  cap.scale.set(r * 2.08, 0.66, r * 2.08);
  cap.position.y = 1.38;
  cap.castShadow = true;
  cap.userData.ownedMat = true;
  group.add(cap);

  const emblemMat = new THREE.MeshBasicMaterial({ color: 0xfffbe0 });
  const emblem = new THREE.Mesh(star, emblemMat);
  emblem.rotation.x = -Math.PI / 2;
  emblem.scale.setScalar(r * 0.96);
  emblem.position.y = 1.74;
  emblem.userData.ownedMat = true;
  group.add(emblem);

  const ringMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.76, depthWrite: false });
  const ring = new THREE.Mesh(GEOS.itemRing, ringMat);
  ring.position.y = 0.06;
  ring.scale.setScalar(r * 1.36);
  ring.userData.ownedMat = true;
  group.add(ring);

  stageGroup.add(group);
  stageBumpers.push({ x, z, y, r, power, color: colorHex, group, cap, ring, capMat, hitAnim: 0 });
}

function addBoostPad(x, z, halfW, halfD, dirX, dirZ, boostSpeed = 24, colorHex = 0x4df5ff) {
  const y = getSurfaceHeight(x, z);
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len, nz = dirZ / len;
  const group = new THREE.Group();
  group.position.set(x, y + 0.04, z);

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

function addMazeWall(minX, maxX, minZ, maxZ, h = 7.2, kind = 'marble', opts = {}) {
  const x0 = Math.min(minX, maxX), x1 = Math.max(minX, maxX);
  const z0 = Math.min(minZ, maxZ), z1 = Math.max(minZ, maxZ);
  const w = x1 - x0, d = z1 - z0;
  const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
  const mats = getMazeWallMaterials();
  const baseMat = kind === 'hedge' ? mats.hedge : kind === 'gate40' ? mats.gate40 : kind === 'gate15' ? mats.gate15 : mats.marble;

  const grp = new THREE.Group();
  grp.position.set(cx, 0, cz);

  const body = new THREE.Mesh(GEOS.box, baseMat);
  body.scale.set(w, h, d);
  body.position.y = h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  // Subtle gold/rose crown trim stripe + grounded marble plinth skirt (shares cached materials!)
  if (kind !== 'hedge') {
    const trim = new THREE.Mesh(GEOS.box, kind === 'gate40' ? mats.roseTrim : mats.goldTrim);
    trim.scale.set(w + 0.24, 0.26, d + 0.24);
    trim.position.y = h - 0.14;
    grp.add(trim);
    if (kind === 'gate40' || kind === 'gate15') {
      const plinth = new THREE.Mesh(GEOS.box, mats.marblePlinth);
      plinth.scale.set(w + 0.38, 0.36, d + 0.38);
      plinth.position.y = 0.18;
      plinth.receiveShadow = true;
      grp.add(plinth);
    }
  } else {
    // Low rose-bush crown ridge along sculpted emerald hedge
    const cap = new THREE.Mesh(GEOS.box, mats.emeraldCap);
    cap.scale.set(w * 0.88, 0.22, d * 0.88);
    cap.position.y = h + 0.08;
    grp.add(cap);
  }

  stageGroup.add(grp);
  const wall = {
    minX: x0, maxX: x1, minZ: z0, maxZ: z1, h, kind,
    walkableTop: opts.walkableTop !== undefined ? opts.walkableTop : (kind === 'marble' && h >= 6.0),
    sinkY: 0,
    targetSinkY: 0,
    mesh: grp,
    faded: false
  };
  stageWalls.push(wall);
  return wall;
}

function addWarpPortal(x, z, tx, tz, colorHex = 0x33e0cc) {
  const mesh = createWarpPortalMesh(colorHex);
  mesh.position.set(x, 0, z);
  mesh.rotation.y = Math.atan2(-x, -z);
  stageGroup.add(mesh);
  stagePortals.push({ x, z, tx, tz, r: 3.6, color: colorHex, mesh, phase: Math.random() * 6.28 });
}

function isPointInMazeWall(x, z, pad = 1.4, includeHedges = true) {
  for (let i = 0; i < stageWalls.length; i++) {
    const w = stageWalls[i];
    if (w.h + w.sinkY <= 0.35) continue;
    if (!includeHedges && w.kind === 'hedge') continue;
    if (x >= w.minX - pad && x <= w.maxX + pad && z >= w.minZ - pad && z <= w.maxZ + pad) return true;
  }
  return false;
}

function isSegmentBlockedByMazeWall(x1, z1, x2, z2, effR = 1.8) {
  if (stageWalls.length === 0) return false;
  const includeHedges = effR < HEDGE_STRADDLE_RADIUS;
  const pad = Math.min(3.8, effR * 0.58);
  const dist = Math.hypot(x2 - x1, z2 - z1);
  const steps = Math.max(2, Math.min(9, Math.ceil(dist / 5.5)));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    if (isPointInMazeWall(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, pad, includeHedges)) return true;
  }
  return false;
}

function clearStageStructures() {
  stageGroup.traverse((node) => {
    if (node.userData?.ownedGeo && node.geometry) node.geometry.dispose();
    if (node.userData?.ownedMat && node.material) node.material.dispose();
  });
  stageGroup.clear();
  if (instancedScenery) {
    scene.remove(instancedScenery.group);
    instancedScenery.dispose();
    instancedScenery = null;
  }
  if (updraftSystem) {
    scene.remove(updraftSystem.group);
    updraftSystem.dispose();
    updraftSystem = null;
  }
  for (let i = 0; i < homingMissiles.length; i++) {
    fxGroup.remove(homingMissiles[i].group);
  }
  homingMissiles.length = 0;
  risingTide.reset();
  speedStreaks.reset();
  stagePlatforms.length = 0;
  stageSlopes.length = 0;
  stageJumpPads.length = 0;
  stageBumpers.length = 0;
  stageBoostPads.length = 0;
  stageWalls.length = 0;
  stagePortals.length = 0;
  mazeNavNodes.length = 0;
}

const objects = [];
const movingObjects = [];
const dropObjects = [];
const bombRespawnTimers = [];
let initialTotalObjects = 1;

const baseFogColor = new THREE.Color(COLORS.bg);
const baseSunColor = new THREE.Color(0xfff2e1);
const goldFogTarget = new THREE.Color(0xffe09c);
const goldSunTarget = new THREE.Color(0xffcf6e);

function isCanalDry(x, z, pad = 0.9) {
  if (currentStage !== 'canal') return true;
  if (Math.abs(z) >= 8.0 + pad) return true;
  if (Math.abs(x) <= 11.5 - pad) return true;
  if (Math.abs(x + 48) <= 6.2 - pad) return true;
  if (Math.abs(x - 48) <= 6.2 - pad) return true;
  return false;
}

function clampToDryLand(x, z, pad = 1.0, prevX = null, prevZ = null) {
  const borderPad = currentStage === 'maze' ? 4.4 : 2.6;
  const limit = ARENA_HALF - borderPad - pad;
  let cx = THREE.MathUtils.clamp(x, -limit, limit);
  let cz = THREE.MathUtils.clamp(z, -limit, limit);

  if (stageWalls.length > 0) {
    // Push objects/orbs/bombs cleanly out of any unsunk maze walls!
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < stageWalls.length; i++) {
        const w = stageWalls[i];
        if (w.h + w.sinkY <= 0.35) continue;
        const nearX = THREE.MathUtils.clamp(cx, w.minX, w.maxX);
        const nearZ = THREE.MathUtils.clamp(cz, w.minZ, w.maxZ);
        const dx = cx - nearX, dz = cz - nearZ;
        const dSq = dx * dx + dz * dz;
        if (dSq < pad * pad) {
          if (dSq > 1e-6) {
            const d = Math.sqrt(dSq);
            cx = nearX + (dx / d) * (pad + 0.08);
            cz = nearZ + (dz / d) * (pad + 0.08);
          } else {
            const dl = cx - w.minX, dr = w.maxX - cx, dt = cz - w.minZ, db = w.maxZ - cz;
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) cx = w.minX - pad - 0.1;
            else if (m === dr) cx = w.maxX + pad + 0.1;
            else if (m === dt) cz = w.minZ - pad - 0.1;
            else cz = w.maxZ + pad + 0.1;
          }
          cx = THREE.MathUtils.clamp(cx, -limit, limit);
          cz = THREE.MathUtils.clamp(cz, -limit, limit);
        }
      }
    }
    return { x: cx, z: cz };
  }

  if (currentStage !== 'canal' || isCanalDry(cx, cz, pad)) {
    return { x: cx, z: cz };
  }
  if (prevX !== null && prevZ !== null && Math.abs(prevZ) < 8.0 + pad) {
    if (Math.abs(prevX) <= 11.5) {
      cx = THREE.MathUtils.clamp(cx, -(11.5 - pad), 11.5 - pad);
      return { x: cx, z: cz };
    }
    if (Math.abs(prevX + 48) <= 6.2) {
      cx = THREE.MathUtils.clamp(cx, -48 - (6.2 - pad), -48 + (6.2 - pad));
      return { x: cx, z: cz };
    }
    if (Math.abs(prevX - 48) <= 6.2) {
      cx = THREE.MathUtils.clamp(cx, 48 - (6.2 - pad), 48 + (6.2 - pad));
      return { x: cx, z: cz };
    }
  }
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
  const riseDur = extra.riseDur || 0;
  group.position.set(x, baseY + startOffsetY - (riseDur > 0 ? size * 2.4 : 0), z);
  group.rotation.y = rotY;
  if (kind !== 'bomb' && kind !== 'feastorb') {
    decorate(group, parts, kind, size, currentStage, GEOS, objects.length);
  }
  worldGroup.add(group);

  const obj = {
    group,
    parts,
    shadeIdx,
    kind,
    size,
    colliderR: size * (extra.isClimax ? 0.85 : 0.66),
    mass: size * size * massMult,
    x,
    y: baseY,
    z,
    rotY,
    visualState: -1,
    hopTimer: 0,
    stunTimer: 0,
    riseTime: 0,
    riseDur,
    riseDepth: riseDur > 0 ? size * 2.4 : 0,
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
    isClimax: !!extra.isClimax,
    climaxHp: extra.isClimax ? 3 : 0,
    climaxHitCd: 0,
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

  ARENA_HALF = stageId === 'maze' ? 116 : BASE_ARENA_HALF;
  const arenaScale = ARENA_HALF / BASE_ARENA_HALF;
  ground.scale.set(arenaScale, arenaScale, 1);
  shadowPlane.scale.set(arenaScale, arenaScale, 1);
  risingTide.mesh.scale.set(arenaScale, 1, arenaScale);

  const night = stageId === 'ring';
  const pinball = stageId === 'pinball';
  const hill = stageId === 'hill';
  const maze = stageId === 'maze';
  const bgHex = night ? 0x242249 : pinball ? 0x166d87 : hill ? 0xffdfc8 : maze ? 0xf6eedf : stageId === 'plaza' ? 0xffd4ce : 0xf6efe6;
  scene.background.set(bgHex);
  scene.fog.color.copy(scene.background);
  skirt.material.color.copy(scene.background);
  scene.environment = getStageEnvironment(renderer, stageId);
  skyDome.setStage(stageId);

  hemiLight.intensity = night ? 1.05 : pinball ? 1.24 : hill ? 1.08 : maze ? 1.16 : 1.18;
  sunLight.intensity = night ? 1.15 : pinball ? 1.48 : hill ? 1.32 : maze ? 1.38 : 1.42;
  sunLight.color.set(night ? 0xb2bdff : hill ? 0xfff0d4 : pinball ? 0xf2fbff : maze ? 0xfff6e5 : 0xfff4e4);
  baseFogColor.copy(scene.fog.color);
  baseSunColor.copy(sunLight.color);
  goldFogTarget.copy(baseFogColor).lerp(new THREE.Color(night ? 0x7a5648 : pinball ? 0x7c7455 : 0xffd98a), night ? 0.36 : 0.34);
  goldSunTarget.copy(baseSunColor).lerp(new THREE.Color(0xffc95e), night ? 0.58 : 0.48);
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
  } else if (stageId === 'maze') {
    buildStageMaze();
  } else {
    buildStageRing();
  }

  // Common opening plaza keeps all four contestants immediately visible & stocked on phones.
  for (const side of [-1, 1]) {
    for (const z of [-1, 1]) {
      addCityObject('house', 1.95, side * 5.82, z * 10.4, 0, 1);
      addCityObject('tree', 1.2, side * 4.1, z * 9.5);
      if (night) {
        addCityObject('garland', .89, side * 4.9, z * 6.86, side * z * .58);
        addCityObject('lamp', .76, side * 5.55, z * 4.4);
      } else {
        addCityObject('lamp', .82, side * 6.9, z * 5.4);
      }
      addCityObject('bench', .86, side * 2.3, z * 5.55, side * z * .27);
      addCityObject('cone', .61, side * 4.9, z * 2.15);
      addCityObject('bollard', .56, side * 1.82, z * 1.36);
    }
    addCityObject('cone', .64, side * .49, side * 6.4);
    addCityObject('bollard', .66, side * 6.22, 0);
    for (let j = 0; j < 4; j++) {
      const x = side * (9.7 + j * 4.2);
      addCityObject('bench', .76, x, side * 4, .3);
      addCityObject('cone', .55, x, -side * 3.4);
    }
  }

  // Populate high-density low-draw-call InstancedMesh foliage, flags & drifting sky clouds!
  instancedScenery = buildInstancedScenery({
    stageId,
    arenaHalf: ARENA_HALF,
    getSurfaceHeight,
    getSurfaceInfo,
    isCanalDry,
    stagePlatforms,
    stageBumpers,
    stageWalls
  });
  scene.add(instancedScenery.group);

  if (pinball) {
    updraftSystem = createUpdraftVortices([
      { x: -28, z: -18 }, { x: 28, z: -18 },
      { x: -32, z: 22 }, { x: 32, z: 22 },
      { x: 0, z: -20 }, { x: 0, z: 18 }
    ]);
    scene.add(updraftSystem.group);
  }

  initialTotalObjects = objects.length;
}

function buildStagePlaza() {
  // STAGE 01: GUMMY PARK (Expanded ±86 with Outer Ferris Wheels, Mega Cake Tower & Grand Clocktower!)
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

  // Main Boulevards extended to ±72 + Moving Convoys
  for (let d = 22; d <= 72; d += 6.2) {
    addCityObject('lamp', 0.76, d, -5.6, Math.PI / 2, 0.82);
    addCityObject('lamp', 0.76, -d, 5.6, -Math.PI / 2, 0.82);
    addCityObject('lamp', 0.76, -5.6, -d, 0, 0.82);
    addCityObject('lamp', 0.76, 5.6, d, Math.PI, 0.82);
    addCityObject('bollard', 0.46, d, 5.4, 0, 0.72);
    addCityObject('bollard', 0.46, -d, -5.4, 0, 0.72);
    addCityObject('bollard', 0.46, 5.4, -d, 0, 0.72);
    addCityObject('bollard', 0.46, -5.4, d, 0, 0.72);
  }

  const convoys = [
    { axis: 'x', fixed: 2.2, min: 20, max: 76, dir: 1 },
    { axis: 'x', fixed: -2.2, min: -76, max: -20, dir: -1 },
    { axis: 'z', fixed: 2.2, min: 20, max: 76, dir: 1 },
    { axis: 'z', fixed: -2.2, min: -76, max: -20, dir: -1 }
  ];
  convoys.forEach((lane, idx) => {
    for (let c = 0; c < 4; c++) {
      const t = lane.min + 8 + c * 6.0;
      const x = lane.axis === 'x' ? t : lane.fixed;
      const z = lane.axis === 'z' ? t : lane.fixed;
      const rotY = lane.axis === 'x' ? (lane.dir > 0 ? 0 : Math.PI) : (lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.62 : 1.44, x, z, rotY, 1.05, {
        type: 'lane', axis: lane.axis, min: lane.min, max: lane.max, dir: lane.dir, speed: 3.9 + (idx % 2) * 0.7
      });
    }
  });

  // SE Market & Parking
  for (let row = 0; row < 2; row++) {
    const rz = 21 + row * 12;
    for (let bay = 0; bay < 6; bay++) {
      const bx = 17 + bay * 6.5;
      const isVan = (row + bay) % 4 === 0;
      addCityObject(isVan ? 'van' : 'car', isVan ? 1.66 : 1.46, bx, rz, Math.PI / 2, 1.05);
    }
  }
  for (let i = 0; i < 7; i++) {
    addCityObject(i % 2 === 0 ? 'kiosk' : 'umbrella', i % 2 === 0 ? 1.02 : 0.88, 16 + i * 6.0, 45.5, 0, 0.92);
    addCityObject('cone', 0.48, 15 + i * 6.0, 15.2, 0, 0.72);
  }
  addCityObject('midrise', 2.65, 44, 43, 0, 1.18);

  // SW Café Courtyard
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'umbrella' : 'bench', i % 2 === 0 ? 0.84 : 0.70, -32 + Math.cos(a) * 9.5, 32 + Math.sin(a) * 9.5, -a, 0.88);
    addCityObject('planter', 0.52, -32 + Math.cos(a + 0.35) * 6.2, 32 + Math.sin(a + 0.35) * 6.2, 0, 0.75);
  }
  [
    ['kiosk', 1.06, -18, 19], ['kiosk', 1.12, -18, 31], ['tree', 1.52, -18, 43],
    ['tree', 1.56, -46, 19], ['house', 2.05, -45, 32], ['house', 2.25, -45, 46],
    ['house', 1.98, -32, 47], ['arch', 2.15, -32, 17], ['car', 1.48, -22, 14]
  ].forEach(([k, s, x, z]) => addCityObject(k, s, x, z, Math.random() * 0.4, 1.05));

  // NW Residential
  [
    ['house', 1.95, -20, -20], ['house', 2.18, -33, -20], ['house', 2.38, -46, -20],
    ['house', 2.08, -20, -33], ['arch',  2.42, -33, -33], ['midrise', 2.75, -46, -33],
    ['house', 2.22, -20, -46], ['midrise', 2.85, -33, -46], ['midrise', 3.05, -46, -46]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), 1.12);
    addCityObject('bush', 0.86, x + 4.4, z + 3.6, 0, 0.85);
    addCityObject('tree', 1.52, x - 4.2, z + 4.2, 0, 0.96);
  });

  // NE Skyline
  [
    ['midrise', 2.55, 20, -19], ['midrise', 2.88, 33, -19], ['tower', 3.55, 46, -19],
    ['midrise', 2.78, 20, -32], ['landmark', 3.65, 33, -32], ['twin', 4.35, 46, -32],
    ['tower',   3.45, 20, -46], ['twin',    4.15, 33, -46], ['tower', 4.85, 46, -46]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), k === 'landmark' ? 2.1 : 1.28, null, { isLandmark: k === 'landmark' });
    addCityObject('planter', 0.56, x - 4.6, z + 4.8, 0, 0.78);
  });

  // NEW OUTER MEGA-LANDMARK RING (±64..76): Giant Candy Ferris Wheels, Mega Cake Tower & Grand Towers!
  addCityObject('ferris', 4.25, 68, -66, Math.PI / 4, 2.25, null, { isLandmark: true });
  addCityObject('ferris', 4.05, -68, 66, -Math.PI / 4, 2.15, null, { isLandmark: true });
  addCityObject('landmark', 4.55, 68, 68, 0, 2.4, null, { isLandmark: true });
  addCityObject('landmark', 4.45, -68, -68, Math.PI / 4, 2.35, null, { isLandmark: true });
  [
    ['tower', 3.9, 68, -28], ['twin', 4.4, 68, 28],
    ['tower', 3.9, -68, -28], ['twin', 4.4, -68, 28],
    ['midrise', 3.1, -28, -72], ['tower', 3.9, 28, -72],
    ['midrise', 3.1, -28, 72], ['tower', 3.9, 28, 72]
  ].forEach(([k, s, x, z]) => addCityObject(k, s, x, z, 0, 1.32));

  for (let p = -76; p <= 76; p += 11) {
    addCityObject('tree', 1.58, p, -80.5, p, 0.98);
    addCityObject('tree', 1.58, p, 80.5, p, 0.98);
    addCityObject('tree', 1.58, -80.5, p, p, 0.98);
    addCityObject('tree', 1.58, 80.5, p, p, 0.98);
  }
}

function buildStageCanal() {
  // STAGE 02: SWISS SODA (Expanded ±86 with Coastal Lighthouses, Fountains & Extended Bridges!)
  for (let x = -74; x <= 74; x += 6.0) {
    if (Math.abs(x) < 12 || Math.abs(Math.abs(x) - 48) < 7.2) continue;
    addCityObject('bollard', 0.46, x, -9.8, 0, 0.72);
    addCityObject('bollard', 0.46, x, 9.8, 0, 0.72);
    addCityObject('bench', 0.70, x, -19.5, 0, 0.84);
    addCityObject('bench', 0.70, x, 19.5, Math.PI, 0.84);
  }

  [
    { fixed: -14, min: -76, max: 76, dir: 1 },
    { fixed: 14,  min: -76, max: 76, dir: -1 }
  ].forEach((lane) => {
    for (let g = 0; g < 3; g++) {
      for (let c = 0; c < 3; c++) {
        const x = -64 + g * 54 + c * 5.2;
        addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.62 : 1.44, x, lane.fixed, lane.dir > 0 ? 0 : Math.PI, 1.05, {
          type: 'lane', axis: 'x', min: lane.min, max: lane.max, dir: lane.dir, speed: 4.1
        });
      }
    }
  });

  [-48, 48].forEach((bx) => {
    for (let bz = -6; bz <= 6; bz += 4.0) {
      addCityObject('car', 1.46, bx + (bz === 0 ? -1.8 : 1.8), bz, Math.PI / 2, 1.06);
    }
  });

  [-1, 1].forEach((sz) => {
    addCityObject('fountain', 2.05, 0, sz * 38, 0, 1.15);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'umbrella' : 'planter', i % 2 === 0 ? 0.84 : 0.52, Math.cos(a) * 10.5, sz * 38 + Math.sin(a) * 8.0, a, 0.85);
    }
    addCityObject('bush', 0.88, -14, sz * 32, 0, 0.88);
    addCityObject('bush', 0.88, 14, sz * 32, 0, 0.88);
    addCityObject('tree', 1.50, -17, sz * 42, 0, 0.98);
    addCityObject('tree', 1.50, 17, sz * 42, 0, 0.98);
    addCityObject('kiosk', 1.04, 0, sz * 26, 0, 0.92);
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      addCityObject('person', 0.46, Math.cos(ang) * 6.5, sz * 38 + Math.sin(ang) * 6.5, ang, 0.85, {
        type: 'orbit', cx: 0, cz: sz * 38, r: 6.5, angle: ang, speed: sz * 0.34
      });
    }
  });

  // South Island Villas & Midrises
  [
    ['house', 1.98, -28, 30], ['house', 2.18, -48, 30], ['arch', 2.25, -28, 48], ['midrise', 2.72, -48, 48],
    ['house', 2.02,  28, 30], ['house', 2.24,  48, 30], ['midrise', 2.65, 28, 48], ['tower', 3.45, 48, 48],
    ['midrise', 2.95, -24, 68], ['tower', 3.75, 24, 68]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), 1.15);
    addCityObject('tree', 1.52, x + 5.2, z - 4.4, 0, 0.98);
  });

  // North Island Skyline & Outer Coastal Lighthouses!
  [
    ['midrise', 2.62, -28, -30], ['tower', 3.55, -48, -30], ['tower', 3.85, -28, -48], ['twin', 4.35, -48, -48],
    ['midrise', 2.68,  28, -30], ['tower', 3.65,  48, -30], ['landmark', 3.75, 28, -48], ['twin', 4.55, 48, -48],
    ['tower', 3.95, -24, -68], ['twin', 4.45, 24, -68]
  ].forEach(([k, s, x, z], idx) => {
    addCityObject(k, s, x, z, (idx % 2) * (Math.PI / 2), k === 'landmark' ? 2.1 : 1.25, null, { isLandmark: k === 'landmark' });
    addCityObject('planter', 0.54, x - 4.5, z + 5.0, 0, 0.78);
  });

  // Outer Coastal Lighthouses & Harbor Mega-District!
  addCityObject('lighthouse', 4.15, -68, -64, 0, 2.3, null, { isLandmark: true });
  addCityObject('lighthouse', 4.15, 68, 64, Math.PI, 2.3, null, { isLandmark: true });
  addCityObject('ferris', 4.10, 68, -64, Math.PI / 4, 2.2, null, { isLandmark: true });
  addCityObject('landmark', 4.25, -68, 64, -Math.PI / 4, 2.2, null, { isLandmark: true });
}

function buildStageRing() {
  // STAGE 03: NIGHT FESTIVAL (Expanded ±86 with Outer Torii Gates & Five-Story Pagodas!)
  [[0, 52], [0, -52], [52, 0], [-52, 0]].forEach(([px, pz]) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'bollard' : 'cone', 0.44, px + Math.cos(a) * 5.2, pz + Math.sin(a) * 5.2, a, 0.75);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      addCityObject('bench', 0.68, px + Math.cos(a) * 8.2, pz + Math.sin(a) * 8.2, -a + Math.PI / 2, 0.84);
    }
  });

  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const kind = i % 4 === 0 ? 'tree' : i % 4 === 1 ? 'bush' : i % 4 === 2 ? 'umbrella' : 'planter';
    const sz = kind === 'tree' ? 1.50 : kind === 'bush' ? 0.86 : kind === 'umbrella' ? 0.84 : 0.50;
    addCityObject(kind, sz, Math.cos(a) * 62, Math.sin(a) * 62, -a, 0.9);
  }

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    addCityObject(i % 3 === 0 ? 'van' : 'car', i % 3 === 0 ? 1.62 : 1.44, Math.cos(a) * 52, Math.sin(a) * 52, -a, 1.05, {
      type: 'orbit', cx: 0, cz: 0, r: 52, angle: a, speed: 0.095
    });
  }

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.19;
    const kind = i % 4 === 0 ? 'arch' : i % 4 === 1 ? 'kiosk' : 'house';
    const sz = kind === 'kiosk' ? 1.06 : kind === 'arch' ? 2.18 : 2.02 + (i % 3) * 0.14;
    addCityObject(kind, sz, Math.cos(a) * 36.5, Math.sin(a) * 36.5, -a, 1.1);
    addCityObject('lamp', 0.74, Math.cos(a) * 28.5, Math.sin(a) * 28.5, -a, 0.82);
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'midrise' : 'tower', i % 2 === 0 ? 2.75 : 3.55, Math.cos(a) * 14.5, Math.sin(a) * 14.5, -a, 1.25);
  }
  addCityObject('landmark', 4.15, 0, -35, Math.PI / 4, 2.4, null, { isLandmark: true });

  // OUTER GRAND FESTIVAL SHRINE RING (r = 72): 4 Vermilion Torii Gates + 4 Five-Story Pagodas!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    addCityObject('torii', 3.85, Math.cos(a) * 72, Math.sin(a) * 72, -a + Math.PI / 2, 2.1, null, { isLandmark: true });
    const pa = a + Math.PI / 4;
    addCityObject('pagoda', 4.25, Math.cos(pa) * 72, Math.sin(pa) * 72, -pa, 2.35, null, { isLandmark: true });
  }

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addCityObject('person', 0.46, Math.cos(a) * 22, Math.sin(a) * 22, -a, 0.85, {
      type: 'orbit', cx: 0, cz: 0, r: 22, angle: a, speed: -0.18
    });
  }
}

function buildStageHill() {
  // STAGE 04: PARFAIT HILL — Sunlit Mediterranean-Dessert 3-Tier Terrace Resort (±86)!
  // World-normal Auto-Shaded Terraces (Limestone/Matcha/Terracotta top + Stratified Cliff sides + Cornice + AO!)
  const fogHex = 0xffdfc8;
  // 2F Terraces (y = 3.2)
  addStagePlatform(-58, 58, -52, -20, 3.2, 0xa8ec94, 0xd9874c, 0xfffaf0, { topAccent: 0x8cd97c, sideStripe: 0xb86232, fogColor: fogHex }); // North Riviera Matcha Terrace
  addStagePlatform(-74, -28, -18, 30, 3.2, 0xfff3d4, 0xd4854a, 0xffc6d3, { topAccent: 0xf7e1b2, sideStripe: 0xb86232, fogColor: fogHex }); // West Vanilla Villa Terrace
  addStagePlatform(28, 74, -18, 30, 3.2, 0x9ef2e4, 0xd4854a, 0xfffaf0, { topAccent: 0x7be3d2, sideStripe: 0xb86232, fogColor: fogHex });   // East Mint Coastal Terrace
  addStagePlatform(-28, 28, 36, 70, 3.2, 0xffe296, 0xd9874c, 0xfffaf0, { topAccent: 0xf5cc6c, sideStripe: 0xb86232, fogColor: fogHex });   // South Mango Overlook

  // 3F Summit Parfait Crown (y = 6.6)
  addStagePlatform(-24, 24, -74, -46, 6.6, 0xffb3cb, 0xde7a45, 0xfffdf8, { baseY: 3.2, topAccent: 0xff94b5, sideStripe: 0xb5532c, fogColor: fogHex });

  // Monument Valley / Mario 3D World Sheer-Cliff Railings along drop-off edges (open at ramps!)
  addTerraceRailing(stageGroup, -56, -20.5, -28, -20.5, 3.2, 0xfffaf0, 0x1d96d6);
  addTerraceRailing(stageGroup, 28, -20.5, 56, -20.5, 3.2, 0xfffaf0, 0x1d96d6);
  addTerraceRailing(stageGroup, -28.5, -16, -28.5, 4, 3.2, 0xfffaf0, 0xff6b8b);
  addTerraceRailing(stageGroup, 28.5, -16, 28.5, 4, 3.2, 0xfffaf0, 0xff6b8b);
  addTerraceRailing(stageGroup, -22, -46.5, -9, -46.5, 6.6, 0xfffaf0, 0xffc83b);
  addTerraceRailing(stageGroup, 9, -46.5, 22, -46.5, 6.6, 0xfffaf0, 0xffc83b);

  // WIDE BOULEVARD RAMPS (usable by all sizes)
  addStageSlope(-7.5, 7.5, -20, -11.5, 3.2, 0, 'z', 0xf59e3d, 0xfff7e2); // Center-North 1F -> 2F
  addStageSlope(-28, -18, 9, 20, 3.2, 0, 'x', 0xf59e3d, 0xfff7e2);       // West 1F -> 2F
  addStageSlope(18, 28, 9, 20, 0, 3.2, 'x', 0xf59e3d, 0xfff7e2);         // East 1F -> 2F
  addStageSlope(-7.5, 7.5, 27, 36, 0, 3.2, 'z', 0xf59e3d, 0xfff7e2);     // South 1F -> 2F
  addStageSlope(-34, -24, -52, -43, 3.2, 6.6, 'x', 0xff7da4, 0xfff7e2);  // North-West 2F -> 3F
  addStageSlope(24, 34, -52, -43, 6.6, 3.2, 'x', 0xff7da4, 0xfff7e2);    // North-East 2F -> 3F

  // NARROW STEEP SHORTCUT STAIRS (Small slimes zip up fast; giants > 3.1 blocked or slowed!)
  addStageSlope(-26.5, -21.5, -20, -14.5, 3.2, 0, 'z', 0x1fd1e0, 0xfffbe0, { steep: true, narrow: true, slide: true }); // West Turquoise Water-Slide / Shortcut!
  addStageSlope(21.5, 26.5, -20, -14.5, 3.2, 0, 'z', 0x1fd1e0, 0xfffbe0, { steep: true, narrow: true, slide: true });   // East Turquoise Water-Slide / Shortcut!
  addStageSlope(-2.6, 2.6, -46, -40.5, 6.6, 3.2, 'z', 0x24d8e8, 0xfffbe0, { steep: true, narrow: true, slide: true });  // Summit Center Steep Water-Slide!
  addStageSlope(-50, -45, 30, 35.5, 3.2, 0, 'z', 0xff6b8b, 0xfffbe0, { steep: true, narrow: true });
  addStageSlope(45, 50, 30, 35.5, 3.2, 0, 'z', 0xff6b8b, 0xfffbe0, { steep: true, narrow: true });

  // 9 Bouncy Jelly Jump Pads (1F -> 2F & 2F -> 3F aerial shortcuts!)
  addJumpPad(-15, -15, 2.15, -1.5, 21.0, -12.0, 0x3ef5c8);
  addJumpPad(15, -15, 2.15, 1.5, 21.0, -12.0, 0x3ef5c8);
  addJumpPad(0, -34, 2.25, 0, 22.0, -16.5, 0xffdf42);
  addJumpPad(-16, 30, 2.05, 4.0, 21.0, 12.0, 0x3ef5c8);
  addJumpPad(16, 30, 2.05, -4.0, 21.0, 12.0, 0x3ef5c8);
  addJumpPad(-40, 36, 2.05, 0, 21.0, -13.5, 0xff7da4);
  addJumpPad(40, 36, 2.05, 0, 21.0, -13.5, 0xff7da4);
  addJumpPad(-65, -26, 2.1, 13.5, 21.0, -5.0, 0xffdf42);
  addJumpPad(65, -26, 2.1, -13.5, 21.0, -5.0, 0xffdf42);

  // 1F Lower Convoys
  [
    { fixed: 23.0, min: -68, max: 68, dir: 1 },
    { fixed: 32.0, min: -68, max: 68, dir: -1 }
  ].forEach((lane) => {
    for (let g = 0; g < 2; g++) {
      for (let c = 0; c < 3; c++) {
        const x = -54 + g * 58 + c * 5.4;
        addCityObject(c === 1 ? 'van' : 'car', c === 1 ? 1.58 : 1.40, x, lane.fixed, lane.dir > 0 ? 0 : Math.PI, 1.05, {
          type: 'lane', axis: 'x', min: lane.min, max: lane.max, dir: lane.dir, speed: 3.9
        });
      }
    }
  });

  // 1F Outer Resort Gardens + Mega Ferris Wheel & Coastal Lighthouse!
  addCityObject('ferris', 4.15, -62, 62, Math.PI / 4, 2.25, null, { isLandmark: true });
  addCityObject('lighthouse', 4.25, 62, 62, -Math.PI / 4, 2.3, null, { isLandmark: true });
  [-1, 1].forEach((sx) => {
    addCityObject('fountain', 1.85, sx * 48, 52, 0, 1.12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addCityObject(i % 2 === 0 ? 'umbrella' : 'cone', i % 2 === 0 ? 0.85 : 0.48, sx * 48 + Math.cos(a) * 9.5, 52 + Math.sin(a) * 7.5, a, 0.85);
    }
    addCityObject('kiosk', 1.12, sx * 42, 42, 0, 0.96);
    addCityObject('tree', 1.52, sx * 72, 42, 0, 0.98);
    addCityObject('house', 2.15, sx * 72, 54, 0, 1.15);
  });

  // 2F West & East Riviera Villa Terraces (Kenney CC0 Houses, Garages, Trees & Parasols!)
  [-1, 1].forEach((sx) => {
    for (let z = -14; z <= 24; z += 8) {
      addCityObject(Math.abs(z) % 16 === 0 ? 'umbrella' : 'bench', Math.abs(z) % 16 === 0 ? 0.84 : 0.78, sx * 33, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0.88);
    }
    [
      ['kiosk', 1.08, 42, -12], ['tree', 1.52, 42, 2], ['house', 2.08, 42, 16],
      ['house', 2.22, 56, -10], ['midrise', 2.75, 56, 6], ['tower', 3.55, 56, 22],
      ['house', 2.28, 68, -6], ['midrise', 2.95, 68, 12], ['fountain', 1.8, 48, 24]
    ].forEach(([k, s, x, z]) => addCityObject(k, s, sx * x, z, sx > 0 ? 0 : Math.PI, 1.14));
  });

  // 2F South Mango Overlook
  for (let x = -20; x <= 20; x += 8) {
    addCityObject(x === 0 ? 'fountain' : 'umbrella', x === 0 ? 1.75 : 0.85, x, 44, 0, 0.9);
  }
  addCityObject('arch', 2.32, 0, 56, 0, 1.18);
  addCityObject('house', 2.15, -16, 58, 0.2, 1.14);
  addCityObject('house', 2.15, 16, 58, -0.2, 1.14);
  addCityObject('midrise', 2.85, -20, 64, 0, 1.2);
  addCityObject('midrise', 2.85, 20, 64, 0, 1.2);

  // 2F North Matcha Terrace (Framing the 3F Summit!)
  for (let x = -52; x <= 52; x += 8) {
    if (Math.abs(x) < 12) continue;
    addCityObject(Math.abs(x) % 16 === 0 ? 'kiosk' : 'bush', Math.abs(x) % 16 === 0 ? 1.08 : 0.88, x, -26, 0, 0.92);
  }
  [
    ['house', 2.08, -40, -35], ['midrise', 2.75, -48, -44], ['tree', 1.54, -34, -30],
    ['house', 2.08,  40, -35], ['midrise', 2.75,  48, -44], ['tree', 1.54,  34, -30],
    ['tower', 3.65, -68, -42], ['tower', 3.65, 68, -42], ['twin', 4.25, -68, -64], ['twin', 4.25, 68, -64]
  ].forEach(([k, s, x, z]) => addCityObject(k, s, x, z, 0, 1.2));

  // 3F Summit Parfait Crown (King-of-the-Hill Summit + High-ground Rolling Bomb!)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'cone' : 'bush', i % 2 === 0 ? 0.56 : 0.92, Math.cos(a) * 14, -60 + Math.sin(a) * 8.5, a, 1.15);
  }
  addCityObject('landmark', 3.95, 0, -64, Math.PI / 4, 2.35, null, { isLandmark: true });
  addCityObject('midrise', 2.75, -17, -64, 0, 1.25);
  addCityObject('midrise', 2.75, 17, -64, 0, 1.25);
}

function buildStagePinball() {
  // STAGE 05: POP PINBALL — Translucent Glass-Floor Neon Arcade Sky-Deck Arena (±86)!
  // 2F Translucent Frosted Glass Sky-Deck (y = 3.0) + Side Glass Balconies (y = 3.0)
  addStagePlatform(-46, 46, -68, -36, 3.0, 0xcffaff, 0x2084ad, 0x5cf2ff, { glass: true });
  addStagePlatform(-74, -56, -18, 28, 3.0, 0xffd1e8, 0x2084ad, 0xff5e94, { glass: true });
  addStagePlatform(56, 74, -18, 28, 3.0, 0xd1ffe8, 0x2084ad, 0x3ef5c8, { glass: true });

  // 3F Top Neon Jackpot Glass Bridge (y = 6.0)
  addStagePlatform(-20, 20, -78, -56, 6.0, 0xfff5c7, 0x2084ad, 0xffe042, { glass: true, baseY: 3.0 });

  // Wide Glass/Neon Shooter Ramps (1F -> 2F & 2F -> 3F)
  addStageSlope(-38, -26, -36, -24, 3.0, 0, 'z', 0xff5e87, 0xfff5c0);
  addStageSlope(26, 38, -36, -24, 3.0, 0, 'z', 0xff5e87, 0xfff5c0);
  addStageSlope(-32, -20, -66, -58, 3.0, 6.0, 'x', 0xffe042, 0xffffff, { glass: true });
  addStageSlope(20, 32, -66, -58, 6.0, 3.0, 'x', 0xffe042, 0xffffff, { glass: true });

  // Narrow Steep Neon Shortcut Ramps (Small slimes zip straight onto side glass balconies!)
  addStageSlope(-56, -49, 10, 15.2, 3.0, 0, 'x', 0x5cf2ff, 0xffffff, { steep: true, narrow: true, slide: true });
  addStageSlope(49, 56, 10, 15.2, 0, 3.0, 'x', 0x5cf2ff, 0xffffff, { steep: true, narrow: true, slide: true });

  // 5 Glowing Jump Pads (1F -> 2F Glass Deck, Side Balconies & 2F -> 3F Bridge!)
  addJumpPad(0, -25, 2.2, 0, 21.0, -17.0, 0xffe042);
  addJumpPad(-50, 38, 2.15, 0, 16.0, -17.5, 0x5cf2ff);
  addJumpPad(50, 38, 2.15, 0, 16.0, -17.5, 0x5cf2ff);
  addJumpPad(-64, -22, 2.1, 14.0, 20.5, -8.0, 0xff5e94);
  addJumpPad(64, -22, 2.1, -14.0, 20.5, -8.0, 0x3ef5c8);

  // 9 Giant Chrome-Rimmed Star Pinball Bumpers (7 on 1F + 2 elevated on 2F Glass Deck!)
  addPinballBumper(-15, -14, 2.8, 23.0, 0xff477e);
  addPinballBumper(15, -14, 2.8, 23.0, 0xffd23f);
  addPinballBumper(-17, 15, 2.8, 23.0, 0x2de6c5);
  addPinballBumper(17, 15, 2.8, 23.0, 0xa855f7);
  addPinballBumper(0, 28, 3.1, 24.5, 0xff477e);
  addPinballBumper(-35, 4, 2.6, 22.0, 0xffd23f);
  addPinballBumper(35, 4, 2.6, 22.0, 0x2de6c5);
  addPinballBumper(-36, -50, 2.5, 21.5, 0xff477e); // On 2F Glass Deck!
  addPinballBumper(36, -50, 2.5, 21.5, 0x5cf2ff);  // On 2F Glass Deck!

  // 7 High-Contrast Turbo Chevron Boost Lanes
  addBoostPad(-50, -2, 4.4, 22, 0, -1, 27, 0x5cf2ff);  // West Shooter Lane (North)
  addBoostPad(50, -2, 4.4, 22, 0, -1, 27, 0x5cf2ff);   // East Shooter Lane (North)
  addBoostPad(0, -42, 5.4, 4.2, 0, 1, 26, 0xff477e);   // 2F Glass Deck Dive Launcher (South!)
  addBoostPad(-26, 48, 12, 4.0, 1, 0, 25, 0xff5e87);   // South-West Flipper Lane (East)
  addBoostPad(26, 48, 12, 4.0, -1, 0, 25, 0xff5e87);   // South-East Flipper Lane (West)
  addBoostPad(-65, 6, 3.6, 12, 0, -1, 25, 0xffe042);   // West Balcony Turbo Runway!
  addBoostPad(65, 6, 3.6, 12, 0, -1, 25, 0xffe042);    // East Balcony Turbo Runway!

  // Orbiting Pinball Pegs & Coins
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    addCityObject(i % 2 === 0 ? 'cone' : 'bollard', i % 2 === 0 ? 0.50 : 0.54, Math.cos(a) * 22, 2 + Math.sin(a) * 22, -a, 0.92, {
      type: 'orbit', cx: 0, cz: 2, r: 22, angle: a, speed: 0.24
    });
  }

  for (let z = -22; z <= 22; z += 7.5) {
    addCityObject('bollard', 0.48, -50, z, 0, 0.78);
    addCityObject('bollard', 0.48, 50, z, 0, 0.78);
  }
  [-1, 1].forEach((sx) => {
    for (let i = 0; i < 5; i++) {
      addCityObject(i % 2 === 0 ? 'planter' : 'bench', i % 2 === 0 ? 0.62 : 0.76, sx * (24 + i * 4.2), 38, 0, 0.88);
    }
    addCityObject('kiosk', 1.12, sx * 27, -14, 0, 1.0);
    addCityObject('kiosk', 1.12, sx * 27, 22, 0, 1.0);
    addCityObject('tree', 1.48, sx * 42, -18, 0, 1.02);
    addCityObject('tree', 1.48, sx * 42, 22, 0, 1.02);
    // Side Glass Balcony props (y = 3.0)
    addCityObject('kiosk', 1.14, sx * 65, -8, 0, 1.05);
    addCityObject('house', 2.15, sx * 65, 20, 0, 1.18);
    // Outer Arcade Mega-Skyline
    addCityObject('tower', 3.65, sx * 66, 56, 0, 1.28);
    addCityObject('house', 2.18, sx * 36, 62, 0, 1.16);
    addCityObject('car', 1.48, sx * 12, 48, sx > 0 ? Math.PI : 0, 1.06);
  });
  addCityObject('arch', 2.35, 0, 60, 0, 1.2);
  addCityObject('ferris', 4.20, -68, 68, Math.PI / 4, 2.25, null, { isLandmark: true });
  addCityObject('ferris', 4.20, 68, 68, -Math.PI / 4, 2.25, null, { isLandmark: true });

  // 2F & 3F Glass Deck Jackpot Plaza
  for (let x = -30; x <= 30; x += 10) {
    if (Math.abs(x) < 9) continue;
    addCityObject('planter', 0.64, x, -42, 0, 0.94);
    addCityObject('house', 2.12, x, -52, 0, 1.16);
  }
  addCityObject('midrise', 2.75, -28, -46, 0, 1.22);
  addCityObject('midrise', 2.75, 28, -46, 0, 1.22);
  addCityObject('tower', 3.75, -66, -58, 0, 1.28);
  addCityObject('tower', 3.75, 66, -58, 0, 1.28);
  addCityObject('landmark', 3.95, 0, -68, Math.PI / 4, 2.4, null, { isLandmark: true });
}

function buildStageMaze() {
  // STAGE 06: WONDER MAZE — Ultra-Giant Sunlit Royal Palace Hedge Labyrinth (±116 = 232x232)!
  // 4-Layer "Growth × Inedible Walls" System:
  //   1) 3-Tier Corridor Scale: Grand Arteries (18-22w), Medium Corridors (11-14w), Secret Narrow Alleys (5.4w)
  //   2) Tall Marble Walls (h=7.2, never edible, walkable rooftop catwalks via Jump Pads!)
  //   3) Low Sculpted Boxwood Hedges (h=2.3, solid when small, smoothly straddlable when giant >= 4.4!)
  //   4) 3-Phase Dynamic Shifts: 40s gate40 sink, 25s Alcove Rooftop Jump Pads, 15s gate15 Coliseum Open!

  // 1. Outer Palace Perimeter Marble Walls (4.0 thick, h=7.2)
  addMazeWall(-116, 116, -116, -112, 7.2, 'marble');
  addMazeWall(-116, 116, 112, 116, 7.2, 'marble');
  addMazeWall(-116, -112, -112, 112, 7.2, 'marble');
  addMazeWall(112, 116, -112, 112, 7.2, 'marble');

  // Helper to place quadrant-mirrored walls cleanly from positive (u, v) coordinates
  const addQuadWall = (sx, sz, u0, u1, v0, v1, h, kind, opts) => {
    addMazeWall(sx * u0, sx * u1, sz * v0, sz * v1, h, kind, opts);
  };

  // 2. Cardinal Grand Artery Shifting Portcullis Gates (gate40 — sink at 40s!)
  addMazeWall(-11, 11, -78, -74, 7.2, 'gate40', { walkableTop: false });
  addMazeWall(-11, 11, 74, 78, 7.2, 'gate40', { walkableTop: false });
  addMazeWall(-78, -74, -11, 11, 7.2, 'gate40', { walkableTop: false });
  addMazeWall(74, 78, -11, 11, 7.2, 'gate40', { walkableTop: false });

  // 3. Build 4 Distinct Royal Palace Quadrants (NW Rose, NE Mint, SW Gold, SE Lavender)
  const quads = [
    { sx: -1, sz: -1, portalCol: 0xff5c8a }, // NW Rose Garden -> warps to SE (+44, +44)
    { sx:  1, sz: -1, portalCol: 0x33e0cc }, // NE Mint Conservatory -> warps to SW (-44, +44)
    { sx: -1, sz:  1, portalCol: 0xffc845 }, // SW Golden Tea Terrace -> warps to NE (+44, -44)
    { sx:  1, sz:  1, portalCol: 0x9c72f0 }  // SE Lavender Parlor -> warps to NW (-44, -44)
  ];

  const roseFinialSpots = [];
  const goldUrnSpots = [];

  for (let qi = 0; qi < quads.length; qi++) {
    const { sx, sz, portalCol } = quads[qi];

    // A) Inner Coliseum Ring (gate15 — sinks at 15s Golden Time to open ±44 Royal Coliseum!)
    addQuadWall(sx, sz, 9, 28, 24, 28, 7.2, 'gate15', { walkableTop: false });
    addQuadWall(sx, sz, 24, 28, 9, 24, 7.2, 'gate15', { walkableTop: false });

    // B) Outer Citadel Marble Ring (separates ±94..112 Outer Grand Boulevard from interior)
    addQuadWall(sx, sz, 90, 94, 11, 44, 7.2, 'marble'); // leaves 22w artery & 14w mid-gate [44..58]
    addQuadWall(sx, sz, 90, 94, 58, 94, 7.2, 'marble');
    addQuadWall(sx, sz, 11, 44, 90, 94, 7.2, 'marble');
    addQuadWall(sx, sz, 58, 90, 90, 94, 7.2, 'marble');
    goldUrnSpots.push(
      { x: sx * 92, y: 7.45, z: sz * 92 },
      { x: sx * 92, y: 7.45, z: sz * 44 },
      { x: sx * 44, y: 7.45, z: sz * 92 }
    );

    // C) Mid-Catwalk Marble Spine (5.0-wide walkable rooftop catwalks at y=7.2!)
    addQuadWall(sx, sz, 57.5, 62.5, 11, 38, 7.2, 'marble'); // leaves 12w pass [38..50]
    addQuadWall(sx, sz, 57.5, 62.5, 50, 74, 7.2, 'marble'); // leaves 16w pass [74..90]
    addQuadWall(sx, sz, 11, 38, 57.5, 62.5, 7.2, 'marble'); // leaves 19.5w mid-plaza entry
    goldUrnSpots.push(
      { x: sx * 60, y: 7.45, z: sz * 12.5 },
      { x: sx * 60, y: 7.45, z: sz * 72.5 },
      { x: sx * 12.5, y: 7.45, z: sz * 60 }
    );

    // D) Secret Corner Treasure Alcove (u,v in [74..90]):
    //    West marble wall ends at v=84.6 leaving exact 5.4-wide Narrow Secret Alley [84.6..90]!
    //    North gate40 wall opens wide at 40s!
    addQuadWall(sx, sz, 70, 74, 70, 84.6, 7.2, 'marble');
    addQuadWall(sx, sz, 74, 90, 70, 74, 7.2, 'gate40', { walkableTop: false });
    goldUrnSpots.push({ x: sx * 72, y: 7.45, z: sz * 72 });

    // E) Sculpted Emerald Boxwood Hedges (h=2.3, straddlable at effR >= 4.4, NEVER edible!)
    addQuadWall(sx, sz, 39, 57.5, 31.6, 34.4, 2.3, 'hedge', { walkableTop: false }); // Mid-plaza rose screen
    addQuadWall(sx, sz, 74.6, 77.4, 15, 44, 2.3, 'hedge', { walkableTop: false });   // Parallel E/W channel splitter
    addQuadWall(sx, sz, 11, 44, 74.6, 77.4, 2.3, 'hedge', { walkableTop: false });   // Parallel N/S channel splitter
    addQuadWall(sx, sz, 39, 41.8, 11, 24, 2.3, 'hedge', { walkableTop: false });     // Inner garden hedge
    addQuadWall(sx, sz, 44, 46.8, 62.5, 74.6, 2.3, 'hedge', { walkableTop: false }); // Outer-mid divider

    // Rose blossom clusters perched along sculpted hedges (batched into 1 InstancedMesh below!)
    for (let t = 0; t <= 4; t++) {
      roseFinialSpots.push(
        { x: sx * (41 + t * 3.8), y: 2.55, z: sz * 33.0 },
        { x: sx * 76.0, y: 2.55, z: sz * (18 + t * 6.0) },
        { x: sx * (15 + t * 6.5), y: 2.55, z: sz * 76.0 }
      );
    }

    // F) Permanent Rooftop Jump Pad (launches directly onto the y=7.2 Mid-Catwalk Marble Spine!)
    addJumpPad(sx * 51.5, sz * 22.0, 2.15, sx * 9.6, 27.5, 0, 0x3ef5c8);

    // G) Corner Rose-Mirror Warp Portal -> teleports diagonally to opposite Mid-Courtyard Medallion!
    addWarpPortal(sx * 102, sz * 102, -sx * 44, -sz * 44, portalCol);
  }

  // 4. Batched Ornamental Hedge Roses & Golden Marble Urns (Only 2 draw calls for the whole palace!)
  const mats = getMazeWallMaterials();
  const dummy = new THREE.Object3D();
  if (roseFinialSpots.length > 0) {
    const rInst = new THREE.InstancedMesh(GEOS.dodeca, mats.roseTrim, roseFinialSpots.length);
    for (let i = 0; i < roseFinialSpots.length; i++) {
      const sp = roseFinialSpots[i];
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(0, i * 0.8, 0);
      dummy.scale.set(0.75, 0.55, 0.75);
      dummy.updateMatrix();
      rInst.setMatrixAt(i, dummy.matrix);
    }
    rInst.instanceMatrix.needsUpdate = true;
    stageGroup.add(rInst);
  }
  if (goldUrnSpots.length > 0) {
    const uInst = new THREE.InstancedMesh(GEOS.sphere, mats.goldTrim, goldUrnSpots.length);
    for (let i = 0; i < goldUrnSpots.length; i++) {
      const sp = goldUrnSpots[i];
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1.25, 1.35, 1.25);
      dummy.updateMatrix();
      uInst.setMatrixAt(i, dummy.matrix);
    }
    uInst.instanceMatrix.needsUpdate = true;
    stageGroup.add(uInst);
  }
  const staticMarbleWalls = stageWalls.filter(w => w.kind === 'marble');
  if (staticMarbleWalls.length > 0) {
    const pInst = new THREE.InstancedMesh(GEOS.box, mats.marblePlinth, staticMarbleWalls.length);
    pInst.receiveShadow = true;
    for (let i = 0; i < staticMarbleWalls.length; i++) {
      const w = staticMarbleWalls[i];
      dummy.position.set((w.minX + w.maxX) * 0.5, 0.18, (w.minZ + w.maxZ) * 0.5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set((w.maxX - w.minX) + 0.38, 0.36, (w.maxZ - w.minZ) + 0.38);
      dummy.updateMatrix();
      pInst.setMatrixAt(i, dummy.matrix);
    }
    pInst.instanceMatrix.needsUpdate = true;
    stageGroup.add(pInst);
  }

  // 5. Safe prop placer (guarantees ZERO edible props ever clip inside a maze wall!)
  const addMazeProp = (kind, sz, x, z, rotY = 0, massMult = 1.0, motion = null, extra = {}) => {
    if (isPointInMazeWall(x, z, sz * 0.52 + 0.65, true)) return null;
    return addCityObject(kind, sz, x, z, rotY, massMult, motion, extra);
  };

  // Grand Cross Artery Royal Lanterns, Teacups & Chess Pawns (clear of ±11 walls!)
  for (let d = 16; d <= 68; d += 8.5) {
    addMazeProp('bollard', 0.54, d, -5.8, 0, 0.82);
    addMazeProp('cone', 0.52, d, 5.8, 0, 0.82);
    addMazeProp('bollard', 0.54, -d, 5.8, 0, 0.82);
    addMazeProp('cone', 0.52, -d, -5.8, 0, 0.82);
    addMazeProp('cone', 0.52, -5.8, -d, 0, 0.82);
    addMazeProp('bollard', 0.54, 5.8, -d, 0, 0.82);
    addMazeProp('cone', 0.52, 5.8, d, 0, 0.82);
    addMazeProp('bollard', 0.54, -5.8, d, 0, 0.82);
  }

  // Quadrant Rich Wonderland Population (Small -> Medium -> Large -> Outer Landmarks!)
  for (let qi = 0; qi < quads.length; qi++) {
    const { sx, sz } = quads[qi];

    // Mid-Courtyard Royal Garden Fountain & Orbiting Tea-Party Parade around (±44, ±44)!
    addMazeProp('fountain', 1.95, sx * 44, sz * 44, 0, 1.25);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      addMazeProp(k % 2 === 0 ? 'cone' : 'planter', k % 2 === 0 ? 0.54 : 0.62,
        sx * 44 + Math.cos(a) * 8.2, sz * 44 + Math.sin(a) * 8.2, -a, 0.92,
        { type: 'orbit', cx: sx * 44, cz: sz * 44, r: 8.2, angle: a, speed: sx * sz * 0.24 });
    }
    addMazeProp('umbrella', 0.92, sx * 34, sz * 44, 0, 0.95);
    addMazeProp('bench', 0.82, sx * 44, sz * 52, 0, 0.90);
    addMazeProp('kiosk', 1.16, sx * 51, sz * 51, 0, 1.05);

    // Inner Garden Corridors (u in [14..54], v in [14..28])
    addMazeProp('bush', 0.86, sx * 33, sz * 18, 0, 0.90);
    addMazeProp('tree', 1.48, sx * 49, sz * 15, 0, 1.02);
    addMazeProp('bench', 0.78, sx * 19, sz * 35, 0, 0.88);
    addMazeProp('kiosk', 1.12, sx * 21, sz * 46, 0, 1.02);
    addMazeProp('house', 2.08, sx * 33, sz * 49, 0, 1.16);
    addMazeProp('tree', 1.54, sx * 19, sz * 68, 0, 1.02);
    addMazeProp('house', 2.15, sx * 34, sz * 68, 0, 1.18);

    // Outer Parallel Maze Channels (u in [65..86], v in [14..66])
    for (let v = 18; v <= 62; v += 11) {
      addMazeProp(v % 22 === 0 ? 'kiosk' : 'bush', v % 22 === 0 ? 1.14 : 0.84, sx * 68.5, sz * v, 0, 0.96);
      addMazeProp(v % 22 === 0 ? 'tree' : 'umbrella', v % 22 === 0 ? 1.52 : 0.88, sx * 83.5, sz * v, 0, 0.98);
    }
    addMazeProp('house', 2.18, sx * 83, sz * 51, 0, 1.18);
    addMazeProp('midrise', 2.75, sx * 68, sz * 53, 0, 1.25);

    // Outer N/S Parallel Channels (v in [65..86], u in [16..64])
    addMazeProp('kiosk', 1.15, sx * 22, sz * 83, 0, 1.02);
    addMazeProp('house', 2.15, sx * 36, sz * 83, 0, 1.18);
    addMazeProp('midrise', 2.72, sx * 53, sz * 83, 0, 1.25);
    addMazeProp('bush', 0.88, sx * 52, sz * 68, 0, 0.92);

    // Secret Corner Treasure Alcove Rich Loot (u,v in [76..88], accessible early via 5.4w narrow alley!)
    addMazeProp('planter', 0.56, sx * 78, sz * 78, 0, 1.25);
    addMazeProp('cone', 0.54, sx * 86, sz * 78, 0, 1.25);
    addMazeProp('cone', 0.54, sx * 78, sz * 86, 0, 1.25);
    addMazeProp('kiosk', 1.12, sx * 85, sz * 85, 0, 1.35);

    // Outer Grand Boulevard Mega-Structures (±103 ring — Giant-tier feast!)
    addMazeProp('midrise', 2.95, sx * 103, sz * 26, 0, 1.32);
    addMazeProp('tower', 3.65, sx * 103, sz * 68, 0, 1.38);
    addMazeProp('midrise', 2.95, sx * 26, sz * 103, 0, 1.32);
    addMazeProp('tower', 3.65, sx * 68, sz * 103, 0, 1.38);
    // Signature Royal Landmarks along the outer boulevard!
    const lmKind = qi === 0 ? 'ferris' : qi === 1 ? 'landmark' : qi === 2 ? 'ferris' : 'landmark';
    addMazeProp(lmKind, 4.10, sx * 103, sz * 46, Math.PI / 4, 2.35, null, { isLandmark: true });
    addMazeProp('arch', 2.35, sx * 46, sz * 103, Math.PI / 2, 1.24);
  }

  // Moving Royal Garden Carriages patrolling the Outer Grand Boulevard (±103)!
  [
    { axis: 'x', fixed: -103, min: -92, max: 92, dir: 1 },
    { axis: 'x', fixed: 103,  min: -92, max: 92, dir: -1 },
    { axis: 'z', fixed: -103, min: -92, max: 92, dir: -1 },
    { axis: 'z', fixed: 103,  min: -92, max: 92, dir: 1 }
  ].forEach((lane) => {
    for (let c = 0; c < 4; c++) {
      const t = -72 + c * 48;
      const x = lane.axis === 'x' ? t : lane.fixed;
      const z = lane.axis === 'z' ? t : lane.fixed;
      const rotY = lane.axis === 'x' ? (lane.dir > 0 ? 0 : Math.PI) : (lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      addCityObject(c % 2 === 0 ? 'car' : 'van', c % 2 === 0 ? 1.46 : 1.64, x, z, rotY, 1.08, {
        type: 'lane', axis: lane.axis, min: lane.min, max: lane.max, dir: lane.dir, speed: 4.8
      });
    }
  });

  // 6. Connected Maze Waypoint Graph for Silky Corner-Navigating CPU AI!
  // Indices: 0=center, 1..4=cardinal inner, 5..8=mid-plazas, 9..16=outer gateways, 17..20=cardinal outer, 21..24=corners
  const nodes = [
    { x: 0, z: 0, links: [1, 2, 3, 4] },                  // 0: Center Courtyard
    { x: 0, z: -44, links: [0, 5, 6, 17] },               // 1: North Artery Mid
    { x: 0, z: 44, links: [0, 7, 8, 18] },                // 2: South Artery Mid
    { x: -44, z: 0, links: [0, 5, 7, 19] },               // 3: West Artery Mid
    { x: 44, z: 0, links: [0, 6, 8, 20] },                // 4: East Artery Mid
    { x: -44, z: -44, links: [1, 3, 9, 10] },             // 5: NW Mid-Plaza
    { x: 44, z: -44, links: [1, 4, 11, 12] },             // 6: NE Mid-Plaza
    { x: -44, z: 44, links: [2, 3, 13, 14] },             // 7: SW Mid-Plaza
    { x: 44, z: 44, links: [2, 4, 15, 16] },              // 8: SE Mid-Plaza
    { x: -51, z: -103, links: [5, 17, 21] },              // 9: NW Outer North Gate
    { x: -103, z: -51, links: [5, 19, 21] },              // 10: NW Outer West Gate
    { x: 51, z: -103, links: [6, 17, 22] },               // 11: NE Outer North Gate
    { x: 103, z: -51, links: [6, 20, 22] },               // 12: NE Outer East Gate
    { x: -51, z: 103, links: [7, 18, 23] },               // 13: SW Outer South Gate
    { x: -103, z: 51, links: [7, 19, 23] },               // 14: SW Outer West Gate
    { x: 51, z: 103, links: [8, 18, 24] },                // 15: SE Outer South Gate
    { x: 103, z: 51, links: [8, 20, 24] },                // 16: SE Outer East Gate
    { x: 0, z: -103, links: [1, 9, 11] },                 // 17: North Boulevard
    { x: 0, z: 103, links: [2, 13, 15] },                 // 18: South Boulevard
    { x: -103, z: 0, links: [3, 10, 14] },                // 19: West Boulevard
    { x: 103, z: 0, links: [4, 12, 16] },                 // 20: East Boulevard
    { x: -102, z: -102, links: [9, 10] },                 // 21: NW Portal Corner
    { x: 102, z: -102, links: [11, 12] },                 // 22: NE Portal Corner
    { x: -102, z: 102, links: [13, 14] },                 // 23: SW Portal Corner
    { x: 102, z: 102, links: [15, 16] }                   // 24: SE Portal Corner
  ];
  for (let i = 0; i < nodes.length; i++) mazeNavNodes.push(nodes[i]);
}

// =========================================================================
// FIELD POWER-UP ITEMS, UNDERDOG RUBBER-BAND, HOMING BOMBS & 3-PHASE STRUCTURES
// =========================================================================
const itemsGroup = new THREE.Group();
scene.add(itemsGroup);
const fieldItems = [];
let itemSpawnTimer = 0;
let midPhaseTriggered = false;
let dropTriggered = false;

const ITEM_TYPES = [
  { kind: 'magnet', label: 'MAGNET', dur: 6.0 },
  { kind: 'surge',  label: 'SURGE',  dur: 5.0 },
  { kind: 'rush',   label: 'RUSH',   dur: 5.0 }
];

function getStageItemSpots() {
  if (currentStage === 'canal') {
    return [
      { x: -26, z: -14 }, { x: 26, z: -14 }, { x: -26, z: 14 }, { x: 26, z: 14 },
      { x: 0, z: -24 }, { x: 0, z: 24 }, { x: -48, z: 0 }, { x: 48, z: 0 },
      { x: -48, z: -38 }, { x: 48, z: 38 }
    ];
  }
  if (currentStage === 'ring') {
    return [
      { x: 30, z: 30 }, { x: -30, z: 30 }, { x: 30, z: -30 }, { x: -30, z: -30 },
      { x: 0, z: 28 }, { x: 0, z: -28 }, { x: 28, z: 0 }, { x: -28, z: 0 },
      { x: 52, z: 52 }, { x: -52, z: -52 }
    ];
  }
  if (currentStage === 'hill') {
    return [
      { x: -44, z: 4 }, { x: 44, z: 4 }, { x: -34, z: -34 }, { x: 34, z: -34 },
      { x: 0, z: -52 }, { x: 0, z: 48 }, { x: -24, z: 36 }, { x: 24, z: 36 },
      { x: -16, z: -56 }, { x: 16, z: -56 }
    ];
  }
  if (currentStage === 'pinball') {
    return [
      { x: -26, z: 0 }, { x: 26, z: 0 }, { x: 0, z: -48 }, { x: -28, z: -48 },
      { x: 28, z: -48 }, { x: -26, z: 30 }, { x: 26, z: 30 }, { x: 0, z: 44 },
      { x: -64, z: 4 }, { x: 64, z: 4 }
    ];
  }
  if (currentStage === 'maze') {
    return [
      { x: 0, z: -38 }, { x: 0, z: 38 }, { x: -38, z: 0 }, { x: 38, z: 0 },
      { x: -44, z: -44 }, { x: 44, z: -44 }, { x: -44, z: 44 }, { x: 44, z: 44 },
      { x: -82, z: -82 }, { x: 82, z: -82 }, { x: -82, z: 82 }, { x: 82, z: 82 },
      { x: 0, z: -103 }, { x: 0, z: 103 }, { x: -103, z: 0 }, { x: 103, z: 0 }
    ];
  }
  return [
    { x: -24, z: 0 }, { x: 24, z: 0 }, { x: 0, z: -24 }, { x: 0, z: 24 },
    { x: 34, z: 34 }, { x: -34, z: 34 }, { x: -34, z: -34 }, { x: 34, z: -34 },
    { x: 56, z: 0 }, { x: -56, z: 0 }
  ];
}

function clearFieldItems() {
  for (let i = 0; i < fieldItems.length; i++) {
    itemsGroup.remove(fieldItems[i].group);
  }
  fieldItems.length = 0;
}

function spawnFieldItem(forcedKind = null, forcedPos = null) {
  if (fieldItems.length >= 4) return;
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
  const crystal = def.kind === 'rush' ? new THREE.Mesh(star, MATS.rush) :
    def.kind === 'surge' ? new THREE.Mesh(GEOS.sphere, MATS.itemInk) : new THREE.Mesh(GEOS.octa, MATS.itemTeal);
  crystal.scale.set(.98, 1.16, .98);
  crystal.position.y = 1.75;
  crystal.castShadow = true;
  group.add(crystal);

  const beam = new THREE.Mesh(GEOS.cylLow, beamMaterial);
  beam.scale.set(0.32, 4.8, 0.32);
  beam.position.y = 2.4;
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
    dur: def.kind === 'magnet' ? difficulty.duration : def.dur,
    x: chosen.x,
    y: baseY,
    z: chosen.z,
    phase: Math.random() * Math.PI * 2,
    alive: true
  });
}

function spawnBomb(showPulse = false, forcedPos = null) {
  const spots = getStageItemSpots().filter((s) => isCanalDry(s.x, s.z, 1.3));
  const pool = spots.length ? spots : [{ x: 0, z: 22 }, { x: 0, z: -22 }, { x: 22, z: 0 }];
  const order = pool.slice().sort(() => Math.random() - 0.5);

  let chosen = forcedPos || order[0];
  if (!forcedPos) {
    let bestClearance = -1;
    for (let i = 0; i < order.length; i++) {
      const cand = order[i];
      let minBombD = Infinity, minItemD = Infinity, minEntD = Infinity;
      for (let o = 0; o < objects.length; o++) {
        if (objects[o].alive && objects[o].isBomb) {
          const d = Math.hypot(objects[o].x - cand.x, objects[o].z - cand.z);
          if (d < minBombD) minBombD = d;
        }
      }
      for (let f = 0; f < fieldItems.length; f++) {
        const d = Math.hypot(fieldItems[f].x - cand.x, fieldItems[f].z - cand.z);
        if (d < minItemD) minItemD = d;
      }
      for (let e = 0; e < entities.length; e++) {
        if (!entities[e].alive) continue;
        const d = Math.hypot(entities[e].x - cand.x, entities[e].z - cand.z);
        if (d < minEntD) minEntD = d;
      }
      if (minBombD >= 14 && minItemD >= 7 && minEntD >= 10) {
        chosen = cand;
        break;
      }
      const clearance = Math.min(minBombD, minEntD * 1.1, minItemD * 1.4);
      if (clearance > bestClearance) { bestClearance = clearance; chosen = cand; }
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

function scatterFeastOrbs(bx, by, bz, count = 6, spreadBase = 5.4, massMult = 2.6, orbSize = 0.95, ignoreEnt = null, ignoreDur = 0) {
  const baseAng = Math.random() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const a = baseAng + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const spreadDist = spreadBase + Math.random() * 2.8;
    const target = clampToDryLand(bx + Math.cos(a) * spreadDist, bz + Math.sin(a) * spreadDist, 1.1, bx, bz);
    const endY = getSurfaceHeight(target.x, target.z);
    const orb = addCityObject('feastorb', orbSize, bx, bz, a, massMult, null, {
      isDrop: true,
      baseY: endY,
      startY: 1.25,
      flyDur: 0.54 + i * 0.035,
      flyStartY: by,
      flyEndX: target.x,
      flyEndY: endY,
      flyEndZ: target.z,
      flyArcH: 6.2 + (i % 2) * 1.8
    });
    orb.visualState = 99;
    orb.ignoreEnt = ignoreEnt;
    orb.ignoreTimer = ignoreDur;
  }
}

function detonateBomb(obj, ent, shrinkFactor = 0.78) {
  if (obj && !obj.alive) return;
  const bx = obj ? obj.x : ent.x;
  const by = obj ? (obj.y || 0) : (ent.y || 0);
  const bz = obj ? obj.z : ent.z;

  if (obj) {
    obj.alive = false;
    gridRemove(obj);
    worldGroup.remove(obj.group);
    const idx = objects.indexOf(obj);
    if (idx !== -1) objects.splice(idx, 1);
    bombRespawnTimers.push(BOMB_RESPAWN_DELAY);
  }

  emitParticles(bx, bz, 20, 2.5, MATS.particleBomb, 1.38, by);
  spawnPulse(bx, bz, Math.max(2.8, ent.effectiveRadius * 1.25), 0xff2e54, 0.52, by);
  camShake = Math.max(camShake, 0.65);
  hitStopTimer = Math.max(hitStopTimer, 0.032);
  sound.playBombPop();

  ent.targetRadius = Math.max(START_RADIUS * 1.15, ent.targetRadius * shrinkFactor);
  ent.bounceVel = -2.3;
  if (ent.isPlayer) {
    comboCount = 0;
    comboTimer = 0;
    comboBadge.classList.remove('show', 'fever');
    showEventToast('!', 'BOMB POP!', true);
    fxTimer = Math.max(fxTimer, 0.35);
    screenFx.classList.add('active');
  }

  scatterFeastOrbs(bx, by, bz, 6, 5.6 + ent.effectiveRadius * 0.45, 2.6, 0.95, ent, 1.6);
}

function spawnHomingBomb(owner, target) {
  if (!target || !target.alive) return;
  const group = new THREE.Group();
  const core = new THREE.Mesh(GEOS.sphere, MATS.homingCore);
  core.scale.setScalar(1.35);
  group.add(core);
  const wingL = new THREE.Mesh(GEOS.cone, MATS.homingWing);
  wingL.scale.set(0.45, 0.9, 0.25);
  wingL.rotation.z = 1.2;
  wingL.position.x = -0.8;
  const wingR = wingL.clone();
  wingR.rotation.z = -1.2;
  wingR.position.x = 0.8;
  group.add(wingL, wingR);

  const sx = owner.x, sy = (owner.y || 0) + 1.4, sz = owner.z;
  group.position.set(sx, sy, sz);
  fxGroup.add(group);
  homingMissiles.push({ group, x: sx, y: sy, z: sz, vx: 0, vz: 0, owner, target, life: 7.5 });
  sound.playHomingLaunch();
  if (owner.isPlayer) showEventToast('★', 'HOMING BOMB!', false);
}

function hitClimaxStructure(obj, attacker, dmg = 1) {
  if (!obj.alive || !obj.isClimax || obj.climaxHitCd > 0) return;
  obj.climaxHitCd = 0.45;
  obj.climaxHp = Math.max(0, obj.climaxHp - dmg);
  obj.wobbleVel = 9.0;
  hitStopTimer = Math.max(hitStopTimer, 0.036);
  camShake = Math.max(camShake, 0.55);
  emitParticles(obj.x, obj.z, 14, 2.2, MATS.particleGold, 1.35, obj.y || 0);
  spawnPulse(obj.x, obj.z, obj.size * 1.1, 0xffd242, 0.48, obj.y || 0);
  sound.playClimaxHit(obj.climaxHp);

  if (obj.climaxHp <= 0) {
    // SHATTER! Huge golden feast jackpot accessible even to small slimes!
    obj.alive = false;
    gridRemove(obj);
    worldGroup.remove(obj.group);
    const idx = objects.indexOf(obj);
    if (idx !== -1) objects.splice(idx, 1);
    scatterFeastOrbs(obj.x, obj.y || 0, obj.z, 10, 6.5, 3.2, 1.05);
    if (attacker && attacker.isPlayer) {
      showEventToast('★', 'JACKPOT SHATTER!', false);
      applyGrowth(attacker, 6.5);
    }
  } else if (attacker && attacker.isPlayer) {
    showEventToast('★', `CRACK! (${obj.climaxHp} LEFT)`, false);
  }
}

// =========================================================================
// 3-PHASE DYNAMIC STAGE STRUCTURES (40s Rise / 25s Drop+Aerial / 15s Climax!)
// =========================================================================
function triggerMidPhase40s() {
  midPhaseTriggered = true;
  if (currentStage === 'maze') {
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      if (w.kind === 'gate40') {
        w.targetSinkY = -(w.h + 0.8);
        const cx = (w.minX + w.maxX) * 0.5, cz = (w.minZ + w.maxZ) * 0.5;
        emitParticles(cx, cz, 8, 2.2, MATS.particleDust, 1.25, 0.2);
        spawnPulse(cx, cz, 4.2, 0xc49bff, 0.55, 0.1);
      }
    }
    sound.playWallSink();
  }
  const spots = getStageItemSpots().filter((s) => isCanalDry(s.x, s.z, 2.0));
  const kinds = currentStage === 'pinball'
    ? ['kiosk', 'house', 'midrise', 'kiosk', 'house']
    : ['house', 'kiosk', 'arch', 'midrise', 'fountain'];
  for (let i = 0; i < Math.min(10, spots.length); i++) {
    const sp = spots[i];
    const ang = (i / 10) * Math.PI * 2;
    let ox = sp.x + Math.cos(ang) * 5.2;
    let oz = sp.z + Math.sin(ang) * 5.2;
    // Nudge clear of boost pads / jump pads so dynamic structures never obstruct launchers!
    for (let bp = 0; bp < stageBoostPads.length; bp++) {
      const pad = stageBoostPads[bp];
      if (Math.abs(ox - pad.x) < pad.halfW + 2.5 && Math.abs(oz - pad.z) < pad.halfD + 2.5) {
        ox += (ox >= pad.x ? 1 : -1) * (pad.halfW + 4.0);
      }
    }
    const pos = clampToDryLand(ox, oz, 1.8, sp.x, sp.z);
    if (stageWalls.length > 0 && isPointInMazeWall(pos.x, pos.z, 1.6, true)) continue;
    const kind = kinds[i % kinds.length];
    const sz = kind === 'kiosk' ? 1.15 : kind === 'fountain' ? 1.75 : kind === 'midrise' ? 2.65 : 2.15;
    const obj = addCityObject(kind, sz, pos.x, pos.z, ang, 1.35, null, { riseDur: 0.95 });
    emitParticles(pos.x, pos.z, 6, 1.5, MATS.particleDust, 1.1, obj.y || 0);
    if (i < 4) spawnPulse(pos.x, pos.z, 2.4, 0xffd242, 0.45, obj.y || 0);
  }
  if (currentStage !== 'maze') sound.playPhaseSpawn();
  showEventToast('▲', currentStage === 'maze' ? 'GATES OPENED!' : 'NEW BLOCKS!', false);
  camShake = Math.max(camShake, currentStage === 'maze' ? 0.36 : 0.28);
}

function triggerComebackDrop() {
  dropTriggered = true;
  let dropCenter =
    currentStage === 'canal'   ? { x: 0, z: 0 } :
    currentStage === 'ring'    ? { x: 0, z: 28 } :
    currentStage === 'hill'    ? { x: 0, z: -30 } :
    currentStage === 'pinball' ? { x: 0, z: -48 } :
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
      if (score > bestScore) { bestScore = score; bestSpot = s; }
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
    const obj = addCityObject('dropcube', 1.12, pos.x, pos.z, a, 3.4, null, { isDrop: true, startY: 22 + i * 2.2 });
    obj.visualState = 99;
    for (let p = 0; p < obj.parts.length; p++) {
      obj.parts[p].mesh.material = obj.parts[p].role === 'dropcap' ? MATS.dropCap : MATS.dropTeal;
    }
  }

  // Phase 2 Stage-Specific Dynamic Structures at 25s!
  if (currentStage === 'hill') {
    // Pop-up Temporary Express Jump Pads & Side Bridge Ramp to Summit!
    addJumpPad(-24, -40, 2.25, 13.5, 22.0, -10.5, 0xffdf42);
    addJumpPad(24, -40, 2.25, -13.5, 22.0, -10.5, 0xffdf42);
    spawnPulse(-24, -40, 3.2, 0xffdf42, 0.55, 3.2);
    spawnPulse(24, -40, 3.2, 0xffdf42, 0.55, 3.2);
  } else if (currentStage === 'pinball') {
    // Pop-up Express Launch Pads straight onto the 3F Glass Bridge + Bonus Bumper!
    addJumpPad(-16, -48, 2.2, 9.5, 21.5, -13.0, 0xffe042);
    addJumpPad(16, -48, 2.2, -9.5, 21.5, -13.0, 0xffe042);
    addPinballBumper(0, 2, 2.6, 25.0, 0xffe042);
    spawnPulse(0, 2, 3.8, 0xffe042, 0.55, 0);
  } else if (currentStage === 'maze') {
    // Pop-up 4 Golden Rooftop Jump Pads inside the Secret Corner Alcoves -> launch onto y=7.2 Citadel Catwalks!
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addJumpPad(sx * 82, sz * 82, 2.25, sx * 10.6, 27.5, 0, 0xffdf42);
        spawnPulse(sx * 82, sz * 82, 3.6, 0xffdf42, 0.58, 0.1);
      }
    }
  } else {
    // Stages 1-3: Sky-Drop 2 High-Nutrition Bonus Landmarks!
    const lmSpots = currentStage === 'canal' ? [{ x: -24, z: -26 }, { x: 24, z: 26 }] : [{ x: -24, z: -24 }, { x: 24, z: 24 }];
    lmSpots.forEach((pt, idx) => {
      const lm = addCityObject('landmark', 2.85, pt.x, pt.z, idx * 0.8, 2.2, null, { isLandmark: true, startY: 26 + idx * 3 });
      spawnPulse(pt.x, pt.z, 3.2, 0xffd242, 0.55, lm.y || 0);
    });
  }

  sound.playDropImpact();
  spawnPulse(dropCenter.x, dropCenter.z, 3.5, COLORS.accent, 0.38, getSurfaceHeight(dropCenter.x, dropCenter.z));
  showEventToast('◆', currentStage === 'maze' ? 'ROOFTOP JUMP PADS!' : (currentStage === 'hill' || currentStage === 'pinball') ? 'BONUS + JUMP PADS!' : 'BONUS DROP!', false);
  camShake = Math.max(camShake, 0.38);
}

function triggerGoldenClimax15s(player) {
  goldenTimeTriggered = true;
  sound.playGoldenTime();
  spawnPulse(player.x, player.z, Math.max(2.6, player.effectiveRadius * 1.8), 0xffc92a, 0.58, player.y);
  camShake = Math.max(camShake, 0.36);

  if (currentStage === 'maze') {
    // Sink the 8 Inner Coliseum marble walls to open the grand ±44 Royal Coliseum!
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      if (w.kind === 'gate15') {
        w.targetSinkY = -(w.h + 0.8);
        const cx = (w.minX + w.maxX) * 0.5, cz = (w.minZ + w.maxZ) * 0.5;
        emitParticles(cx, cz, 8, 2.4, MATS.particleGold, 1.3, 0.2);
        spawnPulse(cx, cz, 4.6, 0xffe042, 0.6, 0.1);
      }
    }
    sound.playWallSink();
  }

  // Spawn Super-Giant Climax Finish Structure (edible whole by giants OR 3-hit shatterable by small slimes!)
  const spot =
    currentStage === 'hill'    ? { x: 0, z: -56 } :
    currentStage === 'pinball' ? { x: 0, z: -64 } :
    currentStage === 'canal'   ? { x: 0, z: 0 } :
                                 { x: 0, z: 0 };
  const climax = addCityObject('climax', 4.65, spot.x, spot.z, 0, 3.4, null, {
    isLandmark: true,
    isClimax: true,
    riseDur: 1.15
  });
  spawnPulse(spot.x, spot.z, 6.2, 0xffe042, 0.85, climax.y || 0);
  emitParticles(spot.x, spot.z, 22, 2.8, MATS.particleGold, 1.5, climax.y || 0);

  // Climax Terrain Drama on Stages 4, 5 & 6!
  if (currentStage === 'hill') {
    risingTide.activate();
    showEventToast('★', 'GOLDEN TIDE! CLIMB HIGH!', false);
  } else if (currentStage === 'pinball') {
    if (updraftSystem) updraftSystem.activate();
    showEventToast('★', 'GOLDEN UPDRAFT!', false);
  } else if (currentStage === 'maze') {
    showEventToast('★', 'COLISEUM OPEN!', false);
  } else {
    showEventToast('★', 'GOLDEN CROWN APPEARED!', false);
  }
  updateHUD();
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
    burstTimer: 0,
    burstCooldown: 0,
    bowlingTimer: 0,
    chipCooldown: 0,
    overheatTimer: 0,
    tremorTimer: 0,
    facingX: 0,
    facingZ: -1,
    radius: START_RADIUS,
    targetRadius: START_RADIUS,
    effectiveRadius: START_RADIUS,
    maxRadius: START_RADIUS,
    bounceScale: 1,
    bounceVel: 0,
    squeezeX: 1,
    squeezeZ: 1,
    hedgeLift: 0,
    rooftopH: 0,
    portalCooldown: 0,
    mazeNavIdx: -1,
    eatenCount: 0,
    alive: true,
    respawnTimer: 0,
    invulnTimer: 0,
    pullTimer: 0,
    shrinkAnim: 0,
    swallowTarget: null,
    buffKind: null,    // 'magnet' | 'surge' | 'rush' | 'giant' | 'vortex'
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
// STAGE TERRAIN COLLISION (Canal Bridges, Maze Squeeze/Straddling/Catwalks & 3D Elevation!)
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

function triggerDiveSlam(ent, dropH, groundY) {
  const slamR = 4.8 + ent.effectiveRadius * 1.9;
  ent.bounceVel = -Math.min(3.4, 2.0 + dropH * 0.32);
  spawnPulse(ent.x, ent.z, slamR * 0.72, ent.isPlayer ? 0x3ef5c8 : 0xff70a6, 0.52, groundY);
  spawnPulse(ent.x, ent.z, slamR * 0.42, 0xffd84a, 0.38, groundY + 0.04);
  emitParticles(ent.x, ent.z, 16, 2.1, MATS.particleGold, 1.15, groundY);
  emitParticles(ent.x, ent.z, 10, 1.7, MATS.particleDust, 1.0, groundY);

  if (ent.isPlayer) {
    sound.playDiveSlam(ent.effectiveRadius);
    camShake = Math.max(camShake, Math.min(0.62, 0.28 + dropH * 0.08));
    hitStopTimer = Math.max(hitStopTimer, 0.028);
    showEventToast('▼', 'DIVE SLAM!', false);
  }

  // Blast rivals radially & chip 1st place mass if slamming near the leader!
  for (let i = 0; i < entities.length; i++) {
    const other = entities[i];
    if (other === ent || !other.alive) continue;
    if (Math.abs((other.y || 0) - groundY) > 2.8) continue;
    const dx = other.x - ent.x;
    const dz = other.z - ent.z;
    const d = Math.hypot(dx, dz);
    if (d < slamR + other.effectiveRadius * 0.5) {
      const nx = d > 0.01 ? dx / d : 1;
      const nz = d > 0.01 ? dz / d : 0;
      const force = 15 + ent.effectiveRadius * 1.5;
      other.vx += nx * force;
      other.vz += nz * force;
      other.vy = Math.max(other.vy, 6.2);
      other.airMaxY = Math.max(other.airMaxY, other.y + 0.2);
      if (other.isLeader && !ent.isLeader) {
        chipLeaderMass(ent, other, 'SLAM LOOT!');
      }
    }
  }

  // Shockwave temporarily loosens nearby objects (easier to swallow!) and cracks Climax Tower!
  const nearby = queryNearby(ent.x, ent.z, slamR + 2.5);
  for (let i = 0; i < nearby.length; i++) {
    const obj = nearby[i];
    if (!obj.alive || obj.swallowing) continue;
    if (Math.abs((obj.y || 0) - groundY) > 3.2) continue;
    const d = Math.hypot(obj.x - ent.x, obj.z - ent.z);
    if (d <= slamR + obj.colliderR) {
      if (obj.isClimax) {
        hitClimaxStructure(obj, ent, 1);
      } else if (obj.isBomb) {
        const nx = d > 0.01 ? (obj.x - ent.x) / d : 0;
        const nz = d > 0.01 ? (obj.z - ent.z) / d : 1;
        obj.bombVx += nx * 14;
        obj.bombVz += nz * 14;
      } else {
        obj.stunTimer = Math.max(obj.stunTimer, 2.2);
        obj.hopTimer = 0.3;
        obj.wobbleVel = Math.max(obj.wobbleVel, 6.5);
      }
    }
  }
}

function resolveMazeWalls(ent, prevX, prevZ, dt) {
  if (stageWalls.length === 0) {
    ent.rooftopH = 0;
    ent.hedgeLift = 0;
    ent.squeezeX = 1;
    ent.squeezeZ = 1;
    return;
  }

  const effR = ent.effectiveRadius;
  const colR = Math.min(5.2, effR * 0.72);
  let rooftopH = 0;
  let targetHedgeLift = 0;
  let hitNegX = false, hitPosX = false, hitNegZ = false, hitPosZ = false;
  let minLeftDist = 99, minRightDist = 99, minTopDist = 99, minBotDist = 99;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      const curTop = w.h + w.sinkY;
      if (curTop <= 0.32) continue;

      // 1. Rooftop Catwalk Support: landing on or running atop tall permanent marble walls (y=7.2)!
      if (w.walkableTop && curTop > 3.5 && ent.y >= curTop - 0.92) {
        if (ent.x >= w.minX - 0.45 && ent.x <= w.maxX + 0.45 && ent.z >= w.minZ - 0.45 && ent.z <= w.maxZ + 0.45) {
          if (curTop > rooftopH) rooftopH = curTop;
          continue;
        }
        // Still high above wall edge — don't collide horizontally while clearing the lip!
        if (ent.y >= curTop - 0.55) continue;
      }

      // 2. Giant Hedge Straddling (effR >= 4.4 glides smoothly OVER low boxwood hedges without eating them!)
      if (w.kind === 'hedge' && effR >= HEDGE_STRADDLE_RADIUS) {
        const nearX = THREE.MathUtils.clamp(ent.x, w.minX, w.maxX);
        const nearZ = THREE.MathUtils.clamp(ent.z, w.minZ, w.maxZ);
        const dSq = (ent.x - nearX) * (ent.x - nearX) + (ent.z - nearZ) * (ent.z - nearZ);
        const straddleR = effR * 0.68;
        if (dSq < straddleR * straddleR && ent.y < curTop + 1.2) {
          targetHedgeLift = Math.max(targetHedgeLift, curTop * 0.54);
          if (pass === 0) {
            const damp = Math.pow(0.92, dt * 10);
            ent.vx *= damp;
            ent.vz *= damp;
            if (Math.hypot(ent.vx, ent.vz) > 2.2) {
              if (Math.random() < 0.32) {
                emitParticles(ent.x, ent.z, 2, effR * 0.42, Math.random() < 0.35 ? MATS.particleInk : MATS.particleTeal, 0.78, curTop * 0.85);
              }
              if (ent.isPlayer) sound.playHedgeStep();
            }
          }
        }
        continue;
      }

      // 3. Solid Inedible Wall Collision (Rounded-corner Circle-vs-AABB slide + Elastic Jelly Squeeze!)
      if (ent.y > curTop + 0.35) continue;

      const nearX = THREE.MathUtils.clamp(ent.x, w.minX, w.maxX);
      const nearZ = THREE.MathUtils.clamp(ent.z, w.minZ, w.maxZ);
      const dx = ent.x - nearX;
      const dz = ent.z - nearZ;
      const dSq = dx * dx + dz * dz;

      // Track corridor proximity for visible elastic jelly squish even in tight passages
      if (pass === 0 && effR > 2.2) {
        if (ent.z >= w.minZ - 0.5 && ent.z <= w.maxZ + 0.5) {
          if (w.maxX <= ent.x) minLeftDist = Math.min(minLeftDist, ent.x - w.maxX);
          if (w.minX >= ent.x) minRightDist = Math.min(minRightDist, w.minX - ent.x);
        }
        if (ent.x >= w.minX - 0.5 && ent.x <= w.maxX + 0.5) {
          if (w.maxZ <= ent.z) minTopDist = Math.min(minTopDist, ent.z - w.maxZ);
          if (w.minZ >= ent.z) minBotDist = Math.min(minBotDist, w.minZ - ent.z);
        }
      }

      if (dSq < colR * colR) {
        let nx = 0, nz = 0, overlap = 0;
        if (dSq > 1e-6) {
          const dist = Math.sqrt(dSq);
          nx = dx / dist;
          nz = dz / dist;
          overlap = colR - dist;
        } else {
          // Fallback if center ever ends up inside AABB (e.g. descending onto non-walkable gate)
          const dl = ent.x - w.minX, dr = w.maxX - ent.x, dtZ = ent.z - w.minZ, dbZ = w.maxZ - ent.z;
          const m = Math.min(dl, dr, dtZ, dbZ);
          if (m === dl) { nx = -1; overlap = dl + colR; }
          else if (m === dr) { nx = 1; overlap = dr + colR; }
          else if (m === dtZ) { nz = -1; overlap = dtZ + colR; }
          else { nz = 1; overlap = dbZ + colR; }
        }
        ent.x += nx * overlap;
        ent.z += nz * overlap;
        if (nx > 0.55) hitPosX = true;
        if (nx < -0.55) hitNegX = true;
        if (nz > 0.55) hitPosZ = true;
        if (nz < -0.55) hitNegZ = true;

        // Smooth tangential slide (zero snagging on corners!)
        const vn = ent.vx * nx + ent.vz * nz;
        if (vn < 0) {
          ent.vx -= vn * nx;
          ent.vz -= vn * nz;
        }
      }
    }
  }

  ent.rooftopH = rooftopH;
  ent.hedgeLift += (targetHedgeLift - (ent.hedgeLift || 0)) * Math.min(1, dt * 11);

  // Elastic Jelly Squeeze: visually compress slime when squeezing through corridors tighter than visual diameter!
  let targetSqX = 1.0, targetSqZ = 1.0;
  const visualSpan = effR * 2.05;
  const gapX = minLeftDist + minRightDist;
  const gapZ = minTopDist + minBotDist;
  if (gapX < visualSpan || (hitPosX && hitNegX)) {
    const ratio = THREE.MathUtils.clamp(gapX / Math.max(0.1, visualSpan), 0.72, 1.0);
    targetSqX = ratio;
    targetSqZ = Math.min(1.22, 1 / Math.sqrt(ratio));
  } else if (gapZ < visualSpan || (hitPosZ && hitNegZ)) {
    const ratio = THREE.MathUtils.clamp(gapZ / Math.max(0.1, visualSpan), 0.72, 1.0);
    targetSqZ = ratio;
    targetSqX = Math.min(1.22, 1 / Math.sqrt(ratio));
  } else if (hitPosX || hitNegX) {
    targetSqX = 0.88;
    targetSqZ = 1.07;
  } else if (hitPosZ || hitNegZ) {
    targetSqZ = 0.88;
    targetSqX = 1.07;
  }

  ent.squeezeX += (targetSqX - (ent.squeezeX || 1)) * Math.min(1, dt * 13);
  ent.squeezeZ += (targetSqZ - (ent.squeezeZ || 1)) * Math.min(1, dt * 13);

  // Tactile mild resistance when actively squeezing through tight corridors
  if (targetSqX < 0.86 || targetSqZ < 0.86) {
    const sqDamp = Math.pow(0.88, dt * 10);
    ent.vx *= sqDamp;
    ent.vz *= sqDamp;
  }
}

function canEnterSurfacePos(x, z, curY, effR) {
  const info = getSurfaceInfo(x, z);
  if (info.h > curY + 0.74) return false;
  // Narrow steep shortcuts let nimble small slimes zip up, while giant slimes (> 3.1) must take wide ramps or use rim-vacuum!
  if (info.slope && info.slope.narrow && effR > 3.1 && info.h > curY + 0.22) return false;
  return true;
}

function resolveStageTerrain(ent, prevX = ent.x, prevZ = ent.z, dt = 1 / 60) {
  if (currentStage === 'canal') {
    // Expanded canal bridges matching Block A: Center |x| <= 11.5, West/East |x ± 48| <= 6.2
    const onCenter = Math.abs(ent.x) <= 11.5;
    const onWest = Math.abs(ent.x + 48) <= 6.2;
    const onEast = Math.abs(ent.x - 48) <= 6.2;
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

  if (stagePlatforms.length === 0 && stageSlopes.length === 0 && stageWalls.length === 0) {
    ent.y = 0;
    ent.vy = 0;
    ent.groundY = 0;
    ent.airMaxY = 0;
    return;
  }

  // Block walking horizontally up sheer ledges OR squeezing giant slimes up narrow steep shortcuts, with smooth wall-slide!
  if ((stagePlatforms.length > 0 || stageSlopes.length > 0) && !canEnterSurfacePos(ent.x, ent.z, ent.y, ent.effectiveRadius)) {
    if (canEnterSurfacePos(ent.x, prevZ, ent.y, ent.effectiveRadius)) {
      ent.z = prevZ;
      ent.vz = 0;
    } else if (canEnterSurfacePos(prevX, ent.z, ent.y, ent.effectiveRadius)) {
      ent.x = prevX;
      ent.vx = 0;
    } else {
      ent.x = prevX;
      ent.z = prevZ;
      ent.vx *= 0.25;
      ent.vz *= 0.25;
    }
  }

  const gInfo = getSurfaceInfo(ent.x, ent.z);
  const gY = Math.max(gInfo.h, ent.rooftopH || 0);
  ent.groundY = gY;

  const snapTol = gInfo.slope ? 0.48 : 0.18;
  if (ent.y <= gY + snapTol && ent.vy <= 0) {
    const s = gInfo.slope;
    if (s) {
      const climbDot = ent.vx * s.gradX + ent.vz * s.gradZ;
      if (climbDot > 0.04) {
        // Uphill asymmetry: small slimes (<= 2.3) zip right up; giant slimes feel steep incline weight!
        const sizeFrac = THREE.MathUtils.clamp((ent.effectiveRadius - 2.3) / 2.2, 0, 1);
        const drag = s.steep ? (1.0 - sizeFrac * 0.38) : (1.0 - sizeFrac * 0.14);
        const damp = Math.pow(drag, dt * 10);
        ent.vx *= damp;
        ent.vz *= damp;
      } else if (climbDot < -0.02 || s.slide) {
        // Downhill gravity acceleration & Bowling Surge!
        const gravBoost = s.slide ? 64 : 44;
        ent.vx -= s.gradX * gravBoost * dt;
        ent.vz -= s.gradZ * gravBoost * dt;
        const spd = Math.hypot(ent.vx, ent.vz);
        const baseSpd = getMoveSpeed(ent, false);
        const maxBowl = baseSpd * 1.68;
        if (spd > maxBowl) {
          ent.vx = (ent.vx / spd) * maxBowl;
          ent.vz = (ent.vz / spd) * maxBowl;
        }
        if (spd > baseSpd * 1.12 || (s.slide && spd > baseSpd * 0.72)) {
          ent.bowlingTimer = Math.max(ent.bowlingTimer, 0.65);
        }
      }
    }

    const dropH = ent.airMaxY - gY;
    if (dropH >= 2.0) {
      triggerDiveSlam(ent, dropH, gY);
    } else if (dropH > 0.98) {
      triggerLandingFx(ent, dropH, gY);
    }
    ent.y = gY;
    ent.vy = 0;
    ent.airMaxY = gY;
  } else {
    // Airborne (jumping from pad, bursting off a terrace/catwalk, or cliff-diving!)
    ent.vy -= 38 * dt;
    ent.y += ent.vy * dt;
    if (ent.y > ent.airMaxY) ent.airMaxY = ent.y;
    if (ent.y <= gY) {
      const dropH = ent.airMaxY - gY;
      ent.y = gY;
      ent.vy = 0;
      ent.airMaxY = gY;
      if (dropH >= 2.0) {
        triggerDiveSlam(ent, dropH, gY);
      } else if (dropH > 0.95) {
        triggerLandingFx(ent, dropH, gY);
      }
    }
  }
}

function resolveStageGimmicks(ent, dt) {
  if (ent.bumperCooldown > 0) ent.bumperCooldown = Math.max(0, ent.bumperCooldown - dt);
  if (ent.boostTimer > 0) ent.boostTimer = Math.max(0, ent.boostTimer - dt);
  if (ent.burstTimer > 0) ent.burstTimer = Math.max(0, ent.burstTimer - dt);
  if (ent.burstCooldown > 0) ent.burstCooldown = Math.max(0, ent.burstCooldown - dt);
  if (ent.bowlingTimer > 0) ent.bowlingTimer = Math.max(0, ent.bowlingTimer - dt);
  if (ent.chipCooldown > 0) ent.chipCooldown = Math.max(0, ent.chipCooldown - dt);
  if (ent.portalCooldown > 0) ent.portalCooldown = Math.max(0, ent.portalCooldown - dt);
  if (ent.bumperStreakTimer > 0) {
    ent.bumperStreakTimer -= dt;
    if (ent.bumperStreakTimer <= 0) ent.bumperStreak = 0;
  }

  // 0c. Stage 6 Wonder Maze: Corner Rose-Mirror Warp Portals (diagonal mega-maze shortcut!)
  if (stagePortals.length > 0 && ent.portalCooldown <= 0 && (ent.y || 0) < 2.2) {
    for (let i = 0; i < stagePortals.length; i++) {
      const p = stagePortals[i];
      if (Math.hypot(ent.x - p.x, ent.z - p.z) < p.r + ent.effectiveRadius * 0.25) {
        spawnPulse(p.x, p.z, Math.max(3.6, ent.effectiveRadius * 1.3), p.color, 0.45, 0.2);
        emitParticles(p.x, p.z, 12, 1.8, MATS.particleGold, 1.1, 0.4);
        // Land cleanly on the open edge of the opposite Mid-Courtyard Medallion (clear of center fountain!)
        const destX = p.tx - Math.sign(p.tx) * 5.2;
        const destZ = p.tz - Math.sign(p.tz) * 5.2;
        ent.x = destX;
        ent.z = destZ;
        ent.y = 0;
        ent.vy = 0;
        ent.portalCooldown = 4.0;
        ent.bounceVel = 2.4;
        ent.mazeNavIdx = -1;
        spawnPulse(destX, destZ, Math.max(3.8, ent.effectiveRadius * 1.5), p.color, 0.52, 0.2);
        emitParticles(destX, destZ, 14, 2.0, MATS.particleTeal, 1.15, 0.4);
        if (ent.isPlayer) {
          sound.playWarp();
          showEventToast('✦', 'MIRROR WARP!', false);
          camShake = Math.max(camShake, 0.25);
          camState.x = destX;
          camState.z = destZ - 2.2;
        }
        break;
      }
    }
  }

  // 0a. Stage 4 Climax: Rising Soda-Fizz Lowland Tide pushes slimes up toward the high terraces!
  if (currentStage === 'hill' && risingTide.active && ent.y < risingTide.level + 0.35) {
    ent.vz -= 7.2 * dt; // Gentle push north toward ramps & 2F/3F terraces
    ent.vx *= Math.pow(0.84, dt * 6);
    if (Math.random() < 0.16) {
      emitParticles(ent.x, ent.z, 1, 0.85, MATS.particleTeal, 0.72, risingTide.level + 0.1);
    }
  }

  // 0b. Stage 5 Climax: Neon Updraft Vortices launch slimes straight onto the glass sky-decks!
  if (currentStage === 'pinball' && updraftSystem && updraftSystem.active) {
    for (let i = 0; i < updraftSystem.columns.length; i++) {
      const col = updraftSystem.columns[i];
      if (ent.y > 6.6) continue;
      const d = Math.hypot(ent.x - col.x, ent.z - col.z);
      if (d < col.r + ent.effectiveRadius * 0.35 && ent.vy < 14) {
        ent.vy = 21.5;
        ent.vz -= 6.5;
        ent.y = Math.max(ent.y, ent.groundY) + 0.3;
        ent.airMaxY = Math.max(ent.airMaxY, ent.y);
        ent.bounceVel = 2.4;
        if (ent.isPlayer && ent.bumperCooldown <= 0) {
          ent.bumperCooldown = 0.35;
          sound.playJumpPad();
          spawnPulse(col.x, col.z, 3.6, 0x5cf2ff, 0.42, ent.y);
        }
      }
    }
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
      ent.boostTimer = 0.24;
      ent.bowlingTimer = Math.max(ent.bowlingTimer, 0.4);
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
// INPUT: SHORT-THROW FLOATING VIRTUAL JOYSTICK + WASD / ARROWS + ONE-TAP BURST DASH
// =========================================================================
const input = {
  joyActive: false,
  pointerId: null,
  originX: 0,
  originY: 0,
  joyX: 0,
  joyY: 0,
  tapStartAt: 0,
  tapStartX: 0,
  tapStartY: 0,
  tapMaxDist: 0,
  keys: new Set()
};
const JOY_MAX_R = 34;

function triggerBurst(ent) {
  if (gameState !== 'playing' || !ent || !ent.alive || ent.burstCooldown > 0) return false;
  let dx = ent.facingX || 0;
  let dz = ent.facingZ || -1;
  if (ent.isPlayer) {
    const dir = getPlayerInputDir();
    if (dir.mag > 0.08) {
      dx = dir.x / dir.mag;
      dz = dir.z / dir.mag;
    } else if (Math.hypot(ent.vx, ent.vz) > 1.2) {
      const sp = Math.hypot(ent.vx, ent.vz);
      dx = ent.vx / sp;
      dz = ent.vz / sp;
    }
  } else {
    const sp = Math.hypot(ent.vx, ent.vz);
    if (sp > 0.5) { dx = ent.vx / sp; dz = ent.vz / sp; }
  }
  const len = Math.hypot(dx, dz) || 1;
  dx /= len; dz /= len;
  ent.facingX = dx;
  ent.facingZ = dz;

  ent.burstTimer = BURST_DURATION;
  ent.burstCooldown = BURST_COOLDOWN;
  const burstSpd = getMoveSpeed(ent, ent.isPlayer && comboCount >= 5) * 1.38;
  ent.vx = dx * burstSpd;
  ent.vz = dz * burstSpd;
  ent.bounceVel = 2.4;

  // Nimble small slimes get a playful cliff-hop / dodge leap!
  if (ent.effectiveRadius < 2.65 && ent.y <= (ent.groundY || 0) + 0.22) {
    ent.vy = Math.max(ent.vy, 7.6);
    ent.y += 0.14;
    ent.airMaxY = Math.max(ent.airMaxY, ent.y);
  }

  const isGiant = ent.effectiveRadius >= 3.6;
  spawnPulse(ent.x, ent.z, ent.effectiveRadius * 1.48, isGiant ? 0xffc83b : 0x3ef5c8, 0.38, ent.y || 0);
  emitParticles(ent.x - dx * ent.effectiveRadius * 0.6, ent.z - dz * ent.effectiveRadius * 0.6, isGiant ? 12 : 8, 1.6, isGiant ? MATS.particleGold : MATS.particleTeal, isGiant ? 1.15 : 0.85, ent.y || 0);
  if (ent.isPlayer) {
    sound.playBurst(isGiant);
    camShake = Math.max(camShake, isGiant ? 0.26 : 0.14);
    syncBurstButton(ent);
  }
  return true;
}

function syncBurstButton(player) {
  if (!burstBtn || !player) return;
  const cooling = player.burstCooldown > 0.02;
  burstBtn.classList.toggle('cooling', cooling);
  burstBtn.classList.toggle('active', player.burstTimer > 0.02);
  burstCdEl.textContent = cooling ? player.burstCooldown.toFixed(1) : 'DASH';
}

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
  input.tapStartAt = performance.now();
  input.tapStartX = e.clientX;
  input.tapStartY = e.clientY;
  input.tapMaxDist = 0;
  input.joyX = 0;
  input.joyY = 0;
  joystickEl.classList.add('visible');
  updateJoystickVisual(0, 0);
}

function handlePointerMove(e) {
  if (!input.joyActive || e.pointerId !== input.pointerId) return;
  const tapDist = Math.hypot(e.clientX - input.tapStartX, e.clientY - input.tapStartY);
  if (tapDist > input.tapMaxDist) input.tapMaxDist = tapDist;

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
  const elapsed = performance.now() - input.tapStartAt;
  const isQuickTap = e.type === 'pointerup' && elapsed < 210 && input.tapMaxDist < 14;
  input.joyActive = false;
  input.pointerId = null;
  input.joyX = 0;
  input.joyY = 0;
  joystickEl.classList.remove('visible');
  if (isQuickTap && gameState === 'playing' && entities[0]) {
    triggerBurst(entities[0]);
  }
}

const domEl = renderer.domElement;
domEl.addEventListener('pointerdown', handlePointerDown);
window.addEventListener('pointermove', handlePointerMove, { passive: true });
window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);
domEl.addEventListener('touchstart', (e) => { if (gameState === 'playing') e.preventDefault(); }, { passive: false });
domEl.addEventListener('touchmove', (e) => { if (gameState === 'playing') e.preventDefault(); }, { passive: false });

if (burstBtn) {
  burstBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    sound.unlock();
    triggerBurst(entities[0]);
  });
  burstBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.unlock();
    triggerBurst(entities[0]);
  });
}

window.addEventListener('keydown', (e) => {
  if(gameState!=='playing')return;
  const code = e.code;
  if (code === 'Space') {
    sound.unlock();
    e.preventDefault();
    triggerBurst(entities[0]);
    return;
  }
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
let minimapTimer = 0;
let currentTierLevel = 1;
let eventToastTimer = 0;
let goldenTimeTriggered = false;
let goldenBlend = 0;
let hitStopTimer = 0;
let baseFov = 43;

const TIER_MILESTONES = [
  { r: 2.10, label: 'LV 2' },
  { r: 3.10, label: 'LV 3' },
  { r: 4.50, label: 'LV 4' },
  { r: 6.30, label: 'LV 5' }
];

const camState = { x: 0, z: 0, y: 19, targetY: 0, back: 14, fogNear: 36, fogFar: 112 };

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
  if (mazeMinimapEl) mazeMinimapEl.classList.toggle('hidden', state !== 'playing' || currentStage !== 'maze');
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
  hitStopTimer = 0;
  minimapTimer = 0;
  currentTierLevel = 1;
  eventToastTimer = 0;
  itemSpawnTimer = 4.0; // First field item appears quickly at ~4s
  midPhaseTriggered = false;
  dropTriggered = false;
  goldenTimeTriggered = false;
  goldenBlend = 0;
  speedStreaks.reset();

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
  // Put one high-ground bomb on Stages 4 & 5 so small slimes can roll it down slopes onto rivals below!
  let startBombIdx = 0;
  if (currentStage === 'hill') {
    spawnBomb(false, { x: 0, z: -48 });
    startBombIdx = 1;
  } else if (currentStage === 'pinball') {
    spawnBomb(false, { x: 0, z: -46 });
    startBombIdx = 1;
  }
  for (let b = startBombIdx; b < BOMB_COUNT; b++) spawnBomb(false);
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
  if (mazeMinimapEl) mazeMinimapEl.classList.toggle('hidden', currentStage !== 'maze');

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
  syncBurstButton(p);
  sound.setBgmMuted(!options.bgm);
  sound.setSfxMuted(!options.sfx);
  sound.setFeverMix(false);
  sound.startBGM(currentStage);
  updateHUD(true);
  if (currentStage === 'maze') updateMazeMinimap(p, performance.now());

  advance(0,0,performance.now());
  revealPlayer(objects,entities[0],camera,stageWalls);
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
// GROWTH, UNDERDOG RUBBER-BAND ITEMS, LEADER LOOT CHIP & RIVAL SWALLOW
// =========================================================================
function applyGrowth(entity, massGain) {
  const earlyBoost = entity.targetRadius < 2.6 ? 1.55 : entity.targetRadius < 4.5 ? 1.18 : 0.92;
  const roleMult = entity.isPlayer ? 1.0 : 0.56;
  const scaleDamp = 1 / (1 + entity.targetRadius * 0.048);
  const goldenMult = (goldenTimeTriggered && gameMode !== 'solo') ? 1.75 : 1.0;
  const nextR = Math.sqrt(entity.targetRadius * entity.targetRadius + massGain * 0.72 * earlyBoost * roleMult * scaleDamp * goldenMult);
  const cap = currentStage === 'maze' ? MAZE_MAX_RADIUS : MAX_RADIUS;
  entity.targetRadius = Math.min(cap, nextR);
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
  let kind = item.kind;
  let label = item.label;
  let dur = item.dur;
  let launchedHoming = false;

  // Underdog Rubber-Band Item Box: 3rd/4th place (after opening 8s) gets high-impact comeback specials!
  if (gameMode !== 'solo' && elapsedMatch > 8.0 && rankOf(ent, entities) >= 2 && Math.random() < 0.80) {
    const roll = Math.random();
    const leader = entities.find((e) => e !== ent && e.alive && rankOf(e, entities) === 0);
    if (roll < 0.35 && leader) {
      spawnHomingBomb(ent, leader);
      launchedHoming = true;
      kind = 'rush';
      label = 'HOMING + RUSH';
      dur = 3.2;
    } else if (roll < 0.68) {
      kind = 'giant';
      label = 'GIANT KILLER';
      dur = 5.2;
    } else {
      kind = 'vortex';
      label = 'VORTEX';
      dur = 5.5;
    }
  }

  ent.buffKind = kind;
  ent.buffTimer = dur;
  ent.buffDur = dur;
  const ringCol = kind === 'giant' ? 0xff4988 : kind === 'vortex' ? 0xffe042 : COLORS.accent;
  spawnPulse(item.x, item.z, ent.effectiveRadius * 1.4, ringCol, 0.42, item.y || 0);
  emitParticles(item.x, item.z, 12, 1.5, kind === 'vortex' ? MATS.particleGold : MATS.particleTeal, 1.15, item.y || 0);

  if (ent.isPlayer) {
    sound.playItem(kind);
    if (!launchedHoming) {
      showEventToast(kind === 'giant' || kind === 'vortex' ? '★' : '◆', label, kind === 'surge' || kind === 'giant');
    }
    buffLabel.textContent = label;
    buffPill.classList.toggle('accent', kind !== 'surge' && kind !== 'giant');
    buffPill.classList.add('show');
    camShake = Math.max(camShake, kind === 'giant' ? 0.32 : 0.22);
  }
}

// "1st Place = Moving Treasure Chest": side/back Burst tackle or Dive Slam chips ~11% mass & spills 5 feast orbs!
function chipLeaderMass(attacker, leader, toastText = 'LOOT CHIP!') {
  if (!leader || !leader.alive || leader.chipCooldown > 0 || gameMode === 'solo') return false;
  leader.chipCooldown = 4.5;
  leader.targetRadius = Math.max(START_RADIUS * 1.15, leader.targetRadius * 0.89);
  leader.bounceVel = -2.4;

  const dx = leader.x - attacker.x;
  const dz = leader.z - attacker.z;
  const d = Math.hypot(dx, dz) || 1;
  const nx = dx / d, nz = dz / d;
  leader.vx += nx * 10;
  leader.vz += nz * 10;
  attacker.vx = -nx * 14;
  attacker.vz = -nz * 14;
  attacker.invulnTimer = Math.max(attacker.invulnTimer, 0.55);

  scatterFeastOrbs(leader.x, leader.y || 0, leader.z, 5, 5.8 + leader.effectiveRadius * 0.5, 2.8, 0.92, leader, 1.8);
  spawnPulse(leader.x, leader.z, leader.effectiveRadius * 1.48, 0xffd242, 0.5, leader.y || 0);
  emitParticles(leader.x, leader.z, 16, 2.2, MATS.particleGold, 1.3, leader.y || 0);
  hitStopTimer = Math.max(hitStopTimer, 0.030);
  camShake = Math.max(camShake, 0.45);
  sound.playLeaderChip();

  if (attacker.isPlayer) {
    showEventToast('★', toastText, false);
  } else if (leader.isPlayer) {
    showEventToast('!', 'MASS CHIPPED!', true);
    fxTimer = Math.max(fxTimer, 0.28);
    screenFx.classList.add('active');
  }
  return true;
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
    hitStopTimer = Math.max(hitStopTimer, 0.034);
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
  ent.burstTimer = 0;
  ent.burstCooldown = 0;
  ent.bowlingTimer = 0;
  ent.squeezeX = 1;
  ent.squeezeZ = 1;
  ent.hedgeLift = 0;
  ent.rooftopH = 0;
  ent.portalCooldown = 0;
  ent.mazeNavIdx = -1;
  ent.chipCooldown = 0;
  ent.overheatTimer = 0;
  ent.invulnTimer = 2.5;
  ent.group.visible = true;
  ent.group.position.set(ent.x, ent.y, ent.z);
  ent.group.scale.setScalar(ent.radius);
  spawnPulse(ent.x, ent.z, ent.radius, ent.isPlayer ? COLORS.accent : COLORS.inkMid, 0.38, ent.y);

  if(ent.isPlayer){
    respawnIndicator.classList.remove('show');
    syncBurstButton(ent);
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
  // Exhilarating flat speed: NEVER slows down when growing large! (Agility difference lives in turn inertia & steep/narrow ramps.)
  let base = 13.0 + Math.min(2.2, Math.pow(Math.max(0, ent.radius - START_RADIUS), 0.55) * 0.48);
  if (isFever) base *= 1.12;
  if (ent.buffKind === 'rush') base *= 1.38;
  if (ent.buffKind === 'giant') base *= 1.12;
  if (ent.burstTimer > 0) base *= 1.46;
  if (gameMode !== 'solo' && timeLeft <= GOLDEN_TIME_SEC) {
    base *= ent.isLeader ? 0.96 : 1.10;
  }
  return base;
}

// =========================================================================
// PHYSICAL COLLISION + GIANT RIM-VACUUM + DOMINO CHAIN SWALLOW + CLIMAX SHATTER
// =========================================================================
function resolveEntityObjectPhysics(ent, dt) {
  const effR = ent.effectiveRadius;
  const magnetBoost =
    ent.buffKind === 'vortex' ? 2.55 :
    ent.buffKind === 'magnet' ? (ent.isPlayer ? difficulty.magnet : 1.85) :
    1.0;
  const searchR = Math.max(effR * 1.6, effR * magnetBoost) + 6.5;
  const nearby = queryNearby(ent.x, ent.z, searchR);
  const ramBoost = (ent.burstTimer > 0 || ent.bowlingTimer > 0) ? 1.15 : 1.0;
  const baseEdibleThresh = effR * EAT_RATIO * ramBoost;
  const nearThresh = effR * NEAR_RATIO;

  for (let i = 0; i < nearby.length; i++) {
    const obj = nearby[i];
    if (!obj.alive || obj.swallowing || obj.dropY > 0.6 || (obj.riseDur > 0 && obj.riseTime < obj.riseDur * 0.55)) continue;
    if (obj.ignoreEnt === ent && obj.ignoreTimer > 0) continue;

    // Elevation separation: Giant slimes (>= 3.2) gain upward cliff-rim vacuum reach!
    const rawDy = (obj.y || 0) - (ent.y || 0);
    const maxUpReach = effR >= 3.2 ? Math.max(2.35, effR * 1.08 + obj.size * 0.55) : Math.max(1.55, effR * 0.62 + obj.size * 0.45);
    const maxDownReach = Math.max(1.65, effR * 0.65 + obj.size * 0.45);
    if (rawDy > maxUpReach || -rawDy > maxDownReach) continue;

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
          const carry = Math.min(10.5, spd * 0.65) * dt;
          const pushX = nx * (overlap * 0.94 + carry) + (spd > 0.5 ? (ent.vx / spd) * carry * 0.45 : 0);
          const pushZ = nz * (overlap * 0.94 + carry) + (spd > 0.5 ? (ent.vz / spd) * carry * 0.45 : 0);
          const nextPos = clampToDryLand(obj.x + pushX, obj.z + pushZ, obj.colliderR + 0.35, prevX, prevZ);
          const nextH = getSurfaceHeight(nextPos.x, nextPos.z);
          if (nextH <= (obj.y || 0) + 0.72) {
            obj.x = nextPos.x;
            obj.z = nextPos.z;
            // Launch strongly so small slimes can roll bombs off cliffs & ramps onto rivals below!
            const rollSpd = Math.min(18, Math.max(5.5, spd * (ent.burstTimer > 0 ? 1.25 : 0.92)));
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

    const edibleThresh = baseEdibleThresh * (obj.stunTimer > 0 ? 1.18 : 1.0);

    if (obj.size >= edibleThresh) {
      // Smooth zero-snag physical wall sliding + 3-Hit Climax Tower Shatter for nimble slimes!
      const minSep = effR * 0.92 + obj.colliderR;
      if (distSq < minSep * minSep) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minSep - dist;
        ent.x += nx * overlap;
        ent.z += nz * overlap;

        if (obj.isClimax && (ent.burstTimer > 0 || ent.bowlingTimer > 0 || ent.vy < -3.5)) {
          hitClimaxStructure(obj, ent, 1);
          ent.vx = nx * 12;
          ent.vz = nz * 12;
          continue;
        }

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
      // Edible: Domino auto-magnet for objects <= effR/1.8 + active Magnet/Vortex vacuum!
      const isDomino = effR >= obj.size * 1.8 && !obj.isClimax;
      const effectiveMagnet = Math.max(magnetBoost, isDomino ? 1.45 : 1.0);
      const magnetR = (effR * 1.18 + obj.size * 0.14) * effectiveMagnet;
      if (distSq < magnetR * magnetR) {
        const dist = Math.sqrt(distSq) || 0.001;
        const hasVacuumBuff = ent.buffKind === 'magnet' || ent.buffKind === 'vortex';
        const captureR = Math.max(effR * 0.96 - obj.size * 0.14, effR * 0.58)
          * (ent.isPlayer ? difficulty.reach : 1)
          * (hasVacuumBuff ? (ent.isPlayer ? difficulty.capture : 1.25) : 1.0)
          * (ent.burstTimer > 0 || ent.bowlingTimer > 0 ? 1.12 : 1.0);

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
            comboCount += obj.isDrop ? 2 : obj.isClimax ? 5 : 1;
            if (comboCount > maxCombo) maxCombo = comboCount;
            comboTimer = 1.75;
            showCombo();
            sound.playSwallow(comboCount, obj.size, obj.isLandmark || obj.isClimax, obj.isDrop, currentTierLevel);
            const pMat = obj.isClimax ? MATS.particleGold : obj.isDrop ? MATS.particlePaper : MATS.particleTeal;
            emitParticles(obj.x, obj.z, obj.size > 1.8 || obj.isDrop ? 10 : 4, Math.min(2.6, obj.size * 0.8 + 0.5), pMat, Math.min(1.65, 0.72 + obj.size * 0.22), obj.y || 0);
            if (obj.isClimax) {
              showEventToast('★', 'MEGA CROWN SWALLOW!', false);
              spawnPulse(ent.x, ent.z, effR * 1.9, 0xffe042, 0.65, ent.y);
              camShake = Math.max(camShake, 0.68);
              hitStopTimer = Math.max(hitStopTimer, 0.038);
            } else if (obj.isLandmark) {
              showEventToast('★', 'LANDMARK', false);
              spawnPulse(ent.x, ent.z, effR * 1.6, COLORS.accent, 0.55, ent.y);
              camShake = Math.max(camShake, 0.55);
              hitStopTimer = Math.max(hitStopTimer, 0.032);
            } else if (obj.size >= 2.2) {
              spawnPulse(ent.x, ent.z, effR * 1.15, COLORS.accent, 0.42, ent.y);
              camShake = Math.max(camShake, Math.min(0.36, obj.size * 0.085));
              hitStopTimer = Math.max(hitStopTimer, 0.022);
            } else if (obj.size >= 1.6 || obj.isDrop) {
              spawnPulse(ent.x, ent.z, effR, COLORS.accent, 0.38, ent.y);
              camShake = Math.max(camShake, Math.min(0.30, obj.size * 0.072));
            }
          } else if (obj.size >= 2.1) {
            // Off-screen presence leak when a rival swallows a building nearby!
            const player = entities[0];
            if (player && player.alive) {
              const rDist = Math.hypot(ent.x - player.x, ent.z - player.z);
              if (rDist < 48) {
                const att = Math.max(0.15, 1 - rDist / 48);
                const pan = THREE.MathUtils.clamp((ent.x - player.x) / 28, -0.9, 0.9);
                sound.playDistantRumble(att, pan);
                spawnPulse(ent.x, ent.z, effR * 1.4, COLORS.ink, 0.55, ent.y);
              }
            }
          }
        } else {
          // Pull smoothly toward slime when Magnet/Vortex active OR domino chain-suction applies!
          if (hasVacuumBuff || isDomino) {
            const pullRate = ent.buffKind === 'vortex' ? 19.5 : ent.buffKind === 'magnet' ? 13.0 : 9.2;
            const pullSpd = Math.min(pullRate * dt, dist);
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
        if (Math.hypot(dp.x - cpu.x, dp.z - cpu.z) < 48 && (dp.y || 0) <= (cpu.y || 0) + 1.2) { targetDrop = dp; break; }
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
        const nearby = queryNearby(cpu.x, cpu.z, 34 + cpu.effectiveRadius * 4.0);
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
          // On Wonder Maze, skip targets blocked behind an unsunk solid maze wall!
          if (stageWalls.length > 0 && isSegmentBlockedByMazeWall(cpu.x, cpu.z, obj.x, obj.z, cpu.effectiveRadius)) {
            continue;
          }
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
      } else if (stageWalls.length > 0 && mazeNavNodes.length > 0) {
        // Patrol the connected Wonder Maze waypoint graph whenever local corridor is cleared!
        if (cpu.mazeNavIdx < 0 || cpu.mazeNavIdx >= mazeNavNodes.length) {
          let bestIdx = 0, bestD = Infinity;
          for (let n = 0; n < mazeNavNodes.length; n++) {
            const nd = Math.hypot(mazeNavNodes[n].x - cpu.x, mazeNavNodes[n].z - cpu.z);
            if (nd < bestD) { bestD = nd; bestIdx = n; }
          }
          cpu.mazeNavIdx = bestIdx;
        }
        let nav = mazeNavNodes[cpu.mazeNavIdx];
        if (Math.hypot(nav.x - cpu.x, nav.z - cpu.z) < 7.5) {
          const links = nav.links;
          const openLinks = links.filter((idx) => !isSegmentBlockedByMazeWall(cpu.x, cpu.z, mazeNavNodes[idx].x, mazeNavNodes[idx].z, cpu.effectiveRadius));
          const pool = openLinks.length ? openLinks : links;
          cpu.mazeNavIdx = pool[Math.floor(Math.random() * pool.length)];
          nav = mazeNavNodes[cpu.mazeNavIdx];
        }
        const dx = nav.x - cpu.x, dz = nav.z - cpu.z;
        const d = Math.hypot(dx, dz) || 1;
        steerX = dx / d; steerZ = dz / d;
      } else {
        const d = Math.hypot(cpu.x, cpu.z) || 1;
        steerX = -cpu.x / d; steerZ = -cpu.z / d;
      }
    }
  }

  // Wonder Maze corner-steering probe: if current heading hits a solid wall ahead, pivot cleanly via waypoint or tangent!
  if (stageWalls.length > 0 && (steerX !== 0 || steerZ !== 0)) {
    const probeDist = Math.max(3.6, cpu.effectiveRadius * 1.15);
    const includeHedges = cpu.effectiveRadius < HEDGE_STRADDLE_RADIUS;
    const probePad = Math.min(3.6, cpu.effectiveRadius * 0.62);
    if (isPointInMazeWall(cpu.x + steerX * probeDist, cpu.z + steerZ * probeDist, probePad, includeHedges)) {
      const leftX = -steerZ, leftZ = steerX;
      const rightX = steerZ, rightZ = -steerX;
      const leftClear = !isPointInMazeWall(cpu.x + leftX * probeDist, cpu.z + leftZ * probeDist, probePad, includeHedges);
      const rightClear = !isPointInMazeWall(cpu.x + rightX * probeDist, cpu.z + rightZ * probeDist, probePad, includeHedges);
      if (leftClear && !rightClear) {
        steerX = leftX; steerZ = leftZ;
      } else if (rightClear && !leftClear) {
        steerX = rightX; steerZ = rightZ;
      } else if (mazeNavNodes.length > 0) {
        // Steer toward closest unobstructed maze waypoint
        let bestN = null, bestD = Infinity;
        for (let n = 0; n < mazeNavNodes.length; n++) {
          const nd = Math.hypot(mazeNavNodes[n].x - cpu.x, mazeNavNodes[n].z - cpu.z);
          if (nd > 4 && nd < bestD && !isSegmentBlockedByMazeWall(cpu.x, cpu.z, mazeNavNodes[n].x, mazeNavNodes[n].z, cpu.effectiveRadius)) {
            bestD = nd; bestN = mazeNavNodes[n]; cpu.mazeNavIdx = n;
          }
        }
        if (bestN) {
          const dx = bestN.x - cpu.x, dz = bestN.z - cpu.z;
          const d = Math.hypot(dx, dz) || 1;
          steerX = dx / d; steerZ = dz / d;
        }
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

  // Opportunistic Burst Dash for lively CPU escapes & late-game action
  if (cpu.burstCooldown <= 0 && elapsedMatch > 6 && (mode === 'flee' || (goldenTimeTriggered && Math.random() < 0.015))) {
    triggerBurst(cpu);
  }

  // While airborne (e.g. from jump pad) keep existing momentum gently blended
  const speed = getMoveSpeed(cpu, false) * paceFactor;
  const dLen = Math.hypot(cpu.aiDirX, cpu.aiDirZ) || 1;
  const desiredVx = (cpu.aiDirX / dLen) * speed;
  const desiredVz = (cpu.aiDirZ / dLen) * speed;
  const airBlend = (cpu.y > cpu.groundY + 0.25 || cpu.bumperCooldown > 0 || cpu.boostTimer > 0 || cpu.burstTimer > 0) ? Math.min(1, dt * 1.6) : 1;
  cpu.vx += (desiredVx - cpu.vx) * airBlend;
  cpu.vz += (desiredVz - cpu.vz) * airBlend;
}

// =========================================================================
// BURST TACKLE & DOWNHILL BOWLING COLLISIONS (Leader Loot Chip + Knockback!)
// =========================================================================
function resolveEntityTackles() {
  if (gameMode === 'solo' || entities.length < 2) return;
  for (let i = 0; i < entities.length; i++) {
    const a = entities[i];
    if (!a.alive || (a.burstTimer <= 0 && a.bowlingTimer <= 0)) continue;
    for (let j = 0; j < entities.length; j++) {
      if (i === j) continue;
      const b = entities[j];
      if (!b.alive) continue;
      if (Math.abs((a.y || 0) - (b.y || 0)) > Math.max(2.1, (a.effectiveRadius + b.effectiveRadius) * 0.65)) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const hitR = a.effectiveRadius * 0.94 + b.effectiveRadius * 0.94;
      const dSq = dx * dx + dz * dz;
      if (dSq >= hitR * hitR) continue;
      const dist = Math.sqrt(dSq) || 0.001;
      const nx = dx / dist, nz = dz / dist;

      // 1. Trailing slime Bursting/Bowling into 1st place's side or back chips 1st place's mass into 5 feast orbs!
      if (b.isLeader && !a.isLeader && b.chipCooldown <= 0) {
        // Vector from leader b to attacker a is (-nx, -nz); dot with b's facing < 0.58 means side or back tackle!
        const frontDot = (-nx) * (b.facingX || 0) + (-nz) * (b.facingZ || -1);
        if (frontDot < 0.58 || a.bowlingTimer > 0) {
          chipLeaderMass(a, b, a.bowlingTimer > 0 ? 'BOWLING LOOT!' : 'BURST LOOT!');
          continue;
        }
      }

      // 2. High-speed Bowling / Burst knockback against similar-or-smaller rivals!
      if (a.bowlingTimer > 0 && a.effectiveRadius >= b.effectiveRadius * 0.72 && b.invulnTimer <= 0) {
        b.vx = nx * 21;
        b.vz = nz * 21;
        b.vy = Math.max(b.vy, 6.4);
        b.airMaxY = Math.max(b.airMaxY, (b.y || 0) + 0.25);
        b.invulnTimer = 0.28;
        spawnPulse(b.x, b.z, b.effectiveRadius * 1.4, 0x3ef5c8, 0.36, b.y || 0);
        emitParticles(b.x, b.z, 10, 1.8, MATS.particlePaper, 1.0, b.y || 0);
        if (a.isPlayer) {
          sound.playKnock(b.effectiveRadius);
          camShake = Math.max(camShake, 0.28);
        }
      }
    }
  }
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

  // 2. Active Comeback Drop / Climax Tower Beacon
  let activeDrop = null;
  for (let i = 0; i < dropObjects.length; i++) {
    if (dropObjects[i].alive && !dropObjects[i].swallowing) { activeDrop = dropObjects[i]; break; }
  }
  if (!activeDrop && goldenTimeTriggered) {
    for (let i = 0; i < objects.length; i++) {
      if (objects[i].alive && objects[i].isClimax) { activeDrop = objects[i]; break; }
    }
  }
  if (activeDrop) {
    const edge = projectToEdge(activeDrop.x, activeDrop.z, 26, 66, activeDrop.y || 0);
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
// HUD UPDATES & WONDER MAZE LIVE TRANSLUCENT MINIMAP
// =========================================================================
function updateMazeMinimap(player, now = 0) {
  if (!minimapCtx || !minimapCanvas || currentStage !== 'maze' || !player) return;
  const ctx = minimapCtx;
  const sz = minimapCanvas.width;
  const pad = 7;
  const span = sz - pad * 2;
  const worldSpan = ARENA_HALF * 2;
  const mx = (wx) => pad + ((wx + ARENA_HALF) / worldSpan) * span;
  const mz = (wz) => pad + ((wz + ARENA_HALF) / worldSpan) * span;
  const sc = (len) => (len / worldSpan) * span;

  ctx.clearRect(0, 0, sz, sz);
  // Subtle 4-quadrant royal garden tints matching the 3D floor
  const half = span * 0.5;
  ctx.fillStyle = 'rgba(253, 224, 236, 0.72)'; ctx.fillRect(pad, pad, half, half);
  ctx.fillStyle = 'rgba(220, 245, 234, 0.72)'; ctx.fillRect(pad + half, pad, half, half);
  ctx.fillStyle = 'rgba(252, 239, 206, 0.72)'; ctx.fillRect(pad, pad + half, half, half);
  ctx.fillStyle = 'rgba(236, 226, 252, 0.72)'; ctx.fillRect(pad + half, pad + half, half, half);

  // Central courtyard circle
  ctx.fillStyle = 'rgba(255, 251, 240, 0.85)';
  ctx.beginPath();
  ctx.arc(mx(0), mz(0), sc(24), 0, Math.PI * 2);
  ctx.fill();

  const canStraddle = player.effectiveRadius >= HEDGE_STRADDLE_RADIUS;
  for (let i = 0; i < stageWalls.length; i++) {
    const w = stageWalls[i];
    const visFrac = Math.max(0, (w.h + w.sinkY) / Math.max(0.1, w.h));
    if (visFrac <= 0.08) continue;
    const x = mx(w.minX), z = mz(w.minZ);
    const rw = Math.max(1.8, sc(w.maxX - w.minX));
    const rh = Math.max(1.8, sc(w.maxZ - w.minZ));
    if (w.kind === 'hedge') {
      // Hedges visually fade once player reaches Giant straddling size (>= 4.4)!
      ctx.fillStyle = canStraddle ? 'rgba(46, 178, 96, 0.24)' : 'rgba(38, 162, 86, 0.86)';
    } else if (w.kind === 'gate40') {
      ctx.fillStyle = `rgba(148, 112, 230, ${(0.88 * visFrac).toFixed(2)})`;
    } else if (w.kind === 'gate15') {
      ctx.fillStyle = `rgba(232, 166, 36, ${(0.92 * visFrac).toFixed(2)})`;
    } else {
      ctx.fillStyle = 'rgba(72, 62, 86, 0.88)';
    }
    ctx.fillRect(x, z, rw, rh);
  }

  // Corner Rose-Mirror Warp Portals
  for (let i = 0; i < stagePortals.length; i++) {
    const p = stagePortals[i];
    ctx.strokeStyle = '#' + p.color.toString(16).padStart(6, '0');
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(mx(p.x), mz(p.z), 4.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Jump Pads (tiny glowing golden diamonds)
  ctx.fillStyle = '#ffc836';
  for (let i = 0; i < stageJumpPads.length; i++) {
    const jp = stageJumpPads[i];
    const jx = mx(jp.x), jz = mz(jp.z);
    ctx.fillRect(jx - 2, jz - 2, 4, 4);
  }

  // Active Comeback Drop / Climax Crown pulsing gold star
  let goalObj = null;
  for (let i = 0; i < objects.length; i++) {
    if (objects[i].alive && objects[i].isClimax) { goalObj = objects[i]; break; }
  }
  if (!goalObj) {
    for (let i = 0; i < dropObjects.length; i++) {
      if (dropObjects[i].alive && !dropObjects[i].swallowing) { goalObj = dropObjects[i]; break; }
    }
  }
  if (goalObj) {
    const gx = mx(goalObj.x), gz = mz(goalObj.z);
    const pulse = 4.2 + Math.sin(now * 0.01) * 1.4;
    ctx.fillStyle = '#ffbe24';
    ctx.beginPath();
    ctx.arc(gx, gz, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // CPU Rivals (with golden leader halo!)
  for (let i = 1; i < entities.length; i++) {
    const e = entities[i];
    if (!e.alive) continue;
    const ex = mx(e.x), ez = mz(e.z);
    const rDot = Math.min(5.2, 2.7 + (e.radius - START_RADIUS) * 0.3);
    if (e.isLeader) {
      ctx.strokeStyle = '#ffc82e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ez, rDot + 2.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = flavors[i] || '#ff6b9d';
    ctx.beginPath();
    ctx.arc(ex, ez, rDot, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Player directional chevron
  if (player.alive) {
    const px = mx(player.x), pz = mz(player.z);
    const ang = Math.atan2(player.facingZ || -1, player.facingX || 0);
    if (player.isLeader) {
      ctx.strokeStyle = '#ffc82e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, pz, 7.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(px, pz);
    ctx.rotate(ang);
    ctx.fillStyle = '#0acfd7';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6.2, 0);
    ctx.lineTo(-4.4, -4.4);
    ctx.lineTo(-2.4, 0);
    ctx.lineTo(-4.4, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function updateHUD(force = false) {
  const player = entities[0];
  if (!player) return;

  sizeVal.textContent = player.radius.toFixed(1);
  syncBurstButton(player);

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
  // Crisp micro hit-stop freeze (22-38ms) on landmark swallows, dive slams & leader loot chips!
  if (hitStopTimer > 0) {
    hitStopTimer = Math.max(0, hitStopTimer - span);
    revealPlayer(objects, entities[0], camera, stageWalls);
    renderer.render(scene, camera);
    return;
  }
  const count=Math.max(1,Math.ceil(span*60));
  for(let i=0;i<count&&gameState==='playing';i++){
    advance(span/count,wall/count,now);
  }
  revealPlayer(objects,entities[0],camera,stageWalls);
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
    // 1. Timer + 3-Phase Dynamic Structures (40s Rise / 25s Drop+Pads / 15s Golden Climax!)
    elapsedMatch += clockDt;
    timeLeft = Math.max(0, timeLeft - clockDt);
    const wholeSec = Math.ceil(timeLeft);

    if (!midPhaseTriggered && timeLeft <= MID_PHASE_TIME) {
      triggerMidPhase40s();
    }

    if (!dropTriggered && timeLeft <= DROP_TRIGGER_TIME) {
      triggerComebackDrop();
    }

    if (!goldenTimeTriggered && timeLeft <= GOLDEN_TIME_SEC) {
      triggerGoldenClimax15s(player);
    }

    if (goldenTimeTriggered) {
      goldenBlend = Math.min(1, goldenBlend + dt * 1.15);
      scene.fog.color.copy(baseFogColor).lerp(goldFogTarget, goldenBlend);
      scene.background.copy(scene.fog.color);
      skirt.material.color.copy(scene.fog.color);
      sunLight.color.copy(baseSunColor).lerp(goldSunTarget, goldenBlend);
      skyDome.setGolden(goldenBlend);
    }

    risingTide.update(dt, elapsedMatch);
    if (updraftSystem) updraftSystem.update(dt);
    if (instancedScenery) instancedScenery.update(dt, elapsedMatch);
    speedStreaks.update(dt);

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

    // 2. Combo, Fever Delay, Toast, Bomb Respawns, Homing Missiles & Field Item Spawning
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

    // Update Underdog Homing Pop Bombs!
    for (let i = homingMissiles.length - 1; i >= 0; i--) {
      const m = homingMissiles[i];
      m.life -= dt;
      if (!m.target || !m.target.alive) {
        m.target = entities.find((e) => e !== m.owner && e.alive && rankOf(e, entities) === 0) || null;
      }
      if (m.life <= 0 || !m.target) {
        fxGroup.remove(m.group);
        homingMissiles.splice(i, 1);
        continue;
      }
      const tx = m.target.x;
      const ty = (m.target.y || 0) + Math.max(1.1, m.target.effectiveRadius * 0.55);
      const tz = m.target.z;
      const dx = tx - m.x, dy = ty - m.y, dz = tz - m.z;
      const dist = Math.hypot(dx, dy, dz) || 0.001;
      const spd = 25;
      m.x += (dx / dist) * spd * dt;
      m.y += (dy / dist) * spd * dt;
      m.z += (dz / dist) * spd * dt;
      m.group.position.set(m.x, m.y, m.z);
      m.group.rotation.y = Math.atan2(dx, dz);
      m.group.rotation.z += dt * 7;
      if (Math.random() < 0.45) {
        emitParticles(m.x, m.z, 1, 0.7, MATS.particleBomb, 0.65, Math.max(0, m.y - 0.5));
      }
      if (dist < m.target.effectiveRadius + 1.05) {
        fxGroup.remove(m.group);
        homingMissiles.splice(i, 1);
        detonateBomb(null, m.target, 0.80);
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

    // Animate Wonder Maze sinking stone gates (40s gate40 & 15s gate15) & Rose-Mirror Warp Portals!
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      if (w.sinkY !== w.targetSinkY) {
        const step = 7.5 * dt;
        if (w.sinkY > w.targetSinkY) {
          w.sinkY = Math.max(w.targetSinkY, w.sinkY - step);
        } else {
          w.sinkY = Math.min(w.targetSinkY, w.sinkY + step);
        }
        if (w.mesh) {
          w.mesh.position.y = w.sinkY;
          w.mesh.visible = (w.h + w.sinkY) > 0.08;
        }
      }
    }
    for (let i = 0; i < stagePortals.length; i++) {
      const p = stagePortals[i];
      p.phase += dt * 3.4;
      const ud = p.mesh.userData;
      if (ud.gem) {
        ud.gem.rotation.y += dt * 2.6;
        ud.gem.position.y = 3.95 + Math.sin(p.phase) * 0.28;
      }
      if (ud.floorRing) ud.floorRing.scale.setScalar(0.95 + Math.sin(p.phase * 1.2) * 0.08);
      if (ud.swirlDisc) ud.swirlDisc.material.opacity = 0.44 + 0.24 * Math.sin(p.phase * 1.8);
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

      // Buff countdown & SURGE (+32%) / GIANT KILLER (+62%) inflation!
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
      const surgeMult = ent.buffKind === 'giant' ? 1.62 : ent.buffKind === 'surge' ? 1.32 : 1.0;
      ent.effectiveRadius += (ent.radius * surgeMult - ent.effectiveRadius) * Math.min(1, dt * 11);

      ent.bounceVel += (1 - ent.bounceScale) * 140 * dt;
      ent.bounceVel *= Math.pow(0.002, dt);
      ent.bounceScale = THREE.MathUtils.clamp(ent.bounceScale + ent.bounceVel * dt, 0.9, 1.18);
      const baseSc = ent.effectiveRadius * ent.bounceScale;
      ent.group.scale.set(baseSc * (ent.squeezeX || 1), baseSc, baseSc * (ent.squeezeZ || 1));

      if (gameMode !== 'solo' && goldenTimeTriggered && ent.isLeader) {
        const gPulse = 0.5 + 0.5 * Math.sin(now * 0.014);
        ent.crownRing.visible = true;
        ent.crownRing.scale.setScalar(1.18 + gPulse * 0.24);
        ent.leaderBeam.visible = true;
        const bw = 0.22 + gPulse * 0.10;
        ent.leaderBeam.scale.set(bw, 13.0, bw);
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
        const surf = getSurfaceInfo(ent.x, ent.z);
        const onSlide = !!(surf.slope && (surf.slope.slide || (ent.vx * surf.slope.gradX + ent.vz * surf.slope.gradZ) < -0.5));
        // Agility vs Bulldozer weight: small slimes snap-turn instantly; giants have weighty momentum while keeping top speed high!
        const turnAccel = Math.max(9.5, 25 - Math.max(0, ent.radius - START_RADIUS) * 2.1);
        const freeFlight = airborne || ent.bumperCooldown > 0 || ent.boostTimer > 0 || ent.burstTimer > 0 || ent.bowlingTimer > 0 || onSlide;
        const accel = freeFlight
          ? (dir.mag > 0.01 ? (ent.burstTimer > 0 ? 7.5 : (onSlide || ent.bowlingTimer > 0) ? 5.5 : 3.8) : (onSlide ? 0.45 : 0.72))
          : (dir.mag > 0.01 ? turnAccel : 13.5);
        const curSpd = Math.hypot(ent.vx, ent.vz);
        const targetSpd = (onSlide || ent.bowlingTimer > 0) ? Math.min(speed * 1.65, Math.max(speed, curSpd)) : speed;
        ent.vx += (dir.x * targetSpd - ent.vx) * Math.min(1, accel * dt);
        ent.vz += (dir.z * targetSpd - ent.vz) * Math.min(1, accel * dt);

        if (ent.aura) {
          const auraActive = isFever || !!ent.buffKind || ent.burstTimer > 0;
          const targetOp = auraActive ? 0.36 + 0.14 * Math.sin(now * 0.011) : 0;
          ent.auraMat.opacity += (targetOp - ent.auraMat.opacity) * Math.min(1, dt * 8);
          const auraScale = ent.buffKind === 'vortex' ? 1.62 : ent.buffKind === 'magnet' ? 1.48 : ent.buffKind === 'giant' ? 1.40 : 1.24;
          ent.aura.scale.setScalar(auraScale + 0.06 * Math.sin(now * 0.011));
        }
      } else {
        updateCPU(ent, dt);
      }

      const planarSpd = Math.hypot(ent.vx, ent.vz);
      if (planarSpd > 0.65) {
        ent.facingX = ent.vx / planarSpd;
        ent.facingZ = ent.vz / planarSpd;
      }

      ent.x += ent.vx * dt;
      ent.z += ent.vz * dt;

      resolveMazeWalls(ent, prevX, prevZ, dt);
      resolveStageTerrain(ent, prevX, prevZ, dt);
      resolveStageGimmicks(ent, dt);
      resolveEntityObjectPhysics(ent, dt);

      const bound = currentStage === 'maze'
        ? (ARENA_HALF - 4.0 - Math.min(5.2, ent.effectiveRadius * 0.72))
        : (ARENA_HALF - ent.effectiveRadius * 0.85 - 1.0);
      ent.x = THREE.MathUtils.clamp(ent.x, -bound, bound);
      ent.z = THREE.MathUtils.clamp(ent.z, -bound, bound);
      ent.group.position.set(ent.x, (ent.y || 0) + (ent.hedgeLift || 0), ent.z);

      // Giant footstep tremor dust & 3D wind speed streaks during Burst / Bowling!
      if (ent.effectiveRadius >= 3.2 && !airborne && planarSpd > 4.5) {
        ent.tremorTimer -= dt;
        if (ent.tremorTimer <= 0) {
          ent.tremorTimer = 0.24;
          emitParticles(ent.x, ent.z, 2, ent.effectiveRadius * 0.35, MATS.particleDust, Math.min(1.15, ent.effectiveRadius * 0.22), ent.y || 0);
        }
      }
      if (ent.isPlayer && planarSpd > 2.5 && (ent.burstTimer > 0 || ent.bowlingTimer > 0 || ent.boostTimer > 0)) {
        speedStreaks.emit(ent.x, ent.y || 0, ent.z, ent.facingX, ent.facingZ, ent.effectiveRadius, dt);
      }

      // Leader Overheat Spill: when 1st leads 2nd by >= 22% radius, shed golden steam & mini feast orbs behind!
      if (gameMode !== 'solo' && ent.isLeader && elapsedMatch > 10.0) {
        let secondR = 0;
        for (let k = 0; k < entities.length; k++) {
          if (entities[k] !== ent && entities[k].alive && entities[k].radius > secondR) {
            secondR = entities[k].radius;
          }
        }
        if (secondR > 0 && ent.radius >= secondR * 1.22) {
          if (Math.random() < 0.24) {
            emitParticles(ent.x, ent.z, 1, ent.effectiveRadius * 0.5, MATS.particleGold, 0.72, (ent.y || 0) + ent.effectiveRadius * 0.75);
          }
          ent.overheatTimer += dt;
          if (ent.overheatTimer >= 2.6) {
            ent.overheatTimer = 0;
            const dropX = ent.x - ent.facingX * (ent.effectiveRadius * 1.18 + 1.0);
            const dropZ = ent.z - ent.facingZ * (ent.effectiveRadius * 1.18 + 1.0);
            const dry = clampToDryLand(dropX, dropZ, 1.0, ent.x, ent.z);
            scatterFeastOrbs(dry.x, ent.y || 0, dry.z, 1, 2.2, 2.0, 0.82, ent, 2.0);
          }
        } else {
          ent.overheatTimer = Math.max(0, ent.overheatTimer - dt * 0.5);
        }
      }

      const danger = ent.effectiveRadius > player.effectiveRadius * RIVAL_EAT_RATIO && elapsedMatch >= GRACE_SECONDS;
      const prey = player.effectiveRadius > ent.effectiveRadius * RIVAL_EAT_RATIO;
      ent.animate(ent,elapsedMatch,dt,danger?-1:prey?1:0);
    }
    jellyTrails.tick(dt,entities,currentStage==='ring' || currentStage==='pinball');
    resolveEntityTackles();
    const pulling=contacts(entities,dt,elapsedMatch>=GRACE_SECONDS,RIVAL_EAT_RATIO,options.assist?.65:.42,handleEntityEaten);
    screenFx.classList.toggle('active',pulling||fxTimer>0);
    hint.classList.toggle('on',elapsedMatch<3 && !input.joyActive && input.keys.size===0);

    // 5. Object animations (rising phase blocks, parabolic feast orbs, falling drops, slope-rolling bombs, landmark spin, wobble)
    MATS.bombRing.opacity = 0.50 + 0.36 * (0.5 + 0.5 * Math.sin(now * 0.008));
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      if (!obj.alive) continue;

      if (obj.stunTimer > 0) obj.stunTimer = Math.max(0, obj.stunTimer - dt);
      if (obj.climaxHitCd > 0) obj.climaxHitCd = Math.max(0, obj.climaxHitCd - dt);
      if (obj.ignoreTimer > 0) obj.ignoreTimer = Math.max(0, obj.ignoreTimer - dt);

      // Animated Hero Landmarks (Ferris wheel, Lighthouse beacon, Climax Crown ring!)
      if (obj.group.userData.spinWheel) obj.group.userData.spinWheel.rotation.z += dt * 0.45;
      if (obj.group.userData.spinBeacon) obj.group.userData.spinBeacon.rotation.y += dt * 1.35;
      if (obj.group.userData.climaxRing) obj.group.userData.climaxRing.rotation.z += dt * 1.85;

      // Dynamic Phase Structure Rise-from-Ground Animation!
      if (obj.riseDur > 0 && obj.riseTime < obj.riseDur) {
        obj.riseTime = Math.min(obj.riseDur, obj.riseTime + dt);
        const rt = obj.riseTime / obj.riseDur;
        const ease = 1 - Math.pow(1 - rt, 3);
        obj.group.position.y = (obj.y || 0) - obj.riseDepth * (1 - ease);
        if (rt >= 1) {
          obj.riseDur = 0;
          obj.group.position.y = obj.y || 0;
          emitParticles(obj.x, obj.z, 6, 1.4, MATS.particleDust, 0.9, obj.y || 0);
        }
        continue;
      }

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

        // Slope Gravity Roll: bombs on ramps accelerate downhill automatically into rivals below!
        const bInfo = getSurfaceInfo(obj.x, obj.z);
        if (bInfo.slope) {
          obj.bombVx -= bInfo.slope.gradX * 32 * dt;
          obj.bombVz -= bInfo.slope.gradZ * 32 * dt;
        }

        // Bomb boost lanes, jump pads & Stage 5 updrafts!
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
        if (currentStage === 'pinball' && updraftSystem && updraftSystem.active && (obj.y || 0) < 6.4) {
          for (let uc = 0; uc < updraftSystem.columns.length; uc++) {
            const col = updraftSystem.columns[uc];
            if (Math.hypot(obj.x - col.x, obj.z - col.z) < col.r && obj.bombVy < 12) {
              obj.bombVy = 19.5;
              obj.bombVz -= 5;
              obj.y = (obj.y || 0) + 0.25;
            }
          }
        }

        const bSpdSq = obj.bombVx * obj.bombVx + obj.bombVz * obj.bombVz;
        const gY = bInfo.h;
        if (bSpdSq > 0.04 || (obj.y || 0) > gY + 0.05 || obj.bombVy !== 0) {
          const prevBX = obj.x, prevBZ = obj.z;
          const candX = obj.x + obj.bombVx * dt;
          const candZ = obj.z + obj.bombVz * dt;
          const nextPos = clampToDryLand(candX, candZ, obj.colliderR + 0.35, prevBX, prevBZ);
          // Wonder Maze bank-shot ricochet when rolling bombs bounce off solid walls!
          if (stageWalls.length > 0 && Math.hypot(nextPos.x - candX, nextPos.z - candZ) > 0.08) {
            const rdx = nextPos.x - candX, rdz = nextPos.z - candZ;
            const rLen = Math.hypot(rdx, rdz) || 1;
            const rnx = rdx / rLen, rnz = rdz / rLen;
            const dot = obj.bombVx * rnx + obj.bombVz * rnz;
            if (dot < 0) {
              obj.bombVx = (obj.bombVx - 2 * dot * rnx) * 0.78;
              obj.bombVz = (obj.bombVz - 2 * dot * rnz) * 0.78;
              emitParticles(nextPos.x, nextPos.z, 3, 0.9, MATS.particleBomb, 0.65, obj.y || 0.4);
            }
          }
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

          const damp = Math.pow(bInfo.slope ? 0.55 : 0.12, dt);
          obj.bombVx *= damp;
          obj.bombVz *= damp;
          if (!bInfo.slope && Math.hypot(obj.bombVx, obj.bombVz) < 0.2) { obj.bombVx = 0; obj.bombVz = 0; }
          obj.group.position.set(obj.x, obj.y || 0, obj.z);
          gridUpdate(obj);

          // Rolling bomb slamming into a Climax Finish Structure deals 2 shatter hits!
          if (goldenTimeTriggered && bSpdSq > 1.5) {
            const nearClimax = queryNearby(obj.x, obj.z, 6.5);
            let hitClimax = false;
            for (let ci = 0; ci < nearClimax.length; ci++) {
              const cObj = nearClimax[ci];
              if (cObj.alive && cObj.isClimax && Math.abs((cObj.y || 0) - (obj.y || 0)) < 3.5) {
                if (Math.hypot(cObj.x - obj.x, cObj.z - obj.z) < cObj.colliderR + obj.colliderR + 0.6) {
                  obj.alive = false;
                  gridRemove(obj);
                  worldGroup.remove(obj.group);
                  objects.splice(i, 1);
                  bombRespawnTimers.push(BOMB_RESPAWN_DELAY);
                  sound.playBombPop();
                  hitClimaxStructure(cObj, entities[0], 2);
                  hitClimax = true;
                  break;
                }
              }
            }
            if (hitClimax) continue;
          }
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

    // 7. Visual states, Expanded Camera, Dynamic FOV, Sky Follow, Fog & Shadow Frustum
    updateObjectVisualStates(player.effectiveRadius);

    const aspect = window.innerWidth / window.innerHeight;
    const portraitBoost = aspect < .75 ? Math.max(.93,.562/aspect) : .815;
    const r = player.effectiveRadius;
    const isMaze = currentStage === 'maze';

    const desiredHeight = (isMaze ? (13.4 + r * 4.95) : (11.2 + r * 4.18)) * portraitBoost;
    const desiredBack = (isMaze ? (12.4 + r * 3.85) : (11.5 + r * 3.58)) * portraitBoost;
    const desiredFogNear = (isMaze ? (44 + r * 7.2) : (34 + r * 6.2)) * portraitBoost;
    const desiredFogFar = (isMaze ? (142 + r * 17.0) : (112 + r * 14.5)) * portraitBoost;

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
    skyDome.mesh.position.set(camState.x, 0, camState.z);

    // Dynamic FOV widens smoothly with slime growth & Burst/Bowling dashes!
    const targetFov = baseFov
      + Math.min(8.5, Math.max(0, r - START_RADIUS) * 0.72)
      + (player.burstTimer > 0 ? 4.5 : player.bowlingTimer > 0 ? 3.2 : 0);
    if (Math.abs(camera.fov - targetFov) > 0.04) {
      camera.fov += (targetFov - camera.fov) * (dt === 0 ? 1 : Math.min(1, dt * 6.5));
      camera.updateProjectionMatrix();
    }

    const shadowSpan = Math.min(104, 34 + r * 6.0);
    const snap = (shadowSpan * 2) / 1024;
    const sx = Math.round(camState.x / snap) * snap;
    const sz = Math.round(camState.z / snap) * snap;
    sunLight.shadow.camera.left = -shadowSpan;
    sunLight.shadow.camera.right = shadowSpan;
    sunLight.shadow.camera.top = shadowSpan;
    sunLight.shadow.camera.bottom = -shadowSpan;
    sunLight.shadow.camera.updateProjectionMatrix();
    sunLight.target.position.set(sx, camState.targetY, sz);
    sunLight.position.set(sx + 36, 68 + camState.targetY, sz + 30);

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

    // 8. HUD, Wonder Maze Minimap & Off-screen Presence System
    hudSyncTimer += dt;
    if (hudSyncTimer >= 0.12) {
      hudSyncTimer = 0;
      updateHUD();
    }
    if (isMaze) {
      minimapTimer += dt;
      if (minimapTimer >= 0.065) {
        minimapTimer = 0;
        updateMazeMinimap(player, now);
      }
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
  baseFov = w / h < 0.75 ? 48 : 43;
  camera.fov = baseFov;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.low?1:1.65));
  renderer.setSize(w, h);
  if (gameState === 'playing' || gameState === 'paused') {
    renderer.render(scene, camera);
  }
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

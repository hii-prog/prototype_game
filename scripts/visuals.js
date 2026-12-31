import * as THREE from '../assets/three.module.min.js';
import { GLTFLoader } from '../assets/three-gltf-loader.js';

// =========================================================================
// 1. PROCEDURAL PMREM STUDIO/SKY ENVIRONMENT (Zero external HDRI files)
// =========================================================================
const envCache = new Map();

export function getStageEnvironment(renderer, stageId) {
  if (envCache.has(stageId)) return envCache.get(stageId);
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const palettes = {
    plaza:   { sky: 0x9be7ff, horizon: 0xffe4d6, ground: 0xf0c7b4, key: 0xfff8e6, fill: 0x9ff5eb },
    canal:   { sky: 0x9ce2f2, horizon: 0xfff4e8, ground: 0xc2d8d5, key: 0xffffff, fill: 0x8fe8de },
    ring:    { sky: 0x162259, horizon: 0x45306e, ground: 0x1d1c3d, key: 0xffc680, fill: 0x5be8ff },
    hill:    { sky: 0x6cd4ff, horizon: 0xfff0d4, ground: 0xe8b087, key: 0xfff9e6, fill: 0x7ef2df },
    pinball: { sky: 0x137aa6, horizon: 0x45d6e8, ground: 0x0f3b5c, key: 0xfff4a8, fill: 0xff6b9e },
    maze:    { sky: 0x78cbff, horizon: 0xfff1e0, ground: 0xd9ebd3, key: 0xfffbf0, fill: 0xaaf5df }
  };
  const pal = palettes[stageId] || palettes.plaza;

  const domeGeo = new THREE.SphereGeometry(40, 24, 16);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTop: { value: new THREE.Color(pal.sky) },
      uMid: { value: new THREE.Color(pal.horizon) },
      uBot: { value: new THREE.Color(pal.ground) }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uMid, uBot;
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 col = y >= 0.0 ? mix(uMid, uTop, pow(y, 0.55)) : mix(uMid, uBot, pow(-y, 0.6));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Soft studio reflector cards for juicy specular highlights on rounded geometry
  const cardGeo = new THREE.PlaneGeometry(18, 12);
  const keyCard = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ color: pal.key, side: THREE.DoubleSide }));
  keyCard.position.set(18, 22, 16);
  keyCard.lookAt(0, 0, 0);
  envScene.add(keyCard);

  const fillCard = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ color: pal.fill, side: THREE.DoubleSide }));
  fillCard.position.set(-20, 14, -15);
  fillCard.lookAt(0, 0, 0);
  envScene.add(fillCard);

  const rimCard = new THREE.Mesh(new THREE.PlaneGeometry(24, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
  rimCard.position.set(0, 26, -20);
  rimCard.lookAt(0, 0, 0);
  envScene.add(rimCard);

  const rt = pmrem.fromScene(envScene, 0.035);
  domeGeo.dispose();
  domeMat.dispose();
  cardGeo.dispose();
  keyCard.material.dispose();
  fillCard.material.dispose();
  rimCard.geometry.dispose();
  rimCard.material.dispose();
  pmrem.dispose();

  envCache.set(stageId, rt.texture);
  return rt.texture;
}

// =========================================================================
// 2. SKY GRADIENT DOME SHADER (With dynamic Golden Time sunset shift)
// =========================================================================
export function createSkyDome() {
  const geo = new THREE.SphereGeometry(380, 28, 18);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop:     { value: new THREE.Color(0x55c4ff) },
      uHorizon: { value: new THREE.Color(0xffe1cf) },
      uBottom:  { value: new THREE.Color(0xffd4ce) },
      uSunCol:  { value: new THREE.Color(0xfff5c0) },
      uSunDir:  { value: new THREE.Vector3(0.45, 0.55, 0.35).normalize() },
      uGolden:  { value: 0.0 }
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop, uHorizon, uBottom, uSunCol, uSunDir;
      uniform float uGolden;
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 topC = mix(uTop, vec3(0.95, 0.48, 0.32), uGolden * 0.55);
        vec3 horC = mix(uHorizon, vec3(1.0, 0.78, 0.42), uGolden * 0.75);
        vec3 botC = mix(uBottom, vec3(0.98, 0.72, 0.45), uGolden * 0.45);
        vec3 col = y >= 0.0
          ? mix(horC, topC, pow(clamp(y, 0.0, 1.0), 0.52))
          : mix(horC, botC, pow(clamp(-y, 0.0, 1.0), 0.45));
        float sunAmt = max(0.0, dot(normalize(vDir), uSunDir));
        col += uSunCol * (pow(sunAmt, 16.0) * 0.28 + pow(sunAmt, 128.0) * 0.55);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    setStage(stageId) {
      const cfg = {
        plaza:   [0x5ac8ff, 0xffe0d0, 0xffd4ce, 0xfff6c8],
        canal:   [0x65d2ef, 0xfbf2e8, 0xf3ece4, 0xffffff],
        ring:    [0x0c1438, 0x30295e, 0x242249, 0xffcf77],
        hill:    [0x3db9ff, 0xffe6c7, 0xffd7ba, 0xfff8cf],
        pinball: [0x093a61, 0x1eb7d4, 0x166d87, 0xffe56b],
        maze:    [0x4ab9f2, 0xfff0dc, 0xe7f4e2, 0xfff9d4]
      }[stageId] || [0x5ac8ff, 0xffe0d0, 0xffd4ce, 0xfff6c8];
      mat.uniforms.uTop.value.setHex(cfg[0]);
      mat.uniforms.uHorizon.value.setHex(cfg[1]);
      mat.uniforms.uBottom.value.setHex(cfg[2]);
      mat.uniforms.uSunCol.value.setHex(cfg[3]);
      mat.uniforms.uGolden.value = 0;
    },
    setGolden(g) {
      mat.uniforms.uGolden.value = g;
    }
  };
}

// =========================================================================
// 3. PROCEDURAL MATCAP & PBR ROUGHNESS/GRID TEXTURES
// =========================================================================
const matcapCache = new Map();

export function getMatcapTexture(kind = 'ceramic') {
  if (matcapCache.has(kind)) return matcapCache.get(kind);
  const sz = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = sz;
  const ctx = cv.getContext('2d');
  const cx = sz / 2, cy = sz / 2, r = sz / 2;

  const presets = {
    ceramic: ['#ffffff', '#f5f2ec', '#d7dce5', '#9aa6bd'],
    candy:   ['#ffffff', '#ffeef5', '#f5b8d0', '#c77aa3'],
    gold:    ['#ffffef', '#ffe473', '#e89d22', '#8c4b0e'],
    neon:    ['#ffffff', '#a3f9ff', '#27b8d9', '#12466e']
  };
  const cols = presets[kind] || presets.ceramic;

  const base = ctx.createRadialGradient(cx * 0.72, cy * 0.62, r * 0.06, cx, cy, r);
  base.addColorStop(0.0, cols[0]);
  base.addColorStop(0.32, cols[1]);
  base.addColorStop(0.76, cols[2]);
  base.addColorStop(1.0, cols[3]);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, sz, sz);

  // Subtle rim-light crescent along bottom-right edge
  const rim = ctx.createRadialGradient(cx * 1.18, cy * 1.25, r * 0.55, cx, cy, r);
  rim.addColorStop(0.0, 'rgba(255,255,255,0)');
  rim.addColorStop(0.78, 'rgba(255,255,255,0)');
  rim.addColorStop(0.95, 'rgba(255,255,255,0.42)');
  rim.addColorStop(1.0, 'rgba(255,255,255,0.12)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, sz, sz);

  // Specular window dot
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.ellipse(cx * 0.64, cy * 0.54, r * 0.17, r * 0.11, -0.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  matcapCache.set(kind, tex);
  return tex;
}

// =========================================================================
// 4. WORLD-NORMAL TOP/SIDE AUTO-MATERIAL TERRAIN SHADER + HEIGHT FOG
// =========================================================================
export function createTerrainAutoMaterial({
  topColor = 0x9be88b,
  topAccent = 0x86d977,
  sideColor = 0xd9924c,
  sideStripe = 0xc17435,
  heightFogColor = 0xffdfc8,
  heightFogTop = 3.2,
  patternMode = 0, // 0: Mediterranean tile/limestone, 1: Neon arcade cyber-grid
  roughness = 0.78,
  metalness = 0.02
}) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness,
    metalness,
    envMapIntensity: 0.28
  });

  const uniforms = {
    uTopColor:       { value: new THREE.Color(topColor) },
    uTopAccent:      { value: new THREE.Color(topAccent) },
    uSideColor:      { value: new THREE.Color(sideColor) },
    uSideStripe:     { value: new THREE.Color(sideStripe) },
    uHeightFogColor: { value: new THREE.Color(heightFogColor) },
    uHeightFogTop:   { value: heightFogTop },
    uPatternMode:    { value: patternMode }
  };
  mat.userData.terrainUniforms = uniforms;

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrWorldPos;
        varying vec3 vTerrWorldNorm;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 terrWp = modelMatrix * vec4(transformed, 1.0);
        vTerrWorldPos = terrWp.xyz;
        vTerrWorldNorm = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uTopColor, uTopAccent, uSideColor, uSideStripe, uHeightFogColor;
        uniform float uHeightFogTop, uPatternMode;
        varying vec3 vTerrWorldPos;
        varying vec3 vTerrWorldNorm;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float topMask = smoothstep(0.55, 0.84, vTerrWorldNorm.y);
        // Top micro-pattern: crisp Mediterranean stone/pastel mosaic tiles (mode 0) or glowing cyber-grid (mode 1)
        vec2 tg = abs(fract(vTerrWorldPos.xz * 0.22) - 0.5);
        float tileEdge = smoothstep(0.45, 0.49, max(tg.x, tg.y));
        float checker = mod(floor(vTerrWorldPos.x * 0.22) + floor(vTerrWorldPos.z * 0.22), 2.0);
        vec3 topCol = mix(uTopColor, uTopAccent, checker * 0.28 + tileEdge * 0.42) * 0.90;

        // Side cliff strata / stone courses + bottom contact AO
        float strata = sin(vTerrWorldPos.y * 4.8) * 0.5 + 0.5;
        float brickX = step(0.92, fract((vTerrWorldPos.x + vTerrWorldPos.z) * 0.32 + floor(vTerrWorldPos.y * 1.4) * 0.5));
        float cliffAO = smoothstep(-0.2, 2.2, vTerrWorldPos.y);
        vec3 sideCol = mix(uSideStripe, uSideColor, smoothstep(0.35, 0.65, strata) * 0.65 + 0.35);
        sideCol = mix(sideCol, uSideStripe * 0.82, brickX * 0.38);
        sideCol *= (0.68 + 0.28 * cliffAO);

        if (uPatternMode > 0.5) {
          // Neon arcade trim bands on pinball walls
          float neonLine = smoothstep(0.84, 0.96, sin(vTerrWorldPos.y * 5.2));
          sideCol += vec3(0.10, 0.45, 0.55) * neonLine;
          topCol += vec3(0.08, 0.32, 0.38) * tileEdge;
        }

        vec3 autoCol = mix(sideCol, topCol, topMask);
        // Subtle Height Fog: low valleys softly tint toward atmospheric mist
        float hFog = clamp(1.0 - smoothstep(0.0, uHeightFogTop, vTerrWorldPos.y), 0.0, 1.0) * 0.12;
        diffuseColor.rgb *= mix(autoCol, uHeightFogColor * 0.72, hFog);`
      );
  };
  return mat;
}

// =========================================================================
// 5. FROSTED GLASS SKY-DECK MATERIAL (Stage 5 Pop Pinball signature look!)
// =========================================================================
let glassGridTex = null;
function getGlassGridTexture() {
  if (glassGridTex) return glassGridTex;
  const sz = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = sz;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#dffaff';
  ctx.fillRect(0, 0, sz, sz);
  ctx.strokeStyle = 'rgba(20, 180, 220, 0.35)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= sz; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, sz); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(sz, i); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let x = 32; x < sz; x += 64) {
    for (let y = 32; y < sz; y += 64) {
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  glassGridTex = new THREE.CanvasTexture(cv);
  glassGridTex.wrapS = glassGridTex.wrapT = THREE.RepeatWrapping;
  glassGridTex.repeat.set(4, 3);
  glassGridTex.colorSpace = THREE.SRGBColorSpace;
  return glassGridTex;
}

export function createFrostedGlassMaterial(tintHex = 0xb8f4ff) {
  return new THREE.MeshStandardMaterial({
    color: tintHex,
    map: getGlassGridTexture(),
    transparent: true,
    opacity: 0.78,
    roughness: 0.14,
    metalness: 0.18,
    envMapIntensity: 1.35
  });
}

// =========================================================================
// 6. MONUMENT VALLEY LEDGE AO BANDS & DECORATIVE RAILINGS
// =========================================================================
let aoGradTex = null;
function getAOBandTexture() {
  if (aoGradTex) return aoGradTex;
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0.0, 'rgba(28, 18, 48, 0.36)');
  g.addColorStop(0.45, 'rgba(28, 18, 48, 0.14)');
  g.addColorStop(1.0, 'rgba(28, 18, 48, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  aoGradTex = new THREE.CanvasTexture(cv);
  return aoGradTex;
}

export function addLedgeAOBand(parent, minX, maxX, minZ, maxZ, baseY = 0, bandW = 2.6) {
  const mat = new THREE.MeshBasicMaterial({
    map: getAOBandTexture(),
    transparent: true,
    depthWrite: false
  });
  const w = maxX - minX, d = maxZ - minZ;
  const cx = (minX + maxX) * 0.5, cz = (minZ + maxZ) * 0.5;
  const y = baseY + 0.03;

  const makeStrip = (sw, sd, px, pz, rotY, ownMat) => {
    const geo = new THREE.PlaneGeometry(sw, sd);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.y = rotY;
    m.position.set(px, y, pz);
    m.userData.ownedGeo = true;
    m.userData.ownedMat = ownMat;
    parent.add(m);
  };
  // South, North, East, West skirts radiating outward from the wall base
  makeStrip(w + bandW, bandW, cx, maxZ + bandW * 0.5, 0, true);
  makeStrip(w + bandW, bandW, cx, minZ - bandW * 0.5, Math.PI, false);
  makeStrip(d + bandW, bandW, maxX + bandW * 0.5, cz, Math.PI / 2, false);
  makeStrip(d + bandW, bandW, minX - bandW * 0.5, cz, -Math.PI / 2, false);
}

export function addBeveledCornice(parent, minX, maxX, minZ, maxZ, topY, colorHex = 0xfffaf0) {
  const w = maxX - minX + 0.65;
  const d = maxZ - minZ + 0.65;
  const r = 0.7;
  const rimW = 1.05;
  const shape = new THREE.Shape();
  const hw = w * 0.5, hd = d * 0.5;
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  // Hollow interior cut-out so the auto-shaded colorful mosaic terrace top shines cleanly inside the bright rim!
  const ihw = hw - rimW, ihd = hd - rimW;
  if (ihw > 1.0 && ihd > 1.0) {
    const hole = new THREE.Path();
    hole.moveTo(-ihw, -ihd);
    hole.lineTo(-ihw, ihd);
    hole.lineTo(ihw, ihd);
    hole.lineTo(ihw, -ihd);
    hole.closePath();
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.10,
    bevelSegments: 2
  });
  geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.38,
    metalness: 0.05,
    envMapIntensity: 0.65
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((minX + maxX) * 0.5, topY + 0.015, (minZ + maxZ) * 0.5);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  mesh.userData.ownedGeo = true;
  mesh.userData.ownedMat = true;
  parent.add(mesh);
}

export function addTerraceRailing(parent, x1, z1, x2, z2, y, postColor = 0xfffaf2, railColor = 0xff7c8e) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  if (len < 1.5) return;
  const ang = Math.atan2(x2 - x1, z2 - z1);
  const group = new THREE.Group();
  group.position.set((x1 + x2) * 0.5, y, (z1 + z2) * 0.5);
  group.rotation.y = ang;

  const railMat = new THREE.MeshStandardMaterial({ color: railColor, roughness: 0.35, metalness: 0.1 });
  const postMat = new THREE.MeshStandardMaterial({ color: postColor, roughness: 0.42, metalness: 0.05 });

  const barGeo = new THREE.CylinderGeometry(0.085, 0.085, len, 6);
  barGeo.rotateX(Math.PI / 2);
  const bar = new THREE.Mesh(barGeo, railMat);
  bar.position.y = 0.72;
  bar.castShadow = true;
  bar.userData.ownedGeo = true;
  bar.userData.ownedMat = true;
  group.add(bar);

  const count = Math.max(2, Math.floor(len / 4.2) + 1);
  const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.82, 6);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1) - 0.5;
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(0, 0.41, t * len);
    p.castShadow = true;
    p.userData.ownedGeo = i === 0;
    p.userData.ownedMat = i === 0;
    group.add(p);
  }
  parent.add(group);
}

// =========================================================================
// 7. CC0 KENNEY GLB MODEL BANK (With automatic normalization & safe fallback)
// =========================================================================
const MODEL_MANIFEST = {
  flag:       'assets/models/platformer/flag.glb',
  cloud:      'assets/models/platformer/cloud.glb',
  grass:      'assets/models/platformer/grass.glb',
  coin:       'assets/models/platformer/coin.glb',
  blockCoin:  'assets/models/platformer/block-coin.glb',
  houseA:     'assets/models/city/building-small-a.glb',
  houseB:     'assets/models/city/building-small-b.glb',
  garage:     'assets/models/city/building-garage.glb',
  fountain:   'assets/models/city/pavement-fountain.glb',
  trees:      'assets/models/city/grass-trees.glb',
  gantry:     'assets/models/racing/track-finish.glb'
};

const loadedModels = new Map();
const modelPartsCache = new Map();
let modelsReady = false;
let modelsLoadingPromise = null;

export function preloadCC0Models() {
  if (modelsLoadingPromise) return modelsLoadingPromise;
  const loader = new GLTFLoader();
  const entries = Object.entries(MODEL_MANIFEST);
  modelsLoadingPromise = Promise.allSettled(
    entries.map(([key, url]) => new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => {
          const root = gltf.scene;
          // Upgrade imported materials for crisp PMREM lighting & shadows
          let firstMesh = null;
          root.traverse((node) => {
            if (!node.isMesh) return;
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.material) {
              const old = node.material;
              if (old.isMeshStandardMaterial) {
                old.roughness = Math.min(0.75, Math.max(0.32, old.roughness ?? 0.55));
                old.metalness = Math.min(0.25, old.metalness ?? 0.05);
                old.envMapIntensity = 0.95;
                if (old.map) old.map.colorSpace = THREE.SRGBColorSpace;
              }
            }
            if (!firstMesh) firstMesh = node;
          });
          // Normalize: ground minY = 0, centered on X/Z, height = 1.0 unit
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const sz = new THREE.Vector3();
          const ctr = new THREE.Vector3();
          box.getSize(sz);
          box.getCenter(ctr);
          const h = Math.max(0.001, sz.y);
          const normGroup = new THREE.Group();
          root.position.set(-ctr.x, -box.min.y, -ctr.z);
          normGroup.add(root);
          normGroup.scale.setScalar(1 / h);
          loadedModels.set(key, normGroup);
          if (firstMesh) {
            modelPartsCache.set(key, {
              geometry: firstMesh.geometry,
              material: firstMesh.material,
              normScale: 1 / h,
              offsetY: -box.min.y / h
            });
          }
          resolve(key);
        },
        undefined,
        () => resolve(null) // Safe silent fallback on failure
      );
    }))
  ).then(() => {
    modelsReady = true;
  });
  return modelsLoadingPromise;
}

export function areModelsReady() {
  return modelsReady;
}

export function cloneCC0Model(key, targetHeight = 2.0, tintHex = null) {
  const src = loadedModels.get(key);
  if (!src) return null;
  const wrap = new THREE.Group();
  const clone = src.clone(true);
  clone.scale.multiplyScalar(targetHeight);
  if (tintHex !== null) {
    const tint = new THREE.Color(tintHex);
    clone.traverse((n) => {
      if (n.isMesh && n.material) {
        n.material = n.material.clone();
        n.material.color.lerp(tint, 0.35);
      }
    });
  }
  wrap.add(clone);
  return wrap;
}

// =========================================================================
// 8. INSTANCED SCENERY LAYER (High Density at <= 6 Draw Calls!)
// =========================================================================
export function buildInstancedScenery({
  stageId,
  arenaHalf,
  getSurfaceHeight,
  getSurfaceInfo = null,
  isCanalDry,
  stagePlatforms,
  stageBumpers,
  stageWalls = []
}) {
  const root = new THREE.Group();
  const animated = []; // { mesh, baseData, mode }
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  // Deterministic pseudo-random so screenshots and layouts look curated every match
  let seed = stageId.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 17);
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const nearBumper = (x, z) => {
    for (let i = 0; i < stageBumpers.length; i++) {
      if (Math.hypot(x - stageBumpers[i].x, z - stageBumpers[i].z) < stageBumpers[i].r + 3.0) return true;
    }
    return false;
  };
  const nearMazeWall = (x, z, pad = 1.6) => {
    for (let i = 0; i < stageWalls.length; i++) {
      const w = stageWalls[i];
      if (x >= w.minX - pad && x <= w.maxX + pad && z >= w.minZ - pad && z <= w.maxZ + pad) return true;
    }
    return false;
  };
  const onBlockedZone = (x, z) => {
    const info = getSurfaceInfo ? getSurfaceInfo(x, z) : { h: getSurfaceHeight(x, z), slope: null };
    if (info.slope) return true;
    if (nearMazeWall(x, z, 1.8)) return true;
    // Keep central ramp & launch corridors uncluttered on elevated stages
    if ((stageId === 'hill' || stageId === 'pinball') && Math.abs(x) < 10.5 && z > -48 && z < 38) return true;
    return false;
  };

  // A) Ground foliage / grass tufts OR neon arcade floor studs (1 InstancedMesh = 1 draw call!)
  const grassPart = modelPartsCache.get('grass');
  const isArcade = stageId === 'pinball';
  const isNight = stageId === 'ring';
  const isMaze = stageId === 'maze';
  const tuftGeo = isArcade
    ? new THREE.OctahedronGeometry(0.42, 0)
    : (grassPart ? grassPart.geometry : new THREE.ConeGeometry(0.38, 0.72, 5));
  let ownedTuftMat = !grassPart;
  let tuftMat;
  if (isArcade) {
    tuftMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x1ba8c4, emissiveIntensity: 0.45, roughness: 0.25 });
    ownedTuftMat = true;
  } else if (grassPart) {
    if (isNight) {
      tuftMat = grassPart.material.clone();
      tuftMat.color = new THREE.Color(0x3a8078);
      ownedTuftMat = true;
    } else {
      tuftMat = grassPart.material;
    }
  } else {
    tuftMat = new THREE.MeshStandardMaterial({ color: isNight ? 0x267568 : 0x5bc964, roughness: 0.72 });
  }

  const tuftPoints = [];
  const tuftCount = isArcade ? 180 : isMaze ? 320 : 220;
  for (let i = 0; i < tuftCount; i++) {
    const x = (rand() * 2 - 1) * (arenaHalf - 5);
    const z = (rand() * 2 - 1) * (arenaHalf - 5);
    if (Math.hypot(x, z) < 12.5) continue;
    if (!isCanalDry(x, z, 2.0)) continue;
    if (nearBumper(x, z) || onBlockedZone(x, z)) continue;
    const y = getSurfaceHeight(x, z);
    tuftPoints.push({ x, y, z, s: 0.52 + rand() * 0.45, ry: rand() * Math.PI * 2 });
  }
  if (tuftPoints.length > 0) {
    const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftPoints.length);
    const arcadeCols = [0x5cf2ff, 0xff5e94, 0xffe252, 0x4df5c2];
    const meadowCols = isNight ? [0x29756f, 0x3b8c7c, 0x52a38a] : [0x68cc6d, 0x82dc7b, 0x52ba62, 0x95e38c];
    for (let i = 0; i < tuftPoints.length; i++) {
      const p = tuftPoints[i];
      const baseSc = isArcade ? p.s * 0.50 : (grassPart ? grassPart.normScale * p.s * 0.84 : p.s);
      dummy.position.set(p.x, p.y + (isArcade ? 0.22 : (grassPart ? grassPart.offsetY * p.s * 0.84 : 0.30)), p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.scale.setScalar(baseSc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      if (isArcade || !grassPart) {
        col.setHex((isArcade ? arcadeCols : meadowCols)[i % (isArcade ? 4 : meadowCols.length)]);
        inst.setColorAt(i, col);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.receiveShadow = true;
    inst.userData.ownedGeo = !grassPart;
    inst.userData.ownedMat = ownedTuftMat;
    root.add(inst);
  }

  // B) Decorative Flowers / Candy Sprinkles / Glowing Pebbles (1 InstancedMesh!)
  const blossomGeo = new THREE.DodecahedronGeometry(0.30, 0);
  const blossomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: isArcade ? 0.2 : 0.02,
    emissive: (isNight || isArcade) ? 0x3a2a10 : 0x000000,
    emissiveIntensity: (isNight || isArcade) ? 0.55 : 0
  });
  const blossomColors =
    stageId === 'maze'    ? [0xff5c8a, 0xffe066, 0xfff8ef, 0x52e0c4, 0xff94b4] :
    stageId === 'hill'    ? [0xff6b8b, 0xffc83b, 0x26b8d8, 0x45d69c] :
    stageId === 'pinball' ? [0xff4b8b, 0x5cf2ff, 0xffe44d, 0xb56bff] :
    stageId === 'ring'    ? [0xff9d3b, 0xffe577, 0xff5a6e, 0x62f2ff] :
    stageId === 'canal'   ? [0xfff6dd, 0x5cd4c4, 0xffb67a, 0xffe896] :
                            [0xff6993, 0xffcb42, 0x4dd6be, 0xfff5dc];
  const flowerPts = [];
  const flowerBudget = isMaze ? 320 : 200;
  for (let i = 0; i < flowerBudget; i++) {
    const x = (rand() * 2 - 1) * (arenaHalf - 4);
    const z = (rand() * 2 - 1) * (arenaHalf - 4);
    if (Math.hypot(x, z) < 9.5) continue;
    if (!isCanalDry(x, z, 1.5)) continue;
    if (nearBumper(x, z) || onBlockedZone(x, z)) continue;
    const y = getSurfaceHeight(x, z);
    flowerPts.push({ x, y, z, s: 0.52 + rand() * 0.65, ry: rand() * 6.28 });
  }
  if (flowerPts.length > 0) {
    const fInst = new THREE.InstancedMesh(blossomGeo, blossomMat, flowerPts.length);
    for (let i = 0; i < flowerPts.length; i++) {
      const p = flowerPts[i];
      dummy.position.set(p.x, p.y + 0.14 * p.s, p.z);
      dummy.rotation.set(rand() * 0.4, p.ry, rand() * 0.4);
      dummy.scale.set(p.s, p.s * 0.65, p.s);
      dummy.updateMatrix();
      fInst.setMatrixAt(i, dummy.matrix);
      col.setHex(blossomColors[i % blossomColors.length]);
      fInst.setColorAt(i, col);
    }
    fInst.instanceMatrix.needsUpdate = true;
    fInst.instanceColor.needsUpdate = true;
    fInst.userData.ownedGeo = true;
    fInst.userData.ownedMat = true;
    root.add(fInst);
  }

  // C) Corner Flags on Elevated Terraces / Landmarks (using Kenney CC0 flag.glb! 1 InstancedMesh)
  const flagPart = modelPartsCache.get('flag');
  const flagSpots = [];
  if (isMaze) {
    // Royal heraldic banners planted atop permanent marble wall bastions & open inner courtyard corners!
    for (const sgnX of [-1, 1]) {
      for (const sgnZ of [-1, 1]) {
        flagSpots.push(
          { x: sgnX * (arenaHalf - 2.0), y: 7.2, z: sgnZ * (arenaHalf - 2.0) },
          { x: sgnX * 60, y: 7.2, z: sgnZ * 24 },
          { x: sgnX * 20, y: 0, z: sgnZ * 20 }
        );
      }
    }
  } else if (stagePlatforms.length > 0) {
    for (let i = 0; i < stagePlatforms.length; i++) {
      const p = stagePlatforms[i];
      flagSpots.push(
        { x: p.minX + 1.4, y: p.h, z: p.minZ + 1.4 },
        { x: p.maxX - 1.4, y: p.h, z: p.minZ + 1.4 },
        { x: p.minX + 1.4, y: p.h, z: p.maxZ - 1.4 },
        { x: p.maxX - 1.4, y: p.h, z: p.maxZ - 1.4 }
      );
    }
  } else {
    // Festive flags framing the expanded arena corners & boulevards
    const r = arenaHalf - 8;
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      const fx = Math.cos(ang) * r, fz = Math.sin(ang) * r;
      if (isCanalDry(fx, fz, 2.0)) flagSpots.push({ x: fx, y: 0, z: fz });
    }
  }
  if (flagSpots.length > 0) {
    const fGeo = flagPart ? flagPart.geometry : new THREE.ConeGeometry(0.45, 2.4, 4);
    const fMat = flagPart ? flagPart.material : new THREE.MeshStandardMaterial({ color: 0xff5a7e, roughness: 0.4 });
    const flagInst = new THREE.InstancedMesh(fGeo, fMat, flagSpots.length);
    const flagScale = flagPart ? flagPart.normScale * 3.1 : 1.0;
    for (let i = 0; i < flagSpots.length; i++) {
      const sp = flagSpots[i];
      dummy.position.set(sp.x, sp.y + (flagPart ? flagPart.offsetY * 3.1 : 1.2), sp.z);
      dummy.rotation.set(0, (i * 1.1) % 6.28, 0);
      dummy.scale.setScalar(flagScale);
      dummy.updateMatrix();
      flagInst.setMatrixAt(i, dummy.matrix);
    }
    flagInst.instanceMatrix.needsUpdate = true;
    flagInst.castShadow = true;
    flagInst.userData.ownedGeo = !flagPart;
    flagInst.userData.ownedMat = !flagPart;
    root.add(flagInst);
  }

  // D) Drifting Stylized Sky Clouds / Night Lantern Orbs high in the sky (Kenney CC0 cloud.glb! 1 InstancedMesh)
  const cloudPart = modelPartsCache.get('cloud');
  const cloudGeo = cloudPart ? cloudPart.geometry : new THREE.DodecahedronGeometry(1.4, 1);
  const cloudMat = isNight
    ? new THREE.MeshBasicMaterial({ color: 0xffc66e, transparent: true, opacity: 0.72 })
    : (cloudPart
      ? cloudPart.material
      : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
  const cloudCount = 16;
  const cloudData = [];
  const cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
  for (let i = 0; i < cloudCount; i++) {
    const ang = (i / cloudCount) * Math.PI * 2 + rand() * 0.3;
    const rad = arenaHalf * (0.72 + rand() * 0.52);
    const cy = (isNight ? 18 : 26) + rand() * 14;
    const sc = isNight ? (0.8 + rand() * 0.6) : (cloudPart ? cloudPart.normScale * (5.5 + rand() * 4.5) : 3.2 + rand() * 2.5);
    cloudData.push({ ang, rad, y: cy, sc, speed: (0.015 + rand() * 0.015) * (i % 2 ? 1 : -1), phase: rand() * 6.28 });
    dummy.position.set(Math.cos(ang) * rad, cy, Math.sin(ang) * rad);
    dummy.rotation.set(0, ang, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    cloudInst.setMatrixAt(i, dummy.matrix);
  }
  cloudInst.instanceMatrix.needsUpdate = true;
  cloudInst.userData.ownedGeo = !cloudPart;
  cloudInst.userData.ownedMat = !cloudPart || isNight;
  root.add(cloudInst);
  animated.push({ mesh: cloudInst, data: cloudData });

  return {
    group: root,
    update(dt, time) {
      for (let a = 0; a < animated.length; a++) {
        const { mesh, data } = animated[a];
        for (let i = 0; i < data.length; i++) {
          const d = data[i];
          d.ang += d.speed * dt;
          dummy.position.set(Math.cos(d.ang) * d.rad, d.y + Math.sin(time * 0.7 + d.phase) * 0.7, Math.sin(d.ang) * d.rad);
          dummy.rotation.set(0, -d.ang, 0);
          dummy.scale.setScalar(d.sc);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      root.traverse((n) => {
        if (n.userData?.ownedGeo && n.geometry) n.geometry.dispose();
        if (n.userData?.ownedMat && n.material) n.material.dispose();
      });
      root.clear();
    }
  };
}

// =========================================================================
// 9. CLIMAX HAZARD VISUALS: RISING SODA-FIZZ TIDE (4面) & UPDRAFT VORTICES (5面)
// =========================================================================
export function createRisingTide(arenaHalf) {
  const geo = new THREE.PlaneGeometry(arenaHalf * 2.1, arenaHalf * 2.1, 24, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0x28e5d8) },
      uColorB: { value: new THREE.Color(0xff7ba8) }
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 0.22 + uTime * 3.1) * 0.16 + cos(p.z * 0.25 - uTime * 2.6) * 0.16;
        p.y += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA, uColorB;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float fizz = smoothstep(0.14, 0.28, vWave);
        float rings = sin((vUv.x * 42.0 + vUv.y * 42.0) + uTime * 4.0) * 0.5 + 0.5;
        vec3 col = mix(uColorA, uColorB, rings * 0.28);
        col = mix(col, vec3(1.0, 0.99, 0.95), fizz * 0.65);
        gl_FragColor = vec4(col, 0.56 + fizz * 0.22);
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.position.y = -0.8;
  return {
    mesh,
    level: -0.8,
    active: false,
    reset() {
      this.active = false;
      this.level = -0.8;
      mesh.visible = false;
      mesh.position.y = -0.8;
    },
    activate() {
      this.active = true;
      mesh.visible = true;
    },
    update(dt, time) {
      if (!this.active) return;
      mat.uniforms.uTime.value = time;
      this.level = Math.min(1.25, this.level + dt * 0.42);
      mesh.position.y = this.level;
    }
  };
}

export function createUpdraftVortices(spots) {
  const group = new THREE.Group();
  const cols = [];
  const cylGeo = new THREE.CylinderGeometry(3.2, 2.2, 9.5, 16, 1, true);
  const ringGeo = new THREE.TorusGeometry(2.6, 0.14, 8, 24);
  ringGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    const cylMat = new THREE.MeshBasicMaterial({
      color: 0x5cf2ff,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const cyl = new THREE.Mesh(cylGeo, cylMat);
    cyl.position.y = 4.75;
    g.add(cyl);

    const rings = [];
    for (let r = 0; r < 3; r++) {
      const rm = new THREE.MeshBasicMaterial({ color: r === 1 ? 0xffe45c : 0xaef9ff, transparent: true, opacity: 0.72, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, rm);
      ring.position.y = r * 3.0;
      g.add(ring);
      rings.push(ring);
    }
    group.add(g);
    cols.push({ x: s.x, z: s.z, r: 3.8, group: g, rings, phase: i * 1.4 });
  }
  group.visible = false;

  return {
    group,
    columns: cols,
    active: false,
    activate() {
      this.active = true;
      group.visible = true;
    },
    update(dt) {
      if (!this.active) return;
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i];
        c.phase += dt * 4.5;
        for (let r = 0; r < c.rings.length; r++) {
          const t = ((c.phase + r * 2.1) % 6.3) / 6.3;
          c.rings[r].position.y = t * 8.8;
          c.rings[r].scale.setScalar(0.75 + t * 0.55);
          c.rings[r].material.opacity = (1 - t) * 0.85;
        }
      }
    },
    dispose() {
      cylGeo.dispose();
      ringGeo.dispose();
      group.traverse((n) => { if (n.isMesh && n.material) n.material.dispose(); });
      group.clear();
    }
  };
}

// =========================================================================
// 10. 3D WIND SPEED STREAKS (Downhill Bowling & Burst Dash feedback!)
// =========================================================================
export function createSpeedStreaks(scene) {
  const count = 16;
  const geo = new THREE.BoxGeometry(0.12, 0.08, 1.85);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, depthWrite: false });
  const group = new THREE.Group();
  const pool = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    group.add(m);
    pool.push({ mesh: m, life: 0, maxLife: 0.22, vx: 0, vz: 0 });
  }
  scene.add(group);
  let cursor = 0;
  let emitAcc = 0;

  return {
    reset() {
      for (let i = 0; i < count; i++) { pool[i].life = 0; pool[i].mesh.visible = false; }
    },
    emit(x, y, z, dirX, dirZ, radius, dt) {
      emitAcc += dt;
      if (emitAcc < 0.025) return;
      emitAcc = 0;
      const s = pool[cursor++ % count];
      const perpX = -dirZ, perpZ = dirX;
      const side = (Math.random() - 0.5) * radius * 2.1;
      const fwd = radius * (0.2 + Math.random() * 0.65);
      s.life = 0.001;
      s.maxLife = 0.18 + Math.random() * 0.12;
      s.vx = -dirX * 14;
      s.vz = -dirZ * 14;
      s.mesh.position.set(x + dirX * fwd + perpX * side, y + 0.35 + Math.random() * radius * 0.75, z + dirZ * fwd + perpZ * side);
      s.mesh.rotation.y = Math.atan2(dirX, dirZ);
      s.mesh.scale.set(1, 1, 0.8 + radius * 0.25);
      s.mesh.visible = true;
    },
    update(dt) {
      for (let i = 0; i < count; i++) {
        const s = pool[i];
        if (s.life <= 0) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.life = 0;
          s.mesh.visible = false;
          continue;
        }
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.z += s.vz * dt;
        const t = 1 - s.life / s.maxLife;
        s.mesh.scale.x = t;
        s.mesh.scale.y = t;
      }
    }
  };
}

// =========================================================================
// 11. WONDER MAZE MATERIALS & ROSE-MIRROR WARP PORTAL VISUALS
// =========================================================================
let mazeMatBank = null;
export function getMazeWallMaterials() {
  if (mazeMatBank) return mazeMatBank;
  mazeMatBank = {
    marble: createTerrainAutoMaterial({
      topColor: 0xfff8eb,
      topAccent: 0xf2dfba,
      sideColor: 0xfaf5eb,
      sideStripe: 0xded2bc,
      heightFogColor: 0xfff0df,
      heightFogTop: 2.0,
      roughness: 0.46,
      metalness: 0.04
    }),
    hedge: createTerrainAutoMaterial({
      topColor: 0x54c975,
      topAccent: 0x3eb362,
      sideColor: 0x2e9750,
      sideStripe: 0x1f763d,
      heightFogColor: 0xe4f5e2,
      heightFogTop: 1.2,
      roughness: 0.80,
      metalness: 0.01
    }),
    gate40: createTerrainAutoMaterial({
      topColor: 0xfde29e,
      topAccent: 0xe6b554,
      sideColor: 0xd9cbf2,
      sideStripe: 0x9c82ce,
      heightFogColor: 0xffe8d8,
      heightFogTop: 1.8,
      roughness: 0.42,
      metalness: 0.12
    }),
    gate15: createTerrainAutoMaterial({
      topColor: 0xffea8a,
      topAccent: 0xffbf38,
      sideColor: 0xffe7cf,
      sideStripe: 0xe5a250,
      heightFogColor: 0xffe8c2,
      heightFogTop: 2.2,
      roughness: 0.34,
      metalness: 0.18
    }),
    goldTrim: new THREE.MeshMatcapMaterial({ color: 0xffd559, matcap: getMatcapTexture('gold') }),
    roseTrim: new THREE.MeshStandardMaterial({ color: 0xff5a87, roughness: 0.36, metalness: 0.04 }),
    emeraldCap: new THREE.MeshStandardMaterial({ color: 0x35c98a, roughness: 0.34, metalness: 0.08 }),
    marblePlinth: new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.62, metalness: 0.04 })
  };
  return mazeMatBank;
}

export function createWarpPortalMesh(colorHex = 0x33e0cc) {
  const g = new THREE.Group();
  const goldMat = getMazeWallMaterials().goldTrim;

  // Ornate octagonal marble plinth + glowing ground ring
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.85, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.42 })
  );
  plinth.position.y = 0.16;
  plinth.receiveShadow = true;
  plinth.userData.ownedGeo = true;
  plinth.userData.ownedMat = true;
  g.add(plinth);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.35, 3.35, 28),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.36;
  floorRing.userData.ownedGeo = true;
  floorRing.userData.ownedMat = true;
  g.add(floorRing);

  // Swirling mirror vortex pad on floor
  const swirlDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })
  );
  swirlDisc.rotation.x = -Math.PI / 2;
  swirlDisc.position.y = 0.38;
  swirlDisc.userData.ownedGeo = true;
  swirlDisc.userData.ownedMat = true;
  g.add(swirlDisc);

  // Golden mirror archway framing the portal
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.24, 10, 28, Math.PI), goldMat);
  arch.position.y = 0.35;
  arch.castShadow = true;
  arch.userData.ownedGeo = true;
  g.add(arch);

  // Floating spinning crystal gem at apex
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.62, 0),
    new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.2 })
  );
  gem.position.y = 3.95;
  gem.userData.ownedGeo = true;
  gem.userData.ownedMat = true;
  g.add(gem);

  g.userData.floorRing = floorRing;
  g.userData.swirlDisc = swirlDisc;
  g.userData.gem = gem;
  return g;
}

import * as THREE from 'three';

export type CharacterPose = 'wave' | 'stand' | 'dua' | 'sit' | 'teach' | 'read';

export type CharacterExpression =
  | 'happy'
  | 'thinking'
  | 'surprised'
  | 'excited'
  | 'speaking'
  | 'calm'
  | 'dua'
  | 'listening';

export const CHARACTER_PALETTE = {
  skin: '#f8be90',
  skinShadow: '#e79e70',
  cheek: '#f28b7d',
  robe: '#f3f2f6',
  robeInner: '#e6e4ec',
  cap: '#f1eff5',
  sandal: '#5a3822',
  sandalSole: '#362013',
  eyeIris: '#5a2c12',
  eyePupil: '#180b05',
  browHair: '#241814',
  bookGreen: '#1e5631',
  bookGold: '#d4a64a',
} as const;

export interface DuaBoyRig {
  group: THREE.Group;
  setPose: (pose: CharacterPose, instant?: boolean) => void;
  setExpression: (expression: CharacterExpression) => void;
  setIdleEnabled: (enabled: boolean) => void;
  getPose: () => CharacterPose;
  getExpression: () => CharacterExpression;
  update: (dt: number) => void;
  dispose: () => void;
}

// ---------- Procedural Canvas Textures ----------

function createKufiTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  // Base off-white cotton
  cctx.fillStyle = '#f2f0f5';
  cctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, w, h);

  // Subtle knit grid
  for (let y = 0; y < h; y += 5) {
    for (let x = 0; x < w; x += 5) {
      const off = (y / 5) % 2 === 0 ? 0 : 2.5;
      cctx.fillStyle = 'rgba(175, 168, 185, 0.25)';
      cctx.fillRect(x + off, y, 2, 2);
      bctx.fillStyle = 'rgba(215, 215, 215, 0.45)';
      bctx.fillRect(x + off, y, 2.5, 2);
    }
  }

  const drawStitch = (fn: (ctx: CanvasRenderingContext2D) => void, lw: number) => {
    // Shadow recessed edge
    cctx.save();
    cctx.strokeStyle = '#cbc5d4';
    cctx.lineWidth = lw + 1.5;
    cctx.lineCap = 'round';
    cctx.lineJoin = 'round';
    fn(cctx);
    cctx.restore();

    // Raised bright thread
    cctx.save();
    cctx.strokeStyle = '#fbfafd';
    cctx.lineWidth = lw * 0.72;
    cctx.lineCap = 'round';
    cctx.lineJoin = 'round';
    fn(cctx);
    cctx.restore();

    // Bump height
    bctx.save();
    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = lw + 1;
    bctx.lineCap = 'round';
    bctx.lineJoin = 'round';
    fn(bctx);
    bctx.restore();
  };

  // Crown lattice embroidery (upper section in UV)
  const cols = 18;
  const rows = 5;
  const cellW = w / cols;
  const crownH = h * 0.58;
  const cellH = crownH / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * cellW;
      const cy = (r + 0.5) * cellH;
      const rx = cellW * 0.42;
      const ry = cellH * 0.42;

      drawStitch((ctx) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - ry);
        ctx.lineTo(cx + rx, cy);
        ctx.lineTo(cx, cy + ry);
        ctx.lineTo(cx - rx, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.stroke();
      }, 3.2);
    }
  }

  // Rim decorative scroll band (lower section in UV)
  const bandTop = h * 0.62;
  const bandMid = h * 0.78;
  const bandBot = h * 0.93;

  drawStitch((ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, bandTop);
    ctx.lineTo(w, bandTop);
    ctx.moveTo(0, bandTop + 14);
    ctx.lineTo(w, bandTop + 14);
    ctx.moveTo(0, bandBot);
    ctx.lineTo(w, bandBot);
    ctx.stroke();
  }, 4.5);

  const motifs = 22;
  const mw = w / motifs;
  for (let i = 0; i < motifs; i++) {
    const mx = (i + 0.5) * mw;
    drawStitch((ctx) => {
      ctx.beginPath();
      ctx.arc(mx, bandMid, mw * 0.3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(mx - mw * 0.48, bandMid);
      ctx.quadraticCurveTo(mx, bandTop + 22, mx + mw * 0.48, bandMid);
      ctx.quadraticCurveTo(mx, bandBot - 12, mx - mw * 0.48, bandMid);
      ctx.stroke();
    }, 3.6);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

function createHeadSkinTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Smooth uniform warm peach skin (no dark bottom stripe!)
  ctx.fillStyle = '#f8c195';
  ctx.fillRect(0, 0, w, h);

  // Very subtle forehead-to-chin warmth
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255, 224, 198, 0.25)');
  vGrad.addColorStop(0.5, 'rgba(248, 193, 149, 0)');
  vGrad.addColorStop(1, 'rgba(226, 152, 108, 0.22)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft blended rosy cheeks baked directly onto the face UV!
  // Head mesh is rotated -PI/2 around Y so u = 0.5 is dead-center front (+Z).
  const drawBlush = (u: number, v: number, rx: number, ry: number) => {
    const cx = u * w;
    const cy = v * h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(240, 130, 118, 0.42)');
    g.addColorStop(0.55, 'rgba(240, 138, 122, 0.18)');
    g.addColorStop(1, 'rgba(240, 138, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawBlush(0.415, 0.585, 62, 42);
  drawBlush(0.585, 0.585, 62, 42);
  // Subtle warm nose tip blush
  drawBlush(0.5, 0.545, 24, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEyeTexture(): THREE.CanvasTexture {
  // 2:1 equirectangular canvas so circles on SphereGeometry stay perfectly round!
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Clean bright warm white sclera
  ctx.fillStyle = '#fcfbf9';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const irisR = h * 0.3;

  // Soft outer shadow on sclera top (from upper eyelid)
  const lidShadow = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  lidShadow.addColorStop(0, 'rgba(60, 40, 35, 0.2)');
  lidShadow.addColorStop(1, 'rgba(60, 40, 35, 0)');
  ctx.fillStyle = lidShadow;
  ctx.fillRect(0, 0, w, h * 0.42);

  // Deep limbal ring + chestnut brown iris
  const irisGrad = ctx.createRadialGradient(cx, cy, irisR * 0.42, cx, cy, irisR);
  irisGrad.addColorStop(0, '#4a210c');
  irisGrad.addColorStop(0.68, '#6e3616');
  irisGrad.addColorStop(0.88, '#3a1a09');
  irisGrad.addColorStop(1, '#1e0d05');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  // Warm golden-amber crescent glow at lower iris
  const glow = ctx.createRadialGradient(cx, cy + irisR * 0.36, 4, cx, cy + irisR * 0.28, irisR * 0.72);
  glow.addColorStop(0, 'rgba(205, 126, 56, 0.82)');
  glow.addColorStop(0.65, 'rgba(135, 70, 26, 0.28)');
  glow.addColorStop(1, 'rgba(70, 30, 12, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Crisp black pupil
  const pupilR = irisR * 0.52;
  ctx.fillStyle = '#120804';
  ctx.beginPath();
  ctx.arc(cx, cy, pupilR, 0, Math.PI * 2);
  ctx.fill();

  // Big glossy primary specular catchlight (upper-left)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx - irisR * 0.34, cy - irisR * 0.32, irisR * 0.23, irisR * 0.19, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Secondary sparkle catchlight (lower-right)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(cx + irisR * 0.32, cy + irisR * 0.32, irisR * 0.095, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type MouthKind = 'happyOpen' | 'smileClosed' | 'calm' | 'surprised' | 'speaking' | 'thinking';

function createMouthTexture(kind: MouthKind): THREE.CanvasTexture {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;

  if (kind === 'happyOpen') {
    // D-shaped cute smiling open mouth (clean, zero clipping!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 22);
    ctx.quadraticCurveTo(cx, cy - 8, cx + 72, cy - 22);
    ctx.quadraticCurveTo(cx + 66, cy + 54, cx, cy + 56);
    ctx.quadraticCurveTo(cx - 66, cy + 54, cx - 72, cy - 22);
    ctx.closePath();
    ctx.fillStyle = '#3a1315';
    ctx.fill();
    ctx.clip();

    // Smooth upper white teeth curve
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 66, cy - 26);
    ctx.quadraticCurveTo(cx, cy - 10, cx + 66, cy - 26);
    ctx.lineTo(cx + 58, cy + 4);
    ctx.quadraticCurveTo(cx, cy + 12, cx - 58, cy + 4);
    ctx.closePath();
    ctx.fill();

    // Cute soft pink tongue at bottom
    ctx.fillStyle = '#eb757e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 46, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft lip outline
    ctx.strokeStyle = '#5c2a24';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 74, cy - 22);
    ctx.quadraticCurveTo(cx, cy - 8, cx + 74, cy - 22);
    ctx.stroke();
  } else if (kind === 'smileClosed') {
    ctx.strokeStyle = '#4e241d';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 58, cy - 4);
    ctx.quadraticCurveTo(cx, cy + 32, cx + 58, cy - 4);
    ctx.stroke();
  } else if (kind === 'calm') {
    ctx.strokeStyle = '#5a2e25';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy);
    ctx.quadraticCurveTo(cx, cy + 20, cx + 42, cy);
    ctx.stroke();
  } else if (kind === 'surprised') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 30, 38, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3a1315';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#eb757e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#5c2a24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 30, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'speaking') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 46, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#3a1315';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 42, cy - 26, 84, 18);

    ctx.fillStyle = '#eb757e';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 28, 32, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#5c2a24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 46, 30, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'thinking') {
    ctx.strokeStyle = '#5a2e25';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 8);
    ctx.quadraticCurveTo(cx + 8, cy - 4, cx + 32, cy + 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBookPageTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fcf6e8';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.strokeStyle = '#2d6a4f';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.strokeStyle = '#3a2e25';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let y = 52; y < h - 44; y += 22) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.bezierCurveTo(90, y - 5, 160, y + 5, w - 42, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- Sculpted Geometries (ALL outward-facing normals!) ----------

/** Sculpted cute Pixar toddler head: balanced round-oval with soft cheeks & subtle chin */
function createChibiHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.43, 56, 44);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.43;
    const ny = v.y / 0.43;
    const nz = v.z / 0.43;

    // Gentle cheek fullness (much subtler than before so head stays cute & round!)
    const cheekBand = Math.exp(-Math.pow((ny + 0.18) / 0.38, 2));
    v.x *= 1.0 + 0.045 * cheekBand;

    // Soft forward cheek puff
    if (nz > 0) {
      const puff = Math.exp(-Math.pow((Math.abs(nx) - 0.46) / 0.34, 2)) * cheekBand;
      v.z += 0.014 * puff * nz;
    }

    // Soft tapering chin
    if (ny < -0.5) {
      const chinT = (Math.abs(ny) - 0.5) / 0.5;
      v.x *= 1.0 - 0.07 * chinT;
    }

    // Slight vertical height so head is cute oval, not squashed
    v.y *= 1.03;

    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted snug Kufi cap (LatheGeometry ordered BOTTOM -> TOP for outward normals) */
function createKufiCapGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.415, -0.01),
    new THREE.Vector2(0.448, 0.0),
    new THREE.Vector2(0.462, 0.045),
    new THREE.Vector2(0.462, 0.13),
    new THREE.Vector2(0.446, 0.22),
    new THREE.Vector2(0.402, 0.31),
    new THREE.Vector2(0.322, 0.385),
    new THREE.Vector2(0.205, 0.432),
    new THREE.Vector2(0.085, 0.452),
    new THREE.Vector2(0.0, 0.458),
  ];

  const geo = new THREE.LatheGeometry(pts, 64);
  geo.scale(1.01, 1.0, 1.02);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Standing ankle-length white thobe.
 * CRITICAL: Points ordered BOTTOM -> TOP so LatheGeometry normals face OUTWARD!
 * Bottom hem at y = 0.0 (placed at y = 0.14 world -> covers legs right down to ankles).
 */
function createStandingThobeGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.02, 0.02), // closed underside center (prevents hollow look)
    new THREE.Vector2(0.31, 0.01), // underside edge
    new THREE.Vector2(0.335, 0.02), // ankle hem outer
    new THREE.Vector2(0.315, 0.22), // lower shin
    new THREE.Vector2(0.285, 0.45), // hip/waist
    new THREE.Vector2(0.26, 0.68), // chest
    new THREE.Vector2(0.245, 0.84), // shoulder round
    new THREE.Vector2(0.195, 0.92), // upper shoulder slope
    new THREE.Vector2(0.115, 0.95), // neck base
  ];

  const geo = new THREE.LatheGeometry(pts, 56);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Gentle front-to-back oval torso cross-section
    z *= 0.86;

    // Soft vertical drape pleats near the bottom hem
    if (y > 0.015 && y < 0.65) {
      const hemW = THREE.MathUtils.clamp((0.65 - y) / 0.62, 0, 1);
      const ang = Math.atan2(z, x);
      const pleat = Math.sin(ang * 8) * 0.012 * hemW * hemW;
      const r = Math.hypot(x, z);
      if (r > 0.05) {
        x += (x / r) * pleat;
        z += (z / r) * pleat;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Seated thobe torso (BOTTOM -> TOP for outward normals) */
function createSeatedThobeGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.02, 0.34),
    new THREE.Vector2(0.34, 0.35),
    new THREE.Vector2(0.355, 0.42),
    new THREE.Vector2(0.285, 0.62),
    new THREE.Vector2(0.255, 0.82),
    new THREE.Vector2(0.195, 0.92),
    new THREE.Vector2(0.115, 0.95),
  ];
  const geo = new THREE.LatheGeometry(pts, 48);
  geo.scale(1.0, 1.0, 0.92);
  geo.computeVertexNormals();
  return geo;
}

/** Cute 5-fingered cartoon hand */
function createCartoonHand(
  side: 1 | -1,
  skinMat: THREE.Material
): {
  group: THREE.Group;
  fingers: THREE.Group[];
  thumb: THREE.Group;
} {
  const group = new THREE.Group();

  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.064, 20, 16), skinMat);
  palm.scale.set(0.95, 1.05, 0.58);
  palm.position.set(0, -0.044, 0);
  palm.castShadow = true;
  group.add(palm);

  const fingers: THREE.Group[] = [];
  const specs = [
    { x: -0.04, len: 0.06, r: 0.0155, spread: -0.14 },
    { x: -0.013, len: 0.068, r: 0.016, spread: -0.04 },
    { x: 0.014, len: 0.062, r: 0.0155, spread: 0.05 },
    { x: 0.039, len: 0.05, r: 0.014, spread: 0.14 },
  ];

  specs.forEach((s) => {
    const fPivot = new THREE.Group();
    fPivot.position.set(s.x * side, -0.088, 0.004);
    fPivot.rotation.z = s.spread * side;
    const fMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(s.r, s.len * 0.52, 8, 12),
      skinMat
    );
    fMesh.position.set(0, -s.len * 0.44, 0);
    fMesh.castShadow = true;
    fPivot.add(fMesh);
    group.add(fPivot);
    fingers.push(fPivot);
  });

  const thumb = new THREE.Group();
  thumb.position.set(-0.054 * side, -0.042, 0.012);
  thumb.rotation.z = -0.68 * side;
  const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.04, 8, 12), skinMat);
  thumbMesh.position.set(0, -0.028, 0);
  thumbMesh.castShadow = true;
  thumb.add(thumbMesh);
  group.add(thumb);

  return { group, fingers, thumb };
}

/** Cute foot with brown leather sandal */
function createFootWithSandal(
  side: 1 | -1,
  skinMat: THREE.Material,
  sandalMat: THREE.Material,
  soleMat: THREE.Material
): THREE.Group {
  const footGroup = new THREE.Group();

  const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.12, 10, 18), soleMat);
  sole.rotation.x = Math.PI / 2;
  sole.scale.set(1.0, 1.0, 0.34);
  sole.position.set(0, 0.026, 0.045);
  sole.castShadow = true;
  sole.receiveShadow = true;
  footGroup.add(sole);

  const footbed = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.11, 8, 16), sandalMat);
  footbed.rotation.x = Math.PI / 2;
  footbed.scale.set(1.0, 1.0, 0.22);
  footbed.position.set(0, 0.046, 0.045);
  footGroup.add(footbed);

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.074, 20, 16), skinMat);
  foot.scale.set(0.92, 0.64, 1.35);
  foot.position.set(0, 0.084, 0.055);
  foot.castShadow = true;
  footGroup.add(foot);

  for (let i = 0; i < 4; i++) {
    const t = i / 3 - 0.5;
    const toeR = i === 0 ? 0.021 : 0.016 - i * 0.001;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(toeR, 12, 10), skinMat);
    toe.position.set((t * 0.09 - 0.006) * side, 0.068, 0.148 - Math.abs(t) * 0.018);
    footGroup.add(toe);
  }

  const frontStrap = new THREE.Mesh(
    new THREE.TorusGeometry(0.074, 0.014, 10, 20, Math.PI),
    sandalMat
  );
  frontStrap.position.set(0, 0.052, 0.088);
  frontStrap.castShadow = true;
  footGroup.add(frontStrap);

  const midStrap = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.014, 10, 20, Math.PI),
    sandalMat
  );
  midStrap.position.set(0, 0.064, 0.032);
  midStrap.rotation.x = -0.18;
  midStrap.castShadow = true;
  footGroup.add(midStrap);

  return footGroup;
}

/** Open green & gold Quran / Dua book prop */
function createOpenBookProp(pageTex: THREE.CanvasTexture): THREE.Group {
  const book = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({
    color: CHARACTER_PALETTE.bookGreen,
    roughness: 0.48,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: CHARACTER_PALETTE.bookGold,
    roughness: 0.32,
    metalness: 0.55,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    roughness: 0.85,
  });

  const makeHalf = (dir: 1 | -1) => {
    const half = new THREE.Group();
    half.rotation.y = -dir * 0.42;
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.016), coverMat);
    cover.position.set(dir * 0.125, 0, -0.008);
    cover.castShadow = true;
    const gold = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.004), goldMat);
    gold.position.set(dir * 0.125, 0, -0.017);
    const page = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.275, 0.014), pageMat);
    page.position.set(dir * 0.118, 0, 0.008);
    half.add(cover, gold, page);
    return half;
  };

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 12), coverMat);
  spine.position.set(0, 0, -0.014);
  book.add(spine, makeHalf(-1), makeHalf(1));
  return book;
}

// ---------- Pose & Expression Presets ----------

interface PoseTargets {
  bodyY: number;
  torsoRotX: number;
  torsoRotY: number;
  headRotX: number;
  headRotY: number;
  headRotZ: number;
  armL: [number, number, number];
  forearmL: [number, number, number];
  handL: [number, number, number];
  armR: [number, number, number];
  forearmR: [number, number, number];
  handR: [number, number, number];
  fingerCurlL: number;
  fingerCurlR: number;
  pointIndexL?: boolean;
  isSeated: boolean;
  showBook: boolean;
}

const POSE_PRESETS: Record<CharacterPose, PoseTargets> = {
  // Friendly hero waving pose matching the left character on the reference sheet
  wave: {
    bodyY: 0,
    torsoRotX: 0,
    torsoRotY: 0.08,
    headRotX: -0.02,
    headRotY: -0.06,
    headRotZ: -0.06,
    // Left arm raised nicely, elbow bent up, palm facing viewer!
    armL: [-0.22, 0.15, 1.38],
    forearmL: [-0.12, 0.1, 1.05],
    handL: [0.05, 0.15, 0.05],
    // Right arm relaxed cleanly by side
    armR: [0.04, 0, -0.14],
    forearmR: [-0.12, 0, 0.06],
    handR: [0, 0, 0],
    fingerCurlL: 0.05,
    fingerCurlR: 0.22,
    isSeated: false,
    showBook: false,
  },
  stand: {
    bodyY: 0,
    torsoRotX: 0,
    torsoRotY: 0,
    headRotX: 0,
    headRotY: 0,
    headRotZ: 0,
    armL: [0.04, 0, 0.14],
    forearmL: [-0.08, 0, -0.04],
    handL: [0, 0, 0],
    armR: [0.04, 0, -0.14],
    forearmR: [-0.08, 0, 0.04],
    handR: [0, 0, 0],
    fingerCurlL: 0.18,
    fingerCurlR: 0.18,
    isSeated: false,
    showBook: false,
  },
  dua: {
    bodyY: 0,
    torsoRotX: 0.04,
    torsoRotY: 0,
    headRotX: 0.12,
    headRotY: 0,
    headRotZ: 0,
    armL: [-0.62, -0.22, 0.24],
    forearmL: [-1.12, -0.32, -0.22],
    handL: [0.45, -0.55, 0.22],
    armR: [-0.62, 0.22, -0.24],
    forearmR: [-1.12, 0.32, 0.22],
    handR: [0.45, 0.55, -0.22],
    fingerCurlL: 0.25,
    fingerCurlR: 0.25,
    isSeated: false,
    showBook: false,
  },
  sit: {
    bodyY: -0.46,
    torsoRotX: 0.04,
    torsoRotY: 0,
    headRotX: 0.02,
    headRotY: 0,
    headRotZ: 0.03,
    armL: [-0.42, -0.14, 0.2],
    forearmL: [-0.72, -0.28, -0.14],
    handL: [0.2, 0, 0],
    armR: [-0.42, 0.14, -0.2],
    forearmR: [-0.72, 0.28, 0.14],
    handR: [0.2, 0, 0],
    fingerCurlL: 0.32,
    fingerCurlR: 0.32,
    isSeated: true,
    showBook: false,
  },
  teach: {
    bodyY: 0,
    torsoRotX: 0,
    torsoRotY: -0.06,
    headRotX: -0.04,
    headRotY: 0.08,
    headRotZ: -0.05,
    armL: [-0.32, 0.1, 1.25],
    forearmL: [-0.22, 0.12, 1.15],
    handL: [0, 0.25, 0],
    armR: [0.04, 0, -0.14],
    forearmR: [-0.14, 0, 0.06],
    handR: [0, 0, 0],
    fingerCurlL: 1.15,
    fingerCurlR: 0.2,
    pointIndexL: true,
    isSeated: false,
    showBook: false,
  },
  read: {
    bodyY: 0,
    torsoRotX: 0.05,
    torsoRotY: 0,
    headRotX: 0.22,
    headRotY: 0,
    headRotZ: 0,
    armL: [-0.58, -0.2, 0.2],
    forearmL: [-1.05, -0.26, -0.14],
    handL: [0.25, -0.35, 0.1],
    armR: [-0.58, 0.2, -0.2],
    forearmR: [-1.05, 0.26, 0.14],
    handR: [0.25, 0.35, -0.1],
    fingerCurlL: 0.5,
    fingerCurlR: 0.5,
    isSeated: false,
    showBook: true,
  },
};

interface ExpressionTargets {
  eyesClosed: boolean;
  happyClosedArc: boolean;
  eyeScaleY: number;
  eyeLookX: number;
  eyeLookY: number;
  browLY: number;
  browRY: number;
  browLRotZ: number;
  browRRotZ: number;
  mouthType: MouthKind;
}

const EXPRESSION_PRESETS: Record<CharacterExpression, ExpressionTargets> = {
  happy: {
    eyesClosed: false,
    happyClosedArc: false,
    eyeScaleY: 1.08,
    eyeLookX: 0,
    eyeLookY: 0,
    browLY: 0.152,
    browRY: 0.152,
    browLRotZ: -0.14,
    browRRotZ: 0.14,
    mouthType: 'happyOpen',
  },
  thinking: {
    eyesClosed: false,
    happyClosedArc: false,
    eyeScaleY: 1.02,
    eyeLookX: -0.14,
    eyeLookY: 0.12,
    browLY: 0.172,
    browRY: 0.138,
    browLRotZ: 0.14,
    browRRotZ: 0.2,
    mouthType: 'thinking',
  },
  surprised: {
    eyesClosed: false,
    happyClosedArc: false,
    eyeScaleY: 1.18,
    eyeLookX: 0,
    eyeLookY: 0.02,
    browLY: 0.188,
    browRY: 0.188,
    browLRotZ: -0.2,
    browRRotZ: 0.2,
    mouthType: 'surprised',
  },
  excited: {
    eyesClosed: true,
    happyClosedArc: true,
    eyeScaleY: 1.08,
    eyeLookX: 0,
    eyeLookY: 0,
    browLY: 0.176,
    browRY: 0.176,
    browLRotZ: -0.18,
    browRRotZ: 0.18,
    mouthType: 'happyOpen',
  },
  speaking: {
    eyesClosed: false,
    happyClosedArc: false,
    eyeScaleY: 1.08,
    eyeLookX: 0,
    eyeLookY: 0,
    browLY: 0.16,
    browRY: 0.16,
    browLRotZ: -0.12,
    browRRotZ: 0.12,
    mouthType: 'speaking',
  },
  calm: {
    eyesClosed: true,
    happyClosedArc: false,
    eyeScaleY: 1.08,
    eyeLookX: 0,
    eyeLookY: 0,
    browLY: 0.144,
    browRY: 0.144,
    browLRotZ: -0.06,
    browRRotZ: 0.06,
    mouthType: 'calm',
  },
  dua: {
    eyesClosed: true,
    happyClosedArc: false,
    eyeScaleY: 1.08,
    eyeLookX: 0,
    eyeLookY: 0,
    browLY: 0.15,
    browRY: 0.15,
    browLRotZ: 0.08,
    browRRotZ: -0.08,
    mouthType: 'calm',
  },
  listening: {
    eyesClosed: false,
    happyClosedArc: false,
    eyeScaleY: 1.1,
    eyeLookX: 0,
    eyeLookY: 0.02,
    browLY: 0.156,
    browRY: 0.156,
    browLRotZ: -0.1,
    browRRotZ: 0.1,
    mouthType: 'smileClosed',
  },
};

// ---------- Main Character Factory ----------

export function createDuaBoyCharacter(): DuaBoyRig {
  const root = new THREE.Group();
  root.name = 'DuaBoyCharacter';

  // Textures
  const kufiTex = createKufiTextures();
  const headSkinTex = createHeadSkinTexture();
  const eyeTex = createEyeTexture();
  const pageTex = createBookPageTexture();

  const mouthTextures: Record<MouthKind, THREE.CanvasTexture> = {
    happyOpen: createMouthTexture('happyOpen'),
    smileClosed: createMouthTexture('smileClosed'),
    calm: createMouthTexture('calm'),
    surprised: createMouthTexture('surprised'),
    speaking: createMouthTexture('speaking'),
    thinking: createMouthTexture('thinking'),
  };

  // Soft Pixar-style PBR Materials
  const headSkinMat = new THREE.MeshPhysicalMaterial({
    map: headSkinTex,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#ffdfc8'),
  });

  const bodySkinMat = new THREE.MeshPhysicalMaterial({
    color: CHARACTER_PALETTE.skin,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.3,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#ffdfc8'),
  });

  const robeMat = new THREE.MeshPhysicalMaterial({
    color: CHARACTER_PALETTE.robe,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color('#ffffff'),
  });

  const trouserMat = new THREE.MeshStandardMaterial({
    color: '#ebe9f0',
    roughness: 0.84,
  });

  const capMat = new THREE.MeshStandardMaterial({
    map: kufiTex.map,
    bumpMap: kufiTex.bumpMap,
    bumpScale: 0.028,
    roughness: 0.86,
    metalness: 0.0,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: CHARACTER_PALETTE.browHair,
    roughness: 0.68,
    metalness: 0.02,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    map: eyeTex,
    roughness: 0.05,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const mouthMat = new THREE.MeshBasicMaterial({
    map: mouthTextures.happyOpen,
    transparent: true,
    depthWrite: false,
  });

  const sandalMat = new THREE.MeshStandardMaterial({
    color: CHARACTER_PALETTE.sandal,
    roughness: 0.58,
    metalness: 0.04,
  });

  const soleMat = new THREE.MeshStandardMaterial({
    color: CHARACTER_PALETTE.sandalSole,
    roughness: 0.85,
  });

  const buttonMat = new THREE.MeshStandardMaterial({
    color: '#e2dfea',
    roughness: 0.25,
    metalness: 0.1,
  });

  // ===== HIERARCHICAL RIG =====
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Torso starts at y = 0.14 so standing thobe hem sits cleanly right above ankles!
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  const standingThobe = new THREE.Mesh(createStandingThobeGeometry(), robeMat);
  standingThobe.castShadow = true;
  standingThobe.receiveShadow = true;
  torsoPivot.add(standingThobe);

  const seatedThobe = new THREE.Mesh(createSeatedThobeGeometry(), robeMat);
  seatedThobe.castShadow = true;
  seatedThobe.receiveShadow = true;
  seatedThobe.visible = false;
  torsoPivot.add(seatedThobe);

  // Mandarin collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.122, 0.138, 0.075, 32),
    robeMat
  );
  collar.position.set(0, 0.96, 0);
  collar.castShadow = true;
  torsoPivot.add(collar);

  // Front placket strip (sits cleanly on front chest surface)
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.28, 0.018), robeMat);
  placket.position.set(0, 0.79, 0.215);
  placket.rotation.x = -0.06;
  torsoPivot.add(placket);

  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 10), buttonMat);
    btn.scale.set(1, 1, 0.55);
    btn.position.set(0, 0.88 - i * 0.075, 0.228 - i * 0.004);
    torsoPivot.add(btn);
  }

  // ===== STANDING LEGS & FEET (tucked cleanly inside thobe hem) =====
  const standingLegs = new THREE.Group();
  bodyPivot.add(standingLegs);

  const buildStandingLeg = (side: 1 | -1) => {
    const leg = new THREE.Group();
    leg.position.set(0.112 * side, 0, 0);

    // Subtle trouser cuff inside hem
    const trouser = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.06, 0.14, 20), trouserMat);
    trouser.position.set(0, 0.15, 0);
    trouser.castShadow = true;
    leg.add(trouser);

    // Ankle
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.08, 16), bodySkinMat);
    ankle.position.set(0, 0.095, 0.01);
    leg.add(ankle);

    const foot = createFootWithSandal(side, bodySkinMat, sandalMat, soleMat);
    foot.rotation.y = side * 0.08;
    leg.add(foot);

    return leg;
  };
  standingLegs.add(buildStandingLeg(1), buildStandingLeg(-1));

  // ===== CROSSED LEGS (SEATED POSE) =====
  const seatedLegs = new THREE.Group();
  seatedLegs.visible = false;
  seatedLegs.position.set(0, 0.46, 0);
  bodyPivot.add(seatedLegs);

  const buildCrossedLeg = (side: 1 | -1) => {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 10, 18), robeMat);
    thigh.rotation.z = side * (Math.PI / 2 - 0.12);
    thigh.rotation.y = -side * 0.48;
    thigh.position.set(side * 0.175, 0.095, 0.11);
    thigh.castShadow = true;
    g.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.19, 10, 16), trouserMat);
    shin.rotation.z = -side * (Math.PI / 2 - 0.06);
    shin.rotation.y = side * 0.38;
    shin.position.set(side * 0.105, 0.082, 0.215);
    shin.castShadow = true;
    g.add(shin);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), bodySkinMat);
    foot.scale.set(0.95, 0.65, 1.25);
    foot.position.set(-side * 0.055, 0.062, 0.255);
    foot.castShadow = true;
    g.add(foot);

    return g;
  };
  seatedLegs.add(buildCrossedLeg(1), buildCrossedLeg(-1));

  // ===== ARMS & HANDS (integrated smoothly into shoulders — no floating balls!) =====
  const buildArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    // Tucked snugly into the rounded shoulder of the thobe
    shoulder.position.set(0.205 * side, 0.86, 0);
    torsoPivot.add(shoulder);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 20, 16), robeMat);
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const upperSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.074, 0.068, 0.22, 20),
      robeMat
    );
    upperSleeve.position.set(0, -0.11, 0);
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.215, 0);
    shoulder.add(forearm);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.067, 16, 14), robeMat);
    forearm.add(elbowJoint);

    const lowerSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.067, 0.063, 0.21, 20),
      robeMat
    );
    lowerSleeve.position.set(0, -0.105, 0);
    lowerSleeve.castShadow = true;
    forearm.add(lowerSleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.011, 10, 20), robeMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, -0.21, 0);
    forearm.add(cuff);

    const wrist = new THREE.Group();
    wrist.position.set(0, -0.22, 0);
    forearm.add(wrist);

    const handRig = createCartoonHand(side, bodySkinMat);
    wrist.add(handRig.group);

    return { shoulder, forearm, wrist, handRig };
  };

  const armL = buildArm(1);
  const armR = buildArm(-1);

  const openBook = createOpenBookProp(pageTex);
  openBook.position.set(0, 0.68, 0.42);
  openBook.rotation.x = -0.35;
  openBook.visible = false;
  torsoPivot.add(openBook);

  // ===== NECK & HEAD =====
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.098, 0.11, 20), bodySkinMat);
  neck.position.set(0, 1.01, 0);
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.44, 0.01);
  torsoPivot.add(headPivot);

  // Rotate headMesh -PI/2 around Y so UV u=0.5 (cheeks & face) faces +Z!
  const headMesh = new THREE.Mesh(createChibiHeadGeometry(), headSkinMat);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Integrated soft button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 16), bodySkinMat);
  nose.scale.set(1.08, 0.78, 0.75);
  nose.position.set(0, -0.048, 0.425);
  headPivot.add(nose);

  // Sculpted cute ears
  const buildEar = (side: 1 | -1) => {
    const earGroup = new THREE.Group();
    earGroup.position.set(0.435 * side, -0.04, -0.02);
    earGroup.rotation.y = side * -0.22;

    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), bodySkinMat);
    outer.scale.set(0.54, 1.06, 0.84);
    outer.castShadow = true;
    earGroup.add(outer);

    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 12),
      new THREE.MeshStandardMaterial({ color: CHARACTER_PALETTE.skinShadow, roughness: 0.72 })
    );
    inner.scale.set(0.38, 0.82, 0.62);
    inner.position.set(0.022 * side, -0.004, 0.02);
    earGroup.add(inner);

    return earGroup;
  };
  headPivot.add(buildEar(1), buildEar(-1));

  // ===== HAIR (neatly under kufi cap — framing temples & nape, NEVER on top of cap!) =====
  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.442,
      40,
      32,
      Math.PI * 0.06,
      Math.PI * 0.88,
      Math.PI * 0.24,
      Math.PI * 0.56
    ),
    hairMat
  );
  hairBack.rotation.y = Math.PI;
  hairBack.position.set(0, 0.025, -0.02);
  hairBack.castShadow = true;
  headPivot.add(hairBack);

  // Sideburn / temple hair framing the face below the cap rim
  const buildSideHair = (side: 1 | -1) => {
    const g = new THREE.Group();
    const temple = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.14, 10, 14), hairMat);
    temple.position.set(0.39 * side, 0.075, 0.075);
    temple.rotation.z = side * 0.24;
    temple.rotation.x = 0.14;
    g.add(temple);

    const upperTemple = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), hairMat);
    upperTemple.scale.set(0.85, 1.0, 1.15);
    upperTemple.position.set(0.355 * side, 0.165, 0.125);
    g.add(upperTemple);
    return g;
  };
  headPivot.add(buildSideHair(1), buildSideHair(-1));

  // Embroidered white Kufi cap (sits snugly above forehead & temples)
  const kufiCap = new THREE.Mesh(createKufiCapGeometry(), capMat);
  kufiCap.position.set(0, 0.165, -0.015);
  kufiCap.rotation.x = -0.1;
  kufiCap.castShadow = true;
  kufiCap.receiveShadow = true;
  headPivot.add(kufiCap);

  // ===== EXPRESSIVE LARGE PIXAR EYES =====
  const buildEye = (side: 1 | -1) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0.148 * side, 0.02, 0.358);
    eyeGroup.rotation.y = side * 0.22;

    // Slightly flattened large glossy eyeball recessed smoothly into face
    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.105, 36, 32), eyeMat);
    eyeball.rotation.y = -Math.PI / 2;
    eyeball.scale.set(0.72, 1.08, 1.0); // since rotated -PI/2 Y, local X is world Z (depth)!
    eyeGroup.add(eyeball);

    // Crisp curved upper eyelash arch hugging the top rim
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.104, 0.011, 10, 24, Math.PI * 0.72),
      hairMat
    );
    lash.position.set(0, 0.014, 0.026);
    lash.scale.set(1.02, 1.08, 0.7);
    lash.rotation.z = Math.PI * 0.14;
    eyeGroup.add(lash);

    // Closed serene lash arc (Calm / Dua / Blink)
    const closedCalm = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.012, 8, 20, Math.PI * 0.74),
      hairMat
    );
    closedCalm.position.set(0, 0.022, 0.068);
    closedCalm.rotation.z = Math.PI + Math.PI * 0.13;
    closedCalm.visible = false;
    eyeGroup.add(closedCalm);

    // Closed happy smiling arc (Excited)
    const closedHappy = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.014, 8, 20, Math.PI * 0.76),
      hairMat
    );
    closedHappy.position.set(0, -0.022, 0.068);
    closedHappy.rotation.z = Math.PI * 0.12;
    closedHappy.visible = false;
    eyeGroup.add(closedHappy);

    return { eyeGroup, eyeball, lash, closedCalm, closedHappy };
  };

  const eyeL = buildEye(1);
  const eyeR = buildEye(-1);
  headPivot.add(eyeL.eyeGroup, eyeR.eyeGroup);

  // ===== SOFT THICK EYEBROWS =====
  const buildBrow = (side: 1 | -1) => {
    const browPivot = new THREE.Group();
    browPivot.position.set(0.158 * side, 0.152, 0.402);
    browPivot.rotation.y = side * 0.22;

    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.02, 10, 22, Math.PI * 0.44),
      hairMat
    );
    brow.position.set(0, -0.082, 0);
    brow.rotation.z = Math.PI * 0.28;
    browPivot.add(brow);
    return browPivot;
  };

  const browL = buildBrow(1);
  const browR = buildBrow(-1);
  headPivot.add(browL, browR);

  // ===== CLEAN CURVED MOUTH PATCH (hugs exact face sphere — zero clipping/fangs!) =====
  const mouthPatchGeo = new THREE.SphereGeometry(
    0.436,
    24,
    16,
    Math.PI * 0.5 - 0.24,
    0.48,
    Math.PI * 0.5 + 0.26,
    0.32
  );
  const mouthPatch = new THREE.Mesh(mouthPatchGeo, mouthMat);
  mouthPatch.scale.set(1.01, 1.03, 1.0);
  headPivot.add(mouthPatch);

  // ===== STATE & ANIMATION =====
  let currentPose: CharacterPose = 'wave';
  let currentExpression: CharacterExpression = 'happy';
  let idleEnabled = true;
  let elapsed = 0;
  let blinkTimer = 2.8;
  let isBlinking = false;

  const applyExpression = (expr: CharacterExpression, forceBlink = false) => {
    const cfg = EXPRESSION_PRESETS[expr];
    const closed = cfg.eyesClosed || forceBlink;

    [eyeL, eyeR].forEach((eye) => {
      eye.eyeball.visible = !closed;
      eye.lash.visible = !closed;
      eye.closedCalm.visible = closed && !cfg.happyClosedArc;
      eye.closedHappy.visible = closed && cfg.happyClosedArc;
      eye.eyeball.scale.y = cfg.eyeScaleY;
      eye.eyeball.rotation.y = -Math.PI / 2 + cfg.eyeLookX;
      eye.eyeball.rotation.z = cfg.eyeLookY;
    });

    browL.position.y = cfg.browLY;
    browR.position.y = cfg.browRY;
    browL.rotation.z = cfg.browLRotZ;
    browR.rotation.z = cfg.browRRotZ;

    mouthMat.map = mouthTextures[cfg.mouthType];
    mouthMat.needsUpdate = true;
  };

  const applyPose = (pose: CharacterPose, lerpAlpha: number) => {
    const t = POSE_PRESETS[pose];
    const lerp = (cur: number, dst: number) => THREE.MathUtils.lerp(cur, dst, lerpAlpha);

    standingThobe.visible = !t.isSeated;
    standingLegs.visible = !t.isSeated;
    seatedThobe.visible = t.isSeated;
    seatedLegs.visible = t.isSeated;
    openBook.visible = t.showBook;

    bodyPivot.position.y = lerp(bodyPivot.position.y, t.bodyY);
    torsoPivot.rotation.x = lerp(torsoPivot.rotation.x, t.torsoRotX);
    torsoPivot.rotation.y = lerp(torsoPivot.rotation.y, t.torsoRotY);

    headPivot.rotation.x = lerp(headPivot.rotation.x, t.headRotX);
    headPivot.rotation.y = lerp(headPivot.rotation.y, t.headRotY);
    headPivot.rotation.z = lerp(headPivot.rotation.z, t.headRotZ);

    const waveOsc = idleEnabled && pose === 'wave' ? Math.sin(elapsed * 4.5) * 0.14 : 0;

    armL.shoulder.rotation.x = lerp(armL.shoulder.rotation.x, t.armL[0]);
    armL.shoulder.rotation.y = lerp(armL.shoulder.rotation.y, t.armL[1]);
    armL.shoulder.rotation.z = lerp(armL.shoulder.rotation.z, t.armL[2] + waveOsc * 0.35);

    armL.forearm.rotation.x = lerp(armL.forearm.rotation.x, t.forearmL[0]);
    armL.forearm.rotation.y = lerp(armL.forearm.rotation.y, t.forearmL[1]);
    armL.forearm.rotation.z = lerp(armL.forearm.rotation.z, t.forearmL[2] + waveOsc);

    armL.wrist.rotation.x = lerp(armL.wrist.rotation.x, t.handL[0]);
    armL.wrist.rotation.y = lerp(armL.wrist.rotation.y, t.handL[1]);
    armL.wrist.rotation.z = lerp(armL.wrist.rotation.z, t.handL[2]);

    armR.shoulder.rotation.x = lerp(armR.shoulder.rotation.x, t.armR[0]);
    armR.shoulder.rotation.y = lerp(armR.shoulder.rotation.y, t.armR[1]);
    armR.shoulder.rotation.z = lerp(armR.shoulder.rotation.z, t.armR[2]);

    armR.forearm.rotation.x = lerp(armR.forearm.rotation.x, t.forearmR[0]);
    armR.forearm.rotation.y = lerp(armR.forearm.rotation.y, t.forearmR[1]);
    armR.forearm.rotation.z = lerp(armR.forearm.rotation.z, t.forearmR[2]);

    armR.wrist.rotation.x = lerp(armR.wrist.rotation.x, t.handR[0]);
    armR.wrist.rotation.y = lerp(armR.wrist.rotation.y, t.handR[1]);
    armR.wrist.rotation.z = lerp(armR.wrist.rotation.z, t.handR[2]);

    armL.handRig.fingers.forEach((f, idx) => {
      const targetCurl = t.pointIndexL && idx === 0 ? -0.05 : t.fingerCurlL;
      f.rotation.x = lerp(f.rotation.x, targetCurl);
    });
    armR.handRig.fingers.forEach((f) => {
      f.rotation.x = lerp(f.rotation.x, t.fingerCurlR);
    });
  };

  applyPose(currentPose, 1);
  applyExpression(currentExpression, false);

  return {
    group: root,
    setPose(pose, instant = false) {
      currentPose = pose;
      if (instant) applyPose(pose, 1);
    },
    setExpression(expression) {
      currentExpression = expression;
      applyExpression(expression, false);
    },
    setIdleEnabled(enabled) {
      idleEnabled = enabled;
    },
    getPose: () => currentPose,
    getExpression: () => currentExpression,
    update(dt) {
      const clampedDt = Math.min(dt, 0.05);
      elapsed += clampedDt;

      const alpha = 1 - Math.exp(-clampedDt * 9);
      applyPose(currentPose, alpha);

      if (idleEnabled) {
        const breath = Math.sin(elapsed * 2.2) * 0.008;
        torsoPivot.scale.set(1 + breath * 0.5, 1 + breath, 1 + breath * 0.5);

        if (!EXPRESSION_PRESETS[currentExpression].eyesClosed) {
          blinkTimer -= clampedDt;
          if (blinkTimer <= 0 && !isBlinking) {
            isBlinking = true;
            applyExpression(currentExpression, true);
            blinkTimer = 0.12;
          } else if (blinkTimer <= 0 && isBlinking) {
            isBlinking = false;
            applyExpression(currentExpression, false);
            blinkTimer = 2.6 + Math.random() * 2.4;
          }
        }
      } else {
        torsoPivot.scale.set(1, 1, 1);
      }
    },
    dispose() {
      kufiTex.map.dispose();
      kufiTex.bumpMap.dispose();
      headSkinTex.dispose();
      eyeTex.dispose();
      pageTex.dispose();
      Object.values(mouthTextures).forEach((t) => t.dispose());
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    },
  };
}

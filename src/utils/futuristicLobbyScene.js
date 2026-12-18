import * as THREE from 'three';

/**
 * Generates a glowing holographic wireframe/silhouette running warrior texture
 * for the two flanking arena holo screens (matching the reference lobby art).
 */
function createArenaHoloScreenTexture({ title, subtitle, accentColor, flipSilhouette = false }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep translucent cyber cyan/blue glass
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 320);
  grad.addColorStop(0, 'rgba(0, 212, 255, 0.36)');
  grad.addColorStop(0.6, 'rgba(8, 52, 112, 0.42)');
  grad.addColorStop(1, 'rgba(3, 14, 34, 0.84)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Perspective grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Glowing holographic running athlete silhouette in center
  ctx.save();
  ctx.translate(256, 275);
  if (flipSilhouette) ctx.scale(-1, 1);

  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = '#67e8f9';
  ctx.fillStyle = 'rgba(34, 211, 238, 0.32)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(14, -108, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(8, -82);
  ctx.lineTo(-10, -8);
  ctx.lineTo(14, -2);
  ctx.lineTo(28, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leading & trailing arms
  ctx.beginPath();
  ctx.moveTo(24, -72);
  ctx.lineTo(66, -42);
  ctx.lineTo(86, -78);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(6, -74);
  ctx.lineTo(-42, -40);
  ctx.lineTo(-68, -10);
  ctx.stroke();

  // Striding legs
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(58, 46);
  ctx.lineTo(42, 118);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(-46, 56);
  ctx.lineTo(-86, 102);
  ctx.stroke();

  // Orbital energy ring around silhouette
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 128, 115, 24, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Scanlines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let y = 0; y < 512; y += 6) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Glowing frame border & corner brackets
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 492);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(title, 28, 46);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '14px monospace';
  ctx.fillText(subtitle, 28, 72);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds the futuristic circular sci-fi arena from the reference photo:
 * - Multi-tiered rotating glowing cyan & gold platform dais
 * - Overhead circular reactor ring canopy
 * - Tall dark metallic arena pillars inlaid with glowing gold chevron (V) strips
 * - Two large glowing cyan holographic athlete projection monitors
 * - Blue reflective floor grid, rising energy sparks, and atmospheric fog
 */
export function attachFuturisticLobbyEnvironment(scene, telemetry = {}) {
  const root = new THREE.Group();
  root.name = 'Futuristic_Lobby_Environment';
  scene.add(root);

  // Atmospheric deep-space navy fog
  scene.fog = new THREE.FogExp2(0x040b1c, 0.068);

  const disposables = [];

  // 1. MULTI-TIERED ROTATING GLOWING PLATFORM (matching photo's cyan + gold rings)
  const platformGroup = new THREE.Group();
  platformGroup.position.y = -1.22;
  root.add(platformGroup);

  const daisBaseGeo = new THREE.CylinderGeometry(1.75, 1.98, 0.14, 64);
  const daisBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    metalness: 0.88,
    roughness: 0.24
  });
  const daisBase = new THREE.Mesh(daisBaseGeo, daisBaseMat);
  daisBase.position.y = -0.04;
  daisBase.receiveShadow = true;
  platformGroup.add(daisBase);

  const cyanRingGeo = new THREE.TorusGeometry(1.88, 0.028, 16, 72);
  const cyanRingMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const cyanRing = new THREE.Mesh(cyanRingGeo, cyanRingMat);
  cyanRing.rotation.x = Math.PI / 2;
  cyanRing.position.y = 0.02;
  platformGroup.add(cyanRing);

  const goldInnerRingGeo = new THREE.TorusGeometry(1.36, 0.024, 16, 72);
  const goldInnerRingMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
  const goldInnerRing = new THREE.Mesh(goldInnerRingGeo, goldInnerRingMat);
  goldInnerRing.rotation.x = Math.PI / 2;
  goldInnerRing.position.y = 0.042;
  platformGroup.add(goldInnerRing);

  // Rotating segmented outer tech ring (spins slowly on the dais)
  const rotatingDiscGroup = new THREE.Group();
  rotatingDiscGroup.position.y = 0.045;
  platformGroup.add(rotatingDiscGroup);

  const segGeo = new THREE.RingGeometry(1.48, 1.62, 6, 1, 0, Math.PI / 5);
  const segMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });
  const goldSegMat = new THREE.MeshBasicMaterial({
    color: 0xffc21a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9
  });
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(segGeo, i % 2 === 0 ? segMat : goldSegMat);
    seg.rotation.x = -Math.PI / 2;
    seg.rotation.z = (i * Math.PI) / 3;
    rotatingDiscGroup.add(seg);
  }

  // Arena reflective grid floor disc
  const floorDiscGeo = new THREE.CircleGeometry(7.5, 64);
  const floorDiscMat = new THREE.MeshStandardMaterial({
    color: 0x040916,
    metalness: 0.9,
    roughness: 0.18
  });
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorDiscMat);
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -0.11;
  floorDisc.receiveShadow = true;
  platformGroup.add(floorDisc);

  const gridHelper = new THREE.GridHelper(13, 28, 0x00d4ff, 0x0b2a52);
  gridHelper.position.y = -0.105;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.28;
  platformGroup.add(gridHelper);

  disposables.push(
    daisBaseGeo,
    daisBaseMat,
    cyanRingGeo,
    cyanRingMat,
    goldInnerRingGeo,
    goldInnerRingMat,
    segGeo,
    segMat,
    goldSegMat,
    floorDiscGeo,
    floorDiscMat
  );

  // 2. OVERHEAD CIRCULAR CYBER ROTUNDA CANOPY (glowing blue reactor ring above warrior)
  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(0, 2.38, -0.6);
  root.add(canopyGroup);

  const canopyRingGeo = new THREE.TorusGeometry(2.3, 0.09, 14, 64);
  const canopyRingMat = new THREE.MeshStandardMaterial({
    color: 0x0f1b33,
    metalness: 0.85,
    roughness: 0.25,
    emissive: 0x0077b6,
    emissiveIntensity: 0.35
  });
  const canopyRing = new THREE.Mesh(canopyRingGeo, canopyRingMat);
  canopyRing.rotation.x = Math.PI / 2;
  canopyGroup.add(canopyRing);

  const canopyGlowGeo = new THREE.TorusGeometry(1.92, 0.045, 12, 64);
  const canopyGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const canopyGlow = new THREE.Mesh(canopyGlowGeo, canopyGlowMat);
  canopyGlow.rotation.x = Math.PI / 2;
  canopyGlow.position.y = -0.05;
  canopyGroup.add(canopyGlow);

  const innerReactorGeo = new THREE.TorusGeometry(1.18, 0.025, 10, 48);
  const innerReactorMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
  const innerReactor = new THREE.Mesh(innerReactorGeo, innerReactorMat);
  innerReactor.rotation.x = Math.PI / 2;
  innerReactor.position.y = 0.14;
  canopyGroup.add(innerReactor);

  disposables.push(
    canopyRingGeo,
    canopyRingMat,
    canopyGlowGeo,
    canopyGlowMat,
    innerReactorGeo,
    innerReactorMat
  );

  // 3. FUTURISTIC ARENA PILLARS WITH GOLD CHEVRON (V) LIGHT STRIPS
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0b1528,
    metalness: 0.86,
    roughness: 0.25
  });
  const stripCyanMat = new THREE.MeshBasicMaterial({ color: 0x18bafa });
  const chevronGoldMat = new THREE.MeshBasicMaterial({ color: 0xffc21a });
  const pillarGeo = new THREE.BoxGeometry(0.46, 5.2, 0.46);
  const edgeStripGeo = new THREE.BoxGeometry(0.04, 4.8, 0.04);
  const chevronBarGeo = new THREE.BoxGeometry(0.14, 0.045, 0.04);

  disposables.push(pillarMat, stripCyanMat, chevronGoldMat, pillarGeo, edgeStripGeo, chevronBarGeo);

  const pillarCoords = [
    [-2.55, 0.6, -2.55, 0.35],
    [2.55, 0.6, -2.55, -0.35],
    [-4.05, 0.6, -1.25, 0.65],
    [4.05, 0.6, -1.25, -0.65],
    [-1.4, 0.7, -3.55, 0.15],
    [1.4, 0.7, -3.55, -0.15]
  ];

  pillarCoords.forEach(([x, y, z, rotY]) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(x, y, z);
    pGroup.rotation.y = rotY;
    root.add(pGroup);

    const col = new THREE.Mesh(pillarGeo, pillarMat);
    pGroup.add(col);

    const leftStrip = new THREE.Mesh(edgeStripGeo, stripCyanMat);
    leftStrip.position.set(-0.21, 0, 0.23);
    pGroup.add(leftStrip);

    const rightStrip = new THREE.Mesh(edgeStripGeo, stripCyanMat);
    rightStrip.position.set(0.21, 0, 0.23);
    pGroup.add(rightStrip);

    // 4 stacked glowing gold chevron arrows (V) down the face of each pillar
    for (let c = 0; c < 4; c++) {
      const cy = 0.9 - c * 0.48;
      const barL = new THREE.Mesh(chevronBarGeo, chevronGoldMat);
      barL.position.set(-0.055, cy, 0.245);
      barL.rotation.z = -0.58;
      pGroup.add(barL);

      const barR = new THREE.Mesh(chevronBarGeo, chevronGoldMat);
      barR.position.set(0.055, cy, 0.245);
      barR.rotation.z = 0.58;
      pGroup.add(barR);
    }
  });

  // 4. TWO FLANKING 3D HOLOGRAPHIC ATHLETE PROJECTION SCREENS (inside the arena!)
  const holoSpecs = [
    {
      title: 'BIO-SYNC // RUN',
      subtitle: `LVL ${telemetry.level || 1} • ${telemetry.rank || 'E-RANK'}`,
      accentColor: '#22d3ee',
      pos: [-2.28, 0.08, -1.35],
      rotY: 0.42,
      flipSilhouette: false
    },
    {
      title: 'KINETIC // PULSE',
      subtitle: `RP ${telemetry.rankScore ?? 0} • LIVE LINK`,
      accentColor: '#38bdf8',
      pos: [2.28, 0.08, -1.35],
      rotY: -0.42,
      flipSilhouette: true
    }
  ];

  const holoGeo = new THREE.PlaneGeometry(1.48, 1.48);
  disposables.push(holoGeo);

  const holoMeshes = holoSpecs.map((spec, idx) => {
    const tex = createArenaHoloScreenTexture(spec);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(holoGeo, mat);
    mesh.position.set(...spec.pos);
    mesh.rotation.y = spec.rotY;
    root.add(mesh);

    disposables.push(tex, mat);
    return { mesh, mat, baseY: spec.pos[1], phase: idx * 1.6 };
  });

  // 5. RISING GOLD & CYAN ENERGY SPARKS
  const moteCount = 130;
  const motePositions = new Float32Array(moteCount * 3);
  const moteColors = new Float32Array(moteCount * 3);
  const cyanCol = new THREE.Color(0x22d3ee);
  const goldCol = new THREE.Color(0xffc21a);

  for (let i = 0; i < moteCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.85 + Math.random() * 3.2;
    motePositions[i * 3] = Math.cos(angle) * radius;
    motePositions[i * 3 + 1] = Math.random() * 3.6 - 1.2;
    motePositions[i * 3 + 2] = Math.sin(angle) * radius - 0.5;

    const c = i % 3 === 0 ? goldCol : cyanCol;
    moteColors[i * 3] = c.r;
    moteColors[i * 3 + 1] = c.g;
    moteColors[i * 3 + 2] = c.b;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  moteGeo.setAttribute('color', new THREE.BufferAttribute(moteColors, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  root.add(motes);
  disposables.push(moteGeo, moteMat);

  const update = (elapsed, delta, orbitEnvironment = false) => {
    // Keep the character model stationary while the scenery slowly orbits around it.
    if (orbitEnvironment) root.rotation.y += delta * 0.035;
    // Rotate platform tech ring & canopy
    rotatingDiscGroup.rotation.y += delta * 0.42;
    canopyGroup.rotation.y -= delta * 0.14;

    // Pulse gold inner ring & outer cyan ring
    goldInnerRingMat.color.setHSL(0.11, 1.0, 0.52 + 0.08 * Math.sin(elapsed * 2.5));

    // Gently float & shimmer the 3D holographic athlete screens
    holoMeshes.forEach(({ mesh, mat, baseY, phase }) => {
      mesh.position.y = baseY + Math.sin(elapsed * 1.4 + phase) * 0.045;
      mat.opacity = 0.62 + 0.14 * Math.sin(elapsed * 2.2 + phase);
    });

    // Rising energy sparks
    const mPos = moteGeo.attributes.position.array;
    const riseSpeed = 0.34 * delta;
    for (let i = 0; i < moteCount; i++) {
      const idx = i * 3;
      mPos[idx + 1] += riseSpeed;
      mPos[idx] += Math.sin(elapsed * 1.2 + i) * 0.0012;
      if (mPos[idx + 1] > 2.5) {
        mPos[idx + 1] = -1.2;
      }
    }
    moteGeo.attributes.position.needsUpdate = true;
  };

  const cleanup = () => {
    scene.fog = null;
    scene.remove(root);
    disposables.forEach((item) => item.dispose?.());
  };

  return { update, cleanup };
}

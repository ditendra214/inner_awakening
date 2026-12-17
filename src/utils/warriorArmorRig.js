import * as THREE from 'three';

/**
 * Generates an armored sci-fi Cyber Warrior exo-suit directly onto a Mixamo
 * humanoid skeleton (`normal_man.glb`) so all skeletal animations (Idle, Walk,
 * Run, Squat, JumpingJack, Victory) deform cleanly with the armor plates.
 */
export function attachCyberWarriorArmor(modelObject) {
  if (!modelObject) return () => {};

  const boneMap = {};
  modelObject.traverse((child) => {
    if (child.isBone) {
      boneMap[child.name.toLowerCase()] = child;
    }
  });

  const findBone = (...needles) => {
    for (const needle of needles) {
      const match = Object.entries(boneMap).find(([k]) => k.includes(needle));
      if (match) return match[1];
    }
    return null;
  };

  const headBone = findBone('headtop_end') ? findBone('head') : findBone('head');
  const spine2Bone = findBone('spine2', 'spine1', 'chest');
  const hipsBone = findBone('hips', 'pelvis');
  const leftArmBone = findBone('leftarm');
  const rightArmBone = findBone('rightarm');
  const leftForearmBone = findBone('leftforearm');
  const rightForearmBone = findBone('rightforearm');
  const leftUpLegBone = findBone('leftupleg');
  const rightUpLegBone = findBone('rightupleg');
  const leftLegBone = findBone('leftleg');
  const rightLegBone = findBone('rightleg');

  // Hide hair/visor meshes if present so helmet fits cleanly, tint undersuit dark tactical carbon
  const originalMeshStates = [];
  modelObject.traverse((child) => {
    if (child.isMesh) {
      originalMeshStates.push({
        mesh: child,
        visible: child.visible,
        material: child.material
      });
      const lower = (child.name || '').toLowerCase();
      if (lower.includes('hair') || lower.includes('visor')) {
        child.visible = false;
      } else {
        const undersuitMat = new THREE.MeshStandardMaterial({
          color: 0x161b24,
          roughness: 0.62,
          metalness: 0.35
        });
        child.material = undersuitMat;
      }
    }
  });

  // Materials matching the tan/gold tactical armor + dark undersuit + glowing visor
  const armorTanMat = new THREE.MeshStandardMaterial({
    color: 0xd2a66d,
    roughness: 0.38,
    metalness: 0.58
  });
  const armorDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1f2633,
    roughness: 0.45,
    metalness: 0.72
  });
  const silverTrimMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.25,
    metalness: 0.88
  });
  const redCellMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.4
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x091322,
    emissive: 0x00d4ff,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    metalness: 0.9
  });
  const cyanCoreMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  const attached = [];
  const disposables = [armorTanMat, armorDarkMat, silverTrimMat, redCellMat, visorMat, cyanCoreMat];

  const addPart = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    if (!parent) return null;
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    attached.push(mesh);
    return mesh;
  };

  // Determine bone scale factor (Mixamo rigs vary between cm-scale and m-scale)
  const worldScale = new THREE.Vector3();
  modelObject.getWorldScale(worldScale);
  const s = worldScale.y > 0.5 ? 1 : 100; // cm-rigged Mixamo models use ~100x local coords

  // 1. Tactical Helmet + Visor + Red Crest
  if (headBone) {
    addPart(headBone, new THREE.SphereGeometry(0.115 * s, 14, 12), armorTanMat, [0, 0.06 * s, 0]);
    addPart(headBone, new THREE.BoxGeometry(0.16 * s, 0.12 * s, 0.15 * s), armorTanMat, [0, 0.045 * s, 0.015 * s]);
    // Visor faceplate
    addPart(headBone, new THREE.BoxGeometry(0.11 * s, 0.085 * s, 0.05 * s), visorMat, [0, 0.04 * s, 0.085 * s]);
    // Crimson center crest
    addPart(headBone, new THREE.BoxGeometry(0.025 * s, 0.07 * s, 0.16 * s), redCellMat, [0, 0.135 * s, 0.01 * s]);
    // Side ear comms pods
    addPart(headBone, new THREE.CylinderGeometry(0.025 * s, 0.025 * s, 0.21 * s, 10), armorDarkMat, [0, 0.045 * s, 0], [0, 0, Math.PI / 2]);
  }

  // 2. Chest Cuirass, Back Reactor & Shoulder Harness Straps
  if (spine2Bone) {
    addPart(spine2Bone, new THREE.BoxGeometry(0.32 * s, 0.26 * s, 0.21 * s), armorTanMat, [0, 0.03 * s, 0.01 * s]);
    // Chest V-ridge & glowing core slit
    addPart(spine2Bone, new THREE.BoxGeometry(0.24 * s, 0.11 * s, 0.04 * s), armorDarkMat, [0, 0.07 * s, 0.11 * s]);
    addPart(spine2Bone, new THREE.BoxGeometry(0.06 * s, 0.02 * s, 0.02 * s), cyanCoreMat, [0, 0.08 * s, 0.132 * s]);
    // Shoulder harness straps
    addPart(spine2Bone, new THREE.BoxGeometry(0.045 * s, 0.24 * s, 0.24 * s), silverTrimMat, [-0.11 * s, 0.08 * s, 0], [0, 0, 0.12]);
    addPart(spine2Bone, new THREE.BoxGeometry(0.045 * s, 0.24 * s, 0.24 * s), silverTrimMat, [0.11 * s, 0.08 * s, 0], [0, 0, -0.12]);
    // Backpack thruster unit
    addPart(spine2Bone, new THREE.BoxGeometry(0.22 * s, 0.24 * s, 0.09 * s), armorDarkMat, [0, 0.04 * s, -0.13 * s]);
  }

  // 3. Waist Utility Belt & Red Tactical Pouches
  if (hipsBone) {
    addPart(hipsBone, new THREE.BoxGeometry(0.30 * s, 0.075 * s, 0.20 * s), armorDarkMat, [0, 0.04 * s, 0]);
    [-0.11, -0.055, 0.055, 0.11].forEach((px) => {
      addPart(hipsBone, new THREE.CylinderGeometry(0.018 * s, 0.018 * s, 0.07 * s, 8), redCellMat, [px * s, 0.045 * s, 0.105 * s]);
    });
    // Center belt buckle
    addPart(hipsBone, new THREE.BoxGeometry(0.065 * s, 0.055 * s, 0.03 * s), silverTrimMat, [0, 0.04 * s, 0.105 * s]);
  }

  // 4. Layered Shoulder Pauldrons
  [
    [leftArmBone, -1],
    [rightArmBone, 1]
  ].forEach(([bone, dir]) => {
    if (!bone) return;
    addPart(bone, new THREE.BoxGeometry(0.14 * s, 0.15 * s, 0.15 * s), armorTanMat, [0, 0.04 * s, 0], [0, 0, dir * 0.18]);
    addPart(bone, new THREE.BoxGeometry(0.11 * s, 0.16 * s, 0.12 * s), armorTanMat, [0, 0.16 * s, 0]);
  });

  // 5. Forearm Gauntlets with Energy Conduits
  [leftForearmBone, rightForearmBone].forEach((bone) => {
    if (!bone) return;
    addPart(bone, new THREE.CylinderGeometry(0.055 * s, 0.048 * s, 0.21 * s, 8), armorTanMat, [0, 0.11 * s, 0]);
    addPart(bone, new THREE.BoxGeometry(0.03 * s, 0.14 * s, 0.09 * s), armorDarkMat, [0, 0.11 * s, 0.02 * s]);
  });

  // 6. Heavy Thigh Plates & Knee Guards
  [leftUpLegBone, rightUpLegBone].forEach((bone) => {
    if (!bone) return;
    addPart(bone, new THREE.BoxGeometry(0.145 * s, 0.30 * s, 0.155 * s), armorTanMat, [0, 0.19 * s, 0.01 * s]);
    addPart(bone, new THREE.BoxGeometry(0.12 * s, 0.09 * s, 0.05 * s), armorDarkMat, [0, 0.35 * s, 0.08 * s]);
  });

  // 7. Armored Shin Greaves & Tactical Boots
  [leftLegBone, rightLegBone].forEach((bone) => {
    if (!bone) return;
    addPart(bone, new THREE.BoxGeometry(0.125 * s, 0.32 * s, 0.14 * s), armorTanMat, [0, 0.18 * s, 0.015 * s]);
    addPart(bone, new THREE.BoxGeometry(0.13 * s, 0.09 * s, 0.20 * s), armorDarkMat, [0, 0.38 * s, 0.04 * s]);
  });

  return () => {
    attached.forEach((m) => m.parent?.remove(m));
    disposables.forEach((d) => d.dispose?.());
    originalMeshStates.forEach(({ mesh, visible, material }) => {
      mesh.visible = visible;
      if (mesh.material && mesh.material !== material) {
        mesh.material.dispose?.();
      }
      mesh.material = material;
    });
  };
}

import * as THREE from 'three';

/**
 * Procedural Fitness Animation Generator for Mixamo Humanoid Skeletons
 * Creates smooth, game-ready animation clips for:
 * - Squat (Deep fitness squat with arm raise)
 * - Push-up (Horizontal strength push-up cycle)
 * - Jumping Jack (Cardio jumping jack loop)
 * - Victory Celebration (Triumphant rank-up celebration pose)
 */

export const generateFitnessClips = (rootObject) => {
  if (!rootObject) return [];

  // Find exact bone names in the hierarchy
  let hipsName = '';
  let spineName = '';
  let hipsBone = null;
  let spineBone = null;
  let leftArmName = '';
  let rightArmName = '';
  let leftForeArmName = '';
  let rightForeArmName = '';
  let leftUpLegName = '';
  let rightUpLegName = '';
  let leftLegName = '';
  let rightLegName = '';
  const restPositions = new Map();
  const restRotations = new Map();
  const bonesByName = new Map();
  const worldToRigScale = 1 / Math.max(Math.abs(rootObject.scale?.x || 1), 0.001);

  rootObject.traverse(child => {
    if (child.isBone) {
      const lower = child.name.toLowerCase();
      restPositions.set(child.name, child.position.clone());
      restRotations.set(child.name, child.quaternion.clone());
      bonesByName.set(child.name, child);
      if (lower.includes('hips')) {
        hipsName = child.name;
        hipsBone = child;
      } else if (lower.includes('spine1') || (lower.includes('spine') && !spineName)) {
        spineName = child.name;
        spineBone = child;
      }
      else if (lower.includes('leftarm') && !lower.includes('fore')) leftArmName = child.name;
      else if (lower.includes('rightarm') && !lower.includes('fore')) rightArmName = child.name;
      else if (lower.includes('leftforearm')) leftForeArmName = child.name;
      else if (lower.includes('rightforearm')) rightForeArmName = child.name;
      else if (lower.includes('leftupleg')) leftUpLegName = child.name;
      else if (lower.includes('rightupleg')) rightUpLegName = child.name;
      else if (lower.includes('leftleg') && !lower.includes('up')) leftLegName = child.name;
      else if (lower.includes('rightleg') && !lower.includes('up')) rightLegName = child.name;
    }
  });

  const clips = [];
  const addPositionOffsetTrack = (tracks, boneName, times, offsets) => {
    const rest = restPositions.get(boneName) || new THREE.Vector3();
    const values = [];
    for (let i = 0; i < offsets.length; i += 3) {
      values.push(
        rest.x + offsets[i] * worldToRigScale,
        rest.y + offsets[i + 1] * worldToRigScale,
        rest.z + offsets[i + 2] * worldToRigScale
      );
    }
    tracks.push(new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values));
  };
  const addRotationOffsetTrack = (tracks, boneName, times, offsets) => {
    const rest = restRotations.get(boneName) || new THREE.Quaternion();
    const values = [];
    for (let i = 0; i < offsets.length; i += 4) {
      const offset = new THREE.Quaternion().fromArray(offsets, i);
      const rotation = rest.clone().multiply(offset).normalize();
      values.push(rotation.x, rotation.y, rotation.z, rotation.w);
    }
    tracks.push(new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values));
  };
  const addConstantRotationTrack = (tracks, boneName, times, rotation) => {
    tracks.push(new THREE.QuaternionKeyframeTrack(
      `${boneName}.quaternion`,
      times,
      times.flatMap(() => [rotation.x, rotation.y, rotation.z, rotation.w])
    ));
  };

  // A neutral, subtle breathing loop for rigs without an authored Idle clip.
  // Preserve the rig's actual rest transforms so differently authored avatars
  // (including Michelle) do not snap into a T-pose or unrelated dance.
  if (hipsBone) {
    const idleTimes = [0, 0.75, 1.5, 2.25, 3];
    const idleTracks = [];
    const restPosition = hipsBone.position.clone();
    const idleHips = [];
    [0, 0.012, 0, -0.012, 0].forEach((breath) => {
      const rigBreath = breath * worldToRigScale;
      idleHips.push(restPosition.x, restPosition.y + rigBreath, restPosition.z);
    });
    idleTracks.push(new THREE.VectorKeyframeTrack(`${hipsName}.position`, idleTimes, idleHips));

    if (spineBone) {
      const restRotation = spineBone.quaternion.clone();
      const spineBreaths = [0, -0.012, 0, 0.012, 0].map((angle) => {
        const breathingOffset = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), angle);
        return restRotation.clone().multiply(breathingOffset);
      });
      idleTracks.push(new THREE.QuaternionKeyframeTrack(
        `${spineName}.quaternion`,
        idleTimes,
        spineBreaths.flatMap((rotation) => [rotation.x, rotation.y, rotation.z, rotation.w])
      ));
    }

    // Mixamo's arm bones extend along the local X axis. A rest-pose T-pose
    // looks stiff in the small lobby preview, so lower both upper arms from
    // the bind pose and keep the shoulders themselves at their authored rest.
    [leftArmName, rightArmName].forEach((armName, index) => {
      if (!armName) return;
      const direction = index === 0 ? -1 : 1;
      const worldDrop = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 0, 1), direction * 0.82
      );
      const armBone = bonesByName.get(armName);
      const parentWorld = new THREE.Quaternion();
      armBone?.parent?.getWorldQuaternion(parentWorld);
      const relaxedArm = parentWorld.clone().invert()
        .multiply(worldDrop)
        .multiply(parentWorld)
        .multiply(restRotations.get(armName) || new THREE.Quaternion())
        .normalize();
      const forearmName = index === 0 ? leftForeArmName : rightForeArmName;
      const forearmBone = bonesByName.get(forearmName);
      const forearmParentWorld = new THREE.Quaternion();
      forearmBone?.parent?.getWorldQuaternion(forearmParentWorld);
      const forearmWorldDrop = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 0, 1), direction * 0.14
      );
      const relaxedForearm = forearmParentWorld.clone().invert()
        .multiply(forearmWorldDrop)
        .multiply(forearmParentWorld)
        .multiply(restRotations.get(forearmName) || new THREE.Quaternion())
        .normalize();
      addConstantRotationTrack(idleTracks, armName, idleTimes, relaxedArm);
      if (forearmName) {
        addConstantRotationTrack(idleTracks, forearmName, idleTimes, relaxedForearm);
      }
    });

    clips.push(new THREE.AnimationClip('Idle', 3, idleTracks));
  }

  // 1. SQUAT ANIMATION CLIP (2.0s loop)
  if (hipsName && spineName && leftUpLegName && rightUpLegName) {
    const squatTracks = [];
    const times = [0, 0.5, 1.0, 1.5, 2.0];

    // Hips vertical translation
    const hipsY = [
      0, 0, 0,
      0, -0.35, 0,
      0, -0.55, 0,
      0, -0.25, 0,
      0, 0, 0
    ];
    addPositionOffsetTrack(squatTracks, hipsName, times, hipsY);

    // Spine tilt forward slightly during squat
    const qSpineNeutral = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0);
    const qSpineLean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.25);
    const spineQuats = [
      qSpineNeutral.x, qSpineNeutral.y, qSpineNeutral.z, qSpineNeutral.w,
      qSpineLean.x, qSpineLean.y, qSpineLean.z, qSpineLean.w,
      qSpineLean.x, qSpineLean.y, qSpineLean.z, qSpineLean.w,
      qSpineNeutral.x, qSpineNeutral.y, qSpineNeutral.z, qSpineNeutral.w,
      qSpineNeutral.x, qSpineNeutral.y, qSpineNeutral.z, qSpineNeutral.w,
    ];
    addRotationOffsetTrack(squatTracks, spineName, times, spineQuats);

    // Arms raise forward for balance
    if (leftArmName && rightArmName) {
      const qArmNeutral = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0);
      const qArmRaiseL = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -1.1);
      const qArmRaiseR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -1.1);
      
      const armLQuats = [
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
        qArmRaiseL.x, qArmRaiseL.y, qArmRaiseL.z, qArmRaiseL.w,
        qArmRaiseL.x, qArmRaiseL.y, qArmRaiseL.z, qArmRaiseL.w,
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
      ];
      const armRQuats = [
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
        qArmRaiseR.x, qArmRaiseR.y, qArmRaiseR.z, qArmRaiseR.w,
        qArmRaiseR.x, qArmRaiseR.y, qArmRaiseR.z, qArmRaiseR.w,
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
        qArmNeutral.x, qArmNeutral.y, qArmNeutral.z, qArmNeutral.w,
      ];
      addRotationOffsetTrack(squatTracks, leftArmName, times, armLQuats);
      addRotationOffsetTrack(squatTracks, rightArmName, times, armRQuats);
    }

    clips.push(new THREE.AnimationClip('Squat', 2.0, squatTracks));
  }

  // 2. JUMPING JACK ANIMATION CLIP (1.2s loop)
  if (hipsName && leftArmName && rightArmName && leftUpLegName && rightUpLegName) {
    const jjTracks = [];
    const jjTimes = [0, 0.3, 0.6, 0.9, 1.2];

    // Hips slight jump bounce
    const hipsBounce = [
      0, 0, 0,
      0, 0.18, 0,
      0, 0, 0,
      0, 0.18, 0,
      0, 0, 0
    ];
    addPositionOffsetTrack(jjTracks, hipsName, jjTimes, hipsBounce);

    // Arms swing open and closed
    const qArmDown = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0);
    const qArmUpL = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 2.2);
    const qArmUpR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -2.2);

    const jjArmL = [
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
      qArmUpL.x, qArmUpL.y, qArmUpL.z, qArmUpL.w,
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
      qArmUpL.x, qArmUpL.y, qArmUpL.z, qArmUpL.w,
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
    ];
    const jjArmR = [
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
      qArmUpR.x, qArmUpR.y, qArmUpR.z, qArmUpR.w,
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
      qArmUpR.x, qArmUpR.y, qArmUpR.z, qArmUpR.w,
      qArmDown.x, qArmDown.y, qArmDown.z, qArmDown.w,
    ];
    addRotationOffsetTrack(jjTracks, leftArmName, jjTimes, jjArmL);
    addRotationOffsetTrack(jjTracks, rightArmName, jjTimes, jjArmR);

    // Legs spread open and closed
    const qLegIn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0);
    const qLegOutL = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.35);
    const qLegOutR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.35);

    const jjLegL = [
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
      qLegOutL.x, qLegOutL.y, qLegOutL.z, qLegOutL.w,
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
      qLegOutL.x, qLegOutL.y, qLegOutL.z, qLegOutL.w,
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
    ];
    const jjLegR = [
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
      qLegOutR.x, qLegOutR.y, qLegOutR.z, qLegOutR.w,
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
      qLegOutR.x, qLegOutR.y, qLegOutR.z, qLegOutR.w,
      qLegIn.x, qLegIn.y, qLegIn.z, qLegIn.w,
    ];
    addRotationOffsetTrack(jjTracks, leftUpLegName, jjTimes, jjLegL);
    addRotationOffsetTrack(jjTracks, rightUpLegName, jjTimes, jjLegR);

    clips.push(new THREE.AnimationClip('JumpingJack', 1.2, jjTracks));
  }

  // 3. VICTORY RANK-UP CELEBRATION POSE (2.4s loop)
  if (spineName && leftArmName && rightArmName) {
    const vicTracks = [];
    const vicTimes = [0, 0.6, 1.2, 1.8, 2.4];

    // Spine proud chest expansion
    const qSpineProud = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.15);
    const vicSpine = [
      qSpineProud.x, qSpineProud.y, qSpineProud.z, qSpineProud.w,
      qSpineProud.x, qSpineProud.y, qSpineProud.z, qSpineProud.w,
      qSpineProud.x, qSpineProud.y, qSpineProud.z, qSpineProud.w,
      qSpineProud.x, qSpineProud.y, qSpineProud.z, qSpineProud.w,
      qSpineProud.x, qSpineProud.y, qSpineProud.z, qSpineProud.w,
    ];
    addRotationOffsetTrack(vicTracks, spineName, vicTimes, vicSpine);

    // Both arms raised high in champion V-shape
    const qVicArmL = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, 0, 2.3));
    const qVicArmR = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4, 0, -2.3));

    const vicArmL = [
      qVicArmL.x, qVicArmL.y, qVicArmL.z, qVicArmL.w,
      qVicArmL.x, qVicArmL.y, qVicArmL.z, qVicArmL.w,
      qVicArmL.x, qVicArmL.y, qVicArmL.z, qVicArmL.w,
      qVicArmL.x, qVicArmL.y, qVicArmL.z, qVicArmL.w,
      qVicArmL.x, qVicArmL.y, qVicArmL.z, qVicArmL.w,
    ];
    const vicArmR = [
      qVicArmR.x, qVicArmR.y, qVicArmR.z, qVicArmR.w,
      qVicArmR.x, qVicArmR.y, qVicArmR.z, qVicArmR.w,
      qVicArmR.x, qVicArmR.y, qVicArmR.z, qVicArmR.w,
      qVicArmR.x, qVicArmR.y, qVicArmR.z, qVicArmR.w,
      qVicArmR.x, qVicArmR.y, qVicArmR.z, qVicArmR.w,
    ];
    addRotationOffsetTrack(vicTracks, leftArmName, vicTimes, vicArmL);
    addRotationOffsetTrack(vicTracks, rightArmName, vicTimes, vicArmR);

    clips.push(new THREE.AnimationClip('Victory', 2.4, vicTracks));
  }

  // 4. PROCEDURAL WALK CYCLE (1.2s loop) - fallback if GLB lacks Walk
  if (hipsName && leftArmName && rightArmName && leftUpLegName && rightUpLegName) {
    const wTracks = [];
    const wTimes = [0, 0.3, 0.6, 0.9, 1.2];
    addPositionOffsetTrack(wTracks, hipsName, wTimes, [
        0, 0, 0,
        0, 0.03, 0,
        0, 0, 0,
        0, 0.03, 0,
        0, 0, 0
      ]);

    const qLegFwd = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.42);
    const qLegBack = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.38);
    const qNeutral = new THREE.Quaternion();

    addRotationOffsetTrack(wTracks, leftUpLegName, wTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qLegFwd.x, qLegFwd.y, qLegFwd.z, qLegFwd.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qLegBack.x, qLegBack.y, qLegBack.z, qLegBack.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);
    addRotationOffsetTrack(wTracks, rightUpLegName, wTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qLegBack.x, qLegBack.y, qLegBack.z, qLegBack.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qLegFwd.x, qLegFwd.y, qLegFwd.z, qLegFwd.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);

    const qArmSwingF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.32);
    const qArmSwingB = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.28);
    addRotationOffsetTrack(wTracks, leftArmName, wTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qArmSwingB.x, qArmSwingB.y, qArmSwingB.z, qArmSwingB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qArmSwingF.x, qArmSwingF.y, qArmSwingF.z, qArmSwingF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);
    addRotationOffsetTrack(wTracks, rightArmName, wTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qArmSwingF.x, qArmSwingF.y, qArmSwingF.z, qArmSwingF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qArmSwingB.x, qArmSwingB.y, qArmSwingB.z, qArmSwingB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);

    clips.push(new THREE.AnimationClip('Walk', 1.2, wTracks));
  }

  // 5. PROCEDURAL RUN CYCLE (0.72s loop) - fallback if GLB lacks Run
  if (hipsName && spineName && leftArmName && rightArmName && leftUpLegName && rightUpLegName) {
    const rTracks = [];
    const rTimes = [0, 0.18, 0.36, 0.54, 0.72];
    addPositionOffsetTrack(rTracks, hipsName, rTimes, [
        0, 0, 0,
        0, 0.08, 0,
        0, 0, 0,
        0, 0.08, 0,
        0, 0, 0
      ]);
    const qLean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.18);
    addRotationOffsetTrack(rTracks, spineName, rTimes, [
        qLean.x, qLean.y, qLean.z, qLean.w,
        qLean.x, qLean.y, qLean.z, qLean.w,
        qLean.x, qLean.y, qLean.z, qLean.w,
        qLean.x, qLean.y, qLean.z, qLean.w,
        qLean.x, qLean.y, qLean.z, qLean.w
      ]);

    const qRunLegF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.85);
    const qRunLegB = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.72);
    const qNeutral = new THREE.Quaternion();

    addRotationOffsetTrack(rTracks, leftUpLegName, rTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunLegF.x, qRunLegF.y, qRunLegF.z, qRunLegF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunLegB.x, qRunLegB.y, qRunLegB.z, qRunLegB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);
    addRotationOffsetTrack(rTracks, rightUpLegName, rTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunLegB.x, qRunLegB.y, qRunLegB.z, qRunLegB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunLegF.x, qRunLegF.y, qRunLegF.z, qRunLegF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);

    const qRunArmF = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.78);
    const qRunArmB = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.72);
    addRotationOffsetTrack(rTracks, leftArmName, rTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunArmB.x, qRunArmB.y, qRunArmB.z, qRunArmB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunArmF.x, qRunArmF.y, qRunArmF.z, qRunArmF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);
    addRotationOffsetTrack(rTracks, rightArmName, rTimes, [
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunArmF.x, qRunArmF.y, qRunArmF.z, qRunArmF.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w,
        qRunArmB.x, qRunArmB.y, qRunArmB.z, qRunArmB.w,
        qNeutral.x, qNeutral.y, qNeutral.z, qNeutral.w
      ]);

    clips.push(new THREE.AnimationClip('Run', 0.72, rTracks));
  }

  return clips;
};

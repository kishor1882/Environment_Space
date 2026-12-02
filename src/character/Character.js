import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SCENIC_WALK_CIRCUIT, findPath } from '../world/WaypointGraph.js';

/**
 * LivingCharacter:
 * Controls the 3D living character in the diorama world.
 * - Primary model: Skeleton Minion ("Larry" troop from Clash of Clans style) in GLB format with 95 animations.
 * - Robust procedural mesh fallback if GLB loading is delayed or fails.
 * - Handles smooth cross-faded animations across all 10 states:
 *   Idle, Walk, Turn, Sit, Stand, Work (typing at desk), Sleep (on bed with Zzz),
 *   Wake up, Eat (kitchen table), Play (cheering/dancing).
 */
export class LivingCharacter {
  constructor(scene) {
    this.scene = scene;
    this.currentWaypoint = 'bedroom_center';
    this.targetWaypoint = null;
    this.navigationQueue = [];

    this.walkSpeed = 3.2; // units per second
    this.rotationSpeed = 8.0;

    this.state = 'IDLE'; // IDLE, WALK, SIT, WORK, SLEEP, WAKE, EAT, PLAY
    this.activityLabel = 'Waking up';

    // Character root anchor
    this.root = new THREE.Group();
    this.root.name = 'character_root';
    this.root.position.set(-8.0, 0, -6.5);

    // Fallback procedural character group
    this.proceduralRoot = new THREE.Group();
    this.proceduralRoot.name = 'procedural_fallback';
    this.root.add(this.proceduralRoot);

    // GLTF character group
    this.gltfRoot = null;
    this.mixer = null;
    this.actions = {};
    this.currentAction = null;
    this.isGLTFLoaded = false;

    // Build fallback and accessories
    this.createProceduralMesh();
    this.createZzzParticles();
    this.createHandProps();

    scene.add(this.root);

    // Load Skeleton Minion GLB
    this.loadGLTFModel(`${import.meta.env.BASE_URL}models/Skeleton_Minion.glb`);
  }

  loadGLTFModel(url) {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;

        // Shadow configuration and materials
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        // Scale uniformly to match world furniture
        model.scale.set(0.95, 0.95, 0.95);

        // Center base onto ground (Y = 0)
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;

        this.gltfRoot = new THREE.Group();
        this.gltfRoot.name = 'skeleton_minion_model';
        this.gltfRoot.add(model);
        this.root.add(this.gltfRoot);

        // Animation Mixer setup
        this.mixer = new THREE.AnimationMixer(model);
        this.actions = {};

        gltf.animations.forEach((clip) => {
          this.actions[clip.name] = this.mixer.clipAction(clip);
        });

        this.isGLTFLoaded = true;
        // Hide procedural fallback
        this.proceduralRoot.visible = false;

        // Play initial animation matching current state
        this.playClipForState(this.state);
        console.log(`[LivingCharacter] Skeleton Minion loaded successfully with ${gltf.animations.length} animations.`);
      },
      undefined,
      (err) => {
        console.warn('[LivingCharacter] Failed to load GLTF model, retaining procedural fallback:', err);
        this.isGLTFLoaded = false;
        this.proceduralRoot.visible = true;
      }
    );
  }

  playClipForState(state) {
    if (!this.mixer || !this.isGLTFLoaded) return;

    let targetClipName = 'Idle';

    switch (state) {
      case 'WALK':
        targetClipName = 'Walking_A';
        break;
      case 'WORK':
        targetClipName = 'Sit_Chair_Idle';
        break;
      case 'SLEEP':
        targetClipName = 'Lie_Idle';
        break;
      case 'EAT':
      case 'SIT':
        targetClipName = 'Sit_Chair_Idle';
        break;
      case 'PLAY':
        targetClipName = 'Cheer';
        break;
      case 'WAKE':
        targetClipName = 'Lie_StandUp';
        break;
      case 'IDLE':
      default:
        targetClipName = 'Idle';
        break;
    }

    let nextAction = this.actions[targetClipName];
    // Fallback if clip name varies
    if (!nextAction) {
      const matchKey = Object.keys(this.actions).find((k) =>
        k.toLowerCase().includes(targetClipName.toLowerCase())
      );
      if (matchKey) nextAction = this.actions[matchKey];
    }

    if (nextAction && nextAction !== this.currentAction) {
      if (this.currentAction) {
        this.currentAction.fadeOut(0.25);
      }
      nextAction.reset().fadeIn(0.25).play();
      this.currentAction = nextAction;
    }
  }

  createProceduralMesh() {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

    // Hips / Pelvis
    this.hips = new THREE.Group();
    this.hips.position.y = 0.85;
    this.proceduralRoot.add(this.hips);

    const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.28), pantsMat);
    pelvisMesh.castShadow = true;
    this.hips.add(pelvisMesh);

    // Spine & Torso
    this.spine = new THREE.Group();
    this.spine.position.y = 0.12;
    this.hips.add(this.spine);

    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.3), shirtMat);
    torsoMesh.position.y = 0.24;
    torsoMesh.castShadow = true;
    this.spine.add(torsoMesh);

    // Neck & Head
    this.head = new THREE.Group();
    this.head.position.y = 0.54;
    this.spine.add(this.head);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.34), skinMat);
    headMesh.castShadow = true;
    this.head.add(headMesh);

    // Hair
    const hairMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.36), hairMat);
    hairMesh.position.y = 0.18;
    this.head.add(hairMesh);

    // Face details
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat);
    eyeL.position.set(-0.09, 0.02, 0.18);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat);
    eyeR.position.set(0.09, 0.02, 0.18);
    this.head.add(eyeL, eyeR);

    // Left Arm
    this.leftShoulder = new THREE.Group();
    this.leftShoulder.position.set(-0.31, 0.42, 0);
    this.spine.add(this.leftShoulder);

    const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), shirtMat);
    leftArmMesh.position.y = -0.18;
    leftArmMesh.castShadow = true;
    this.leftShoulder.add(leftArmMesh);

    this.leftHand = new THREE.Group();
    this.leftHand.position.y = -0.38;
    this.leftShoulder.add(this.leftHand);

    // Right Arm
    this.rightShoulder = new THREE.Group();
    this.rightShoulder.position.set(0.31, 0.42, 0);
    this.spine.add(this.rightShoulder);

    const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), shirtMat);
    rightArmMesh.position.y = -0.18;
    rightArmMesh.castShadow = true;
    this.rightShoulder.add(rightArmMesh);

    this.rightHand = new THREE.Group();
    this.rightHand.position.y = -0.38;
    this.rightShoulder.add(this.rightHand);

    // Left Leg
    this.leftHip = new THREE.Group();
    this.leftHip.position.set(-0.13, -0.08, 0);
    this.hips.add(this.leftHip);

    const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), pantsMat);
    leftLegMesh.position.y = -0.22;
    leftLegMesh.castShadow = true;
    this.leftHip.add(leftLegMesh);

    const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.26), shoeMat);
    leftFoot.position.set(0, -0.46, 0.05);
    leftFoot.castShadow = true;
    this.leftHip.add(leftFoot);

    // Right Leg
    this.rightHip = new THREE.Group();
    this.rightHip.position.set(0.13, -0.08, 0);
    this.hips.add(this.rightHip);

    const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.16), pantsMat);
    rightLegMesh.position.y = -0.22;
    rightLegMesh.castShadow = true;
    this.rightHip.add(rightLegMesh);

    const rightFoot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.26), shoeMat);
    rightFoot.position.set(0, -0.46, 0.05);
    rightFoot.castShadow = true;
    this.rightHip.add(rightFoot);
  }

  createHandProps() {
    this.coffeeCupProp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
    );
    this.coffeeCupProp.position.set(0.25, 0.5, 0.35);
    this.coffeeCupProp.visible = false;
    this.root.add(this.coffeeCupProp);
  }

  createZzzParticles() {
    this.zzzGroup = new THREE.Group();
    this.zzzParticles = [];

    for (let i = 0; i < 3; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#60a5fa';
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', 32, 32);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0 });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(0.4, 0.4, 0.4);

      this.zzzGroup.add(sprite);
      this.zzzParticles.push({
        sprite,
        offset: i * 1.2,
        baseY: 0
      });
    }

    this.zzzGroup.position.set(0, 1.2, 0);
    this.zzzGroup.visible = false;
    this.root.add(this.zzzGroup);
  }

  setWaypointImmediate(wpKey, waypointsMap) {
    if (!waypointsMap[wpKey]) return;
    this.currentWaypoint = wpKey;
    this.targetWaypoint = null;
    this.navigationQueue = [];

    const wp = waypointsMap[wpKey];
    this.root.position.copy(wp.pos);

    if (wp.anchor === 'bed') {
      this.root.position.y = 0.85;
      this.root.rotation.set(0, Math.PI / 2, 0);
    } else if (wp.anchor === 'desk_chair') {
      this.root.position.y = 0;
      this.root.rotation.set(0, 0, 0);
    } else if (wp.anchor === 'dining_chair') {
      this.root.position.y = 0;
      this.root.rotation.set(0, Math.PI, 0); // Face dining table towards -Z
    } else if (wp.anchor === 'sofa') {
      this.root.position.y = 0;
      this.root.rotation.set(0, 0, 0);
    } else {
      this.root.position.y = 0;
    }
  }

  startNavigationPath(pathKeys, finalActivity, waypointsMap) {
    if (!pathKeys || pathKeys.length <= 1) {
      this.transitionToActivity(finalActivity, waypointsMap);
      return;
    }

    // Reset bed elevation when standing up to walk
    this.root.position.y = 0;
    this.navigationQueue = pathKeys.slice(1);
    this.targetActivity = finalActivity;
    this.state = 'WALK';
    this.activityLabel = `Walking to ${finalActivity}...`;
    this.targetWaypoint = this.navigationQueue.shift();
    this.playClipForState('WALK');
  }

  transitionToActivity(activity, waypointsMap) {
    this.activityLabel = activity;
    this.targetActivity = activity;
    this.coffeeCupProp.visible = (activity === 'Eat');

    switch (activity) {
      case 'Sleep':
        this.state = 'SLEEP';
        this.activityLabel = 'Sleeping (Zzz)';
        this.root.position.y = 0.85;
        this.root.rotation.set(0, Math.PI / 2, 0);
        break;
      case 'Work':
        this.state = 'WORK';
        this.activityLabel = 'Working at Computer';
        this.root.position.y = 0;
        this.root.rotation.set(0, 0, 0);
        break;
      case 'Eat':
        this.state = 'EAT';
        this.activityLabel = 'Eating Meal';
        this.root.position.y = 0;
        this.root.rotation.set(0, Math.PI, 0); // Face table towards -Z
        break;
      case 'Play':
        this.state = 'PLAY';
        this.activityLabel = 'Playing & Celebrating';
        this.root.position.y = 0;
        break;
      case 'Home':
      case 'Relax':
        this.state = 'SIT';
        this.activityLabel = 'Relaxing on Sofa';
        this.root.position.y = 0;
        this.root.rotation.set(0, 0, 0);
        break;
      case 'Wake':
        this.state = 'WAKE';
        this.activityLabel = 'Waking up';
        this.root.position.y = 0;
        break;
      case 'Idle':
      default:
        this.state = 'IDLE';
        this.activityLabel = 'Idle';
        this.root.position.y = 0;
        break;
    }

    this.playClipForState(this.state);
  }

  continueScenicWalk(waypointsMap) {
    if (this.targetActivity !== 'Walk') return;
    this.walkCircuitIndex = ((this.walkCircuitIndex ?? 0) + 1) % SCENIC_WALK_CIRCUIT.length;
    const nextWp = SCENIC_WALK_CIRCUIT[this.walkCircuitIndex];
    const path = findPath(this.currentWaypoint, nextWp);
    if (path && path.length > 1) {
      this.navigationQueue = path.slice(1);
      this.targetWaypoint = this.navigationQueue.shift();
      this.state = 'WALK';
      this.activityLabel = 'Strolling outdoor path...';
      this.playClipForState('WALK');
    }
  }

  update(delta, time, waypointsMap) {
    // 1. Navigation along waypoints
    if (this.state === 'WALK' && this.targetWaypoint) {
      const targetPos = waypointsMap[this.targetWaypoint]?.pos;
      if (targetPos) {
        const dir = new THREE.Vector3().subVectors(targetPos, this.root.position);
        dir.y = 0;
        const dist = dir.length();

        if (dist > 0.08) {
          dir.normalize();
          this.root.position.addScaledVector(dir, this.walkSpeed * delta);

          // Smooth turning towards direction
          const targetAngle = Math.atan2(dir.x, dir.z);
          let currentAngle = this.root.rotation.y;
          let diff = (targetAngle - currentAngle) % (Math.PI * 2);
          if (diff < -Math.PI) diff += Math.PI * 2;
          if (diff > Math.PI) diff -= Math.PI * 2;
          this.root.rotation.y += diff * Math.min(1.0, this.rotationSpeed * delta);
        } else {
          // Arrived at current waypoint
          this.currentWaypoint = this.targetWaypoint;
          if (this.navigationQueue.length > 0) {
            this.targetWaypoint = this.navigationQueue.shift();
          } else {
            this.targetWaypoint = null;
            if (this.targetActivity === 'Walk') {
              this.continueScenicWalk(waypointsMap);
            } else {
              this.transitionToActivity(this.targetActivity, waypointsMap);
            }
          }
        }
      }
    }

    // 2. Animation updates
    if (this.isGLTFLoaded && this.mixer) {
      this.mixer.update(delta);

      // Zzz floating particles during sleep
      const isSleeping = (this.state === 'SLEEP');
      this.zzzGroup.visible = isSleeping;
      if (isSleeping) {
        this.zzzParticles.forEach((p) => {
          const loop = (time * 1.5 + p.offset) % 3.0;
          p.sprite.position.y = 0.8 + loop * 0.4;
          p.sprite.position.x = Math.sin(time * 2 + p.offset) * 0.15;
          p.sprite.material.opacity = Math.sin((loop / 3.0) * Math.PI) * 0.9;
        });
      }
    } else {
      // Fallback procedural animation layer
      this.animateProcedural(time, delta);
    }
  }

  animateProcedural(t, delta) {
    const isSleeping = (this.state === 'SLEEP');
    this.zzzGroup.visible = isSleeping;

    if (isSleeping) {
      this.zzzParticles.forEach(p => {
        const loop = (t * 1.5 + p.offset) % 3.0;
        p.sprite.position.y = 0.8 + loop * 0.4;
        p.sprite.position.x = Math.sin(t * 2 + p.offset) * 0.15;
        p.sprite.material.opacity = Math.sin((loop / 3.0) * Math.PI) * 0.9;
      });

      this.root.position.y = 0.85;
      this.hips.position.set(0, 0, 0);
      this.hips.rotation.set(-Math.PI / 2, 0, 0);
      this.spine.rotation.set(0, 0, 0);
      this.head.rotation.set(0, 0, 0);
      return;
    }

    this.root.position.y = 0;
    this.spine.scale.set(1, 1, 1);

    if (this.state === 'WALK') {
      const walkFreq = 8.5;
      const legSwing = Math.sin(t * walkFreq) * 0.65;
      const armSwing = Math.sin(t * walkFreq) * 0.6;
      const hipBounce = Math.abs(Math.sin(t * walkFreq)) * 0.06;

      this.hips.position.set(0, 0.85 + hipBounce, 0);
      this.hips.rotation.set(0, 0, 0);
      this.spine.rotation.set(0.08, 0, Math.sin(t * walkFreq) * 0.04);
      this.head.rotation.set(-0.05, 0, 0);

      this.leftHip.rotation.set(legSwing, 0, 0);
      this.rightHip.rotation.set(-legSwing, 0, 0);
      this.leftShoulder.rotation.set(-armSwing, 0, 0);
      this.rightShoulder.rotation.set(armSwing, 0, 0);

    } else if (this.state === 'SIT' || this.state === 'WORK' || this.state === 'EAT') {
      this.hips.position.set(0, 0.52, 0);
      this.hips.rotation.set(0, 0, 0);
      this.leftHip.rotation.set(-Math.PI / 2, 0, -0.05);
      this.rightHip.rotation.set(-Math.PI / 2, 0, 0.05);

      if (this.state === 'WORK') {
        this.spine.rotation.set(0.12, 0, 0);
        this.head.rotation.set(-0.15 + Math.sin(t * 2) * 0.04, 0, 0);
        const typeOscL = Math.sin(t * 18) * 0.12;
        const typeOscR = Math.sin(t * 18 + 1.5) * 0.12;
        this.leftShoulder.rotation.set(-1.1 + typeOscL, 0.2, -0.1);
        this.rightShoulder.rotation.set(-1.1 + typeOscR, -0.2, 0.1);
      } else {
        this.spine.rotation.set(-0.05, 0, 0);
        this.head.rotation.set(0, 0, 0);
        this.leftShoulder.rotation.set(-0.35, 0.1, 0);
        this.rightShoulder.rotation.set(-0.35, -0.1, 0);
      }
    } else if (this.state === 'PLAY') {
      const jump = Math.abs(Math.sin(t * 5)) * 0.25;
      this.hips.position.set(0, 0.85 + jump, 0);
      this.hips.rotation.set(0, 0, 0);
      const waveL = Math.sin(t * 8) * 0.4;
      const waveR = Math.cos(t * 8) * 0.4;
      this.leftShoulder.rotation.set(-2.4 + waveL, 0, -0.4);
      this.rightShoulder.rotation.set(-2.4 + waveR, 0, 0.4);
    } else {
      // IDLE
      const breath = Math.sin(t * 2.2) * 0.02;
      this.hips.position.set(0, 0.85, 0);
      this.spine.rotation.set(breath, 0, 0);
      this.head.rotation.set(-breath * 0.5, Math.sin(t * 0.8) * 0.08, 0);
      this.leftShoulder.rotation.set(0.05, 0, 0.08);
      this.rightShoulder.rotation.set(0.05, 0, -0.08);
    }
  }
}

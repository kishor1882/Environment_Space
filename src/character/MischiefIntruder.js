import * as THREE from 'three';

/**
 * Mischief Intruder ("Whiskers"):
 * Autonomous low-poly mischievous orange cat that explores the diorama,
 * sneaks into the kitchen, takes naps on the sofa, splashes in the garden pond,
 * and reacts when clicked or approached!
 */
export class MischiefIntruder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'MischiefIntruder';

    // State
    this.currentWaypoint = 'garden_pond';
    this.targetWaypoint = 'kitchen_sneak';
    this.state = 'WANDER'; // 'WANDER', 'NAP', 'DRINK', 'STARTLED'
    this.speed = 1.6;
    this.timer = 0;
    this.stateDuration = 8.0;

    // Waypoints the intruder autonomously roams between
    this.patrolTargets = [
      { id: 'fountain_sip', pos: new THREE.Vector3(11.2, 0, 7.6), action: 'DRINK', duration: 7 },
      { id: 'kitchen_sneak', pos: new THREE.Vector3(3.8, 0, -5.2), action: 'SNIFF', duration: 8 },
      { id: 'sofa_nap', pos: new THREE.Vector3(-1.0, 0, -1.2), action: 'NAP', duration: 12 },
      { id: 'desk_curious', pos: new THREE.Vector3(8.2, 0, 1.2), action: 'WANDER', duration: 6 },
      { id: 'gazebo_perch', pos: new THREE.Vector3(-6.2, 0, 8.8), action: 'NAP', duration: 10 },
      { id: 'flower_sniff', pos: new THREE.Vector3(12.8, 0, 4.8), action: 'SNIFF', duration: 6 },
      { id: 'patio_sun', pos: new THREE.Vector3(1.0, 0, 5.5), action: 'WANDER', duration: 8 }
    ];

    this.buildCatMesh();
    this.scene.add(this.root);

    // Initial position
    this.root.position.copy(this.patrolTargets[0].pos);
  }

  buildCatMesh() {
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.8 }); // Calico orange
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x84cc16 }); // Glowing emerald eyes

    // Scale down to cute realistic cat size
    const catScale = 0.55;
    this.catBody = new THREE.Group();
    this.catBody.scale.set(catScale, catScale, catScale);
    this.root.add(this.catBody);

    // Torso
    const bodyGeo = new THREE.BoxGeometry(0.45, 0.4, 0.8);
    const body = new THREE.Mesh(bodyGeo, orangeMat);
    body.position.y = 0.42;
    body.castShadow = true;
    this.catBody.add(body);

    // White chest bib
    const chestGeo = new THREE.BoxGeometry(0.35, 0.32, 0.25);
    const chest = new THREE.Mesh(chestGeo, whiteMat);
    chest.position.set(0, 0.4, 0.32);
    this.catBody.add(chest);

    // Head
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.68, 0.45);

    const headGeo = new THREE.BoxGeometry(0.38, 0.32, 0.36);
    const head = new THREE.Mesh(headGeo, orangeMat);
    head.castShadow = true;
    this.headGroup.add(head);

    // Ears
    const earGeo = new THREE.ConeGeometry(0.1, 0.16, 4);
    const earL = new THREE.Mesh(earGeo, orangeMat);
    earL.position.set(0.12, 0.24, 0);
    earL.rotation.z = -0.2;
    const earR = new THREE.Mesh(earGeo, orangeMat);
    earR.position.set(-0.12, 0.24, 0);
    earR.rotation.z = 0.2;
    this.headGroup.add(earL, earR);

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(0.1, 0.05, 0.19);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(-0.1, 0.05, 0.19);
    this.headGroup.add(eyeL, eyeR);

    // Nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.04, 3), pinkMat);
    nose.position.set(0, -0.02, 0.19);
    nose.rotation.x = Math.PI / 2;
    this.headGroup.add(nose);

    this.catBody.add(this.headGroup);

    // 4 Animated Legs
    const legGeo = new THREE.BoxGeometry(0.11, 0.32, 0.11);
    this.legFL = new THREE.Mesh(legGeo, whiteMat);
    this.legFL.position.set(0.16, 0.16, 0.26);
    this.legFR = new THREE.Mesh(legGeo, whiteMat);
    this.legFR.position.set(-0.16, 0.16, 0.26);

    this.legBL = new THREE.Mesh(legGeo, orangeMat);
    this.legBL.position.set(0.16, 0.16, -0.26);
    this.legBR = new THREE.Mesh(legGeo, orangeMat);
    this.legBR.position.set(-0.16, 0.16, -0.26);

    this.catBody.add(this.legFL, this.legFR, this.legBL, this.legBR);

    // Animated Swishing Tail
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, 0.48, -0.4);
    const tailGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.55, 6);
    tailGeo.rotateX(Math.PI / 3);
    const tail = new THREE.Mesh(tailGeo, orangeMat);
    tail.position.set(0, 0.2, -0.15);
    this.tailGroup.add(tail);
    this.catBody.add(this.tailGroup);

    // Tag for 3D Raycasting & Interaction
    body.userData = {
      interactive: true,
      id: 'intruder_cat',
      name: 'Whiskers the Cat',
      tooltip: '🐾 Pet Whiskers',
      action: 'pet_cat'
    };
  }

  onInteract() {
    // Startled jump and cheer!
    this.state = 'STARTLED';
    this.timer = 0;
    this.root.position.y = 0.6;
    return 'Meow! 🐾 Whiskers did a backflip!';
  }

  update(delta, elapsedTime) {
    this.timer += delta;

    // State machine
    if (this.state === 'STARTLED') {
      this.catBody.rotation.y += delta * 12;
      this.root.position.y = Math.max(0, this.root.position.y - delta * 1.8);
      if (this.timer > 0.8) {
        this.root.position.y = 0;
        this.catBody.rotation.y = 0;
        this.pickNextDestination();
      }
      return;
    }

    if (this.state === 'NAP') {
      // Gentle breathing animation
      this.catBody.scale.y = 0.55 + Math.sin(elapsedTime * 2) * 0.03;
      this.tailGroup.rotation.y = Math.sin(elapsedTime * 1.2) * 0.25;
      if (this.timer >= this.stateDuration) {
        this.pickNextDestination();
      }
      return;
    }

    if (this.state === 'DRINK' || this.state === 'SNIFF') {
      // Head bobbing down
      this.headGroup.position.y = 0.52 + Math.sin(elapsedTime * 4) * 0.05;
      this.tailGroup.rotation.y = Math.sin(elapsedTime * 3) * 0.4;
      if (this.timer >= this.stateDuration) {
        this.pickNextDestination();
      }
      return;
    }

    // WANDER / WALK STATE
    const target = this.currentTarget;
    if (!target) {
      this.pickNextDestination();
      return;
    }

    const curPos = this.root.position;
    const dest = target.pos;
    const dx = dest.x - curPos.x;
    const dz = dest.z - curPos.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.25) {
      // Reached destination! Enter target's specific action (Nap, Drink, Sniff)
      this.state = target.action || 'NAP';
      this.timer = 0;
      this.stateDuration = target.duration || 8;
      // Reset legs
      this.legFL.rotation.x = 0;
      this.legFR.rotation.x = 0;
      this.legBL.rotation.x = 0;
      this.legBR.rotation.x = 0;
      return;
    }

    // Move toward target
    const step = Math.min(this.speed * delta, dist);
    curPos.x += (dx / dist) * step;
    curPos.z += (dz / dist) * step;

    // Face movement direction
    const angle = Math.atan2(dx, dz);
    this.root.rotation.y = angle;

    // Walk cycle animation (alternating legs)
    const walkPhase = elapsedTime * 8;
    this.legFL.rotation.x = Math.sin(walkPhase) * 0.6;
    this.legBR.rotation.x = Math.sin(walkPhase) * 0.6;
    this.legFR.rotation.x = -Math.sin(walkPhase) * 0.6;
    this.legBL.rotation.x = -Math.sin(walkPhase) * 0.6;

    // Swishing tail
    this.tailGroup.rotation.y = Math.sin(elapsedTime * 4) * 0.5;
  }

  pickNextDestination() {
    this.state = 'WANDER';
    this.timer = 0;

    // Pick random target different from current
    const available = this.patrolTargets.filter(t => t.id !== this.currentTarget?.id);
    this.currentTarget = available[Math.floor(Math.random() * available.length)];
  }
}

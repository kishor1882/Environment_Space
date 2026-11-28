import * as THREE from 'three';

/**
 * MicroEvents Manager:
 * Handles random, lively, out-of-the-box entertainment events:
 * 1. Drone Airdrop: Delivery drone descends, drops a parachute mystery box, and flies away!
 * 2. Shooting Star: Streaks across the night sky with a sparkling trail.
 * 3. 3D Disco Party Mode: Lowering mirrored disco ball, sweeping laser lights, and confetti bursts!
 */
export class MicroEventsManager {
  constructor(scene) {
    this.scene = scene;
    this.isDiscoActive = false;

    // Containers
    this.eventsGroup = new THREE.Group();
    this.eventsGroup.name = 'MicroEvents';
    this.scene.add(this.eventsGroup);

    // 1. Build Drone Airdrop System
    this.buildDrone();

    // 2. Build Shooting Star System
    this.buildShootingStar();

    // 3. Build 3D Disco Party System
    this.buildDiscoSystem();

    // Timers
    this.nextDroneTime = 45; // first delivery in 45s
    this.nextStarTime = 25; // first shooting star in 25s
  }

  // ==========================================
  // 1. DRONE AIRDROP SYSTEM
  // ==========================================
  buildDrone() {
    this.drone = new THREE.Group();
    this.drone.position.set(1.0, -50, 4.5); // hidden initially
    this.droneState = 'IDLE'; // 'DESCENDING', 'DROPPING', 'ASCENDING', 'IDLE'
    this.droneRotorAngle = 0;

    const droneMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 });
    const rotorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5 });
    const lightRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const lightGreen = new THREE.MeshBasicMaterial({ color: 0x22c55e });

    // Chassis
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.7), droneMat);
    body.castShadow = true;
    this.drone.add(body);

    // 4 Arms & Rotors
    this.rotors = [];
    const armPositions = [
      [0.45, 0.45],
      [-0.45, 0.45],
      [0.45, -0.45],
      [-0.45, -0.45]
    ];

    armPositions.forEach(([ax, az], i) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.6), droneMat);
      arm.position.set(ax * 0.6, 0, az * 0.6);
      arm.rotation.y = Math.atan2(ax, az);
      this.drone.add(arm);

      // Motor Pod
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), droneMat);
      pod.position.set(ax, 0.06, az);
      this.drone.add(pod);

      // Rotor Blades
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.015, 0.06), rotorMat);
      blade.position.set(ax, 0.14, az);
      this.drone.add(blade);
      this.rotors.push(blade);

      // Nav Light
      const navLight = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), i % 2 === 0 ? lightGreen : lightRed);
      navLight.position.set(ax, -0.04, az);
      this.drone.add(navLight);
    });

    // Mystery Package
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 });
    this.parcel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), boxMat);
    this.parcel.position.set(0, -0.3, 0);
    this.drone.add(this.parcel);

    // Parachute (attached on parcel)
    const chuteMat = new THREE.MeshStandardMaterial({ color: 0xec4899, side: THREE.DoubleSide });
    this.parachute = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), chuteMat);
    this.parachute.position.set(0, 0.5, 0);
    this.parachute.rotation.x = Math.PI;
    this.drone.add(this.parachute);

    this.eventsGroup.add(this.drone);
  }

  triggerDroneDelivery() {
    if (this.droneState !== 'IDLE') return;
    this.droneState = 'DESCENDING';
    this.drone.position.set(1.0, 18.0, 4.5);
    this.parcel.visible = true;
    this.parachute.visible = true;
    return '📦 Drone incoming with a mystery package!';
  }

  // ==========================================
  // 2. SHOOTING STAR SYSTEM
  // ==========================================
  buildShootingStar() {
    this.starActive = false;
    this.starProgress = 0;

    const starGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.starMesh = new THREE.Mesh(starGeo, starMat);
    this.starMesh.visible = false;
    this.eventsGroup.add(this.starMesh);

    // Sparkling Trail
    this.starTrailGeo = new THREE.BufferGeometry();
    const trailPositions = new Float32Array(30 * 3);
    this.starTrailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    this.starTrailMat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.28,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    this.starTrail = new THREE.Points(this.starTrailGeo, this.starTrailMat);
    this.starTrail.visible = false;
    this.eventsGroup.add(this.starTrail);
  }

  triggerShootingStar() {
    this.starActive = true;
    this.starProgress = 0;
    this.starStart = new THREE.Vector3(-18, 22, -15);
    this.starEnd = new THREE.Vector3(16, 8, 12);
    this.starMesh.visible = true;
    this.starTrail.visible = true;
    return '⭐ Look up! A shooting star over Thoothukudi!';
  }

  // ==========================================
  // 3. 3D DISCO / PARTY SYSTEM
  // ==========================================
  buildDiscoSystem() {
    this.discoGroup = new THREE.Group();
    this.discoGroup.position.set(-1.5, 5.0, 0); // above living room ceiling
    this.discoGroup.visible = false;

    // Mirrored Faceted Disco Ball
    const ballGeo = new THREE.IcosahedronGeometry(0.45, 2);
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.95,
      roughness: 0.1,
      flatShading: true
    });
    this.discoBall = new THREE.Mesh(ballGeo, ballMat);
    this.discoGroup.add(this.discoBall);

    // Hanging Wire
    const wireGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.2, 4);
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    wire.position.y = 0.65;
    this.discoGroup.add(wire);

    // Rotating Party Spotlights
    this.discoLights = [];
    const colors = [0xff0055, 0x00ffcc, 0xffcc00, 0xaa00ff];
    colors.forEach((col, i) => {
      const spot = new THREE.SpotLight(col, 0, 14, Math.PI / 4, 0.5, 1);
      spot.position.set(-1.5, 2.5, 0);
      spot.castShadow = false;
      this.eventsGroup.add(spot);
      this.eventsGroup.add(spot.target);
      this.discoLights.push({ spot, col, angleOffset: (i * Math.PI) / 2 });
    });

    // Confetti System
    this.confettiCount = 120;
    const confettiGeo = new THREE.BufferGeometry();
    const confPositions = new Float32Array(this.confettiCount * 3);
    const confColors = new Float32Array(this.confettiCount * 3);
    this.confettiVelocities = [];

    const palette = [
      new THREE.Color(0xff0055),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xfacc15),
      new THREE.Color(0xa855f7),
      new THREE.Color(0x4ade80)
    ];

    for (let i = 0; i < this.confettiCount; i++) {
      confPositions[i * 3] = -1.5 + (Math.random() - 0.5) * 4.5;
      confPositions[i * 3 + 1] = 0.5 + Math.random() * 3.0;
      confPositions[i * 3 + 2] = 0 + (Math.random() - 0.5) * 4.5;

      const c = palette[i % palette.length];
      confColors[i * 3] = c.r;
      confColors[i * 3 + 1] = c.g;
      confColors[i * 3 + 2] = c.b;

      this.confettiVelocities.push({
        y: 0.8 + Math.random() * 1.5,
        drift: Math.random() * 2
      });
    }

    confettiGeo.setAttribute('position', new THREE.BufferAttribute(confPositions, 3));
    confettiGeo.setAttribute('color', new THREE.BufferAttribute(confColors, 3));

    this.confettiPoints = new THREE.Points(
      confettiGeo,
      new THREE.PointsMaterial({
        size: 0.16,
        vertexColors: true,
        transparent: true,
        opacity: 0.9
      })
    );
    this.confettiPoints.visible = false;
    this.eventsGroup.add(this.confettiPoints);

    this.eventsGroup.add(this.discoGroup);
  }

  toggleDiscoMode() {
    this.isDiscoActive = !this.isDiscoActive;
    this.discoGroup.visible = this.isDiscoActive;
    this.confettiPoints.visible = this.isDiscoActive;

    this.discoLights.forEach(({ spot }) => {
      spot.intensity = this.isDiscoActive ? 3.5 : 0;
    });

    return this.isDiscoActive
      ? '🪩 DISCO PARTY MODE ACTIVATED!'
      : 'Party ended. Back to cozy diorama vibes.';
  }

  // ==========================================
  // ANIMATION LOOP
  // ==========================================
  update(delta, elapsedTime, totalMinutes) {
    // 1. Drone animation
    if (this.droneState !== 'IDLE') {
      this.droneRotorAngle += delta * 45;
      this.rotors.forEach(r => (r.rotation.y = this.droneRotorAngle));

      if (this.droneState === 'DESCENDING') {
        this.drone.position.y -= delta * 4.5;
        if (this.drone.position.y <= 0.6) {
          this.drone.position.y = 0.6;
          this.droneState = 'DROPPING';
          this.dropTimer = 0;
        }
      } else if (this.droneState === 'DROPPING') {
        this.dropTimer += delta;
        if (this.dropTimer > 1.2) {
          this.droneState = 'ASCENDING';
          this.parcel.visible = false;
          this.parachute.visible = false;
        }
      } else if (this.droneState === 'ASCENDING') {
        this.drone.position.y += delta * 6.0;
        this.drone.position.x += delta * 3.0;
        if (this.drone.position.y > 22.0) {
          this.droneState = 'IDLE';
          this.drone.position.set(1.0, -50, 4.5);
        }
      }
    } else {
      // Auto timer for drone delivery
      this.nextDroneTime -= delta;
      if (this.nextDroneTime <= 0) {
        this.triggerDroneDelivery();
        this.nextDroneTime = 120 + Math.random() * 90; // every 2-3 mins
      }
    }

    // 2. Shooting Star animation
    if (this.starActive) {
      this.starProgress += delta * 1.8;
      if (this.starProgress >= 1.0) {
        this.starActive = false;
        this.starMesh.visible = false;
        this.starTrail.visible = false;
      } else {
        const cur = new THREE.Vector3().lerpVectors(this.starStart, this.starEnd, this.starProgress);
        this.starMesh.position.copy(cur);

        // Update trail particles
        const pos = this.starTrailGeo.attributes.position.array;
        for (let i = 0; i < 30; i++) {
          const lag = (i / 30) * 0.15;
          const p = Math.max(0, this.starProgress - lag);
          const trailPos = new THREE.Vector3().lerpVectors(this.starStart, this.starEnd, p);
          pos[i * 3] = trailPos.x + (Math.random() - 0.5) * 0.2;
          pos[i * 3 + 1] = trailPos.y + (Math.random() - 0.5) * 0.2;
          pos[i * 3 + 2] = trailPos.z + (Math.random() - 0.5) * 0.2;
        }
        this.starTrailGeo.attributes.position.needsUpdate = true;
      }
    } else {
      // Check night time for shooting stars
      const isNight = totalMinutes >= 1080 || totalMinutes < 360;
      if (isNight) {
        this.nextStarTime -= delta;
        if (this.nextStarTime <= 0) {
          this.triggerShootingStar();
          this.nextStarTime = 40 + Math.random() * 45;
        }
      }
    }

    // 3. Disco Party Animation
    if (this.isDiscoActive) {
      // Lower ball down to y: 2.1
      this.discoGroup.position.y = THREE.MathUtils.lerp(this.discoGroup.position.y, 2.1, 0.05);
      this.discoBall.rotation.y += delta * 2.2;
      this.discoBall.rotation.x = Math.sin(elapsedTime * 2) * 0.1;

      // Sweeping colorful laser spotlights
      this.discoLights.forEach(({ spot, angleOffset }, i) => {
        const angle = elapsedTime * 3.5 + angleOffset;
        const targetX = -1.5 + Math.cos(angle) * 3.5;
        const targetZ = Math.sin(angle) * 3.5;
        spot.target.position.set(targetX, 0, targetZ);
        spot.target.updateMatrixWorld();
      });

      // Confetti floating & fluttering down
      const confPos = this.confettiPoints.geometry.attributes.position.array;
      for (let i = 0; i < this.confettiCount; i++) {
        const idx = i * 3;
        confPos[idx + 1] -= this.confettiVelocities[i].y * delta;
        confPos[idx] += Math.sin(elapsedTime * 3 + i) * 0.02;

        if (confPos[idx + 1] <= 0.1) {
          confPos[idx + 1] = 2.8;
          confPos[idx] = -1.5 + (Math.random() - 0.5) * 4.5;
          confPos[idx + 2] = (Math.random() - 0.5) * 4.5;
        }
      }
      this.confettiPoints.geometry.attributes.position.needsUpdate = true;
    } else {
      // Raise disco ball back up into ceiling
      this.discoGroup.position.y = THREE.MathUtils.lerp(this.discoGroup.position.y, 5.0, 0.1);
    }
  }
}

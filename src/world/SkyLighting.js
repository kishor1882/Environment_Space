import * as THREE from 'three';

/**
 * Dynamic Sky & Time-of-Day Lighting Manager:
 * Handles 4 distinct environmental lighting phases:
 * - Morning (06:00 - 11:59): Warm golden sunrise, soft mist, low angle sun.
 * - Afternoon (12:00 - 16:59): Crisp white daylight, sharp shadows, high sun.
 * - Evening (17:00 - 20:59): Vibrant orange/violet sunset dusk, long shadows.
 * - Night (21:00 - 05:59): Midnight blue sky, cool moonlight, interior & outdoor lamps on.
 */
export class SkyLightingManager {
  constructor(scene) {
    this.scene = scene;

    // Ambient light for base visibility
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(this.ambientLight);

    // Hemisphere light for ground vs sky bounce
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
    this.hemiLight.position.set(0, 20, 0);
    this.scene.add(this.hemiLight);

    // Directional light representing Sun or Moon
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 40;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 16;
    this.sunLight.shadow.camera.top = 16;
    this.sunLight.shadow.camera.bottom = -16;
    this.sunLight.shadow.bias = -0.001;
    this.scene.add(this.sunLight);

    // Background Sky Sphere
    const skyGeo = new THREE.SphereGeometry(45, 32, 16);
    this.skyMat = new THREE.MeshBasicMaterial({
      color: 0x87ceeb,
      side: THREE.BackSide
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.scene.add(this.skyMesh);

    // Fog for depth
    this.scene.fog = new THREE.FogExp2(0xdbeafe, 0.012);
  }

  updateTime(hours, minutes, interactiveLights = []) {
    const totalMinutes = hours * 60 + minutes;

    // Sun trajectory calculation (orbital arc across the day)
    // 06:00 = east horizon, 12:00 = zenith overhead, 18:00 = west horizon, 00:00 = under earth
    const angle = ((totalMinutes - 360) / (24 * 60)) * Math.PI * 2;
    const sunX = Math.cos(angle) * 22;
    const sunY = Math.sin(angle) * 18;
    const sunZ = Math.sin(angle * 0.5) * 8;

    this.sunLight.position.set(sunX, Math.max(sunY, -4), sunZ);

    if (totalMinutes >= 360 && totalMinutes < 720) {
      // MORNING (06:00 - 11:59)
      const progress = (totalMinutes - 360) / 360; // 0 to 1
      const skyColor = new THREE.Color(0xffb77d).lerp(new THREE.Color(0x93c5fd), progress);
      const sunColor = new THREE.Color(0xffe4b5).lerp(new THREE.Color(0xfff7ed), progress);

      this.skyMat.color.copy(skyColor);
      this.scene.background = skyColor;
      this.scene.fog.color.copy(skyColor);

      this.sunLight.color.copy(sunColor);
      this.sunLight.intensity = 0.9 + progress * 0.5;

      this.ambientLight.color.setHex(0xffedd5);
      this.ambientLight.intensity = 0.55 + progress * 0.2;

      this.hemiLight.color.setHex(0xffedd5);
      this.hemiLight.groundColor.setHex(0x52525b);

      // Night/evening lamps off or dimmed
      interactiveLights.forEach(({ light }) => {
        light.intensity = 0;
      });

    } else if (totalMinutes >= 720 && totalMinutes < 1020) {
      // AFTERNOON (12:00 - 16:59)
      const skyColor = new THREE.Color(0x60a5fa);
      this.skyMat.color.copy(skyColor);
      this.scene.background = skyColor;
      this.scene.fog.color.copy(skyColor);

      this.sunLight.color.setHex(0xffffff);
      this.sunLight.intensity = 1.4;

      this.ambientLight.color.setHex(0xffffff);
      this.ambientLight.intensity = 0.75;

      this.hemiLight.color.setHex(0xe0f2fe);
      this.hemiLight.groundColor.setHex(0x71717a);

      interactiveLights.forEach(({ light }) => {
        light.intensity = 0;
      });

    } else if (totalMinutes >= 1020 && totalMinutes < 1260) {
      // EVENING / SUNSET (17:00 - 20:59)
      const progress = (totalMinutes - 1020) / 240; // 0 to 1
      const skyColor = new THREE.Color(0xf97316).lerp(new THREE.Color(0x4c1d95), progress);
      const sunColor = new THREE.Color(0xff6b4a).lerp(new THREE.Color(0xec4899), progress);

      this.skyMat.color.copy(skyColor);
      this.scene.background = skyColor;
      this.scene.fog.color.copy(skyColor);

      this.sunLight.color.copy(sunColor);
      this.sunLight.intensity = 0.8 * (1 - progress * 0.5);

      this.ambientLight.color.setHex(0xfdba74);
      this.ambientLight.intensity = 0.5 - progress * 0.25;

      // Indoor and outdoor lights start turning on as evening deepens
      interactiveLights.forEach(({ light, targetIntensity }) => {
        light.intensity = targetIntensity * progress;
      });

    } else {
      // NIGHT (21:00 - 05:59)
      const skyColor = new THREE.Color(0x0a0e1a);
      this.skyMat.color.copy(skyColor);
      this.scene.background = skyColor;
      this.scene.fog.color.copy(skyColor);

      // Pale moonlight from above
      this.sunLight.color.setHex(0x93c5fd);
      this.sunLight.position.set(-8, 14, -6);
      this.sunLight.intensity = 0.28;

      this.ambientLight.color.setHex(0x1e1b4b);
      this.ambientLight.intensity = 0.22;

      this.hemiLight.color.setHex(0x1e1b4b);
      this.hemiLight.groundColor.setHex(0x09090b);

      // Indoor and street lamps fully illuminate!
      interactiveLights.forEach(({ light, targetIntensity }) => {
        light.intensity = targetIntensity;
      });
    }
  }
}

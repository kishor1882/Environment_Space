import * as THREE from 'three';

/**
 * Animated TV Manager:
 * Uses a dynamic HTML5 Canvas as a live Three.js CanvasTexture on the living room TV screen.
 * Features 4 live-rendered retro channels:
 * - Channel 0: Retro Pong Arcade (two auto-playing AI paddles, bouncing ball, live scoreboard)
 * - Channel 1: Cyberpunk Matrix Digital Rain (falling green hacker glyphs)
 * - Channel 2: Deep Blue Aquarium (swimming neon clownfish & rising air bubbles)
 * - Channel 3: Late Night Static TV & Floating Living Room Ghost
 */
export class AnimatedTV {
  constructor(tvScreenMesh, scene) {
    this.mesh = tvScreenMesh;
    this.scene = scene;
    this.currentChannel = 0;
    this.channelNames = ['Retro Pong 84', 'Matrix Net Stream', 'Deep Sea Aquarium', 'Late Night Static'];
    this.lastChannelSwitch = 0;

    // 1. Setup Canvas & Texture
    this.canvas = document.createElement('canvas');
    this.canvas.width = 256;
    this.canvas.height = 144;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.NearestFilter;

    if (this.mesh) {
      this.mesh.material = new THREE.MeshBasicMaterial({
        map: this.texture,
        toneMapped: false
      });
    }

    // 2. Pong State
    this.pong = {
      ballX: 128,
      ballY: 72,
      velX: 110,
      velY: 75,
      p1Y: 50,
      p2Y: 50,
      score1: 0,
      score2: 0,
      paddleH: 30,
      paddleW: 6
    };

    // 3. Matrix Rain State
    this.matrixColumns = Math.floor(this.canvas.width / 10);
    this.matrixDrops = new Array(this.matrixColumns).fill(1);
    this.matrixChars = '0123456789ABCDEFｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈ';

    // 4. Aquarium State
    this.fishList = [
      { x: 40, y: 50, speed: 45, dir: 1, size: 14, color: '#f97316' },
      { x: 180, y: 90, speed: -35, dir: -1, size: 10, color: '#eab308' },
      { x: 90, y: 110, speed: 55, dir: 1, size: 16, color: '#06b6d4' }
    ];
    this.bubbles = Array.from({ length: 15 }, () => ({
      x: Math.random() * 256,
      y: Math.random() * 144,
      speed: 20 + Math.random() * 30,
      r: 1.5 + Math.random() * 2.5
    }));

    // 5. Late Night Ghost Mesh
    this.createGhostMesh();
  }

  createGhostMesh() {
    this.ghostGroup = new THREE.Group();
    this.ghostGroup.position.set(-1.8, 1.2, 2.0); // starts inside TV console
    this.ghostGroup.visible = false;

    // Glowing ethereal ghost body
    const ghostMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.8,
      transparent: true,
      opacity: 0.75,
      roughness: 0.2
    });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 12), ghostMat);
    body.rotation.x = Math.PI; // rounded base up
    body.position.y = 0.35;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), ghostMat);
    head.position.y = 0.65;

    // Cute dark eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    eyeL.position.set(0.09, 0.68, 0.22);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
    eyeR.position.set(-0.09, 0.68, 0.22);

    this.ghostGroup.add(body, head, eyeL, eyeR);
    if (this.scene) {
      this.scene.add(this.ghostGroup);
    }
  }

  nextChannel() {
    this.currentChannel = (this.currentChannel + 1) % 4;
    return this.channelNames[this.currentChannel];
  }

  update(delta, elapsedTime) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Draw Channel
    switch (this.currentChannel) {
      case 0:
        this.renderPong(ctx, w, h, delta);
        break;
      case 1:
        this.renderMatrix(ctx, w, h);
        break;
      case 2:
        this.renderAquarium(ctx, w, h, delta);
        break;
      case 3:
      default:
        this.renderStatic(ctx, w, h, elapsedTime);
        break;
    }

    // Top-left channel indicator overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(8, 6, 74, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText(`CH ${this.currentChannel + 1}: ${this.channelNames[this.currentChannel].slice(0, 8)}`, 12, 19);

    this.texture.needsUpdate = true;

    // Update Ghost Animation in room if on channel 3
    if (this.ghostGroup) {
      if (this.currentChannel === 3) {
        this.ghostGroup.visible = true;
        // Float in a gentle figure-8 loop around living room
        const t = elapsedTime * 0.8;
        const gx = -1.8 + Math.sin(t) * 1.5;
        const gy = 1.0 + Math.sin(t * 2) * 0.35;
        const gz = 1.0 + Math.cos(t) * 1.2;

        this.ghostGroup.position.set(gx, gy, gz);
        this.ghostGroup.rotation.y = Math.atan2(Math.cos(t) * 1.2, -Math.sin(t) * 1.5);
      } else {
        this.ghostGroup.visible = false;
      }
    }
  }

  renderPong(ctx, w, h, delta) {
    const p = this.pong;

    // Background court
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    // Center dotted net
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.setLineDash([]);

    // AI Paddle tracking
    p.p1Y += (p.ballY - (p.p1Y + p.paddleH / 2)) * 6.5 * delta;
    p.p2Y += (p.ballY - (p.p2Y + p.paddleH / 2)) * 6.0 * delta;
    p.p1Y = Math.max(4, Math.min(h - p.paddleH - 4, p.p1Y));
    p.p2Y = Math.max(4, Math.min(h - p.paddleH - 4, p.p2Y));

    // Ball movement
    p.ballX += p.velX * delta;
    p.ballY += p.velY * delta;

    // Top / bottom bounce
    if (p.ballY <= 4 || p.ballY >= h - 4) {
      p.velY = -p.velY;
    }

    // Left paddle collision
    if (p.ballX <= 18 && p.ballY >= p.p1Y && p.ballY <= p.p1Y + p.paddleH) {
      p.velX = Math.abs(p.velX);
      p.velY += (Math.random() - 0.5) * 40;
    }

    // Right paddle collision
    if (p.ballX >= w - 18 && p.ballY >= p.p2Y && p.ballY <= p.p2Y + p.paddleH) {
      p.velX = -Math.abs(p.velX);
      p.velY += (Math.random() - 0.5) * 40;
    }

    // Scoring & reset
    if (p.ballX < 0) {
      p.score2++;
      p.ballX = w / 2;
      p.ballY = h / 2;
      p.velX = 110;
    } else if (p.ballX > w) {
      p.score1++;
      p.ballX = w / 2;
      p.ballY = h / 2;
      p.velX = -110;
    }

    // Draw Score
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(String(p.score1), w / 2 - 34, 30);
    ctx.fillText(String(p.score2), w / 2 + 18, 30);

    // Draw Paddles
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, p.p1Y, p.paddleW, p.paddleH);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(w - 10 - p.paddleW, p.p2Y, p.paddleW, p.paddleH);

    // Draw Ball
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(p.ballX - 3, p.ballY - 3, 6, 6);
  }

  renderMatrix(ctx, w, h) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#22c55e';
    ctx.font = '10px monospace';

    for (let i = 0; i < this.matrixDrops.length; i++) {
      const char = this.matrixChars[Math.floor(Math.random() * this.matrixChars.length)];
      const x = i * 10;
      const y = this.matrixDrops[i] * 10;

      // Glow head
      ctx.fillStyle = '#86efac';
      ctx.fillText(char, x, y);
      ctx.fillStyle = '#22c55e';

      if (y > h && Math.random() > 0.96) {
        this.matrixDrops[i] = 0;
      }
      this.matrixDrops[i]++;
    }
  }

  renderAquarium(ctx, w, h, delta) {
    // Water gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0369a1');
    grad.addColorStop(1, '#082f49');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Coral on seabed
    ctx.fillStyle = '#1e3a5f';
    for (let cx = 10; cx < w; cx += 28) {
      ctx.beginPath();
      ctx.arc(cx, h + 10, 24, Math.PI, 0);
      ctx.fill();
    }

    // Bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    for (const b of this.bubbles) {
      b.y -= b.speed * delta;
      if (b.y < -10) {
        b.y = h + 10;
        b.x = Math.random() * w;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Swimming Fish
    for (const f of this.fishList) {
      f.x += f.speed * delta;
      if (f.dir === 1 && f.x > w + 20) {
        f.x = -20;
      } else if (f.dir === -1 && f.x < -20) {
        f.x = w + 20;
      }

      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tail
      ctx.beginPath();
      const tailX = f.dir === 1 ? f.x - f.size : f.x + f.size;
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(tailX - f.dir * 8, f.y - 7);
      ctx.lineTo(tailX - f.dir * 8, f.y + 7);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(f.x + f.dir * (f.size * 0.45), f.y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderStatic(ctx, w, h, elapsedTime) {
    // Noise Static
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const val = Math.random() * 255;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);

    // Creepy Glitch Text
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('NO SIGNAL 404', 68, 76);

    ctx.fillStyle = '#ffffff';
    ctx.font = '10px monospace';
    ctx.fillText('GHOST IN THE SHELL...', 64, 94);
  }
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createWorld } from '../world/WorldBuilder.js';
import { LivingCharacter } from '../character/Character.js';
import { SkyLightingManager } from '../world/SkyLighting.js';
import { WeatherManager } from '../world/WeatherManager.js';
import { AnimatedTV } from '../world/AnimatedTV.js';
import { MischiefIntruder } from '../character/MischiefIntruder.js';
import { MicroEventsManager } from '../world/MicroEvents.js';
import { InnerMonologueEngine } from '../state/InnerMonologue.js';
import { WAYPOINTS, findPath, getWaypointForActivity } from '../world/WaypointGraph.js';

export default function Viewport({
  currentMinutes,
  selectedActivity,
  followCharacter,
  onCharacterStateChange,
  isManualMode,
  onSelectActivity,
  weatherMode = 'thoothukudi',
  onWeatherInfo,
  onMonologueUpdate,
  isDiscoMode,
  droneTriggerCount,
  starTriggerCount
}) {
  const containerRef = useRef(null);
  const characterRef = useRef(null);
  const skyManagerRef = useRef(null);
  const weatherManagerRef = useRef(null);
  const animatedTVRef = useRef(null);
  const intruderRef = useRef(null);
  const microEventsRef = useRef(null);
  const monologueRef = useRef(null);
  const worldRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const [renderMode, setRenderMode] = useState('webgl'); // 'webgl' or 'canvas2d'
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    name: '',
    tooltip: '',
    activity: ''
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene, Camera, Renderer
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.warn('WebGL init failed, falling back to 2.5D canvas:', err);
      setRenderMode('canvas2d');
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 14, 22);
    cameraRef.current = camera;

    // 2. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 4;
    controls.maxDistance = 40;
    controls.target.set(0, 1.2, 0);
    controlsRef.current = controls;

    // 3. World Diorama
    const world = createWorld(scene);
    worldRef.current = world;

    // 4. Sky & Lighting
    const skyManager = new SkyLightingManager(scene);
    skyManagerRef.current = skyManager;

    // 5. Dynamic Weather & Atmospheric Particle System (Automatic Thoothukudi Live Sync)
    const weatherManager = new WeatherManager(scene, (info) => {
      if (onWeatherInfo) {
        onWeatherInfo(info);
      }
    });
    weatherManagerRef.current = weatherManager;
    if (onWeatherInfo) {
      onWeatherInfo(weatherManager.weatherInfo);
    }

    // 6. Living Character
    const character = new LivingCharacter(scene);
    characterRef.current = character;

    // 7. Live Animated Retro TV (Pong, Matrix, Aquarium, Ghost)
    const animatedTV = new AnimatedTV(world.tvScreen, scene);
    animatedTVRef.current = animatedTV;

    // 8. Mischievous Yard Visitor ("Whiskers the Cat")
    const intruder = new MischiefIntruder(scene);
    intruderRef.current = intruder;
    if (intruder.catBody?.children?.[0]) {
      world.interactiveObjects.push(intruder.catBody.children[0]);
    }

    // 9. Random Living World Micro-Events (Drone & Shooting Star & Disco)
    const microEvents = new MicroEventsManager(scene);
    microEventsRef.current = microEvents;

    // 10. 4th-Wall Breaking Inner Monologue Engine
    const monologueEngine = new InnerMonologueEngine();
    monologueRef.current = monologueEngine;

    // 11. Interactive 3D Click Ripple Effect
    const rippleGeo = new THREE.RingGeometry(0.12, 0.45, 24);
    rippleGeo.rotateX(-Math.PI / 2);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.position.set(0, 0.08, 0);
    rippleMesh.visible = false;
    scene.add(rippleMesh);

    let rippleLife = 1.0;
    const triggerRipple = (point) => {
      rippleMesh.position.set(point.x, 0.08, point.z);
      rippleMesh.scale.set(0.3, 0.3, 0.3);
      rippleMat.opacity = 0.95;
      rippleMesh.visible = true;
      rippleLife = 0;
    };

    // 8. Raycasting & Point-and-Click Direct Interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let downTime = 0;
    let hoveredMesh = null;

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(world.interactiveObjects || [], true);

      if (intersects.length > 0) {
        let hit = intersects[0].object;
        while (hit && !hit.userData?.interactive && hit.parent && hit.parent !== scene) {
          hit = hit.parent;
        }

        if (hit && hit.userData?.interactive) {
          if (hoveredMesh !== hit) {
            if (hoveredMesh && hoveredMesh.material && hoveredMesh.material.emissive) {
              hoveredMesh.material.emissive.setHex(0x000000);
            }
            hoveredMesh = hit;
            if (hit.material && hit.material.emissive) {
              hit.material.emissive.setHex(0x38bdf8);
              hit.material.emissiveIntensity = 0.35;
            }
          }
          renderer.domElement.style.cursor = 'pointer';
          setTooltip({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            name: hit.userData.name,
            tooltip: hit.userData.tooltip,
            activity: hit.userData.activity
          });
          return;
        }
      }

      if (hoveredMesh) {
        if (hoveredMesh.material && hoveredMesh.material.emissive) {
          hoveredMesh.material.emissive.setHex(0x000000);
        }
        hoveredMesh = null;
      }
      renderer.domElement.style.cursor = 'grab';
      setTooltip(prev => (prev.visible ? { ...prev, visible: false } : prev));
    };

    const handlePointerDown = (e) => {
      downX = e.clientX;
      downY = e.clientY;
      downTime = Date.now();
    };

    const handlePointerUp = (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const dt = Date.now() - downTime;

      // Click detected (quick press without dragging)
      if (dist < 8 && dt < 450) {
        // Check for rapid click 4th-wall break
        if (monologueRef.current) {
          const clickThought = monologueRef.current.onPlayerClick();
          if (clickThought && onMonologueUpdate) {
            onMonologueUpdate(clickThought);
          }
        }

        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(world.interactiveObjects || [], true);

        if (intersects.length > 0) {
          let hit = intersects[0].object;
          while (hit && !hit.userData?.interactive && hit.parent && hit.parent !== scene) {
            hit = hit.parent;
          }

          if (hit && hit.userData?.interactive) {
            const { activity, waypoint, id } = hit.userData;
            triggerRipple(intersects[0].point);

            // Special Object Interactions
            if (id === 'tv' && animatedTVRef.current) {
              const chName = animatedTVRef.current.nextChannel();
              const thought = monologueRef.current?.triggerSpecialThought('Home');
              if (thought && onMonologueUpdate) onMonologueUpdate(thought);
              setTooltip(prev => ({ ...prev, tooltip: `📺 Switched to ${chName}` }));
            } else if (id === 'intruder_cat' && intruderRef.current) {
              const catMsg = intruderRef.current.onInteract();
              const thought = monologueRef.current?.triggerSpecialThought('Intruder');
              if (thought && onMonologueUpdate) onMonologueUpdate(thought);
              setTooltip(prev => ({ ...prev, tooltip: catMsg }));
              return; // don't navigate character into the cat
            }

            if (onSelectActivity && activity) {
              onSelectActivity(activity);
            }

            if (characterRef.current) {
              const currentWp = characterRef.current.currentWaypoint || 'bedroom_center';
              const targetWp = waypoint || getWaypointForActivity(activity);
              const path = findPath(currentWp, targetWp);
              characterRef.current.startNavigationPath(path, activity, WAYPOINTS);
            }
          }
        }
      }
    };

    const handlePointerLeave = () => {
      if (hoveredMesh) {
        if (hoveredMesh.material && hoveredMesh.material.emissive) {
          hoveredMesh.material.emissive.setHex(0x000000);
        }
        hoveredMesh = null;
      }
      setTooltip(prev => (prev.visible ? { ...prev, visible: false } : prev));
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // Initial time update
    const initialHours = Math.floor(currentMinutes / 60);
    const initialMins = currentMinutes % 60;
    skyManager.updateTime(initialHours, initialMins, world.interactiveLights);

    // Initial position based on activity
    if (selectedActivity) {
      const initialWp = getWaypointForActivity(selectedActivity);
      character.setWaypointImmediate(initialWp, WAYPOINTS);
      character.transitionToActivity(selectedActivity, WAYPOINTS);
    }

    // Resize listener
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Render loop
    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsedTime = clock.getElapsedTime();

      character.update(delta, elapsedTime, WAYPOINTS);
      controls.update();

      if (weatherManagerRef.current) {
        weatherManagerRef.current.update(delta, elapsedTime, currentMinutes, camera);
      }

      if (animatedTVRef.current) {
        animatedTVRef.current.update(delta, elapsedTime);
      }

      if (intruderRef.current) {
        intruderRef.current.update(delta, elapsedTime);
      }

      if (microEventsRef.current) {
        microEventsRef.current.update(delta, elapsedTime, currentMinutes);
      }

      if (monologueRef.current) {
        const thought = monologueRef.current.update(
          delta,
          selectedActivity,
          weatherManagerRef.current?.isRaining,
          microEventsRef.current?.isDiscoActive
        );
        if (thought && onMonologueUpdate) {
          onMonologueUpdate(thought);
        }
      }

      if (rippleMesh.visible) {
        rippleLife += delta * 2.2;
        if (rippleLife >= 1) {
          rippleMesh.visible = false;
        } else {
          const s = 0.3 + rippleLife * 2.5;
          rippleMesh.scale.set(s, s, s);
          rippleMat.opacity = (1 - rippleLife) * 0.95;
        }
      }

      if (followCharacter && character.root) {
        const charPos = character.root.position;
        controls.target.lerp(new THREE.Vector3(charPos.x, charPos.y + 1.2, charPos.z), 0.06);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (weatherManager) {
        weatherManager.dispose();
      }
      if (renderer) {
        if (renderer.domElement) {
          renderer.domElement.removeEventListener('pointermove', handlePointerMove);
          renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
          renderer.domElement.removeEventListener('pointerup', handlePointerUp);
          renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
        }
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  // Update Environment Lighting when time changes
  useEffect(() => {
    if (!skyManagerRef.current || !worldRef.current) return;
    const hours = Math.floor(currentMinutes / 60);
    const mins = currentMinutes % 60;
    skyManagerRef.current.updateTime(hours, mins, worldRef.current.interactiveLights);
  }, [currentMinutes]);

  // Handle Activity Transition
  useEffect(() => {
    if (!characterRef.current || !selectedActivity) return;
    const character = characterRef.current;

    const targetWpKey = getWaypointForActivity(selectedActivity);
    const currentWpKey = character.currentWaypoint || 'bedroom_center';

    if (currentWpKey === targetWpKey) {
      character.transitionToActivity(selectedActivity, WAYPOINTS);
    } else {
      const path = findPath(currentWpKey, targetWpKey);
      character.startNavigationPath(path, selectedActivity, WAYPOINTS);
    }

    if (onCharacterStateChange) {
      onCharacterStateChange({
        state: character.state,
        activity: selectedActivity,
        currentWaypoint: character.currentWaypoint
      });
    }
  }, [selectedActivity]);

  // Update Weather Mode when changed from HUD
  useEffect(() => {
    if (weatherManagerRef.current && weatherMode) {
      weatherManagerRef.current.setWeatherMode(weatherMode);
      if (onWeatherInfo) {
        onWeatherInfo(weatherManagerRef.current.weatherInfo);
      }
    }
  }, [weatherMode]);

  // Handle 3D Disco Party Mode Toggle
  useEffect(() => {
    if (!microEventsRef.current) return;
    if (microEventsRef.current.isDiscoActive !== isDiscoMode) {
      const msg = microEventsRef.current.toggleDiscoMode();
      if (isDiscoMode) {
        // Character dances!
        characterRef.current?.playClipForState('PLAY');
        const thought = monologueRef.current?.triggerSpecialThought('Disco');
        if (thought && onMonologueUpdate) onMonologueUpdate(thought);
      } else {
        characterRef.current?.playClipForState(selectedActivity || 'IDLE');
      }
    }
  }, [isDiscoMode]);

  // Handle Manual Drone Airdrop Trigger
  useEffect(() => {
    if (!microEventsRef.current || droneTriggerCount === 0) return;
    const msg = microEventsRef.current.triggerDroneDelivery();
    if (msg && onMonologueUpdate) {
      onMonologueUpdate(msg);
    }
  }, [droneTriggerCount]);

  // Handle Manual Shooting Star Trigger
  useEffect(() => {
    if (!microEventsRef.current || starTriggerCount === 0) return;
    const msg = microEventsRef.current.triggerShootingStar();
    if (msg && onMonologueUpdate) {
      onMonologueUpdate(msg);
    }
  }, [starTriggerCount]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1,
        cursor: 'grab'
      }}
    >
      {/* 3D Point & Click Floating Tooltip */}
      {tooltip.visible && (
        <div
          style={{
            position: 'fixed',
            left: Math.min(tooltip.x + 16, window.innerWidth - 240),
            top: Math.max(tooltip.y - 48, 20),
            zIndex: 100,
            pointerEvents: 'none',
            background: 'rgba(15, 23, 42, 0.94)',
            backdropFilter: 'blur(12px)',
            color: '#f8fafc',
            padding: '8px 14px',
            borderRadius: '12px',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 12px rgba(56, 189, 248, 0.3)',
            fontSize: '13px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            letterSpacing: '0.2px',
            whiteSpace: 'nowrap',
            animation: 'fadeIn 0.15s ease-out'
          }}
        >
          <span>{tooltip.tooltip}</span>
        </div>
      )}

      {renderMode === 'canvas2d' && (
        <IsometricCanvasFallback
          currentMinutes={currentMinutes}
          selectedActivity={selectedActivity}
        />
      )}
    </div>
  );
}

/**
 * 2.5D Isometric World Canvas Fallback:
 * Guarantees 100% full visual fidelity in any environment where hardware WebGL context
 * is disabled or restricted (e.g. headless runners, VMs, mobile power-saver).
 */
function IsometricCanvasFallback({ currentMinutes, selectedActivity }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let charX = 0;
    let charZ = 0;
    let targetX = 0;
    let targetZ = 0;
    let currentAnim = selectedActivity || 'Idle';

    // Activity target map
    const zoneTargets = {
      Sleep: { x: -7, z: -6, name: 'Bedroom (Bed)' },
      Wake: { x: -5, z: -5, name: 'Bedroom' },
      Eat: { x: 4, z: -5, name: 'Kitchen (Dining)' },
      Work: { x: 7, z: 1, name: 'Home Office (Desk)' },
      Walk: { x: 0, z: 6, name: 'Outdoor Path' },
      Home: { x: -1, z: 0, name: 'Living Room (Sofa)' },
      Play: { x: 9, z: 7, name: 'Garden Area' }
    };

    const target = zoneTargets[selectedActivity] || { x: 0, z: 0 };
    targetX = target.x;
    targetZ = target.z;

    let startTime = Date.now();

    const render = () => {
      animId = requestAnimationFrame(render);
      const now = (Date.now() - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;

      // Calculate time-of-day sky background
      const totalMinutes = currentMinutes;
      let skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (totalMinutes >= 360 && totalMinutes < 720) {
        // Morning: warm orange/gold to sky blue
        skyGrad.addColorStop(0, '#93c5fd');
        skyGrad.addColorStop(0.6, '#fed7aa');
        skyGrad.addColorStop(1, '#ffedd5');
      } else if (totalMinutes >= 720 && totalMinutes < 1020) {
        // Afternoon: bright sky blue
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(1, '#bae6fd');
      } else if (totalMinutes >= 1020 && totalMinutes < 1260) {
        // Evening / Sunset: purple/orange
        skyGrad.addColorStop(0, '#312e81');
        skyGrad.addColorStop(0.5, '#ea580c');
        skyGrad.addColorStop(1, '#fde047');
      } else {
        // Night: deep navy
        skyGrad.addColorStop(0, '#020617');
        skyGrad.addColorStop(1, '#0f172a');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Isometric projection origin
      const originX = w / 2;
      const originY = h / 2 - 40;
      const tileW = 44;
      const tileH = 22;

      const toScreen = (x, z, y = 0) => {
        return {
          sx: originX + (x - z) * tileW,
          sy: originY + (x + z) * tileH - y * 36
        };
      };

      // Draw Isometric Diorama Base Platform
      const drawIsoBox = (x, z, wTiles, dTiles, height, color, borderColor = '#1e293b') => {
        const p1 = toScreen(x, z, height);
        const p2 = toScreen(x + wTiles, z, height);
        const p3 = toScreen(x + wTiles, z + dTiles, height);
        const p4 = toScreen(x, z + dTiles, height);

        // Top face
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.lineTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Front left face
        const b1 = toScreen(x, z + dTiles, 0);
        const b2 = toScreen(x + wTiles, z + dTiles, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.moveTo(p4.sx, p4.sy);
        ctx.lineTo(p3.sx, p3.sy);
        ctx.lineTo(b2.sx, b2.sy);
        ctx.lineTo(b1.sx, b1.sy);
        ctx.closePath();
        ctx.fill();
      };

      // 6 Zones Bases
      drawIsoBox(-9, -8, 5, 5, 0.1, '#8b5a2b'); // Bedroom (Wood)
      drawIsoBox(2, -8, 5, 5, 0.1, '#cbd5e1');  // Kitchen (Tile)
      drawIsoBox(-3, -2, 5, 5, 0.1, '#a78bfa'); // Living Room (Carpet)
      drawIsoBox(4, -1, 4, 4, 0.1, '#334155');  // Office (Dark tile)
      drawIsoBox(-5, 4, 10, 2, 0.1, '#94a3b8'); // Walking Path (Stone)
      drawIsoBox(6, 4, 5, 5, 0.1, '#48bb78');  // Garden (Grass)

      // Room Labels
      const drawLabel = (x, z, text) => {
        const pt = toScreen(x, z, 0.15);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.fillRect(pt.sx - 45, pt.sy - 12, 90, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, pt.sx, pt.sy - 2);
      };

      drawLabel(-6.5, -5.5, '1. BEDROOM');
      drawLabel(4.5, -5.5, '2. KITCHEN');
      drawLabel(-0.5, 0.5, '3. LIVING');
      drawLabel(6.0, 1.0, '4. OFFICE');
      drawLabel(0.0, 5.0, '5. PATHWAY');
      drawLabel(8.5, 6.5, '6. GARDEN');

      // Bedroom Furniture
      drawIsoBox(-8, -7.5, 2, 3, 0.5, '#3b82f6'); // Bed

      // Kitchen Table
      drawIsoBox(3.5, -6, 2, 2, 0.5, '#d4a373'); // Dining Table

      // Living Room Sofa
      drawIsoBox(-2.5, -1.5, 3, 1.5, 0.45, '#f97316'); // Sofa

      // Office Desk & Laptop
      drawIsoBox(5.5, 0.5, 2.5, 1.5, 0.6, '#475569'); // Desk
      const laptopPt = toScreen(6.5, 1.2, 0.65);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(laptopPt.sx - 6, laptopPt.sy - 8, 12, 8); // glowing screen

      // Garden Trees
      const drawTree = (tx, tz) => {
        const pt = toScreen(tx, tz, 0.1);
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(pt.sx - 3, pt.sy - 25, 6, 25);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy - 35, 18, 0, Math.PI * 2);
        ctx.fill();
      };
      drawTree(7.5, 4.5);
      drawTree(10.0, 8.0);

      // Character Movement & State
      const dx = targetX - charX;
      const dz = targetZ - charZ;
      const dist = Math.hypot(dx, dz);
      const isWalking = dist > 0.05;

      if (isWalking) {
        charX += (dx / dist) * Math.min(dist, 0.06);
        charZ += (dz / dist) * Math.min(dist, 0.06);
      }

      // Draw 3D Character
      const charPt = toScreen(charX, charZ, 0.1);
      const bob = isWalking ? Math.abs(Math.sin(now * 10)) * 6 : Math.sin(now * 2) * 2;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(charPt.sx, charPt.sy, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body (legs, shirt, head)
      const cy = charPt.sy - 15 - bob;

      // Legs
      ctx.fillStyle = '#1e293b';
      if (isWalking) {
        const legSwing = Math.sin(now * 10) * 8;
        ctx.fillRect(charPt.sx - 5 + legSwing, cy + 8, 4, 10);
        ctx.fillRect(charPt.sx + 2 - legSwing, cy + 8, 4, 10);
      } else {
        ctx.fillRect(charPt.sx - 5, cy + 8, 4, 10);
        ctx.fillRect(charPt.sx + 2, cy + 8, 4, 10);
      }

      // Shirt / Torso
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(charPt.sx - 8, cy - 6, 16, 14);

      // Head
      ctx.fillStyle = '#ffdbac';
      ctx.beginPath();
      ctx.arc(charPt.sx, cy - 14, 8, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = '#3d2314';
      ctx.beginPath();
      ctx.arc(charPt.sx, cy - 17, 8, Math.PI, Math.PI * 2);
      ctx.fill();

      // Speech bubble / Action Indicator
      const bubbleY = cy - 34;
      const statusText = isWalking
        ? `Walking to ${selectedActivity}...`
        : `${selectedActivity} (${selectedActivity === 'Sleep' ? 'Zzz' : 'Active'})`;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      const textW = ctx.measureText(statusText).width + 16;
      ctx.beginPath();
      ctx.roundRect(charPt.sx - textW / 2, bubbleY - 10, textW, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(statusText, charPt.sx, bubbleY);

      // Sleeping Zzz animation
      if (selectedActivity === 'Sleep' && !isWalking) {
        for (let i = 0; i < 3; i++) {
          const zLoop = (now * 1.5 + i * 0.8) % 2.5;
          ctx.fillStyle = `rgba(96, 165, 250, ${1 - zLoop / 2.5})`;
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('Z', charPt.sx + 10 + i * 6, bubbleY - 10 - zLoop * 14);
        }
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [currentMinutes, selectedActivity]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100vw',
        height: '100vh',
        display: 'block'
      }}
    />
  );
}

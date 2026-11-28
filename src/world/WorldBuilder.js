import * as THREE from 'three';

/**
 * Procedural low-poly world diorama inspired by Kenney assets.
 * 6 Zones:
 * 1. Bedroom (Bed, Wardrobe, Bedside Table, Night Lamp, Rug)
 * 2. Living Room (Comfortable Sofa, Coffee Table, Flat TV, Houseplants, Carpet)
 * 3. Kitchen & Dining (Counter, Sink, Fridge, Stove, Dining Table, Chairs, Coffee Mug)
 * 4. Home Office (Modern Desk, Ergonomic Chair, Computer with glowing screen, Bookshelf)
 * 5. Outdoor Walking Path (Cobblestone pathway, boundary fence, street lanterns)
 * 6. Garden & Recreation Area (Lush lawn, park bench, trees, colorful flowers, stepping stones)
 */
export function createWorld(scene) {
  const materials = {
    // Floors
    floorWood: new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 }),
    floorTile: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 }),
    floorCarpetBed: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }),
    floorCarpetLiving: new THREE.MeshStandardMaterial({ color: 0xc4b5fd, roughness: 0.85 }),
    floorOffice: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x48bb78, roughness: 0.8 }),
    dirt: new THREE.MeshStandardMaterial({ color: 0x795548, roughness: 0.9 }),
    pathStone: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 }),

    // Walls
    wallInterior: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 }),
    wallExterior: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 }),
    wallBedroom: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 }),
    wallBase: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
    wallTrim: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    windowGlass: new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.1, transparent: true, opacity: 0.65 }),
    windowFrame: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 }),

    // Furniture Woods
    woodDark: new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.6 }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.6 }),

    // Fabrics & Props
    bedMattress: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }),
    bedBlanket: new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.8 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
    sofaFabric: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.8 }),
    cushionFabric: new THREE.MeshStandardMaterial({ color: 0xfed7aa, roughness: 0.8 }),

    // Appliances & Tech
    metalWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.3 }),
    metalBlack: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.4 }),
    screenGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    screenTV: new THREE.MeshBasicMaterial({ color: 0x10b981 }),

    // Nature & Outdoor Details
    treeTrunk: new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.8 }),
    treeTrunkLight: new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.8 }),
    leavesDark: new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.7 }),
    leavesLight: new THREE.MeshStandardMaterial({ color: 0x66bb6a, roughness: 0.7 }),
    leavesPine: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 }),
    leavesAutumn: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 }),
    leavesCherry: new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.6 }),
    flowerRed: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }),
    flowerYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }),
    flowerPink: new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }),
    flowerPurple: new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.5 }),
    flowerWhite: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
    bushGreen: new THREE.MeshStandardMaterial({ color: 0x1e3a1e, roughness: 0.8 }),
    water: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.85 }),
    waterLilyPad: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 }),

    // Architectural & Outdoor Props
    stoneCurb: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 }),
    stonePaverLight: new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.7 }),
    stonePaverDark: new THREE.MeshStandardMaterial({ color: 0x90a4ae, roughness: 0.75 }),
    stoneBoulder: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }),
    fenceWood: new THREE.MeshStandardMaterial({ color: 0xc89d68, roughness: 0.8 }),
    gazeboWood: new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.7 }),
    gazeboRoof: new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.7 }),
    metalRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.4, roughness: 0.4 }),
    fireEmber: new THREE.MeshBasicMaterial({ color: 0xf97316 }),
    fabricUmbrella: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 }),
    fabricCushion: new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.8 }),
    artCanvas: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.7 }),
    artFrame: new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.5 }),

    // Lights
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    lampHousing: new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 }),
    lanternBronze: new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.6, roughness: 0.3 })
  };

  const interactiveLights = [];
  const interactiveObjects = [];

  const registerInteractive = (mesh, data) => {
    if (!mesh) return;
    mesh.userData = { interactive: true, ...data };
    interactiveObjects.push(mesh);
  };

  // Base Ground Platform
  const groundGeo = new THREE.BoxGeometry(32, 0.5, 26);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.set(2, -0.25, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  // ----------------------------------------------------
  // ZONE 1: BEDROOM (x: -12 to -4.5, z: -11 to -3.5)
  // ----------------------------------------------------
  const bedFloorGeo = new THREE.BoxGeometry(7.5, 0.1, 7.5);
  const bedFloor = new THREE.Mesh(bedFloorGeo, materials.floorWood);
  bedFloor.position.set(-8.25, 0.05, -7.25);
  bedFloor.receiveShadow = true;
  scene.add(bedFloor);

  // Bedroom rug
  const bedRugGeo = new THREE.BoxGeometry(4.5, 0.04, 4.5);
  const bedRug = new THREE.Mesh(bedRugGeo, materials.floorCarpetBed);
  bedRug.position.set(-8.0, 0.11, -7.0);
  bedRug.receiveShadow = true;
  scene.add(bedRug);

  // Bed Frame
  const bedFrameGeo = new THREE.BoxGeometry(2.4, 0.45, 3.4);
  const bedFrame = new THREE.Mesh(bedFrameGeo, materials.woodDark);
  bedFrame.position.set(-9.2, 0.32, -8.2);
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  scene.add(bedFrame);
  registerInteractive(bedFrame, {
    id: 'bed',
    name: 'Cozy Bed',
    tooltip: '🛏️ Click to Sleep in Bed',
    activity: 'Sleep',
    waypoint: 'bed'
  });

  // Headboard
  const headboardGeo = new THREE.BoxGeometry(2.4, 1.2, 0.25);
  const headboard = new THREE.Mesh(headboardGeo, materials.woodDark);
  headboard.position.set(-9.2, 0.8, -9.8);
  headboard.castShadow = true;
  scene.add(headboard);

  // Mattress
  const mattressGeo = new THREE.BoxGeometry(2.1, 0.35, 3.1);
  const mattress = new THREE.Mesh(mattressGeo, materials.bedMattress);
  mattress.position.set(-9.2, 0.65, -8.2);
  mattress.castShadow = true;
  scene.add(mattress);

  // Blanket
  const blanketGeo = new THREE.BoxGeometry(2.12, 0.12, 2.0);
  const blanket = new THREE.Mesh(blanketGeo, materials.bedBlanket);
  blanket.position.set(-9.2, 0.83, -7.6);
  blanket.castShadow = true;
  scene.add(blanket);
  registerInteractive(blanket, {
    id: 'bed',
    name: 'Cozy Bed',
    tooltip: '🛏️ Click to Sleep in Bed',
    activity: 'Sleep',
    waypoint: 'bed'
  });

  // Pillow
  const pillowGeo = new THREE.BoxGeometry(1.4, 0.18, 0.7);
  const pillow = new THREE.Mesh(pillowGeo, materials.pillow);
  pillow.position.set(-9.2, 0.88, -9.2);
  pillow.castShadow = true;
  scene.add(pillow);

  // Bedside Table & Lamp
  const nightstandGeo = new THREE.BoxGeometry(0.8, 0.65, 0.8);
  const nightstand = new THREE.Mesh(nightstandGeo, materials.woodLight);
  nightstand.position.set(-7.5, 0.42, -9.5);
  nightstand.castShadow = true;
  scene.add(nightstand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.3, 8), materials.metalBlack);
  lampBase.position.set(-7.5, 0.85, -9.5);
  scene.add(lampBase);

  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 12, 1, true), materials.lampGlow);
  lampShade.position.set(-7.5, 1.15, -9.5);
  scene.add(lampShade);

  const bedLight = new THREE.PointLight(0xffedd5, 0, 8);
  bedLight.position.set(-7.5, 1.3, -9.5);
  scene.add(bedLight);
  interactiveLights.push({ light: bedLight, type: 'indoor', targetIntensity: 1.2 });

  // Wardrobe
  const wardrobeGeo = new THREE.BoxGeometry(1.6, 2.6, 0.9);
  const wardrobe = new THREE.Mesh(wardrobeGeo, materials.woodDark);
  wardrobe.position.set(-11.2, 1.4, -6.5);
  wardrobe.castShadow = true;
  scene.add(wardrobe);

  // ----------------------------------------------------
  // ZONE 2: LIVING ROOM (x: -4.5 to 3.5, z: -3.5 to 4.5)
  // ----------------------------------------------------
  const livingFloorGeo = new THREE.BoxGeometry(8.0, 0.1, 8.0);
  const livingFloor = new THREE.Mesh(livingFloorGeo, materials.floorWood);
  livingFloor.position.set(-0.5, 0.05, 0.5);
  livingFloor.receiveShadow = true;
  scene.add(livingFloor);

  // Living Room Rug
  const livingRug = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.04, 4.2), materials.floorCarpetLiving);
  livingRug.position.set(-1.0, 0.11, 0.5);
  livingRug.receiveShadow = true;
  scene.add(livingRug);

  // Sofa Base
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 1.1), materials.sofaFabric);
  sofaBase.position.set(-1.5, 0.3, -1.6);
  sofaBase.castShadow = true;
  scene.add(sofaBase);
  registerInteractive(sofaBase, {
    id: 'sofa',
    name: 'Living Room Sofa',
    tooltip: '📺 Click to Relax on Sofa',
    activity: 'Home',
    waypoint: 'living_sofa'
  });

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 0.3), materials.sofaFabric);
  sofaBack.position.set(-1.5, 0.7, -2.1);
  sofaBack.castShadow = true;
  scene.add(sofaBack);

  const sofaArmL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 1.1), materials.sofaFabric);
  sofaArmL.position.set(-2.7, 0.5, -1.6);
  const sofaArmR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 1.1), materials.sofaFabric);
  sofaArmR.position.set(-0.3, 0.5, -1.6);
  scene.add(sofaArmL, sofaArmR);

  // Coffee Table (compact, leaves open walkway to the east)
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.7), materials.woodLight);
  coffeeTable.position.set(-1.5, 0.28, -0.4);
  coffeeTable.castShadow = true;
  scene.add(coffeeTable);

  // TV Console & TV (positioned on south-west wall, leaving x: 1.0 open to patio)
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 0.6), materials.metalBlack);
  tvConsole.position.set(-1.8, 0.35, 2.5);
  tvConsole.castShadow = true;
  scene.add(tvConsole);

  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.08), materials.screenTV);
  tvScreen.position.set(-1.8, 1.2, 2.45);
  tvScreen.castShadow = true;
  scene.add(tvScreen);
  registerInteractive(tvScreen, {
    id: 'tv',
    name: 'Television',
    tooltip: '📺 Click to Watch TV',
    activity: 'Home',
    waypoint: 'living_sofa'
  });

  const tvLight = new THREE.PointLight(0x34d399, 0, 6);
  tvLight.position.set(-1.8, 1.2, 2.0);
  scene.add(tvLight);
  interactiveLights.push({ light: tvLight, type: 'tv', targetIntensity: 0.8 });

  // Potted Houseplant
  const potGeo = new THREE.CylinderGeometry(0.3, 0.2, 0.5, 8);
  const pot = new THREE.Mesh(potGeo, materials.woodDark);
  pot.position.set(-3.1, 0.35, 2.5);
  scene.add(pot);
  const plantLeaves = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), materials.leavesLight);
  plantLeaves.position.set(-3.1, 0.82, 2.5);
  scene.add(plantLeaves);

  // ----------------------------------------------------
  // ZONE 3: KITCHEN & DINING (x: 2.0 to 9.5, z: -11 to -3.5)
  // ----------------------------------------------------
  const kitchenFloor = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.1, 7.5), materials.floorTile);
  kitchenFloor.position.set(5.75, 0.05, -7.25);
  kitchenFloor.receiveShadow = true;
  scene.add(kitchenFloor);

  // Kitchen Counters (L-shape)
  const counterMain = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.0), materials.metalWhite);
  counterMain.position.set(7.5, 0.55, -9.5);
  counterMain.castShadow = true;
  scene.add(counterMain);

  const counterSide = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 2.4), materials.metalWhite);
  counterSide.position.set(8.8, 0.55, -7.8);
  counterSide.castShadow = true;
  scene.add(counterSide);

  // Refrigerator
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 1.1), materials.metalWhite);
  fridge.position.set(9.0, 1.25, -5.5);
  fridge.castShadow = true;
  scene.add(fridge);

  // Dining Table
  const diningTable = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.8, 16), materials.woodLight);
  diningTable.position.set(4.2, 0.5, -7.5);
  diningTable.castShadow = true;
  scene.add(diningTable);
  registerInteractive(diningTable, {
    id: 'dining',
    name: 'Dining Table',
    tooltip: '🍽️ Click to Eat Meal',
    activity: 'Eat',
    waypoint: 'dining_chair'
  });

  // Dining Chairs (North chair & South chair where character sits)
  const chairNorth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), materials.woodDark);
  chairNorth.position.set(4.2, 0.32, -9.0);
  chairNorth.castShadow = true;

  const chairSouth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), materials.woodDark);
  chairSouth.position.set(4.2, 0.32, -6.0);
  chairSouth.castShadow = true;

  const chairSouthBack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.08), materials.woodDark);
  chairSouthBack.position.set(4.2, 0.65, -5.68);
  chairSouthBack.castShadow = true;
  scene.add(chairNorth, chairSouth, chairSouthBack);

  // Plate and Cup on dining table (in front of south chair)
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.05, 12), materials.metalWhite);
  plate.position.set(4.2, 0.93, -7.0);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 8), materials.sofaFabric);
  mug.position.set(4.6, 1.0, -6.9);
  scene.add(plate, mug);

  // ----------------------------------------------------
  // ZONE 4: HOME OFFICE (x: 5.5 to 11.5, z: -2.5 to 4.5)
  // ----------------------------------------------------
  const officeFloor = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.1, 7.0), materials.floorOffice);
  officeFloor.position.set(8.5, 0.05, 1.0);
  officeFloor.receiveShadow = true;
  scene.add(officeFloor);

  // Executive Desk
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 1.2), materials.woodDark);
  desk.position.set(9.2, 0.52, 2.0);
  desk.castShadow = true;
  scene.add(desk);
  registerInteractive(desk, {
    id: 'desk',
    name: 'Office Desk',
    tooltip: '💻 Click to Work & Code',
    activity: 'Work',
    waypoint: 'desk_chair'
  });

  // Laptop / Monitor with glowing code screen
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.45), materials.metalBlack);
  laptopBase.position.set(9.2, 0.96, 1.9);
  const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.03), materials.screenGlow);
  laptopScreen.position.set(9.2, 1.18, 2.1);
  laptopScreen.rotation.x = -0.2;
  scene.add(laptopBase, laptopScreen);
  registerInteractive(laptopScreen, {
    id: 'desk',
    name: 'Laptop',
    tooltip: '💻 Click to Work & Code',
    activity: 'Work',
    waypoint: 'desk_chair'
  });

  const pcLight = new THREE.PointLight(0x38bdf8, 0, 5);
  pcLight.position.set(9.2, 1.2, 1.6);
  scene.add(pcLight);
  interactiveLights.push({ light: pcLight, type: 'pc', targetIntensity: 0.9 });

  // Ergonomic Office Chair (positioned in front of desk facing +Z)
  const officeChairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 8), materials.metalBlack);
  officeChairBase.position.set(9.2, 0.3, 1.0);
  const officeChairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), materials.cushionFabric);
  officeChairSeat.position.set(9.2, 0.52, 1.0);
  const officeChairBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.12), materials.metalBlack);
  officeChairBack.position.set(9.2, 0.9, 0.65);
  scene.add(officeChairBase, officeChairSeat, officeChairBack);

  // Bookshelf with books
  const bookshelf = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.4, 1.8), materials.woodDark);
  bookshelf.position.set(11.0, 1.3, -1.0);
  bookshelf.castShadow = true;
  scene.add(bookshelf);

  // ----------------------------------------------------
  // ENCLOSED ARCHITECTURAL WALLS (Diorama Back & Side Walls + Interior Dividers)
  // ----------------------------------------------------
  const createWall = (w, h, d, x, z, mat = materials.wallInterior) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    wall.position.set(x, h / 2, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);

    // Wall baseboard molding along bottom
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, d + 0.04), materials.wallBase);
    baseboard.position.set(x, 0.07, z);
    scene.add(baseboard);

    return wall;
  };

  // 1. Full Exterior Back Wall (North Wall at z: -11.0, closing the entire north side)
  createWall(7.5, 2.5, 0.35, -8.25, -11.0, materials.wallExterior);  // Bedroom North Wall
  createWall(6.5, 2.5, 0.35, -1.25, -11.0, materials.wallExterior);  // Living Room North Wall
  createWall(7.5, 2.5, 0.35, 5.75, -11.0, materials.wallExterior);   // Kitchen North Wall

  // 2. Full Exterior Left Wall (West Wall at x: -12.0, closing the west side)
  createWall(0.35, 2.5, 7.5, -12.0, -7.25, materials.wallExterior); // Bedroom West Wall

  // 3. Full Exterior Right Walls (East Walls, closing the kitchen and office east side)
  createWall(0.35, 2.5, 7.5, 9.5, -7.25, materials.wallExterior);   // Kitchen East Wall
  createWall(0.35, 2.5, 7.0, 11.5, 1.0, materials.wallExterior);    // Office East Wall

  // Architectural Windows on Exterior Walls
  const createWindow = (x, y, z, w, h, rotY = 0) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.1), materials.windowFrame);
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;

    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), materials.windowGlass);
    glass.position.set(x, y, z);
    glass.rotation.y = rotY;

    // Cross bars
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.06), materials.windowFrame);
    barH.position.set(x, y, z);
    barH.rotation.y = rotY;
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.06), materials.windowFrame);
    barV.position.set(x, y, z);
    barV.rotation.y = rotY;

    scene.add(frame, glass, barH, barV);
  };

  createWindow(-9.2, 1.5, -10.82, 1.8, 1.1, 0);          // Bedroom window
  createWindow(5.5, 1.5, -10.82, 1.8, 1.1, 0);           // Kitchen window
  createWindow(11.32, 1.5, 2.0, 1.8, 1.1, Math.PI / 2);  // Office garden-view window

  // 4. Closed Interior Dividing Walls (Continuous with proper framed doorway openings)
  // Bedroom / Living Divider (x = -4.5)
  createWall(0.3, 2.4, 5.0, -4.5, -8.5); // Main wall from z: -11.0 to -6.0

  // Door Header (solid wall section bridging across the top of the doorway from y: 1.8 to 2.4)
  const bedDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 2.4), materials.wallInterior);
  bedDoorHeader.position.set(-4.5, 2.1, -4.8);
  bedDoorHeader.castShadow = true;
  scene.add(bedDoorHeader);

  // Door casing frame trim
  const createDoorCasing = (x, z, spanZ, h = 1.8) => {
    const postMat = materials.woodDark;
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.1), postMat);
    jambL.position.set(x, h / 2, z - spanZ / 2);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.1), postMat);
    jambR.position.set(x, h / 2, z + spanZ / 2);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, spanZ + 0.1), postMat);
    lintel.position.set(x, h + 0.06, z);
    scene.add(jambL, jambR, lintel);
  };
  createDoorCasing(-4.5, -4.8, 2.4, 1.8); // Bedroom framed doorway

  // Kitchen North Divider (x = 2.0)
  createWall(0.3, 2.4, 4.0, 2.0, -9.0); // Wall from z: -11.0 to -7.0
  const kitchenArchHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 3.5), materials.wallInterior);
  kitchenArchHeader.position.set(2.0, 2.15, -5.25);
  kitchenArchHeader.castShadow = true;
  scene.add(kitchenArchHeader);

  // Office West Divider (x = 5.5)
  createWall(0.3, 2.4, 2.8, 5.5, 2.4);  // Wall south of door (z: 1.0 to 3.8)
  createWall(0.3, 2.4, 1.4, 5.5, -1.8); // Wall north of door (z: -2.5 to -1.1)

  // Office Door Header (wall section bridging over door)
  const officeDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 2.1), materials.wallInterior);
  officeDoorHeader.position.set(5.5, 2.1, -0.05);
  officeDoorHeader.castShadow = true;
  scene.add(officeDoorHeader);
  createDoorCasing(5.5, -0.05, 2.1, 1.8); // Office framed doorway

  // Wall Art Paintings on Interior Dividers
  const createPainting = (x, y, z, rotY, w, h, frameColor = 0x451a03, canvasColor = 0x38bdf8) => {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.04),
      new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.6 })
    );
    const canvas = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.05),
      new THREE.MeshStandardMaterial({ color: canvasColor, roughness: 0.8 })
    );
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;
    canvas.position.set(x, y, z);
    canvas.rotation.y = rotY;
    scene.add(frame, canvas);
  };

  createPainting(-4.34, 1.1, -7.5, Math.PI / 2, 1.2, 0.7, 0x451a03, 0xf59e0b); // Living room wall art
  createPainting(2.16, 1.1, -9.0, Math.PI / 2, 1.0, 0.6, 0x1e293b, 0x10b981);  // Kitchen dining art
  createPainting(5.66, 1.1, 2.2, Math.PI / 2, 1.1, 0.65, 0x334155, 0x6366f1);  // Office wall art

  // ----------------------------------------------------
  // ZONE 5: OUTDOOR WALKING PATH & COURTYARD (x: -13 to 16, z: 4 to 13)
  // ----------------------------------------------------
  const grassLawn = new THREE.Mesh(new THREE.BoxGeometry(29, 0.1, 10.5), materials.grass);
  grassLawn.position.set(1.5, 0.05, 8.25);
  grassLawn.receiveShadow = true;
  scene.add(grassLawn);

  // Main East-West Cobblestone Walkway (x: -7.5 to 10.0, z: 6.5)
  const mainPath = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.06, 1.6), materials.pathStone);
  mainPath.position.set(1.25, 0.12, 6.5);
  mainPath.receiveShadow = true;
  scene.add(mainPath);

  // Stone Curbs / Borders along Main Walkway
  const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.1, 0.14), materials.stoneCurb);
  curbNorth.position.set(1.25, 0.15, 5.65);
  curbNorth.castShadow = true;
  const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.1, 0.14), materials.stoneCurb);
  curbSouth.position.set(1.25, 0.15, 7.35);
  curbSouth.castShadow = true;
  scene.add(curbNorth, curbSouth);

  // Flagstone Paver Details (Textured cobblestone pattern)
  for (let px = -7.0; px <= 9.5; px += 1.1) {
    const offsetZ = ((Math.abs(Math.sin(px * 1.5)) * 0.4) - 0.2);
    const paver = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.07, 0.65),
      (Math.sin(px * 3.7) > 0 ? materials.stonePaverLight : materials.stonePaverDark)
    );
    paver.position.set(px, 0.13, 6.5 + offsetZ);
    paver.receiveShadow = true;
    scene.add(paver);
  }

  // Branching South Walkway to West Gazebo (x: -6.5, z: 6.5 to 9.8)
  const gazeboPath = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 3.5), materials.pathStone);
  gazeboPath.position.set(-6.5, 0.12, 8.2);
  gazeboPath.receiveShadow = true;
  scene.add(gazeboPath);

  const gazeboCurbW = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 3.5), materials.stoneCurb);
  gazeboCurbW.position.set(-7.3, 0.15, 8.2);
  const gazeboCurbE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 3.5), materials.stoneCurb);
  gazeboCurbE.position.set(-5.7, 0.15, 8.2);
  scene.add(gazeboCurbW, gazeboCurbE);

  // Patio connector from living room (centered with living room corridor)
  const patio = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 2.6), materials.pathStone);
  patio.position.set(1.0, 0.12, 4.75);
  patio.receiveShadow = true;
  scene.add(patio);

  // Stepping stones connecting Patio to West and East
  const createSteppingStone = (x, z, r = 0.38) => {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, 0.06, 7), materials.stonePaverLight);
    stone.position.set(x, 0.12, z);
    stone.rotation.y = (x * 13 + z * 7) % Math.PI;
    stone.receiveShadow = true;
    scene.add(stone);
  };

  createSteppingStone(-3.0, 6.5, 0.4);
  createSteppingStone(-4.5, 6.5, 0.38);
  createSteppingStone(2.5, 6.5, 0.38);
  createSteppingStone(5.5, 6.5, 0.4);
  createSteppingStone(7.0, 6.5, 0.38);

  // Stepping stones branching into Garden Pond & Bench
  createSteppingStone(10.8, 7.2, 0.35);
  createSteppingStone(11.6, 7.8, 0.35);
  createSteppingStone(12.8, 5.5, 0.35);
  createSteppingStone(13.2, 4.9, 0.35);

  // Streetlamps along walkway with warm night glow
  const createStreetLamp = (x, z) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.3, 8), materials.metalBlack);
    base.position.set(x, 0.25, z);
    base.castShadow = true;
    scene.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), materials.lampHousing);
    pole.position.set(x, 1.45, z);
    pole.castShadow = true;
    scene.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), materials.lampHousing);
    arm.position.set(x + (x > 0 ? -0.2 : 0.2), 2.6, z);
    scene.add(arm);

    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.28), materials.lanternBronze);
    lantern.position.set(x + (x > 0 ? -0.35 : 0.35), 2.45, z);
    scene.add(lantern);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), materials.lampGlow);
    lamp.position.set(x + (x > 0 ? -0.35 : 0.35), 2.45, z);
    scene.add(lamp);

    const light = new THREE.PointLight(0xfef08a, 0, 7.5);
    light.position.set(x + (x > 0 ? -0.35 : 0.35), 2.45, z);
    scene.add(light);
    interactiveLights.push({ light, type: 'outdoor', targetIntensity: 1.2 });
  };

  createStreetLamp(-4.2, 5.1);
  createStreetLamp(3.2, 5.1);
  createStreetLamp(8.2, 5.1);

  // Garden Entrance Arch / Pergola Trellis at path_garden_gate (x: 8.5, z: 6.5)
  const createGardenArch = (x, z) => {
    const postMat = materials.gazeboWood;
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), postMat);
    postL.position.set(x, 1.4, z - 1.05);
    postL.castShadow = true;
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 0.22), postMat);
    postR.position.set(x, 1.4, z + 1.05);
    postR.castShadow = true;
    scene.add(postL, postR);

    // Crossbeam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 2.6), postMat);
    beam.position.set(x, 2.8, z);
    beam.castShadow = true;
    scene.add(beam);

    // Arch Ivy Foliage
    const ivy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45), materials.leavesLight);
    ivy.position.set(x, 2.95, z);
    ivy.castShadow = true;
    scene.add(ivy);

    // Hanging Arch Lantern
    const archLantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.2), materials.lampGlow);
    archLantern.position.set(x, 2.5, z);
    scene.add(archLantern);

    const archLight = new THREE.PointLight(0xfef08a, 0, 6);
    archLight.position.set(x, 2.4, z);
    scene.add(archLight);
    interactiveLights.push({ light: archLight, type: 'outdoor', targetIntensity: 1.0 });
  };

  createGardenArch(8.5, 6.5);

  // ----------------------------------------------------
  // WEST LAWN: COZY WOODEN GAZEBO & RECREATION LOUNGE
  // ----------------------------------------------------
  const createGazebo = (gx, gz) => {
    // Raised Wooden Deck Platform
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 3.6), materials.woodLight);
    deck.position.set(gx, 0.16, gz);
    deck.receiveShadow = true;
    scene.add(deck);

    // 4 Corner Pillars
    const pillarGeo = new THREE.BoxGeometry(0.2, 2.4, 0.2);
    const p1 = new THREE.Mesh(pillarGeo, materials.gazeboWood);
    p1.position.set(gx - 1.5, 1.35, gz - 1.5);
    const p2 = new THREE.Mesh(pillarGeo, materials.gazeboWood);
    p2.position.set(gx + 1.5, 1.35, gz - 1.5);
    const p3 = new THREE.Mesh(pillarGeo, materials.gazeboWood);
    p3.position.set(gx - 1.5, 1.35, gz + 1.5);
    const p4 = new THREE.Mesh(pillarGeo, materials.gazeboWood);
    p4.position.set(gx + 1.5, 1.35, gz + 1.5);
    scene.add(p1, p2, p3, p4);

    // Railings on 3 sides
    const railMat = materials.gazeboWood;
    const railBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.1), railMat);
    railBack.position.set(gx, 0.7, gz + 1.5);
    const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 3.2), railMat);
    railLeft.position.set(gx - 1.5, 0.7, gz);
    scene.add(railBack, railLeft);

    // Built-in Wooden Benches Inside Gazebo
    const benchIn1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.45), materials.woodDark);
    benchIn1.position.set(gx, 0.45, gz + 1.25);
    const benchIn2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 2.5), materials.woodDark);
    benchIn2.position.set(gx - 1.25, 0.45, gz - 0.2);
    scene.add(benchIn1, benchIn2);

    // Pitched Pavilion Roof
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.4, 4), materials.gazeboRoof);
    roof.position.set(gx, 3.25, gz);
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    scene.add(roof);
    registerInteractive(roof, {
      id: 'gazebo',
      name: 'Garden Gazebo',
      tooltip: '🌿 Click to Visit Gazebo',
      activity: 'Play',
      waypoint: 'west_gazebo'
    });

    // Warm Hanging Gazebo Lantern
    const gLantern = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), materials.lampGlow);
    gLantern.position.set(gx, 2.3, gz);
    scene.add(gLantern);

    const gLight = new THREE.PointLight(0xffedd5, 0, 8);
    gLight.position.set(gx, 2.2, gz);
    scene.add(gLight);
    interactiveLights.push({ light: gLight, type: 'outdoor', targetIntensity: 1.4 });
  };

  createGazebo(-6.5, 10.0);

  // Stone Fire Pit with Log Seats
  const firePitRing = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.85, 0.3, 12), materials.stoneCurb);
  firePitRing.position.set(-2.5, 0.2, 9.5);
  firePitRing.castShadow = true;
  registerInteractive(firePitRing, {
    id: 'fire_pit',
    name: 'Cozy Fire Pit',
    tooltip: '🔥 Click to Warm by Fire',
    activity: 'Walk',
    waypoint: 'path_west'
  });
  const firePitCharcoal = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.25, 12), materials.metalBlack);
  firePitCharcoal.position.set(-2.5, 0.22, 9.5);
  const fireEmber = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25), materials.fireEmber);
  fireEmber.position.set(-2.5, 0.4, 9.5);
  scene.add(firePitRing, firePitCharcoal, fireEmber);

  const fireLight = new THREE.PointLight(0xf97316, 0, 5);
  fireLight.position.set(-2.5, 0.6, 9.5);
  scene.add(fireLight);
  interactiveLights.push({ light: fireLight, type: 'outdoor', targetIntensity: 1.2 });

  // 3 Rustic Wooden Log Seats around fire pit
  const createLogSeat = (x, z, rot) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.45, 8), materials.woodDark);
    log.position.set(x, 0.28, z);
    log.rotation.y = rot;
    log.castShadow = true;
    scene.add(log);
  };
  createLogSeat(-3.6, 9.0, 0.2);
  createLogSeat(-1.5, 9.0, -0.4);
  createLogSeat(-2.5, 10.7, 1.1);

  // Picnic Table on West Lawn
  const picnicTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 1.1), materials.woodLight);
  picnicTable.position.set(-10.0, 0.65, 8.5);
  picnicTable.castShadow = true;
  registerInteractive(picnicTable, {
    id: 'picnic',
    name: 'Picnic Table',
    tooltip: '🥪 Click for Outdoor Picnic',
    activity: 'Play',
    waypoint: 'garden_bench'
  });
  const picnicLegs = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.8), materials.woodDark);
  picnicLegs.position.set(-10.0, 0.3, 8.5);
  const picnicBench1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.35), materials.woodLight);
  picnicBench1.position.set(-10.0, 0.38, 7.7);
  const picnicBench2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.35), materials.woodLight);
  picnicBench2.position.set(-10.0, 0.38, 9.3);
  scene.add(picnicTable, picnicLegs, picnicBench1, picnicBench2);

  // Vintage Red Bicycle leaning against patio wall
  const createBicycle = (x, z) => {
    const bikeGroup = new THREE.Group();
    bikeGroup.position.set(x, 0.38, z);
    bikeGroup.rotation.y = 0.4;
    bikeGroup.rotation.z = -0.15; // Leaning

    const wheelGeo = new THREE.TorusGeometry(0.32, 0.04, 8, 16);
    const wheelF = new THREE.Mesh(wheelGeo, materials.metalBlack);
    wheelF.position.set(0.48, 0, 0);
    const wheelB = new THREE.Mesh(wheelGeo, materials.metalBlack);
    wheelB.position.set(-0.48, 0, 0);

    const frameBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), materials.metalRed);
    frameBar.rotation.z = Math.PI / 2;
    frameBar.position.y = 0.22;
    registerInteractive(frameBar, {
      id: 'bike',
      name: 'Vintage Bicycle',
      tooltip: '🚲 Click to Stroll & Ride',
      activity: 'Walk',
      waypoint: 'patio_door'
    });

    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.5), materials.metalWhite);
    handlebar.position.set(0.44, 0.4, 0);

    bikeGroup.add(wheelF, wheelB, frameBar, handlebar);
    scene.add(bikeGroup);
  };
  createBicycle(-2.7, 4.2);

  // Birdhouse on wooden post
  const birdPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 6), materials.woodDark);
  birdPole.position.set(-11.5, 1.0, 6.5);
  const birdHouse = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.35), materials.terracotta);
  birdHouse.position.set(-11.5, 2.1, 6.5);
  const birdRoof = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.25, 4), materials.gazeboRoof);
  birdRoof.position.set(-11.5, 2.4, 6.5);
  birdRoof.rotation.y = Math.PI / 4;
  scene.add(birdPole, birdHouse, birdRoof);

  // ----------------------------------------------------
  // PATIO LOUNGE (Living Room Extension)
  // ----------------------------------------------------
  // Large Outdoor Umbrella with Wicker Chairs
  const umbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), materials.metalWhite);
  umbrellaPole.position.set(-2.0, 1.3, 3.2);
  const umbrellaCanopy = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.6, 8), materials.fabricUmbrella);
  umbrellaCanopy.position.set(-2.0, 2.5, 3.2);
  umbrellaCanopy.castShadow = true;
  scene.add(umbrellaPole, umbrellaCanopy);

  // Patio Lounge Chairs & Drinks Table
  const pChair1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), materials.woodDark);
  pChair1.position.set(-2.5, 0.3, 3.2);
  const pCushion1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.6), materials.fabricCushion);
  pCushion1.position.set(-2.5, 0.48, 3.2);
  const pChair2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), materials.woodDark);
  pChair2.position.set(-1.5, 0.3, 3.2);
  const pTable = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.42, 12), materials.metalWhite);
  pTable.position.set(-2.0, 0.28, 3.7);
  scene.add(pChair1, pCushion1, pChair2, pTable);

  // Potted Topiaries flanking Patio Door
  const createPotTopiary = (x, z) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 8), materials.terracotta);
    pot.position.set(x, 0.32, z);
    pot.castShadow = true;
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35), materials.bushGreen);
    foliage.position.set(x, 0.75, z);
    foliage.castShadow = true;
    scene.add(pot, foliage);
  };
  createPotTopiary(-0.3, 4.6);
  createPotTopiary(2.3, 4.6);

  // ----------------------------------------------------
  // ZONE 6: GARDEN & RECREATION OASIS (x: 9 to 16, z: 4 to 12)
  // ----------------------------------------------------
  // Upgraded Park Bench
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.65), materials.woodLight);
  benchSeat.position.set(13.5, 0.45, 4.5);
  benchSeat.castShadow = true;
  registerInteractive(benchSeat, {
    id: 'bench',
    name: 'Park Bench',
    tooltip: '🌸 Click to Relax in Garden',
    activity: 'Play',
    waypoint: 'garden_bench'
  });
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.6, 0.1), materials.woodLight);
  benchBack.position.set(13.5, 0.75, 4.18);
  benchBack.castShadow = true;
  const benchLegL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.65), materials.metalBlack);
  benchLegL.position.set(12.6, 0.25, 4.5);
  const benchLegR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.65), materials.metalBlack);
  benchLegR.position.set(14.4, 0.25, 4.5);
  scene.add(benchSeat, benchBack, benchLegL, benchLegR);

  // Multi-Tiered Stone Water Fountain Pond (x: 12.5, z: 7.8)
  const pondRim = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.75, 0.35, 20), materials.stoneCurb);
  pondRim.position.set(12.5, 0.22, 7.8);
  pondRim.castShadow = true;
  pondRim.receiveShadow = true;
  registerInteractive(pondRim, {
    id: 'fountain',
    name: 'Stone Fountain',
    tooltip: '⛲ Click to Visit Fountain',
    activity: 'Play',
    waypoint: 'garden_pond'
  });
  const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.25, 20), materials.water);
  pondWater.position.set(12.5, 0.32, 7.8);
  scene.add(pondRim, pondWater);

  // Multi-Tier Fountain Center Column
  const fColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.9, 12), materials.stonePaverLight);
  fColumn.position.set(12.5, 0.65, 7.8);
  const fTier = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.15, 16), materials.stonePaverDark);
  fTier.position.set(12.5, 1.0, 7.8);
  const fTierWater = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 16), materials.water);
  fTierWater.position.set(12.5, 1.06, 7.8);
  const fTopSpout = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), materials.stonePaverLight);
  fTopSpout.position.set(12.5, 1.25, 7.8);
  scene.add(fColumn, fTier, fTierWater, fTopSpout);

  // Water Lily Pads & Lotus Blossoms
  const createLilyPad = (lx, lz) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 8), materials.waterLilyPad);
    pad.position.set(lx, 0.35, lz);
    const flower = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 6), materials.flowerPink);
    flower.position.set(lx, 0.42, lz);
    scene.add(pad, flower);
  };
  createLilyPad(11.8, 7.4);
  createLilyPad(13.1, 8.2);
  createLilyPad(12.3, 8.5);

  // Sculpted Stone Birdbath
  const birdBathStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.7, 8), materials.stonePaverLight);
  birdBathStem.position.set(10.6, 0.42, 4.6);
  const birdBathBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.4, 0.18, 12), materials.stonePaverLight);
  birdBathBowl.position.set(10.6, 0.82, 4.6);
  const birdBathWater = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12), materials.water);
  birdBathWater.position.set(10.6, 0.88, 4.6);
  scene.add(birdBathStem, birdBathBowl, birdBathWater);

  // Garden Wheelbarrow filled with flowers
  const wbBody = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.6), materials.woodDark);
  wbBody.position.set(14.6, 0.38, 7.0);
  wbBody.rotation.y = -0.3;
  wbBody.castShadow = true;
  const wbWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10), materials.metalBlack);
  wbWheel.position.set(15.1, 0.2, 6.8);
  wbWheel.rotation.z = Math.PI / 2;
  const wbFlowers = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35), materials.flowerYellow);
  wbFlowers.position.set(14.6, 0.65, 7.0);
  scene.add(wbBody, wbWheel, wbFlowers);

  // ----------------------------------------------------
  // TREES & NATURAL FOLIAGE (Varied species & colors)
  // ----------------------------------------------------
  // Conifer / Pine Tree
  const createPineTree = (x, z, scale = 1.0) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25 * scale, 0.35 * scale, 1.2 * scale, 6),
      materials.treeTrunk
    );
    trunk.position.set(x, 0.6 * scale, z);
    trunk.castShadow = true;

    const f1 = new THREE.Mesh(new THREE.ConeGeometry(1.5 * scale, 1.6 * scale, 7), materials.leavesPine);
    f1.position.set(x, 1.6 * scale, z);
    f1.castShadow = true;
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(1.15 * scale, 1.4 * scale, 7), materials.leavesDark);
    f2.position.set(x, 2.4 * scale, z);
    f2.castShadow = true;
    const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.8 * scale, 1.2 * scale, 7), materials.leavesPine);
    f3.position.set(x, 3.2 * scale, z);
    f3.castShadow = true;

    scene.add(trunk, f1, f2, f3);
  };

  // Deciduous / Round Canopy Tree (Apple, Cherry, Autumn)
  const createRoundTree = (x, z, leafMat, scale = 1.0, isAppleTree = false) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22 * scale, 0.3 * scale, 1.4 * scale, 6),
      materials.treeTrunkLight
    );
    trunk.position.set(x, 0.7 * scale, z);
    trunk.castShadow = true;

    const foliage = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.3 * scale, 1),
      leafMat
    );
    foliage.position.set(x, 2.0 * scale, z);
    foliage.castShadow = true;
    scene.add(trunk, foliage);

    // Add tiny red apples
    if (isAppleTree) {
      for (let i = 0; i < 7; i++) {
        const apple = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), materials.flowerRed);
        const ang = (i / 7) * Math.PI * 2;
        apple.position.set(
          x + Math.cos(ang) * (0.95 * scale),
          (1.8 + Math.sin(ang * 2) * 0.4) * scale,
          z + Math.sin(ang) * (0.95 * scale)
        );
        scene.add(apple);
      }
    }
  };

  // Place Trees in key scenic locations
  createPineTree(-12.0, 10.5, 1.2);
  createPineTree(15.2, 11.2, 1.3);
  createPineTree(-12.5, -9.5, 1.0);
  createRoundTree(13.6, 2.2, materials.leavesCherry, 1.15); // Cherry blossom near garden bench
  createRoundTree(-8.5, 11.2, materials.leavesAutumn, 1.25); // Vibrant autumn tree on west lawn
  createRoundTree(9.5, 11.0, materials.leavesLight, 1.1, true); // Apple tree in garden
  createRoundTree(14.8, 9.0, materials.leavesDark, 1.1, true);  // Apple tree behind pond

  // Natural Granite Boulders & Rock Clusters
  const createRockCluster = (x, z, scale = 1.0) => {
    const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 * scale), materials.stoneBoulder);
    rock1.position.set(x, 0.35 * scale, z);
    rock1.rotation.set(0.4, 0.6, 0.2);
    rock1.castShadow = true;

    const rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 * scale), materials.stoneCurb);
    rock2.position.set(x + 0.45 * scale, 0.22 * scale, z - 0.2 * scale);
    rock2.rotation.set(-0.3, 0.2, 0.5);

    scene.add(rock1, rock2);
  };

  createRockCluster(-11.2, 10.8, 1.2);
  createRockCluster(14.0, 11.0, 1.0);
  createRockCluster(7.5, 8.5, 0.8);
  createRockCluster(-4.5, 10.8, 0.75);

  // Decorative Boxwood Hedges
  const createHedge = (x, z, w, d) => {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.75, d), materials.bushGreen);
    hedge.position.set(x, 0.42, z);
    hedge.castShadow = true;
    scene.add(hedge);
  };

  createHedge(-1.0, 7.8, 3.5, 0.45);  // Hedge separating path and fire pit
  createHedge(10.2, 5.2, 0.45, 2.0);  // Garden entry hedge

  // Rich Flower Bed Borders
  const createFlowerPatch = (x, z, mat, count = 6, spread = 1.1) => {
    for (let i = 0; i < count; i++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), mat);
      fl.position.set(
        x + (Math.random() - 0.5) * spread,
        0.18,
        z + (Math.random() - 0.5) * spread
      );
      scene.add(fl);
    }
  };

  createFlowerPatch(10.5, 8.8, materials.flowerRed, 8);
  createFlowerPatch(11.8, 9.8, materials.flowerYellow, 8);
  createFlowerPatch(13.8, 6.2, materials.flowerPink, 7);
  createFlowerPatch(14.2, 3.8, materials.flowerPurple, 7);
  createFlowerPatch(-8.0, 7.8, materials.flowerYellow, 6);
  createFlowerPatch(-5.2, 10.8, materials.flowerRed, 6);
  createFlowerPatch(-1.8, 5.8, materials.flowerWhite, 5);

  // ----------------------------------------------------
  // PERIMETER WOODEN SPLIT-RAIL FENCE
  // ----------------------------------------------------
  const createFencePost = (x, z) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.16), materials.fenceWood);
    post.position.set(x, 0.45, z);
    post.castShadow = true;
    scene.add(post);
  };

  const createFenceRail = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dz * dz);
    const angle = Math.atan2(dx, dz);

    const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), materials.fenceWood);
    rail1.position.set((x1 + x2) / 2, 0.65, (z1 + z2) / 2);
    rail1.rotation.y = angle;
    rail1.castShadow = true;

    const rail2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, len), materials.fenceWood);
    rail2.position.set((x1 + x2) / 2, 0.35, (z1 + z2) / 2);
    rail2.rotation.y = angle;
    rail2.castShadow = true;

    scene.add(rail1, rail2);
  };

  // South Perimeter Fence (running along z: 13.0 from x: -12.5 to 15.5)
  for (let fx = -12.5; fx <= 15.5; fx += 2.8) {
    createFencePost(fx, 13.0);
    if (fx + 2.8 <= 15.5) {
      createFenceRail(fx, 13.0, fx + 2.8, 13.0);
    }
  }

  // West Perimeter Fence (running along x: -12.5 from z: 6.0 to 13.0)
  for (let fz = 6.0; fz < 13.0; fz += 2.3) {
    createFencePost(-12.5, fz);
    createFenceRail(-12.5, fz, -12.5, fz + 2.3);
  }

  return {
    interactiveLights,
    interactiveObjects,
    tvScreen,
    materials
  };
}

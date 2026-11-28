import * as THREE from 'three';

// Waypoint Graph connecting all 6 zones:
// 1. Bedroom (x: -9, z: -7)
// 2. Kitchen (x: 4, z: -7)
// 3. Living Room (x: -2, z: 0)
// 4. Office (x: 8, z: 0)
// 5. Outdoor Walking Path (x: -3 to 9, z: 7)
// 6. Garden / Recreation Area (x: 10, z: 8)

export const WAYPOINTS = {
  // Bedroom (Clean path out of room through door opening at z: -4.8)
  'bed': { pos: new THREE.Vector3(-9.2, 0, -8.2), zone: 'bedroom', anchor: 'bed' },
  'bedroom_center': { pos: new THREE.Vector3(-7.5, 0, -5.0), zone: 'bedroom' },
  'bedroom_door': { pos: new THREE.Vector3(-5.5, 0, -4.8), zone: 'bedroom' },

  // Hallway connector (wide open passage between rooms)
  'hallway_west': { pos: new THREE.Vector3(-3.5, 0, -4.8), zone: 'living_room' },
  'living_corridor': { pos: new THREE.Vector3(1.0, 0, 0.2), zone: 'living_room' },

  // Living Room (Approaches sofa from open front without crossing coffee table or TV)
  'living_sofa_approach': { pos: new THREE.Vector3(-0.2, 0, -1.6), zone: 'living_room' },
  'living_sofa': { pos: new THREE.Vector3(-1.5, 0, -1.6), zone: 'living_room', anchor: 'sofa' },

  // Kitchen (Clean entry; dining_chair is on the chair south of table, not inside the table)
  'kitchen_door': { pos: new THREE.Vector3(2.0, 0, -4.5), zone: 'kitchen' },
  'kitchen_center': { pos: new THREE.Vector3(4.2, 0, -4.8), zone: 'kitchen' },
  'dining_chair': { pos: new THREE.Vector3(4.2, 0, -6.0), zone: 'kitchen', anchor: 'dining_chair' },
  'kitchen_stove': { pos: new THREE.Vector3(7.0, 0, -6.0), zone: 'kitchen', anchor: 'stove' },

  // Office (Doorway at z: -0.2 is wide open; chair at z: 1.0 faces desk at z: 2.0)
  'office_door': { pos: new THREE.Vector3(5.5, 0, -0.2), zone: 'office' },
  'office_center': { pos: new THREE.Vector3(7.5, 0, -0.2), zone: 'office' },
  'desk_chair': { pos: new THREE.Vector3(9.2, 0, 1.0), zone: 'office', anchor: 'desk_chair' },

  // Outdoor Walking Path & Patio Connector
  'patio_door': { pos: new THREE.Vector3(1.0, 0, 4.2), zone: 'outdoor_path' },
  'path_start': { pos: new THREE.Vector3(1.0, 0, 6.5), zone: 'outdoor_path' },
  'path_west': { pos: new THREE.Vector3(-5.0, 0, 6.5), zone: 'outdoor_path' },
  'west_gazebo': { pos: new THREE.Vector3(-6.5, 0, 9.5), zone: 'outdoor_path', anchor: 'gazebo' },
  'path_south_mid': { pos: new THREE.Vector3(1.0, 0, 9.5), zone: 'outdoor_path' },
  'path_east': { pos: new THREE.Vector3(5.0, 0, 6.5), zone: 'outdoor_path' },
  'path_garden_gate': { pos: new THREE.Vector3(8.5, 0, 6.5), zone: 'outdoor_path' },

  // Garden / Recreation Oasis
  'garden_entrance': { pos: new THREE.Vector3(10.0, 0, 6.5), zone: 'garden' },
  'garden_center': { pos: new THREE.Vector3(12.0, 0, 6.0), zone: 'garden' },
  'garden_bench': { pos: new THREE.Vector3(13.5, 0, 4.5), zone: 'garden', anchor: 'garden_bench' },
  'garden_pond': { pos: new THREE.Vector3(11.0, 0, 8.5), zone: 'garden' },
  'garden_play_area': { pos: new THREE.Vector3(12.5, 0, 9.5), zone: 'garden', anchor: 'play_area' }
};

// Scenic loop circuit for continuous walking strolls
export const SCENIC_WALK_CIRCUIT = [
  'path_start',
  'path_east',
  'path_garden_gate',
  'garden_entrance',
  'garden_center',
  'garden_bench',
  'garden_center',
  'garden_pond',
  'garden_play_area',
  'garden_pond',
  'garden_entrance',
  'path_garden_gate',
  'path_east',
  'path_start',
  'path_west',
  'west_gazebo',
  'path_south_mid',
  'path_start'
];

// Graph Edges (bidirectional navigation connections, 100% collision-free)
export const EDGES = [
  ['bed', 'bedroom_center'],
  ['bedroom_center', 'bedroom_door'],
  ['bedroom_door', 'hallway_west'],
  ['hallway_west', 'living_corridor'],

  ['living_corridor', 'living_sofa_approach'],
  ['living_sofa_approach', 'living_sofa'],
  ['living_corridor', 'patio_door'],

  ['hallway_west', 'kitchen_door'],
  ['living_corridor', 'kitchen_door'],
  ['kitchen_door', 'kitchen_center'],
  ['kitchen_center', 'dining_chair'],
  ['kitchen_center', 'kitchen_stove'],

  ['kitchen_door', 'office_door'],
  ['living_corridor', 'office_door'],
  ['office_door', 'office_center'],
  ['office_center', 'desk_chair'],

  ['patio_door', 'path_start'],
  ['path_start', 'path_west'],
  ['path_west', 'west_gazebo'],
  ['west_gazebo', 'path_south_mid'],
  ['path_south_mid', 'path_start'],
  ['path_start', 'path_east'],
  ['path_east', 'path_garden_gate'],

  ['path_garden_gate', 'garden_entrance'],
  ['garden_entrance', 'garden_center'],
  ['garden_center', 'garden_bench'],
  ['garden_center', 'garden_pond'],
  ['garden_pond', 'garden_play_area'],
  ['garden_center', 'garden_play_area']
];

// Build adjacency map for pathfinding
const ADJACENCY = {};
Object.keys(WAYPOINTS).forEach(key => {
  ADJACENCY[key] = [];
});

EDGES.forEach(([u, v]) => {
  if (ADJACENCY[u] && ADJACENCY[v]) {
    ADJACENCY[u].push(v);
    ADJACENCY[v].push(u);
  }
});

/**
 * Finds shortest sequence of waypoint keys using Breadth-First Search (BFS)
 */
export function findPath(startKey, targetKey) {
  if (!WAYPOINTS[startKey] || !WAYPOINTS[targetKey]) return [startKey];
  if (startKey === targetKey) return [startKey];

  const queue = [[startKey]];
  const visited = new Set([startKey]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];

    if (current === targetKey) {
      return path;
    }

    const neighbors = ADJACENCY[current] || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }

  // Fallback direct path if graph was disconnected
  return [startKey, targetKey];
}

/**
 * Maps an activity string to the primary waypoint key
 */
export function getWaypointForActivity(activity) {
  switch (activity) {
    case 'Sleep':
      return 'bed';
    case 'Wake':
      return 'bedroom_center';
    case 'Eat':
      return 'dining_chair';
    case 'Work':
      return 'desk_chair';
    case 'Walk':
      return 'path_start';
    case 'Play':
      return 'garden_play_area';
    case 'Home':
    case 'Relax':
      return 'living_sofa';
    case 'Idle':
    default:
      return 'living_corridor';
  }
}

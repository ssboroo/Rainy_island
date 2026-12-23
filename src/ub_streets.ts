import type { WorldPath } from "./types";

const blockX = [-105, -85, -65, -45, -25, 25, 45, 65, 85, 105];
const blockZ = [-80, -54, -28, 28, 54, 80];

export const UB_LOTS = blockZ.flatMap((z) => blockX.map((x) => ({ x, z, yaw: 0 })))
  .sort((a, b) => Math.abs(a.x) + Math.abs(a.z) - Math.abs(b.x) - Math.abs(b.z))
  // The north-west corner needs an inland setback. Keep the historic indices fixed.
  .map(lot => lot.x === -105 && lot.z === -80 ? { ...lot, x: -101, z: -74 } : lot);

export const UB_STREETS: WorldPath[] = [
  ...[-93, -67, -41, 41, 67, 93].map((z, i): WorldPath => ({
    id: z === 41 ? "ub-grid-peace-avenue" : `ub-grid-avenue-${i}`, kind: "road", points: [[-118, z], [118, z]],
  })),
  ...[-115, -95, -75, -55, -35, -15, 15, 35, 55, 75, 95, 115].map((x, i): WorldPath => ({
    id: `ub-grid-street-${i}`, kind: "road", points: [[x, -93], [x, 93]],
  })),
  { id: "ub-grid-river-link", kind: "road", points: [[55, 93], [55, 135]] },
  { id: "ub-grid-peace-west", kind: "road", points: [[-118, 0], [-15, 0]] },
  { id: "ub-grid-peace-east", kind: "road", points: [[15, 0], [118, 0]] },
];

export const UB_PARKING = { x: 19, z: 19 };
export const UB_CITY_LAYOUT = "ub-studio-parking-sedan";

export const UB_RIVER = { southBank: 129, northBank: 112, bridgeX: 55, bridgeHalfWidth: 3.7 };
export const UB_FOUNTAINS = [
  { x: 0, z: 32, radius: 4 },
  { x: -66, z: 103, radius: 3.3 },
  { x: 67, z: 103, radius: 3.3 },
] as const;

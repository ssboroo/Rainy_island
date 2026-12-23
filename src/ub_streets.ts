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
  { id: "ub-grid-river-west", kind: "road", points: [[-55, 93], [-55, 136]] },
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

// All three crossings use the same bank profile as the visible river and maps.
export const TUUL_CROSSINGS = [
  { x: -55, half: 4.0, foot: false },
  { x: 0, half: 2.1, foot: true },
  { x: UB_RIVER.bridgeX, half: 4.0, foot: false },
];
export const TUUL_END = 124;
export function riverSection(x: number) {
  const bend = 1.9*Math.sin(x*.063+.1) + 1.05*Math.sin(x*.131);
  const tip = Math.min(1, Math.max(0, (Math.abs(x)-107)/17));
  const half = (8.15 + .85*Math.cos(x*.085)) * Math.sqrt(1-tip*tip);
  const middle = (UB_RIVER.southBank + UB_RIVER.northBank)/2 + bend;
  return { north: middle-half, south: middle+half, middle };
}
const samples = Array.from({length: TUUL_END + 1}, (_, i) => i * 2 - TUUL_END);
export const TUUL_OUTLINE = [
  ...samples.map(x => [x, riverSection(x).north]),
  ...samples.reverse().map(x => [x, riverSection(x).south]),
];
export function riverBarrier(x: number, z: number, driving=false) {
  if(Math.abs(x)>=TUUL_END) return z;
  const {north,south,middle}=riverSection(x);
  if(z<=north-.35 || z>=south+.35) return z;
  if(TUUL_CROSSINGS.some(b=>!(driving && b.foot) && Math.abs(x-b.x)<b.half-(driving?1.35:.5)))return z;
  return z<middle?north-.35:south+.35;
}
export function bridgeHeight(x: number,z: number) {
  const b=TUUL_CROSSINGS.find(b=>Math.abs(x-b.x)<b.half);
  if(!b)return 0;
  const t=(z-riverSection(b.x).middle)/13;
  return Math.abs(t)>1 ? 0 : .19+(b.foot?2.4:.34)*(1-t*t);
}

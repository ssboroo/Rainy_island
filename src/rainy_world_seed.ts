import {
  RAINY_CAMP_COORDS,
  RAINY_LANDMARK_IDS,
  RAINY_PROJECTS,
  type ProjectEmblemKind,
  type RainyProject,
} from "./rainy_portfolio_data";
import type {
  VoxelOp,
  VoxelPart,
  WorldCreation,
  WorldPath,
  WorldProp,
  WorldStateSnapshot,
  WorldTerrainZone,
  WorldVillager,
} from "./types";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

/**
 * Builds an authentic micro-voxel Mongolian Grand Ger (Төв Өргөө) for RAINY.
 * Cylindrical white felt walls, tension bands, carved vermilion-red south door,
 * conical felt roof with painted wooden toono crown, and gently rising hearth smoke.
 */
function buildGrandHomeGerBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "RAINY — Төв Өргөө",
    description: "RAINY's Central Grand Ger. Click to read About RAINY & the story of this island.",
    category: "building",
    scaleClass: "large",
    palette: {
      felt: "#f8f4ea",
      feltShade: "#e8e0cf",
      feltTrim: "#dcd3be",
      doorRed: "#c73c2e",
      doorFrame: "#8c2c22",
      wood: "#a36836",
      woodDark: "#6b4222",
      gold: "#eab844",
      khadagBlue: "#2d7ec9",
      bandRope: "#5e4632",
      hearth: "#ff9b3d",
      stone: "#9a968c",
      smoke: "#eef3f7",
    },
    ops: [
      // Low stone foundation ring
      { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 11.2, color: "stone" },
      // Main cylindrical felt wall (khana)
      { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 11, cz: 0, radius: 10.4, color: "felt" },
      // Decorative felt tension bands & Mongolian cobalt/gold ornamental belt
      { op: "ring", axis: "y", cx: 0, y0: 4, y1: 5, cz: 0, outerR: 10.7, innerR: 9.8, color: "bandRope" },
      { op: "ring", axis: "y", cx: 0, y0: 8, y1: 9, cz: 0, outerR: 10.8, innerR: 9.8, color: "khadagBlue" },
      { op: "ring", axis: "y", cx: 0, y0: 10, y1: 11, cz: 0, outerR: 10.8, innerR: 9.8, color: "gold" },
      // Conical felt roof rising smoothly toward the toono crown
      { op: "cone", cx: 0, y0: 11, y1: 18, cz: 0, rBottom: 10.9, rTop: 3.4, color: "feltShade" },
      { op: "ring", axis: "y", cx: 0, y0: 13, y1: 14, cz: 0, outerR: 8.8, innerR: 7.4, color: "doorRed" },
      // Carved wooden Toono (sky crown) & rim
      { op: "ring", axis: "y", cx: 0, y0: 18, y1: 20, cz: 0, outerR: 3.7, innerR: 2.3, color: "doorRed" },
      { op: "box", x0: -3, y0: 19, z0: 0, x1: 3, y1: 20, z1: 1, color: "gold" },
      { op: "box", x0: 0, y0: 19, z0: -3, x1: 1, y1: 20, z1: 3, color: "gold" },
      // Warm glowing interior hearth visible through toono
      { op: "cylinder", axis: "y", cx: 0, y0: 17, y1: 19, cz: 0, radius: 1.9, color: "hearth", emit: 1.1 },
      // South-facing (+Z) carved traditional wooden entrance portal
      { op: "box", x0: -3, y0: 1, z0: 9, x1: 3, y1: 10, z1: 12, color: "doorFrame" },
      { op: "box", x0: -2, y0: 2, z0: 10, x1: 2, y1: 9, z1: 12, color: "doorRed" },
      { op: "box", x0: -1, y0: 5, z0: 11, x1: 1, y1: 7, z1: 13, color: "gold", emit: 0.45 },
      // Carved threshold step & timber awning beams
      { op: "box", x0: -4, y0: 0, z0: 11, x1: 4, y1: 1, z1: 14, color: "woodDark" },
      { op: "box", x0: -4, y0: 10, z0: 10, x1: 4, y1: 11, z1: 13, color: "wood" },
      // Side hitching lantern posts flanking the grand entrance
      { op: "box", x0: 5, y0: 1, z0: 10, x1: 6, y1: 7, z1: 11, color: "woodDark", mirrorX: true },
      { op: "box", x0: 5, y0: 7, z0: 10, x1: 6, y1: 9, z1: 11, color: "hearth", emit: 1.25, mirrorX: true },
    ],
    parts: [
      {
        name: "hearth-smoke",
        kind: "bob",
        speed: 1.15,
        amp: 0.42,
        pivot: [0, 22, 0],
        ops: [
          { op: "sphere", cx: 0, cy: 0, cz: 0, rx: 1.3, ry: 1.1, rz: 1.3, color: "smoke" },
          { op: "sphere", cx: 1, cy: 2, cz: -1, rx: 1.0, ry: 0.9, rz: 1.0, color: "smoke" },
          { op: "sphere", cx: -1, cy: 4, cz: 0, rx: 0.8, ry: 0.7, rz: 0.8, color: "smoke" },
        ],
      },
    ],
  });
}

/**
 * Generates an iconic animated micro-voxel rooftop emblem unique to each of RAINY's 16 projects.
 */
function buildProjectEmblemPart(kind: ProjectEmblemKind): VoxelPart {
  switch (kind) {
    case "microphone":
      return {
        name: "voice-mic-beacon",
        kind: "bob",
        speed: 1.6,
        amp: 0.35,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: -1, x1: 1, y1: 2, z1: 1, color: "woodDark" },
          { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 7, cz: 0, radius: 1.8, color: "accent", emit: 0.55 },
          { op: "ring", axis: "y", cx: 0, y0: 4, y1: 5, cz: 0, outerR: 2.3, innerR: 1.7, color: "gold", emit: 0.8 },
        ],
      };
    case "cinema":
      return {
        name: "video-reel-beacon",
        kind: "spinY",
        speed: 0.95,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -3, y0: 1, z0: -2, x1: 2, y1: 5, z1: 2, color: "accent" },
          { op: "cone", cx: 3, y0: 2, y1: 4, cz: 0, rBottom: 1.5, rTop: 0.8, color: "gold", emit: 0.85 },
          { op: "cylinder", axis: "z", cx: -2, cy: 6, z0: -1, z1: 1, radius: 1.4, color: "woodDark" },
          { op: "cylinder", axis: "z", cx: 1, cy: 6, z0: -1, z1: 1, radius: 1.4, color: "woodDark" },
        ],
      };
    case "arch":
      return {
        name: "vista-arch-beacon",
        kind: "spinY",
        speed: 0.55,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -3, y0: 0, z0: -2, x1: 3, y1: 1, z1: 2, color: "gold" },
          { op: "arch", cx: 0, y0: 1, cz: 0, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "accent" },
          { op: "sphere", cx: 0, cy: 7, cz: 0, rx: 1.1, ry: 1.1, rz: 1.1, color: "glow", emit: 1.1 },
        ],
      };
    case "shield":
      return {
        name: "kuber-shield-beacon",
        kind: "spinY",
        speed: 0.85,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -2, y0: 1, z0: -1, x1: 2, y1: 6, z1: 1, color: "accent" },
          { op: "box", x0: -1, y0: 0, z0: -1, x1: 1, y1: 1, z1: 1, color: "accent" },
          { op: "box", x0: -1, y0: 2, z0: -1, x1: 1, y1: 5, z1: 2, color: "glow", emit: 1.0 },
        ],
      };
    case "pharmacy":
      return {
        name: "pharmacy-cross-beacon",
        kind: "spinY",
        speed: 0.7,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: -1, x1: 1, y1: 6, z1: 1, color: "accent", emit: 0.7 },
          { op: "box", x0: -3, y0: 2, z0: -1, x1: 3, y1: 4, z1: 1, color: "accent", emit: 0.7 },
        ],
      };
    case "neural":
      return {
        name: "llm-crystal-beacon",
        kind: "spinY",
        speed: 1.1,
        pivot: [0, 17, 0],
        ops: [
          { op: "cone", cx: 0, y0: 3, y1: 7, cz: 0, rBottom: 2.0, rTop: 0.4, color: "accent", emit: 0.7 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.5, rTop: 2.0, color: "glow", emit: 0.9 },
          { op: "ring", axis: "y", cx: 0, y0: 3, y1: 4, cz: 0, outerR: 3.1, innerR: 2.4, color: "gold", emit: 0.6 },
        ],
      };
    case "crystal":
      return {
        name: "beauty-gem-beacon",
        kind: "spinY",
        speed: 0.9,
        pivot: [0, 17, 0],
        ops: [
          { op: "cone", cx: 0, y0: 3, y1: 6, cz: 0, rBottom: 2.3, rTop: 0.7, color: "accent", emit: 0.65 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.6, rTop: 2.3, color: "glow", emit: 0.85 },
        ],
      };
    case "studio":
      return {
        name: "studio-twin-beacon",
        kind: "spinY",
        speed: 0.85,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -3, y0: 1, z0: -1, x1: -1, y1: 5, z1: 1, color: "accent", emit: 0.7 },
          { op: "box", x0: 1, y0: 1, z0: -1, x1: 3, y1: 5, z1: 1, color: "gold", emit: 0.8 },
          { op: "box", x0: -2, y0: 5, z0: -1, x1: 2, y1: 6, z1: 1, color: "glow", emit: 0.9 },
        ],
      };
    case "signal":
      return {
        name: "boost-spire-beacon",
        kind: "bob",
        speed: 1.75,
        amp: 0.35,
        pivot: [0, 17, 0],
        ops: [
          { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 5, cz: 0, radius: 1.2, color: "accent" },
          { op: "cone", cx: 0, y0: 5, y1: 8, cz: 0, rBottom: 2.1, rTop: 0.3, color: "gold", emit: 0.95 },
        ],
      };
    case "download":
      return {
        name: "download-arrow-beacon",
        kind: "bob",
        speed: 1.85,
        amp: 0.4,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -1, y0: 3, z0: -1, x1: 1, y1: 7, z1: 1, color: "accent", emit: 0.6 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.4, rTop: 2.4, color: "gold", emit: 0.9 },
        ],
      };
    case "chat":
      return {
        name: "chat-bubble-beacon",
        kind: "bob",
        speed: 1.4,
        amp: 0.32,
        pivot: [0, 17, 0],
        ops: [
          { op: "roundedBox", x0: -3, y0: 1, z0: -1, x1: 3, y1: 5, z1: 1, radius: 1, color: "accent", emit: 0.55 },
          { op: "box", x0: -2, y0: 3, z0: 1, x1: -1, y1: 4, z1: 2, color: "glow", emit: 1.0 },
          { op: "box", x0: 0, y0: 3, z0: 1, x1: 1, y1: 4, z1: 2, color: "glow", emit: 1.0 },
        ],
      };
    case "chalkboard":
      return {
        name: "teacher-book-beacon",
        kind: "bob",
        speed: 1.25,
        amp: 0.28,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -3, y0: 1, z0: -1, x1: 3, y1: 5, z1: 1, color: "woodDark" },
          { op: "box", x0: -2, y0: 2, z0: 0, x1: 2, y1: 4, z1: 2, color: "accent", emit: 0.5 },
        ],
      };
    case "scroll":
      return {
        name: "pdf-scroll-beacon",
        kind: "spinY",
        speed: 0.6,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -2, y0: 0, z0: -2, x1: 2, y1: 5, z1: 2, color: "felt" },
          { op: "box", x0: -2, y0: 4, z0: -2, x1: 2, y1: 5, z1: 2, color: "accent", emit: 0.65 },
        ],
      };
    case "compass":
      return {
        name: "connect-compass-beacon",
        kind: "spinY",
        speed: 1.0,
        pivot: [0, 17, 0],
        ops: [
          { op: "ring", axis: "y", cx: 0, y0: 2, y1: 3, cz: 0, outerR: 2.6, innerR: 1.8, color: "gold" },
          { op: "box", x0: -3, y0: 2, z0: 0, x1: 3, y1: 4, z1: 1, color: "accent", emit: 0.7 },
        ],
      };
    case "mobile":
      return {
        name: "mobile-slate-beacon",
        kind: "bob",
        speed: 1.5,
        amp: 0.3,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -2, y0: 0, z0: -1, x1: 2, y1: 6, z1: 1, color: "woodDark" },
          { op: "box", x0: -1, y0: 1, z0: 0, x1: 1, y1: 5, z1: 2, color: "glow", emit: 0.95 },
        ],
      };
    case "shop":
    default:
      return {
        name: "shop-lantern-beacon",
        kind: "spinY",
        speed: 0.75,
        pivot: [0, 17, 0],
        ops: [
          { op: "box", x0: -2, y0: 1, z0: -2, x1: 2, y1: 5, z1: 2, color: "accent", emit: 0.6 },
          { op: "roofPyramid", x0: -3, yBase: 5, z0: -3, x1: 3, z1: 3, color: "gold" },
        ],
      };
  }
}

/**
 * Builds one of RAINY's 16 unique Mongolian Project Gers (Өртөө).
 */
function buildProjectGerBlueprint(project: RainyProject) {
  const ops: VoxelOp[] = [
    // Low steppe stone base
    { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 1, cz: 0, radius: 8.2, color: "stone" },
    // Cylindrical white-felt wall
    { op: "cylinder", axis: "y", cx: 0, y0: 1, y1: 8, cz: 0, radius: 7.5, color: "felt" },
    // Lower rope band & signature project color band
    { op: "ring", axis: "y", cx: 0, y0: 3, y1: 4, cz: 0, outerR: 7.8, innerR: 7.0, color: "feltShade" },
    { op: "ring", axis: "y", cx: 0, y0: 6, y1: 8, cz: 0, outerR: 7.9, innerR: 7.0, color: "accent" },
    // Conical roof
    { op: "cone", cx: 0, y0: 8, y1: 14, cz: 0, rBottom: 8.1, rTop: 2.5, color: "roofTint" },
    // Toono crown ring
    { op: "ring", axis: "y", cx: 0, y0: 14, y1: 15, cz: 0, outerR: 2.8, innerR: 1.6, color: "accent" },
    // Carved wooden entrance door (+Z)
    { op: "box", x0: -2, y0: 1, z0: 6, x1: 2, y1: 7, z1: 9, color: "woodDark" },
    { op: "box", x0: -1, y0: 2, z0: 7, x1: 1, y1: 6, z1: 9, color: "accent" },
    { op: "box", x0: -3, y0: 7, z0: 7, x1: 3, y1: 8, z1: 10, color: "gold" },
    // Warm entrance step & doorway glow
    { op: "box", x0: -3, y0: 0, z0: 8, x1: 3, y1: 1, z1: 10, color: "stone" },
    { op: "box", x0: 3, y0: 4, z0: 7, x1: 4, y1: 6, z1: 8, color: "glow", emit: 1.05, mirrorX: true },
  ];

  return normalizeAndGroundBlueprint({
    name: project.title,
    description: `${project.stationName.mn} · ${project.summary.en}`,
    category: "building",
    scaleClass: "medium",
    palette: {
      felt: "#f8f4ea",
      feltShade: "#e3dbc8",
      roofTint: project.colorHex,
      accent: project.accentHex,
      woodDark: "#694123",
      gold: "#ebc04d",
      stone: "#9e988d",
      glow: "#ffe49e",
    },
    ops,
    parts: [buildProjectEmblemPart(project.emblem)],
  });
}

function buildMailboxBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "RAINY Mailbox · Холбоо барих",
    description: "Camp postbox for contacting RAINY via email or Telegram.",
    category: "prop",
    scaleClass: "small",
    palette: {
      wood: "#7c4e2a",
      boxBlue: "#2f6ea8",
      boxTrim: "#f4efe2",
      flagRed: "#d9473a",
      gold: "#ebc04d",
      stone: "#9a958b",
    },
    ops: [
      { op: "box", x0: -3, y0: 0, z0: -3, x1: 3, y1: 1, z1: 3, color: "stone" },
      { op: "box", x0: -1, y0: 1, z0: -1, x1: 1, y1: 9, z1: 1, color: "wood" },
      { op: "roundedBox", x0: -3, y0: 9, z0: -4, x1: 3, y1: 14, z1: 4, radius: 1.2, color: "boxBlue" },
      { op: "box", x0: -2, y0: 10, z0: 4, x1: 2, y1: 13, z1: 5, color: "boxTrim" },
      { op: "box", x0: -1, y0: 11, z0: 5, x1: 1, y1: 12, z1: 6, color: "gold", emit: 0.7 },
    ],
    parts: [
      {
        name: "mail-flag",
        kind: "swingX",
        speed: 1.4,
        amp: 0.25,
        pivot: [4, 12, 0],
        ops: [
          { op: "box", x0: 0, y0: 0, z0: 0, x1: 1, y1: 4, z1: 1, color: "flagRed" },
          { op: "box", x0: 0, y0: 3, z0: 1, x1: 1, y1: 5, z1: 3, color: "flagRed", emit: 0.5 },
        ],
      },
    ],
  });
}

function buildSteppeOvooBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Тал нутгийн Овоо · Heritage",
    description: "Sacred Mongolian stone cairn draped in sky-blue khadags. Click to read Heritage notes.",
    category: "prop",
    scaleClass: "medium",
    palette: {
      rock: "#888a8f",
      rockDark: "#63666c",
      rockLight: "#aba9a1",
      wood: "#7e5330",
      khadagBlue: "#2d87d9",
      khadagSky: "#68b5f5",
      khadagGold: "#f2c34e",
      khadagWhite: "#f7f6f0",
    },
    ops: [
      { op: "cone", cx: 0, y0: 0, y1: 7, cz: 0, rBottom: 6.5, rTop: 2.2, color: "rock" },
      { op: "sphere", cx: -3, cy: 2, cz: 3, rx: 2.4, ry: 1.8, rz: 2.2, color: "rockDark" },
      { op: "sphere", cx: 3, cy: 2, cz: -2, rx: 2.2, ry: 1.7, rz: 2.4, color: "rockLight" },
      { op: "sphere", cx: 2, cy: 4, cz: 2, rx: 1.9, ry: 1.4, rz: 1.9, color: "rockDark" },
      // Central timber prayer staff & side poles
      { op: "cylinder", axis: "y", cx: 0, y0: 6, y1: 17, cz: 0, radius: 0.7, color: "wood" },
      { op: "line", x0: -2, y0: 5, z0: 1, x1: -4, y1: 14, z1: 2, radius: 0.6, color: "wood" },
      { op: "line", x0: 2, y0: 5, z0: -1, x1: 4, y1: 14, z1: -2, radius: 0.6, color: "wood" },
      // Wrapped ceremonial blue khadags
      { op: "ring", axis: "y", cx: 0, y0: 8, y1: 10, cz: 0, outerR: 2.1, innerR: 0.9, color: "khadagBlue" },
      { op: "box", x0: -1, y0: 15, z0: -1, x1: 1, y1: 17, z1: 1, color: "khadagGold", emit: 0.8 },
    ],
    parts: [
      {
        name: "khadag-ribbons",
        kind: "swingZ",
        speed: 2.1,
        amp: 0.22,
        pivot: [0, 14, 0],
        ops: [
          { op: "box", x0: 1, y0: -2, z0: 0, x1: 5, y1: 0, z1: 1, color: "khadagBlue" },
          { op: "box", x0: -5, y0: -1, z0: -1, x1: -1, y1: 1, z1: 0, color: "khadagSky" },
          { op: "box", x0: 0, y0: -3, z0: 1, x1: 3, y1: -1, z1: 2, color: "khadagWhite" },
        ],
      },
    ],
  });
}

function buildSteppeHorseBlueprint(name: string, coatHex: string, maneHex: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Mongolian steppe horse grazing around the ger camp.",
    category: "creature",
    scaleClass: "small",
    palette: {
      coat: coatHex,
      mane: maneHex,
      hoof: "#2c2826",
      saddle: "#c43f32",
      gold: "#ebc04d",
    },
    ops: [
      // Four legs
      { op: "box", x0: 1, y0: 0, z0: 3, x1: 2, y1: 5, z1: 4, color: "coat", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -4, x1: 2, y1: 5, z1: -3, color: "coat", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: 3, x1: 2, y1: 1, z1: 4, color: "hoof", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -4, x1: 2, y1: 1, z1: -3, color: "hoof", mirrorX: true },
      // Barrel torso & traditional Mongolian saddle
      { op: "roundedBox", x0: -2, y0: 5, z0: -5, x1: 2, y1: 9, z1: 5, radius: 1.0, color: "coat" },
      { op: "box", x0: -2, y0: 9, z0: -2, x1: 2, y1: 10, z1: 2, color: "saddle" },
      { op: "box", x0: -1, y0: 10, z0: -1, x1: 1, y1: 11, z1: 1, color: "gold" },
      // Tail
      { op: "box", x0: 0, y0: 4, z0: -6, x1: 1, y1: 8, z1: -5, color: "mane" },
    ],
    parts: [
      {
        name: "horse-neck-head",
        kind: "swingX",
        speed: 1.6,
        amp: 0.16,
        pivot: [0, 8, 4],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: 0, x1: 1, y1: 4, z1: 2, color: "coat" },
          { op: "box", x0: -1, y0: 3, z0: 1, x1: 1, y1: 5, z1: 5, color: "coat" },
          { op: "box", x0: 0, y0: 1, z0: -1, x1: 1, y1: 5, z1: 0, color: "mane" },
        ],
      },
    ],
  });
}

function buildSteppeSheepBlueprint(name: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Fluffy steppe sheep grazing near the ger pasture.",
    category: "creature",
    scaleClass: "tiny",
    palette: {
      wool: "#faf7f0",
      woolShade: "#e6dfd0",
      face: "#3b3532",
      hoof: "#2c2826",
    },
    ops: [
      { op: "box", x0: 1, y0: 0, z0: 2, x1: 2, y1: 3, z1: 3, color: "hoof", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -3, x1: 2, y1: 3, z1: -2, color: "hoof", mirrorX: true },
      { op: "roundedBox", x0: -3, y0: 3, z0: -4, x1: 3, y1: 8, z1: 4, radius: 1.5, color: "wool" },
      { op: "box", x0: -2, y0: 4, z0: 4, x1: 2, y1: 7, z1: 6, color: "face" },
      { op: "box", x0: -1, y0: 7, z0: 3, x1: 1, y1: 8, z1: 5, color: "woolShade" },
    ],
    parts: [],
  });
}

function buildSteppeEagleBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Steppe Golden Eagle",
    description: "Golden eagle soaring high above RAINY's nomadic ger camp.",
    category: "aircraft",
    scaleClass: "small",
    palette: {
      feather: "#5b422e",
      wingTip: "#35261c",
      goldCrown: "#d9a23b",
      beak: "#f0c243",
    },
    ops: [
      { op: "roundedBox", x0: -2, y0: 1, z0: -4, x1: 2, y1: 3, z1: 4, radius: 0.8, color: "feather" },
      { op: "box", x0: -1, y0: 2, z0: 4, x1: 1, y1: 4, z1: 6, color: "goldCrown" },
      { op: "box", x0: 0, y0: 2, z0: 6, x1: 1, y1: 3, z1: 7, color: "beak" },
      { op: "box", x0: -2, y0: 1, z0: -7, x1: 2, y1: 2, z1: -4, color: "wingTip" },
    ],
    parts: [
      {
        name: "left-wing",
        kind: "swingZ",
        speed: 3.1,
        amp: 0.28,
        pivot: [-2, 2, 0],
        ops: [
          { op: "box", x0: -9, y0: 0, z0: -2, x1: 0, y1: 1, z1: 2, color: "feather" },
          { op: "box", x0: -11, y0: 0, z0: -2, x1: -8, y1: 1, z1: 1, color: "wingTip" },
        ],
      },
      {
        name: "right-wing",
        kind: "swingZ",
        speed: 3.1,
        amp: -0.28,
        pivot: [2, 2, 0],
        ops: [
          { op: "box", x0: 0, y0: 0, z0: -2, x1: 9, y1: 1, z1: 2, color: "feather" },
          { op: "box", x0: 8, y0: 0, z0: -2, x1: 11, y1: 1, z1: 1, color: "wingTip" },
        ],
      },
    ],
  });
}

function buildNomadCartBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Nomadic Timber Cart",
    description: "Traditional wooden steppe cart parked beside RAINY's central ger.",
    category: "prop",
    scaleClass: "small",
    palette: {
      wood: "#9c6738",
      woodDark: "#6a4222",
      felt: "#f5efe2",
      crate: "#d19b58",
      red: "#c24436",
    },
    ops: [
      { op: "box", x0: -4, y0: 3, z0: -6, x1: 4, y1: 5, z1: 6, color: "wood" },
      { op: "box", x0: -4, y0: 5, z0: -6, x1: -3, y1: 8, z1: 6, color: "woodDark", mirrorX: true },
      { op: "box", x0: -3, y0: 5, z0: -5, x1: 2, y1: 9, z1: 2, color: "crate" },
      { op: "box", x0: -2, y0: 9, z0: -4, x1: 2, y1: 11, z1: 1, color: "felt" },
      { op: "box", x0: -3, y0: 4, z0: 6, x1: -2, y1: 5, z1: 11, color: "woodDark", mirrorX: true },
      { op: "cylinder", axis: "x", x0: 4, x1: 5, cy: 3, cz: 0, radius: 3.0, color: "woodDark", mirrorX: true },
      { op: "cylinder", axis: "x", x0: 4, x1: 6, cy: 3, cz: 0, radius: 1.1, color: "red", mirrorX: true },
    ],
    parts: [],
  });
}

function makeCirclePoints(radius: number, segments = 20): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([Number((Math.sin(a) * radius).toFixed(2)), Number((Math.cos(a) * radius).toFixed(2))]);
  }
  return pts;
}

export function buildRainySeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  const now = Date.now();
  const creations: WorldCreation[] = [];

  // 1. Central Grand Ger (Төв Өргөө — RAINY)
  creations.push({
    id: RAINY_LANDMARK_IDS.homeGer,
    name: "RAINY — Төв Өргөө",
    description: "RAINY's Central Grand Ger · Click to read About RAINY",
    category: "building",
    scaleClass: "large",
    x: RAINY_CAMP_COORDS.homeGer.x,
    z: RAINY_CAMP_COORDS.homeGer.z,
    yaw: 0,
    blueprint: buildGrandHomeGerBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0,
      activity: "Welcome to RAINY's nomadic voxel steppe camp",
      statusLine: "Central Grand Ger · Click for About",
    },
    integratedLevel: 2,
    createdAt: now - 120_000,
    isSeed: true,
  });

  // 2. All 16 RAINY Project Ger Stations arranged in Inner & Outer Camp Rings
  RAINY_PROJECTS.forEach((proj, idx) => {
    creations.push({
      id: proj.creationId,
      name: proj.title,
      description: `${proj.stationName.mn} · ${proj.summary.en}`,
      category: "building",
      scaleClass: "medium",
      x: proj.x,
      z: proj.z,
      yaw: proj.yaw,
      blueprint: buildProjectGerBlueprint(proj),
      behavior: {
        type: "landmark",
        facingYaw: proj.yaw,
        activity: proj.stationName.en,
        statusLine: `${proj.stationName.mn} · ${proj.status.en}`,
      },
      integratedLevel: 2,
      createdAt: now - 100_000 + idx * 1000,
      isSeed: true,
    });
  });

  // 3. Camp Mailbox (Contact Station)
  creations.push({
    id: RAINY_LANDMARK_IDS.mailbox,
    name: "RAINY Mailbox · Холбоо барих",
    description: "Send a note via email or Telegram · Click to open Contact",
    category: "prop",
    scaleClass: "small",
    x: RAINY_CAMP_COORDS.mailbox.x,
    z: RAINY_CAMP_COORDS.mailbox.z,
    yaw: -0.65,
    blueprint: buildMailboxBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: -0.65,
      activity: "Contact RAINY",
      statusLine: "business@rainy.studio · @boroobro",
    },
    integratedLevel: 2,
    createdAt: now - 80_000,
    isSeed: true,
  });

  // 4. Sacred Steppe Ovoo (Mongolian Heritage Monument)
  creations.push({
    id: RAINY_LANDMARK_IDS.ovoo,
    name: "Тал нутгийн Овоо · Heritage",
    description: "Mongolian nomadic craft & cultural heritage notes · Click to explore",
    category: "prop",
    scaleClass: "medium",
    x: RAINY_CAMP_COORDS.ovoo.x,
    z: RAINY_CAMP_COORDS.ovoo.z,
    yaw: 0.45,
    blueprint: buildSteppeOvooBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0.45,
      activity: "Mongolian Heritage",
      statusLine: "Click to read cultural notes & UNESCO sources",
    },
    integratedLevel: 2,
    createdAt: now - 78_000,
    isSeed: true,
  });

  // 5. Nomadic Timber Cart beside the Central Ger
  creations.push({
    id: "rainy-nomad-cart",
    name: "Nomadic Timber Cart",
    description: "Hand-built steppe cart parked near the central hearth.",
    category: "prop",
    scaleClass: "small",
    x: -9.6,
    z: 8.6,
    yaw: 0.8,
    blueprint: buildNomadCartBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0.8,
      activity: "Camp supply cart",
      statusLine: "Traditional wooden steppe cart",
    },
    integratedLevel: 1,
    createdAt: now - 70_000,
    isSeed: true,
  });

  // 6. Living Steppe Wildlife (3 Mongolian Horses, 2 Grazing Sheep, 1 Soaring Golden Eagle)
  const horses: Array<{ id: string; name: string; coat: string; mane: string; x: number; z: number }> = [
    { id: "rainy-horse-chestnut", name: "Steppe Chestnut Horse", coat: "#9c5432", mane: "#33221a", x: 18, z: -13 },
    { id: "rainy-horse-white", name: "Steppe White Steed", coat: "#f2ede2", mane: "#c7bfb0", x: -37, z: 16 },
    { id: "rainy-horse-bay", name: "Steppe Bay Horse", coat: "#704229", mane: "#1f1916", x: 34, z: 32 },
  ];
  horses.forEach((h, i) => {
    creations.push({
      id: h.id,
      name: h.name,
      description: "Free-roaming Mongolian steppe horse grazing across the meadow.",
      category: "creature",
      scaleClass: "small",
      x: h.x,
      z: h.z,
      yaw: i * 1.4,
      blueprint: buildSteppeHorseBlueprint(h.name, h.coat, h.mane),
      behavior: {
        type: "wander",
        style: "trot",
        speed: 1.75,
        homeX: h.x,
        homeZ: h.z,
        radius: 13,
        statusLine: "Grazing across the sunlit steppe",
      },
      integratedLevel: 1,
      createdAt: now - 60_000 + i * 500,
      isSeed: true,
    });
  });

  const sheepList: Array<{ id: string; x: number; z: number }> = [
    { id: "rainy-sheep-1", x: -24, z: -34 },
    { id: "rainy-sheep-2", x: 38, z: -26 },
  ];
  sheepList.forEach((s, i) => {
    creations.push({
      id: s.id,
      name: "Steppe Pasture Sheep",
      description: "Pasture sheep meandering near the outer ger ring.",
      category: "creature",
      scaleClass: "tiny",
      x: s.x,
      z: s.z,
      yaw: i * 2.1,
      blueprint: buildSteppeSheepBlueprint("Steppe Pasture Sheep"),
      behavior: {
        type: "wander",
        style: "walk",
        speed: 0.95,
        homeX: s.x,
        homeZ: s.z,
        radius: 10,
        statusLine: "Grazing peacefully in the pasture",
      },
      integratedLevel: 1,
      createdAt: now - 55_000 + i * 500,
      isSeed: true,
    });
  });

  creations.push({
    id: "rainy-golden-eagle",
    name: "Steppe Golden Eagle",
    description: "Golden eagle gliding in wide sunlit thermal circles above the camp.",
    category: "aircraft",
    scaleClass: "small",
    x: 0,
    z: 0,
    yaw: 0,
    blueprint: buildSteppeEagleBlueprint(),
    behavior: {
      type: "fly_circle",
      speed: 4.4,
      altitude: 19.5,
      centerX: 0,
      centerZ: 0,
      radius: 36,
      statusLine: "Soaring high above RAINY's ger camp",
    },
    integratedLevel: 1,
    createdAt: now - 50_000,
    isSeed: true,
  });

  // 7. Clean Grand Ring Steppe Dirt Trail connecting Inner & Outer Project Ger Rings
  const paths: WorldPath[] = [
    {
      id: "rainy-outer-ring-trail",
      kind: "dirt_trail",
      points: makeCirclePoints(39.5, 28),
      closed: true,
    },
  ];

  // 8. Steppe Terrain Biome Zones (warm hearth stone plaza, golden autumn steppe patches, meadow clover)
  const terrainZones: WorldTerrainZone[] = [
    { id: "zone-central-hearth", biome: "stone_plaza", x: 0, z: 0, radius: 13.5, intensity: 0.72 },
    { id: "zone-steppe-east", biome: "autumn_grove", x: 54, z: -22, radius: 28, intensity: 0.65 },
    { id: "zone-steppe-west", biome: "meadow_clover", x: -52, z: 24, radius: 30, intensity: 0.8 },
    { id: "zone-steppe-north", biome: "misty_moss", x: -18, z: -64, radius: 26, intensity: 0.6 },
    { id: "zone-steppe-south", biome: "sandy_shore", x: 24, z: 66, radius: 24, intensity: 0.55 },
    { id: "zone-desert-ridge", biome: "desert_mesa", x: -64, z: -56, radius: 25, intensity: 0.58 },
  ];

  // 9. Scenic Camp Props (benches, warm lanterns, steppe wildflowers, clear steppe pond, outer perimeter groves)
  const props: WorldProp[] = [
    { id: "prop-camp-lantern-ne", kind: "lamp_post", x: 14, z: -13, yaw: 0 },
    { id: "prop-camp-lantern-sw", kind: "lamp_post", x: -14, z: 13, yaw: 0 },
    { id: "prop-camp-lantern-se", kind: "lamp_post", x: 14, z: 14, yaw: 0 },
    { id: "prop-camp-lantern-nw", kind: "lamp_post", x: -14, z: -14, yaw: 0 },
    { id: "prop-camp-bench-s", kind: "bench", x: 5.5, z: 13.5, yaw: 0.15 },
    { id: "prop-camp-bench-w", kind: "bench", x: -13.5, z: 3.5, yaw: Math.PI * 0.5 },
    { id: "prop-steppe-pond", kind: "pond", x: -70, z: -22, yaw: 0, radius: 7.2 },
    { id: "prop-flowers-1", kind: "flower_patch", x: 16, z: 4, yaw: 0, radius: 3.2 },
    { id: "prop-flowers-2", kind: "flower_patch", x: -16, z: -3, yaw: 0, radius: 3.0 },
    { id: "prop-flowers-3", kind: "flower_patch", x: 5, z: -18, yaw: 0, radius: 3.4 },
    { id: "prop-flowers-4", kind: "flower_patch", x: -6, z: 18, yaw: 0, radius: 3.2 },
    { id: "prop-grove-ne", kind: "tree_cluster", x: 64, z: -56, yaw: 0.3, radius: 7.5 },
    { id: "prop-grove-nw", kind: "tree_cluster", x: -66, z: -52, yaw: 1.1, radius: 7.5 },
    { id: "prop-grove-se", kind: "tree_cluster", x: 68, z: 54, yaw: 2.1, radius: 7.5 },
    { id: "prop-grove-sw", kind: "tree_cluster", x: -64, z: 58, yaw: 0.8, radius: 7.5 },
  ];

  // 10. Nomadic Camp Villagers strolling along the inner & outer rings in traditional deel colors
  const villagers: WorldVillager[] = [
    {
      id: "villager-bat",
      name: "Bataa",
      role: "explorer",
      hatColor: "#8f5e36",
      shirtColor: "#c43e33",
      homeX: 16,
      homeZ: 10,
      stops: [
        [16, 10],
        [19, -4],
        [8, -17],
        [-10, -16],
      ],
      usesTransit: false,
    },
    {
      id: "villager-saraa",
      name: "Saraa",
      role: "artist",
      hatColor: "#d9a74a",
      shirtColor: "#2e6eb5",
      homeX: -16,
      homeZ: 11,
      stops: [
        [-16, 11],
        [-19, -5],
        [-8, -17],
        [9, 15],
      ],
      usesTransit: false,
    },
    {
      id: "villager-temuulen",
      name: "Temuulen",
      role: "gardener",
      hatColor: "#4f3a29",
      shirtColor: "#2d7d5e",
      homeX: 28,
      homeZ: -25,
      stops: [
        [28, -25],
        [39, -6],
        [31, 24],
        [6, 38],
      ],
      usesTransit: false,
    },
    {
      id: "villager-nomin",
      name: "Nomin",
      role: "student",
      hatColor: "#c9953c",
      shirtColor: "#8a4fa3",
      homeX: -32,
      homeZ: 22,
      stops: [
        [-32, 22],
        [-39, -4],
        [-26, -29],
        [-4, -39],
      ],
      usesTransit: false,
    },
    {
      id: "villager-anand",
      name: "Anand",
      role: "explorer",
      hatColor: "#3e4856",
      shirtColor: "#c97a2d",
      homeX: 4,
      homeZ: 19,
      stops: [
        [4, 19],
        [18, 6],
        [12, -14],
        [-13, 12],
      ],
      usesTransit: false,
    },
  ];

  return {
    version: 1,
    creations,
    paths,
    props,
    terrainZones,
    villagers,
    contributorCount: 16,
    contributionCount: 16,
    lastWeaveNote: "RAINY's 16-station Mongolian steppe voxel island ready to explore.",
  };
}

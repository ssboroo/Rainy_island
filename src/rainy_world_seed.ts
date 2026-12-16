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
import { applyUlaanbaatarLayout } from "./ulaanbaatar_layout";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

/**
 * Builds the Central Kharkhorum Khan's Palace Complex (Их Хааны Ордон · RAINY Төв):
 * Stepped granite ceremonial dais, royal white felt palace ger with double crimson/turquoise/gold
 * Mongolian bands, red-lacquered royal throne entrance pillars, golden Soyombo finial, and hearth smoke.
 */
function buildGrandHomeGerBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Хархорум · Их Хааны Ордон (RAINY Төв)",
    description: "Central Mongolian Khan's Palace Complex representing RAINY Khanate headquarters.",
    category: "building",
    scaleClass: "large",
    palette: {
      felt: "#faf6ec",
      feltShade: "#e8dfd0",
      doorRed: "#bd342a",
      doorFrame: "#7a231c",
      wood: "#9e6232",
      woodDark: "#633c1e",
      gold: "#efb83e",
      turquoise: "#1f8c94",
      khadagBlue: "#2672ba",
      hearth: "#ff9e3d",
      stone: "#9b968c",
      stoneDark: "#7a756c",
      smoke: "#eef3f7",
    },
    ops: [
      // Grand stepped Kharkhorum granite ceremonial terrace
      { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 1, cz: 0, radius: 13.0, color: "stoneDark" },
      { op: "cylinder", axis: "y", cx: 0, y0: 1, y1: 3, cz: 0, radius: 11.8, color: "stone" },
      // Enormous white felt imperial royal ger walls
      { op: "cylinder", axis: "y", cx: 0, y0: 3, y1: 12, cz: 0, radius: 10.6, color: "felt" },
      // Traditional Mongolian triple ornamental bands (crimson, turquoise, imperial gold)
      { op: "ring", axis: "y", cx: 0, y0: 5, y1: 6, cz: 0, outerR: 11.0, innerR: 10.0, color: "doorRed" },
      { op: "ring", axis: "y", cx: 0, y0: 8, y1: 9, cz: 0, outerR: 11.0, innerR: 10.0, color: "turquoise" },
      { op: "ring", axis: "y", cx: 0, y0: 11, y1: 12, cz: 0, outerR: 11.1, innerR: 10.0, color: "gold" },
      // Ornate royal tent roof with crimson-and-gold Mongolian cloud collar
      { op: "cone", cx: 0, y0: 12, y1: 19, cz: 0, rBottom: 11.4, rTop: 3.6, color: "feltShade" },
      { op: "ring", axis: "y", cx: 0, y0: 14, y1: 15, cz: 0, outerR: 9.4, innerR: 8.0, color: "doorRed" },
      { op: "ring", axis: "y", cx: 0, y0: 16, y1: 17, cz: 0, outerR: 6.9, innerR: 5.7, color: "khadagBlue" },
      // Royal golden Toono crown & Soyombo finial
      { op: "ring", axis: "y", cx: 0, y0: 19, y1: 21, cz: 0, outerR: 4.0, innerR: 2.4, color: "doorRed" },
      { op: "box", x0: -3, y0: 20, z0: 0, x1: 3, y1: 21, z1: 1, color: "gold" },
      { op: "box", x0: 0, y0: 20, z0: -3, x1: 1, y1: 21, z1: 3, color: "gold" },
      { op: "cylinder", axis: "y", cx: 0, y0: 18, y1: 20, cz: 0, radius: 1.9, color: "hearth", emit: 1.1 },
      { op: "box", x0: -1, y0: 21, z0: -1, x1: 1, y1: 24, z1: 1, color: "gold", emit: 0.7 },
      // Imperial Throne Pavilion south portico & carved crimson portal
      { op: "box", x0: -5, y0: 0, z0: 11, x1: 5, y1: 2, z1: 15, color: "stone" },
      { op: "box", x0: -4, y0: 2, z0: 10, x1: 4, y1: 11, z1: 13, color: "doorFrame" },
      { op: "box", x0: -2, y0: 3, z0: 11, x1: 2, y1: 10, z1: 13, color: "doorRed" },
      { op: "box", x0: -1, y0: 6, z0: 12, x1: 1, y1: 8, z1: 14, color: "gold", emit: 0.6 },
      { op: "box", x0: -5, y0: 11, z0: 10, x1: 5, y1: 12, z1: 14, color: "turquoise" },
      { op: "box", x0: -4, y0: 12, z0: 10, x1: 4, y1: 13, z1: 13, color: "gold" },
      // Twin crimson-lacquered throne porch pillars & glowing imperial braziers
      { op: "box", x0: 5, y0: 2, z0: 11, x1: 6, y1: 11, z1: 12, color: "doorRed", mirrorX: true },
      { op: "box", x0: 7, y0: 1, z0: 11, x1: 8, y1: 6, z1: 12, color: "woodDark", mirrorX: true },
      { op: "box", x0: 7, y0: 6, z0: 11, x1: 8, y1: 8, z1: 12, color: "hearth", emit: 1.35, mirrorX: true },
    ],
    parts: [
      {
        name: "imperial-hearth-smoke",
        kind: "bob",
        speed: 1.15,
        amp: 0.42,
        pivot: [0, 25, 0],
        ops: [
          { op: "sphere", cx: 0, cy: 0, cz: 0, rx: 1.3, ry: 1.0, rz: 1.3, color: "smoke" },
          { op: "sphere", cx: 1, cy: 2, cz: -1, rx: 1.0, ry: 0.9, rz: 1.0, color: "smoke" },
          { op: "sphere", cx: -1, cy: 4, cz: 0, rx: 0.8, ry: 0.7, rz: 0.8, color: "smoke" },
        ],
      },
    ],
  });
}

/**
 * Generates an iconic animated micro-voxel rooftop emblem for each project kind.
 */
function buildProjectEmblemPart(kind: ProjectEmblemKind): VoxelPart {
  switch (kind) {
    case "horse":
      return {
        name: "horse-crest-beacon",
        kind: "bob",
        speed: 1.7,
        amp: 0.34,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: -2, x1: 1, y1: 3, z1: 2, color: "accent" },
          { op: "box", x0: -1, y0: 3, z0: 0, x1: 1, y1: 6, z1: 2, color: "gold", emit: 0.7 },
          { op: "box", x0: -1, y0: 4, z0: 2, x1: 1, y1: 6, z1: 4, color: "gold", emit: 0.7 },
        ],
      };
    case "game":
      return {
        name: "arcade-pad-beacon",
        kind: "spinY",
        speed: 0.9,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "roundedBox", x0: -3, y0: 1, z0: -1, x1: 3, y1: 4, z1: 1, radius: 1, color: "accent" },
          { op: "box", x0: -2, y0: 2, z0: 1, x1: -1, y1: 3, z1: 2, color: "glow", emit: 1.0 },
          { op: "box", x0: 1, y0: 2, z0: 1, x1: 2, y1: 3, z1: 2, color: "gold", emit: 0.9 },
        ],
      };
    case "satellite":
      return {
        name: "earth-sat-beacon",
        kind: "spinY",
        speed: 0.75,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -1, y0: 1, z0: -1, x1: 1, y1: 4, z1: 1, color: "gold" },
          { op: "box", x0: -5, y0: 2, z0: -1, x1: -1, y1: 3, z1: 1, color: "accent", emit: 0.7 },
          { op: "box", x0: 1, y0: 2, z0: -1, x1: 5, y1: 3, z1: 1, color: "accent", emit: 0.7 },
          { op: "sphere", cx: 0, cy: 5, cz: 0, rx: 1.0, ry: 1.0, rz: 1.0, color: "glow", emit: 1.0 },
        ],
      };
    case "qr":
      return {
        name: "qr-mosaic-beacon",
        kind: "spinY",
        speed: 0.65,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -2, y0: 0, z0: -1, x1: 2, y1: 5, z1: 1, color: "felt" },
          { op: "box", x0: -2, y0: 3, z0: -1, x1: 0, y1: 5, z1: 2, color: "accent" },
          { op: "box", x0: 1, y0: 1, z0: -1, x1: 2, y1: 3, z1: 2, color: "accent", emit: 0.6 },
        ],
      };
    case "terminal":
      return {
        name: "compiler-cube-beacon",
        kind: "spinY",
        speed: 0.85,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -2, y0: 1, z0: -2, x1: 2, y1: 5, z1: 2, color: "woodDark" },
          { op: "box", x0: -1, y0: 2, z0: 2, x1: 1, y1: 4, z1: 3, color: "glow", emit: 1.0 },
          { op: "ring", axis: "y", cx: 0, y0: 5, y1: 6, cz: 0, outerR: 2.3, innerR: 1.4, color: "accent", emit: 0.7 },
        ],
      };
    case "leaf":
      return {
        name: "esg-leaf-beacon",
        kind: "bob",
        speed: 1.35,
        amp: 0.3,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 0.7, color: "woodDark" },
          { op: "sphere", cx: 0, cy: 4, cz: 0, rx: 2.2, ry: 2.6, rz: 1.2, color: "accent", emit: 0.5 },
          { op: "box", x0: 0, y0: 2, z0: 0, x1: 1, y1: 6, z1: 1, color: "glow", emit: 0.7 },
        ],
      };
    case "radar":
      return {
        name: "watch-radar-beacon",
        kind: "spinY",
        speed: 1.2,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 3, cz: 0, radius: 1.0, color: "woodDark" },
          { op: "cone", cx: 0, y0: 3, y1: 6, cz: 0, rBottom: 0.8, rTop: 2.8, color: "accent", emit: 0.55 },
          { op: "sphere", cx: 0, cy: 6, cz: 0, rx: 0.9, ry: 0.9, rz: 0.9, color: "glow", emit: 1.1 },
        ],
      };
    case "tarot":
      return {
        name: "tarot-star-beacon",
        kind: "spinY",
        speed: 0.7,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -2, y0: 0, z0: -1, x1: 2, y1: 6, z1: 1, color: "accent" },
          { op: "box", x0: -1, y0: 2, z0: 1, x1: 1, y1: 4, z1: 2, color: "gold", emit: 1.0 },
        ],
      };
    case "microphone":
      return {
        name: "voice-mic-beacon",
        kind: "bob",
        speed: 1.6,
        amp: 0.35,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: -1, x1: 1, y1: 2, z1: 1, color: "woodDark" },
          { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 6, cz: 0, radius: 1.7, color: "accent", emit: 0.55 },
          { op: "ring", axis: "y", cx: 0, y0: 4, y1: 5, cz: 0, outerR: 2.2, innerR: 1.6, color: "gold", emit: 0.8 },
        ],
      };
    case "cinema":
      return {
        name: "video-reel-beacon",
        kind: "spinY",
        speed: 0.95,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -3, y0: 1, z0: -2, x1: 2, y1: 5, z1: 2, color: "accent" },
          { op: "cone", cx: 3, y0: 2, y1: 4, cz: 0, rBottom: 1.4, rTop: 0.8, color: "gold", emit: 0.85 },
          { op: "cylinder", axis: "z", cx: -2, cy: 6, z0: -1, z1: 1, radius: 1.3, color: "woodDark" },
          { op: "cylinder", axis: "z", cx: 1, cy: 6, z0: -1, z1: 1, radius: 1.3, color: "woodDark" },
        ],
      };
    case "arch":
      return {
        name: "vista-arch-beacon",
        kind: "spinY",
        speed: 0.55,
        pivot: [0, 16, 0],
        ops: [
          { op: "box", x0: -3, y0: 0, z0: -2, x1: 3, y1: 1, z1: 2, color: "gold" },
          { op: "arch", cx: 0, y0: 1, cz: 0, halfSpan: 2, height: 5, depth: 2, axis: "z", color: "accent" },
          { op: "sphere", cx: 0, cy: 6.5, cz: 0, rx: 1.0, ry: 1.0, rz: 1.0, color: "glow", emit: 1.1 },
        ],
      };
    case "shield":
      return {
        name: "kuber-shield-beacon",
        kind: "spinY",
        speed: 0.85,
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
        ops: [
          { op: "cone", cx: 0, y0: 3, y1: 7, cz: 0, rBottom: 1.9, rTop: 0.4, color: "accent", emit: 0.7 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.5, rTop: 1.9, color: "glow", emit: 0.9 },
          { op: "ring", axis: "y", cx: 0, y0: 3, y1: 4, cz: 0, outerR: 2.9, innerR: 2.2, color: "gold", emit: 0.6 },
        ],
      };
    case "crystal":
      return {
        name: "beauty-gem-beacon",
        kind: "spinY",
        speed: 0.9,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "cone", cx: 0, y0: 3, y1: 6, cz: 0, rBottom: 2.1, rTop: 0.7, color: "accent", emit: 0.65 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.6, rTop: 2.1, color: "glow", emit: 0.85 },
        ],
      };
    case "studio":
      return {
        name: "studio-twin-beacon",
        kind: "spinY",
        speed: 0.85,
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
        ops: [
          { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 5, cz: 0, radius: 1.1, color: "accent" },
          { op: "cone", cx: 0, y0: 5, y1: 8, cz: 0, rBottom: 2.0, rTop: 0.3, color: "gold", emit: 0.95 },
        ],
      };
    case "download":
      return {
        name: "download-arrow-beacon",
        kind: "bob",
        speed: 1.85,
        amp: 0.4,
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -1, y0: 3, z0: -1, x1: 1, y1: 7, z1: 1, color: "accent", emit: 0.6 },
          { op: "cone", cx: 0, y0: 0, y1: 3, cz: 0, rBottom: 0.4, rTop: 2.2, color: "gold", emit: 0.9 },
        ],
      };
    case "chat":
      return {
        name: "chat-bubble-beacon",
        kind: "bob",
        speed: 1.4,
        amp: 0.32,
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
        ops: [
          { op: "ring", axis: "y", cx: 0, y0: 2, y1: 3, cz: 0, outerR: 2.5, innerR: 1.7, color: "gold" },
          { op: "box", x0: -3, y0: 2, z0: 0, x1: 3, y1: 4, z1: 1, color: "accent", emit: 0.7 },
        ],
      };
    case "mobile":
      return {
        name: "mobile-slate-beacon",
        kind: "bob",
        speed: 1.5,
        amp: 0.3,
        pivot: [0, 16.5, 0],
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
        pivot: [0, 16.5, 0],
        ops: [
          { op: "box", x0: -2, y0: 1, z0: -2, x1: 2, y1: 5, z1: 2, color: "accent", emit: 0.6 },
          { op: "roofPyramid", x0: -3, yBase: 5, z0: -3, x1: 3, z1: 3, color: "gold" },
        ],
      };
  }
}

/**
 * Builds one of RAINY Khanate's 54 unique authentic Mongolian architectural landmarks
 * (11 distinct Mongolian archetypes: Royal Gers, Creative Palaces, Royal Sound Towers,
 * Silk Road Trading Complexes, Imperial Marketplaces, Technology Academies,
 * Eternal Sky Intelligence Palaces, Merchant HQs, Imperial Admin Complexes,
 * Artisan Blacksmith Workshops, and Steppe Örtöö Stables).
 */
function buildProjectLandmarkBlueprint(project: RainyProject) {
  const ops: VoxelOp[] = [];
  let emblemPivotY = 16.5;

  switch (project.archStyle) {
    case "khan_pavilion": {
      emblemPivotY = 19.5;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 8.6, color: "stone" },
        { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 10, cz: 0, radius: 7.0, color: "felt" },
        { op: "ring", axis: "y", cx: 0, y0: 8, y1: 10, cz: 0, outerR: 7.6, innerR: 6.4, color: "crimson" },
        { op: "cone", cx: 0, y0: 10, y1: 16, cz: 0, rBottom: 8.6, rTop: 2.2, color: "roofTint" },
        { op: "ring", axis: "y", cx: 0, y0: 16, y1: 17, cz: 0, outerR: 2.8, innerR: 1.4, color: "gold" },
        { op: "box", x0: -2, y0: 2, z0: 6, x1: 2, y1: 8, z1: 8, color: "crimson" },
      );
      break;
    }

    case "observatory_dome": {
      emblemPivotY = 19.0;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 8.0, color: "stoneDark" },
        { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 10, cz: 0, radius: 6.4, color: "stone" },
        { op: "ring", axis: "y", cx: 0, y0: 9, y1: 10, cz: 0, outerR: 7.4, innerR: 6.0, color: "crimson" },
        { op: "sphere", cx: 0, cy: 12, cz: 0, rx: 5.8, ry: 5.4, rz: 5.8, color: "roofTint" },
        { op: "box", x0: -1, y0: 11, z0: 0, x1: 1, y1: 17, z1: 5, color: "gold" },
      );
      break;
    }

    case "caravan_hall": {
      emblemPivotY = 17.5;
      ops.push(
        { op: "box", x0: -9, y0: 0, z0: -6, x1: 9, y1: 1, z1: 6, color: "stone" },
        { op: "box", x0: -8, y0: 1, z0: -5, x1: 8, y1: 8, z1: 3, color: "feltShade" },
        { op: "roofPyramid", x0: -9, yBase: 8, z0: -6, x1: 9, z1: 4, color: "roofTint" },
        { op: "box", x0: -3, y0: 1, z0: 3, x1: 3, y1: 6, z1: 6, color: "crimson" },
      );
      break;
    }

    case "creative_palace": {
      // Grand Mongolian Creative Palace with stepped plinth, crimson colonnade, twin wings & turquoise/gold eaves
      emblemPivotY = 19.0;
      ops.push(
        { op: "box", x0: -9, y0: 0, z0: -6, x1: 9, y1: 1, z1: 7, color: "stone" },
        { op: "box", x0: -8, y0: 1, z0: -5, x1: 8, y1: 2, z1: 6, color: "stoneDark" },
        // Central grand hall + flanking production wings
        { op: "box", x0: -5, y0: 2, z0: -4, x1: 5, y1: 11, z1: 4, color: "felt" },
        { op: "box", x0: -8, y0: 2, z0: -3, x1: -5, y1: 8, z1: 3, color: "feltShade", mirrorX: true },
        // Crimson Mongolian timber pillars & turquoise frieze
        { op: "box", x0: 4, y0: 2, z0: 4, x1: 5, y1: 11, z1: 5, color: "crimson", mirrorX: true },
        { op: "box", x0: 2, y0: 2, z0: 4, x1: 2, y1: 11, z1: 5, color: "crimson", mirrorX: true },
        { op: "box", x0: -6, y0: 10, z0: -5, x1: 6, y1: 11, z1: 5, color: "turquoise" },
        // Grand Mongolian hipped roof & gilded imperial pavilion crown
        { op: "roofPyramid", x0: -7, yBase: 11, z0: -6, x1: 7, z1: 6, color: "roofTint" },
        { op: "roofPyramid", x0: -9, yBase: 8, z0: -4, x1: -5, z1: 4, color: "accent" },
        { op: "roofPyramid", x0: 5, yBase: 8, z0: -4, x1: 9, z1: 4, color: "accent" },
        { op: "box", x0: -4, y0: 15, z0: -3, x1: 4, y1: 17, z1: 3, color: "crimson" },
        { op: "box", x0: -5, y0: 17, z0: -4, x1: 5, y1: 18, z1: 4, color: "gold" },
        // Portal & glowing palace windows
        { op: "box", x0: -2, y0: 2, z0: 4, x1: 2, y1: 7, z1: 5, color: "crimson" },
        { op: "box", x0: -1, y0: 3, z0: 5, x1: 1, y1: 6, z1: 5, color: "gold" },
        { op: "box", x0: 6, y0: 4, z0: 3, x1: 7, y1: 6, z1: 4, color: "glow", emit: 1.1, mirrorX: true },
        { op: "box", x0: 3, y0: 7, z0: 4, x1: 4, y1: 9, z1: 5, color: "glow", emit: 1.0, mirrorX: true },
      );
      break;
    }

    case "sound_tower": {
      // Royal Mongolian Octagonal Sound & Communication Tower with acoustic gallery & golden spire
      emblemPivotY = 21.0;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 7.4, color: "stone" },
        { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 10, cz: 0, radius: 5.6, color: "felt" },
        { op: "ring", axis: "y", cx: 0, y0: 5, y1: 6, cz: 0, outerR: 6.0, innerR: 5.0, color: "crimson" },
        // Mid acoustic balcony & timber overhang
        { op: "cylinder", axis: "y", cx: 0, y0: 10, y1: 11, cz: 0, radius: 6.8, color: "turquoise" },
        { op: "ring", axis: "y", cx: 0, y0: 11, y1: 12, cz: 0, outerR: 6.8, innerR: 5.9, color: "gold" },
        // Upper octagonal resonance pavilion
        { op: "cylinder", axis: "y", cx: 0, y0: 12, y1: 17, cz: 0, radius: 4.3, color: "feltShade" },
        { op: "ring", axis: "y", cx: 0, y0: 14, y1: 15, cz: 0, outerR: 4.6, innerR: 3.8, color: "accent" },
        { op: "cone", cx: 0, y0: 17, y1: 21, cz: 0, rBottom: 5.6, rTop: 1.4, color: "roofTint" },
        // Portal & glowing sound-chamber windows
        { op: "box", x0: -2, y0: 2, z0: 5, x1: 2, y1: 7, z1: 6, color: "crimson" },
        { op: "box", x0: -1, y0: 7, z0: 5, x1: 1, y1: 8, z1: 7, color: "gold" },
        { op: "box", x0: -1, y0: 13, z0: 4, x1: 1, y1: 15, z1: 5, color: "glow", emit: 1.2 },
        { op: "box", x0: 4, y0: 13, z0: -1, x1: 5, y1: 15, z1: 1, color: "glow", emit: 1.2, mirrorX: true },
      );
      break;
    }

    case "trading_complex": {
      // Large Mongolian Silk Road Trading Complex with twin caravan wings, awnings & silk bales
      emblemPivotY = 17.5;
      ops.push(
        { op: "box", x0: -9, y0: 0, z0: -6, x1: 9, y1: 1, z1: 7, color: "stone" },
        // Main Silk Road trade hall
        { op: "box", x0: -6, y0: 1, z0: -5, x1: 6, y1: 10, z1: 3, color: "felt" },
        { op: "box", x0: -7, y0: 9, z0: -6, x1: 7, y1: 10, z1: 4, color: "crimson" },
        { op: "roofPyramid", x0: -7, yBase: 10, z0: -6, x1: 7, z1: 4, color: "roofTint" },
        // Twin flanking caravan courtyard wings
        { op: "box", x0: 6, y0: 1, z0: -3, x1: 8, y1: 7, z1: 5, color: "feltShade", mirrorX: true },
        { op: "box", x0: 5, y0: 7, z0: -4, x1: 9, y1: 8, z1: 6, color: "accent", mirrorX: true },
        // Colorful crimson & gold front bazaar awning
        { op: "box", x0: -5, y0: 6, z0: 3, x1: 5, y1: 7, z1: 6, color: "crimson" },
        { op: "box", x0: -4, y0: 7, z0: 3, x1: 4, y1: 7, z1: 5, color: "gold" },
        { op: "box", x0: 4, y0: 1, z0: 5, x1: 5, y1: 6, z1: 6, color: "woodDark", mirrorX: true },
        // Stacked silk bales & trade crates in courtyard
        { op: "box", x0: -4, y0: 1, z0: 4, x1: -2, y1: 3, z1: 6, color: "turquoise" },
        { op: "box", x0: 2, y0: 1, z0: 4, x1: 4, y1: 3, z1: 6, color: "gold" },
        { op: "box", x0: -1, y0: 1, z0: 3, x1: 1, y1: 5, z1: 4, color: "woodDark" },
        { op: "box", x0: 2, y0: 7, z0: 3, x1: 4, y1: 9, z1: 4, color: "glow", emit: 1.0, mirrorX: true },
      );
      break;
    }

    case "imperial_market": {
      // Vibrant Imperial Kharkhorum Marketplace with striped pavilions, central trade hall & stalls
      emblemPivotY = 16.5;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 1, cz: 0, radius: 8.6, color: "stone" },
        // Central open-air Mongolian market pavilion
        { op: "box", x0: -4, y0: 1, z0: -4, x1: 4, y1: 8, z1: 4, color: "felt" },
        { op: "box", x0: -5, y0: 8, z0: -5, x1: 5, y1: 9, z1: 5, color: "gold" },
        { op: "cone", cx: 0, y0: 9, y1: 15, cz: 0, rBottom: 6.4, rTop: 1.6, color: "roofTint" },
        // Four merchant stall canopies around the square
        { op: "box", x0: 5, y0: 1, z0: -3, x1: 7, y1: 4, z1: 3, color: "woodDark", mirrorX: true },
        { op: "box", x0: 4, y0: 5, z0: -4, x1: 8, y1: 6, z1: 4, color: "crimson", mirrorX: true },
        { op: "box", x0: 5, y0: 2, z0: -2, x1: 7, y1: 3, z1: 2, color: "turquoise", mirrorX: true },
        { op: "box", x0: -3, y0: 5, z0: 5, x1: 3, y1: 6, z1: 7, color: "accent" },
        { op: "box", x0: 2, y0: 1, z0: 6, x1: 3, y1: 5, z1: 7, color: "woodDark", mirrorX: true },
        { op: "box", x0: -2, y0: 1, z0: 4, x1: 2, y1: 6, z1: 5, color: "crimson" },
        { op: "box", x0: 3, y0: 4, z0: 4, x1: 4, y1: 6, z1: 5, color: "glow", emit: 1.15, mirrorX: true },
      );
      break;
    }

    case "tech_academy": {
      // Great Mongolian Technology & Knowledge Academy (Эрдмийн хүрээлэн) with grand stairs & Khorlo roof
      emblemPivotY = 19.5;
      ops.push(
        { op: "box", x0: -8, y0: 0, z0: -7, x1: 8, y1: 2, z1: 7, color: "stone" },
        { op: "box", x0: -3, y0: 0, z0: 7, x1: 3, y1: 1, z1: 9, color: "stoneDark" },
        // Main scholarly hall with red pillars & white stucco walls
        { op: "box", x0: -6, y0: 2, z0: -5, x1: 6, y1: 10, z1: 5, color: "felt" },
        { op: "box", x0: 6, y0: 2, z0: 5, x1: 7, y1: 10, z1: 6, color: "crimson", mirrorX: true },
        { op: "box", x0: 6, y0: 2, z0: -6, x1: 7, y1: 10, z1: -5, color: "crimson", mirrorX: true },
        { op: "box", x0: -7, y0: 9, z0: -6, x1: 7, y1: 11, z1: 6, color: "accent" },
        // Double-tiered Kharkhorum temple-academy roof with golden ridge
        { op: "roofPyramid", x0: -8, yBase: 11, z0: -7, x1: 8, z1: 7, color: "roofTint" },
        { op: "box", x0: -4, y0: 14, z0: -4, x1: 4, y1: 16, z1: 4, color: "feltShade" },
        { op: "roofPyramid", x0: -5, yBase: 16, z0: -5, x1: 5, z1: 5, color: "gold" },
        // Entrance & scholar windows
        { op: "box", x0: -2, y0: 2, z0: 5, x1: 2, y1: 7, z1: 6, color: "crimson" },
        { op: "box", x0: -3, y0: 7, z0: 5, x1: 3, y1: 8, z1: 7, color: "gold" },
        { op: "box", x0: 4, y0: 5, z0: 5, x1: 5, y1: 7, z1: 6, color: "glow", emit: 1.1, mirrorX: true },
      );
      break;
    }

    case "intelligence_palace": {
      // Eternal Sky Intelligence Palace — octagonal white & lapis pavilion with turquoise astrolabe dome
      emblemPivotY = 19.0;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 8.4, color: "stone" },
        { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 10, cz: 0, radius: 7.0, color: "felt" },
        // Lapis & turquoise Eternal Sky celestial rings
        { op: "ring", axis: "y", cx: 0, y0: 4, y1: 5, cz: 0, outerR: 7.4, innerR: 6.4, color: "turquoise" },
        { op: "ring", axis: "y", cx: 0, y0: 8, y1: 10, cz: 0, outerR: 7.6, innerR: 6.5, color: "accent" },
        { op: "ring", axis: "y", cx: 0, y0: 10, y1: 11, cz: 0, outerR: 7.8, innerR: 6.4, color: "gold" },
        // Celestial dome crowned with glowing astrolabe lantern
        { op: "sphere", cx: 0, cy: 11, cz: 0, rx: 6.6, ry: 6.2, rz: 6.6, color: "roofTint" },
        { op: "ring", axis: "y", cx: 0, y0: 16, y1: 17, cz: 0, outerR: 3.4, innerR: 2.0, color: "gold" },
        // Four cardinal golden pillars & radiant entrance
        { op: "box", x0: 6, y0: 2, z0: 4, x1: 7, y1: 10, z1: 5, color: "gold", mirrorX: true },
        { op: "box", x0: -2, y0: 2, z0: 6, x1: 2, y1: 8, z1: 8, color: "turquoise" },
        { op: "box", x0: -1, y0: 3, z0: 7, x1: 1, y1: 7, z1: 8, color: "glow", emit: 1.2 },
      );
      break;
    }

    case "merchant_hq": {
      // Two-Story Mongolian Timber Guild Hall with crimson gallery & heraldic banner
      emblemPivotY = 18.5;
      ops.push(
        { op: "box", x0: -7, y0: 0, z0: -6, x1: 7, y1: 2, z1: 6, color: "stone" },
        // Ground stone-and-white story
        { op: "box", x0: -6, y0: 2, z0: -5, x1: 6, y1: 8, z1: 5, color: "felt" },
        // Crimson cantilevered upper gallery deck
        { op: "box", x0: -7, y0: 8, z0: -6, x1: 7, y1: 9, z1: 6, color: "crimson" },
        { op: "box", x0: -5, y0: 9, z0: -4, x1: 5, y1: 14, z1: 4, color: "feltShade" },
        { op: "box", x0: -6, y0: 13, z0: -5, x1: 6, y1: 14, z1: 5, color: "gold" },
        { op: "roofPyramid", x0: -7, yBase: 14, z0: -6, x1: 7, z1: 6, color: "roofTint" },
        // Front portal & glowing merchant hall windows
        { op: "box", x0: -2, y0: 2, z0: 5, x1: 2, y1: 7, z1: 6, color: "woodDark" },
        { op: "box", x0: -1, y0: 3, z0: 6, x1: 1, y1: 6, z1: 6, color: "accent" },
        { op: "box", x0: 3, y0: 10, z0: 4, x1: 4, y1: 12, z1: 5, color: "glow", emit: 1.05, mirrorX: true },
        { op: "box", x0: 4, y0: 4, z0: 5, x1: 5, y1: 6, z1: 6, color: "glow", emit: 0.95, mirrorX: true },
      );
      break;
    }

    case "admin_complex": {
      // Fortified Imperial Administration & Örtöö Relay Complex with twin corner timber watch-turrets
      emblemPivotY = 18.5;
      ops.push(
        { op: "box", x0: -8, y0: 0, z0: -6, x1: 8, y1: 2, z1: 6, color: "stoneDark" },
        // Central administration hall
        { op: "box", x0: -5, y0: 2, z0: -5, x1: 5, y1: 11, z1: 4, color: "felt" },
        { op: "box", x0: -6, y0: 10, z0: -6, x1: 6, y1: 11, z1: 5, color: "accent" },
        { op: "roofPyramid", x0: -6, yBase: 11, z0: -6, x1: 6, z1: 5, color: "roofTint" },
        // Twin Kharkhorum timber relay watch-turrets flanking the front
        { op: "box", x0: 5, y0: 2, z0: 2, x1: 8, y1: 12, z1: 6, color: "feltShade", mirrorX: true },
        { op: "box", x0: 5, y0: 10, z0: 2, x1: 8, y1: 11, z1: 6, color: "crimson", mirrorX: true },
        { op: "roofPyramid", x0: 4, yBase: 12, z0: 1, x1: 9, z1: 7, color: "turquoise" },
        { op: "roofPyramid", x0: -9, yBase: 12, z0: 1, x1: -4, z1: 7, color: "turquoise" },
        // Imperial gatehouse & glowing beacon slits
        { op: "box", x0: -2, y0: 2, z0: 4, x1: 2, y1: 8, z1: 6, color: "crimson" },
        { op: "box", x0: -3, y0: 8, z0: 4, x1: 3, y1: 9, z1: 6, color: "gold" },
        { op: "box", x0: 6, y0: 7, z0: 6, x1: 7, y1: 9, z1: 7, color: "glow", emit: 1.2, mirrorX: true },
      );
      break;
    }

    case "artisan_workshop": {
      // Mongolian Blacksmith & Craft Workshop (Дархны урлан) with stone forge chimney & warm hearth
      emblemPivotY = 16.5;
      ops.push(
        { op: "box", x0: -7, y0: 0, z0: -6, x1: 7, y1: 1, z1: 6, color: "stone" },
        { op: "box", x0: -6, y0: 1, z0: -5, x1: 5, y1: 8, z1: 4, color: "feltShade" },
        { op: "box", x0: -6, y0: 1, z0: -5, x1: 5, y1: 3, z1: 4, color: "stoneDark" },
        // Larch-timber sloping workshop roof & forge chimney
        { op: "roofPyramid", x0: -7, yBase: 8, z0: -6, x1: 6, z1: 5, color: "roofTint" },
        { op: "box", x0: 4, y0: 1, z0: -4, x1: 7, y1: 14, z1: -1, color: "stoneDark" },
        { op: "box", x0: 5, y0: 14, z0: -3, x1: 6, y1: 15, z1: -2, color: "glow", emit: 1.25 },
        // Front timber craft awning, anvil & glowing forge hearth
        { op: "box", x0: -5, y0: 6, z0: 4, x1: 4, y1: 7, z1: 6, color: "accent" },
        { op: "box", x0: -5, y0: 1, z0: 5, x1: -4, y1: 6, z1: 6, color: "woodDark" },
        { op: "box", x0: 3, y0: 1, z0: 5, x1: 4, y1: 6, z1: 6, color: "woodDark" },
        { op: "box", x0: -2, y0: 1, z0: 4, x1: 1, y1: 5, z1: 5, color: "crimson" },
        { op: "box", x0: 5, y0: 2, z0: 1, x1: 7, y1: 4, z1: 3, color: "glow", emit: 1.1 },
      );
      break;
    }

    case "ortoo_stable": {
      // Nomadic Steppe Ger paired with an Örtöö Horse Hitching Rail & Banner Post
      emblemPivotY = 16.5;
      ops.push(
        { op: "cylinder", axis: "y", cx: -1, y0: 0, y1: 1, cz: 0, radius: 7.4, color: "stone" },
        { op: "cylinder", axis: "y", cx: -1, y0: 1, y1: 8, cz: 0, radius: 6.6, color: "felt" },
        { op: "ring", axis: "y", cx: -1, y0: 6, y1: 8, cz: 0, outerR: 7.0, innerR: 6.1, color: "accent" },
        { op: "cone", cx: -1, y0: 8, y1: 14, cz: 0, rBottom: 7.1, rTop: 2.3, color: "roofTint" },
        { op: "ring", axis: "y", cx: -1, y0: 14, y1: 15, cz: 0, outerR: 2.6, innerR: 1.4, color: "gold" },
        { op: "box", x0: -3, y0: 1, z0: 5, x1: 1, y1: 7, z1: 7, color: "crimson" },
        { op: "box", x0: -2, y0: 7, z0: 6, x1: 0, y1: 8, z1: 8, color: "gold" },
        // Adjacent timber Örtöö horse hitching rail & golden hay bales
        { op: "box", x0: 7, y0: 0, z0: -3, x1: 8, y1: 6, z1: -2, color: "woodDark" },
        { op: "box", x0: 7, y0: 0, z0: 3, x1: 8, y1: 6, z1: 4, color: "woodDark" },
        { op: "box", x0: 7, y0: 4, z0: -3, x1: 8, y1: 5, z1: 4, color: "gold" },
        { op: "box", x0: 5, y0: 0, z0: 2, x1: 7, y1: 2, z1: 5, color: "gold" },
      );
      break;
    }

    case "royal_ger":
    default: {
      // Ornate Royal Palace Ger on stepped stone terrace with crimson, turquoise & gold bands
      emblemPivotY = 16.5;
      ops.push(
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 1, cz: 0, radius: 8.2, color: "stone" },
        { op: "cylinder", axis: "y", cx: 0, y0: 1, y1: 8, cz: 0, radius: 7.5, color: "felt" },
        { op: "ring", axis: "y", cx: 0, y0: 3, y1: 4, cz: 0, outerR: 7.8, innerR: 7.0, color: "turquoise" },
        { op: "ring", axis: "y", cx: 0, y0: 6, y1: 8, cz: 0, outerR: 7.9, innerR: 7.0, color: "accent" },
        { op: "cone", cx: 0, y0: 8, y1: 14, cz: 0, rBottom: 8.0, rTop: 2.5, color: "roofTint" },
        { op: "ring", axis: "y", cx: 0, y0: 14, y1: 15, cz: 0, outerR: 2.8, innerR: 1.6, color: "gold" },
        { op: "box", x0: -2, y0: 1, z0: 6, x1: 2, y1: 7, z1: 8, color: "woodDark" },
        { op: "box", x0: -1, y0: 2, z0: 7, x1: 1, y1: 6, z1: 9, color: "crimson" },
        { op: "box", x0: -3, y0: 7, z0: 7, x1: 3, y1: 8, z1: 9, color: "gold" },
        { op: "box", x0: 3, y0: 4, z0: 7, x1: 4, y1: 6, z1: 8, color: "glow", emit: 1.1, mirrorX: true },
      );
      break;
    }
  }

  const emblemPart = buildProjectEmblemPart(project.emblem);
  emblemPart.pivot = [0, emblemPivotY, 0];

  return normalizeAndGroundBlueprint({
    name: project.title,
    description: `${project.stationName.mn} · ${project.summary.en}`,
    category: "building",
    scaleClass: "medium",
    palette: {
      felt: "#faf6ec",
      feltShade: "#e6decb",
      roofTint: project.colorHex,
      accent: project.accentHex,
      crimson: "#b8352a",
      turquoise: "#1e8791",
      woodDark: "#694123",
      gold: "#efb83e",
      stone: "#9e988d",
      stoneDark: "#79746b",
      glow: "#ffe59e",
    },
    ops,
    parts: [emblemPart],
  });
}

/**
 * Есөн хөлт цагаан туг — Nine White Horse-Tail Imperial Banners on a granite ceremonial dais.
 */
function buildNineWhiteBannersBlueprint() {
  const ops: VoxelOp[] = [
    { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 2, cz: 0, radius: 6.5, color: "stone" },
    { op: "cylinder", axis: "y", cx: 0, y0: 2, y1: 3, cz: 0, radius: 4.8, color: "crimson" },
    // Tall central sovereign banner pole
    { op: "box", x0: 0, y0: 3, z0: 0, x1: 0, y1: 19, z1: 0, color: "wood" },
    { op: "box", x0: -1, y0: 19, z0: -1, x1: 1, y1: 21, z1: 1, color: "gold", emit: 0.7 },
    { op: "cylinder", axis: "y", cx: 0, y0: 14, y1: 18, cz: 0, radius: 1.5, color: "plume" },
  ];
  // 8 surrounding imperial white horse-tail standards in a ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bx = Math.round(Math.cos(a) * 3.8);
    const bz = Math.round(Math.sin(a) * 3.8);
    ops.push(
      { op: "box", x0: bx, y0: 2, z0: bz, x1: bx, y1: 15, z1: bz, color: "wood" },
      { op: "box", x0: bx, y0: 15, z0: bz, x1: bx, y1: 16, z1: bz, color: "gold" },
      { op: "box", x0: bx - 1, y0: 12, z0: bz, x1: bx + 1, y1: 14, z1: bz, color: "plume" },
    );
  }
  return normalizeAndGroundBlueprint({
    name: "Есөн хөлт цагаан туг · Nine White Banners",
    description: "Sacred Nine White Horse-Tail Banners of the Great Mongolian Empire standing beside Kharkhorum Palace.",
    category: "prop",
    scaleClass: "medium",
    palette: {
      stone: "#9a958b",
      crimson: "#b8352a",
      wood: "#784925",
      gold: "#f0bc42",
      plume: "#fbfaf5",
      khadag: "#2d83d1",
    },
    ops,
    parts: [
      {
        name: "sovereign-plume-sway",
        kind: "swingZ",
        speed: 1.9,
        amp: 0.14,
        pivot: [0, 18, 0],
        ops: [
          { op: "box", x0: -2, y0: -4, z0: -1, x1: 2, y1: 0, z1: 1, color: "plume" },
          { op: "box", x0: 1, y0: -3, z0: 0, x1: 3, y1: -1, z1: 1, color: "khadag" },
        ],
      },
    ],
  });
}

/**
 * Хархорумын чулуун яст мэлхий — Historic Kharkhorum Carved Granite Stone Turtle Monument & Stele.
 */
function buildStoneTurtleBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Хархорумын чулуун яст мэлхий · Stone Turtle",
    description: "Iconic carved grey steppe granite turtle bearing a historic inscribed Kharkhorum monument stele.",
    category: "prop",
    scaleClass: "medium",
    palette: {
      granite: "#8c8e8a",
      graniteLight: "#aba9a1",
      graniteDark: "#636664",
      gold: "#e8b845",
      khadag: "#2c82d1",
    },
    ops: [
      // Carved stone base plinth
      { op: "box", x0: -6, y0: 0, z0: -7, x1: 6, y1: 1, z1: 7, color: "graniteDark" },
      // Four sturdy carved turtle legs
      { op: "box", x0: 3, y0: 1, z0: 3, x1: 5, y1: 3, z1: 5, color: "graniteDark", mirrorX: true },
      { op: "box", x0: 3, y0: 1, z0: -5, x1: 5, y1: 3, z1: -3, color: "graniteDark", mirrorX: true },
      // Domed turtle shell carapace
      { op: "sphere", cx: 0, cy: 4, cz: 0, rx: 4.8, ry: 3.0, rz: 5.8, color: "granite" },
      // Turtle neck and noble granite head facing south
      { op: "box", x0: -2, y0: 3, z0: 5, x1: 2, y1: 6, z1: 8, color: "graniteLight" },
      { op: "box", x0: -1, y0: 4, z0: 8, x1: 1, y1: 6, z1: 9, color: "granite" },
      // Historical inscribed upright Kharkhorum granite stele mounted on shell
      { op: "box", x0: -2, y0: 6, z0: -1, x1: 2, y1: 14, z1: 1, color: "graniteLight" },
      { op: "box", x0: -1, y0: 8, z0: 1, x1: 1, y1: 12, z1: 2, color: "gold", emit: 0.45 },
      { op: "box", x0: -2, y0: 14, z0: -1, x1: 2, y1: 15, z1: 1, color: "graniteDark" },
    ],
    parts: [
      {
        name: "turtle-khadag",
        kind: "swingZ",
        speed: 1.8,
        amp: 0.16,
        pivot: [0, 14, 0],
        ops: [{ op: "box", x0: 2, y0: -2, z0: 0, x1: 4, y1: 0, z1: 1, color: "khadag" }],
      },
    ],
  });
}

/**
 * Хархорумын Их Хаалга — Monumental Kharkhorum Imperial South Gate flanked by twin guard watchtowers.
 */
function buildImperialSouthGateBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Хархорумын Их Хаалга · Imperial South Gate",
    description: "Grand Mongolian crimson-and-gold timber archway and twin sentinel watchtowers at Kharkhorum's southern entrance.",
    category: "building",
    scaleClass: "medium",
    palette: {
      stone: "#9a958b",
      stoneDark: "#706c64",
      felt: "#f7f3e8",
      crimson: "#bc342a",
      turquoise: "#1e8791",
      gold: "#efb83e",
      woodDark: "#5e381c",
      glow: "#ffe49e",
    },
    ops: [
      // Twin stone-and-stucco guard watchtowers flanking the ceremonial avenue
      { op: "box", x0: 6, y0: 0, z0: -3, x1: 10, y1: 11, z1: 3, color: "stone", mirrorX: true },
      { op: "box", x0: 6, y0: 6, z0: -3, x1: 10, y1: 11, z1: 3, color: "felt", mirrorX: true },
      { op: "box", x0: 5, y0: 11, z0: -4, x1: 11, y1: 12, z1: 4, color: "crimson", mirrorX: true },
      { op: "roofPyramid", x0: 5, yBase: 12, z0: -4, x1: 11, z1: 4, color: "turquoise", mirrorX: true },
      // Soaring crimson timber gateway arch spanning between towers
      { op: "box", x0: 4, y0: 0, z0: -1, x1: 6, y1: 12, z1: 1, color: "crimson", mirrorX: true },
      { op: "box", x0: -6, y0: 9, z0: -2, x1: 6, y1: 12, z1: 2, color: "crimson" },
      { op: "box", x0: -7, y0: 12, z0: -3, x1: 7, y1: 13, z1: 3, color: "gold" },
      { op: "roofPyramid", x0: -8, yBase: 13, z0: -4, x1: 8, z1: 4, color: "turquoise" },
      { op: "box", x0: -1, y0: 17, z0: -1, x1: 1, y1: 19, z1: 1, color: "gold", emit: 0.7 },
      // Glowing imperial gate lanterns
      { op: "box", x0: 5, y0: 7, z0: 2, x1: 6, y1: 9, z1: 3, color: "glow", emit: 1.25, mirrorX: true },
    ],
    parts: [
      {
        name: "gate-banners",
        kind: "swingZ",
        speed: 2.1,
        amp: 0.14,
        pivot: [0, 12, 2],
        ops: [
          { op: "box", x0: -3, y0: -3, z0: 0, x1: -2, y1: 0, z1: 1, color: "gold" },
          { op: "box", x0: 2, y0: -3, z0: 0, x1: 3, y1: 0, z1: 1, color: "gold" },
        ],
      },
    ],
  });
}

/**
 * Хангайн хад уулс — Sculpted Mongolian Khangai Granite Rocky Mountain Peak.
 */
function buildKhangaiMountainBlueprint(name: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Rocky Mongolian Khangai granite mountain ridge framing the northern steppe horizon.",
    category: "prop",
    scaleClass: "large",
    palette: {
      slate: "#6e7378",
      granite: "#8c9194",
      moss: "#5c7d4b",
      snow: "#f4f6f7",
    },
    ops: [
      { op: "cone", cx: 0, y0: 0, y1: 18, cz: 0, rBottom: 11.5, rTop: 2.2, color: "slate" },
      { op: "cone", cx: -6, y0: 0, y1: 13, cz: 3, rBottom: 7.5, rTop: 1.6, color: "granite" },
      { op: "cone", cx: 6, y0: 0, y1: 12, cz: -2, rBottom: 7.0, rTop: 1.8, color: "granite" },
      { op: "sphere", cx: -4, cy: 3, cz: 6, rx: 4.5, ry: 2.4, rz: 4.0, color: "moss" },
      { op: "sphere", cx: 5, cy: 2, cz: 4, rx: 4.2, ry: 2.0, rz: 3.8, color: "moss" },
      { op: "cone", cx: 0, y0: 14, y1: 19, cz: 0, rBottom: 3.8, rTop: 0.9, color: "snow" },
    ],
    parts: [],
  });
}

/**
 * Монгол сарлаг — Shaggy Mongolian Highland Yak / Cattle grazing the steppe.
 */
function buildSteppeYakBlueprint(name: string, coatHex: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Shaggy Mongolian steppe yak grazing in the green highland pasture.",
    category: "creature",
    scaleClass: "small",
    palette: {
      coat: coatHex,
      shag: "#262326",
      horn: "#e8dfc8",
    },
    ops: [
      { op: "box", x0: 1, y0: 0, z0: 2, x1: 2, y1: 3, z1: 3, color: "shag", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -3, x1: 2, y1: 3, z1: -2, color: "shag", mirrorX: true },
      { op: "roundedBox", x0: -3, y0: 3, z0: -4, x1: 3, y1: 8, z1: 4, radius: 1.1, color: "coat" },
      { op: "box", x0: -3, y0: 2, z0: -3, x1: 3, y1: 4, z1: 3, color: "shag" },
    ],
    parts: [
      {
        name: "yak-head",
        kind: "swingX",
        speed: 1.3,
        amp: 0.14,
        pivot: [0, 6, 4],
        ops: [
          { op: "box", x0: -2, y0: -1, z0: 0, x1: 2, y1: 2, z1: 3, color: "coat" },
          { op: "box", x0: 2, y0: 1, z0: 1, x1: 4, y1: 3, z1: 2, color: "horn", mirrorX: true },
        ],
      },
    ],
  });
}

/**
 * Монгол ямаа — White Cashmere Steppe Goat.
 */
function buildSteppeGoatBlueprint(name: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Mongolian cashmere goat grazing near the nomadic camp trails.",
    category: "creature",
    scaleClass: "tiny",
    palette: {
      wool: "#f6f3eb",
      horn: "#6e5a46",
      hoof: "#36312e",
    },
    ops: [
      { op: "box", x0: 1, y0: 0, z0: 1, x1: 1, y1: 3, z1: 2, color: "hoof", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -2, x1: 1, y1: 3, z1: -1, color: "hoof", mirrorX: true },
      { op: "roundedBox", x0: -2, y0: 3, z0: -3, x1: 2, y1: 6, z1: 2, radius: 0.9, color: "wool" },
      { op: "box", x0: -1, y0: 5, z0: 2, x1: 1, y1: 8, z1: 4, color: "wool" },
      { op: "box", x0: 1, y0: 8, z0: 2, x1: 1, y1: 9, z1: 3, color: "horn", mirrorX: true },
    ],
    parts: [],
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
      { op: "cylinder", axis: "y", cx: 0, y0: 6, y1: 17, cz: 0, radius: 0.7, color: "wood" },
      { op: "line", x0: -2, y0: 5, z0: 1, x1: -4, y1: 14, z1: 2, radius: 0.6, color: "wood" },
      { op: "line", x0: 2, y0: 5, z0: -1, x1: 4, y1: 14, z1: -2, radius: 0.6, color: "wood" },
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

/**
 * Traditional Mongolian wooden horse hitching line (Морь уях уяа) with fluttering blue khadags.
 */
function buildHorseHitchingLineBlueprint() {
  return normalizeAndGroundBlueprint({
    name: "Морины уяа · Steppe Hitching Line",
    description: "Carved wooden Mongolian horse hitching line draped in ceremonial sky-blue khadags.",
    category: "prop",
    scaleClass: "small",
    palette: {
      wood: "#82522c",
      woodDark: "#57341a",
      rope: "#d8cbb0",
      khadagBlue: "#2d87d9",
      khadagGold: "#f0c14a",
      stone: "#948f85",
    },
    ops: [
      { op: "box", x0: -7, y0: 0, z0: -1, x1: -5, y1: 1, z1: 1, color: "stone", mirrorX: true },
      { op: "box", x0: -6, y0: 1, z0: 0, x1: -5, y1: 10, z1: 1, color: "wood", mirrorX: true },
      { op: "box", x0: -6, y0: 10, z0: 0, x1: -5, y1: 11, z1: 1, color: "khadagGold", mirrorX: true },
      { op: "box", x0: -6, y0: 7, z0: 0, x1: 6, y1: 8, z1: 1, color: "rope" },
      { op: "box", x0: -1, y0: 1, z0: 0, x1: 1, y1: 9, z1: 1, color: "woodDark" },
    ],
    parts: [
      {
        name: "hitching-khadag",
        kind: "swingZ",
        speed: 2.2,
        amp: 0.2,
        pivot: [0, 8, 0],
        ops: [
          { op: "box", x0: -4, y0: -3, z0: 0, x1: -2, y1: 0, z1: 1, color: "khadagBlue" },
          { op: "box", x0: 2, y0: -3, z0: 0, x1: 4, y1: 0, z1: 1, color: "khadagBlue" },
        ],
      },
    ],
  });
}

/**
 * Richer Mongolian Steppe Horse (Монгол адуу) with animated neck/head & flowing tail,
 * optional ornate Naadam saddle, and distinctive coat/mane/sock patterns.
 */
function buildSteppeHorseBlueprint(
  name: string,
  coatHex: string,
  maneHex: string,
  opts: { saddleHex?: string; pintoHex?: string; isFoal?: boolean } = {},
) {
  const saddleHex = opts.saddleHex || "#c43f32";
  const hasSaddle = !opts.isFoal;

  const ops: VoxelOp[] = [
    // Four sturdy Mongolian horse legs + hooves
    { op: "box", x0: 1, y0: 0, z0: 3, x1: 2, y1: 5, z1: 4, color: "coat", mirrorX: true },
    { op: "box", x0: 1, y0: 0, z0: -4, x1: 2, y1: 5, z1: -3, color: "coat", mirrorX: true },
    { op: "box", x0: 1, y0: 0, z0: 3, x1: 2, y1: 1, z1: 4, color: "hoof", mirrorX: true },
    { op: "box", x0: 1, y0: 0, z0: -4, x1: 2, y1: 1, z1: -3, color: "hoof", mirrorX: true },
    // Barrel torso
    { op: "roundedBox", x0: -2, y0: 5, z0: -5, x1: 2, y1: 9, z1: 5, radius: 1.0, color: "coat" },
  ];

  if (opts.pintoHex) {
    ops.push(
      { op: "box", x0: -2, y0: 6, z0: -2, x1: 2, y1: 9, z1: 2, color: "pinto" },
      { op: "box", x0: 1, y0: 1, z0: 3, x1: 2, y1: 2, z1: 4, color: "pinto", mirrorX: true },
    );
  }

  if (hasSaddle) {
    ops.push(
      { op: "box", x0: -2, y0: 9, z0: -2, x1: 2, y1: 10, z1: 2, color: "saddle" },
      { op: "box", x0: -1, y0: 10, z0: -1, x1: 1, y1: 11, z1: 1, color: "gold" },
    );
  }

  return normalizeAndGroundBlueprint({
    name,
    description: opts.isFoal
      ? "Playful Mongolian steppe foal trotting across the sunlit meadow."
      : "Spirited Mongolian steppe horse grazing and galloping across the camp.",
    category: "creature",
    scaleClass: opts.isFoal ? "tiny" : "small",
    palette: {
      coat: coatHex,
      mane: maneHex,
      hoof: "#2a2523",
      saddle: saddleHex,
      gold: "#ebc04d",
      pinto: opts.pintoHex || "#f8f4ec",
    },
    ops,
    parts: [
      {
        name: "horse-neck-head",
        kind: "swingX",
        speed: opts.isFoal ? 2.2 : 1.75,
        amp: 0.16,
        pivot: [0, 8, 4],
        ops: [
          { op: "box", x0: -1, y0: 0, z0: 0, x1: 1, y1: 4, z1: 2, color: "coat" },
          { op: "box", x0: -1, y0: 3, z0: 1, x1: 1, y1: 5, z1: 5, color: "coat" },
          { op: "box", x0: 0, y0: 1, z0: -1, x1: 1, y1: 5, z1: 0, color: "mane" },
          { op: "box", x0: -1, y0: 5, z0: 1, x1: -1, y1: 6, z1: 2, color: "coat", mirrorX: true },
        ],
      },
      {
        name: "horse-tail",
        kind: "swingZ",
        speed: 2.3,
        amp: 0.22,
        pivot: [0, 7, -5],
        ops: [
          { op: "box", x0: 0, y0: -4, z0: -1, x1: 1, y1: 1, z1: 0, color: "mane" },
        ],
      },
    ],
  });
}

/**
 * Twin-humped Mongolian Bactrian Camel (Хос бөхт тэмээ).
 */
function buildBactrianCamelBlueprint(name: string, coatHex: string) {
  return normalizeAndGroundBlueprint({
    name,
    description: "Two-humped Mongolian Bactrian camel strolling across the golden steppe.",
    category: "creature",
    scaleClass: "small",
    palette: {
      coat: coatHex,
      fur: "#8c6239",
      hoof: "#3b2f26",
      tassel: "#c94234",
    },
    ops: [
      { op: "box", x0: 1, y0: 0, z0: 4, x1: 2, y1: 7, z1: 5, color: "coat", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -5, x1: 2, y1: 7, z1: -4, color: "coat", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: 4, x1: 2, y1: 1, z1: 5, color: "hoof", mirrorX: true },
      { op: "box", x0: 1, y0: 0, z0: -5, x1: 2, y1: 1, z1: -4, color: "hoof", mirrorX: true },
      { op: "roundedBox", x0: -2, y0: 7, z0: -6, x1: 2, y1: 11, z1: 5, radius: 1.0, color: "coat" },
      // Twin humps
      { op: "sphere", cx: 0, cy: 12, cz: -3, rx: 1.7, ry: 2.1, rz: 1.8, color: "fur" },
      { op: "sphere", cx: 0, cy: 12, cz: 2, rx: 1.7, ry: 2.1, rz: 1.8, color: "fur" },
      { op: "box", x0: 0, y0: 6, z0: -7, x1: 1, y1: 9, z1: -6, color: "fur" },
    ],
    parts: [
      {
        name: "camel-neck-head",
        kind: "swingX",
        speed: 1.15,
        amp: 0.12,
        pivot: [0, 9, 5],
        ops: [
          { op: "box", x0: -1, y0: -1, z0: 0, x1: 1, y1: 2, z1: 3, color: "fur" },
          { op: "box", x0: -1, y0: 1, z0: 2, x1: 1, y1: 6, z1: 4, color: "coat" },
          { op: "box", x0: -1, y0: 5, z0: 3, x1: 1, y1: 7, z1: 7, color: "coat" },
          { op: "box", x0: -1, y0: 4, z0: 3, x1: 1, y1: 5, z1: 5, color: "tassel" },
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
    name: "Алтан бүргэд · Steppe Golden Eagle",
    description: "Golden eagle soaring high above RAINY's 54-ger nomadic camp.",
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
    name: "Нүүдлийн тэрэг · Nomadic Timber Cart",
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

function makeOrganicRoadPoints(
  baseRadius: number,
  segments = 36,
  waveAmp = 2.4,
  phase = 0,
): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const r = baseRadius + Math.sin(a * 3 + phase) * waveAmp + Math.cos(a * 5 - phase) * (waveAmp * 0.45);
    pts.push([Number((Math.sin(a) * r).toFixed(2)), Number((Math.cos(a) * r).toFixed(2))]);
  }
  return pts;
}

function makeGallopRingTargets(radius: number, startIdx: number, count = 12): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const a = (((startIdx + i) % count) / count) * Math.PI * 2;
    pts.push([Number((Math.sin(a) * radius).toFixed(1)), Number((Math.cos(a) * radius).toFixed(1))]);
  }
  return pts;
}

export function buildRainySeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  return applyUlaanbaatarLayout(buildHeritageSeedWorld());
}

export function buildHeritageSeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  const now = Date.now();
  const creations: WorldCreation[] = [];

  // 1. Central Hall (BORO ISLAND · Төв өргөө)
  creations.push({
    id: RAINY_LANDMARK_IDS.homeGer,
    name: "BORO ISLAND · Төв өргөө",
    description: "13th-century Mongolian royal ger-palace inspired by historic Kharkhorum — heart of BORO ISLAND.",
    category: "building",
    scaleClass: "large",
    x: RAINY_CAMP_COORDS.homeGer.x,
    z: RAINY_CAMP_COORDS.homeGer.z,
    yaw: 0,
    blueprint: buildGrandHomeGerBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0,
      activity: "Welcome to BORO ISLAND · Төв өргөө",
      statusLine: "Мөнх тэнгэрийн дор, шинэ ертөнцийг бүтээнэ.",
    },
    integratedLevel: 2,
    createdAt: now - 200_000,
    isSeed: true,
  });

  // 2. All 54 RAINY Product Landmarks arranged across 6 Imperial Districts & 3 Concentric Rings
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
      blueprint: buildProjectLandmarkBlueprint(proj),
      behavior: {
        type: "landmark",
        facingYaw: proj.yaw,
        activity: proj.stationName.en,
        statusLine: `${proj.stationName.mn} · ${proj.status.en}`,
      },
      integratedLevel: 2,
      createdAt: now - 180_000 + idx * 500,
      isSeed: true,
    });
  });

  // 2b. Kharkhorum Imperial Capital Monuments (Nine White Banners, Stone Turtle, Imperial South Gate)
  creations.push({
    id: RAINY_LANDMARK_IDS.nineBanners,
    name: "Есөн хөлт цагаан туг · Nine White Banners",
    description: "Ceremonial Nine White Horse-Tail Imperial Banners standing on Kharkhorum's central square.",
    category: "prop",
    scaleClass: "medium",
    x: RAINY_CAMP_COORDS.nineBanners.x,
    z: RAINY_CAMP_COORDS.nineBanners.z,
    yaw: 0.3,
    blueprint: buildNineWhiteBannersBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0.3,
      activity: "Imperial Standard of the Mongol Empire",
      statusLine: "Есөн хөлт цагаан туг · Эзэнт гүрний сүлд",
    },
    integratedLevel: 2,
    createdAt: now - 146_000,
    isSeed: true,
  });

  creations.push({
    id: RAINY_LANDMARK_IDS.stoneTurtle,
    name: "Хархорумын чулуун яст мэлхий · Stone Turtle",
    description: "Historical carved steppe granite turtle monument and inscribed stele of ancient Kharkhorum.",
    category: "prop",
    scaleClass: "medium",
    x: RAINY_CAMP_COORDS.stoneTurtle.x,
    z: RAINY_CAMP_COORDS.stoneTurtle.z,
    yaw: -0.42,
    blueprint: buildStoneTurtleBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: -0.42,
      activity: "Kharkhorum Heritage Monument",
      statusLine: "Хархорумын түүхэн чулуун хөшөө",
    },
    integratedLevel: 2,
    createdAt: now - 144_000,
    isSeed: true,
  });

  creations.push({
    id: RAINY_LANDMARK_IDS.imperialGate,
    name: "BORO ISLAND · Их Хаалга",
    description: "Monumental 13th-century Mongolian timber-and-stone entrance archway opening onto BORO ISLAND's central plaza.",
    category: "building",
    scaleClass: "medium",
    x: RAINY_CAMP_COORDS.imperialGate.x,
    z: RAINY_CAMP_COORDS.imperialGate.z,
    yaw: 0,
    blueprint: buildImperialSouthGateBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0,
      activity: "BORO ISLAND Central Entrance",
      statusLine: "Төв талбайн Их хаалга",
    },
    integratedLevel: 2,
    createdAt: now - 142_000,
    isSeed: true,
  });

  creations.push({
    id: RAINY_LANDMARK_IDS.silverTree,
    name: "Хархорумын Мөнгөн мод · Silver Tree Fountain",
    description: "Legendary 13th-century Kharkhorum Silver Tree fountain inspiration with four silver lions and shimmering pool.",
    category: "prop",
    scaleClass: "medium",
    x: RAINY_CAMP_COORDS.silverTree.x,
    z: RAINY_CAMP_COORDS.silverTree.z,
    yaw: 0.35,
    blueprint: buildStoneTurtleBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0.35,
      activity: "Kharkhorum Silver Tree Fountain",
      statusLine: "Хархорумын Мөнгөн мод · Түүхэн хийцээс сэдэвлэсэн усан оргилуур",
    },
    integratedLevel: 2,
    createdAt: now - 141_000,
    isSeed: true,
  });

  // 3. Camp Mailbox (Contact Station)
  creations.push({
    id: RAINY_LANDMARK_IDS.mailbox,
    name: "BORO ISLAND · Холбоо барих",
    description: "Contact via verified email or Telegram · Click to open Contact",
    category: "prop",
    scaleClass: "small",
    x: RAINY_CAMP_COORDS.mailbox.x,
    z: RAINY_CAMP_COORDS.mailbox.z,
    yaw: -0.65,
    blueprint: buildMailboxBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: -0.65,
      activity: "Contact BORO ISLAND",
      statusLine: "business@rainy.studio · @boroobro",
    },
    integratedLevel: 2,
    createdAt: now - 140_000,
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
    createdAt: now - 138_000,
    isSeed: true,
  });

  // 5. Ceremonial Horse Hitching Line (Морь уях уяа) & Nomadic Timber Cart
  creations.push({
    id: RAINY_LANDMARK_IDS.hitchingPost,
    name: "Морины уяа · Hitching Line",
    description: "Traditional wooden hitching line draped in sky-blue khadags for steppe horses.",
    category: "prop",
    scaleClass: "small",
    x: RAINY_CAMP_COORDS.hitchingPost.x,
    z: RAINY_CAMP_COORDS.hitchingPost.z,
    yaw: 0.55,
    blueprint: buildHorseHitchingLineBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: 0.55,
      activity: "Steppe Horse Hitching Line",
      statusLine: "Морь уях уяа · Адуун сүрэг",
    },
    integratedLevel: 1,
    createdAt: now - 136_000,
    isSeed: true,
  });

  creations.push({
    id: "rainy-nomad-cart",
    name: "Нүүдлийн тэрэг · Nomad Cart",
    description: "Hand-built steppe cart parked near the central hearth.",
    category: "prop",
    scaleClass: "small",
    x: 11.4,
    z: -9.6,
    yaw: -0.75,
    blueprint: buildNomadCartBlueprint(),
    behavior: {
      type: "landmark",
      facingYaw: -0.75,
      activity: "Camp supply cart",
      statusLine: "Traditional wooden steppe cart",
    },
    integratedLevel: 1,
    createdAt: now - 134_000,
    isSeed: true,
  });

  // 5d. Ceremonial Naadam Horse Corral & Wind-Horse Banner Gate at Southern Pasture
  creations.push({
    id: "rainy-naadam-corral",
    name: "Наадмын хашаа · Naadam Corral",
    description: "Sunlit wooden steppe horse corral with fluttering blue khadag and golden soyombo banners at the Naadam pasture.",
    category: "prop",
    scaleClass: "small",
    x: 72,
    z: 74,
    yaw: -0.78,
    blueprint: normalizeAndGroundBlueprint({
      name: "Naadam Horse Corral",
      description: "Traditional wooden steppe paddock posts and festive Naadam wind-horse banners.",
      category: "prop",
      scaleClass: "small",
      palette: {
        wood: "#8f5f39",
        bark: "#664126",
        blue: "#2f7ec7",
        red: "#c73d31",
        gold: "#ebb946",
        white: "#f7f3e9",
      },
      ops: [
        // Twin tall timber arch posts
        { op: "box", x0: -6, y0: 0, z0: -1, x1: -5, y1: 11, z1: 0, color: "bark" },
        { op: "box", x0: 5, y0: 0, z0: -1, x1: 6, y1: 11, z1: 0, color: "bark" },
        // Top crossbeam & carved gold finial
        { op: "box", x0: -6, y0: 9, z0: -1, x1: 6, y1: 10, z1: 0, color: "wood" },
        { op: "box", x0: -2, y0: 11, z0: -1, x1: 2, y1: 12, z1: 0, color: "red" },
        { op: "box", x0: -1, y0: 12, z0: -1, x1: 1, y1: 14, z1: 0, color: "gold" },
        // Flanking wooden corral rails
        { op: "box", x0: -10, y0: 0, z0: -1, x1: -9, y1: 5, z1: 0, color: "bark" },
        { op: "box", x0: 9, y0: 0, z0: -1, x1: 10, y1: 5, z1: 0, color: "bark" },
        { op: "box", x0: -10, y0: 2, z0: -1, x1: -5, y1: 3, z1: 0, color: "wood" },
        { op: "box", x0: -10, y0: 4, z0: -1, x1: -5, y1: 5, z1: 0, color: "wood" },
        { op: "box", x0: 5, y0: 2, z0: -1, x1: 10, y1: 3, z1: 0, color: "wood" },
        { op: "box", x0: 5, y0: 4, z0: -1, x1: 10, y1: 5, z1: 0, color: "wood" },
        // Wooden water trough in front of corral
        { op: "box", x0: -3, y0: 0, z0: 3, x1: 3, y1: 2, z1: 5, color: "wood" },
        { op: "box", x0: -2, y0: 2, z0: 4, x1: 2, y1: 2, z1: 4, color: "blue" },
      ],
      parts: [
        {
          name: "naadam-flags",
          kind: "swingZ",
          speed: 2.6,
          amp: 0.16,
          pivot: [0, 9, 0],
          ops: [
            { op: "box", x0: -4, y0: -3, z0: 0, x1: -3, y1: 0, z1: 0, color: "blue" },
            { op: "box", x0: -1, y0: -3, z0: 0, x1: 0, y1: 0, z1: 0, color: "white" },
            { op: "box", x0: 2, y0: -3, z0: 0, x1: 3, y1: 0, z1: 0, color: "red" },
          ],
        },
      ],
    }),
    behavior: {
      type: "landmark",
      facingYaw: -0.78,
      activity: "Naadam horse paddock",
      statusLine: "Наадмын морины хашаа, хийморийн дарцаг",
    },
    integratedLevel: 1,
    createdAt: now - 132_000,
    isSeed: true,
  });

  // 5e. Four Khangai Granite Rocky Mountain Peaks framing the northern Mongolian horizon
  const khangaiPeaks = [
    { id: "rainy-khangai-peak-1", name: "Хангайн уулс · West Ridge", x: -54, z: -102, yaw: 0.2 },
    { id: "rainy-khangai-peak-2", name: "Отгонтэнгэр · Northern Crown", x: -12, z: -107, yaw: 1.1 },
    { id: "rainy-khangai-peak-3", name: "Хорго уул · East Highland", x: 36, z: -104, yaw: 2.3 },
    { id: "rainy-khangai-peak-4", name: "Бурхан Халдун · Sacred Peak", x: 78, z: -86, yaw: 0.8 },
  ];
  khangaiPeaks.forEach((pk, i) => {
    creations.push({
      id: pk.id,
      name: pk.name,
      description: "Snow-dusted Mongolian granite mountain peak on the northern horizon.",
      category: "prop",
      scaleClass: "large",
      x: pk.x,
      z: pk.z,
      yaw: pk.yaw,
      blueprint: buildKhangaiMountainBlueprint(pk.name),
      behavior: {
        type: "landmark",
        facingYaw: pk.yaw,
        activity: "Mongolian highland ridge",
        statusLine: "Хангайн уулсын сүрлэг оргил",
      },
      integratedLevel: 1,
      createdAt: now - 130_000 + i * 200,
      isSeed: true,
    });
  });

  // 6. Living Mongolian Horse Herd (20 Horses & Foals: 6 Naadam Racing Stallions + 10 Pasture/Camp Horses + 4 Foals)
  const racingStallions: Array<{
    id: string;
    name: string;
    coat: string;
    mane: string;
    saddle: string;
    pinto?: string;
    startIdx: number;
    speed: number;
  }> = [
    { id: "rainy-horse-naadam-bay", name: "Хурдан Хээр · Naadam Bay", coat: "#7d4528", mane: "#1c1614", saddle: "#c73c2e", startIdx: 0, speed: 3.5 },
    { id: "rainy-horse-naadam-white", name: "Шандаст Цагаан · White Steed", coat: "#f5f1e6", mane: "#d6cfc0", saddle: "#2d7ec9", startIdx: 2, speed: 3.7 },
    { id: "rainy-horse-naadam-chestnut", name: "Ажнай Зээрд · Chestnut Racer", coat: "#a8522e", mane: "#4a2415", saddle: "#d99b26", startIdx: 4, speed: 3.6 },
    { id: "rainy-horse-naadam-black", name: "Хар Азарга · Black Stallion", coat: "#2d2a2e", mane: "#141215", saddle: "#c73c2e", startIdx: 6, speed: 3.8 },
    { id: "rainy-horse-naadam-palomino", name: "Шарга Хүлэг · Golden Palomino", coat: "#d9a959", mane: "#f5ebd6", saddle: "#287a52", startIdx: 8, speed: 3.4 },
    { id: "rainy-horse-naadam-pinto", name: "Алаг Хурд · Steppe Pinto", coat: "#854a2b", mane: "#241914", saddle: "#3864b5", pinto: "#f7f3eb", startIdx: 10, speed: 3.55 },
  ];

  racingStallions.forEach((h, i) => {
    const targets = makeGallopRingTargets(121.0, h.startIdx, 12);
    const [sx, sz] = targets[0];
    creations.push({
      id: h.id,
      name: h.name,
      description: "Naadam racing stallion galloping around RAINY's outer steppe ring.",
      category: "creature",
      scaleClass: "small",
      x: sx,
      z: sz,
      yaw: i * 1.05,
      blueprint: buildSteppeHorseBlueprint(h.name, h.coat, h.mane, {
        saddleHex: h.saddle,
        pintoHex: h.pinto,
      }),
      behavior: {
        type: "wander",
        style: "trot",
        speed: h.speed,
        homeX: sx,
        homeZ: sz,
        radius: 123,
        targets,
        statusLine: "Тал нутгаар давхиж буй хурдан хүлэг · Galloping across the steppe",
      },
      integratedLevel: 1,
      createdAt: now - 120_000 + i * 300,
      isSeed: true,
    });
  });

  const pastureHorses: Array<{
    id: string;
    name: string;
    coat: string;
    mane: string;
    saddle?: string;
    pinto?: string;
    isFoal?: boolean;
    x: number;
    z: number;
  }> = [
    // Central Camp & Ceremonial Hitching Line Horses (visible right at opening view!)
    { id: "rainy-horse-camp-chestnut", name: "Зээрд Морь · Hearth Chestnut", coat: "#9c5432", mane: "#33221a", saddle: "#c43f32", x: 21, z: -18 },
    { id: "rainy-horse-camp-white", name: "Цагаан Морь · Meadow Steed", coat: "#f2ede2", mane: "#c7bfb0", saddle: "#2d7ec9", x: -21, z: 18 },
    { id: "rainy-horse-camp-bay", name: "Хээр Морь · Hitching Line Bay", coat: "#754024", mane: "#1c1512", saddle: "#d4982a", x: -21, z: 9 },
    { id: "rainy-horse-camp-palomino", name: "Шарга Морь · Sunlit Camp Steed", coat: "#d4a455", mane: "#f4ead4", saddle: "#257050", x: 22, z: 10 },
    // Southern Naadam Horse Pasture Herd (rich cluster around horsePasture & corral)
    { id: "rainy-horse-grey", name: "Саарал Морь · Dapple Grey", coat: "#a6a9ad", mane: "#52565c", saddle: "#246b44", x: 78, z: 82 },
    { id: "rainy-horse-dun", name: "Хул Морь · Steppe Dun", coat: "#c99b63", mane: "#3b2a1c", saddle: "#b84a32", x: 85, z: 79 },
    { id: "rainy-horse-sorrel", name: "Хүрэн Азарга · Steppe Sorrel", coat: "#8c3d28", mane: "#2e1610", saddle: "#2c6fb0", x: 81, z: 89 },
    { id: "rainy-horse-buckskin", name: "Хонгор Морь · Golden Buckskin", coat: "#d6ae6b", mane: "#2e241b", saddle: "#c43e32", x: 92, z: 83 },
    // Outer Steppe Herds (west & north meadows)
    { id: "rainy-horse-pinto-west", name: "Алаг Гүү · Western Pinto", coat: "#6e4028", mane: "#1f1815", pinto: "#f5f1e8", saddle: "#c77d28", x: -86, z: 84 },
    { id: "rainy-horse-bay-north", name: "Хээр Адуу · Northern Bay", coat: "#704229", mane: "#1f1916", saddle: "#3b6da8", x: 84, z: -84 },
    // Four playful Mongolian steppe foals
    { id: "rainy-foal-1", name: "Бяцхан Унага · Steppe Foal", coat: "#b5744a", mane: "#4a2c1b", isFoal: true, x: 76, z: 87 },
    { id: "rainy-foal-2", name: "Цагаан Унага · Cream Foal", coat: "#ede6d5", mane: "#cfc5b0", isFoal: true, x: 87, z: 86 },
    { id: "rainy-foal-3", name: "Шарга Унага · Golden Foal", coat: "#cfa05b", mane: "#5c4223", isFoal: true, x: -18, z: 20 },
    { id: "rainy-foal-4", name: "Алаг Унага · Pinto Foal", coat: "#804b2d", mane: "#261a14", pinto: "#f5f0e6", isFoal: true, x: -82, z: 88 },
  ];

  pastureHorses.forEach((h, i) => {
    creations.push({
      id: h.id,
      name: h.name,
      description: h.isFoal
        ? "Young Mongolian foal playing beside the steppe herd."
        : "Free-roaming Mongolian steppe horse grazing near the gers.",
      category: "creature",
      scaleClass: h.isFoal ? "tiny" : "small",
      x: h.x,
      z: h.z,
      yaw: i * 1.2,
      blueprint: buildSteppeHorseBlueprint(h.name, h.coat, h.mane, {
        saddleHex: h.saddle,
        pintoHex: h.pinto,
        isFoal: h.isFoal,
      }),
      behavior: {
        type: "wander",
        style: "trot",
        speed: h.isFoal ? 2.1 : 1.75,
        homeX: h.x,
        homeZ: h.z,
        radius: h.isFoal ? 8 : 11,
        statusLine: h.isFoal ? "Тал дээр тоглож буй унага" : "Адуун сүрэгт бэлчиж буй морь",
      },
      integratedLevel: 1,
      createdAt: now - 110_000 + i * 300,
      isSeed: true,
    });
  });

  // 7. Silk Road Bactrian Camel Caravan (4), Highland Yaks (3), Cashmere Goats (3), Sheep (5), and Golden Eagles (2)
  const camels = [
    { id: "rainy-camel-1", name: "Говийн Бор Тэмээ · Lead Caravan Camel", coat: "#ba8b54", x: -78, z: -66 },
    { id: "rainy-camel-2", name: "Цагаан Ингэ · White Gobi Camel", coat: "#e6d8be", x: -70, z: -74 },
    { id: "rainy-camel-3", name: "Торгоны замын Тэмээ · Silk Road Camel", coat: "#a67542", x: -84, z: -56 },
    { id: "rainy-camel-4", name: "Хүрэн Ат · Steppe Caravan Camel", coat: "#8f6138", x: -64, z: -80 },
  ];
  camels.forEach((cm, i) => {
    creations.push({
      id: cm.id,
      name: cm.name,
      description: "Mongolian two-humped Bactrian camel trekking along the Gobi Silk Road caravan route.",
      category: "creature",
      scaleClass: "small",
      x: cm.x,
      z: cm.z,
      yaw: i * 1.8,
      blueprint: buildBactrianCamelBlueprint(cm.name, cm.coat),
      behavior: {
        type: "wander",
        style: "walk",
        speed: 1.05,
        homeX: cm.x,
        homeZ: cm.z,
        radius: 14,
        statusLine: "Их Торгоны замаар алхах тэмээн жин",
      },
      integratedLevel: 1,
      createdAt: now - 100_000 + i * 400,
      isSeed: true,
    });
  });

  const yaks = [
    { id: "rainy-yak-1", name: "Хангайн Сарлаг · Highland Yak", coat: "#3b3538", x: 16, z: -92 },
    { id: "rainy-yak-2", name: "Цагаан Сарлаг · White Steppe Yak", coat: "#dfd9cd", x: 24, z: -90 },
    { id: "rainy-yak-3", name: "Бор Үхэр · Steppe Cattle", coat: "#6e472d", x: -24, z: -92 },
  ];
  yaks.forEach((yk, i) => {
    creations.push({
      id: yk.id,
      name: yk.name,
      description: "Mongolian highland yak grazing below the northern Khangai ridges.",
      category: "creature",
      scaleClass: "small",
      x: yk.x,
      z: yk.z,
      yaw: i * 1.6,
      blueprint: buildSteppeYakBlueprint(yk.name, yk.coat),
      behavior: {
        type: "wander",
        style: "walk",
        speed: 0.95,
        homeX: yk.x,
        homeZ: yk.z,
        radius: 10,
        statusLine: "Хангайн бэлд бэлчиж буй сарлаг",
      },
      integratedLevel: 1,
      createdAt: now - 95_000 + i * 300,
      isSeed: true,
    });
  });

  const goats = [
    { id: "rainy-goat-1", x: 36, z: 24 },
    { id: "rainy-goat-2", x: 40, z: 28 },
    { id: "rainy-goat-3", x: -38, z: 26 },
  ];
  goats.forEach((g, i) => {
    creations.push({
      id: g.id,
      name: "Ноолууран Ямаа · Cashmere Goat",
      description: "White Mongolian cashmere goat browsing the sunny steppe grass.",
      category: "creature",
      scaleClass: "tiny",
      x: g.x,
      z: g.z,
      yaw: i * 1.5,
      blueprint: buildSteppeGoatBlueprint("Cashmere Steppe Goat"),
      behavior: {
        type: "wander",
        style: "walk",
        speed: 1.15,
        homeX: g.x,
        homeZ: g.z,
        radius: 8,
        statusLine: "Бэлчээрт налайх Монгол ямаан сүрэг",
      },
      integratedLevel: 1,
      createdAt: now - 92_000 + i * 250,
      isSeed: true,
    });
  });

  const sheepList: Array<{ id: string; x: number; z: number }> = [
    { id: "rainy-sheep-1", x: -36, z: -22 },
    { id: "rainy-sheep-2", x: -40, z: -18 },
    { id: "rainy-sheep-3", x: 36, z: -20 },
    { id: "rainy-sheep-4", x: 40, z: -15 },
    { id: "rainy-sheep-5", x: -20, z: 38 },
  ];
  sheepList.forEach((s, i) => {
    creations.push({
      id: s.id,
      name: "Хонин сүрэг · Steppe Sheep",
      description: "Pasture sheep meandering peacefully between the imperial districts.",
      category: "creature",
      scaleClass: "tiny",
      x: s.x,
      z: s.z,
      yaw: i * 1.3,
      blueprint: buildSteppeSheepBlueprint("Steppe Pasture Sheep"),
      behavior: {
        type: "wander",
        style: "walk",
        speed: 0.9,
        homeX: s.x,
        homeZ: s.z,
        radius: 9,
        statusLine: "Бэлчээрт налайж буй хонин сүрэг",
      },
      integratedLevel: 1,
      createdAt: now - 90_000 + i * 250,
      isSeed: true,
    });
  });

  const eagles = [
    { id: "rainy-golden-eagle", name: "Алтан Бүргэд · Golden Eagle", alt: 22.0, r: 46, speed: 4.5, cx: 0, cz: 0 },
    { id: "rainy-golden-eagle-2", name: "Мөнх Тэнгэрийн Бүргэд · Sky Eagle", alt: 27.0, r: 76, speed: 5.1, cx: 4, cz: -4 },
  ];
  eagles.forEach((e, i) => {
    creations.push({
      id: e.id,
      name: e.name,
      description: "Golden eagle gliding in wide sunlit thermal circles above RAINY Khanate.",
      category: "aircraft",
      scaleClass: "small",
      x: e.cx,
      z: e.cz,
      yaw: i * Math.PI,
      blueprint: buildSteppeEagleBlueprint(),
      behavior: {
        type: "fly_circle",
        speed: e.speed,
        altitude: e.alt,
        centerX: e.cx,
        centerZ: e.cz,
        radius: e.r,
        statusLine: "Эзэнт гүрний дээгүүр элин халих алтан бүргэд",
      },
      integratedLevel: 1,
      createdAt: now - 85_000 + i * 500,
      isSeed: true,
    });
  });

  // 8. Three Organic Authentic Mongolian Imperial Avenues & Trails (ZERO urban black asphalt!)
  const paths: WorldPath[] = [
    {
      id: "rainy-kharkhorum-avenue",
      kind: "cobblestone",
      points: makeOrganicRoadPoints(65.5, 40, 2.0, 0.4),
      closed: true,
    },
    {
      id: "rainy-silk-road-ring",
      kind: "cottage_road",
      points: makeOrganicRoadPoints(93.0, 46, 2.4, 1.7),
      closed: true,
    },
    {
      id: "rainy-naadam-gallop-trail",
      kind: "dirt_trail",
      points: makeOrganicRoadPoints(121.0, 52, 2.8, 2.9),
      closed: true,
    },
  ];

  // 9. Authentic Mongolian Landscape Biomes (Expanded Kharkhorum Imperial Citadel Square, Orkhon Valley, Gobi, Khangai)
  const terrainZones: WorldTerrainZone[] = [
    { id: "zone-central-hearth", biome: "stone_plaza", x: 0, z: 0, radius: 34.0, intensity: 0.82 },
    { id: "zone-steppe-east", biome: "autumn_grove", x: 112, z: -24, radius: 38, intensity: 0.65 },
    { id: "zone-orkhon-valley", biome: "meadow_clover", x: -118, z: 24, radius: 40, intensity: 0.82 },
    { id: "zone-khangai-north", biome: "misty_moss", x: -8, z: -124, radius: 38, intensity: 0.66 },
    { id: "zone-steppe-south", biome: "sandy_shore", x: 58, z: 120, radius: 32, intensity: 0.54 },
    { id: "zone-gobi-outskirts", biome: "desert_mesa", x: -108, z: -98, radius: 36, intensity: 0.74 },
  ];

  // 10. Orkhon River Valley Lakes, Northern Khangai Pine Forests & Kharkhorum Citadel Lanterns
  const props: WorldProp[] = [
    { id: "prop-camp-lantern-ne", kind: "lamp_post", x: 26, z: -24, yaw: 0 },
    { id: "prop-camp-lantern-sw", kind: "lamp_post", x: -26, z: 24, yaw: 0 },
    { id: "prop-camp-lantern-se", kind: "lamp_post", x: 26, z: 25, yaw: 0 },
    { id: "prop-camp-lantern-nw", kind: "lamp_post", x: -26, z: -24, yaw: 0 },
    { id: "prop-camp-bench-s", kind: "bench", x: 14.5, z: 25.5, yaw: 0.15 },
    { id: "prop-camp-bench-w", kind: "bench", x: -25.5, z: 3.5, yaw: Math.PI * 0.5 },
    { id: "prop-steppe-pond", kind: "pond", x: -136, z: -18, yaw: 0, radius: 8.6 },
    { id: "prop-orkhon-bend-1", kind: "pond", x: -130, z: -44, yaw: 0, radius: 7.2 },
    { id: "prop-orkhon-bend-2", kind: "pond", x: -122, z: -68, yaw: 0, radius: 6.5 },
    { id: "prop-flowers-1", kind: "flower_patch", x: 28, z: 4, yaw: 0, radius: 3.2 },
    { id: "prop-flowers-2", kind: "flower_patch", x: -28, z: -3, yaw: 0, radius: 3.0 },
    { id: "prop-flowers-3", kind: "flower_patch", x: 8, z: -27, yaw: 0, radius: 3.4 },
    { id: "prop-flowers-4", kind: "flower_patch", x: -11, z: 28, yaw: 0, radius: 3.2 },
    { id: "prop-grove-ne", kind: "tree_cluster", x: 118, z: -92, yaw: 0.3, radius: 9.2 },
    { id: "prop-grove-nw", kind: "tree_cluster", x: -42, z: -126, yaw: 1.1, radius: 9.2 },
    { id: "prop-grove-n2", kind: "tree_cluster", x: 16, z: -128, yaw: 1.7, radius: 9.0 },
    { id: "prop-grove-n3", kind: "tree_cluster", x: 70, z: -118, yaw: 0.6, radius: 8.8 },
    { id: "prop-grove-se", kind: "tree_cluster", x: 118, z: 94, yaw: 2.1, radius: 8.8 },
    { id: "prop-grove-sw", kind: "tree_cluster", x: -118, z: 94, yaw: 0.8, radius: 8.8 },
  ];

  // 11. 14 Authentic Mongolian Citizens (Imperial Guards, Horsemen, Merchants, Blacksmiths, Artisans, Nomads)
  const villagers: WorldVillager[] = [
    {
      id: "villager-guard-east",
      name: "Зэв · Imperial Guard",
      role: "explorer",
      hatColor: "#d9a438",
      shirtColor: "#b8352a",
      homeX: 12,
      homeZ: 21,
      stops: [[12, 21], [20, 8], [20, -14], [10, -21]],
      usesTransit: false,
    },
    {
      id: "villager-guard-west",
      name: "Сүбээдэй · Palace Guard",
      role: "explorer",
      hatColor: "#d9a438",
      shirtColor: "#b8352a",
      homeX: -12,
      homeZ: 21,
      stops: [[-12, 21], [-20, 7], [-20, -14], [-10, -21]],
      usesTransit: false,
    },
    {
      id: "villager-bat",
      name: "Батаа · Horseman",
      role: "explorer",
      hatColor: "#8f5e36",
      shirtColor: "#1f7a85",
      homeX: 16,
      homeZ: 10,
      stops: [[16, 10], [20, -4], [8, -18], [-10, -16]],
      usesTransit: false,
    },
    {
      id: "villager-saraa",
      name: "Сараа · Silk Artisan",
      role: "artist",
      hatColor: "#d9a74a",
      shirtColor: "#2e6eb5",
      homeX: -16,
      homeZ: 11,
      stops: [[-16, 11], [-20, -5], [-8, -18], [9, 16]],
      usesTransit: false,
    },
    {
      id: "villager-temuulen",
      name: "Тэмүүлэн · Merchant",
      role: "gardener",
      hatColor: "#4f3a29",
      shirtColor: "#2d7d5e",
      homeX: 30,
      homeZ: -29,
      stops: [[30, -29], [42, -6], [30, 29], [6, 42]],
      usesTransit: false,
    },
    {
      id: "villager-nomin",
      name: "Номин · Scholar",
      role: "student",
      hatColor: "#c9953c",
      shirtColor: "#8a4fa3",
      homeX: -32,
      homeZ: 26,
      stops: [[-32, 26], [-42, -2], [-28, -32], [-6, -42]],
      usesTransit: false,
    },
    {
      id: "villager-ganaa",
      name: "Ганаа · Blacksmith",
      role: "explorer",
      hatColor: "#6e472b",
      shirtColor: "#c45b28",
      homeX: -48,
      homeZ: -44,
      stops: [[-48, -44], [-66, -12], [-50, 40], [-20, 62]],
      usesTransit: false,
    },
    {
      id: "villager-tsetseg",
      name: "Цэцэг · Felt Maker",
      role: "artist",
      hatColor: "#d68d46",
      shirtColor: "#b8446c",
      homeX: 48,
      homeZ: 44,
      stops: [[48, 44], [66, 12], [50, -40], [18, -62]],
      usesTransit: false,
    },
    {
      id: "villager-bold",
      name: "Болд · Örtöö Rider",
      role: "explorer",
      hatColor: "#364c6e",
      shirtColor: "#3073a6",
      homeX: 10,
      homeZ: -66,
      stops: [[10, -66], [-24, -62], [-54, -40], [32, -58]],
      usesTransit: false,
    },
    {
      id: "villager-anujin",
      name: "Анужин · Caravan Trader",
      role: "gardener",
      hatColor: "#9c6b34",
      shirtColor: "#c98520",
      homeX: 60,
      homeZ: -24,
      stops: [[60, -24], [66, 18], [48, 46], [56, -40]],
      usesTransit: false,
    },
    {
      id: "villager-dorj",
      name: "Дорж · Horse Herder",
      role: "explorer",
      hatColor: "#754c29",
      shirtColor: "#2e7350",
      homeX: 64,
      homeZ: 60,
      stops: [[64, 60], [72, 68], [58, 72], [52, 62]],
      usesTransit: false,
    },
    {
      id: "villager-altai",
      name: "Алтай · Kharkhorum Scribe",
      role: "student",
      hatColor: "#b58b35",
      shirtColor: "#265a8f",
      homeX: 26,
      homeZ: 32,
      stops: [[26, 32], [40, 12], [32, -24], [12, 40]],
      usesTransit: false,
    },
    {
      id: "villager-mandakh",
      name: "Мандах · Camel Guide",
      role: "explorer",
      hatColor: "#8c6139",
      shirtColor: "#a84432",
      homeX: -66,
      homeZ: -64,
      stops: [[-66, -64], [-74, -56], [-62, -72], [-56, -54]],
      usesTransit: false,
    },
    {
      id: "villager-oyunaa",
      name: "Оюунаа · Steppe Nomad",
      role: "artist",
      hatColor: "#c9953c",
      shirtColor: "#1e8791",
      homeX: -60,
      homeZ: 58,
      stops: [[-60, 58], [-54, 66], [-68, 62], [-46, 52]],
      usesTransit: false,
    },
  ];

  return {
    version: 4,
    creations,
    paths,
    props,
    terrainZones,
    villagers,
    contributorCount: RAINY_PROJECTS.length,
    contributionCount: RAINY_PROJECTS.length,
    lastWeaveNote:
      "BORO ISLAND — 13th-century Mongolian digital world: BORO ISLAND · Төв өргөө, 6 districts, 54 real creations & 20 steppe horses.",
  };
}

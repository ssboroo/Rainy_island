import { cityVenue } from "../../src/city_venues.ts";
import { cityAudio } from "./soundscape.js";
// GeminIsland — Procedural Voxel Building Interiors, Rideable Transit & Contextual Seating/Interactions.
// Pure micro-voxel rooms cached high above the island at INTERIOR_ORIGIN (y = 520) so multiplayer peers
// inside the same creation ID share the exact same physical room with zero exterior light/shadow cost.

import * as THREE from "three";
import { getProjectByCreationId } from "../../src/rainy_portfolio_data.ts";
import {
  INTERACTIVE_HIT_LAYER,
} from "./interactive_games.js";
import {
  PALETTE,
  Vox,
  buildVoxelMesh,
  getCreationFootprintRadius,
  getVoxelMaterialForLayer,
} from "./vox.js";

/**
 * Shared pocket-sanctuary world origin high above GeminIsland (`y = 520`).
 * Local interior coordinates `(localX, localY, localZ)` map to
 * `(INTERIOR_ORIGIN.x + localX, INTERIOR_ORIGIN.y + localY, INTERIOR_ORIGIN.z + localZ)`
 * with floor height `localY = 0` (`worldY = 520`) and walkable `localX, localZ` in `[-4.75, 4.75]`.
 */
export const INTERIOR_ORIGIN = Object.freeze({ x: 0, y: 520, z: 0 });

const ROOM_VOX_SCALE = 0.16;
const FINE_VOX_SCALE = 0.08;
const ROOM_HALF_WALK = 4.75;
const PLAYER_INTERIOR_RADIUS = 0.42;
const FP_DEFAULT_EYE_HEIGHT = 1.65;
const SEAT_EYE_OFFSET = 1.24;
const MAX_CACHED_ROOMS = 6;

const ARCHITECTURAL_BUILDING_RE =
  /\b(bakery|patisserie|cafe|coffee|tea\s*room|pub|tavern|inn|cantina|saloon|bar|brewery|restaurant|diner|bistro|burger|pizzeria|gelateria|shop|bookshop|bookstore|store|market|emporium|boutique|florist|pharmacy|apothecary|cottage|house|home|cabin|chalet|bungalow|manor|mansion|villa|resort|hotel|motel|station|terminal|depot|parliament|city\s*hall|town\s*hall|hall|courthouse|bank|post\s*office|firehouse|fire\s*station|police|hospital|clinic|school|academy|tower|clocktower|lighthouse|castle|palace|citadel|fortress|temple|shrine|church|cathedral|chapel|pagoda|library|museum|gallery|conservatory|greenhouse|aquarium|planetarium|observatory|datacentre|datacenter|server|lab|laboratory|factory|foundry|mill|power\s*plant|reactor|sphere|pc|computer|cinema|theatre|theater|arena|stadium|pavilion|arcade|casino|barn|farmhouse|windmill|hangar|warehouse|workshop|studio)\b/i;

const NON_ENTERABLE_PRIMARY_RE =
  /\b(waterfall|cataract|cascade|volcano|stratovolcano|caldera|mountain|glacier|canyon|mesa|pond|lake|lagoon|ocean|river|stream|fountain|statue|monument|memorial|obelisk|totem|sign|signboard|billboard|bench|chair|table|lamp|streetlight|lantern|postbox|mailbox|hydrant|trash|bin|fence|wall|hedge|gate|bridge|overpass|viaduct|pier|dock|jetty|fog\s*cloud|rain\s*cloud|rainbow|balloon|tree|oak|pine|cherry\s*blossom|grove|forest|bush|shrub|flower|garden|bonsai|mushroom|rock|boulder|cliff|archway|halfpipe|skate|skatepark|quarry|open-pit|amphitheat\w*|launchpad|turbine|drilling\s*rig|surfboard|gazebo|half-court|streetball|basketball|tennis|pickleball|padel|rink|court|pitch|field|pool|aqueduct|ski\s*hill|ski\s*slope|parachute|drop\s*tower|eiffel\s*tower|coaster|ferris|carousel|alpr|camera|reef|drum\s*circle|campfire|bonfire|well|cart|barrow|stall|yatai|apiary|beehive|virtual\s*island|sky-shrine\s*island)\b/i;

const OPEN_AIR_DESC_EXCLUSION_RE =
  /\b(open-pit|amphitheat\w*|skateboard\s+halfpipe|outdoor\s+tasting\s+pavilion|outdoor\s+festival\s+arena|street-corner\s+ramen\s+stall|floating\s+sanctuary)\b/i;

const PURE_TABLETOP_GAME_KINDS = new Set([
  "tic_tac_toe",
  "connect_four",
  "whack_a_mole",
  "floor_piano",
  "simon_synth",
  "lights_out",
  "step_sequencer",
  "basketball_hoop",
  "slot_machine",
  "fireworks_mortar",
  "tesla_coil",
  "gravity_inverter",
  "marble_run",
]);

const LEADING_FLAVOR_PREFIX_RE =
  /^(?:the|a|an|sunnyvale|hearthstone|borealis|emerald|geminisland|meadow|clover|sunny|downtown|village|neighborhood|old|grand|royal|golden|little|cozy|misty)\s+/i;

const MINI_GAME_PLAY_KINDS = new Set([
  "tic_tac_toe",
  "connect_four",
  "whack_a_mole",
  "floor_piano",
  "simon_synth",
  "lights_out",
  "step_sequencer",
  "basketball_hoop",
  "slot_machine",
]);

function wrapPi(rad) {
  let a = Number(rad) || 0;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function hashString(str) {
  const s = String(str || "");
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 1;
}

function shortenActionNoun(rawName, fallback = "Structure", maxWords = 2) {
  let s = String(rawName || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^\w\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return fallback;

  let words = s.split(" ");
  while (words.length > maxWords && LEADING_FLAVOR_PREFIX_RE.test(words.join(" "))) {
    words.shift();
  }
  if (words.length > 3) {
    // Strip middle filler adjectives like "Village" in "Clocktower Village Station"
    const filtered = words.filter((w, i) => i === 0 || i === words.length - 1 || !/^(?:village|corner|central|heavy|haul|sweet|swirl)$/i.test(w));
    if (filtered.length >= 2) words = filtered;
  }
  if (words.length > maxWords) {
    // Keep last `maxWords` words when noun phrase ends with the core building/vehicle noun
    words = words.slice(words.length - maxWords);
  }
  const joined = words.join(" ").trim();
  return joined || fallback;
}

function resolveVehicleDisplayName(ent, isSecondary = false) {
  const creation = ent?.data || {};
  const rawName = String(creation.name || creation.blueprint?.name || "").trim();
  const isDual =
    Boolean(ent?.isDualTransit) ||
    Boolean(ent?.secondaryVehicle) ||
    creation.id === "c-mvpvsf0l-5d0a39";

  if (isDual) {
    const splitParts = rawName
      .split(/\s*(?:&|\+|\band\b|\/|,)\s*/i)
      .map((p) => p.trim())
      .filter(Boolean);
    if (isSecondary) {
      const tramPart = splitParts.find((p) => /tram|trolley|streetcar/i.test(p)) || splitParts[1];
      if (tramPart) return shortenActionNoun(tramPart, "Melbourne Tram", 2);
      return "Melbourne Tram";
    }
    const trainPart = splitParts.find((p) => /waratah|train|express|rail/i.test(p)) || splitParts[0];
    if (trainPart) return shortenActionNoun(trainPart, "Waratah Train", 2);
    return "Waratah Train";
  }

  return shortenActionNoun(rawName, "Shuttle", 2);
}

// ─── Export 2: Enterable Creation Classifier ─────────────────────────────────
/**
 * Returns `true` only for enclosed architectural structures suitable for walking inside.
 * Excludes moving vehicles, creatures, aircraft, watercraft, flora, natural landforms,
 * open courts/rinks/pools, benches, signs, bridges, fountains, statues, clouds, and tiny street props.
 */
export function canEnterCreation(creation) {
  if (!creation || typeof creation !== "object") return false;
  if (creation.id === "__city_sign__") return false;

  const bType = creation.behavior?.type || "";
  if (
    bType === "vehicle_route" ||
    bType === "wander" ||
    bType === "fly_circle" ||
    bType === "water_float"
  ) {
    return false;
  }

  const cat = String(creation.category || creation.blueprint?.category || "").toLowerCase();
  if (
    cat === "prop" ||
    cat === "vehicle" ||
    cat === "creature" ||
    cat === "aircraft" ||
    cat === "watercraft" ||
    cat === "flora"
  ) {
    return false;
  }

  const scaleClass = String(creation.scaleClass || creation.blueprint?.scaleClass || "medium");
  if (scaleClass === "tiny") return false;

  const stats = creation.blueprint?.stats || {};
  const footprintX = Number(stats.footprintX ?? 14);
  const footprintZ = Number(stats.footprintZ ?? 14);
  const heightVoxels = Number(stats.heightVoxels ?? stats.maxY ?? 14);

  const name = String(creation.name || creation.blueprint?.name || "");
  const desc = String(creation.description || creation.blueprint?.description || "");
  const activity = String(creation.behavior?.activity || "");
  const fullText = `${name} ${desc} ${activity} ${cat}`;

  const isBakery = /\bbakery\b/i.test(name);
  if (!isBakery && (NON_ENTERABLE_PRIMARY_RE.test(name) || OPEN_AIR_DESC_EXCLUSION_RE.test(desc))) {
    return false;
  }

  const interactionKind = creation.blueprint?.interaction?.kind || "";
  if (interactionKind && PURE_TABLETOP_GAME_KINDS.has(interactionKind)) {
    return false;
  }

  const hasArchKeywordInName = ARCHITECTURAL_BUILDING_RE.test(name);
  const hasArchKeywordAnywhere = hasArchKeywordInName || ARCHITECTURAL_BUILDING_RE.test(fullText);

  if (cat === "building") {
    if (scaleClass === "small" && (footprintX < 9 || footprintZ < 9 || heightVoxels < 9)) {
      return false;
    }
    return footprintX >= 8 && footprintZ >= 8 && heightVoxels >= 8;
  }

  if (bType === "landmark") {
    if (footprintX < 10 || footprintZ < 10 || heightVoxels < 10) return false;
    return hasArchKeywordAnywhere;
  }

  return false;
}

// ─── Export 3: Building Doorway World Trigger ────────────────────────────────
/**
 * Computes exterior doorway & exit pose right outside a building's front (`+Z`) collision circle.
 * `exitYaw` uses Three.js `fpCamera` convention (`fwd = (-sin(yaw), -cos(yaw))`), facing outward away from the building.
 */
export function getBuildingDoorwayTrigger(ent) {
  if (!ent) return null;
  const creation = ent.data || ent;
  const ex = Number(ent.x ?? creation?.x ?? 0);
  const ez = Number(ent.z ?? creation?.z ?? 0);
  const eyaw =
    typeof ent.yaw === "number"
      ? ent.yaw
      : typeof creation?.behavior?.facingYaw === "number"
        ? creation.behavior.facingYaw
        : Number(creation?.yaw || 0);

  const footprintR =
    Number(ent.footprintRadius) ||
    getCreationFootprintRadius(
      creation?.scaleClass || creation?.blueprint?.scaleClass || "medium",
      creation?.blueprint?.stats?.footprintX ?? 14,
      creation?.blueprint?.stats?.footprintZ ?? 14,
    ) ||
    3.4;

  // Blueprints face local +Z -> world (+sin(eyaw), +cos(eyaw))
  const frontX = Math.sin(eyaw);
  const frontZ = Math.cos(eyaw);

  const doorDist = footprintR + 0.62;
  const exitDist = footprintR + 1.18;
  const doorX = ex + frontX * doorDist;
  const doorZ = ez + frontZ * doorDist;
  const exitX = ex + frontX * exitDist;
  const exitZ = ez + frontZ * exitDist;
  const exitYaw = Math.atan2(-(exitX - ex), -(exitZ - ez));

  return {
    creationId: ent.id || creation?.id || "",
    name: creation?.name || creation?.blueprint?.name || "Building",
    doorX,
    doorZ,
    exitX,
    exitZ,
    exitYaw,
    buildingYaw: eyaw,
    footprintRadius: footprintR,
    triggerRadius: 3.6,
  };
}

// ─── Interior Theme & Palette Extraction ─────────────────────────────────────
function classifyInteriorTheme(creation) {
  const name = String(creation?.name || creation?.blueprint?.name || "");
  const desc = String(creation?.description || creation?.blueprint?.description || "");
  const act = String(creation?.behavior?.activity || "");
  const text = `${name} ${act} ${desc}`;

  // Prioritize primary name first so "Matcha Corner Bookshop" -> shop_book, "Windmill Bakery" -> cafe_bakery
  if (/\b(bookshop|bookstore|library|boutique|florist|apothecary|pharmacy|emporium|post\s*office|market|general\s*store|shop|store)\b/i.test(name)) {
    return "shop_book";
  }
  if (/\b(bakery|patisserie|windmill|cafe|coffee|espresso|diner|bistro|burger|pizzeria|gelateria|restaurant|tea\s*house)\b/i.test(name)) {
    return "cafe_bakery";
  }
  if (/\b(pub|tavern|inn|cantina|saloon|bar|brewery|lounge|club|jukebox|casino|arcade)\b/i.test(name)) {
    return "pub_cantina";
  }
  if (/\b(datacentre|datacenter|server|pc|computer|cyber|lab|laboratory|observatory|factory|foundry|power\s*plant|reactor|quantum|tech|robotics|hangar)\b/i.test(name)) {
    return "tech_lab";
  }
  if (/\b(station|clocktower|terminal|depot|parliament|hall|courthouse|bank|firehouse|fire\s*station|police|hospital|clinic|school|academy|temple|church|cathedral|chapel|shrine)\b/i.test(name)) {
    return "civic_station";
  }
  if (/\b(sphere|dome|museum|gallery|cinema|theatre|theater|planetarium|aquarium|conservatory|greenhouse|pavilion|stadium|arena)\b/i.test(name)) {
    return "gallery_dome";
  }
  if (/\b(cottage|house|home|cabin|chalet|bungalow|manor|mansion|villa|resort|hotel|castle|palace|fortress|lighthouse|tower|barn|farmhouse)\b/i.test(name)) {
    return "cottage_manor";
  }

  // Fallback scan across full description + activity
  if (/\b(bakery|pastry|bread|espresso|cafe|restaurant|burger|gelato)\b/i.test(text)) return "cafe_bakery";
  if (/\b(pub|tavern|cantina|bar|brew|jukebox)\b/i.test(text)) return "pub_cantina";
  if (/\b(datacentre|datacenter|server|lab|reactor|computer|cyber|observatory|factory)\b/i.test(text)) return "tech_lab";
  if (/\b(book|shop|store|market|library)\b/i.test(text)) return "shop_book";
  if (/\b(station|transit|parliament|civic|hall|clocktower|firehouse|temple|church)\b/i.test(text)) return "civic_station";
  if (/\b(museum|gallery|exhibit|sculpture|sphere|cinema|theatre)\b/i.test(text)) return "gallery_dome";
  return "cottage_manor";
}

const THEME_DEFAULTS = {
  cafe_bakery: {
    wall: "#f8efe0",
    wainscot: "#8b5a36",
    floorA: "#e6d7be",
    floorB: "#cc7a57",
    accent: "#df5246",
    accent2: "#f0c24c",
    rafter: "#754a2b",
    lightHex: 0xffd596,
  },
  pub_cantina: {
    wall: "#e8dcc8",
    wainscot: "#5e3920",
    floorA: "#7d5130",
    floorB: "#694225",
    accent: "#be3438",
    accent2: "#ffb642",
    rafter: "#4f301a",
    lightHex: 0xffc67a,
  },
  tech_lab: {
    wall: "#dfe5ec",
    wainscot: "#38404d",
    floorA: "#464d59",
    floorB: "#383e49",
    accent: "#4ce8e0",
    accent2: "#5ef28c",
    rafter: "#2b303a",
    lightHex: 0xd8f4ff,
  },
  shop_book: {
    wall: "#f7f0e0",
    wainscot: "#8c5f37",
    floorA: "#c7925b",
    floorB: "#b37f4a",
    accent: "#6e9e6d",
    accent2: "#d9a74a",
    rafter: "#6e4727",
    lightHex: 0xffd99e,
  },
  cottage_manor: {
    wall: "#f5ecdc",
    wainscot: "#825534",
    floorA: "#c28c55",
    floorB: "#ad7944",
    accent: "#b85548",
    accent2: "#6da862",
    rafter: "#694226",
    lightHex: 0xffcf8c,
  },
  civic_station: {
    wall: "#f2ece0",
    wainscot: "#8d6340",
    floorA: "#eae2d0",
    floorB: "#d4cab6",
    accent: "#479c8b",
    accent2: "#e8b948",
    rafter: "#62432b",
    lightHex: 0xffe4b5,
  },
  gallery_dome: {
    wall: "#f8f6f0",
    wainscot: "#d8d2c5",
    floorA: "#d8b080",
    floorB: "#caa070",
    accent: "#5b63b8",
    accent2: "#f2be38",
    rafter: "#c8c2b6",
    lightHex: 0xfff0d6,
  },
};

function extractRoomPalette(creation, theme) {
  const base = { ...(THEME_DEFAULTS[theme] || THEME_DEFAULTS.cottage_manor) };
  const rawPal = creation?.blueprint?.palette;
  if (!rawPal || typeof rawPal !== "object") return base;

  const hsl = { h: 0, s: 0, l: 0 };
  const cTmp = new THREE.Color();
  let bestAccent = null;
  let bestAccentScore = 0.22;
  let bestWall = null;
  let bestWallScore = 0;
  let bestTrim = null;
  let bestTrimScore = 0;

  for (const [k, rawVal] of Object.entries(rawPal)) {
    if (typeof rawVal !== "string") continue;
    const hex = PALETTE[rawVal] || rawVal;
    try {
      cTmp.set(hex);
    } catch {
      continue;
    }
    cTmp.getHSL(hsl);
    const keyLower = k.toLowerCase();
    if (/glass|glow|fire|lava|eye|tire|black|rubber/.test(keyLower)) continue;

    if (hsl.s > bestAccentScore && hsl.l > 0.24 && hsl.l < 0.76) {
      bestAccentScore = hsl.s;
      bestAccent = `#${cTmp.getHexString()}`;
    }
    if (
      (/plaster|cream|wall|lime|marble|stone|sage/.test(keyLower) || (hsl.l > 0.68 && hsl.s < 0.36)) &&
      hsl.l > bestWallScore
    ) {
      bestWallScore = hsl.l;
      // Blend gently with warm cream so interior walls stay bright and airy
      cTmp.lerp(new THREE.Color(base.wall), 0.45);
      bestWall = `#${cTmp.getHexString()}`;
    }
    if (
      (/timber|wood|oak|brick|copper|slate|trim/.test(keyLower) || (hsl.l >= 0.16 && hsl.l <= 0.45 && hsl.s < 0.55)) &&
      hsl.l > bestTrimScore
    ) {
      bestTrimScore = hsl.l;
      bestTrim = `#${cTmp.getHexString()}`;
    }
  }

  if (bestAccent) base.accent = bestAccent;
  if (bestWall && theme !== "tech_lab") base.wall = bestWall;
  if (bestTrim && theme !== "gallery_dome") base.wainscot = bestTrim;
  return base;
}

// ─── Procedural Voxel Room Builder ───────────────────────────────────────────
function buildDoorstepMatPrototype() {
  const v = new Vox(1409);
  // Subtle low-profile coir & timber doorstep mat + glowing brass threshold corners
  v.box(-6, 0, -3, 6, 1, 3, "woodDark");
  v.box(-5, 0, -2, 5, 1, 2, "#c89b62");
  for (const [cx, cz] of [[-6, -3], [5, -3], [-6, 2], [5, 2]]) {
    v.put(cx, 0, cz, "warmGlow", 0.95);
  }
  const mesh = buildVoxelMesh(v, {
    scale: 0.105,
    castShadow: false,
    receiveShadow: true,
    depthLayer: 3,
  });
  return mesh.geometry;
}

function addVoxelChair(vox, fineVox, gx, gz, dir, woodCol, cushionCol) {
  // Chair centered at (gx, gz) in ROOM_VOX_SCALE (0.16m): 3x3 seat (~0.48m)
  const x0 = gx - 1;
  const x1 = gx + 2;
  const z0 = gz - 1;
  const z1 = gz + 2;
  for (const lx of [x0, x1 - 1]) {
    for (const lz of [z0, z1 - 1]) {
      vox.box(lx, 0, lz, lx + 1, 3, lz + 1, woodCol);
    }
  }
  vox.box(x0, 2, z0, x1, 3, z1, cushionCol || woodCol);
  if (dir === "-z") vox.box(x0, 3, z1 - 1, x1, 7, z1, woodCol);
  else if (dir === "+z") vox.box(x0, 3, z0, x1, 7, z0 + 1, woodCol);
  else if (dir === "+x") vox.box(x0, 3, z0, x0 + 1, 7, z1, woodCol);
  else if (dir === "-x") vox.box(x1 - 1, 3, z0, x1, 7, z1, woodCol);
  void fineVox;
}

function addVoxelStool(vox, gx, gz, legCol, topCol) {
  vox.box(gx, 0, gz, gx + 1, 3, gz + 1, legCol);
  vox.box(gx - 1, 3, gz - 1, gx + 2, 4, gz + 2, topCol);
}

function addPottedPlant(vox, gx, gz, potCol = "terracotta") {
  vox.box(gx - 2, 0, gz - 2, gx + 2, 3, gz + 2, potCol);
  vox.box(gx - 1, 3, gz - 1, gx + 1, 4, gz + 1, "soilDark");
  vox.box(gx, 4, gz, gx + 1, 7, gz + 1, "woodDark");
  vox.sphere(gx + 0.5, 8.2, gz + 0.5, 2.8, 2.4, 2.8, "leaf");
  vox.sphere(gx + 1.6, 7.4, gz + 1.2, 1.8, 1.6, 1.8, "leafLight");
}

function buildMongolianGerRoom(creation, { onOpenOwnerPanel } = {}) {
  const isHomeHall = creation?.id === "rainy-home-ger";
  const group = new THREE.Group();
  group.name = `interior-ger-${creation?.id || "default"}`;

  const boxObstacles = [];
  const circleObstacles = [];
  const hotspots = [];
  const animHooks = [];
  const disposableGeos = [];
  const disposableMats = [];

  const trackGeo = (g) => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposableMats.push(m);
    return m;
  };

  // Authentic 13th-century palette: warm timber brown, milky white felt, gray-brown stone, subtle crimson/gold accents
  const feltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.92, side: THREE.DoubleSide }));
  const feltInnerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.9, side: THREE.DoubleSide }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8a5832, roughness: 0.84 }));
  const woodDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x56351d, roughness: 0.86 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x867e73, roughness: 0.92 }));
  const crimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f2d24, roughness: 0.72 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc99c43, roughness: 0.45, metalness: 0.35 }));
  const skyMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x9cd1f2, side: THREE.DoubleSide }));
  const rugMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb58d58, roughness: 0.94 }));
  const rugBorderMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7f3626, roughness: 0.88 }));

  const gerRadius = 5.25;
  const wallH = 2.38;
  const toonoY = 4.42;
  const toonoR = 1.22;

  // 1. Circular timber plank floor + traditional stitched felt carpet (ширдэг)
  const floorGeo = trackGeo(new THREE.CylinderGeometry(gerRadius + 0.12, gerRadius + 0.12, 0.18, 32));
  const floorMesh = new THREE.Mesh(floorGeo, woodMat);
  floorMesh.position.y = -0.09;
  group.add(floorMesh);

  const rugOuter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.4, 3.4, 0.025, 28)), rugBorderMat);
  rugOuter.position.y = 0.012;
  group.add(rugOuter);
  const rugInner = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.05, 3.05, 0.03, 28)), rugMat);
  rugInner.position.y = 0.016;
  group.add(rugInner);

  // 2. Milky-white felt circular wall lining (with opening at rear if isHomeHall for the secret chamber)
  const wallSegs = 28;
  const segArc = (Math.PI * 2) / wallSegs;
  const panelGeo = trackGeo(new THREE.BoxGeometry(2 * gerRadius * Math.sin(segArc * 0.5) + 0.08, wallH, 0.16));
  for (let i = 0; i < wallSegs; i++) {
    const ang = (i / wallSegs) * Math.PI * 2;
    const px = Math.sin(ang) * gerRadius;
    const pz = Math.cos(ang) * gerRadius;
    // Leave clean opening at rear (-Z) for secret chamber behind bookshelf in Central Hall
    if (isHomeHall && pz < -4.4 && Math.abs(px) < 1.25) continue;
    const panel = new THREE.Mesh(panelGeo, feltMat);
    panel.position.set(px, wallH * 0.5, pz);
    panel.rotation.y = ang;
    group.add(panel);
  }

  // 3. Visible wooden lattice wall (ХАНА) — crisp criss-cross diagonal slats around the inner perimeter
  const khanaR = gerRadius - 0.16;
  const slatGeo = trackGeo(new THREE.BoxGeometry(0.055, 2.55, 0.045));
  const khanaCount = 36;
  for (let i = 0; i < khanaCount; i++) {
    const ang = (i / khanaCount) * Math.PI * 2;
    const px = Math.sin(ang) * khanaR;
    const pz = Math.cos(ang) * khanaR;
    // Skip front doorway (+Z) and rear secret doorway (-Z in home hall)
    if (pz > 4.2 && Math.abs(px) < 0.95) continue;
    if (isHomeHall && pz < -4.2 && Math.abs(px) < 1.22) continue;

    const slatA = new THREE.Mesh(slatGeo, woodMat);
    slatA.position.set(px, wallH * 0.5, pz);
    slatA.rotation.y = ang;
    slatA.rotation.z = 0.42;
    group.add(slatA);

    const slatB = new THREE.Mesh(slatGeo, woodDarkMat);
    slatB.position.set(px, wallH * 0.5, pz);
    slatB.rotation.y = ang;
    slatB.rotation.z = -0.42;
    group.add(slatB);
  }
  // Upper & lower wooden wall rings (хананы толгой)
  const khanaRingGeo = trackGeo(new THREE.TorusGeometry(khanaR, 0.055, 8, 36));
  const khanaTopRing = new THREE.Mesh(khanaRingGeo, woodDarkMat);
  khanaTopRing.rotation.x = Math.PI * 0.5;
  khanaTopRing.position.y = wallH;
  group.add(khanaTopRing);

  // 4. Conical Milky-White Felt Roof + 28 Radial Wooden Rafters (УНЬ) sloping up to the Тооно
  const roofConeGeo = trackGeo(new THREE.CylinderGeometry(toonoR, gerRadius + 0.08, toonoY - wallH, 32, 1, true));
  const roofCone = new THREE.Mesh(roofConeGeo, feltInnerMat);
  roofCone.position.y = (wallH + toonoY) * 0.5 + 0.06;
  group.add(roofCone);

  const uniCount = 28;
  const uniDx = khanaR - toonoR;
  const uniDy = toonoY - wallH;
  const uniLen = Math.hypot(uniDx, uniDy);
  const uniPitch = Math.atan2(uniDx, uniDy);
  const uniGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.044, uniLen, 6));
  for (let i = 0; i < uniCount; i++) {
    const ang = (i / uniCount) * Math.PI * 2;
    const midR = (khanaR + toonoR) * 0.5;
    const midY = (wallH + toonoY) * 0.5;
    const pole = new THREE.Mesh(uniGeo, i % 2 === 0 ? woodMat : woodDarkMat);
    pole.position.set(Math.sin(ang) * midR, midY, Math.cos(ang) * midR);
    pole.rotation.order = "YXZ";
    pole.rotation.y = ang;
    pole.rotation.x = -uniPitch;
    group.add(pole);
  }

  // 5. Overhead Skylight Crown (ТООНО) with crossed timber spokes & open sky daylight
  const toonoRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(toonoR, 0.09, 10, 28)), crimsonMat);
  toonoRim.rotation.x = Math.PI * 0.5;
  toonoRim.position.y = toonoY;
  group.add(toonoRim);

  const toonoInnerRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(toonoR * 0.58, 0.045, 8, 24)), goldMat);
  toonoInnerRim.rotation.x = Math.PI * 0.5;
  toonoInnerRim.position.y = toonoY + 0.08;
  group.add(toonoInnerRim);

  const spokeGeo = trackGeo(new THREE.BoxGeometry(toonoR * 1.95, 0.06, 0.06));
  for (let k = 0; k < 4; k++) {
    const spoke = new THREE.Mesh(spokeGeo, woodMat);
    spoke.position.y = toonoY + 0.05;
    spoke.rotation.y = (k * Math.PI) / 4;
    group.add(spoke);
  }

  const skyDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(toonoR * 0.96, 24)), skyMat);
  skyDisc.rotation.x = Math.PI * 0.5;
  skyDisc.position.y = toonoY + 0.16;
  group.add(skyDisc);

  // 6. Twin Carved Central Pillars (БАГАНА) supporting the Тооно
  const baganaGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.135, toonoY, 10));
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10));
  for (const sx of [-1, 1]) {
    const bx = sx * 1.12;
    const bz = -0.35;
    const pillar = new THREE.Mesh(baganaGeo, crimsonMat);
    pillar.position.set(bx, toonoY * 0.5, bz);
    group.add(pillar);

    const topCollar = new THREE.Mesh(collarGeo, goldMat);
    topCollar.position.set(bx, toonoY - 0.32, bz);
    group.add(topCollar);

    const basePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.14, 0.42)), stoneMat);
    basePlinth.position.set(bx, 0.07, bz);
    group.add(basePlinth);

    circleObstacles.push({ x: bx, z: bz, r: 0.28 });
  }

  // 7. Traditional Painted Wooden Entrance Door (ХААЛГА) at +Z
  const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 2.08, 0.18)), crimsonMat);
  doorFrame.position.set(0, 1.04, gerRadius - 0.15);
  group.add(doorFrame);
  const doorInner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 1.84, 0.21)), woodDarkMat);
  doorInner.position.set(0, 0.96, gerRadius - 0.15);
  group.add(doorInner);
  const doorOrnament = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.032, 8, 16)), goldMat);
  doorOrnament.position.set(0, 1.15, gerRadius - 0.27);
  group.add(doorOrnament);

  // 8. Central Hearth / Exhibition Table (between the two Багана pillars)
  const hearthBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.74, 0.84, 0.22, 12)), stoneMat);
  hearthBase.position.set(0, 0.11, -0.35);
  group.add(hearthBase);
  const hearthBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.52, 0.56, 10)), woodDarkMat);
  hearthBody.position.set(0, 0.48, -0.35);
  group.add(hearthBody);
  const emberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff9f40 }));
  const hearthEmber = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 8, 8)), emberMat);
  hearthEmber.position.set(0, 0.72, -0.35);
  group.add(hearthEmber);
  circleObstacles.push({ x: 0, z: -0.35, r: 0.86 });

  // Side traditional chests (Авдар) & low seating benches
  for (const sx of [-1, 1]) {
    const chest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.68, 1.55)), woodMat);
    chest.position.set(sx * 3.75, 0.34, 0.2);
    group.add(chest);
    const chestTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.12, 1.58)), crimsonMat);
    chestTrim.position.set(sx * 3.75, 0.62, 0.2);
    group.add(chestTrim);
    boxObstacles.push({
      minX: sx * 3.75 - 0.42,
      maxX: sx * 3.75 + 0.42,
      minZ: -0.62,
      maxZ: 1.02,
    });
  }

  // Lighting: bright daylight from тооно skylight + warm hearth glow
  const mainLight = new THREE.PointLight(0xfff3de, 2.55, 16.0, 1.35);
  mainLight.position.set(0, 3.7, 0);
  group.add(mainLight);

  const hearthLight = new THREE.PointLight(0xffa954, 1.35, 9.0, 1.6);
  hearthLight.position.set(0, 1.25, -0.35);
  group.add(hearthLight);

  animHooks.push((_dt, t) => {
    const flicker = 1 + Math.sin(t * 7.2) * 0.12 + Math.cos(t * 11.4) * 0.06;
    hearthLight.intensity = 1.25 * flicker;
    hearthEmber.scale.setScalar(0.95 + Math.sin(t * 8.5) * 0.08);
  });

  // 9. Rear Carved Wooden Bookshelf (Номын тавиур) + Hidden Secret Owner Control Room (Central Hall only)
  const roomMeta = {
    hasSecretRoom: isHomeHall,
    secretDoorOpen: false,
    secretDoorSlide: 0,
  };

  if (isHomeHall) {
    // Carved wooden bookshelf concealing the rear doorway (z = -4.92)
    const bookshelfGroup = new THREE.Group();
    bookshelfGroup.name = "secret-bookshelf-door";
    bookshelfGroup.position.set(0, 0, -4.92);

    const shelfFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 2.34, 0.42)), woodDarkMat);
    shelfFrame.position.set(0, 1.17, 0);
    bookshelfGroup.add(shelfFrame);

    // Subtle carved top cornice & shelf dividers
    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.14, 0.5)), woodMat);
    cornice.position.set(0, 2.34, 0.02);
    bookshelfGroup.add(cornice);

    const bookColors = [0x8f2d24, 0x2d4e6e, 0x9b7236, 0x4c6244, 0x6f432b];
    const bookMats = bookColors.map((hex) => trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.78 })));
    const shelfY = [0.42, 0.94, 1.46, 1.94];
    for (let row = 0; row < shelfY.length; row++) {
      const plank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.26, 0.06, 0.44)), woodMat);
      plank.position.set(0, shelfY[row] - 0.18, 0.02);
      bookshelfGroup.add(plank);
      for (let b = 0; b < 9; b++) {
        const bw = 0.16 + ((b + row) % 3) * 0.03;
        const bh = 0.24 + ((b * 2 + row) % 3) * 0.05;
        const book = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(bw, bh, 0.24)),
          bookMats[(b + row * 2) % bookMats.length],
        );
        book.position.set(-0.96 + b * 0.24, shelfY[row] - 0.15 + bh * 0.5, 0.12);
        bookshelfGroup.add(book);
      }
    }
    group.add(bookshelfGroup);

    // Hidden Secret Owner Control Room chamber behind z = -5.15..-8.45
    const secretFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.18, 3.6)), stoneMat);
    secretFloor.position.set(0, -0.09, -6.85);
    group.add(secretFloor);

    const secretCeil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.18, 3.6)), woodDarkMat);
    secretCeil.position.set(0, 2.82, -6.85);
    group.add(secretCeil);

    // Secret chamber walls (rear, left, right)
    const secretBackWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 2.85, 0.22)), stoneMat);
    secretBackWall.position.set(0, 1.42, -8.58);
    group.add(secretBackWall);
    for (const sx of [-1, 1]) {
      const sideW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 2.85, 3.6)), stoneMat);
      sideW.position.set(sx * 3.35, 1.42, -6.85);
      group.add(sideW);
    }

    // Command Table inside Secret Owner Control Room
    const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.12, 1.05)), woodMat);
    deskTop.position.set(0, 0.86, -7.25);
    group.add(deskTop);
    const deskBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.82, 0.86)), woodDarkMat);
    deskBase.position.set(0, 0.41, -7.25);
    group.add(deskBase);
    const mapGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe6c173 }));
    const commandMap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.04, 0.72)), mapGlowMat);
    commandMap.position.set(0, 0.94, -7.25);
    group.add(commandMap);

    const secretLight = new THREE.PointLight(0xffcf82, 1.7, 8.5, 1.4);
    secretLight.position.set(0, 2.35, -6.95);
    group.add(secretLight);

    boxObstacles.push({
      minX: -1.25,
      maxX: 1.25,
      minZ: -7.85,
      maxZ: -6.65,
      secretRoomOnly: true,
    });

    // Smoothly slide bookshelf sideways when secretDoorOpen toggles
    animHooks.push((dt) => {
      const target = roomMeta.secretDoorOpen ? 1 : 0;
      const stepDelta = Math.min(1, dt * 3.4);
      roomMeta.secretDoorSlide += (target - roomMeta.secretDoorSlide) * stepDelta;
      if (Math.abs(target - roomMeta.secretDoorSlide) < 0.004) {
        roomMeta.secretDoorSlide = target;
      }
      bookshelfGroup.position.x = roomMeta.secretDoorSlide * 2.38;
    });

    // Owner-only hotspot on the bookshelf (NEVER visible or triggerable for guests!)
    hotspots.push({
      id: "secret_bookshelf_door",
      kind: "secret_door",
      ownerOnly: true,
      getLabel: () => (roomMeta.secretDoorOpen ? "Нууц хаалга хаах" : "Нууц хаалга нээх"),
      label: "Нууц хаалга нээх",
      x: 0,
      y: 1.25,
      z: -4.65,
      onTrigger: () => {
        roomMeta.secretDoorOpen = !roomMeta.secretDoorOpen;
      },
    });

    // Owner-only control console hotspot inside the Secret Owner Control Room
    hotspots.push({
      id: "owner_control_table",
      kind: "owner_panel",
      ownerOnly: true,
      requireSecretOpen: true,
      label: "Удирдлагын самбар нээх",
      x: 0,
      y: 1.05,
      z: -7.05,
      onTrigger: () => {
        onOpenOwnerPanel?.();
      },
    });
  } else {
    // Non-central project gers get a clean decorative timber display cabinet at rear wall
    const rearCabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 1.35, 0.52)), woodMat);
    rearCabinet.position.set(0, 0.68, -4.45);
    group.add(rearCabinet);
    const cabinetTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.22, 0.09, 0.6)), crimsonMat);
    cabinetTop.position.set(0, 1.38, -4.45);
    group.add(cabinetTop);
    boxObstacles.push({ minX: -1.15, maxX: 1.15, minZ: -4.85, maxZ: -4.05 });
  }

  return {
    roomId: creation.id,
    theme: "mongolian_ger",
    sig: `ger:${creation.id}:${creation.name || ""}`,
    group,
    boxObstacles,
    circleObstacles,
    hotspots,
    get hasSecretRoom() {
      return roomMeta.hasSecretRoom;
    },
    get secretDoorOpen() {
      return roomMeta.secretDoorOpen;
    },
    set secretDoorOpen(v) {
      roomMeta.secretDoorOpen = Boolean(v);
    },
    get secretDoorSlide() {
      return roomMeta.secretDoorSlide;
    },
    step(dt, t) {
      for (let i = 0; i < animHooks.length; i++) {
        animHooks[i](dt, t);
      }
    },
    dispose() {
      for (const geo of disposableGeos) geo.dispose();
      for (const mat of disposableMats) mat.dispose();
    },
  };
}

export function buildCityRoom(creation, { onOpenOwnerPanel } = {}) {
  const group = new THREE.Group();
  const boxObstacles = [];
  const hotspots = [];
  const meshes = [];
  const movable = new Set();
  const box = new THREE.BoxGeometry(1,1,1);
  const id = creation.id;
  const project = getProjectByCreationId(id);
  const civic = id === "rainy-home-ger";
  const programs = {
    cinema: ["Кино танхим", "Тасалбарын хэсэг", "theater", "reception"],
    service: ["Засварын өрөө", "Үйлчлүүлэгчийн өрөө", "workbench", "lounge"],
    civic: ["Ажлын өрөө", "Хурлын танхим", "library", "meeting"],
    studio: ["Бичлэгийн өрөө", "Эвлүүлгийн өрөө", "studio", "workbench"],
    retail: ["Үзүүлэнгийн танхим", "Захиалгын хэсэг", "gallery", "reception"],
    clinic: ["Зөвлөгөөний өрөө", "Хүлээлгийн танхим", "clinic", "lounge"],
    lab: ["Судалгааны өрөө", "Үзүүлэнгийн танхим", "lab", "gallery"],
    arcade: ["Тоглоомын танхим", "Амралтын өрөө", "arcade", "lounge"],
    classroom: ["Сургалтын танхим", "Уншлагын өрөө", "classroom", "library"],
    residence: ["Зочны өрөө", "Гал тогоо", "lounge", "kitchen"],
    office: ["Ажлын өрөө", "Уулзалтын өрөө", "workbench", "meeting"],
  };
  const key = project?.id || id.replace(/^rainy-proj-/, "");
  programs.gallery = ["Үзэсгэлэн", "Загварын студи", "gallery", "studio"];
  const program = civic ? "civic" : cityVenue(key,project?.kind);
  const [leftLabel, rightLabel, leftRoom, rightRoom] = programs[program];
  const variation = hashString(id);
  // Wall, floor, timber, upholstery, second fabric, metal, practical lighting.
  const swatches = {
    cinema: "33202e 241e2a 663747 af2748 410f28 eab66c ffb45c",
    studio: "302e43 493942 985f45 e06e46 262439 dca877 ffbd87",
    lab: "20394a 182932 416278 20bcb4 102434 98c7cb 8df7fc",
    arcade: "302454 181c38 513778 ed5096 282052 8ebcf9 a392ff",
    retail: "f2dfd2 c49c84 925643 c35564 693c48 ca9752 ffd5ae",
    clinic: "e5f2ec a6c7bd b18b66 27968a 215960 c0dad4 efffff",
    classroom: "ead9b8 a17b58 704532 397760 203f39 c99451 ffe6a3",
    service: "bfccd1 56646a 885635 f58335 253648 aab8bf d3faff",
    residence: "eadccd b58364 754533 9b563b 4b634d d2ab71 ffd599",
    office: "d5dee5 8d837e 795543 38648e 203249 d5ab72 ffe4bf",
    civic: "e2d2ae 815138 683f31 963538 24394d e6b459 ffd080",
    gallery: "f3ede3 ccbda9 92674b 2e65b5 232934 b69162 fff4dd",
  };
  const [wallColor, floorTint, timber, signature, ink, metal, glow] =
    swatches[program].split(" ").map(hex => new THREE.Color("#" + hex));
  const accent = signature.clone().lerp(new THREE.Color(project?.accentHex || "#c39b70"), .22);
  accent.offsetHSL(((variation % 23) - 11) * .009, .04, 0);
  timber.offsetHSL(0, 0, ((variation >>> 7) % 7 - 3) * .023);
  wallColor.lerp(accent, .025 + ((variation >>> 12) % 8) * .01);
  const materials = {
    floor: new THREE.MeshStandardMaterial({ color: floorTint }),
    wall: new THREE.MeshStandardMaterial({ color: wallColor }),
    trim: new THREE.MeshStandardMaterial({ color: ink.clone().lerp(timber,.32) }),
    door: new THREE.MeshStandardMaterial({ color: accent }),
    accent: new THREE.MeshStandardMaterial({ color: accent }),
    display: new THREE.MeshStandardMaterial({ color: "#7ec9db", emissive: "#397986", emissiveIntensity: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ color: timber }),
    linen: new THREE.MeshStandardMaterial({ color: "#f0e5ce" }),
    sage: new THREE.MeshStandardMaterial({color:"#98bd6e"}),
    leaves: new THREE.MeshStandardMaterial({ color: "#467952" }),
    glass: new THREE.MeshStandardMaterial({ color: "#759ba8" }),
    brass: new THREE.MeshStandardMaterial({ color: metal, metalness: 0.28, roughness: 0.55 }),
    terracotta: new THREE.MeshStandardMaterial({ color: "#b86148" }),
    navy: new THREE.MeshStandardMaterial({ color: ink }),
    cream: new THREE.MeshStandardMaterial({ color: "#faf0d8" }),
    lamp: new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 0.38 }),
  };
  const block = (x, y, z, w, h, d, material, solid = false) => {
    const mesh = new THREE.Mesh(box, materials[material]);
    mesh.scale.set(w,h,d);
    mesh.position.set(x, y, z);
    group.add(mesh);
    meshes.push(mesh);
    const bounds = { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 };
    if (solid) boxObstacles.push(bounds);
    return { mesh, bounds };
  };
  block(0, -0.12, 0, 10.6, 0.24, 10.6, "floor");
  block(0, 3.17, 0, 10.6, 0.25, 10.6, "wall");
  for (const x of [-5.2, 5.2]) block(x, 1.54, 0, 0.2, 3.1, 10.6, "wall");
  block(0, 1.54, 5.2, 10.6, 3.1, 0.2, "wall");
  if (civic) {
    for (const x of [-3.2, 3.2]) block(x, 1.54, -5.2, 4.1, 3.1, 0.2, "wall", true);
    block(0, 2.7, -5.2, 2.3, 0.78, 0.2, "trim");
  } else block(0, 1.54, -5.2, 10.6, 3.1, 0.2, "wall");
  block(0, 1.14, 5.07, 1.4, 2.28, 0.13, "trim");

  const bookColors = ["terracotta", "navy", "linen", "leaves", "brass"];
  function shelf(x, z, w = 1.55, height = 1.65) {
    block(x, 0.08, z, w, 0.16, 0.42, "wood", true);
    block(x, height / 2, z - 0.17, w, height, 0.13, "wood");
    for (const dx of [-w / 2, w / 2]) block(x + dx, height / 2, z, 0.09, height, 0.42, "wood");
    for (const y of [0.28, 0.70, 1.12, height]) {
      block(x, y, z, w, 0.08, 0.42, "wood");
      if (y === height) continue;
      for (let j = 0; j < 6; j += 1) {
        const h = 0.19 + ((variation + j * 7) % 13) * 0.012;
        block(x + (j - 2.5) * w * 0.13, y + 0.05 + h / 2, z + 0.04, w * 0.10, h, 0.22, bookColors[(j + Math.round(y * 10)) % 5]);
      }
    }
  }
  function plant(x, z) {
    block(x, 0.20, z, 0.48, 0.40, 0.48, "terracotta", true);
    block(x,.1,z,.49,.05,.49,"brass");
    for(let i=0;i<7;i++){
      const t=i*2.4;
      block(x+Math.cos(t)*.24,.86+(i%3)*.14,z+Math.sin(t)*.24,.16,.32,.18,i%3?"leaves":"sage");
    }
    block(x, 0.43, z, 0.52, 0.09, 0.52, "wood");
    block(x, 0.69, z, 0.11, 0.51, 0.11, "wood");
    for (const [dx, dy, dz] of [[0, 1.03, 0], [-0.17, 0.89, 0.04], [0.18, 0.81, -0.09]]) {
      block(x + dx, dy, z + dz, 0.34, 0.34, 0.32, "leaves");
    }
  }
  function picture(x, y, z, tint) {
    block(x, y, z, 1.11, 0.77, 0.09, "brass");
    block(x, y, z + 0.055, 0.98, 0.66, 0.035, "cream");
    block(x - 0.21, y - 0.075, z + 0.08, 0.38, 0.40, 0.025, tint);
    block(x + 0.225, y + 0.08, z + 0.08, 0.32, 0.32, 0.025, "navy");
  }
  const furnish = (x, type) => {
    const item = (dx,y,z,w,h,d,m,solid=false) => block(x+dx,y,z,w,h,d,m,solid);
    const seat = (dx,z,dir,cloth="accent",w=.59) => {
      item(dx,.39,z,w,.10,.54,"trim",true);
      item(dx,.47,z,w,.12,.54,cloth);
      item(dx,.73,z+dir*.24,w,.48,.10,cloth);
      item(dx,.96,z+dir*.24,w,.05,.12,"brass");
      for (const side of [-1,1]) {
        for(const dz of [-.2,.2]) item(dx+side*(w/2-.07),.19,z+dz,.056,.36,.056,"trim");
        item(dx+side*(w/2-.04),.58,z,.06,.18,.38,"wood");
      }
    };
    function desk(z=-3.72,w=2.8,d=.88) {
      item(0,.77,z,w,.09,d,"wood",true);
      item(0,.705,z,w-.05,.04,d-.06,"brass");
      for(const side of [-1,1]) {
        for(const corner of [-1,1]) item(side*(w/2-.12),.35,z+corner*(d/2-.1),.08,.69,.08,"trim");
        item(side*(w/2-.12),.09,z,.1,.08,d-.1,"trim");
      }
    }
    function monitor(dx,z,w=1.12) {
      item(dx,.85,z,.35,.055,.23,"navy");
      item(dx,1.01,z,.09,.28,.09,"brass");
      item(dx,1.31,z,w,.63,.095,"navy");
      item(dx,1.31,z+.05,w-.08,.54,.026,"glass");
      for(let i=0;i<5;i++) {
        const len=w*(.29+.09*((variation+i)%5));
        item(dx-w*.41+len/2,1.48-.074*i,z+.068,len,.034,.02,i%2?"lamp":"display");
      }
      item(dx,.836,z+.42,.60,.04,.21,"navy");
      for(let i=0;i<3;i++) item(dx,.86,z+.36+.06*i,.51,.01,.025,"linen");
    }
    // Timber ribs, recessed light and a deep view across the skyline.
    item(0,1.87,-5.035,3.95,1.9,.11,"trim");
    item(0,1.87,-4.962,3.77,1.7,.049,"glass");
    for(let k=0;k<17;k++) {
      const h=.29+((variation>>>(k%12))%10)*.073;
      const dx=(k-8)*.219;
      item(dx,1.02+h/2,-4.93,.225,h,.038,k%3?"navy":"accent");
      if (k%2===0) item(dx,.94+h,-4.9,.12,.044,.025,"lamp");
    }
    for(const side of [-1,1]) {
      item(side*.84,1.85,-4.89,.052,1.77,.095,"trim");
      for(let i=0;i<4;i++) item(side*(2.02+.115*i),1.52,-5,.076,2.98,.16,i%3?"wood":"brass");
      item(side*1.77,2.73,-3.68,.035,.64,.035,"brass");
      item(side*1.77,2.4,-3.68,.31,.12,.31,"brass");
      item(side*1.77,2.28,-3.68,.24,.16,.24,"lamp");
      item(side*1.61,.056,-3.21,.035,.012,2.94,"linen");
      item(0,.056,-3.21+side*1.45,3.22,.012,.035,"linen");
    }
    switch(type) {
      case "theater":
      case "classroom": {
        const film=type==="theater";
        item(0,1.92,-4.8,3.77,1.79,.13,"navy");
        item(0,1.92,-4.71,3.57,1.58,.06,film?"glass":"leaves");
        if(film) {
          // Pixel-art sunset above a skyline, flanked by folded velvet drapes.
          item(.81,2.18,-4.64,.54,.54,.04,"lamp");
          for(let i=0;i<22;i++){
            const h=.19+.09*((variation+i*i)%8);
            item(-1.68+i*.16,1.14+h/2,-4.6,.164,h,.04,i%3?"trim":"navy");
          }
          for(const d of [-1,1])for(let i=0;i<4;i++)item(d*(1.82+i*.134),1.53,-4.68,.14,2.89,i%2?.25:.36,i%2?"accent":"navy");
        } else {
          for(let i=0;i<6;i++) item(-.82,2.48-i*.2,-4.65,.87+(i%3)*.3,.034,.04,"cream");
          for(let i=0;i<5;i++)item(.42+i*.25,1.49+i*.09,-4.65,.18,.19+i*.18,.04,i%2?"linen":"brass");
        }
        for(const row of [-2.10,-3.29]) {
          if(!film)for(const side of [-1,1]){
            item(side*1.22,.71,row-.36,1.39,.075,.39,"wood",true);
            for(const d of [-1,1]) item(side*1.22+d*.59,.37,row-.36,.063,.7,.26,"trim");
            item(side*1.2,.77,row-.36,.34,.06,.27,"linen");
          }
          for(const dx of [-1.62,-.92,.92,1.62])seat(dx,row,1,film?"accent":"navy");
        }
        break;
      }
      case "lounge": {
        item(0,.26,-4.15,3.31,.31,.92,"wood",true);
        for(let i=-1;i<2;i++){
          item(i*.947,.48,-4.12,.916,.23,.78,"navy");
          item(i*.947,.81,-4.48,.93,.87,.22,"navy");
          item(i*1.16,.8,-4.26,.46,.46,.19,i?"linen":"accent");
        }
        for(const d of [-1,1]) item(1.54*d,.57,-4.16,.23,.57,.89,"navy");
        item(0,.25,-2.73,.98,.44,.49,"wood",true);
        item(0,.51,-2.73,1.61,.1,.81,"cream");
        for(let j=0;j<3;j++)item(-.28,.59+.053*j,-2.75,.52-.05*j,.05,.37,bookColors[j]);
        item(.43,.69,-2.72,.21,.25,.22,"terracotta");
        item(.43,.93,-2.72,.34,.28,.32,"leaves");
        break;
      }
      case "clinic":
      case "kitchen":
        item(0,.47,-4.38,3.94,.94,.78,"wood",true);
        item(0,.99,-4.38,4.07,.105,.92,"cream");
        for(let i=-2;i<=2;i++) {
          item(i*.767,.51,-3.967,.733,.79,.054,"linen");
          item(i*.767,.78,-3.915,.27,.036,.05,"brass");
          item(i*.767,2.31,-4.65,.735,.81,.49,"wood");
          item(i*.767,2.28,-4.37,.69,.69,.065,"navy");
          item(i*.767,1.89,-4.46,.71,.047,.17,"lamp");
          if(type==="clinic"){
            item(i*.75,1.2,-4.4,.24,.34,.23,i%2?"display":"cream");
            item(i*.75,1.41,-4.4,.18,.08,.18,"accent");
          }
        }
        if(type==="kitchen"){
          item(-.75,1.05,-4.27,.84,.032,.49,"navy");
          item(-.75,1.21,-4.59,.05,.32,.05,"brass");
          item(-.75,1.37,-4.5,.05,.05,.21,"brass");
          for(const dx of [.86,1.36]) item(dx,1.05,-4.4,.39,.033,.39,"trim");
        }else{
          item(0,2.31,-4.30,.52,.12,.08,"display");
          item(0,2.31,-4.30,.12,.52,.08,"display");
        }
        break;
      case "gallery":
      case "library":
        for(const side of [-1,1]) {
          if(type==="library") shelf(x+side*1.36,-4.36,1.39,2.09);
          else {
            item(side*1.38,.48,-3.73,.84,.96,.84,"cream",true);
            item(side*1.38,.99,-3.73,.88,.069,.88,"brass");
            for(let j=0;j<7;j++)item(side*1.38+.21*Math.sin(j*.91),1.13+.18*j,-3.7,.36,.19,.36,bookColors[(j+variation)%5]);
          }
        }
        desk(-2.82,1.57,.72);
        item(-.24,.855,-2.79,.42,.08,.34,"navy");
        item(.21,.86,-2.79,.45,.088,.33,"linen");
        break;
      case "meeting":
        desk(-3.35,2.68,1.19);
        for (const dx of [-.78,.78]) {
          seat(dx,-2.38,1,"navy");seat(dx,-4.32,-1,"navy");
          item(dx,.836,-3.17,.34,.039,.25,"cream");
          item(dx+.29,.915,-3.2,.14,.19,.14,"glass");
        }
        item(0,.90,-3.36,.46,.18,.26,"brass");
        item(0,1.05,-3.36,.58,.18,.39,"leaves");
        break;
      case "arcade":
      case "lab":
        for (const dx of [-1.35,0,1.35]){
          item(dx,.97,-4.3,1.07,1.94,.92,"trim",true);
          item(dx,2.04,-4.3,1.11,.22,1.05,"accent");
          item(dx,2.04,-3.74,.86,.09,.055,"lamp");
          item(dx,1.4,-3.8,.9,.77,.1,"navy");
          for(let j=0;j<7;j++) {
            const h=.09+.058*((variation+j*j+Math.round(dx*5)+12)%9);
            item(dx+(j-3)*.113,1.1+h/2,-3.74,.079,h,.033,j%3?"display":"accent");
          }
          item(dx,.94,-3.74,1.08,.127,.48,"brass");
          for(let j=0;j<4;j++) item(dx+.14*j-.06,1.02,-3.61,.085,.063,.1,bookColors[j]);
          if(type==="arcade"){
            item(dx-.34,1.1,-3.64,.065,.24,.065,"trim");
            item(dx-.34,1.24,-3.64,.145,.14,.145,"accent");
          } else {
            for(let i=0;i<6;i++)item(dx,.22+.1*i,-3.82,.82,.05,.04,"glass");
          }
        }
        break;
      default: {
        const studio=type==="studio", front=type==="reception";
        const z=front?-3.03:-3.92;
        desk(z,studio||front?3.67:2.85,1.04);
        seat(0,z+(front?-.92:.91),front?-1:1,"navy",.68);
        if (studio) {
          for (const d of [-1,1]){
            monitor(d*.62,z-.19);
            item(d*1.51,1.34,z-.18,.43,1.06,.53,"navy");
            for(const y of [1.12,1.55]) {
              item(d*1.51,y,z+.11,.31,.31,.068,"brass");
              item(d*1.51,y,z+.16,.23,.23,.07,"trim");
            }
          }
        } else {
          monitor(front?.89:-.25,z-.19);
          item(-1.11,.97,z+.01,.29,.32,.29,"terracotta");
          item(-1.11,1.29,z+.01,.42,.38,.38,"leaves");
          if(front) for(let i=-9;i<=9;i++) item(i*.18,.41,z+.484,.145,.73,.094,i%4?"wood":"accent");
          else {
            item(.9,.38,z,.7,.70,.75,"wood");
            for(let j=0;j<3;j++){
              item(.9,.18+.2*j,z+.39,.64,.18,.08,"navy");
              item(.9,.18+.2*j,z+.46,.21,.035,.08,"brass");
            }
          }
        }
      }
    }
    plant(x+(variation%2?-1:1)*1.95,-1.69);
  };
  // Staggered floorboards, cut brass threshold and twin glass exit panels.
  for(let j=-9;j<=9;j++) {
    block(j*.52,.003,0,.012,.006,10.15,"wood");
    for(let k=-1;k<=1;k++) block(j*.52+.26,.003,k*3.12+(j%2)*.87,.51,.006,.012,"wood");
  }
  for(const side of [-1,1]){
    block(side*.32,1.15,4.98,.58,1.92,.046,"glass");
    block(side*.11,.94,4.9,.044,.47,.11,"brass");
    block(side*1.19,1.72,4.97,.14,.86,.11,"lamp");
  }
  block(0,2.42,4.99,1.37,.13,.14,"lamp");
  // Each lobby has a project-specific exhibit between the doors.
  if (project) {
    hotspots.push({
      id: "portfolio-exhibit", kind: "interior_prop", x: 0, y: 1.45, z: -0.5,
      label: project.title + " · " + (project.tech || "Танилцуулга"),
      onTrigger: () => window.__rainyPortfolioUI?.openView("project", { projectId: project.id }),
    });
  }
  for (const [x, label, roomType] of [[-2.6, leftLabel, leftRoom], [2.6, rightLabel, rightRoom]]) {
    const z = -0.8;
    for (const offset of [-1.68, 1.68]) {
      block(x + offset, 1.54, z, 1.84, 3.1, 0.2, "wall", true);
    }
    block(x, 2.67, z, 1.52, 0.84, 0.22, "trim");
    const door = block(x, 1.11, z, 1.46, 2.22, 0.16, "door", true);
    movable.add(door.mesh);
    const panel=new THREE.Group();
    group.add(panel);
    for(const dir of [-1,1]) {
      const face=z+dir*.095;
      panel.add(block(x,1.54,face,1.12,1.06,.04,"trim").mesh);
      panel.add(block(x,1.54,face+dir*.025,1,.95,.025,"glass").mesh);
      for(const offset of [-.28,0,.28])panel.add(block(x+offset,1.54,face+dir*.05,.036,.98,.025,"brass").mesh);
      panel.add(block(x+.475,.83,face+dir*.1,.064,.31,.12,"brass").mesh);
      panel.add(block(x,.38,face,1.15,.47,.041,"wood").mesh);
    }
    let open = false;
    hotspots.push({
      id: x < 0 ? "office-door" : "meeting-door",
      kind: "interior_prop",
      x, y: 1.15, z,
      getLabel: () => open ? `${label} · Хаах` : `${label} · Орох`,
      onTrigger() {
        open = !open;
        panel.visible = door.mesh.visible = !open;
        door.bounds.inactive = open;
      },
    });
    block(x, 0.025, -3.25, 3.5, 0.05, 3.1, "accent");
    block(x, 2.45, -0.64, 0.86, 0.13, 0.07, "display");

    furnish(x, roomType);
  }
  block(0, 1.54, civic ? -2.20 : -3.05, 0.18, 3.1, civic ? 2.8 : 4.35, "wall", true);
  for (const x of [-4.48, 4.48]) {
    plant(x, 4.46);
    picture(x * 0.86, 1.77, 4.96, x < 0 ? "terracotta" : "leaves");
  }
  // Leave a clear central aisle and both door approaches.
  const sideSign = variation & 1 ? 1 : -1;
  const bay = 3.69 * sideSign;
  const seat = -bay + ((variation >>> 8) % 17 - 8) * .012;
  const z0 = 1.16 + (variation % 61) * .005;
  const motif = (variation >>> 4) % 4;
  const unit = (dx,y,dz,w,h,d,m,solid=false) => block(bay+dx,y,z0+dz,w,h,d,m,solid);
  const colors = ["accent","brass","linen","navy","terracotta","leaves"];
  const pick = i => colors[(i + variation) % colors.length];
  // Inlaid runner, edge piping and geometric weave.
  block(0,.012,2.4,3.24,.024,3.88,"navy");
  for(const dir of [-1,1]) {
    block(dir*1.50,.029,2.4,.046,.012,3.7,"brass");
    block(0,.029,2.4+dir*1.83,3.04,.012,.045,"brass");
    for(let i=-4;i<=4;i++){
      const n=Math.abs(i);
      block(dir*(.35+n*.18),.03,2.4+i*.23,.32,.012,.18,n%2?"accent":"brass");
    }
    block(dir*5.04,.12,2.12,.09,.24,5.88,"wood");
    block(dir*5.01,2.84,2.12,.14,.09,5.88,"lamp");
    for(let i=0;i<9;i++) block(dir*5.01,1.47,.18+i*.23,.1,2.65,.105,i===motif?"brass":"wood");
    block(dir*4.98,1.6,3.5,.11,1.79,1.98,"navy");
    for(let i=0;i<11;i++){
      const h=.23+((variation >>> (i*2))&7)*.15;
      block(dir*4.9,.91+h/2,2.71+i*.157,.08,h,.114,pick(i));
    }
  }
  // Modular seating and side table.
  const sofa = (x,z,w,cloth) => {
    block(x,.24,z,w,.36,.84,"wood",true);
    block(x,.68,z-.36,w,.82,.2,cloth);
    for(const d of [-1,1]){
      block(x+d*w*.24,.47,z+.05,w*.45,.2,.64,cloth);
      block(x+d*(w/2-.07),.58,z,.15,.45,.81,cloth);
      block(x+d*w*.25,.78,z-.15,.32,.36,.15,d>0?"linen":"accent");
    }
  };
  if(program==="cinema" || program==="arcade"){
    for(const d of [-1,1])sofa(seat+d*.58,1.14,1.04,"accent");
  } else if(program==="classroom" || program==="civic") {
    shelf(seat,1.05,2.05,2.12);
    sofa(seat,3.14,1.7,"navy");
  } else {
    sofa(seat,1.12,1.85+motif*.11,motif%2?"navy":"accent");
    block(seat,.24,2.78,1.12,.44,.56,"wood",true);
    block(seat,.49,2.78,1.31,.09,.69,"cream");
    for(let i=0;i<=motif;i++) block(seat-.22,.57+.066*i,2.8,.43,.064,.33,pick(i));
    block(seat+.33,.65,2.8,.18,.23,.18,"brass");
  }
  for(const x of [seat,bay]){
    const span=program==="studio"?5:3;
    for(let i=0;i<span;i++){
      const drop=.18+.095*((i+motif)%3);
      const dx=(i-(span-1)/2)*.42;
      block(x+dx,3.04-drop/2,2.16,.028,drop,.028,"trim");
      block(x+dx,3.02-drop,2.16,.28,.14,.28,"brass");
      block(x+dx,2.91-drop,2.16,.22,.1,.22,"lamp");
    }
  }
  if(program==="arcade"){
    for(const dx of [-.57,.57]){
      unit(dx,.86,0,.96,1.72,.75,"navy",true);
      unit(dx,1.32,.39,.77,.55,.05,"display");
      unit(dx,1.78,0,1,.2,.85,"accent");
      unit(dx,.92,.42,.95,.12,.42,"brass");
      for(let j=0;j<4;j++)unit(dx-.26+.18*j,1,.54,.09,.08,.08,pick(j));
    }
  } else if(program==="retail" || program==="gallery" || program==="clinic"){
    for(let i=-1;i<=1;i++){
      const h=.58+((i+motif+1)%3)*.22;
      unit(i*.77,h/2,0,.65,h,.67,i?"cream":"wood",true);
      unit(i*.77,h+.04,0,.68,.08,.69,"brass");
      const count=program==="gallery"?5:3;
      for(let j=0;j<count;j++){
        if(program==="gallery") unit(i*.77+Math.sin(j+i)*.13,h+.17+j*.18,0,.29,.18,.28,pick(i+j+1));
        else {
          const a=.2+.09*((i+j+4)%3);
          unit(i*.77+(j-1)*.18,h+.08+a/2,0,.14,a,.15,pick(j));
          unit(i*.77+(j-1)*.18,h+.12+a,0,.09,.075,.09,"brass");
        }
      }
    }
  } else if(program==="residence"){
    unit(0,.87,0,2.1,1.74,.64,"wood",true);
    unit(0,.73,.34,1.65,1.09,.08,"navy");
    for(let j=-3;j<=3;j++)unit(j*.19,.49,.39,.16,.28+.11*((j+4)%3),.08,j%2?"lamp":"terracotta");
    unit(0,1.78,0,2.25,.12,.72,"cream");
  } else {
    unit(0,.48,0,2.16,.95,.77,"wood",true);
    unit(0,.98,0,2.29,.11,.92,"cream");
    for(let i=-5;i<=5;i++)unit(i*.18,.47,.4,.091,.79,.056,i%3?"trim":"brass");
    if(program==="studio"){
      for(const dir of [-1,1]){
        unit(dir*.87,1.45,-.12,.43,.82,.44,"navy");
        for(const y of [1.29,1.65])unit(dir*.87,y,.11,.25,.24,.045,"brass");
      }
      for(let i=-4;i<=4;i++){
        unit(i*.13,1.06,0,.08,.04,.64,"trim");
        unit(i*.13,1.11,.17*Math.sin(i+motif),.1,.07,.12,pick(i+4));
      }
    } else if(program==="cinema"){
      for(const dx of [-1,1])unit(dx,1.69,0,.09,1.34,.09,"brass");
      unit(0,2.35,0,2.24,.34,.71,"accent");
      for(let i=-5;i<=5;i++)unit(i*.19,2.35,.37,.085,.09,.04,"lamp");
      for(let i=-2;i<=2;i++) {
        unit(i*.32,1.2,0,.23,.34,.23,"accent");
        unit(i*.32,1.39,0,.26,.09,.25,"cream");
      }
    } else if(program==="service"){
      unit(0,1.7,-.33,2.14,1.31,.11,"navy");
      for(let i=-4;i<=4;i++){
        unit(i*.21,1.73,-.24,.06,.5+.09*(i%3),.08,"brass");
        unit(i*.21,1.51,-.21,.11,.24,.11,i%2?"accent":"linen");
      }
    } else if(program==="lab"){
      for(const dx of [-.72,0,.72]){
        unit(dx,1.64,0,.61,1.21,.55,"trim");
        for(let j=0;j<7;j++){
          unit(dx,1.15+j*.16,.29,.54,.11,.04,"navy");
          unit(dx+.17,1.15+j*.16,.32,.12,.05,.03,j%3?"display":"lamp");
        }
      }
    } else {
      unit(0,1.21,0,.16,.36,.13,"trim");
      unit(0,1.54,0,1.35,.72,.13,"navy");
      unit(0,1.54,.08,1.27,.65,.04,"display");
      unit(0,1.06,.31,.77,.04,.19,"trim");
    }
  }
  // Recessed display wall, with a different relief for each venue.
  block(0,1.51,-.596,3.37,2.94,.06,"navy");
  for (const d of [-1,1]) {
    block(d*1.635,1.5,-.55,.04,2.8,.03,"brass");
    for(let j=0;j<6;j++){
      const x=d*(.69+j*.15);
      const height=.55+((variation >>> (j*4))&15)*.075;
      block(x,1.24,-.53,.086,height,.05,j===motif?"brass":"wood");
    }
  }
  block(0,.53,-.51,2.98,.1,.26,"brass");
  block(0,1.54,-.52,1.19,.98,.07,"trim");
  for(let j=0;j<9;j++){
    const h=.14+((variation >>> (j*3))&7)*.077;
    block(-.44+j*.11,1.19+h/2,-.46,.085,h,.05,j%3?"display":"accent");
  }
  // Backlit room signs are visible from the lobby before walking up to a door.
  const signs=[];
  function sign(text,x) {
    const face=document.createElement("canvas");
    face.width=512;face.height=88;
    const ctx=face.getContext("2d");
    if(!ctx)return;
    ctx.fillStyle="#"+ink.getHexString();
    ctx.fillRect(0,0,512,88);
    ctx.textAlign="center";ctx.fillStyle="#"+glow.getHexString();ctx.font="600 46px sans-serif";
    ctx.fillText(text,256,60,485);
    const map=new THREE.CanvasTexture(face);
    map.colorSpace=THREE.SRGBColorSpace;
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.47,.252),new THREE.MeshBasicMaterial({map}));
    panel.position.set(x,2.52,-.589);
    group.add(panel);signs.push(panel);
  }
  // A project title above the lobby display, readable from the entrance.
  let plaque;
  if(typeof document!=="undefined"){
    sign(leftLabel,-2.6);sign(rightLabel,2.6);
    const canvas=document.createElement("canvas");
    canvas.width=1024;canvas.height=192;
    const ctx=canvas.getContext("2d");
    if(ctx){
      ctx.fillStyle="#"+ink.getHexString();ctx.fillRect(0,0,1024,192);
      ctx.textAlign="center";ctx.fillStyle="#fff7e6";ctx.font="bold 68px sans-serif";
      ctx.fillText(project?.title || "Boro Portfolio",512,91,970);
      ctx.fillStyle="#"+glow.getHexString();ctx.font="34px sans-serif";
      ctx.fillText(project?.tech || "Улаанбаатар",512,155,960);
      const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
      plaque=new THREE.Mesh(new THREE.PlaneGeometry(3.29,.617),new THREE.MeshBasicMaterial({map}));
      plaque.position.set(0,2.49,-.49);group.add(plaque);
    }
  }
  let secretOpen = false;
  if (civic) {
    block(0, -0.12, -6.92, 6.3, 0.24, 3.56, "floor");
    block(0, 3.17, -6.92, 6.3, 0.25, 3.56, "wall");
    for (const x of [-3.12, 3.12]) block(x, 1.54, -6.92, 0.22, 3.1, 3.56, "wall", true);
    block(0, 1.54, -8.67, 6.3, 3.1, 0.2, "wall", true);
    const door = block(0, 1.10, -5.18, 2.29, 2.2, 0.30, "wood", true);
    movable.add(door.mesh);
    const doorBooks = new THREE.Group();
    group.add(doorBooks);
    for (const y of [0.40, 0.85, 1.29, 1.74]) {
      doorBooks.add(block(0, y, -4.98, 2.19, 0.075, 0.18, "wood").mesh);
      for (let i = 0; i < 9; i++) {
        const h = 0.23 + (i % 3) * 0.045;
        doorBooks.add(block((i - 4) * 0.21, y + h / 2 + 0.04, -4.94, 0.16, h, 0.12, bookColors[(i + Math.round(y * 10)) % 5]).mesh);
      }
    }
    hotspots.push(
      { id: "bookshelf-auth", kind: "interior_prop", label: "Номын тавиур · Эзэмшигчээр нэвтрэх",
        x: -0.75, y: 1.25, z: -4.88, visitorOnly: true, onTrigger: () => onOpenOwnerPanel?.("auth") },
      { id: "bookshelf-door", kind: "secret_door", ownerOnly: true, x: 0, y: 1.15, z: -4.93,
        getLabel: () => secretOpen ? "Нууц өрөө · Хаах" : "Нууц өрөө · Орох",
        onTrigger() { secretOpen = !secretOpen; door.mesh.visible = !secretOpen; doorBooks.visible = !secretOpen; door.bounds.inactive = secretOpen; } },
      { id: "owner-console", kind: "owner_panel", ownerOnly: true, requireSecretOpen: true, keeperRoomOnly: true,
        label: "Хотын удирдлагын самбар", x: 0, y: 1.2, z: -7.38, onTrigger: onOpenOwnerPanel }
    );
    block(0, 0.41, -7.90, 2.4, 0.82, 0.66, "wood", true);
    for (const x of [-0.61, 0, 0.61]) block(x, 1.12, -8.0, 0.5, 0.42, 0.10, "display");
    block(0, 0.02, -6.82, 3.78, 0.035, 2.2, "navy");
    block(0, 2.97, -6.85, 2.8, 0.10, 0.3, "lamp");
    plant(-2.49, -8.02);
    plant(2.49, -8.02);
    const light = new THREE.PointLight("#ffe0ac", 12, 10, 1.45);
    light.position.set(0, 2.72, -6.94);
    group.add(light);
  }
  const lamp = new THREE.PointLight(glow, 8, 15, 1.4);
  lamp.position.set(0, 2.85, 1.3);
  group.add(lamp, new THREE.AmbientLight("#dcecff", .68));
  for(const x of [-2.6,2.6]){
    block(x,2.97,-2.9,1.84,.08,.4,"lamp");
    for(const dir of [-1,1]){
      block(x+dir*.79,1.12,-.67,.083,2.24,.09,"brass");
      block(x+dir*1.62,1.53,-.68,.91,2.83,.1,"wood");
      block(x+dir*1.62,2.68,-.61,.82,.06,.06,"lamp");
    }
  }
  const staticByMaterial = new Map();
  for (const mesh of meshes) {
    if (mesh.parent !== group || movable.has(mesh)) continue;
    const batch = staticByMaterial.get(mesh.material) ?? [];
    batch.push(mesh);
    staticByMaterial.set(mesh.material, batch);
  }

  for (const [material, blocks] of staticByMaterial) {
    const batch = new THREE.InstancedMesh(box, material, blocks.length);
    blocks.forEach((mesh, index) => {
      mesh.updateMatrix();
      batch.setMatrixAt(index,mesh.matrix);
      group.remove(mesh);
    });
    batch.computeBoundingSphere();
    group.add(batch);
  }
  return {
    roomId: creation.id, theme: "city_room", program, leftLabel, rightLabel, leftRoom, rightRoom, group, boxObstacles, circleObstacles: [], hotspots,
    hasSecretRoom: civic,
    get secretDoorOpen() { return secretOpen; },
    sig: `${creation.id}:${creation.name || ""}:${Object.values(creation.blueprint?.palette || {}).join(",")}`,
    step() {},
    dispose() {
      if(plaque)signs.push(plaque);
      for(const item of signs){item.material.map.dispose();item.material.dispose();item.geometry.dispose();}
      for(const child of group.children) if(child.isInstancedMesh) child.dispose();
      box.dispose();

      for (const material of Object.values(materials)) material.dispose();
    },
  };
}

function buildProceduralRoom(creation, opts = {}) {
  if (creation?.architecture === "urban") return buildCityRoom(creation, opts);
  // All BORO ISLAND / Mongolian landmarks use authentic ger interior structure (хана, унь, багана, тооно)
  if (typeof creation?.id === "string" && creation.id.startsWith("rainy-")) {
    return buildMongolianGerRoom(creation, opts);
  }
  const seed = hashString(creation?.id || creation?.name || "room");
  const theme = classifyInteriorTheme(creation);
  const pal = extractRoomPalette(creation, theme);
  const s = ROOM_VOX_SCALE; // 0.16m
  const sf = FINE_VOX_SCALE; // 0.08m

  const group = new THREE.Group();
  group.name = `interior-room-${creation?.id || "default"}`;

  const vox = new Vox(seed & 1023);
  const fineVox = new Vox((seed + 37) & 1023);

  const boxObstacles = []; // { minX, maxX, minZ, maxZ }
  const circleObstacles = []; // { x, z, r }
  const hotspots = []; // { id, kind, label, x, y, z, seatTarget?, onTrigger? }
  const animHooks = [];
  const disposableGeos = [];
  const disposableMats = [];

  const registerMesh = (m, ownsMat = false) => {
    if (m?.geometry) disposableGeos.push(m.geometry);
    if (ownsMat && m?.material) disposableMats.push(m.material);
    return m;
  };

  // ── 1. Floor Slab (gy = -2..0 -> top surface strictly at localY = 0.00m) ────
  vox.box(-35, -2, -35, 35, -1, 35, "charcoal");
  vox.box(-35, -1, -35, 35, 0, 35, (x, _y, z) => {
    if (theme === "cafe_bakery") {
      const tile = ((x >> 2) + (z >> 2)) & 1;
      return tile ? pal.floorA : pal.floorB;
    }
    if (theme === "tech_lab") {
      if ((x & 7) === 0 || (z & 7) === 0) return "#2d333d";
      return ((x >> 3) + (z >> 3)) & 1 ? pal.floorA : pal.floorB;
    }
    if (theme === "civic_station") {
      const border = Math.abs(x) >= 28 || Math.abs(z) >= 28;
      if (border) return "#c7bba2";
      if (Math.abs(x) === 27 || Math.abs(z) === 27) return pal.accent2;
      return ((x >> 2) + (z >> 2)) & 1 ? pal.floorA : pal.floorB;
    }
    if (theme === "gallery_dome") {
      const r = Math.hypot(x + 0.5, z + 6.5);
      if (r < 9.5) return r > 8.2 ? pal.accent2 : "#f2eee4";
      return ((x >> 1) + ((z >> 3) & 1)) & 1 ? pal.floorA : pal.floorB;
    }
    // Cottage / Bookshop / Pub plank floor + inlaid woven rug
    if (theme === "shop_book" && x >= -14 && x < 6 && z >= -2 && z < 14) {
      const edge = x === -14 || x === 5 || z === -2 || z === 13;
      return edge ? pal.accent2 : pal.accent;
    }
    if (theme === "cottage_manor" && x >= -12 && x < 12 && z >= -18 && z < -2) {
      const edge = x === -12 || x === 11 || z === -18 || z === -3;
      return edge ? "#ead7b0" : pal.accent;
    }
    return ((x + ((z >> 2) & 1)) & 1) === 0 ? pal.floorA : pal.floorB;
  });

  // Flush front Welcome Mat inside Exit Door (gx = -7..7, gz = 26..33 => localZ = +4.16..+5.28)
  vox.box(-7, -1, 26, 7, 0, 33, "#6e4628");
  vox.box(-6, -1, 27, 6, 0, 32, "#c89658");

  // ── 2. Walls, Wainscoting, Corner Pilasters & Sunlit Windows (gy = 0..28) ──
  const buildWallShell = () => {
    // Lower wainscoting (gy = 0..8) + chair rail (gy = 8..9) + upper wall (gy = 9..26) + cornice (gy = 26..28)
    for (const [x0, z0, x1, z1] of [
      [-35, -35, 35, -33], // Rear (-Z)
      [-35, 33, 35, 35],   // Front (+Z, has Exit Door)
      [-35, -33, -33, 33], // Left (-X)
      [33, -33, 35, 33],   // Right (+X)
    ]) {
      vox.box(x0, 0, z0, x1, 8, z1, pal.wainscot);
      vox.box(x0, 8, z0, x1, 9, z1, theme === "tech_lab" ? "steel" : "woodDark");
      vox.box(x0, 9, z0, x1, 26, z1, pal.wall);
      vox.box(x0, 26, z0, x1, 28, z1, pal.rafter);
    }

    // 4 Corner pilasters for rich baked AO framing
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px0 = sx < 0 ? -33 : 31;
        const pz0 = sz < 0 ? -33 : 31;
        vox.box(px0, 0, pz0, px0 + 2, 27, pz0 + 2, pal.rafter);
      }
    }

    // Sunlit Paned Windows on Left (-X) & Right (+X) walls with sky glow & golden sun-sill!
    const winRanges =
      theme === "gallery_dome" || theme === "tech_lab"
        ? [[-18, -6]]
        : [
            [-21, -9],
            [5, 17],
          ];
    for (const [wz0, wz1] of winRanges) {
      const wMid = Math.floor((wz0 + wz1) * 0.5);
      // Left wall window (-X)
      if (!(theme === "shop_book" && wz0 < 0)) {
        vox.clear(-35, 9, wz0, -32, 21, wz1);
        vox.box(-35, 9, wz0, -34, 21, wz1, "#bce6fa", 1.15);
        vox.box(-35, 9, wz0, -34, 12, wz1, "#fff1c4", 0.95);
        // Frame & mullions
        vox.box(-34, 8, wz0 - 1, -32, 9, wz1 + 1, pal.rafter);
        vox.box(-34, 21, wz0 - 1, -32, 22, wz1 + 1, pal.rafter);
        vox.box(-34, 9, wMid, -33, 21, wMid + 1, pal.rafter);
        vox.box(-34, 15, wz0, -33, 16, wz1, pal.rafter);
      }
      // Right wall window (+X)
      if (!(theme === "cottage_manor" && wz0 < 0)) {
        vox.clear(32, 9, wz0, 35, 21, wz1);
        vox.box(34, 9, wz0, 35, 21, wz1, "#bce6fa", 1.15);
        vox.box(34, 9, wz0, 35, 12, wz1, "#fff1c4", 0.95);
        vox.box(32, 8, wz0 - 1, 34, 9, wz1 + 1, pal.rafter);
        vox.box(32, 21, wz0 - 1, 34, 22, wz1 + 1, pal.rafter);
        vox.box(33, 9, wMid, 34, 21, wMid + 1, pal.rafter);
        vox.box(33, 15, wz0, 34, 16, wz1, pal.rafter);
      }
    }

    // Ceiling & Exposed Rafters (gy = 26..30)
    vox.box(-35, 28, -35, 35, 30, 35, theme === "gallery_dome" ? "#f0ece2" : pal.wall);
    for (let rz = -24; rz <= 24; rz += 12) {
      vox.box(-33, 26, rz - 1, 33, 28, rz + 1, pal.rafter);
    }
    if (theme === "gallery_dome" || theme === "civic_station") {
      // Luminous Skylight Coffer overhead
      vox.box(-11, 27, -11, 11, 29, 11, pal.rafter);
      vox.box(-9, 28, -9, 9, 30, 9, "#d8f2ff", 1.1);
    }

    // Warm Front Exit Door at +Z (gz = 32..35, localZ = +5.12m, mat at +4.65m)
    vox.box(-7, 0, 32, 7, 19, 35, pal.rafter);
    vox.box(-5, 0, 33, 5, 15, 35, theme === "tech_lab" ? "steelDark" : "oak");
    vox.box(-1, 0, 32, 1, 15, 34, "woodDark");
    // Brass handles & glowing transom window above exit door
    vox.put(-2, 7, 32, "brass", 0.6);
    vox.put(1, 7, 32, "brass", 0.6);
    vox.box(-5, 16, 33, 5, 18, 35, "warmGlow", 1.2);
    vox.box(-2, 19, 31, 2, 21, 33, "#5ef28c", 1.1);
  };
  buildWallShell();

  // ── 3. Overhead Pendant Lamps + Interactive Lamp Toggle ─────────────────────
  const pendantPositions = [
    [-12, -8],
    [12, 8],
  ];
  const pendantBulbs = [];
  for (const [px, pz] of pendantPositions) {
    vox.box(px, 23, pz, px + 1, 28, pz + 1, "iron");
    vox.cone(px + 0.5, 21, 23, pz + 0.5, 3.2, 1.0, theme === "tech_lab" ? "steel" : "brass");
    const bv = new Vox(1511);
    bv.box(-1, 0, -1, 2, 2, 2, theme === "tech_lab" ? "#b8f5ff" : "warmGlow", 1.55);
    const bulbMesh = registerMesh(
      buildVoxelMesh(bv, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    bulbMesh.position.set((px + 0.5) * s, 20.6 * s, (pz + 0.5) * s);
    group.add(bulbMesh);
    pendantBulbs.push(bulbMesh);
  }

  const mainLight = new THREE.PointLight(pal.lightHex, 2.35, 14.5, 1.5);
  mainLight.position.set(0, 3.25, -0.4);
  mainLight.castShadow = false;
  group.add(mainLight);

  const accentLight = new THREE.PointLight(0xffb86c, 1.55, 9.5, 1.6);
  accentLight.position.set(0, 1.6, -3.2);
  accentLight.castShadow = false;
  group.add(accentLight);

  let lampsLit = true;
  let lampSwitchX = 3.6;
  let lampSwitchZ = 2.7;

  const registerSeatHotspot = (id, seatX, seatZ, yaw, standX, standZ) => {
    hotspots.push({
      id,
      kind: "sit",
      label: "Sit",
      x: seatX,
      y: 0.65,
      z: seatZ,
      seatTarget: {
        id: `${creation.id}:${id}`,
        x: seatX,
        y: 0.06,
        z: seatZ,
        eyeY: 0.06 + SEAT_EYE_OFFSET,
        yaw,
        isInterior: true,
        standX,
        standZ,
      },
    });
  };

  // ── 4. Theme-Specific Rich Micro-Voxel Furniture & Animated Props ───────────
  if (theme === "cafe_bakery") {
    // A. Domed Brick Bread Oven at rear-left (gx = -27..-13, gz = -31..-18 => x: -4.32..-2.08, z: -4.96..-2.88)
    vox.box(-27, 0, -32, -13, 6, -18, "stone");
    vox.roundedBox(-27, 6, -32, -13, 15, -19, 2.5, "brick");
    vox.box(-23, 15, -31, -17, 28, -25, "brickDark");
    vox.clear(-23, 7, -23, -17, 12, -18); // Oven mouth
    vox.box(-23, 6, -24, -17, 7, -18, "charcoal");
    boxObstacles.push({ minX: -4.4, maxX: -2.0, minZ: -5.1, maxZ: -2.8 });

    // Animated glowing oven fire mesh
    const fireVox = new Vox(1601);
    fireVox.box(-4, 0, -3, 4, 3, 3, "fire", 1.5);
    fireVox.box(-2, 2, -2, 2, 5, 2, "amber", 1.65);
    const ovenFireMesh = registerMesh(
      buildVoxelMesh(fireVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    ovenFireMesh.position.set(-20 * s, 7 * s, -21 * s);
    group.add(ovenFireMesh);
    accentLight.color.setHex(0xff8e3c);
    accentLight.position.set(-3.1, 1.35, -2.9);

    let ovenStokeBoost = 0;
    hotspots.push({
      id: "stoke_oven",
      kind: "interior_prop",
      label: "Stoke Oven",
      x: -3.2,
      y: 1.25,
      z: -2.75,
      onTrigger: () => {
        ovenStokeBoost = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      ovenStokeBoost = Math.max(0, ovenStokeBoost - dt * 0.45);
      const flick = 1 + Math.sin(t * 11.5) * 0.14 + ovenStokeBoost * 0.48;
      ovenFireMesh.scale.set(1 + ovenStokeBoost * 0.15, flick, 1);
      accentLight.intensity = (lampsLit ? 1.5 : 1.9) + Math.sin(t * 9.3) * 0.22 + ovenStokeBoost * 1.4;
    });

    // B. Pastry Display Counter + Espresso Machine (gx = -3..24, gz = -22..-14 => x: -0.48..3.84, z: -3.52..-2.24)
    vox.box(-3, 0, -22, 24, 6, -14, pal.wainscot);
    vox.box(-4, 6, -23, 25, 7, -13, "marble");
    // Glass pastry display case + golden croissants & berry tarts (fineVox at 0.08m = 2x vox coords)
    vox.box(-2, 7, -21, 12, 11, -15, "glass", 0.35);
    fineVox.box(-2, 15, -38, 4, 17, -34, "gold");
    fineVox.box(6, 15, -38, 12, 17, -34, "#e89249");
    fineVox.box(14, 15, -38, 20, 17, -34, "pink");
    // Chrome & copper Espresso Machine on right end of counter (gx = 16..22, gz = -20..-16)
    fineVox.box(32, 14, -40, 44, 22, -32, "chrome");
    fineVox.box(33, 18, -32, 43, 21, -30, "copper");
    fineVox.box(35, 14, -31, 37, 16, -29, "charcoal");
    fineVox.box(39, 14, -31, 41, 16, -29, "cream");
    boxObstacles.push({ minX: -0.68, maxX: 4.05, minZ: -3.72, maxZ: -2.05 });

    // Espresso Steam Puff mesh
    const steamVox = new Vox(1607);
    steamVox.sphere(0, 0, 0, 1.6, 2.0, 1.6, "white", 0.95);
    const steamMesh = registerMesh(
      buildVoxelMesh(steamVox, { scale: sf, castShadow: false, depthLayer: 4 }),
    );
    steamMesh.visible = false;
    group.add(steamMesh);
    let brewTimer = 0;

    hotspots.push({
      id: "brew_coffee",
      kind: "interior_prop",
      label: "Brew Coffee",
      x: 3.0,
      y: 1.25,
      z: -2.2,
      onTrigger: () => {
        brewTimer = 2.8;
      },
    });
    animHooks.push((dt, t) => {
      if (brewTimer > 0) {
        brewTimer = Math.max(0, brewTimer - dt);
        steamMesh.visible = true;
        const u = 1 - (brewTimer % 0.9) / 0.9;
        steamMesh.position.set(3.04 + Math.sin(t * 8) * 0.04, 1.38 + u * 0.55, -2.42);
        steamMesh.scale.setScalar(0.55 + u * 0.75);
      } else {
        steamMesh.visible = false;
      }
    });

    // C. Two Cafe Bistro Tables & Stools
    for (const [tx, tz] of [[-14, 5], [14, 6]]) {
      vox.box(tx, 0, tz, tx + 1, 5, tz + 1, "iron");
      vox.cylinderAxis("y", tx + 0.5, tz + 0.5, 5, 6, 3.6, "marble");
      circleObstacles.push({ x: (tx + 0.5) * s, z: (tz + 0.5) * s, r: 0.6 });
    }
    addVoxelStool(vox, -14, 11, "woodDark", pal.accent);
    addVoxelStool(vox, -8, 5, "woodDark", pal.accent);
    addVoxelStool(vox, 14, 12, "woodDark", pal.accent);
    circleObstacles.push({ x: -13.5 * s, z: 11.5 * s, r: 0.28 });
    circleObstacles.push({ x: -7.5 * s, z: 5.5 * s, r: 0.28 });
    circleObstacles.push({ x: 14.5 * s, z: 12.5 * s, r: 0.28 });

    registerSeatHotspot("stool_l1", -13.5 * s, 11.5 * s, 0, -13.5 * s, 15.8 * s);
    registerSeatHotspot("stool_l2", -7.5 * s, 5.5 * s, Math.PI / 2, -3.2 * s, 5.5 * s);
    registerSeatHotspot("stool_r1", 14.5 * s, 12.5 * s, 0, 14.5 * s, 16.8 * s);
    addPottedPlant(vox, -28, 24);
  } else if (theme === "pub_cantina") {
    // A. Long Mahogany Bar Counter & Illuminated Bottle Shelf
    vox.box(-26, 0, -32, 8, 18, -30, "woodDark");
    for (let bx = -24; bx <= 5; bx += 3) {
      const bCol = bx % 2 === 0 ? "#4ce8e0" : bx % 3 === 0 ? "#ffb642" : "#5ef28c";
      fineVox.box(bx * 2, 18, -60, bx * 2 + 2, 23, -58, bCol, 0.95);
      fineVox.box(bx * 2 + 1, 26, -60, bx * 2 + 3, 31, -58, "#ec8db0", 0.85);
    }
    vox.box(-25, 0, -21, 9, 6, -15, pal.wainscot);
    vox.box(-26, 6, -22, 10, 7, -14, "oak");
    vox.box(-25, 1, -14, 9, 2, -13, "brass");
    // Brass draft taps
    fineVox.box(-16, 14, -34, -10, 19, -32, "brass");
    boxObstacles.push({ minX: -4.2, maxX: 1.65, minZ: -3.6, maxZ: -2.05 });
    boxObstacles.push({ minX: -4.2, maxX: 1.4, minZ: -5.2, maxZ: -4.7 });

    // 3 Barstools
    for (const [idx, sx] of [[-18, -8, 2]].flat().map((v, i) => [i, v])) {
      addVoxelStool(vox, sx, -9, "iron", pal.accent);
      circleObstacles.push({ x: (sx + 0.5) * s, z: -8.5 * s, r: 0.28 });
      registerSeatHotspot(`barstool_${idx}`, (sx + 0.5) * s, -8.5 * s, 0, (sx + 0.5) * s, -3.5 * s);
    }

    // B. Retro Glowing Voxel Jukebox at rear-right (gx = 16..26, gz = -29..-21)
    vox.roundedBox(16, 0, -29, 26, 15, -21, 2.2, "woodDark");
    vox.box(17, 2, -21, 25, 9, -20, "charcoal");
    const jukeGlowVox = new Vox(1613);
    jukeGlowVox.box(-8, 0, 0, 8, 2, 2, "#ff5ca8", 1.6);
    jukeGlowVox.box(-8, 12, 0, 8, 14, 2, "#4ce8e0", 1.6);
    jukeGlowVox.box(-8, 2, 0, -6, 12, 2, "#ffb642", 1.5);
    jukeGlowVox.box(6, 2, 0, 8, 12, 2, "#ffb642", 1.5);
    const jukeGlowMesh = registerMesh(
      buildVoxelMesh(jukeGlowVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    jukeGlowMesh.position.set(21 * s, 6 * s, -20.5 * s);
    group.add(jukeGlowMesh);
    boxObstacles.push({ minX: 2.5, maxX: 4.2, minZ: -4.7, maxZ: -3.25 });

    accentLight.color.setHex(0xff7ec8);
    accentLight.position.set(3.35, 1.5, -2.9);
    let jukePartySec = 0;

    hotspots.push({
      id: "play_jukebox",
      kind: "interior_prop",
      label: "Play Jukebox",
      x: 3.35,
      y: 1.2,
      z: -3.15,
      onTrigger: () => {
        jukePartySec = 5.5;
      },
    });
    animHooks.push((dt, t) => {
      if (jukePartySec > 0) {
        jukePartySec = Math.max(0, jukePartySec - dt);
        jukeGlowMesh.scale.setScalar(1 + Math.sin(t * 14) * 0.06);
        accentLight.intensity = 2.4 + Math.sin(t * 12) * 0.65;
        accentLight.color.setHSL((t * 0.35) % 1, 0.82, 0.62);
      } else {
        jukeGlowMesh.scale.setScalar(1);
        accentLight.intensity = lampsLit ? 1.35 : 1.75;
        accentLight.color.setHex(0xff9d5c);
      }
    });

    // C. Cozy Side Booth on right wall (gx = 17..31, gz = 1..13)
    vox.box(18, 0, 4, 31, 5, 9, "oak");
    vox.box(17, 0, 12, 31, 3, 16, pal.accent);
    vox.box(17, 3, 15, 31, 8, 17, pal.accent);
    boxObstacles.push({ minX: 2.75, maxX: 5.0, minZ: 0.55, maxZ: 1.55 });
    boxObstacles.push({ minX: 2.75, maxX: 5.0, minZ: 1.9, maxZ: 2.75 });
    registerSeatHotspot("booth_seat", 23 * s, 13.5 * s, 0, 13.5 * s, 11 * s);
    lampSwitchX = -3.6;
    lampSwitchZ = 2.6;
  } else if (theme === "tech_lab") {
    // A. Twin Blinking Server Racks (rear-left & rear-right)
    for (const sx of [-24, 15]) {
      vox.box(sx, 0, -31, sx + 9, 22, -22, "charcoal");
      vox.box(sx + 1, 1, -22, sx + 8, 21, -21, "slate");
      for (let ry = 3; ry <= 19; ry += 3) {
        fineVox.box((sx + 2) * 2, ry * 2, -42, (sx + 5) * 2, ry * 2 + 1, -41, "screenCyan", 1.45);
        fineVox.box((sx + 6) * 2, ry * 2, -42, (sx + 7) * 2, ry * 2 + 1, -41, "screenGreen", 1.45);
      }
      boxObstacles.push({
        minX: sx * s - 0.08,
        maxX: (sx + 9) * s + 0.08,
        minZ: -5.0,
        maxZ: -3.3,
      });
    }

    // B. Central Quantum Status Core Pedestal at (0, -3.5)
    vox.cylinderAxis("y", 0, -22, 0, 4, 4.5, "steelDark");
    vox.ringAxis("y", 0, -22, 16, 18, 4.5, 2.8, "steel");
    circleObstacles.push({ x: 0, z: -22 * s, r: 0.8 });

    const coreVox = new Vox(1621);
    coreVox.sphere(0, 0, 0, 2.8, 3.8, 2.8, "#4ce8e0", 1.65);
    coreVox.ringAxis("y", 0, 0, -1, 1, 4.4, 3.3, "#5ef28c", 1.4);
    const coreMesh = registerMesh(
      buildVoxelMesh(coreVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    coreMesh.position.set(0, 10.5 * s, -22 * s);
    group.add(coreMesh);
    accentLight.color.setHex(0x4ce8e0);
    accentLight.position.set(0, 1.75, -3.4);

    // C. Curved Multi-Monitor Command Desk at (0, -0.35)
    vox.box(-12, 0, -6, -10, 5, -1, "steelDark");
    vox.box(10, 0, -6, 12, 5, -1, "steelDark");
    vox.box(-13, 5, -7, 13, 6, 1, "slateLight");
    // Triple glowing monitors + keyboard
    fineVox.box(-18, 13, -11, -7, 20, -9, "charcoal");
    fineVox.box(-17, 14, -9, -8, 19, -8, "screenCyan", 1.3);
    fineVox.box(-6, 13, -12, 6, 21, -10, "charcoal");
    fineVox.box(-5, 14, -10, 5, 20, -9, "screenGreen", 1.35);
    fineVox.box(7, 13, -11, 18, 20, -9, "charcoal");
    fineVox.box(8, 14, -9, 17, 19, -8, "screenCyan", 1.3);
    fineVox.box(-5, 12, -4, 5, 13, -1, "charcoal");
    boxObstacles.push({ minX: -2.12, maxX: 2.12, minZ: -1.16, maxZ: 0.2 });

    let pulseBoost = 0;
    hotspots.push({
      id: "pulse_console",
      kind: "interior_prop",
      label: "Pulse Console",
      x: 0,
      y: 1.15,
      z: -0.35,
      onTrigger: () => {
        pulseBoost = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      pulseBoost = Math.max(0, pulseBoost - dt * 0.42);
      coreMesh.rotation.y += dt * (1.5 + pulseBoost * 7.5);
      coreMesh.position.y = 10.5 * s + Math.sin(t * 3.2) * 0.08;
      coreMesh.scale.setScalar(1 + pulseBoost * 0.22);
      accentLight.intensity = 1.65 + Math.sin(t * 4.5) * 0.25 + pulseBoost * 1.65;
    });

    // Swivel operator chair at (0, +0.92)
    addVoxelChair(vox, fineVox, 0, 6, "-z", "steelDark", pal.accent);
    circleObstacles.push({ x: 0.5 * s, z: 6.5 * s, r: 0.36 });
    registerSeatHotspot("console_chair", 0.5 * s, 6.5 * s, 0, 0, 12.5 * s);

    addVoxelChair(vox, fineVox, -16, 6, "+x", "steelDark", "#5b63b8");
    circleObstacles.push({ x: -15.5 * s, z: 6.5 * s, r: 0.36 });
    registerSeatHotspot("side_chair", -15.5 * s, 6.5 * s, -Math.PI / 2, -11 * s, 6.5 * s);
  } else if (theme === "shop_book") {
    // A. Tall Stocked Bookshelves along rear & left walls
    const buildBookshelf = (bx0, bz0, bx1, bz1, alongX) => {
      vox.box(bx0, 0, bz0, bx1, 19, bz1, "woodDark");
      const bookCols = ["crimson", "gold", "teal", "cream", "indigo", "terracotta", "leaf"];
      for (let sy = 2; sy <= 15; sy += 4) {
        if (alongX) {
          vox.box(bx0 + 1, sy, bz0 + 1, bx1 - 1, sy + 3, bz1, (x, _y, _z) => bookCols[Math.abs(x + sy) % bookCols.length]);
        } else {
          vox.box(bx0 + 1, sy, bz0 + 1, bx1, sy + 3, bz1 - 1, (_x, _y, z) => bookCols[Math.abs(z + sy) % bookCols.length]);
        }
      }
      boxObstacles.push({
        minX: bx0 * s - 0.06,
        maxX: bx1 * s + 0.06,
        minZ: bz0 * s - 0.06,
        maxZ: bz1 * s + 0.06,
      });
    };
    buildBookshelf(-27, -33, 4, -27, true);
    buildBookshelf(-33, -25, -27, 4, false);

    // B. Oak Checkout Counter + Brass Service Bell at right-rear (gx = 10..26, gz = -20..-13)
    vox.box(10, 0, -20, 26, 6, -13, pal.wainscot);
    vox.box(9, 6, -21, 27, 7, -12, "oak");
    // Stack of books & register
    fineVox.box(38, 14, -36, 46, 19, -30, "brass");
    fineVox.box(22, 14, -34, 28, 17, -28, "teal");
    boxObstacles.push({ minX: 1.44, maxX: 4.35, minZ: -3.4, maxZ: -1.9 });

    const bellVox = new Vox(1627);
    bellVox.box(-2, 0, -2, 2, 1, 2, "woodDark");
    bellVox.cone(0, 1, 3, 0, 1.8, 0.6, "gold", 0.55);
    const bellMesh = registerMesh(
      buildVoxelMesh(bellVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    bellMesh.position.set(16 * s, 7 * s, -15 * s);
    group.add(bellMesh);
    let bellBounce = 0;

    hotspots.push({
      id: "ring_bell",
      kind: "interior_prop",
      label: "Ring Bell",
      x: 16 * s,
      y: 1.2,
      z: -15 * s,
      onTrigger: () => {
        bellBounce = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      if (bellBounce > 0) {
        bellBounce = Math.max(0, bellBounce - dt * 2.6);
        bellMesh.position.y = 7 * s + Math.abs(Math.sin(t * 24)) * 0.09 * bellBounce;
        bellMesh.rotation.z = Math.sin(t * 32) * 0.22 * bellBounce;
      } else {
        bellMesh.position.y = 7 * s;
        bellMesh.rotation.z = 0;
      }
    });

    // C. Reading Nook Tea Table & Plush Armchairs on the rug
    vox.box(-6, 0, 4, -2, 3, 8, "oak");
    fineVox.box(-10, 6, 10, -6, 8, 14, "cream");
    circleObstacles.push({ x: -4 * s, z: 6 * s, r: 0.48 });

    // Left armchair facing +X (yaw = -Math.PI/2) & Right armchair facing -X (yaw = +Math.PI/2)
    vox.roundedBox(-14, 0, 3, -9, 4, 9, 1.0, pal.accent);
    vox.box(-14, 4, 3, -12, 8, 9, pal.accent);
    circleObstacles.push({ x: -11.5 * s, z: 6 * s, r: 0.48 });
    registerSeatHotspot("armchair_l", -11 * s, 6 * s, -Math.PI / 2, -11 * s, 13 * s);

    vox.roundedBox(1, 0, 3, 6, 4, 9, 1.0, "#cc7a57");
    vox.box(4, 4, 3, 6, 8, 9, "#cc7a57");
    circleObstacles.push({ x: 3.5 * s, z: 6 * s, r: 0.48 });
    registerSeatHotspot("armchair_r", 3 * s, 6 * s, Math.PI / 2, 3 * s, 13 * s);

    addPottedPlant(vox, 27, 23);
  } else if (theme === "civic_station") {
    // A. 4 Fluted Marble Columns
    for (const [cx, cz] of [
      [-20, -16],
      [20, -16],
      [-20, 10],
      [20, 10],
    ]) {
      vox.box(cx - 2, 0, cz - 2, cx + 3, 2, cz + 3, "stone");
      vox.cylinderAxis("y", cx + 0.5, cz + 0.5, 2, 26, 2.1, "marble");
      vox.box(cx - 2, 25, cz - 2, cx + 3, 27, cz + 3, "limestone");
      circleObstacles.push({ x: (cx + 0.5) * s, z: (cz + 0.5) * s, r: 0.48 });
    }

    // B. Rear Departure Board & Ticket Counter (gx = -14..14, gz = -29..-21)
    vox.box(-15, 11, -33, 15, 22, -31, "charcoal");
    for (let row = 13; row <= 19; row += 2) {
      fineVox.box(-24, row * 2, -62, -6, row * 2 + 1, -61, "amber", 1.25);
      fineVox.box(2, row * 2, -62, 18, row * 2 + 1, -61, "screenGreen", 1.25);
    }
    vox.box(-14, 0, -26, 14, 6, -20, pal.wainscot);
    vox.box(-15, 6, -27, 15, 7, -19, "marble");
    boxObstacles.push({ minX: -2.45, maxX: 2.45, minZ: -4.4, maxZ: -3.0 });

    // Station Brass Bell on ticket counter
    const stBellVox = new Vox(1633);
    stBellVox.cone(0, 0, 3, 0, 2.0, 0.6, "gold", 0.65);
    const stBellMesh = registerMesh(
      buildVoxelMesh(stBellVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    stBellMesh.position.set(8 * s, 7 * s, -21 * s);
    group.add(stBellMesh);
    let stBellRing = 0;

    hotspots.push({
      id: "station_bell",
      kind: "interior_prop",
      label: "Ring Bell",
      x: 8 * s,
      y: 1.2,
      z: -20 * s,
      onTrigger: () => {
        stBellRing = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      if (stBellRing > 0) {
        stBellRing = Math.max(0, stBellRing - dt * 2.5);
        stBellMesh.rotation.z = Math.sin(t * 28) * 0.28 * stBellRing;
      } else {
        stBellMesh.rotation.z = 0;
      }
    });

    // C. Central Emblem Pedestal + Two Wooden Waiting Benches
    vox.cylinderAxis("y", 0, -4, 0, 5, 3.2, "limestone");
    vox.sphere(0, 7, -4, 1.8, 1.8, 1.8, "gold", 0.6);
    circleObstacles.push({ x: 0, z: -4 * s, r: 0.6 });

    // Left & Right wooden benches
    vox.box(-16, 0, -6, -12, 3, 4, "oak");
    vox.box(-16, 3, -6, -15, 7, 4, "woodDark");
    boxObstacles.push({ minX: -2.62, maxX: -1.88, minZ: -1.0, maxZ: 0.68 });
    registerSeatHotspot("bench_west", -13.5 * s, -1 * s, -Math.PI / 2, -8.5 * s, -1 * s);

    vox.box(12, 0, -6, 16, 3, 4, "oak");
    vox.box(15, 3, -6, 16, 7, 4, "woodDark");
    boxObstacles.push({ minX: 1.88, maxX: 2.62, minZ: -1.0, maxZ: 0.68 });
    registerSeatHotspot("bench_east", 13.5 * s, -1 * s, Math.PI / 2, 8.5 * s, -1 * s);
  } else if (theme === "gallery_dome") {
    // A. Framed Voxel Mural Canvases on Rear & Side Walls
    vox.box(-12, 10, -33, 12, 22, -32, "woodDark");
    vox.box(-11, 11, -32, 11, 21, -31, (x, y) => {
      if (y < 14) return "teal";
      if (Math.hypot(x - 4, y - 18) < 2.6) return "gold";
      return y < 17 ? "sky" : "indigo";
    });

    // B. Three Gallery Plinths + Kinetic Central Sculpture
    for (const [px, pz, col] of [
      [-18, -12, "#df5246"],
      [18, -12, "#5ef28c"],
    ]) {
      vox.box(px - 3, 0, pz - 3, px + 3, 6, pz + 3, "marble");
      vox.ringAxis("z", px, 9, pz - 1, pz + 1, 2.8, 1.3, col, 0.55);
      circleObstacles.push({ x: px * s, z: pz * s, r: 0.65 });
    }

    vox.cylinderAxis("y", 0, -10, 0, 6, 4.2, "marble");
    circleObstacles.push({ x: 0, z: -10 * s, r: 0.78 });

    const sculpVox = new Vox(1641);
    sculpVox.ringAxis("x", 0, 0, -2, 2, 4.2, 2.6, "gold", 0.95);
    sculpVox.ringAxis("z", 0, 0, -2, 2, 3.0, 1.6, "#4ce8e0", 1.25);
    const sculpMesh = registerMesh(
      buildVoxelMesh(sculpVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    sculpMesh.position.set(0, 9.8 * s, -10 * s);
    group.add(sculpMesh);
    let spinBoost = 0;

    hotspots.push({
      id: "spin_sculpture",
      kind: "interior_prop",
      label: "Spin Sculpture",
      x: 0,
      y: 1.35,
      z: -10 * s,
      onTrigger: () => {
        spinBoost = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      spinBoost = Math.max(0, spinBoost - dt * 0.4);
      sculpMesh.rotation.y += dt * (0.9 + spinBoost * 5.8);
      sculpMesh.rotation.x = Math.sin(t * 1.4) * 0.25;
      sculpMesh.position.y = 9.8 * s + Math.sin(t * 2.4) * 0.06;
    });

    // C. Gallery Viewing Bench at (0, +1.35m) facing -Z
    vox.box(-9, 0, 7, 9, 3, 11, "oak");
    boxObstacles.push({ minX: -1.48, maxX: 1.48, minZ: 1.08, maxZ: 1.8 });
    registerSeatHotspot("gallery_bench", 0, 8.8 * s, 0, 0, 15.5 * s);
  } else {
    // Default `cottage_manor`: Stone Fireplace w/ Hearth, Plush Sofa, Coffee Table, Bookcase, Plant
    // A. Stone Fireplace on Rear Wall (gx = -10..10, gz = -33..-22)
    vox.box(-10, 0, -33, 10, 12, -22, "stone");
    vox.box(-11, 12, -33, 11, 13, -21, "oak"); // Mantelpiece
    vox.box(-7, 13, -33, 7, 28, -25, "stone");
    vox.clear(-6, 1, -28, 6, 9, -21);
    vox.box(-5, 1, -27, 5, 2, -23, "woodDark");
    boxObstacles.push({ minX: -1.72, maxX: 1.72, minZ: -5.2, maxZ: -3.42 });

    const hearthVox = new Vox(1651);
    hearthVox.box(-5, 0, -3, 5, 3, 3, "fire", 1.55);
    hearthVox.box(-3, 2, -2, 3, 6, 2, "amber", 1.7);
    const hearthMesh = registerMesh(
      buildVoxelMesh(hearthVox, { scale: sf, castShadow: false, depthLayer: 3 }),
    );
    hearthMesh.position.set(0, 2.1 * s, -24.5 * s);
    group.add(hearthMesh);
    accentLight.color.setHex(0xff8c3b);
    accentLight.position.set(0, 1.15, -3.5);

    let hearthStoke = 0;
    hotspots.push({
      id: "stoke_hearth",
      kind: "interior_prop",
      label: "Stoke Hearth",
      x: 0,
      y: 0.95,
      z: -3.5,
      onTrigger: () => {
        hearthStoke = 1.0;
      },
    });
    animHooks.push((dt, t) => {
      hearthStoke = Math.max(0, hearthStoke - dt * 0.42);
      const fl = 1 + Math.sin(t * 10.5) * 0.15 + Math.cos(t * 16.3) * 0.08 + hearthStoke * 0.45;
      hearthMesh.scale.set(1 + hearthStoke * 0.14, fl, 1);
      accentLight.intensity = (lampsLit ? 1.55 : 2.05) + Math.sin(t * 9.8) * 0.25 + hearthStoke * 1.4;
    });

    // B. Low Oak Coffee Table at (0, -2.0m) + Plush Sofa at (0, -0.45m) facing -Z
    vox.box(-6, 0, -14, 6, 3, -10, "oak");
    fineVox.box(-4, 6, -25, 0, 8, -21, "cream");
    fineVox.box(3, 6, -25, 6, 9, -22, "terracotta");
    boxObstacles.push({ minX: -1.0, maxX: 1.0, minZ: -2.28, maxZ: -1.56 });

    vox.roundedBox(-10, 0, -5, 10, 4, 1, 1.0, pal.accent);
    vox.box(-10, 4, -1, 10, 8, 1, pal.accent);
    vox.box(-10, 3, -5, -8, 6, 1, pal.accent);
    vox.box(8, 3, -5, 10, 6, 1, pal.accent);
    boxObstacles.push({ minX: -1.64, maxX: 1.64, minZ: -0.82, maxZ: 0.2 });
    registerSeatHotspot("cottage_sofa", 0, -2.5 * s, 0, 0, 6.5 * s);

    // Wingback armchair on left facing fireplace
    vox.roundedBox(-18, 0, -14, -13, 4, -8, 1.0, "#d9a74a");
    vox.box(-18, 4, -14, -16, 8, -8, "#d9a74a");
    circleObstacles.push({ x: -15.5 * s, z: -11 * s, r: 0.48 });
    registerSeatHotspot("cottage_chair", -15 * s, -11 * s, -1.05, -14 * s, -4 * s);

    // Right-wall Bookcase + Potted Plant
    vox.box(27, 0, -20, 33, 18, -4, "woodDark");
    for (let sy = 2; sy <= 14; sy += 4) {
      vox.box(27, sy, -19, 32, sy + 3, -5, (_x, _y, z) => (z % 2 === 0 ? "teal" : "gold"));
    }
    boxObstacles.push({ minX: 4.25, maxX: 5.2, minZ: -3.25, maxZ: -0.6 });
    addPottedPlant(vox, -27, 23);
  }

  // ── 5. Interactive Floor Lamp Stand (`Toggle Lamp`) ─────────────────────────
  const lxG = Math.round(lampSwitchX / s);
  const lzG = Math.round(lampSwitchZ / s);
  vox.box(lxG - 1, 0, lzG - 1, lxG + 2, 1, lzG + 2, "brass");
  vox.box(lxG, 1, lzG, lxG + 1, 10, lzG + 1, "iron");
  circleObstacles.push({ x: (lxG + 0.5) * s, z: (lzG + 0.5) * s, r: 0.3 });

  const lampShadeVox = new Vox(1663);
  lampShadeVox.cone(0, 0, 4, 0, 2.8, 1.4, "warmGlow", 1.55);
  const lampShadeMesh = registerMesh(
    buildVoxelMesh(lampShadeVox, { scale: sf, castShadow: false, depthLayer: 3 }),
  );
  lampShadeMesh.position.set((lxG + 0.5) * s, 9.8 * s, (lzG + 0.5) * s);
  group.add(lampShadeMesh);

  hotspots.push({
    id: "toggle_lamp",
    kind: "interior_prop",
    label: "Toggle Lamp",
    x: (lxG + 0.5) * s,
    y: 1.25,
    z: (lzG + 0.5) * s,
    onTrigger: () => {
      lampsLit = !lampsLit;
      mainLight.intensity = lampsLit ? 2.35 : 0.42;
      lampShadeMesh.scale.setScalar(lampsLit ? 1.0 : 0.86);
      for (const b of pendantBulbs) b.visible = lampsLit;
    },
  });

  // Compile structural shell + fine props into 2 static voxel draw calls
  if (vox.size > 0) {
    const shellMesh = registerMesh(
      buildVoxelMesh(vox, {
        scale: s,
        castShadow: false,
        receiveShadow: false,
        depthLayer: 0,
      }),
    );
    shellMesh.matrixAutoUpdate = false;
    shellMesh.updateMatrix();
    group.add(shellMesh);
  }
  if (fineVox.size > 0) {
    const fineMesh = registerMesh(
      buildVoxelMesh(fineVox, {
        scale: sf,
        castShadow: false,
        receiveShadow: false,
        depthLayer: 2,
      }),
    );
    fineMesh.matrixAutoUpdate = false;
    fineMesh.updateMatrix();
    group.add(fineMesh);
  }

  return {
    roomId: creation.id,
    theme,
    sig: `${creation.id}:${creation.name || ""}:${Object.values(creation.blueprint?.palette || {}).join(",")}`,
    group,
    boxObstacles,
    circleObstacles,
    hotspots,
    step(dt, t) {
      for (let i = 0; i < animHooks.length; i++) {
        animHooks[i](dt, t);
      }
    },
    dispose() {
      for (const geo of disposableGeos) geo.dispose();
      for (const mat of disposableMats) mat.dispose();
    },
  };
}

// ─── Export 4: Main Interiors, Transit & Contextual Interaction System ───────
export function createInteriorAndTransitSystem({
  scene,
  getCreationEntities,
  getWorld,
  resolveExteriorWalkPosition,
  isOwner,
  onOpenOwnerPanel,
} = {}) {
  const safeResolveExterior =
    typeof resolveExteriorWalkPosition === "function"
      ? resolveExteriorWalkPosition
      : (x, z) => [x, z];
  const checkIsOwner = () => Boolean(typeof isOwner === "function" ? isOwner() : false);

  // Root container at (0, 520, 0) — strictly hidden when outdoors so 0 lights/meshes run outside!
  const interiorGroup = new THREE.Group();
  interiorGroup.name = "pocket-interior-sanctuary";
  interiorGroup.position.set(INTERIOR_ORIGIN.x, INTERIOR_ORIGIN.y, INTERIOR_ORIGIN.z);
  interiorGroup.visible = false;
  scene?.add?.(interiorGroup);

  // Subtle physical 3D Doorstep Mats outside enterable buildings (1 shared geometry, 0 shadow cost)
  const doorwayBeaconsGroup = new THREE.Group();
  doorwayBeaconsGroup.name = "building-doorway-mats";
  scene?.add?.(doorwayBeaconsGroup);
  const doorMatGeo = buildDoorstepMatPrototype();
  let lastDoorBeaconSig = "";
  let doorSyncCooldown = 0;

  // LRU cache of up to 6 compiled rooms
  const roomCache = new Map(); // roomId -> compiledRoom
  let activeRoom = null;
  let activeCreation = null;
  let savedExteriorPose = null;

  // Active transit riding state & seating state
  let ridingState = null; // { rideId, seat, vehicleName, prevHeadingYaw, deltaYaw }
  let seatState = null; // { id, x, y, z, eyeY, yaw, isInterior, standX, standZ }
  let lastSimTime = 0;

  const interactiveRaycaster = new THREE.Raycaster();
  interactiveRaycaster.layers.set(INTERACTIVE_HIT_LAYER);
  const tmpRayOrigin = new THREE.Vector3();
  const tmpRayDir = new THREE.Vector3();

  function iterEntities() {
    const src = getCreationEntities?.();
    if (!src) return [];
    if (src instanceof Map) return src.values();
    if (Array.isArray(src)) return src;
    if (typeof src[Symbol.iterator] === "function") return src;
    return Object.values(src);
  }

  function findEntityById(id) {
    if (!id) return null;
    const src = getCreationEntities?.();
    if (!src) return null;
    if (src instanceof Map) return src.get(id) || null;
    if (Array.isArray(src)) return src.find((e) => e?.id === id) || null;
    return src[id] || null;
  }

  function parseRideId(rawRideId) {
    const str = String(rawRideId || "").trim();
    if (!str) return null;
    const isSecondary = str.endsWith("#sec") || str.endsWith("#tram");
    const baseId = isSecondary ? str.replace(/#(?:sec|tram)$/, "") : str;
    const canonicalRideId = isSecondary ? `${baseId}#sec` : baseId;
    const ent = findEntityById(baseId);
    if (!ent || ent.data?.behavior?.type !== "vehicle_route") return null;
    if (isSecondary && !ent.secondaryVehicle) return null;
    return {
      canonicalRideId,
      baseId,
      isSecondary,
      ent,
      veh: isSecondary ? ent.secondaryVehicle : ent,
    };
  }

  function syncDoorstepBeacons() {
    if (activeRoom) {
      doorwayBeaconsGroup.visible = false;
      return;
    }
    doorwayBeaconsGroup.visible = true;
    const enterable = [];
    let sig = "";
    for (const ent of iterEntities()) {
      if (!ent?.data || !canEnterCreation(ent.data)) continue;
      enterable.push(ent);
      sig += `${ent.id}:${Math.round((ent.x || 0) * 10)}:${Math.round((ent.z || 0) * 10)}:${Math.round((ent.yaw || 0) * 20)}|`;
    }
    if (sig === lastDoorBeaconSig) return;
    lastDoorBeaconSig = sig;

    while (doorwayBeaconsGroup.children.length) {
      doorwayBeaconsGroup.remove(doorwayBeaconsGroup.children[0]);
    }
    const sharedLayer3Mat = getVoxelMaterialForLayer(3);

    for (const ent of enterable) {
      const trig = getBuildingDoorwayTrigger(ent);
      if (!trig) continue;
      const m = new THREE.Mesh(doorMatGeo, sharedLayer3Mat);
      m.castShadow = false;
      m.receiveShadow = true;
      const frontX = Math.sin(trig.buildingYaw);
      const frontZ = Math.cos(trig.buildingYaw);
      const matDist = trig.footprintRadius + 0.42;
      m.position.set(ent.x + frontX * matDist, 0.014, ent.z + frontZ * matDist);
      m.rotation.y = trig.buildingYaw;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      doorwayBeaconsGroup.add(m);
    }
  }

  function getOrBuildRoom(creation) {
    const id = creation.id;
    const nextSig = `${id}:${creation.name || ""}:${Object.values(creation.blueprint?.palette || {}).join(",")}`;
    let existing = roomCache.get(id);
    if (existing && existing.sig === nextSig) {
      // Refresh LRU position
      roomCache.delete(id);
      roomCache.set(id, existing);
      return existing;
    }
    if (existing) {
      interiorGroup.remove(existing.group);
      existing.dispose();
      roomCache.delete(id);
    }

    const built = buildProceduralRoom(creation, { onOpenOwnerPanel });
    built.group.visible = false;
    interiorGroup.add(built.group);
    roomCache.set(id, built);

    while (roomCache.size > MAX_CACHED_ROOMS) {
      let evictedId = null;
      for (const candidateId of roomCache.keys()) {
        if (candidateId !== activeRoom?.roomId) {
          evictedId = candidateId;
          break;
        }
      }
      if (!evictedId) break;
      const stale = roomCache.get(evictedId);
      roomCache.delete(evictedId);
      if (stale) {
        interiorGroup.remove(stale.group);
        stale.dispose();
      }
    }
    return built;
  }

  // ── A. Procedural Voxel Building Interiors API ─────────────────────────────
  function enterBuilding(creationId, fallbackExteriorPose = null) {
    const ent = findEntityById(creationId);
    const creation =
      ent?.data ||
      (getWorld?.()?.creations || []).find((c) => c.id === creationId) ||
      null;
    if (!creation || !canEnterCreation(creation)) {
      return { ok: false, roomId: null, spawnLocal: null, creation: null };
    }

    // Clear riding or sitting before entering
    ridingState = null;
    seatState = null;

    const trig = getBuildingDoorwayTrigger(ent || creation);
    if (trig) {
      const [ex, ez] = safeResolveExterior(trig.exitX, trig.exitZ);
      savedExteriorPose = {
        x: ex,
        z: ez,
        yaw: trig.exitYaw,
        pitch: -0.02,
      };
    } else if (fallbackExteriorPose && Number.isFinite(fallbackExteriorPose.x)) {
      savedExteriorPose = {
        x: fallbackExteriorPose.x,
        z: fallbackExteriorPose.z,
        yaw: fallbackExteriorPose.yaw || 0,
        pitch: -0.02,
      };
    }

    if (activeRoom) {
      activeRoom.group.visible = false;
    }
    const room = getOrBuildRoom(creation);
    activeRoom = room;
    activeCreation = creation;
    room.group.visible = true;
    interiorGroup.visible = true;
    doorwayBeaconsGroup.visible = false;


    cityAudio.playSfx("door");
    const spawnLocal = {
      x: 0,
      y: 0,
      z: creation.architecture === "urban" ? 4.28 : 3.85,
      yaw: 0,
      pitch: creation.architecture === "urban" ? -0.09 : -0.03,
    };
    return {
      ok: true,
      roomId: creation.id,
      spawnLocal,
      creation,
    };
  }

  function exitBuilding() {
    if (!activeRoom) {
      return { ok: false, exteriorPose: null };
    }
    const exitingId = activeRoom.roomId;
    activeRoom.group.visible = false;
    activeRoom = null;
    activeCreation = null;
    interiorGroup.visible = false;
    doorwayBeaconsGroup.visible = true;
    if (seatState?.isInterior) {
      seatState = null;
    }

    let exteriorPose = savedExteriorPose || { x: 0, z: 8, yaw: 0, pitch: -0.02 };
    const liveEnt = findEntityById(exitingId);
    if (liveEnt) {
      const trig = getBuildingDoorwayTrigger(liveEnt);
      if (trig) {
        const [ex, ez] = safeResolveExterior(trig.exitX, trig.exitZ);
        exteriorPose = {
          x: ex,
          z: ez,
          yaw: trig.exitYaw,
          pitch: -0.02,
        };
      }
    }

    cityAudio.playSfx("door");
    return { ok: true, exteriorPose };
  }

  function isInside() {
    return Boolean(activeRoom);
  }

  function getCurrentRoomId() {
    return activeRoom ? activeRoom.roomId : null;
  }

  function getCurrentCreation() {
    return activeCreation || null;
  }

  /**
   * Local floor height inside active rooms (`localY = 0` relative to `INTERIOR_ORIGIN.y = 520`).
   * World Y of the interior floor is `INTERIOR_ORIGIN.y + getInteriorFloorHeight(localX, localZ)`.
   */
  function getInteriorFloorHeight(_localX = 0, _localZ = 0) {
    return 0;
  }

  function resolveInteriorWalkPosition(localX, localZ) {
    let x = Number(localX) || 0;
    let z = Number(localZ) || 0;
    if (!activeRoom) {
      return [
        Math.max(-ROOM_HALF_WALK, Math.min(ROOM_HALF_WALK, x)),
        Math.max(-ROOM_HALF_WALK, Math.min(ROOM_HALF_WALK, z)),
      ];
    }

    const secretPassable = Boolean(activeRoom.hasSecretRoom && activeRoom.secretDoorOpen && checkIsOwner());

    const clampToRoomShape = () => {
      if (secretPassable && z < -ROOM_HALF_WALK + 0.15) {
        // Inside doorway passage or hidden Secret Owner Control Room (-5.15..-8.2)
        if (z > -5.35) {
          x = Math.max(-1.05, Math.min(1.05, x));
        } else {
          x = Math.max(-2.95, Math.min(2.95, x));
        }
        z = Math.max(-8.15, Math.min(ROOM_HALF_WALK, z));
      } else {
        x = Math.max(-ROOM_HALF_WALK, Math.min(ROOM_HALF_WALK, x));
        z = Math.max(-ROOM_HALF_WALK, Math.min(ROOM_HALF_WALK, z));
        // Circular ger wall clamp for authentic Mongolian ger rooms
        if (activeRoom.theme === "mongolian_ger") {
          const maxR = 4.68;
          const r = Math.hypot(x, z);
          if (r > maxR && !(secretPassable && z < -4.2 && Math.abs(x) < 1.05)) {
            x = (x / r) * maxR;
            z = (z / r) * maxR;
          }
        }
      }
    };

    clampToRoomShape();

    const pr = PLAYER_INTERIOR_RADIUS;
    for (let pass = 0; pass < 2; pass++) {
      for (const c of activeRoom.circleObstacles) {
        const minR = c.r + pr;
        const dx = x - c.x;
        const dz = z - c.z;
        const d = Math.hypot(dx, dz);
        if (d < minR) {
          if (d > 1e-4) {
            x = c.x + (dx / d) * minR;
            z = c.z + (dz / d) * minR;
          } else {
            z = c.z + minR;
          }
        }
      }

      for (const b of activeRoom.boxObstacles) {
        if (b.inactive || (b.secretRoomOnly && !secretPassable)) continue;
        const cx = Math.max(b.minX, Math.min(b.maxX, x));
        const cz = Math.max(b.minZ, Math.min(b.maxZ, z));
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d < pr) {
          if (d > 1e-4) {
            x = cx + (dx / d) * pr;
            z = cz + (dz / d) * pr;
          } else {
            const leftPen = x - (b.minX - pr);
            const rightPen = b.maxX + pr - x;
            const backPen = z - (b.minZ - pr);
            const frontPen = b.maxZ + pr - z;
            const minPen = Math.min(leftPen, rightPen, backPen, frontPen);
            if (minPen === frontPen) z = b.maxZ + pr;
            else if (minPen === backPen) z = b.minZ - pr;
            else if (minPen === leftPen) x = b.minX - pr;
            else x = b.maxX + pr;
          }
        }
      }

      clampToRoomShape();
    }

    return [x, z];
  }

  // ── B. Rideable Transit & Vehicles (`vehicle_route`) API ───────────────────
  const vehicleRoofLocalYCache = new WeakMap();
  const tmpLocalBox = new THREE.Box3();
  const tmpMeshBox = new THREE.Box3();
  const tmpRelMat = new THREE.Matrix4();

  function getVehicleRoofLocalY(veh, ent) {
    const vehGroup = veh?.group || null;
    if (vehGroup?.isObject3D) {
      let cachedUnscaledY = vehicleRoofLocalYCache.get(vehGroup);
      if (cachedUnscaledY === undefined) {
        tmpLocalBox.makeEmpty();
        vehGroup.traverse((obj) => {
          if (!obj.isMesh || obj === ent?.feedMesh || !obj.geometry?.attributes?.position) return;
          if (!obj.geometry.boundingBox) {
            obj.geometry.computeBoundingBox();
          }
          if (!obj.geometry.boundingBox || obj.geometry.boundingBox.isEmpty()) return;
          tmpRelMat.identity();
          let cur = obj;
          while (cur && cur !== vehGroup) {
            cur.updateMatrix();
            tmpRelMat.premultiply(cur.matrix);
            cur = cur.parent;
          }
          tmpMeshBox.copy(obj.geometry.boundingBox).applyMatrix4(tmpRelMat);
          tmpLocalBox.union(tmpMeshBox);
        });
        cachedUnscaledY = !tmpLocalBox.isEmpty()
          ? Math.max(0.8, tmpLocalBox.max.y)
          : Math.max(0.8, Number(vehGroup.userData?.topY || ent?.topY || 2.8));
        vehicleRoofLocalYCache.set(vehGroup, cachedUnscaledY);
      }
      const scaleY = Number(vehGroup.scale?.y) > 0.01 ? Number(vehGroup.scale.y) : 1;
      return cachedUnscaledY * scaleY;
    }
    return Math.max(0.8, Number(vehGroup?.userData?.topY || ent?.topY || 2.8));
  }

  function computeVehicleHeadingFpYaw(vehYaw) {
    // Vehicle faces +Z: fwd = (+sin(vehYaw), +cos(vehYaw)).
    // fpCamera faces -Z: fwd = (-sin(camYaw), -cos(camYaw)) => camYaw = wrapPi(vehYaw + Math.PI).
    return wrapPi((Number(vehYaw) || 0) + Math.PI);
  }

  function computePassengerPose(rideId, seat = 0) {
    const resolved = parseRideId(rideId);
    if (!resolved) return null;
    const { canonicalRideId, isSecondary, ent, veh } = resolved;

    const vx = Number(veh.x) || 0;
    const vy = Number(veh.y ?? 0.092);
    const vz = Number(veh.z) || 0;
    const vYaw = Number(veh.yaw) || 0;
    const moveFactor = Number(veh.moveFactor ?? 0);
    const roofLocalY = getVehicleRoofLocalY(veh, ent);

    const fwdX = Math.sin(vYaw);
    const fwdZ = Math.cos(vYaw);
    const rightX = -Math.cos(vYaw);
    const rightZ = Math.sin(vYaw);

    // Open-air roof-deck seating: unobstructed panoramic view in FP & 100% visible in 3P multiplayer
    const sIdx = Math.max(0, Math.min(3, seat | 0));
    const fwdOff = 0.32 - (sIdx % 2) * 0.72;
    const rightOff = sIdx === 0 ? 0 : sIdx === 1 ? -0.26 : sIdx === 2 ? 0.28 : 0.26;

    const px = vx + fwdX * fwdOff + rightX * rightOff;
    const pz = vz + fwdZ * fwdOff + rightZ * rightOff;
    const bob =
      moveFactor > 0.02 ? Math.sin(lastSimTime * 13.0 + sIdx * 0.9) * 0.008 * moveFactor : 0;
    const seatY = vy + roofLocalY + 0.02 + bob;
    const eyeY = seatY + 1.12;
    const headingYaw = computeVehicleHeadingFpYaw(vYaw);
    const vehicleName = resolveVehicleDisplayName(ent, isSecondary);

    const isActiveLocalRide = Boolean(ridingState && ridingState.rideId === canonicalRideId);
    const deltaYaw = isActiveLocalRide ? ridingState.deltaYaw : 0;

    return {
      x: px,
      y: seatY,
      z: pz,
      eyeX: px,
      eyeY,
      eyeZ: pz,
      yaw: headingYaw,
      deltaYaw,
      vehicleName,
    };
  }

  function boardVehicle(rideId, preferredSeat = 0) {
    const resolved = parseRideId(rideId);
    if (!resolved) {
      return { ok: false, rideId: null, seat: 0, vehicleName: null, pose: null };
    }
    if (activeRoom) {
      exitBuilding();
    }
    seatState = null;

    const seat = Math.max(0, Math.min(3, preferredSeat | 0));
    const vehicleName = resolveVehicleDisplayName(resolved.ent, resolved.isSecondary);
    const initialHeading = computeVehicleHeadingFpYaw(resolved.veh.yaw || 0);

    ridingState = {
      rideId: resolved.canonicalRideId,
      seat,
      vehicleName,
      prevHeadingYaw: initialHeading,
      deltaYaw: 0,
    };

    const pose = computePassengerPose(resolved.canonicalRideId, seat);
    return {
      ok: true,
      rideId: resolved.canonicalRideId,
      seat,
      vehicleName,
      pose,
    };
  }

  function hopOffVehicle() {
    if (!ridingState) {
      return { ok: false, exteriorPose: null };
    }
    const prevRide = ridingState;
    ridingState = null;
    seatState = null;

    const resolved = parseRideId(prevRide.rideId);
    if (!resolved) {
      const [fx, fz] = safeResolveExterior(0, 8);
      return { ok: true, exteriorPose: { x: fx, y: 0, z: fz, yaw: 0, pitch: -0.02 } };
    }

    const { veh } = resolved;
    const vx = Number(veh.x) || 0;
    const vz = Number(veh.z) || 0;
    const vYaw = Number(veh.yaw) || 0;
    const rightX = -Math.cos(vYaw);
    const rightZ = Math.sin(vYaw);
    const fwdX = Math.sin(vYaw);
    const fwdZ = Math.cos(vYaw);

    // Test curb-side and opposite-side candidates; pick cleanest sidewalk spot clear of traffic & obstacles
    let bestSpot = null;
    let bestPenalty = Infinity;
    for (const side of [1, -1]) {
      for (const dist of [2.85, 3.45, 4.1]) {
        const rawX = vx + rightX * side * dist + fwdX * 0.35;
        const rawZ = vz + rightZ * side * dist + fwdZ * 0.35;
        const [rx, rz] = safeResolveExterior(rawX, rawZ);
        const pushPenalty = Math.hypot(rx - rawX, rz - rawZ);
        const vehClear = Math.hypot(rx - vx, rz - vz);
        const penalty = pushPenalty * 3.0 + (vehClear < 2.4 ? (2.4 - vehClear) * 8.0 : 0) + (side < 0 ? 0.35 : 0);
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestSpot = [rx, rz];
        }
      }
    }

    const [outX, outZ] = bestSpot || safeResolveExterior(vx + rightX * 3.0, vz + rightZ * 3.0);
    const lookYaw = computeVehicleHeadingFpYaw(vYaw);

    return {
      ok: true,
      exteriorPose: {
        x: outX,
        y: 0,
        z: outZ,
        yaw: lookYaw,
        pitch: -0.02,
      },
    };
  }

  function isRiding() {
    if (ridingState && !parseRideId(ridingState.rideId)) {
      ridingState = null;
      return false;
    }
    return Boolean(ridingState);
  }

  function getRidingState() {
    if (!isRiding()) return null;
    return {
      rideId: ridingState.rideId,
      seat: ridingState.seat,
      vehicleName: ridingState.vehicleName,
    };
  }

  // ── C. Seating State (Interior Chairs + Outdoor Benches) API ───────────────
  function sitAt(seatTarget) {
    if (!seatTarget || !Number.isFinite(seatTarget.x) || !Number.isFinite(seatTarget.z)) {
      return { ok: false, pose: null };
    }
    ridingState = null;
    const isInterior = Boolean(seatTarget.isInterior);
    const sx = Number(seatTarget.x);
    const sy = Number(seatTarget.y) || 0;
    const sz = Number(seatTarget.z);
    const eyeY = Number.isFinite(seatTarget.eyeY) ? Number(seatTarget.eyeY) : sy + SEAT_EYE_OFFSET;
    const yaw = Number(seatTarget.yaw) || 0;

    seatState = {
      id: seatTarget.id || "seat",
      x: sx,
      y: sy,
      z: sz,
      eyeY,
      yaw,
      isInterior,
      standX: Number.isFinite(seatTarget.standX) ? seatTarget.standX : sx - Math.sin(yaw) * 0.85,
      standZ: Number.isFinite(seatTarget.standZ) ? seatTarget.standZ : sz - Math.cos(yaw) * 0.85,
    };
    return { ok: true, pose: getSeatPose() };
  }

  function standUp() {
    if (!seatState) return { ok: false, pose: null };
    const prev = seatState;
    seatState = null;

    let sx = prev.standX;
    let sz = prev.standZ;
    if (prev.isInterior) {
      [sx, sz] = resolveInteriorWalkPosition(sx, sz);
    } else {
      [sx, sz] = safeResolveExterior(sx, sz);
    }
    return {
      ok: true,
      pose: {
        x: sx,
        y: 0,
        z: sz,
        eyeY: FP_DEFAULT_EYE_HEIGHT,
        yaw: prev.yaw,
        isInterior: prev.isInterior,
      },
    };
  }

  function isSitting() {
    return Boolean(seatState);
  }

  function getSeatPose() {
    if (!seatState) return null;
    const { x, y, z, eyeY, yaw, isInterior } = seatState;
    return {
      x,
      y,
      z,
      eyeY,
      yaw,
      isInterior,
      worldX: isInterior ? INTERIOR_ORIGIN.x + x : x,
      worldY: isInterior ? INTERIOR_ORIGIN.y + y : y,
      worldZ: isInterior ? INTERIOR_ORIGIN.z + z : z,
      worldEyeY: isInterior ? INTERIOR_ORIGIN.y + eyeY : eyeY,
    };
  }

  function handleMovementWake(moveInputMag = 0, isJumping = false) {
    if (seatState && (Math.abs(moveInputMag) > 0.08 || isJumping)) {
      return standUp();
    }
    return null;
  }

  // ── Outdoor Prop Seat & Interactive Contraption Helpers ────────────────────
  function buildOutdoorPropSeatTarget(prop) {
    const px = Number(prop.x) || 0;
    const pz = Number(prop.z) || 0;
    const pyaw = Number(prop.yaw) || 0;
    // In villagers.js, both `bench` and `bus_stop` have backrests on -Z and face local +Z
    const frontX = Math.sin(pyaw);
    const frontZ = Math.cos(pyaw);
    const seatForward = prop.kind === "bus_stop" ? 0.06 : 0.1;
    const sx = px + frontX * seatForward;
    const sz = pz + frontZ * seatForward;
    const seatYaw = wrapPi(pyaw + Math.PI);
    const [standX, standZ] = safeResolveExterior(px + frontX * 1.05, pz + frontZ * 1.05);
    return {
      id: prop.id || `prop-${prop.kind}`,
      x: sx,
      y: 0.16,
      z: sz,
      eyeY: 0.16 + SEAT_EYE_OFFSET,
      yaw: seatYaw,
      isInterior: false,
      standX,
      standZ,
    };
  }

  function triggerOutdoorInteractiveEntity(ent, wx, wy, wz, yaw, pitch) {
    if (!ent?.interactive?.trigger) return null;
    // 1. Try precision crosshair raycast against `ent.interactive.hitMeshes` first
    if (ent.interactive.hitMeshes?.length) {
      const cp = Math.cos(pitch);
      tmpRayOrigin.set(wx, wy, wz);
      tmpRayDir.set(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp).normalize();
      interactiveRaycaster.set(tmpRayOrigin, tmpRayDir);
      interactiveRaycaster.far = 9.0;
      const hits = interactiveRaycaster.intersectObjects(ent.interactive.hitMeshes, false);
      if (hits.length > 0 && hits[0].object?.userData?.interactiveAction) {
        const res = ent.interactive.trigger(hits[0].object.userData.interactiveAction);
        if (res !== undefined) return res;
      }
    }

    // 2. Smart walk-up fallback per mini-game / contraption kind
    const kind = ent.interactive.kind;
    if (kind === "tic_tac_toe") {
      for (const cell of [4, 0, 2, 6, 8, 1, 3, 5, 7]) {
        const msg = ent.interactive.trigger({ cell });
        if (msg !== null) return msg;
      }
      return null;
    }
    if (kind === "connect_four") {
      for (const col of [3, 2, 4, 1, 5, 0, 6]) {
        const msg = ent.interactive.trigger({ col });
        if (msg !== null) return msg;
      }
      return null;
    }
    if (kind === "whack_a_mole") {
      return ent.interactive.trigger({ hole: Math.floor(Math.random() * 9) });
    }
    if (kind === "floor_piano") {
      return ent.interactive.trigger({ riff: true });
    }
    if (kind === "simon_synth") {
      return ent.interactive.trigger({ pad: 0 });
    }
    if (kind === "lights_out") {
      return ent.interactive.trigger({ rune: 4 });
    }
    if (kind === "basketball_hoop") {
      return ent.interactive.trigger({ spot: 1 });
    }
    return ent.interactive.trigger({});
  }

  // ── D. Contextual Interaction Target Scanner ───────────────────────────────
  function findBestInteractionTarget({
    fpActive = false,
    localX,
    localY,
    localZ,
    worldX = 0,
    worldY = FP_DEFAULT_EYE_HEIGHT,
    worldZ = 0,
    yaw = 0,
    pitch = 0,
  } = {}) {
    // Priority 1: Currently riding a vehicle
    if (isRiding()) {
      const activeRideId = ridingState.rideId;
      return {
        kind: "hop_off",
        id: activeRideId,
        label: "Hop off",
        keyHint: "E",
        execute: () => hopOffVehicle(),
      };
    }

    // Priority 2: Currently sitting
    if (isSitting()) {
      return {
        kind: "stand_up",
        id: seatState.id || "seat",
        label: "Stand up",
        keyHint: "E",
        execute: () => standUp(),
      };
    }

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const cosP = Math.cos(pitch);
    const look3X = fwdX * cosP;
    const look3Y = Math.sin(pitch);
    const look3Z = fwdZ * cosP;

    // Priority 3: Inside a procedural building interior
    if (activeRoom) {
      const lx = Number.isFinite(localX) ? localX : worldX - INTERIOR_ORIGIN.x;
      const ly = Number.isFinite(localY) ? localY : worldY - INTERIOR_ORIGIN.y;
      const lz = Number.isFinite(localZ) ? localZ : worldZ - INTERIOR_ORIGIN.z;
      const eyeLocalY = ly > 0.4 ? ly : FP_DEFAULT_EYE_HEIGHT;

      let best = null;
      let bestScore = Infinity;

      // Check Front Exit Door at (0, 1.35, 5.05), welcome mat centered around z = 4.65
      {
        const dx = 0 - lx;
        const dz = 5.05 - lz;
        const d2 = Math.hypot(dx, dz);
        const dot2 = d2 > 1e-4 ? (dx * fwdX + dz * fwdZ) / d2 : 1;
        if ((d2 < 1.55 && dot2 > -0.25) || (d2 < 3.0 && dot2 > 0.45) || d2 < 0.95) {
          const score = d2 * (1.25 - 0.5 * Math.max(0, dot2));
          bestScore = score;
          best = {
            kind: "exit_building",
            id: activeRoom.roomId,
            label: "Гадагш гарах",
            keyHint: "E",
            execute: () => exitBuilding(),
          };
        }
      }

      // Check interactive room hotspots (seats + animated theme props + owner-gated secret bookshelf)
      const ownerAllowed = checkIsOwner();
      for (const hs of activeRoom.hotspots) {
        if (hs.ownerOnly && !ownerAllowed) continue;
        if (hs.visitorOnly && ownerAllowed) continue;
        if (hs.keeperRoomOnly && lz > -5.55) continue;
        if (hs.requireSecretOpen && !activeRoom.secretDoorOpen) continue;

        const dx = hs.x - lx;
        const dy = (hs.y ?? 1.0) - eyeLocalY;
        const dz = hs.z - lz;
        const d2 = Math.hypot(dx, dz);
        if (d2 > (hs.id.endsWith("-door") && activeRoom.theme === "city_room" ? 1.8 : 2.95)) continue;
        const dot2 = d2 > 1e-4 ? (dx * fwdX + dz * fwdZ) / d2 : 1;
        const d3 = Math.hypot(dx, dy, dz) || 1;
        const dot3 = (dx * look3X + dy * look3Y + dz * look3Z) / d3;

        if (dot2 < 0.2 && !(d2 < 1.35 && dot2 > -0.15)) continue;
        const score = d2 * (1.35 - 0.58 * Math.max(0, dot3));
        const label = typeof hs.getLabel === "function" ? hs.getLabel() : hs.label;
        if (score < bestScore) {
          bestScore = score;
          best = {
            kind: hs.kind,
            id: `${activeRoom.roomId}:${hs.id}`,
            label,
            keyHint: "E",
            execute: () => {
              if (hs.ownerOnly && !checkIsOwner()) {
                return { ok: false, error: "Unauthorized" };
              }
              if (hs.kind === "sit" && hs.seatTarget) {
                return sitAt(hs.seatTarget);
              }
              if (hs.id.endsWith("-door")) cityAudio.playSfx("door");
              hs.onTrigger?.();
              return { ok: true, id: hs.id, label };
            },
          };
        }
      }

      return best;
    }

    // Priority 4: Outdoors in 1st-person Walk mode
    if (!fpActive) return null;

    const wx = Number(worldX) || 0;
    const wy = Number(worldY) || FP_DEFAULT_EYE_HEIGHT;
    const wz = Number(worldZ) || 0;

    // 4a. Nearby boardable `vehicle_route` vehicles (both primary & `#sec` split transit!)
    let bestVehicle = null;
    let bestVehScore = Infinity;
    for (const ent of iterEntities()) {
      if (ent?.data?.behavior?.type !== "vehicle_route") continue;
      const candidates = [{ rideId: ent.id, veh: ent, isSec: false }];
      if (ent.secondaryVehicle) {
        candidates.push({
          rideId: `${ent.id}#sec`,
          veh: ent.secondaryVehicle,
          isSec: true,
        });
      }

      for (const c of candidates) {
        const dx = c.veh.x - wx;
        const dz = c.veh.z - wz;
        const d = Math.hypot(dx, dz);
        if (d >= 7.2) continue;
        const dot = d > 1e-4 ? (dx * fwdX + dz * fwdZ) / d : 1;
        if (dot < 0.12 && d > 3.7) continue;

        const stoppedBoost = c.veh.dwellingStop || (c.veh.moveFactor ?? 1) < 0.25 ? 0.72 : 1.0;
        const lookBoost = 1.25 - 0.52 * Math.max(0, dot);
        const score = d * stoppedBoost * lookBoost;
        if (score < bestVehScore) {
          bestVehScore = score;
          const vName = resolveVehicleDisplayName(ent, c.isSec);
          bestVehicle = {
            kind: "board_vehicle",
            id: c.rideId,
            label: `Board ${vName}`,
            keyHint: "E",
            execute: () => boardVehicle(c.rideId, 0),
          };
        }
      }
    }
    if (bestVehicle) return bestVehicle;

    // 4b. Nearby enterable building (doorway proximity `< 3.6m` OR facade look-cone `< footprintRadius + 3.4m`)
    let bestBuilding = null;
    let bestBldScore = Infinity;
    for (const ent of iterEntities()) {
      if (!ent?.data || !canEnterCreation(ent.data)) continue;
      const trig = getBuildingDoorwayTrigger(ent);
      if (!trig) continue;

      const doorDx = trig.doorX - wx;
      const doorDz = trig.doorZ - wz;
      const doorDist = Math.hypot(doorDx, doorDz);
      const centerDx = ent.x - wx;
      const centerDz = ent.z - wz;
      const centerDist = Math.hypot(centerDx, centerDz);
      const maxConeDist = (trig.footprintRadius || 3.4) + 3.4;

      if (doorDist >= trig.triggerRadius && centerDist >= maxConeDist) continue;

      const dotDoor = doorDist > 1e-4 ? (doorDx * fwdX + doorDz * fwdZ) / doorDist : 1;
      const dotCenter = centerDist > 1e-4 ? (centerDx * fwdX + centerDz * fwdZ) / centerDist : 1;

      const nearDoor =
        doorDist < trig.triggerRadius && (dotDoor > -0.15 || dotCenter > 0.05 || doorDist < 2.15);
      const inFacadeCone = centerDist < maxConeDist && dotCenter > 0.36;
      if (!nearDoor && !inFacadeCone) continue;

      const effDist = nearDoor ? doorDist * 0.85 : centerDist - trig.footprintRadius * 0.65;
      const score = Math.max(0.2, effDist) * (1.28 - 0.45 * Math.max(dotDoor, dotCenter, 0));
      if (score < bestBldScore) {
        bestBldScore = score;
        const shortBld = shortenActionNoun(ent.data.name, "Building", 2);
        bestBuilding = {
          kind: "enter_building",
          id: ent.id,
          label: `Enter ${shortBld}`,
          keyHint: "E",
          execute: () => enterBuilding(ent.id, { x: wx, z: wz, yaw, pitch }),
        };
      }
    }
    if (bestBuilding) return bestBuilding;

    // 4c. Nearby interactive creation (`ent.interactive` within `< 5.0m` in view)
    let bestInteractive = null;
    let bestIntScore = Infinity;
    for (const ent of iterEntities()) {
      if (!ent?.interactive) continue;
      const dx = ent.x - wx;
      const dz = ent.z - wz;
      const rawDist = Math.hypot(dx, dz);
      const edgeAllowance = Math.max(0, Math.min(2.2, (ent.footprintRadius || 1.8) - 1.5));
      const effDist = Math.max(0, rawDist - edgeAllowance);
      if (effDist >= 5.0) continue;

      const dot = rawDist > 1e-4 ? (dx * fwdX + dz * fwdZ) / rawDist : 1;
      if (dot < 0.28 && rawDist > 2.2) continue;

      const score = effDist * (1.3 - 0.5 * Math.max(0, dot));
      if (score < bestIntScore) {
        bestIntScore = score;
        const verb = MINI_GAME_PLAY_KINDS.has(ent.interactive.kind) ? "Play" : "Trigger";
        const shortTitle = shortenActionNoun(ent.data?.name, "Contraption", 2);
        bestInteractive = {
          kind: "interactive_creation",
          id: ent.id,
          label: `${verb} ${shortTitle}`,
          keyHint: "E",
          execute: () => ({
            ok: true,
            creation: ent.data,
            message: triggerOutdoorInteractiveEntity(ent, wx, wy, wz, yaw, pitch),
          }),
        };
      }
    }
    if (bestInteractive) return bestInteractive;

    // 4d. Nearby outdoor bench or bus-stop bench (`world.props` within `< 2.6m` in view)
    const props = getWorld?.()?.props || [];
    let bestBench = null;
    let bestBenchScore = Infinity;
    for (const pr of props) {
      if (pr.kind !== "bench" && pr.kind !== "bus_stop") continue;
      const dx = pr.x - wx;
      const dz = pr.z - wz;
      const d = Math.hypot(dx, dz);
      if (d >= 2.6) continue;
      const dot = d > 1e-4 ? (dx * fwdX + dz * fwdZ) / d : 1;
      if (dot < 0.22 && !(d < 1.35 && dot > -0.15)) continue;

      const score = d * (1.3 - 0.45 * Math.max(0, dot));
      if (score < bestBenchScore) {
        bestBenchScore = score;
        bestBench = {
          kind: "sit",
          id: pr.id || `prop-${pr.kind}`,
          label: "Sit",
          keyHint: "E",
          execute: () => sitAt(buildOutdoorPropSeatTarget(pr)),
        };
      }
    }
    return bestBench;
  }

  // ── Simulation Step & Cleanup ──────────────────────────────────────────────
  function step(dt, t, inputState = null) {
    lastSimTime = Number(t) || 0;

    // Auto-stand if caller passes WASD/joystick movement beyond deadzone or jump
    if (seatState && inputState) {
      const moveMag = Math.hypot(inputState.inFwd || 0, inputState.inRight || 0);
      if (moveMag > 0.08 || Boolean(inputState.jumping)) {
        standUp();
      }
    }

    // Track vehicle `deltaYaw` smoothly while riding
    if (ridingState) {
      const resolved = parseRideId(ridingState.rideId);
      if (!resolved) {
        ridingState = null;
      } else {
        const curHeading = computeVehicleHeadingFpYaw(resolved.veh.yaw || 0);
        ridingState.deltaYaw = wrapPi(curHeading - ridingState.prevHeadingYaw);
        ridingState.prevHeadingYaw = curHeading;
      }
    }

    // Animate active interior room props only when inside
    if (activeRoom) {
      activeRoom.step(dt, lastSimTime);
    } else {
      doorSyncCooldown -= dt;
      if (doorSyncCooldown <= 0) {
        doorSyncCooldown = 0.5;
        syncDoorstepBeacons();
      }
    }
  }

  function dispose() {
    ridingState = null;
    seatState = null;
    activeRoom = null;
    activeCreation = null;
    for (const room of roomCache.values()) {
      interiorGroup.remove(room.group);
      room.dispose();
    }
    roomCache.clear();
    scene?.remove?.(interiorGroup);
    scene?.remove?.(doorwayBeaconsGroup);
    doorMatGeo.dispose();
  }

  return {
    // A. Building Interiors
    enterBuilding,
    exitBuilding,
    isInside,
    getCurrentRoomId,
    getCurrentCreation,
    resolveInteriorWalkPosition,
    getInteriorFloorHeight,

    // B. Rideable Transit & Vehicles
    boardVehicle,
    hopOffVehicle,
    isRiding,
    getRidingState,
    computePassengerPose,

    // C. Seating
    sitAt,
    standUp,
    isSitting,
    getSeatPose,
    handleMovementWake,

    // D. Contextual Interaction Scanner + Lifecycle
    findBestInteractionTarget,
    step,
    dispose,
  };
}

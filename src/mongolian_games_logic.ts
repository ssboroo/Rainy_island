// RAINY WORLD — Pure Game Logic & Scoring for 4 Playable Mongolian Mini-Games
import type { Locale, RainyDistrictId } from "./rainy_portfolio_data";

// ---------------- 1. Шагай (Shagai — Four Difficulties / Дөрвөн бэрх) ----------------

export type ShagaiFace = "horse" | "camel" | "sheep" | "goat";

export const SHAGAI_FACES: readonly ShagaiFace[] = ["horse", "camel", "sheep", "goat"] as const;

export const SHAGAI_LABELS: Record<ShagaiFace, Record<Locale, string>> = {
  horse: { mn: "Морь", en: "Horse" },
  camel: { mn: "Тэмээ", en: "Camel" },
  sheep: { mn: "Хонь", en: "Sheep" },
  goat: { mn: "Ямаа", en: "Goat" },
};

export interface ShagaiRollResult {
  faces: [ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace];
  points: number;
  combo: "dorvon_berkh" | "four_horses" | "horse_surge" | "standard";
  comboLabel: Record<Locale, string>;
}

export function evaluateShagaiRoll(
  faces: [ShagaiFace, ShagaiFace, ShagaiFace, ShagaiFace],
): ShagaiRollResult {
  const unique = new Set(faces);
  const horseCount = faces.filter((f) => f === "horse").length;

  if (unique.size === 4) {
    return {
      faces,
      points: 25,
      combo: "dorvon_berkh",
      comboLabel: { mn: "ДӨРВӨН БЭРХ! (+25)", en: "FOUR DIFFICULTIES! (+25)" },
    };
  }
  if (horseCount === 4) {
    return {
      faces,
      points: 20,
      combo: "four_horses",
      comboLabel: { mn: "Дөрвөн хүлэг морь! (+20)", en: "Four Swift Horses! (+20)" },
    };
  }

  let pts = 0;
  for (const f of faces) {
    if (f === "horse") pts += 5;
    else if (f === "camel") pts += 3;
    else pts += 1;
  }

  if (horseCount >= 2) {
    return {
      faces,
      points: pts,
      combo: "horse_surge",
      comboLabel: { mn: `${horseCount} Морь буулаа (+${pts})`, en: `${horseCount} Horses rolled (+${pts})` },
    };
  }

  return {
    faces,
    points: pts,
    combo: "standard",
    comboLabel: { mn: `+${pts} оноо`, en: `+${pts} pts` },
  };
}

export function rollFourShagai(rng: () => number = Math.random): ShagaiRollResult {
  const pick = (): ShagaiFace => {
    const u = Math.max(0, Math.min(0.9999, rng()));
    // Slightly authentic uneven anklebone weights (sheep/goat slightly more frequent, horse/camel prized)
    if (u < 0.24) return "horse";
    if (u < 0.45) return "camel";
    if (u < 0.73) return "sheep";
    return "goat";
  };
  return evaluateShagaiRoll([pick(), pick(), pick(), pick()]);
}

// ---------------- 2. Сур харваа (Traditional Mongolian Target Archery) ----------------

export interface ArcheryShotResult {
  hitX: number; // normalized -1..1 (0 = bullseye center)
  hitY: number; // normalized -1..1 (0 = bullseye center)
  distance: number;
  points: number;
  ring: "bullseye" | "inner" | "outer" | "miss";
}

export function evaluateArcheryShot(params: {
  aimX: number; // -1..1
  aimY: number; // -1..1
  windX: number; // -1..1 wind strength
  power: number; // 0..1 (optimal sweet spot around 0.78..0.92)
}): ArcheryShotResult {
  const optimalPower = 0.85;
  const powerErr = params.power - optimalPower;
  const windDrift = params.windX * 0.28;
  const gravityDrop = powerErr * -0.42;

  const hitX = Math.max(-1.2, Math.min(1.2, params.aimX + windDrift));
  const hitY = Math.max(-1.2, Math.min(1.2, params.aimY + gravityDrop));
  const distance = Math.hypot(hitX, hitY);

  if (distance <= 0.22) return { hitX, hitY, distance, points: 10, ring: "bullseye" };
  if (distance <= 0.48) return { hitX, hitY, distance, points: 7, ring: "inner" };
  if (distance <= 0.78) return { hitX, hitY, distance, points: 4, ring: "outer" };
  return { hitX, hitY, distance, points: 0, ring: "miss" };
}

// ---------------- 3. Хурдан морины уралдаан (Naadam Horse Racing) ----------------

export interface RaceHorseState {
  id: string;
  name: Record<Locale, string>;
  color: string;
  distance: number; // 0..1000m
  speed: number; // m/s
  stamina: number; // 0..100
  isPlayer: boolean;
  finishedAt: number | null;
}

export interface HorseRaceState {
  phase: "ready" | "racing" | "finished";
  elapsed: number;
  trackLength: number;
  rhythmPhase: number; // 0..1 oscillating indicator (0.4..0.65 = golden gallop sweet spot)
  horses: RaceHorseState[];
  playerRank: number;
}

export function createInitialHorseRace(): HorseRaceState {
  return {
    phase: "ready",
    elapsed: 0,
    trackLength: 1000,
    rhythmPhase: 0.5,
    playerRank: 1,
    horses: [
      {
        id: "player",
        name: { mn: "Таны хүлэг · Алтан Шарга", en: "Your Steed · Golden Palomino" },
        color: "#d4b16a",
        distance: 0,
        speed: 0,
        stamina: 100,
        isPlayer: true,
        finishedAt: null,
      },
      {
        id: "rival-1",
        name: { mn: "Орхоны Хээр", en: "Orkhon Bay" },
        color: "#9f302c",
        distance: 0,
        speed: 0,
        stamina: 100,
        isPlayer: false,
        finishedAt: null,
      },
      {
        id: "rival-2",
        name: { mn: "Хангайн Саарал", en: "Khangai Dapple" },
        color: "#397dad",
        distance: 0,
        speed: 0,
        stamina: 100,
        isPlayer: false,
        finishedAt: null,
      },
      {
        id: "rival-3",
        name: { mn: "Говийн Хул", en: "Gobi Dun" },
        color: "#718d50",
        distance: 0,
        speed: 0,
        stamina: 100,
        isPlayer: false,
        finishedAt: null,
      },
    ],
  };
}

export function spurPlayerHorse(state: HorseRaceState): { state: HorseRaceState; quality: "perfect" | "good" | "tired" } {
  if (state.phase !== "racing") return { state, quality: "good" };
  const player = state.horses[0];
  if (!player || player.finishedAt !== null) return { state, quality: "good" };

  if (player.stamina < 8) {
    player.speed = Math.max(24, player.speed - 3);
    return { state, quality: "tired" };
  }

  const inSweetSpot = state.rhythmPhase >= 0.36 && state.rhythmPhase <= 0.64;
  if (inSweetSpot) {
    player.speed = Math.min(64, player.speed + 11.5);
    player.stamina = Math.max(0, player.stamina - 6.5);
    return { state, quality: "perfect" };
  } else {
    player.speed = Math.min(54, player.speed + 5.5);
    player.stamina = Math.max(0, player.stamina - 12);
    return { state, quality: "good" };
  }
}

export function stepHorseRace(state: HorseRaceState, dt: number): HorseRaceState {
  if (state.phase !== "racing") return state;
  const clampedDt = Math.max(0.001, Math.min(0.1, dt));
  state.elapsed += clampedDt;
  state.rhythmPhase = (state.rhythmPhase + clampedDt * 1.15) % 1;

  for (let i = 0; i < state.horses.length; i++) {
    const h = state.horses[i];
    if (h.finishedAt !== null) continue;
    if (h.isPlayer) {
      // Natural gallop cruise + gentle decay toward base gallop + stamina recovery
      const baseCruise = 34;
      h.speed += (baseCruise - h.speed) * Math.min(1, clampedDt * 1.35);
      h.stamina = Math.min(100, h.stamina + clampedDt * 9.5);
    } else {
      // Competitive Mongolian AI steed with rhythmic surges
      const pace = 41.5 + i * 1.15 + Math.sin(state.elapsed * (1.4 + i * 0.37) + i * 2.1) * 5.2;
      h.speed += (pace - h.speed) * Math.min(1, clampedDt * 2.2);
    }
    h.distance = Math.min(state.trackLength, h.distance + h.speed * clampedDt);
    if (h.distance >= state.trackLength && h.finishedAt === null) {
      h.finishedAt = state.elapsed;
    }
  }

  const sorted = [...state.horses].sort((a, b) => {
    if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
    if (a.finishedAt !== null) return -1;
    if (b.finishedAt !== null) return 1;
    return b.distance - a.distance;
  });
  state.playerRank = sorted.findIndex((h) => h.isPlayer) + 1;

  if (state.horses[0].finishedAt !== null) {
    state.phase = "finished";
  }
  return state;
}

// ---------------- 4. Бүсийн эрэл (District Portfolio Discovery Quest) ----------------

export const QUEST_DISTRICTS: readonly RainyDistrictId[] = [
  "kharkhorum",
  "eternal_sky",
  "silk_road",
  "ortoo_network",
  "artisans_guild",
  "swift_steeds",
] as const;

export function markDistrictDiscovered(
  discovered: Set<RainyDistrictId>,
  districtId: RainyDistrictId,
): { discovered: Set<RainyDistrictId>; count: number; total: number; isNew: boolean; completed: boolean } {
  const next = new Set(discovered);
  const hadBefore = next.has(districtId);
  if (QUEST_DISTRICTS.includes(districtId)) {
    next.add(districtId);
  }
  return {
    discovered: next,
    count: next.size,
    total: QUEST_DISTRICTS.length,
    isNew: !hadBefore && next.has(districtId),
    completed: next.size >= QUEST_DISTRICTS.length,
  };
}

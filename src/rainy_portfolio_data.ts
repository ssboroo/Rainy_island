import { UB_LOTS } from "./ub_streets";
import { getCityProjectProfile } from "./city_project_profiles";

export type Locale = "mn" | "en";

export type ProjectKind = "web" | "ai" | "software" | "game";

export type RainyDistrictId =
  | "kharkhorum"
  | "eternal_sky"
  | "silk_road"
  | "ortoo_network"
  | "artisans_guild"
  | "swift_steeds";

export type RainyArchStyle =
  | "khan_pavilion"
  | "creative_palace"
  | "sound_tower"
  | "intelligence_palace"
  | "observatory_dome"
  | "tech_academy"
  | "trading_complex"
  | "imperial_market"
  | "merchant_hq"
  | "admin_complex"
  | "caravan_hall"
  | "artisan_workshop"
  | "ortoo_stable"
  | "royal_ger";

export type RainyScaleTier = "small" | "medium" | "large" | "monumental" | "landmark";

export type RainyV2AssetType =
  | "gigantic_imperial_palace"
  | "golden_khan_residence"
  | "imperial_admin_complex"
  | "knowledge_palace"
  | "observatory_tower"
  | "imperial_academy"
  | "trading_palace"
  | "stone_fortress"
  | "imperial_gate_complex"
  | "tall_watchtower"
  | "communication_tower"
  | "creative_arts_palace"
  | "engineering_complex"
  | "tech_headquarters"
  | "royal_library"
  | "horse_relay_station"
  | "craftsman_complex"
  | "ceremonial_hall"
  | "courtyard_complex"
  | "cultural_monument";

export const RAINY_V2_ASSET_LABELS: Record<RainyV2AssetType, Record<Locale, string>> = {
  gigantic_imperial_palace: { mn: "Их хааны аварга ордон", en: "Gigantic Mongolian Imperial Palace" },
  golden_khan_residence: { mn: "Алтан хааны өргөө", en: "Grand Golden Khan Residence" },
  imperial_admin_complex: { mn: "Эзэнт гүрний төрийн яам", en: "Monumental Imperial Administration Complex" },
  knowledge_palace: { mn: "Мөнх тэнгэрийн их оюун ордон", en: "Enormous Mongolian Knowledge Palace" },
  observatory_tower: { mn: "Тэнгэрийн одон орны цамхаг", en: "Multi-level Astronomical Observatory Tower" },
  imperial_academy: { mn: "Эрдмийн их хүрээлэн", en: "Massive Imperial Academy" },
  trading_palace: { mn: "Их худалдааны ордон", en: "Grand Mongolian Trading Palace" },
  stone_fortress: { mn: "Эзэнт гүрний их хэрэм", en: "Monumental Stone Fortress" },
  imperial_gate_complex: { mn: "Хархорумын их хаалга", en: "Huge Imperial Gate Complex" },
  tall_watchtower: { mn: "Харуулын өндөр цамхаг", en: "Tall Watchtower" },
  communication_tower: { mn: "Их дуут холбооны цамхаг", en: "Grand Communication Tower" },
  creative_arts_palace: { mn: "Урлаг бүтээлийн их ордон", en: "Massive Creative Arts Palace" },
  engineering_complex: { mn: "Инженерчлэлийн их цогцолбор", en: "Imperial Engineering Complex" },
  tech_headquarters: { mn: "Технологийн олон жигүүрт төв", en: "Large Multi-wing Technology Headquarters" },
  royal_library: { mn: "Хааны их номын сан", en: "Monumental Royal Library" },
  horse_relay_station: { mn: "Морин өртөөний буудал", en: "Horse Relay Station" },
  craftsman_complex: { mn: "Бүтээлч төвын урлангийн цогцолбор", en: "Traditional Craftsman Complex" },
  ceremonial_hall: { mn: "Ёслолын их танхим", en: "Grand Ceremonial Hall" },
  courtyard_complex: { mn: "Хүрээлэн цогцолбор", en: "Large Imperial Courtyard Complex" },
  cultural_monument: { mn: "Монголын түүх соёлын дурсгал", en: "Unique Mongolian Cultural Monument" },
};

export const RAINY_SCALE_LABELS: Record<RainyScaleTier, Record<Locale, string>> = {
  small: { mn: "Бага өртөө · урлан", en: "Small Steppe Structure" },
  medium: { mn: "Дунд 2 давхар барилга", en: "Medium Two-Story Hall" },
  large: { mn: "Том олон давхар цогцолбор", en: "Large Multi-Level Complex" },
  monumental: { mn: "Сүрлэг их ордон", en: "Monumental Imperial Building" },
  landmark: { mn: "Эзэнт гүрний их дурсгал", en: "Enormous Imperial Landmark" },
};

export interface RainyDistrictDef {
  id: RainyDistrictId;
  order: number;
  name: Record<Locale, string>;
  shortName: Record<Locale, string>;
  description: Record<Locale, string>;
  accentHex: string;
  sectorAngle: number;
}

export const RAINY_DISTRICTS: readonly RainyDistrictDef[] = [
  {
    id: "kharkhorum",
    order: 1,
    name: { mn: "BORO ISLAND", en: "BORO ISLAND" },
    shortName: { mn: "BORO ISLAND", en: "BORO ISLAND" },
    description: {
      mn: "Сүхбаатарын талбайгаас сэдэвлэсэн төв дүүрэг, хотын захиргаа.",
      en: "The central district and Main Hall take inspiration from Sükhbaatar Square.",
    },
    accentHex: "#b8362c",
    sectorAngle: 0,
  },
  {
    id: "eternal_sky",
    order: 2,
    name: { mn: "Технологийн дүүрэг", en: "Technology District" },
    shortName: { mn: "Технологи · AI", en: "Technology · AI" },
    description: {
      mn: "AI болон оюун ухааны технологийн төв.",
      en: "Center of artificial intelligence, voice and creative studios.",
    },
    accentHex: "#1c789c",
    sectorAngle: Math.PI / 3,
  },
  {
    id: "silk_road",
    order: 3,
    name: { mn: "Худалдааны дүүрэг", en: "Commercial District" },
    shortName: { mn: "Худалдаа", en: "Commerce" },
    description: {
      mn: "Худалдаа, SaaS, программ хангамжийн бүс.",
      en: "Commerce, CRM, and SaaS products.",
    },
    accentHex: "#c98520",
    sectorAngle: (Math.PI * 2) / 3,
  },
  {
    id: "ortoo_network",
    order: 4,
    name: { mn: "Үйлчилгээний дүүрэг", en: "Services District" },
    shortName: { mn: "Үйлчилгээ", en: "Services" },
    description: {
      mn: "API, сервер, автоматжуулалтын бүс.",
      en: "IT services, APIs, security, and automation.",
    },
    accentHex: "#31589c",
    sectorAngle: Math.PI,
  },
  {
    id: "artisans_guild",
    order: 5,
    name: { mn: "Соёл, бүтээлийн дүүрэг", en: "Creative District" },
    shortName: { mn: "Бүтээлч төв", en: "Creative" },
    description: {
      mn: "Программ хөгжүүлэлт, бүтээлч технологийн бүс.",
      en: "Software, media, and creative technology.",
    },
    accentHex: "#7c4ea3",
    sectorAngle: (Math.PI * 4) / 3,
  },
  {
    id: "swift_steeds",
    order: 6,
    name: { mn: "Спорт, амралтын дүүрэг", en: "Sports and Leisure District" },
    shortName: { mn: "Спорт, амралтын дүүрэг", en: "Sports and Leisure" },
    description: {
      mn: "Тоглоом, спорт, чөлөөт цагийн бүтээлүүд.",
      en: "Games, sports, and interactive experiences.",
    },
    accentHex: "#267d57",
    sectorAngle: (Math.PI * 5) / 3,
  },
] as const;

export const RAINY_ARCH_LABELS: Record<RainyArchStyle, Record<Locale, string>> = {
  khan_pavilion: { mn: "Хааны ёслолын асар", en: "Imperial Khan Pavilion" },
  creative_palace: { mn: "Бүтээлч их ордон", en: "Cinematic Production Palace" },
  sound_tower: { mn: "Эзэн хааны дуун цамхаг", en: "Sound & Comms Tower" },
  intelligence_palace: { mn: "Мөнх тэнгэрийн оюун ордон", en: "Great Intelligence Palace" },
  observatory_dome: { mn: "Тэнгэрийн одон ордон", en: "Celestial Observatory Dome" },
  tech_academy: { mn: "Их технологийн академи", en: "Great Technology Academy" },
  trading_complex: { mn: "Худалдааын худалдааны төв", en: "Commerce Merchant HQ" },
  imperial_market: { mn: "Эзэнт гүрний их зах", en: "Imperial Trading Complex" },
  merchant_hq: { mn: "Захиргаа ба харилцааны танхим", en: "Admin & Comms Hall" },
  admin_complex: { mn: "Хархорумын цайз ба өртөө", en: "Imperial Fortress & Relay" },
  caravan_hall: { mn: "Өртөөний хангамжийн ордон", en: "Imperial Dispatch Hall" },
  artisan_workshop: { mn: "Бүтээлч төвын урлан", en: "Master Blacksmith Guildhall" },
  ortoo_stable: { mn: "Хүлэг морьдын өртөө", en: "Örtöö Horse Relay Station" },
  royal_ger: { mn: "Язгууртны өргөө гэр", en: "Royal Nomadic Ger Compound" },
};

export type ProjectEmblemKind =
  | "chalkboard"
  | "pharmacy"
  | "chat"
  | "scroll"
  | "arch"
  | "download"
  | "neural"
  | "microphone"
  | "cinema"
  | "compass"
  | "mobile"
  | "crystal"
  | "studio"
  | "shop"
  | "signal"
  | "shield"
  | "horse"
  | "game"
  | "satellite"
  | "qr"
  | "terminal"
  | "leaf"
  | "radar"
  | "tarot";

export interface RainyProject {
  id: string;
  repoName: string;
  creationId: string;
  title: string;
  stationName: Record<Locale, string>;
  kind: ProjectKind;
  district: RainyDistrictId;
  archStyle: RainyArchStyle;
  v2AssetType: RainyV2AssetType;
  sizeTier: RainyScaleTier;
  tech: string;
  summary: Record<Locale, string>;
  features: Record<Locale, [string, string, string]>;
  status: Record<Locale, string>;
  website?: string;
  colorHex: string;
  accentHex: string;
  emblem: ProjectEmblemKind;
  ring: 0 | 1 | 2;
  index: number;
  x: number;
  z: number;
  yaw: number;
}

export interface RainyHeritageSource {
  name: string;
  url: string;
}

export interface RainyHeritageNote {
  title: Record<Locale, string>;
  text: Record<Locale, string>;
  sourceIndex: number;
}

export const RAINY_PROFILE = {
  name: "BORO ISLAND",
  subtitleMn: "BORO ISLAND · ТӨВ ӨРГӨӨ",
  subtitleEn: "BORO ISLAND · CENTRAL PAVILION",
  mottoMn: "Миний бүтээлүүд. Миний ертөнц.",
  mottoEn: "My creations. My world.",
  telegram: "https://t.me/boroobro",
  telegramHandle: "@boroobro",
  email: "business@rainy.studio",
  phone: "90220101",
  phoneHref: "+97690220101",
} as const;

export const RAINY_LANDMARK_IDS = {
  homeGer: "rainy-home-ger",
  mailbox: "rainy-mailbox",
  ovoo: "rainy-ovoo",
  hitchingPost: "rainy-hitching-post",
  nineBanners: "rainy-nine-banners",
  stoneTurtle: "rainy-stone-turtle",
  imperialGate: "rainy-imperial-gate",
  silverTree: "rainy-silver-tree",
  naadamCorral: "rainy-naadam-corral",
} as const;

export const RAINY_CAMP_COORDS = {
  homeGer: { x: 0, z: 0 },
  nineBanners: { x: -17.5, z: -19.5 },
  stoneTurtle: { x: 22.5, z: 14.5 },
  imperialGate: { x: 0, z: 29.5 },
  silverTree: { x: -20.5, z: -3.5 },
  mailbox: { x: 23.0, z: -1.5 },
  ovoo: { x: 23.5, z: -15.5 },
  hitchingPost: { x: -23.5, z: 11.5 },
  horsePasture: { x: 82, z: 86 },
  naadamCorral: { x: 92, z: 94 },
} as const;

export const RAINY_RING_SPEC = [
  { ring: 0 as const, count: 10, radius: 49.0, angleOffset: 0.19 },
  { ring: 1 as const, count: 18, radius: 75.5, angleOffset: 0.09 },
  { ring: 2 as const, count: 26, radius: 102.0, angleOffset: 0.05 },
] as const;

// Deterministic organic radial & angular offsets that break flat circular repetition
// into a natural, varied Kharkhorum Imperial Capital urban skyline while keeping >17m separation.
const RING0_RADIAL_OFFSETS = [-4.0, 4.2, -2.5, 4.4, -3.6, 3.6, -4.2, 3.2, -2.8, 4.0];
const RING0_ANGLE_OFFSETS = [0.04, -0.05, 0.06, -0.04, 0.03, -0.06, 0.05, -0.03, 0.04, -0.04];

const RING1_RADIAL_OFFSETS = [
  -4.4, 4.0, -2.4, 4.4, -4.0, 2.2, -4.2, 4.2, -3.0, 3.8, -4.4, 3.2, -2.6, 4.2, -4.0, 3.4, -4.2, 3.8,
];
const RING1_ANGLE_OFFSETS = [
  0.03, -0.04, 0.05, -0.03, 0.04, -0.05, 0.03, -0.04, 0.04, -0.03, 0.05, -0.04, 0.03, -0.05, 0.04,
  -0.03, 0.04, -0.04,
];

const RING2_RADIAL_OFFSETS = [
  -4.6, 4.4, -3.2, 4.8, -4.4, 3.0, -4.6, 4.6, -2.6, 4.8, -4.2, 3.6, -4.6, 4.4, -3.4, 4.8, -4.4,
  2.6, -4.6, 4.2, -3.8, 4.6, -4.2, 3.8, -4.6, 4.2,
];
const RING2_ANGLE_OFFSETS = [
  0.02, -0.03, 0.03, -0.02, 0.03, -0.03, 0.02, -0.03, 0.03, -0.02, 0.03, -0.03, 0.02, -0.03, 0.03,
  -0.02, 0.03, -0.03, 0.02, -0.03, 0.03, -0.02, 0.03, -0.03, 0.02, -0.02,
];

/**
 * Computes natural, organically varied Kharkhorum Imperial Capital coordinates:
 * - Ring 0 (Inner Imperial Monumental Core): 10 enormous landmarks & state palaces (r ≈ 36.6–45.8m)
 * - Ring 1 (Middle Commercial, Tower & Guild Districts): 18 complexes & spires (r ≈ 60.2–71.8m)
 * - Ring 2 (Outer Craft, Relay & Nomadic Quarters): 26 residential & relay structures (r ≈ 84.2–97.8m)
 * Total: 54 unique RAINY architectural landmarks with >= 17m collision-free separation.
 */
export function getRainyStationPosition(index: number): {
  ring: 0 | 1 | 2;
  x: number;
  z: number;
  yaw: number;
} {
  let ring: 0 | 1 | 2 = 0;
  let slot = index;
  let count: number = RAINY_RING_SPEC[0].count;
  let baseRadius: number = RAINY_RING_SPEC[0].radius;
  let angleOffset: number = RAINY_RING_SPEC[0].angleOffset;
  let rJitter = RING0_RADIAL_OFFSETS[slot % RING0_RADIAL_OFFSETS.length];
  let aJitter = RING0_ANGLE_OFFSETS[slot % RING0_ANGLE_OFFSETS.length];

  if (index >= 10 && index < 28) {
    ring = 1;
    slot = index - 10;
    count = RAINY_RING_SPEC[1].count;
    baseRadius = RAINY_RING_SPEC[1].radius;
    angleOffset = RAINY_RING_SPEC[1].angleOffset;
    rJitter = RING1_RADIAL_OFFSETS[slot % RING1_RADIAL_OFFSETS.length];
    aJitter = RING1_ANGLE_OFFSETS[slot % RING1_ANGLE_OFFSETS.length];
  } else if (index >= 28) {
    ring = 2;
    slot = index - 28;
    count = RAINY_RING_SPEC[2].count;
    baseRadius = RAINY_RING_SPEC[2].radius;
    angleOffset = RAINY_RING_SPEC[2].angleOffset;
    rJitter = RING2_RADIAL_OFFSETS[slot % RING2_RADIAL_OFFSETS.length];
    aJitter = RING2_ANGLE_OFFSETS[slot % RING2_ANGLE_OFFSETS.length];
  }

  const radius = baseRadius + rJitter;
  const angle = ((slot + 0.5) / count) * Math.PI * 2 + angleOffset + aJitter;
  const x = Number((Math.sin(angle) * radius).toFixed(2));
  const z = Number((Math.cos(angle) * radius).toFixed(2));
  const yaw = Number(Math.atan2(-x, -z).toFixed(3));
  return { ring, x, z, yaw };
}

/**
 * Validates external public URLs. Strict HTTPS only, no credentials,
 * and never links to code repository hosts.
 */
export function safePublicUrl(value?: string | null): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      /(^|\.)(github\.com|githubusercontent\.com)$/i.test(u.hostname)
    ) {
      return null;
    }
    return u.href;
  } catch {
    return null;
  }
}

interface RawProjectDef {
  id: string;
  repoName: string;
  title: string;
  stationMn: string;
  stationEn: string;
  kind: ProjectKind;
  tech: string;
  summaryMn: string;
  summaryEn: string;
  featuresMn: [string, string, string];
  featuresEn: [string, string, string];
  statusMn: string;
  statusEn: string;
  website?: string;
  colorHex: string;
  accentHex: string;
  emblem: ProjectEmblemKind;
}

const RAW_PROJECTS: RawProjectDef[] = [
  // ===================== RING 0: 10 FLAGSHIP GERS (1–10) =====================
  {
    id: "studio",
    repoName: "rainy.studio",
    title: "RAINY Studio",
    stationMn: "Урлах өргөө",
    stationEn: "Creator Gateway",
    kind: "web",
    tech: "HTML / Web",
    summaryMn:
      "Монгол хэлээр зураг, видео, дуу бүтээх хоёр студийг нэг дор танилцуулах интерактив нүүр хуудас.",
    summaryEn: "An interactive gateway uniting the Mongolian AI Video and Voice studios.",
    featuresMn: ["Video / Voice шилжилт", "Утасны хувилбар", "Студи руу шууд орох"],
    featuresEn: ["Video / Voice transitions", "Responsive experience", "Direct studio access"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://rainy.studio/",
    colorHex: "#adbdf4",
    accentHex: "#4965cc",
    emblem: "studio",
  },
  {
    id: "voice",
    repoName: "rainy_tts",
    title: "RAINY Voice Studio",
    stationMn: "Дууны өргөө",
    stationEn: "Voice Studio Ger",
    kind: "ai",
    tech: "Python / AI",
    summaryMn:
      "Монгол бичвэрийг дуу хоолой болгох, подкаст, дубляж болон бүтээлч аудио боловсруулах студи.",
    summaryEn:
      "A Mongolian-first studio for text-to-speech, voice cloning, podcasts, dubbing and creative audio.",
    featuresMn: ["TTS, voice clone", "Подкаст, дубляж", "MP3 / WAV, бүтээлийн түүх"],
    featuresEn: ["TTS & voice cloning", "Podcasts & dubbing", "MP3 / WAV & project history"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://voice.rainy.studio/",
    colorHex: "#b2cad3",
    accentHex: "#2e7fa3",
    emblem: "microphone",
  },
  {
    id: "video",
    repoName: "rainyaivideostudio",
    title: "RAINY AI Video Studio",
    stationMn: "Дүрсний өргөө",
    stationEn: "Cinema Ger",
    kind: "ai",
    tech: "TypeScript / AI",
    summaryMn:
      "Зураг, видео, хөдөлгөөний санааг AI загваруудаар бүтээх Монгол интерфэйстэй бүтээлч студи.",
    summaryEn: "A Mongolian creative studio for AI image, video and motion storyboard workflows.",
    featuresMn: ["AI зураг, видео", "Олон загварын сонголт", "Storyboard, бүтээлийн түүх"],
    featuresEn: ["AI images & video", "Multiple model workflows", "Storyboards & history"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://video.rainy.studio/",
    colorHex: "#d4b494",
    accentHex: "#c95b3c",
    emblem: "cinema",
  },
  {
    id: "rainy-island",
    repoName: "Rainy_island",
    title: "RAINY Island",
    stationMn: "Арлын өргөө",
    stationEn: "Voxel Island Hub",
    kind: "game",
    tech: "TypeScript / 3D",
    summaryMn:
      "RAINY-ийн бүтээлүүдийг 3D воксель арал, нүүдлийн гэр бууц болгон амилуулсан интерактив ертөнц.",
    summaryEn:
      "An interactive 3D voxel island transforming RAINY's portfolio into a living Mongolian ger camp.",
    featuresMn: ["3D воксель гэр бууц", "Хамтын орон зай", "Монгол / English хөтөч"],
    featuresEn: ["3D voxel ger camp", "Shared live world", "Bilingual MN / EN guide"],
    statusMn: "3D Портфолио ертөнц",
    statusEn: "3D Portfolio world",
    colorHex: "#95c9a3",
    accentHex: "#246b44",
    emblem: "compass",
  },
  {
    id: "rainy-portfolio",
    repoName: "Rainy-portfolio",
    title: "RAINY Portfolio",
    stationMn: "Товчоон өргөө",
    stationEn: "Steppe Chronicle",
    kind: "web",
    tech: "TypeScript / Web",
    summaryMn:
      "Монгол ахуй, нүүдэлчний уламжлалаас сэдэвлэсэн RAINY-ийн бүтээлүүдийн хоёр хэлтэй цахим танилцуулга.",
    summaryEn:
      "RAINY's bilingual Mongolian steppe portfolio showcasing websites, AI tools and desktop craft.",
    featuresMn: ["Монгол / English агуулга", "Өв соёлын тэмдэглэл", "Цэгцтэй бүтээлийн сан"],
    featuresEn: ["MN / EN editorial copy", "Mongolian heritage notes", "Curated project archive"],
    statusMn: "Портфолио платформ",
    statusEn: "Portfolio platform",
    colorHex: "#e0c48b",
    accentHex: "#b85f2c",
    emblem: "scroll",
  },
  {
    id: "morinuraldaan",
    repoName: "Morinuraldaan",
    title: "ХҮЛЭГ · The Steppe Run",
    stationMn: "Морин уралдаан",
    stationEn: "Naadam Horse Race",
    kind: "game",
    tech: "GDScript / Arcade",
    summaryMn:
      "Тал хээр, Алтан говь, Хангай даваа гэсэн 3 замтай, Монгол ахуйтай хурдан хэмнэлтэй морин уралдааны тоглоом.",
    summaryEn:
      "A fast-paced Mongolian arcade horse racing game across Steppe, Gobi and Khangai mountain trails.",
    featuresMn: ["3 байгалийн зам", "Хурд ба тэсвэр удирдлага", "Интернэтгүй шууд тоглох"],
    featuresEn: ["3 Mongolian landscapes", "Speed & stamina pacing", "Instant offline arcade play"],
    statusMn: "Тоглоом · GDScript / Web",
    statusEn: "Game · GDScript / Web",
    colorHex: "#d6a772",
    accentHex: "#a84426",
    emblem: "horse",
  },
  {
    id: "ubdelivery",
    repoName: "Ubdelivery",
    title: "UBDELIVERY",
    stationMn: "Улаанбаатар жолоодлого",
    stationEn: "UB 3D Driving",
    kind: "game",
    tech: "GDScript / Godot 3D",
    summaryMn:
      "Бодит нээлттэй газрын зургийн зам дээр бүтээсэн Улаанбаатар хотын 3D жолоодлого, хүргэлтийн тоглоом.",
    summaryEn:
      "A Godot 3D Ulaanbaatar driving and courier game built directly from open city road geometry.",
    featuresMn: ["УБ бодит замын сүлжээ", "3D хүргэлтийн даалгавар", "Godot 4 хөдөлгүүр"],
    featuresEn: ["Real UB road network", "3D delivery missions", "Godot 4 physics engine"],
    statusMn: "3D Тоглоом · Godot",
    statusEn: "3D Game · Godot",
    colorHex: "#9ab5cf",
    accentHex: "#315b8a",
    emblem: "game",
  },
  {
    id: "suuder",
    repoName: "Suuder",
    title: "ХАР СҮҮДЭР (Khar Suuder)",
    stationMn: "Сүүдрийн өргөө",
    stationEn: "Twilight Frontier",
    kind: "game",
    tech: "C++ / 3D Engine",
    summaryMn:
      "Алслагдсан сууринд өрнөх, өөрийн сүүдэр болон орчны нууцыг тайлах нэг тоглогчийн сэтгэлзүйн адал явдалт тоглоом.",
    summaryEn:
      "A first-person atmospheric Mongolian mystery adventure set in a remote windswept settlement.",
    featuresMn: ["Нэгдүгээр биеийн 3D орчин", "C++ гүйцэтгэлийн цөм", "Монгол уур амьсгал"],
    featuresEn: ["First-person 3D exploration", "Native C++ game core", "Mongolian folklore tone"],
    statusMn: "3D Тоглоом · C++",
    statusEn: "3D Game · C++",
    colorHex: "#8d92a6",
    accentHex: "#3d425c",
    emblem: "tarot",
  },
  {
    id: "teacher",
    repoName: "Rainy-Teacher",
    title: "RAINY Teacher",
    stationMn: "Багшийн өргөө",
    stationEn: "Teacher Pavilion",
    kind: "software",
    tech: "Python / Desktop",
    summaryMn:
      "Багшийн өдөр тутмын ажлыг хөнгөвчлөх, интернэтгүй ажилладаг Монгол десктоп программ.",
    summaryEn: "An offline Mongolian desktop assistant built to ease everyday teaching tasks.",
    featuresMn: ["Ангийн бүртгэл, ирц, дүн", "Өргөмжлөл ба шалгалт", "PPTX / PDF, хэвлэлт"],
    featuresEn: ["Classes, attendance & grades", "Certificates & exams", "PPTX / PDF & printing"],
    statusMn: "Десктоп · Суулгацтай",
    statusEn: "Desktop · Installer available",
    colorHex: "#c4b99d",
    accentHex: "#b87a3d",
    emblem: "chalkboard",
  },
  {
    id: "pharmacy",
    repoName: "Rainy-pharmacy-AI-kiosk",
    title: "RAINY Pharmacy AI Kiosk",
    stationMn: "Эмийн сан",
    stationEn: "Apothecary Kiosk",
    kind: "ai",
    tech: "JavaScript / AI",
    summaryMn:
      "Эмийн каталог, савны шошго танилт, дуут AI дүртэй мэдээллийн киоск. Эм зүйчийн ажлыг дэмжинэ.",
    summaryEn:
      "A pharmacy information kiosk with label recognition, catalog search and voice avatars supporting pharmacists.",
    featuresMn: ["5 хөдөлгөөнт AI дүр", "Камерын шошго танилт", "Эм зүйчид шилжүүлэх"],
    featuresEn: ["Five animated AI avatars", "Camera label recognition", "Pharmacist handoff"],
    statusMn: "Киоск · Тохиргоо шаардлагатай",
    statusEn: "Kiosk · Configuration required",
    colorHex: "#86b7a6",
    accentHex: "#2d8a68",
    emblem: "pharmacy",
  },

  // ===================== RING 1: 18 CORE PLATFORMS & STUDIOS (11–28) =====================
  {
    id: "chatbot",
    repoName: "Rainychatbot",
    title: "RAINY Chat",
    stationMn: "Харилцааны өргөө",
    stationEn: "Dialogue Ger",
    kind: "web",
    tech: "TypeScript / Web",
    summaryMn:
      "Бизнесийн сошиал чат, автомат хариулт, харилцагч болон контентын төлөвлөлтийг нэгтгэсэн Монгол платформ.",
    summaryEn: "A Mongolian workspace unifying social inboxes, chat automation, CRM and content planning.",
    featuresMn: ["Нэгдсэн inbox", "Visual bot builder", "Контент төлөвлөх, тайлан"],
    featuresEn: ["Unified inbox", "Visual bot builder", "Publishing & analytics"],
    statusMn: "Вэб платформ",
    statusEn: "Web platform",
    colorHex: "#86ad92",
    accentHex: "#3a7d5c",
    emblem: "chat",
  },
  {
    id: "pdf",
    repoName: "RainyPDF",
    title: "RAINY PDF",
    stationMn: "Бичгийн өргөө",
    stationEn: "Scribe Studio",
    kind: "software",
    tech: "Python / Desktop",
    summaryMn:
      "Монгол интерфэйстэй, офлайн PDF засварлагч. Баримт, хуудас, OCR, хөрвүүлэлт, хэвлэлтийг нэг дор.",
    summaryEn: "An offline Mongolian PDF editor for documents, OCR, format conversion and printing.",
    featuresMn: ["Текст, зураг, хуудас засах", "Монгол / English OCR", "Word / Excel, хэвлэлт"],
    featuresEn: ["Text, image & page editing", "Mongolian / English OCR", "Word / Excel & printing"],
    statusMn: "Десктоп · Эхний хувилбар",
    statusEn: "Desktop · Early release",
    colorHex: "#ca9c77",
    accentHex: "#b85c38",
    emblem: "scroll",
  },
  {
    id: "proptech",
    repoName: "Rainyproptech",
    title: "RAINY VISTA",
    stationMn: "Уран барилга",
    stationEn: "Architecture Pavilion",
    kind: "ai",
    tech: "TypeScript / AI",
    summaryMn:
      "Интерьер, экстерьер болон архитектурын санааг AI зураг, богино видео болгон хөгжүүлэх ажлын орчин.",
    summaryEn:
      "An architectural AI workspace turning interior and exterior concepts into renders and motion.",
    featuresMn: ["31 орон зайн төрөл", "CAD / 3D preview", "AI render, Before / After"],
    featuresEn: ["31 space typologies", "CAD / 3D preview", "AI renders, Before / After"],
    statusMn: "Архитектурын AI студи",
    statusEn: "Architectural AI studio",
    colorHex: "#b0b490",
    accentHex: "#6f7d3c",
    emblem: "arch",
  },
  {
    id: "downloader",
    repoName: "Rainy-downloader",
    title: "RAINY Татагч",
    stationMn: "Татах өртөө",
    stationEn: "Media Relay",
    kind: "software",
    tech: "Python / Desktop",
    summaryMn:
      "Монгол хэлтэй десктоп видео, аудио татагч. Хөвөгч товч, дараалал, явц, түүхтэй.",
    summaryEn:
      "A Mongolian desktop video and audio downloader featuring a floating control, queues and history.",
    featuresMn: ["MP4 / MP3 хөрвүүлэлт", "Таталтын дараалал", "Хөвөгч хялбар удирдлага"],
    featuresEn: ["MP4 / MP3 formats", "Download queue", "Floating quick control"],
    statusMn: "Десктоп · Суулгацтай",
    statusEn: "Desktop · Installer available",
    colorHex: "#cdbe80",
    accentHex: "#c28e27",
    emblem: "download",
  },
  {
    id: "llm",
    repoName: "rainy_llm",
    title: "RAINY LLM",
    stationMn: "Эрдмийн өргөө",
    stationEn: "Research Ger",
    kind: "ai",
    tech: "Python / ML",
    summaryMn:
      "Монгол хэлний загварт зориулсан өгөгдөл бэлтгэл, чанарын шалгалт, давтан үнэлгээний судалгааны төсөл.",
    summaryEn:
      "A research foundation for Mongolian language model datasets, quality checks and reproducible evaluation.",
    featuresMn: ["Өгөгдөл цэвэрлэх", "Монгол хэлний үнэлгээ", "Давтан туршилтын тайлан"],
    featuresEn: ["Dataset preparation", "Mongolian evaluation", "Reproducible reports"],
    statusMn: "Судалгаа · Нээлттэй туршилт",
    statusEn: "Research · Open experiment",
    colorHex: "#99b9c4",
    accentHex: "#3b7699",
    emblem: "neural",
  },
  {
    id: "connect",
    repoName: "RAINY-CONNECT",
    title: "RAINY CONNECT",
    stationMn: "Холбооны өртөө",
    stationEn: "Civic Relay",
    kind: "web",
    tech: "Architecture / Data",
    summaryMn:
      "Нийтийн баримт, хууль, нээлттэй өгөгдлийг нэг хайлтаар олох системийн загвар, төлөвлөгөө.",
    summaryEn:
      "A planned unified search architecture for Mongolian public documents, laws and open data.",
    featuresMn: ["Нэгдсэн хайлтын загвар", "Эх сурвалжийн бүртгэл", "Баримт, өгөгдлийн экспорт"],
    featuresEn: ["Unified search design", "Source registry", "Document & data export"],
    statusMn: "Төлөвлөлтийн шат",
    statusEn: "Planning stage",
    colorHex: "#83b1bc",
    accentHex: "#316e82",
    emblem: "compass",
  },
  {
    id: "mobile",
    repoName: "rainy-studio-mobile",
    title: "RAINY Studio Mobile",
    stationMn: "Аяны дэвтэр",
    stationEn: "Nomad Companion",
    kind: "software",
    tech: "TypeScript / Mobile",
    summaryMn:
      "Video болон Voice Studio-г нэг гар утасны интерфэйсээс ашиглах мобайл MVP төсөл.",
    summaryEn:
      "A mobile MVP bringing Video and Voice Studio workflows together in one handheld interface.",
    featuresMn: ["Моделийн каталог", "Видео, дууны ажлын урсгал", "Native нүүр ба WebView"],
    featuresEn: ["Model catalogs", "Video & voice workflows", "Native home & WebViews"],
    statusMn: "Mobile MVP",
    statusEn: "Mobile MVP",
    colorHex: "#b9a192",
    accentHex: "#8c5c42",
    emblem: "mobile",
  },
  {
    id: "beauty",
    repoName: "mndrop",
    title: "BEAUTY DROP",
    stationMn: "Гоо үзэсгэлэн",
    stationEn: "Beauty Pavilion",
    kind: "web",
    tech: "TypeScript / 3D Shop",
    summaryMn:
      "Гоо сайхны хязгаартай drop худалдаанд зориулсан брэнд, бүтээгдэхүүн, захиалга, төлбөрийн платформ.",
    summaryEn:
      "A bilingual limited-drop beauty commerce platform with 3D brand rooms, orders and QPay.",
    featuresMn: ["3D брэндийн орчин", "Каталог, захиалга", "QPay, хүргэлтийн төлөв"],
    featuresEn: ["3D brand environments", "Catalog & orders", "QPay & delivery tracking"],
    statusMn: "Худалдааны платформ",
    statusEn: "Commerce platform",
    colorHex: "#c7a3b2",
    accentHex: "#b5527a",
    emblem: "crystal",
  },
  {
    id: "socialtool",
    repoName: "socialtool-store",
    title: "SOCIALTOOL.STORE",
    stationMn: "Арилжааны өртөө",
    stationEn: "Merchant Station",
    kind: "web",
    tech: "TypeScript / Store",
    summaryMn:
      "Сошиал медиа, AI болон дижитал хэрэгслийг сонгох, захиалах Монгол худалдааны платформ.",
    summaryEn: "A Mongolian digital storefront for discovering and ordering social media and AI tools.",
    featuresMn: ["Хэрэгслийн каталог", "Захиалга, төлбөр", "Хэрэглэгчийн бүртгэл, чат"],
    featuresEn: ["Tools catalog", "Orders & payments", "Accounts & support chat"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://socialtool.store/",
    colorHex: "#79ab94",
    accentHex: "#2d7d62",
    emblem: "shop",
  },
  {
    id: "boost",
    repoName: "auto-boost-mongolia",
    title: "BOOST.MN",
    stationMn: "Түгээлтийн өртөө",
    stationEn: "Campaign Outpost",
    kind: "web",
    tech: "TypeScript / SaaS",
    summaryMn:
      "Олон рекламын сувгийн кампанит ажил, төсөв болон үр дүнг нэг Монгол самбараас удирдах платформ.",
    summaryEn:
      "A Mongolian workspace for multichannel campaign planning, MNT budget quotes and reporting.",
    featuresMn: ["Олон сувгийн төлөвлөгөө", "MNT төсөв тооцох", "Provider API архитектур"],
    featuresEn: ["Multichannel planning", "MNT budget quotes", "Provider API architecture"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://auto-boost-mongolia.vercel.app/",
    colorHex: "#c3a989",
    accentHex: "#c47129",
    emblem: "signal",
  },
  {
    id: "kuber",
    repoName: "rainy_kuber",
    title: "RAINY KUBER",
    stationMn: "Хамгаалалтын өргөө",
    stationEn: "Guardian Keep",
    kind: "software",
    tech: "Python / Security",
    summaryMn:
      "Kubernetes-ийн аюулгүй байдлын шалгалт, эрсдэл, түүх, тайланг нэг самбарт нэгтгэх систем.",
    summaryEn:
      "A bilingual dashboard consolidating Kubernetes security scans, finding lifecycles and reports.",
    featuresMn: ["Cluster, scan удирдлага", "Эрсдэлийн lifecycle", "Монгол / English тайлан"],
    featuresEn: ["Clusters & scans", "Finding lifecycle", "MN / EN reports"],
    statusMn: "Security SaaS",
    statusEn: "Security SaaS",
    colorHex: "#98a9cb",
    accentHex: "#445e9c",
    emblem: "shield",
  },
  {
    id: "borosec",
    repoName: "BOROSEC-AI-NANO",
    title: "BOROSEC AI NANO",
    stationMn: "Бамбай өргөө",
    stationEn: "Endpoint Shield",
    kind: "software",
    tech: "Rust / Security",
    summaryMn:
      "Монголын хэрэглэгчдэд зориулсан хөнгөн, локал ажиллагаатай Rust хамгаалалтын хэрэгслийн суурь.",
    summaryEn:
      "A lightweight, local-first Rust endpoint security architecture built for Mongolian desktops.",
    featuresMn: ["Rust өндөр хурдны цөм", "Локал эрсдэл хяналт", "Хөнгөн нөөц зарцуулалт"],
    featuresEn: ["Fast native Rust core", "Local-first monitoring", "Minimal system footprint"],
    statusMn: "Rust · Хөгжүүлэлтийн хувилбар",
    statusEn: "Rust · Development preview",
    colorHex: "#a7b4c9",
    accentHex: "#3a4f7a",
    emblem: "shield",
  },
  {
    id: "borodub",
    repoName: "BoroDUB",
    title: "BoroDUB Lite",
    stationMn: "Дуу оруулах өргөө",
    stationEn: "Cinema Dubbing Lab",
    kind: "ai",
    tech: "Python / Audio AI",
    summaryMn:
      "Кино, видеог интернэтгүйгээр Халх Монгол хэл рүү орчуулж дуу оруулдаг десктоп AI студи.",
    summaryEn:
      "Offline desktop studio for Khalkha Mongolian movie translation, voice synthesis and MP4 dubbing.",
    featuresMn: ["Олон хэлний яриа танилт", "Халх Монгол орчуулга", "Timeline аудио ба MP4 гаралт"],
    featuresEn: ["Multilingual speech recognition", "Khalkha Mongolian translation", "Timeline dubbing & MP4"],
    statusMn: "AI Дубляж · Десктоп",
    statusEn: "AI Dubbing · Desktop",
    colorHex: "#d6b092",
    accentHex: "#a84a2d",
    emblem: "microphone",
  },
  {
    id: "rainyvid",
    repoName: "rainyvid",
    title: "RAINYVID",
    stationMn: "Хөдөлгөөнт өргөө",
    stationEn: "Procedural Cinema",
    kind: "ai",
    tech: "TypeScript / Motion",
    summaryMn:
      "Storyboard-оос процедурын график, 3D дүрслэл болон локал дуутай MP4 видео рендерлэдэг бүтээлч студи.",
    summaryEn:
      "A code-first cinematic video studio turning storyboards into procedural 3D motion MP4 films.",
    featuresMn: ["Storyboard → MP4 рендер", "Процедурын 3D график", "Локал дуу хоолой нэгтгэл"],
    featuresEn: ["Storyboard to MP4", "Procedural 3D motion", "Integrated speech synthesis"],
    statusMn: "Видео студи · Десктоп",
    statusEn: "Video studio · Desktop",
    colorHex: "#d8a898",
    accentHex: "#b84437",
    emblem: "cinema",
  },
  {
    id: "rainyaioffice",
    repoName: "Rainyaioffice",
    title: "RAINY AI Office",
    stationMn: "Оюуны алба",
    stationEn: "AI Workforce Hall",
    kind: "ai",
    tech: "JavaScript / AI",
    summaryMn:
      "Байгууллагын хүмүүс, AI туслахууд, баримт бичиг болон гүйцэтгэлийг нэг ажлын орчинд нэгтгэх платформ.",
    summaryEn:
      "A Mongolian AI workforce environment uniting teams, AI assistants, documents and task delivery.",
    featuresMn: ["Багийн AI ажилтнууд", "Баримт ба ажлын урсгал", "Гүйцэтгэлийн хяналт"],
    featuresEn: ["Team AI assistants", "Documents & workflows", "Progress tracking"],
    statusMn: "AI Оффис платформ",
    statusEn: "AI Office platform",
    colorHex: "#9bc4b6",
    accentHex: "#26735d",
    emblem: "neural",
  },
  {
    id: "cinema3d",
    repoName: "rainy-cinema-3d",
    title: "RAINY CINEMA 3D",
    stationMn: "3D Театр",
    stationEn: "3D Auditorium",
    kind: "game",
    tech: "JavaScript / Three.js",
    summaryMn:
      "Three.js дээр бүтээсэн интерактив 3D кино танхим болон суудал сонгох тасалбарын платформ.",
    summaryEn:
      "An interactive Three.js 3D cinema auditorium paired with an accessible 2D seat-booking map.",
    featuresMn: ["3D суудлын харагдац", "2D хүртээмжтэй зураглал", "Олон театрын бүтэц"],
    featuresEn: ["3D seat view preview", "Accessible 2D seat map", "Multi-venue ticketing"],
    statusMn: "3D Веб платформ",
    statusEn: "3D Web platform",
    colorHex: "#c99bb3",
    accentHex: "#8f3b68",
    emblem: "cinema",
  },
  {
    id: "earth-signal",
    repoName: "earth-signal",
    title: "EARTH SIGNAL",
    stationMn: "Сансрын ажиглалт",
    stationEn: "Orbital Watch",
    kind: "ai",
    tech: "JavaScript / Geo",
    summaryMn:
      "Нээлттэй хиймэл дагуулын зураг, STAC каталог болон хөтөч доторх газарзүйн шинжилгээний ажлын орчин.",
    summaryEn:
      "An Earth observation workspace built on open satellite imagery, STAC catalogs and browser geo-analysis.",
    featuresMn: ["Хиймэл дагуулын зураг", "STAC нээлттэй каталог", "Хөтөч доторх шинжилгээ"],
    featuresEn: ["Open satellite imagery", "Public STAC catalogs", "In-browser geo analysis"],
    statusMn: "Газарзүйн шинжилгээ",
    statusEn: "Geospatial workspace",
    colorHex: "#87b5c9",
    accentHex: "#276a8c",
    emblem: "satellite",
  },
  {
    id: "carbon-esg",
    repoName: "carbon-esg",
    title: "Carbon ESG",
    stationMn: "Ногоон тооцоолуур",
    stationEn: "Steppe Ecology Lab",
    kind: "web",
    tech: "Python / TypeScript",
    summaryMn:
      "Монголын байгууллагуудад зориулсан ESG болон хүлэмжийн хийн тооцоолол, тайлагналтын платформ.",
    summaryEn:
      "A Mongolian-first ESG and greenhouse-gas accounting platform with web and Python API architecture.",
    featuresMn: ["Хүлэмжийн хийн тооцоо", "ESG тайлангийн бүтэц", "FastAPI + Next.js суурь"],
    featuresEn: ["GHG emissions accounting", "ESG compliance reports", "FastAPI + web frontend"],
    statusMn: "ESG Платформ",
    statusEn: "ESG Platform",
    colorHex: "#8ec29b",
    accentHex: "#2b7843",
    emblem: "leaf",
  },

  // ===================== RING 2: 26 SPECIALIZED TOOLS & EXPERIMENTS (29–54) =====================
  {
    id: "vyron",
    repoName: "VYRON",
    title: "VYRON Language",
    stationMn: "Хэлний дархан",
    stationEn: "Compiler Forge",
    kind: "software",
    tech: "Rust / Compiler",
    summaryMn:
      "Тодорхой нөлөө (explicit effects), найдвартай гүйцэтгэлд чиглэсэн туршилтын системийн програмчлалын хэл.",
    summaryEn:
      "An experimental Rust-built systems programming language focused on explicit effects and determinism.",
    featuresMn: ["Explicit effects загвар", "Compiler-enforced зааг", "Эхнээс нь бүтээсэн хөрвүүлэгч"],
    featuresEn: ["Explicit effect system", "Compiler-enforced safety", "Built from first principles"],
    statusMn: "Туршилтын хэл · Rust",
    statusEn: "Experimental lang · Rust",
    colorHex: "#c99b83",
    accentHex: "#9e4928",
    emblem: "terminal",
  },
  {
    id: "cipher1",
    repoName: "cipher1",
    title: "CIPHER-1 NEXUS",
    stationMn: "Нууцлалын цамхаг",
    stationEn: "Cipher Nexus",
    kind: "software",
    tech: "Rust / Research",
    summaryMn:
      "Өгөгдөл хувиргалт, эргэн сэргээгдэх боловсруулалт ба дамжуулалтын модульчлагдсан судалгааны төсөл.",
    summaryEn:
      "A Rust research architecture exploring modular reversible data preprocessing and transport.",
    featuresMn: ["Модульчлагдсан хувиргалт", "Эргэн сэргээх бүтэц", "Rust системийн туршилт"],
    featuresEn: ["Modular transforms", "Reversible pipeline", "Rust transport research"],
    statusMn: "Судалгаа · Rust",
    statusEn: "Research · Rust",
    colorHex: "#99a4bd",
    accentHex: "#44537a",
    emblem: "terminal",
  },
  {
    id: "suhsug",
    repoName: "suhsug",
    title: "Сүхбаатарын хурд",
    stationMn: "Хурдны бүртгэл",
    stationEn: "Steppe Speed Registry",
    kind: "web",
    tech: "Web / Registry",
    summaryMn:
      "Монгол үндэсний хэв маягтай, 8 оронтой утасны дугаараар морины сугалааны эрх шалгах вэб систем.",
    summaryEn:
      "A Mongolian heritage web registry for verifying horse-raffle tickets by 8-digit phone number.",
    featuresMn: ["8 оронтой дугаараар хайх", "Гүйлгээ ба эрх баталгаажуулалт", "Үндэсний хэв маяг"],
    featuresEn: ["Instant 8-digit lookup", "Verified ticket receipts", "Mongolian visual theme"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://suhsug.vercel.app/",
    colorHex: "#d6b983",
    accentHex: "#b36f24",
    emblem: "horse",
  },
  {
    id: "reelshort",
    repoName: "reelshort",
    title: "ReelShort MN",
    stationMn: "Богино цуврал",
    stationEn: "Short Drama Pavilion",
    kind: "web",
    tech: "TypeScript / Media",
    summaryMn:
      "Монгол хэлтэй богино цуврал, кино каталог үзэхэд зориулсан вэб платформ.",
    summaryEn:
      "A dedicated Mongolian web streaming catalog crafted for vertical short-form drama series.",
    featuresMn: ["Кино цувралын каталог", "Гар утас ба дэлгэцэнд нийцтэй", "Хурдан анги шилжилт"],
    featuresEn: ["Curated drama catalog", "Responsive viewing UI", "Fast episode switching"],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://reelshort-gray.vercel.app/",
    colorHex: "#d19aa3",
    accentHex: "#b53f55",
    emblem: "cinema",
  },
  {
    id: "oneliveub",
    repoName: "oneliveub",
    title: "ONE LIVE HUB",
    stationMn: "Шууд дамжуулалт",
    stationEn: "Live Broadcast Hub",
    kind: "web",
    tech: "JavaScript / Live",
    summaryMn:
      "Админ гарчиг, холбоосоо шинэчлэхэд үзэгчдийн дэлгэц хэдхэн секундэд автоматаар шинэчлэгддэг шууд дамжуулалтын төв.",
    summaryEn:
      "A lightweight broadcast hub where admin stream updates sync to viewer screens within seconds.",
    featuresMn: ["Шууд гарчиг ба холбоос", "Автомат дэлгэц шинэчлэлт", "Хялбар админ удирдлага"],
    featuresEn: ["Live stream switcher", "Instant viewer refresh", "Minimal admin console"],
    statusMn: "Шууд дамжуулалтын вэб",
    statusEn: "Live broadcast web app",
    colorHex: "#cf9e84",
    accentHex: "#c24c2b",
    emblem: "signal",
  },
  {
    id: "rainyqr",
    repoName: "Rainyqr",
    title: "RAINY QR Secure",
    stationMn: "QR Баримтын өртөө",
    stationEn: "QR Document Vault",
    kind: "web",
    tech: "JavaScript / QR",
    summaryMn:
      "Байгууллагын PDF баримтыг QR код болгон үүсгэж, утасны камераар бүртгэлгүй шууд үзэх түгээлтийн систем.",
    summaryEn:
      "An organizational PDF distribution app turning documents into instant scannable QR links.",
    featuresMn: ["PDF → QR PNG үүсгэх", "Бүртгэлгүй шууд үзэх", "Аюулгүй хуваалцах холбоос"],
    featuresEn: ["Instant QR PNG export", "Zero-login viewer", "Secure link distribution"],
    statusMn: "QR Түгээлтийн вэб",
    statusEn: "QR Distribution app",
    colorHex: "#9ac2c4",
    accentHex: "#2a7c82",
    emblem: "qr",
  },
  {
    id: "itsupport",
    repoName: "itsupport",
    title: "IT Тусламж by RAINY",
    stationMn: "IT үйлчилгээний төв",
    stationEn: "IT Care Station",
    kind: "web",
    tech: "TypeScript / Service",
    summaryMn:
      "Алсын зайны тусламж, программ суулгалт, компьютерийн алдаа засвар захиалах Монгол үйлчилгээний сайт.",
    summaryEn:
      "A Mongolian IT support booking website for remote troubleshooting, setup and business care.",
    featuresMn: ["Алсын зайны тусламж", "Үйлчилгээний захиалга", "Байгууллагын IT дэмжлэг"],
    featuresEn: ["Remote troubleshooting", "Online service booking", "Business IT support"],
    statusMn: "Үйлчилгээний вэб",
    statusEn: "Service website",
    colorHex: "#8fb3cf",
    accentHex: "#2e6596",
    emblem: "shield",
  },
  {
    id: "rainymine",
    repoName: "Rainymine",
    title: "RAINYMINE 2026",
    stationMn: "Уурхайн хяналт",
    stationEn: "Ops Telemetry Ger",
    kind: "software",
    tech: "Python / Desktop",
    summaryMn:
      "Монгол болон Англи хэлтэй, интернэтгүй ажилладаг десктоп систем ба гүйцэтгэлийн хяналтын программ.",
    summaryEn:
      "A bilingual MN / EN offline desktop application engineered for structured local operations.",
    featuresMn: ["Монгол / English интерфэйс", "Локал бие даасан ажиллагаа", "v1.0 release шалгуур"],
    featuresEn: ["MN / EN desktop UI", "Offline-first reliability", "v1.0 release candidate"],
    statusMn: "Десктоп · v1.0 RC",
    statusEn: "Desktop · v1.0 RC",
    colorHex: "#c9b385",
    accentHex: "#967126",
    emblem: "terminal",
  },
  {
    id: "mass-sms",
    repoName: "mass_sms",
    title: "Mass SMS",
    stationMn: "Зарлалын өртөө",
    stationEn: "SMS Dispatch Ger",
    kind: "web",
    tech: "TypeScript / API",
    summaryMn:
      "Монголын байгууллагуудад зориулсан зөвшөөрөлд суурилсан бөөн SMS илгээх API-first платформ.",
    summaryEn:
      "A permission-based Mongolian bulk SMS platform designed with an API-first web & mobile backend.",
    featuresMn: ["Зөвшөөрөлд суурилсан SMS", "API-first бүтэц", "Веб болон мобайл холболт"],
    featuresEn: ["Opt-in SMS campaigns", "API-first architecture", "Web & mobile ready"],
    statusMn: "Харилцааны платформ",
    statusEn: "Messaging platform",
    colorHex: "#95bda4",
    accentHex: "#2f7a53",
    emblem: "chat",
  },
  {
    id: "agent-crm",
    repoName: "rainy-agent-crm",
    title: "RAINY Agent CRM",
    stationMn: "Агентын бүртгэл",
    stationEn: "Agent Registry Ger",
    kind: "web",
    tech: "TypeScript / SQL",
    summaryMn:
      "5,000 хүртэлх мөр CSV импорт, экспорт болон хайлттай Монгол хэл дээрх агентын CRM систем.",
    summaryEn:
      "A Mongolian agent CRM supporting admin sessions, search and 5,000-row CSV import/export.",
    featuresMn: ["Агент CRUD ба хайлт", "5,000 мөр CSV импорт", "Админ эрхийн удирдлага"],
    featuresEn: ["Agent CRUD & search", "5,000-row CSV import", "Admin session control"],
    statusMn: "CRM Вэб систем",
    statusEn: "CRM Web system",
    colorHex: "#91b0c4",
    accentHex: "#326485",
    emblem: "shop",
  },
  {
    id: "workspace-fb",
    repoName: "rainy_workspace-fb",
    title: "RAINY Social Workspace",
    stationMn: "Нийтлэлийн хуваарь",
    stationEn: "Social Scheduler",
    kind: "software",
    tech: "JavaScript / Extension",
    summaryMn:
      "Сошиал группийн нийтлэлийн дараалал, хуваарь, зарын мэдээлэл ба явцын тайлан удирдах хөтчийн өргөтгөл.",
    summaryEn:
      "A Mongolian browser extension for scheduling group posts, organizing listings and tracking progress.",
    featuresMn: ["Нийтлэлийн дараалал, хуваарь", "Явцын дэлгэрэнгүй тайлан", "Лицензийн удирдлага"],
    featuresEn: ["Post queue & schedule", "Progress analytics", "License management"],
    statusMn: "Хөтчийн өргөтгөл",
    statusEn: "Browser extension",
    colorHex: "#96a8cf",
    accentHex: "#3a57a3",
    emblem: "signal",
  },
  {
    id: "rainy-market",
    repoName: "rainy-market",
    title: "RAINY MARKET",
    stationMn: "Зах зээлийн өргөө",
    stationEn: "Steppe Bazaar",
    kind: "web",
    tech: "TypeScript / Commerce",
    summaryMn:
      "Бүтээгдэхүүний ангилал, хайлт болон хадгалагддаг сагстай Монгол хоёр хэлтэй цахим худалдааны загвар.",
    summaryEn:
      "A bilingual Mongolian e-commerce storefront featuring category filters, search and persistent cart.",
    featuresMn: ["6 ангилал, бүтээгдэхүүн хайлт", "Хадгалагддаг сагс", "Хоёр хэлтэй интерфэйс"],
    featuresEn: ["6 categories & search", "Persistent shopping cart", "Bilingual storefront"],
    statusMn: "Худалдааны загвар",
    statusEn: "Marketplace demo",
    colorHex: "#87bd9e",
    accentHex: "#297a4f",
    emblem: "shop",
  },
  {
    id: "taro",
    repoName: "Taro",
    title: "RAINY Тарот",
    stationMn: "Мэргэ төлгийн өргөө",
    stationEn: "Tarot Reading Ger",
    kind: "game",
    tech: "JavaScript / Interactive",
    summaryMn:
      "Бүрэн Монгол интерфэйстэй, 78 картын сан, нэг ба гурван карт болон Кельтийн загалмай дэлгэлттэй апп.",
    summaryEn:
      "A full Mongolian 78-card tarot reading experience with 1-card, 3-card and Celtic Cross spreads.",
    featuresMn: ["78 картын бүрэн тайлбар", "Кельтийн загалмай дэлгэлт", "Карт төвтэй цэвэр дизайн"],
    featuresEn: ["78-card Mongolian deck", "Celtic Cross spread", "Minimal card-first UI"],
    statusMn: "Интерактив вэб",
    statusEn: "Interactive web app",
    colorHex: "#b69bc9",
    accentHex: "#6f4494",
    emblem: "tarot",
  },
  {
    id: "pc-health",
    repoName: "RAINY-PC-Health",
    title: "RAINY PC Health",
    stationMn: "Компьютерийн оношилгоо",
    stationEn: "System Diagnostics",
    kind: "software",
    tech: "C# / Desktop",
    summaryMn:
      "Компьютерийн эрүүл мэнд, диск, санах ой, ачааллыг ойлгомжтой харуулах үнэгүй Монгол оношилгооны программ.",
    summaryEn:
      "A free Mongolian desktop utility offering clear, honest hardware and system health diagnostics.",
    featuresMn: ["Шуурхай эрүүл мэндийн шалгалт", "Ойлгомжтой Монгол тайлбар", "Хэрэгтэй үед тусламж"],
    featuresEn: ["Instant health diagnostics", "Plain Mongolian guidance", "Lightweight C# client"],
    statusMn: "Десктоп · C#",
    statusEn: "Desktop · C#",
    colorHex: "#8cc4b4",
    accentHex: "#248069",
    emblem: "pharmacy",
  },
  {
    id: "boro-ocr",
    repoName: "BoroOCRmac",
    title: "BoroOCR macOS",
    stationMn: "Дэлгэц уншигч",
    stationEn: "Vision OCR Lab",
    kind: "ai",
    tech: "Python / macOS",
    summaryMn:
      "Дэлгэцийн сонгосон хэсгээс Монгол текст, асуултыг vision AI ашиглан таньж тайлбарладаг macOS апп.",
    summaryEn:
      "A macOS desktop utility capturing any screen region for instant Mongolian vision OCR & answers.",
    featuresMn: ["Дэлгэцийн хэсэг сонгох", "Монгол текст танилт", "DMG шууд суулгац"],
    featuresEn: ["Region screen capture", "Mongolian vision OCR", "Standalone DMG build"],
    statusMn: "macOS · AI OCR",
    statusEn: "macOS · AI OCR",
    colorHex: "#a2b8cf",
    accentHex: "#39628f",
    emblem: "neural",
  },
  {
    id: "teamsai",
    repoName: "teamsai",
    title: "BORO 1.5 AI",
    stationMn: "Шууд хариултын өргөө",
    stationEn: "Instant QA Engine",
    kind: "ai",
    tech: "Python / AI",
    summaryMn:
      "Энгийн асуулт болон OCR-оор эвдэрсэн сонголтуудыг утгаар нь сэргээн шууд хариулдаг AI туслах.",
    summaryEn:
      "A resilient AI question solver handling freeform queries and noisy OCR multiple-choice text.",
    featuresMn: ["Утгаар сэргээх боловсруулалт", "Шуурхай хариултын горим", "Монгол хэл дээр оновчтой"],
    featuresEn: ["Noisy OCR recovery", "Direct answer pipeline", "Mongolian text tuning"],
    statusMn: "AI Хэрэгсэл · Python",
    statusEn: "AI Tool · Python",
    colorHex: "#9ec4cf",
    accentHex: "#2f778c",
    emblem: "neural",
  },
  {
    id: "backhere",
    repoName: "backhere",
    title: "BackHere Desktop",
    stationMn: "Ажлын хадгалалт",
    stationEn: "Session Snapshots",
    kind: "software",
    tech: "Python / Desktop",
    summaryMn:
      "Ажлаа яг хаана орхисноо локал дээр хадгалж, дараа нь бүртгэлгүйгээр нэг товшилтоор үргэлжлүүлдэг десктоп апп.",
    summaryEn:
      "A zero-account local desktop utility that snapshots your workspace so you pick up right where you left off.",
    featuresMn: ["Ажлын төлөв хадгалах", "Бүртгэлгүй, бүрэн локал", "x64 ба 32-bit дэмжлэг"],
    featuresEn: ["One-click workspace restore", "100% local & private", "Broad desktop support"],
    statusMn: "Десктоп · v0.6.1",
    statusEn: "Desktop · v0.6.1",
    colorHex: "#c9b595",
    accentHex: "#8c6532",
    emblem: "download",
  },
  {
    id: "openwatch",
    repoName: "OPENWATCH-MONGOLIA",
    title: "OpenWatch Mongolia",
    stationMn: "Ажиглалтын өртөө",
    stationEn: "Open Evidence Desk",
    kind: "ai",
    tech: "Python / Open Data",
    summaryMn:
      "Монголын нийтийн мэдээллийн RSS/Atom архив, локал AI шинжилгээ ба нотолгоонд суурилсан тайлангийн платформ.",
    summaryEn:
      "An evidence-driven Mongolian public-feed archive combining RSS/Atom indexing with local AI review.",
    featuresMn: ["RSS/Atom мэдээллийн архив", "Локал AI шинжилгээ", "Хүний хяналттай тайлан"],
    featuresEn: ["Public RSS/Atom archive", "Local AI verification", "Human-reviewed reports"],
    statusMn: "Нээлттэй өгөгдлийн платформ",
    statusEn: "Open data platform",
    colorHex: "#8db8c4",
    accentHex: "#2c6d80",
    emblem: "radar",
  },
  {
    id: "lead-finder",
    repoName: "RAINY-Lead-Finder",
    title: "RAINY Lead Finder",
    stationMn: "Харилцагч хайгч",
    stationEn: "Lead Discovery Ger",
    kind: "web",
    tech: "JavaScript / SQLite",
    summaryMn:
      "Нэмэлт npm сангүй цэвэр Node.js + SQLite дээр бүтээсэн нийтийн зар хайлт ба CRM систем.",
    summaryEn:
      "A zero-dependency Node.js + SQLite public-listing discovery, SSE and lightweight CRM platform.",
    featuresMn: ["Түлхүүр үгээр хайлт", "SQLite WAL + SSE шинэчлэлт", "Цэвэр dependency-гүй цөм"],
    featuresEn: ["Keyword listing radar", "SQLite WAL + live SSE", "Zero runtime dependencies"],
    statusMn: "CRM & Discovery SaaS",
    statusEn: "CRM & Discovery SaaS",
    colorHex: "#9ac49b",
    accentHex: "#317a3b",
    emblem: "radar",
  },
  {
    id: "ithelpdesk",
    repoName: "ithelpdesk",
    title: "RAINY Remote",
    stationMn: "Алсын холболт",
    stationEn: "Remote Desk Relay",
    kind: "software",
    tech: "C# / Bun Relay",
    summaryMn:
      "Нэмэлт программ шаардахгүй, өөрөө шууд ажилладаг Монгол интерфэйстэй алсын дэлгэцийн тусламжийн систем.",
    summaryEn:
      "A self-contained Mongolian remote desktop support client paired with a fast TypeScript relay.",
    featuresMn: ["Шууд ажилладаг C# клиент", "Хурдан TypeScript relay", "Монгол тусламжийн цонх"],
    featuresEn: ["Zero-dependency C# client", "Low-latency relay server", "Mongolian helpdesk UI"],
    statusMn: "Алсын тусламж · C#",
    statusEn: "Remote support · C#",
    colorHex: "#93adc9",
    accentHex: "#325b8c",
    emblem: "mobile",
  },
  {
    id: "bindrune",
    repoName: "Bindrune",
    title: "RAINY Bindrune Studio",
    stationMn: "Тамга урлалын өргөө",
    stationEn: "Sigil & Rune Forge",
    kind: "game",
    tech: "HTML / SVG Studio",
    summaryMn:
      "Бэлгэдлийн бичээс, тамга хэлбэрийн SVG урлал бүтээх хөнгөн, API шаардахгүй интерактив студи.",
    summaryEn:
      "A responsive client-side SVG studio for crafting geometric Elder Futhark and Ogham bindrunes.",
    featuresMn: ["Интерактив SVG урлал", "Тэг хамааралтай локал апп", "Шууд татаж авах боломж"],
    featuresEn: ["Interactive SVG composition", "Zero external dependencies", "Instant vector export"],
    statusMn: "Бүтээлч SVG студи",
    statusEn: "Creative SVG studio",
    colorHex: "#c9a88b",
    accentHex: "#8c522b",
    emblem: "crystal",
  },
  {
    id: "rainyking",
    repoName: "RAINYKING",
    title: "RAINY Transparency",
    stationMn: "Нээлттэй мэдээлэл",
    stationEn: "Open Data Pavilion",
    kind: "web",
    tech: "Python / Open Data",
    summaryMn:
      "Монголын нээлттэй өгөгдлийн сан, статистикийн эх сурвалжуудыг цэгцтэй харуулах мэдээллийн платформ.",
    summaryEn:
      "A Mongolian open-data transparency portal organizing public datasets and endpoint validations.",
    featuresMn: ["Нээлттэй өгөгдлийн индекс", "Эх сурвалж баталгаажуулалт", "Цэгцтэй хайлтын систем"],
    featuresEn: ["Open dataset directory", "Endpoint schema checks", "Structured public search"],
    statusMn: "Нээлттэй өгөгдлийн төсөл",
    statusEn: "Open data project",
    colorHex: "#8fb8c9",
    accentHex: "#2d6f8a",
    emblem: "compass",
  },
  {
    id: "apex-cluster",
    repoName: "Apex-Text-Cluster",
    title: "Apex Text Cluster",
    stationMn: "Бүлэглэлийн өргөө",
    stationEn: "Text Clustering Lab",
    kind: "ai",
    tech: "Python / NLP",
    summaryMn:
      "Нэг файлд багтсан, интернэтгүй ажилладаг текст бүлэглэлийн алгоритмын судалгааны бүтээл.",
    summaryEn:
      "A self-contained, offline single-file NLP research implementation for high-speed text clustering.",
    featuresMn: ["Нэг файлын цэвэр бүтэц", "Офлайн кластер алгоритм", "Монгол / English заавар"],
    featuresEn: ["Single-file clean engine", "Offline clustering pipeline", "Bilingual documentation"],
    statusMn: "NLP Судалгаа · Python",
    statusEn: "NLP Research · Python",
    colorHex: "#97b2c7",
    accentHex: "#3a6385",
    emblem: "neural",
  },
  {
    id: "jisheesite",
    repoName: "jisheesite",
    title: "FORMA 3D Showcase",
    stationMn: "3D Жишиг өргөө",
    stationEn: "3D Architecture Demo",
    kind: "game",
    tech: "Three.js / GLB",
    summaryMn:
      "Өөрийн GLB 3D модель болон текстуртай, Монгол хэлтэй байгууллагын 3D архитектурын жишиг вэб.",
    summaryEn:
      "A Mongolian Three.js architectural showcase featuring custom GLB models and interactive views.",
    featuresMn: ["Custom GLB 3D модель", "Интерактив камер эргүүлэлт", "Байгууллагын жишиг дизайн"],
    featuresEn: ["Custom GLB 3D models", "Interactive camera orbit", "Studio showcase layout"],
    statusMn: "3D Архитектур вэб",
    statusEn: "3D Architecture demo",
    colorHex: "#bdb599",
    accentHex: "#736939",
    emblem: "arch",
  },
  {
    id: "mongolz",
    repoName: "mongolz",
    title: "MONGOLZ Interactive",
    stationMn: "Цэнгээний өргөө",
    stationEn: "Mongolz UI Arena",
    kind: "game",
    tech: "TypeScript / Next.js",
    summaryMn:
      "Монгол ба Англи хэлний шилжилттэй, гар утас болон дэлгэцэнд тохирсон интерактив тоглоомын танхимын UI загвар.",
    summaryEn:
      "A bilingual Mongolian-first interactive entertainment lobby UI built with React and TypeScript.",
    featuresMn: ["MN / EN шууд шилжилт", "Responsive танхимын UI", "Хурдан React архитектур"],
    featuresEn: ["Instant MN / EN switch", "Responsive lobby layout", "Modern React architecture"],
    statusMn: "UI Прототип · Next.js",
    statusEn: "UI Prototype · Next.js",
    colorHex: "#c99992",
    accentHex: "#a33c32",
    emblem: "game",
  },
  {
    id: "toirog",
    repoName: "toirog",
    title: "ТОЙРОГ",
    stationMn: "Тойрог өргөө",
    stationEn: "Circle Tarot Web",
    kind: "game",
    tech: "Web / Tarot",
    summaryMn:
      "78 картын Монгол таротын бүрэн вэб туршлага — тойрог хэлбэрийн уншилга, цэгцтэй тайлбартай.",
    summaryEn:
      "A dedicated 78-card Mongolian tarot web experience with circular spread layouts and clean typography.",
    featuresMn: ["78 картын Монгол сан", "Тойрог хэлбэрийн дэлгэлт", "Шууд вэб ашиглалт"],
    featuresEn: ["78-card Mongolian deck", "Circular spread flow", "Clean web deployment"],
    statusMn: "Интерактив вэб",
    statusEn: "Interactive web app",
    colorHex: "#a99bc9",
    accentHex: "#5d4899",
    emblem: "tarot",
  },
];

const PROJECT_IMPERIAL_META: Record<
  string,
  {
    district: RainyDistrictId;
    archStyle: RainyArchStyle;
    v2AssetType: RainyV2AssetType;
    sizeTier: RainyScaleTier;
  }
> = {
  // 1. Хархорум — Grand Golden Khan Residences, Royal Libraries, Admin & Ceremonial Halls (8)
  studio: { district: "kharkhorum", archStyle: "khan_pavilion", v2AssetType: "golden_khan_residence", sizeTier: "monumental" },
  "rainy-island": { district: "kharkhorum", archStyle: "khan_pavilion", v2AssetType: "golden_khan_residence", sizeTier: "monumental" },
  "rainy-portfolio": { district: "kharkhorum", archStyle: "khan_pavilion", v2AssetType: "royal_library", sizeTier: "large" },
  oneliveub: { district: "kharkhorum", archStyle: "creative_palace", v2AssetType: "creative_arts_palace", sizeTier: "large" },
  rainyking: { district: "kharkhorum", archStyle: "merchant_hq", v2AssetType: "imperial_admin_complex", sizeTier: "medium" },
  "carbon-esg": { district: "kharkhorum", archStyle: "merchant_hq", v2AssetType: "imperial_admin_complex", sizeTier: "medium" },
  openwatch: { district: "kharkhorum", archStyle: "merchant_hq", v2AssetType: "tech_headquarters", sizeTier: "medium" },
  reelshort: { district: "kharkhorum", archStyle: "creative_palace", v2AssetType: "creative_arts_palace", sizeTier: "medium" },

  // 2. Технологийн дүүрэг — Knowledge Palace, 31m Sky Observatory Tower, 29m Comms Tower, Creative Arts Palace (12)
  llm: { district: "eternal_sky", archStyle: "intelligence_palace", v2AssetType: "knowledge_palace", sizeTier: "landmark" },
  voice: { district: "eternal_sky", archStyle: "sound_tower", v2AssetType: "communication_tower", sizeTier: "landmark" },
  video: { district: "eternal_sky", archStyle: "creative_palace", v2AssetType: "creative_arts_palace", sizeTier: "landmark" },
  "earth-signal": { district: "eternal_sky", archStyle: "observatory_dome", v2AssetType: "observatory_tower", sizeTier: "landmark" },
  "apex-cluster": { district: "eternal_sky", archStyle: "observatory_dome", v2AssetType: "engineering_complex", sizeTier: "monumental" },
  rainyaioffice: { district: "eternal_sky", archStyle: "intelligence_palace", v2AssetType: "knowledge_palace", sizeTier: "large" },
  borodub: { district: "eternal_sky", archStyle: "sound_tower", v2AssetType: "communication_tower", sizeTier: "large" },
  rainyvid: { district: "eternal_sky", archStyle: "observatory_dome", v2AssetType: "observatory_tower", sizeTier: "large" },
  teamsai: { district: "eternal_sky", archStyle: "intelligence_palace", v2AssetType: "knowledge_palace", sizeTier: "large" },
  proptech: { district: "eternal_sky", archStyle: "tech_academy", v2AssetType: "imperial_academy", sizeTier: "large" },
  pharmacy: { district: "eternal_sky", archStyle: "intelligence_palace", v2AssetType: "royal_library", sizeTier: "medium" },
  "boro-ocr": { district: "eternal_sky", archStyle: "intelligence_palace", v2AssetType: "royal_library", sizeTier: "medium" },

  // 3. Худалдааны дүүрэг — Grand Trading Palace, Tech HQ, Monumental Admin Complex, Ceremonial Halls (9)
  "rainy-market": { district: "silk_road", archStyle: "imperial_market", v2AssetType: "trading_palace", sizeTier: "landmark" },
  socialtool: { district: "silk_road", archStyle: "trading_complex", v2AssetType: "tech_headquarters", sizeTier: "monumental" },
  "agent-crm": { district: "silk_road", archStyle: "merchant_hq", v2AssetType: "imperial_admin_complex", sizeTier: "monumental" },
  boost: { district: "silk_road", archStyle: "trading_complex", v2AssetType: "tech_headquarters", sizeTier: "large" },
  "workspace-fb": { district: "silk_road", archStyle: "imperial_market", v2AssetType: "trading_palace", sizeTier: "large" },
  beauty: { district: "silk_road", archStyle: "trading_complex", v2AssetType: "ceremonial_hall", sizeTier: "medium" },
  "lead-finder": { district: "silk_road", archStyle: "trading_complex", v2AssetType: "ceremonial_hall", sizeTier: "medium" },
  "mass-sms": { district: "silk_road", archStyle: "sound_tower", v2AssetType: "communication_tower", sizeTier: "medium" },
  connect: { district: "silk_road", archStyle: "observatory_dome", v2AssetType: "engineering_complex", sizeTier: "medium" },

  // 4. Үйлчилгээний дүүрэг — Monumental Stone Fortress, Tall Watchtower, Courtyard Complexes (9)
  borosec: { district: "ortoo_network", archStyle: "admin_complex", v2AssetType: "stone_fortress", sizeTier: "monumental" },
  cipher1: { district: "ortoo_network", archStyle: "admin_complex", v2AssetType: "tall_watchtower", sizeTier: "monumental" },
  kuber: { district: "ortoo_network", archStyle: "admin_complex", v2AssetType: "stone_fortress", sizeTier: "large" },
  itsupport: { district: "ortoo_network", archStyle: "caravan_hall", v2AssetType: "courtyard_complex", sizeTier: "large" },
  rainyqr: { district: "ortoo_network", archStyle: "admin_complex", v2AssetType: "tall_watchtower", sizeTier: "medium" },
  ithelpdesk: { district: "ortoo_network", archStyle: "caravan_hall", v2AssetType: "courtyard_complex", sizeTier: "medium" },
  chatbot: { district: "ortoo_network", archStyle: "sound_tower", v2AssetType: "tall_watchtower", sizeTier: "medium" },
  downloader: { district: "ortoo_network", archStyle: "artisan_workshop", v2AssetType: "craftsman_complex", sizeTier: "small" },
  "pc-health": { district: "ortoo_network", archStyle: "caravan_hall", v2AssetType: "courtyard_complex", sizeTier: "small" },

  // 5. Соёл, бүтээлийн дүүрэг — Massive Imperial Academy (VYRON), Royal Library, Craftsman Complex (9)
  vyron: { district: "artisans_guild", archStyle: "tech_academy", v2AssetType: "imperial_academy", sizeTier: "landmark" },
  cinema3d: { district: "artisans_guild", archStyle: "creative_palace", v2AssetType: "creative_arts_palace", sizeTier: "monumental" },
  teacher: { district: "artisans_guild", archStyle: "tech_academy", v2AssetType: "royal_library", sizeTier: "large" },
  rainymine: { district: "artisans_guild", archStyle: "artisan_workshop", v2AssetType: "craftsman_complex", sizeTier: "large" },
  mobile: { district: "artisans_guild", archStyle: "artisan_workshop", v2AssetType: "craftsman_complex", sizeTier: "medium" },
  jisheesite: { district: "artisans_guild", archStyle: "creative_palace", v2AssetType: "ceremonial_hall", sizeTier: "medium" },
  bindrune: { district: "artisans_guild", archStyle: "tech_academy", v2AssetType: "engineering_complex", sizeTier: "medium" },
  pdf: { district: "artisans_guild", archStyle: "artisan_workshop", v2AssetType: "craftsman_complex", sizeTier: "small" },
  backhere: { district: "artisans_guild", archStyle: "artisan_workshop", v2AssetType: "craftsman_complex", sizeTier: "small" },

  // 6. Спорт, амралтын дүүрэг — Ceremonial Hall, Horse Relay Stations, Courtyard Homesteads (7)
  suhsug: { district: "swift_steeds", archStyle: "imperial_market", v2AssetType: "ceremonial_hall", sizeTier: "large" },
  morinuraldaan: { district: "swift_steeds", archStyle: "ortoo_stable", v2AssetType: "horse_relay_station", sizeTier: "small" },
  ubdelivery: { district: "swift_steeds", archStyle: "caravan_hall", v2AssetType: "courtyard_complex", sizeTier: "small" },
  suuder: { district: "swift_steeds", archStyle: "ortoo_stable", v2AssetType: "horse_relay_station", sizeTier: "small" },
  mongolz: { district: "swift_steeds", archStyle: "royal_ger", v2AssetType: "courtyard_complex", sizeTier: "small" },
  toirog: { district: "swift_steeds", archStyle: "royal_ger", v2AssetType: "courtyard_complex", sizeTier: "small" },
  taro: { district: "swift_steeds", archStyle: "ortoo_stable", v2AssetType: "horse_relay_station", sizeTier: "small" },
};

const DISTRICT_ORDER: Record<RainyDistrictId, number> = {
  kharkhorum: 0,
  eternal_sky: 1,
  silk_road: 2,
  ortoo_network: 3,
  artisans_guild: 4,
  swift_steeds: 5,
};

const TIER_SKYLINE_RANK: Record<RainyScaleTier, number> = {
  landmark: 0,
  monumental: 1,
  large: 2,
  medium: 3,
  small: 4,
};

function buildOrderedEmpireProjects(): RainyProject[] {
  // Place Enormous Imperial Landmarks & Monumental State Palaces strategically in the Inner Core (ring 0),
  // Monumental/Large/Medium complexes & skyline towers in Middle Districts (ring 1),
  // and Medium/Small residential, craft & horse-relay neighborhoods + outer beacon towers in Outer Quarters (ring 2).
  const bySkyline = [...RAW_PROJECTS].sort((a, b) => {
    const ma = PROJECT_IMPERIAL_META[a.id];
    const mb = PROJECT_IMPERIAL_META[b.id];
    const rankDiff =
      TIER_SKYLINE_RANK[ma?.sizeTier ?? "medium"] - TIER_SKYLINE_RANK[mb?.sizeTier ?? "medium"];
    if (rankDiff !== 0) return rankDiff;
    return DISTRICT_ORDER[ma?.district ?? "kharkhorum"] - DISTRICT_ORDER[mb?.district ?? "kharkhorum"];
  });

  const ring0 = bySkyline.slice(0, 10); // 6 landmarks + 4 monumental
  const ring1 = bySkyline.slice(10, 28); // 4 monumental + 14 large (mixed heights & tall navigation towers)
  const ring2 = bySkyline.slice(28); // 16 medium + 10 small (varied residential, commercial & relay quarters)

  // Within each urban ring, arrange cleanly by Imperial District while alternating heights so skyline breathes naturally
  const orderedRaw: RawProjectDef[] = [];
  for (const slice of [ring0, ring1, ring2]) {
    const sorted = [...slice].sort((a, b) => {
      const ma = PROJECT_IMPERIAL_META[a.id];
      const mb = PROJECT_IMPERIAL_META[b.id];
      const da = DISTRICT_ORDER[ma?.district ?? "kharkhorum"];
      const db = DISTRICT_ORDER[mb?.district ?? "kharkhorum"];
      if (da !== db) return da - db;
      return a.id > b.id ? 1 : -1;
    });
    orderedRaw.push(...sorted);
  }

  return orderedRaw.map((item, index) => {
    const pos = { ...getRainyStationPosition(index), ...UB_LOTS[index === 2 ? 54 : index] };
    const meta = PROJECT_IMPERIAL_META[item.id] ?? {
      district: "kharkhorum" as RainyDistrictId,
      archStyle: "royal_ger" as RainyArchStyle,
      v2AssetType: "courtyard_complex" as RainyV2AssetType,
      sizeTier: "medium" as RainyScaleTier,
    };
    return {
      id: item.id,
      repoName: item.repoName,
      creationId: `rainy-proj-${item.id}`,
      title: item.title,
      stationName: { mn: item.stationMn, en: item.stationEn },
      kind: item.kind,
      district: meta.district,
      archStyle: meta.archStyle,
      v2AssetType: meta.v2AssetType,
      sizeTier: meta.sizeTier,
      tech: item.tech,
      summary: { mn: item.summaryMn, en: item.summaryEn },
      features: { mn: item.featuresMn, en: item.featuresEn },
      status: { mn: item.statusMn, en: item.statusEn },
      website: safePublicUrl(item.website) ?? undefined,
      colorHex: item.colorHex,
      accentHex: item.accentHex,
      emblem: item.emblem,
      ring: pos.ring,
      index,
      x: pos.x,
      z: pos.z,
      yaw: pos.yaw,
    };
  });
}

const existingProjects = buildOrderedEmpireProjects();

export const RAINY_PROJECTS: RainyProject[] = [
  ...existingProjects,
  {
    id: "rainy-movie",
    repoName: "Rainy-movie",
    creationId: "rainy-proj-rainy-movie",
    title: "KINOMON · Rainy Movie",
    stationName: { mn: "Кино төв", en: "Cinema" },
    district: "artisans_guild",
    archStyle: "creative_palace",
    v2AssetType: "courtyard_complex",
    sizeTier: "medium",
    kind: "web",
    tech: "Next.js / TypeScript / PostgreSQL / Prisma",
    summary: {
      mn: "Киноны мэдээллийг Монгол хэлээр үзэх, хайх, редакторын хяналтаар нийтлэх каталог.",
      en: "A Mongolian-language movie catalog with search and editorial publishing.",
    },
    features: {
      mn: ["TMDB постер, киноны мэдээлэл", "Монгол тайлбар ба хайлт", "Редакторын хяналттай нийтлэл"],
      en: ["TMDB posters and metadata", "Mongolian descriptions and search", "Editorial publishing workflow"],
    },
    status: { mn: "Кино каталог", en: "Movie catalog" },
    colorHex: "#e7b177",
    accentHex: "#b35d2b",
    emblem: "cinema",
    index: existingProjects.length,
    ring: 0,
    ...UB_LOTS[2],
  },
];

export function getDistrictById(id: RainyDistrictId): RainyDistrictDef {
  return RAINY_DISTRICTS.find((d) => d.id === id) ?? RAINY_DISTRICTS[0];
}

export function filterProjectsByDistrict(
  district: "all" | RainyDistrictId,
  query = "",
): RainyProject[] {
  const q = query.trim().toLowerCase();
  return getAllPortfolioProjects().filter((p) => {
    if (district !== "all" && p.district !== district) return false;
    if (!q) return true;
    const distDef = getDistrictById(p.district);
    const archLabel = RAINY_ARCH_LABELS[p.archStyle];
    const cityProfile = getCityProjectProfile(p.id);
    const haystack = [
      p.title,
      p.repoName,
      p.tech,
      p.stationName.mn,
      p.stationName.en,
      p.summary.mn,
      p.summary.en,
      distDef.name.mn,
      distDef.name.en,
      cityProfile?.building.mn ?? "",
      cityProfile?.building.en ?? "",
      archLabel.mn,
      archLabel.en,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function filterProjectsByKind(
  kind: "all" | ProjectKind,
  query = "",
): RainyProject[] {
  const q = query.trim().toLowerCase();
  return RAINY_PROJECTS.filter((p) => {
    if (kind !== "all" && p.kind !== kind) return false;
    if (!q) return true;
    const haystack = [
      p.title,
      p.repoName,
      p.tech,
      p.stationName.mn,
      p.stationName.en,
      p.summary.mn,
      p.summary.en,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

let DYNAMIC_ADMIN_PROJECTS: RainyProject[] = [];

export function setDynamicPortfolioProjects(projects: RainyProject[]): void {
  DYNAMIC_ADMIN_PROJECTS = Array.isArray(projects) ? [...projects] : [];
}

export function getAllPortfolioProjects(): RainyProject[] {
  if (!DYNAMIC_ADMIN_PROJECTS.length) return RAINY_PROJECTS;
  const overrideMap = new Map<string, RainyProject>();
  for (const p of DYNAMIC_ADMIN_PROJECTS) {
    overrideMap.set(p.id, p);
  }
  const merged = RAINY_PROJECTS.map((base) => overrideMap.get(base.id) ?? base);
  for (const p of DYNAMIC_ADMIN_PROJECTS) {
    if (!RAINY_PROJECTS.some((b) => b.id === p.id)) {
      merged.push(p);
    }
  }
  return merged;
}

export function getProjectByCreationId(creationId: string): RainyProject | null {
  return getAllPortfolioProjects().find((p) => p.creationId === creationId) ?? null;
}

export function getProjectById(id: string): RainyProject | null {
  return getAllPortfolioProjects().find((p) => p.id === id) ?? null;
}

export const RAINY_HERITAGE_SOURCES: RainyHeritageSource[] = [
  {
    name: "Монгол гэрийн урлал, зан үйл · UNESCO",
    url: "https://ich.unesco.org/en/RL/traditional-craftsmanship-of-the-mongol-ger-and-its-associated-customs-00872",
  },
  {
    name: "Монгол уран бичлэг · UNESCO",
    url: "https://ich.unesco.org/en/USL/mongolian-calligraphy-00873",
  },
  {
    name: "Уламжлалт аж ахуй · National Museum of Mongolia",
    url: "https://www.nationalmuseum.mn/?hall=6&lang=en&p=exhibitions&tab=permanent",
  },
  {
    name: "Монгол гэр, нүүдлийн ордон · Metropolitan Museum",
    url: "https://www.metmuseum.org/essays/the-mongolian-tent-in-the-ilkhanid-period",
  },
  {
    name: "«Нууц товчоо»-ны хадгалагдсан эх · Cambridge",
    url: "https://www.cambridge.org/core/journals/bulletin-of-the-school-of-oriental-and-african-studies/article/abs/secret-history-of-the-mongols-some-fresh-revelations/0EF9D9817213E16E60A227DF9C2E1B31",
  },
  {
    name: "Орхоны хөндийн соёлын дурсгал · UNESCO",
    url: "https://whc.unesco.org/en/list/1081/",
  },
];

export const RAINY_HERITAGE_NOTES: RainyHeritageNote[] = [
  {
    title: {
      mn: "BORO ISLAND · Төв өргөө ба XIII зууны Хархорум",
      en: "BORO ISLAND · Central Hall & 13th-Century Kharkhorum",
    },
    text: {
      mn: "XIII зууны Хархорумын чулуун суурь, модон багана, өргөн ёслолын талбай болон хааны цагаан эсгий өргөөнөөс сэдэвлэн BORO ISLAND · Төв өргөөг бүтээв.",
      en: "BORO ISLAND · Central Hall draws its broad stone terraces, timber entrance porch, and white-felt royal ger compound from 13th-century Kharkhorum.",
    },
    sourceIndex: 5,
  },
  {
    title: {
      mn: "XIII зууны Монгол гэр ба мод, чулуун хийц",
      en: "13th-Century Mongolian Ger & Timber Craft",
    },
    text: {
      mn: "Намхан дугуй эсгий бие, налуу унь, тооно, нам хаалга, бүслүүр, дотор талын хана-баганатай уламжлалт гэр ба саарал бор чулуу, дулаан хүрэн модон урланууд 54 бүтээлийг төлөөлнө.",
      en: "Low circular white-felt gers with sloped uni poles, toono crowns, rope bands, interior khana lattice, and stone-and-timber workshops house all 54 creations.",
    },
    sourceIndex: 0,
  },
  {
    title: {
      mn: "Морин өртөө ба Хүлэг унах соёл",
      en: "Horse Relay Stations & Steppe Steeds (Khuleg)",
    },
    text: {
      mn: "Их Монголын морин өртөөний замын гэр, намхан жүчээ, морь уях шонгоос сэдэвлэн API, сервер ба автоматжуулалтын бүсийг байгуулж, хүлэг морин дээр аялах боломж бүрдүүлэв.",
      en: "Echoing the Mongol Empire's Örtöö horse-relay posts, low timber stables and hitching posts pair modern API & server halls with live Khuleg horseback riding.",
    },
    sourceIndex: 2,
  },
  {
    title: {
      mn: "BORO ISLAND — 6 бүс ба орон зайн бүтэц",
      en: "BORO ISLAND — 6 Districts & Spatial Layout",
    },
    text: {
      mn: "Төв BORO ISLAND дүүргийг тойрон Мөнх тэнгэрийн ажиглалтын өргөө, Худалдааны дүүрэг, Морин өртөөний сүлжээ, Соёл, бүтээлийн дүүрэг, Спорт, амралтын дүүрэг зэрэг 6 бүс байрлана. (Тайлбар: ажиглалтын нээгддэг тооно ба хөдөлгөөнт оддын зураг нь XIII зууны хийцээс санаа авсан уран сэтгэмжийн шийдэл юм.)",
      en: "Six districts—BORO ISLAND, Eternal Sky, Commercial District, Services District, Creative District, and Sports and Leisure District—radiate from the central plaza. (Note: the observatory's retractable toono and moving star chart are original 13th-century-inspired creative designs.)",
    },
    sourceIndex: 3,
  },
  {
    title: {
      mn: "Орхоны хөндий, Хангайн уулс ба Говийн зах",
      en: "Orkhon Valley, Khangai Peaks & Gobi",
    },
    text: {
      mn: "BORO ISLAND-ийг хүрээлэх ногоон тал, Орхоны хөндийн гол нуур, хойд зүгийн Хангайн хад уулс ба ой мод, өмнөд захын Говийн элсэн манхан нь Монгол орны байгалийн олон янз байдлыг илэрхийлнэ.",
      en: "Open green steppe, Orkhon Valley lakes, northern Khangai granite ridges and larch groves, and southern Gobi dunes frame BORO ISLAND.",
    },
    sourceIndex: 5,
  },
  {
    title: {
      mn: "«Миний бүтээлүүд. Миний ертөнц.»",
      en: "My Creations. My World.",
    },
    text: {
      mn: "Монголын XIII зууны түүхэн уран барилга ба орчин үеийн программ хангамж, хиймэл оюуны бүтээлүүдийг нэгтгэсэн BORO ISLAND 3D ертөнц.",
      en: "BORO ISLAND unites 13th-century Mongolian architectural heritage with modern software engineering, artificial intelligence, and interactive 3D craftsmanship.",
    },
    sourceIndex: 4,
  },
];

export const RAINY_I18N: Record<Locale, Record<string, string>> = {
  mn: {
    brand: "BORO ISLAND",
    brandSubtitle: "BORO ISLAND · ТӨВ ӨРГӨӨ",
    brandShort: "BORO",
    motto: "Миний бүтээлүүд. Миний ертөнц.",
    navWorld: "Ертөнц",
    navWorks: "Бүтээлүүд",
    navSupport: "IT тусламж",
    navMap: "Газрын зураг",
    navTour: "Аялал",
    navCharacter: "Миний дүр",
    navContact: "Холбоо барих",
    navSettings: "Тохиргоо",
    navGames: "Наадам",
    navPhoto: "Зураг",
    works: "Бүтээлүүд",
    about: "Ертөнц",
    heritage: "Өв соёл",
    map: "Газрын зураг",
    contact: "Холбоо барих",
    pan: "Чирэх",
    orbit: "Эргүүлэх",
    walk: "Алхах",
    horseRide: "Машин",
    driveUnit: "км/ц",
    driveLights: "Гэрэл",
    driveHorn: "Дуут дохио",
    driveCamera: "Камер",
    mountHorse: "Машин жолоодох",
    dismountHorse: "Машинаас буух",
    openSecretDoor: "Нууц хаалга нээх",
    closeSecretDoor: "Нууц хаалга хаах",
    openOwnerPanel: "Удирдлагын самбар нээх",
    birdseye: "Дээрээс",
    recenter: "Төвлөх",
    character: "Миний дүр",
    addCreation: "+ Нэмэх",
    pickSpot: "Байрлуулах газраа дарна уу",
    catalogTitle: "BORO ISLAND — Бүтээлүүд",
    catalogIntro: "6 бүсэд орших бүх бодит программ, AI өргөө, худалдааны хороолол, өртөө болон дархны урланууд.",
    searchPlaceholder: "Бүтээл, бүс, өргөө эсвэл технологи хайх…",
    emptySearch: "Тохирох бүтээл олдсонгүй. Өөр түлхүүр үг оруулна уу.",
    all: "Бүгд",
    web: "Вэбсайт",
    ai: "AI & Өгөгдөл",
    software: "Программ",
    game: "Тоглоом & 3D",
    visitStation: "Өргөөнд очих",
    enterBuilding: "Дотор нь орох",
    openSite: "Сайт нээх",
    details: "Дэлгэрэнгүй",
    featuresLabel: "Үндсэн боломжууд",
    districtLabel: "Харьяалагдах бүс",
    archLabel: "Барилгын хийц",
    prevStation: "Өмнөх",
    nextStation: "Дараах",
    close: "Хаах",
    aboutTitle: "BORO ISLAND · Төв өргөө",
    aboutText:
      "Улаанбаатараас сэдэвлэсэн воксел хотоор алхаарай. Төв талбай, шилэн цамхаг, орон сууцны гудамжаар 64 явган зорчигч хөдөлнө.",
    aboutRemixNote:
      "Хотын зургаан бүс дэх барилгууд дээр дарж программ, вэб платформ, хиймэл оюуны систем, тоглоомуудыг үзээрэй.",
    districtsHeading: "BORO ISLAND-ийн 6 бүс",
    statWorks: "Бүтээл",
    statDistricts: "Бүс",
    statHorses: "Тээврийн хэрэгсэл",
    statRings: "Гудамж",
    flyToHomeGer: "Хотын захиргаа",
    flyToHerds: "Машины зогсоол",
    browseWorks: "Бүх бүтээлүүд үзэх",
    heritageTitle: "XIII зууны Монгол өв соёл ба Хархорум",
    heritageIntro:
      "XIII зууны Хархорумын уран барилгаас сэдэвлэсэн BORO ISLAND · Төв өргөө, Мөнгөн мод, Есөн хөлт цагаан туг, чулуун яст мэлхий, морин өртөө ба хүлэг морьд.",
    sourcesLabel: "Түүх, соёлын эх сурвалжууд",
    mapTitle: "BORO ISLAND — Газрын зураг",
    mapIntro: "Дурын бүтээлийн өргөө эсвэл дурсгал дээр дарж 3D камерыг тийш чиглүүлнэ үү.",
    mapCentralGer: "Хотын захиргаа",
    mapGate: "Төв талбай · Морьт хөшөө",
    mapSilverTree: "Мөнгөн мод · Усан оргилуур",
    mapTurtle: "Чулуун яст мэлхий",
    mapMailbox: "Өртөөний шуудан · Холбоо",
    mapOvoo: "Алтан Овоо · Өв соёл",
    mapHerds: "Машины зогсоол",
    mapRing1: "1-р цагираг · Төв өргөөнүүд (1–10)",
    mapRing2: "2-р цагираг · Хотын бүсүүд (11–28)",
    mapRing3: "3-р цагираг · Өртөө ба урлангууд (29–54)",
    contactTitle: "BORO ISLAND · Холбоо барих",
    contactIntro:
      "Хамтын ажиллагаа, төслийн санал болон холбогдох баталгаатай сувгууд.",
    emailLabel: "Имэйл",
    telegramLabel: "Telegram",
    copyEmail: "Имэйл хуулах",
    copiedEmail: "Хууллаа",
    openTelegram: "Telegram нээх",
    sendEmail: "Имэйл бичих",
    clickToOpen: "Дарж нээх",
    catalogFootnote:
      "BORO ISLAND-ийн бүх бодит бүтээлүүд өөрийн өвөрмөц 3D Монгол өргөөтэй; нийтийн сайттай төслүүдэд шууд холбоос нээлттэй.",
    homeGerSubtitle: "BORO ISLAND · Төв өргөө · Ёслолын цогцолбор",
    silverTreeSubtitle: "Хархорумын хийцтэй Мөнгөн мод усан оргилуур",
    mailboxSubtitle: "Өртөөний шуудан · Холбоо барих",
    ovooSubtitle: "Алтан Овоо · Монгол өв соёл",
    hitchingSubtitle: "Морин өртөөний уяа · [E] Машин жолоодох",
    bannersSubtitle: "Есөн хөлт цагаан туг · Төв талбай",
    turtleSubtitle: "Чулуун яст мэлхий · Түүхэн хөшөө",
    gateSubtitle: "BORO ISLAND · Модон их хаалга",
    kindWeb: "Вэбсайт",
    kindAi: "AI & Өгөгдөл",
    kindSoftware: "Программ",
    kindGame: "Тоглоом & 3D",
  },
  en: {
    brand: "BORO ISLAND",
    brandSubtitle: "BORO ISLAND · CENTRAL HALL",
    brandShort: "BORO",
    motto: "My creations. My world.",
    navWorld: "World",
    navWorks: "Creations",
    navSupport: "IT Support",
    navMap: "Map",
    navTour: "Tours",
    navCharacter: "Avatar",
    navContact: "Contact",
    navSettings: "Settings",
    navGames: "Naadam",
    navPhoto: "Photo",
    works: "Creations",
    about: "World",
    heritage: "Heritage",
    map: "World Map",
    contact: "Contact",
    pan: "Pan",
    orbit: "Orbit",
    walk: "Walk",
    horseRide: "Drive",
    driveUnit: "km/h",
    driveLights: "Lights",
    driveHorn: "Horn",
    driveCamera: "Camera",
    mountHorse: "Drive car",
    dismountHorse: "Exit car",
    openSecretDoor: "Open Secret Door",
    closeSecretDoor: "Close Secret Door",
    openOwnerPanel: "Open Control Panel",
    birdseye: "Aerial",
    recenter: "Recentre",
    character: "Avatar",
    addCreation: "+ Add",
    pickSpot: "Click where to add",
    catalogTitle: "BORO ISLAND — Creations",
    catalogIntro: "Software, websites, AI projects, and games across six city districts.",
    searchPlaceholder: "Search creations, districts, halls or tech…",
    emptySearch: "No matching creations found. Try a different keyword.",
    all: "All",
    web: "Websites",
    ai: "AI & Data",
    software: "Software",
    game: "Games & 3D",
    visitStation: "Visit landmark",
    enterBuilding: "Enter interior",
    openSite: "Open website",
    details: "Details",
    featuresLabel: "Key capabilities",
    districtLabel: "District",
    archLabel: "Architecture",
    prevStation: "Previous",
    nextStation: "Next",
    close: "Close",
    aboutTitle: "BORO ISLAND · Central Hall",
    aboutText:
      "Explore a voxel city inspired by Ulaanbaatar, with a central square, glass towers, apartment blocks, and 64 pedestrians.",
    aboutRemixNote:
      "Select a building in any of the six districts to explore its software, website, AI project, or game.",
    districtsHeading: "The 6 Districts of BORO ISLAND",
    statWorks: "Creations",
    statDistricts: "Districts",
    statHorses: "Vehicles",
    statRings: "Streets",
    flyToHomeGer: "City Hall",
    flyToHerds: "Parking",
    browseWorks: "Explore all creations",
    heritageTitle: "13th-Century Mongolian Heritage & Kharkhorum",
    heritageIntro:
      "BORO ISLAND · Central Hall, Silver Tree Fountain, Nine White Banners, Stone Turtle, Örtöö horse relay posts, and steppe herds draw directly from 13th-century Kharkhorum and nomadic craft.",
    sourcesLabel: "Historical & Cultural Sources",
    mapTitle: "BORO ISLAND — World Map",
    mapIntro: "Select a building, the central square, or the parking area to fly there.",
    mapCentralGer: "City Hall",
    mapGate: "Central Square · Equestrian Monument",
    mapSilverTree: "Silver Tree Fountain",
    mapTurtle: "Granite Stone Turtle",
    mapMailbox: "Örtöö Post · Contact",
    mapOvoo: "Sacred Ovoo · Heritage",
    mapHerds: "Parking",
    mapRing1: "Ring 1 · Central Halls (1–10)",
    mapRing2: "Ring 2 · City Quarters (11–28)",
    mapRing3: "Ring 3 · Relays & Workshops (29–54)",
    contactTitle: "BORO ISLAND · Contact",
    contactIntro:
      "Reach out for partnerships, collaborations, or software projects via the verified channels below.",
    emailLabel: "Email",
    telegramLabel: "Telegram",
    copyEmail: "Copy email",
    copiedEmail: "Copied",
    openTelegram: "Open Telegram",
    sendEmail: "Send email",
    clickToOpen: "Click to inspect",
    catalogFootnote:
      "All creations on BORO ISLAND stand as distinct 3D Mongolian structures across 6 districts; live public websites link directly.",
    homeGerSubtitle: "BORO ISLAND · Central Hall · Ceremonial Compound",
    silverTreeSubtitle: "Kharkhorum-inspired Silver Tree Fountain",
    mailboxSubtitle: "Örtöö Post · Click for Contact",
    ovooSubtitle: "Sacred Steppe Ovoo · Mongolian Heritage",
    hitchingSubtitle: "Relay Hitching Post · [E] Drive car",
    bannersSubtitle: "Nine White Horse-Tail Banners · Central Plaza",
    turtleSubtitle: "Granite Stone Turtle · Historical Stele",
    gateSubtitle: "BORO ISLAND · Monumental Timber Gate",
    kindWeb: "Website",
    kindAi: "AI & Data",
    kindSoftware: "Software",
    kindGame: "Game & 3D",
  },
};


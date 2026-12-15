export type Locale = "mn" | "en";

export type ProjectKind = "web" | "software";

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
  | "shield";

export interface RainyProject {
  id: string;
  creationId: string;
  title: string;
  stationName: Record<Locale, string>;
  kind: ProjectKind;
  summary: Record<Locale, string>;
  features: Record<Locale, [string, string, string]>;
  status: Record<Locale, string>;
  website?: string;
  colorHex: string;
  accentHex: string;
  emblem: ProjectEmblemKind;
  ring: 0 | 1;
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
  name: "RAINY",
  telegram: "https://t.me/boroobro",
  telegramHandle: "@boroobro",
  email: "business@rainy.studio",
} as const;

export const RAINY_LANDMARK_IDS = {
  homeGer: "rainy-home-ger",
  mailbox: "rainy-mailbox",
  ovoo: "rainy-ovoo",
} as const;

export const RAINY_CAMP_COORDS = {
  homeGer: { x: 0, z: 0 },
  mailbox: { x: 9.8, z: 7.4 },
  ovoo: { x: -11.5, z: -9.8 },
} as const;

/**
 * Computes radial ger-camp station coordinates matching Rainy-portfolio's
 * 2-ring clan layout, scaled comfortably for the sunlit voxel island plateau.
 */
export function getRainyStationPosition(index: number): {
  ring: 0 | 1;
  x: number;
  z: number;
  yaw: number;
} {
  const ring = (index < 8 ? 0 : 1) as 0 | 1;
  const slot = index % 8;
  const angle = (slot + 0.5) * (Math.PI / 4) + (ring === 1 ? 0.2 : 0);
  const radius = ring === 0 ? 28.5 : 50.5;
  const x = Number((Math.sin(angle) * radius).toFixed(2));
  const z = Number((Math.cos(angle) * radius).toFixed(2));
  // Face inward-south with subtle orientation toward camp center
  const yaw = Number(Math.atan2(-x, -z).toFixed(3));
  return { ring, x, z, yaw };
}

/**
 * Validates external public URLs. Mirrors Rainy-portfolio's strict rule:
 * HTTPS only, no credentials, and never links to GitHub repositories or releases.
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
  title: string;
  stationMn: string;
  stationEn: string;
  kind: ProjectKind;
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
  {
    id: "teacher",
    title: "RAINY Teacher",
    stationMn: "Багшийн өргөө",
    stationEn: "Teacher Pavilion",
    kind: "software",
    summaryMn:
      "Багшийн өдөр тутмын ажлыг хөнгөвчлөх, интернэтгүй ажилладаг Монгол Windows программ.",
    summaryEn: "An offline Mongolian Windows assistant built to ease everyday teaching tasks.",
    featuresMn: [
      "Ангийн бүртгэл, ирц, дүн",
      "Өргөмжлөл ба шалгалт",
      "PPTX / PDF, хэвлэлт",
    ],
    featuresEn: [
      "Classes, attendance & grades",
      "Certificates & exams",
      "PPTX / PDF & printing",
    ],
    statusMn: "Windows · Суулгацтай",
    statusEn: "Windows · Installer available",
    colorHex: "#c4b99d",
    accentHex: "#b87a3d",
    emblem: "chalkboard",
  },
  {
    id: "pharmacy",
    title: "RAINY Pharmacy AI Kiosk",
    stationMn: "Эмийн сан",
    stationEn: "Apothecary Kiosk",
    kind: "web",
    summaryMn:
      "Эмийн каталог, савны шошго танилт, дуут AI дүртэй мэдээллийн киоск. Эм зүйчийн ажлыг дэмжинэ.",
    summaryEn:
      "A pharmacy information kiosk with label recognition, catalog search and voice avatars supporting pharmacists.",
    featuresMn: [
      "5 хөдөлгөөнт AI дүр",
      "Камерын шошго танилт",
      "Эм зүйчид шилжүүлэх",
    ],
    featuresEn: [
      "Five animated AI avatars",
      "Camera label recognition",
      "Pharmacist handoff",
    ],
    statusMn: "Киоск · Тохиргоо шаардлагатай",
    statusEn: "Kiosk · Configuration required",
    colorHex: "#86b7a6",
    accentHex: "#2d8a68",
    emblem: "pharmacy",
  },
  {
    id: "chatbot",
    title: "RAINY Chat",
    stationMn: "Харилцааны өргөө",
    stationEn: "Dialogue Ger",
    kind: "web",
    summaryMn:
      "Бизнесийн сошиал чат, автомат хариулт, харилцагч болон контентын төлөвлөлтийг нэгтгэсэн Монгол платформ.",
    summaryEn:
      "A Mongolian workspace unifying social inboxes, chat automation, CRM and content planning.",
    featuresMn: [
      "Нэгдсэн inbox",
      "Visual bot builder",
      "Контент төлөвлөх, тайлан",
    ],
    featuresEn: [
      "Unified inbox",
      "Visual bot builder",
      "Publishing & analytics",
    ],
    statusMn: "Вэб платформ",
    statusEn: "Web platform",
    colorHex: "#86ad92",
    accentHex: "#3a7d5c",
    emblem: "chat",
  },
  {
    id: "pdf",
    title: "RAINY PDF",
    stationMn: "Бичгийн өргөө",
    stationEn: "Scribe Studio",
    kind: "software",
    summaryMn:
      "Монгол интерфэйстэй, офлайн PDF засварлагч. Баримт, хуудас, OCR, хөрвүүлэлт, хэвлэлтийг нэг дор.",
    summaryEn:
      "An offline Mongolian PDF editor for documents, OCR, format conversion and printing.",
    featuresMn: [
      "Текст, зураг, хуудас засах",
      "Монгол / English OCR",
      "Word / Excel, хэвлэлт",
    ],
    featuresEn: [
      "Text, image & page editing",
      "Mongolian / English OCR",
      "Word / Excel & printing",
    ],
    statusMn: "Windows · Эхний хувилбар",
    statusEn: "Windows · Early release",
    colorHex: "#ca9c77",
    accentHex: "#b85c38",
    emblem: "scroll",
  },
  {
    id: "proptech",
    title: "RAINY VISTA",
    stationMn: "Уран барилга",
    stationEn: "Architecture Pavilion",
    kind: "web",
    summaryMn:
      "Интерьер, экстерьер болон архитектурын санааг AI зураг, богино видео болгон хөгжүүлэх ажлын орчин.",
    summaryEn:
      "An architectural AI workspace turning interior and exterior concepts into renders and motion.",
    featuresMn: [
      "31 орон зайн төрөл",
      "CAD / SketchUp preview",
      "AI render, Before / After",
    ],
    featuresEn: [
      "31 space typologies",
      "CAD / SketchUp preview",
      "AI renders, Before / After",
    ],
    statusMn: "Архитектурын AI студи",
    statusEn: "Architectural AI studio",
    colorHex: "#b0b490",
    accentHex: "#6f7d3c",
    emblem: "arch",
  },
  {
    id: "downloader",
    title: "RAINY Татагч",
    stationMn: "Татах өртөө",
    stationEn: "Media Relay",
    kind: "software",
    summaryMn:
      "Монгол хэлтэй Windows видео, аудио татагч. Хөвөгч товч, дараалал, явц, түүхтэй.",
    summaryEn:
      "A Mongolian Windows video and audio downloader featuring a floating control, queues and history.",
    featuresMn: [
      "MP4 / MP3",
      "Таталтын дараалал",
      "Windows хөвөгч товч",
    ],
    featuresEn: [
      "MP4 / MP3 formats",
      "Download queue",
      "Floating Windows control",
    ],
    statusMn: "Windows · Суулгацтай",
    statusEn: "Windows · Installer available",
    colorHex: "#cdbe80",
    accentHex: "#c28e27",
    emblem: "download",
  },
  {
    id: "llm",
    title: "RAINY LLM",
    stationMn: "Эрдмийн өргөө",
    stationEn: "Research Ger",
    kind: "software",
    summaryMn:
      "Монгол хэлний загварт зориулсан өгөгдөл бэлтгэл, чанарын шалгалт, давтан үнэлгээний судалгааны төсөл.",
    summaryEn:
      "A research foundation for Mongolian language model datasets, quality checks and reproducible evaluation.",
    featuresMn: [
      "Өгөгдөл цэвэрлэх",
      "Монгол хэлний үнэлгээ",
      "Давтан туршилтын тайлан",
    ],
    featuresEn: [
      "Dataset preparation",
      "Mongolian evaluation",
      "Reproducible reports",
    ],
    statusMn: "Судалгаа · Загвар гаргаагүй",
    statusEn: "Research · No released model",
    colorHex: "#99b9c4",
    accentHex: "#3b7699",
    emblem: "neural",
  },
  {
    id: "voice",
    title: "RAINY Voice Studio",
    stationMn: "Дууны өргөө",
    stationEn: "Voice Studio Ger",
    kind: "web",
    summaryMn:
      "Монгол бичвэрийг дуу хоолой болгох, подкаст, дубляж болон бүтээлч аудио боловсруулах студи.",
    summaryEn:
      "A Mongolian-first studio for text-to-speech, voice cloning, podcasts, dubbing and creative audio.",
    featuresMn: [
      "TTS, voice clone",
      "Подкаст, дубляж",
      "MP3 / WAV, бүтээлийн түүх",
    ],
    featuresEn: [
      "TTS & voice cloning",
      "Podcasts & dubbing",
      "MP3 / WAV & project history",
    ],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://voice.rainy.studio/",
    colorHex: "#b2cad3",
    accentHex: "#2e7fa3",
    emblem: "microphone",
  },
  {
    id: "video",
    title: "RAINY AI Video Studio",
    stationMn: "Дүрсний өргөө",
    stationEn: "Cinema Ger",
    kind: "web",
    summaryMn:
      "Зураг, видео, хөдөлгөөний санааг AI загваруудаар бүтээх Монгол интерфэйстэй бүтээлч студи.",
    summaryEn:
      "A Mongolian creative studio for AI image, video and motion storyboard workflows.",
    featuresMn: [
      "AI зураг, видео",
      "Олон загварын сонголт",
      "Storyboard, бүтээлийн түүх",
    ],
    featuresEn: [
      "AI images & video",
      "Multiple model workflows",
      "Storyboards & history",
    ],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://video.rainy.studio/",
    colorHex: "#d4b494",
    accentHex: "#c95b3c",
    emblem: "cinema",
  },
  {
    id: "connect",
    title: "RAINY CONNECT",
    stationMn: "Холбооны өртөө",
    stationEn: "Civic Relay",
    kind: "web",
    summaryMn:
      "Нийтийн баримт, хууль, нээлттэй өгөгдлийг нэг хайлтаар олох системийн загвар, төлөвлөгөө.",
    summaryEn:
      "A planned unified search architecture for Mongolian public documents, laws and open data.",
    featuresMn: [
      "Нэгдсэн хайлтын загвар",
      "Эх сурвалжийн бүртгэл",
      "Баримт, өгөгдлийн экспорт",
    ],
    featuresEn: [
      "Unified search design",
      "Source registry",
      "Document & data export",
    ],
    statusMn: "Төлөвлөлтийн шат",
    statusEn: "Planning stage",
    colorHex: "#83b1bc",
    accentHex: "#316e82",
    emblem: "compass",
  },
  {
    id: "mobile",
    title: "RAINY Studio Mobile",
    stationMn: "Аяны дэвтэр",
    stationEn: "Nomad Companion",
    kind: "software",
    summaryMn:
      "Video болон Voice Studio-г нэг гар утасны интерфэйсээс ашиглах Android / iOS MVP төсөл.",
    summaryEn:
      "A mobile MVP bringing Video and Voice Studio workflows together in one handheld interface.",
    featuresMn: [
      "Моделийн каталог",
      "Видео, дууны ажлын урсгал",
      "Native home, WebView",
    ],
    featuresEn: [
      "Model catalogs",
      "Video & voice workflows",
      "Native home & WebViews",
    ],
    statusMn: "Mobile MVP · Store-д гараагүй",
    statusEn: "Mobile MVP · Not in app stores",
    colorHex: "#b9a192",
    accentHex: "#8c5c42",
    emblem: "mobile",
  },
  {
    id: "beauty",
    title: "BEAUTY DROP",
    stationMn: "Гоо үзэсгэлэн",
    stationEn: "Beauty Pavilion",
    kind: "web",
    summaryMn:
      "Гоо сайхны хязгаартай drop худалдаанд зориулсан брэнд, бүтээгдэхүүн, захиалга, төлбөрийн платформ.",
    summaryEn:
      "A bilingual limited-drop beauty commerce platform with 3D brand rooms, orders and QPay.",
    featuresMn: [
      "3D брэндийн орчин",
      "Каталог, захиалга",
      "QPay, хүргэлтийн төлөв",
    ],
    featuresEn: [
      "3D brand environments",
      "Catalog & orders",
      "QPay & delivery tracking",
    ],
    statusMn: "Худалдааны платформ",
    statusEn: "Commerce platform",
    colorHex: "#c7a3b2",
    accentHex: "#b5527a",
    emblem: "crystal",
  },
  {
    id: "studio",
    title: "RAINY Studio",
    stationMn: "Урлах өргөө",
    stationEn: "Creator Gateway",
    kind: "web",
    summaryMn:
      "Монгол хэлээр зураг, видео, дуу бүтээх хоёр студийг нэг дор танилцуулах интерактив нүүр хуудас.",
    summaryEn:
      "An interactive gateway uniting the Mongolian AI Video and Voice studios.",
    featuresMn: [
      "Video / Voice шилжилт",
      "Утасны хувилбар",
      "Студи руу шууд орох",
    ],
    featuresEn: [
      "Video / Voice transitions",
      "Responsive experience",
      "Direct studio access",
    ],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://rainy.studio/",
    colorHex: "#adbdf4",
    accentHex: "#4965cc",
    emblem: "studio",
  },
  {
    id: "socialtool",
    title: "SOCIALTOOL.STORE",
    stationMn: "Арилжааны өртөө",
    stationEn: "Merchant Station",
    kind: "web",
    summaryMn:
      "Сошиал медиа, AI болон дижитал хэрэгслийг сонгох, захиалах Монгол худалдааны платформ.",
    summaryEn:
      "A Mongolian digital storefront for discovering and ordering social media and AI tools.",
    featuresMn: [
      "Хэрэгслийн каталог",
      "Захиалга, төлбөр",
      "Хэрэглэгчийн бүртгэл, чат",
    ],
    featuresEn: [
      "Tools catalog",
      "Orders & payments",
      "Accounts & support chat",
    ],
    statusMn: "Сайт нээлттэй",
    statusEn: "Website available",
    website: "https://socialtool.store/",
    colorHex: "#79ab94",
    accentHex: "#2d7d62",
    emblem: "shop",
  },
  {
    id: "boost",
    title: "BOOST.MN",
    stationMn: "Түгээлтийн өртөө",
    stationEn: "Campaign Outpost",
    kind: "web",
    summaryMn:
      "Олон рекламын сувгийн кампанит ажил, төсөв болон үр дүнг нэг Монгол dashboard-аас удирдах платформ.",
    summaryEn:
      "A Mongolian workspace for multichannel campaign planning, MNT budget quotes and reporting.",
    featuresMn: [
      "Олон сувгийн төлөвлөгөө",
      "MNT төсөв тооцох",
      "Provider API архитектур",
    ],
    featuresEn: [
      "Multichannel planning",
      "MNT budget quotes",
      "Provider API architecture",
    ],
    statusMn: "Сайт нээлттэй · Live интеграц тусдаа",
    statusEn: "Website available · Live integration separate",
    website: "https://auto-boost-mongolia.vercel.app/",
    colorHex: "#c3a989",
    accentHex: "#c47129",
    emblem: "signal",
  },
  {
    id: "kuber",
    title: "RAINY KUBER",
    stationMn: "Хамгаалалтын өргөө",
    stationEn: "Guardian Keep",
    kind: "web",
    summaryMn:
      "Kubernetes-ийн аюулгүй байдлын шалгалт, эрсдэл, түүх, тайланг нэг самбарт нэгтгэх систем.",
    summaryEn:
      "A bilingual dashboard consolidating Kubernetes security scans, finding lifecycles and reports.",
    featuresMn: [
      "Cluster, scan удирдлага",
      "Эрсдэлийн lifecycle",
      "Монгол / English тайлан",
    ],
    featuresEn: [
      "Clusters & scans",
      "Finding lifecycle",
      "MN / EN reports",
    ],
    statusMn: "Security SaaS · Хөгжүүлэлт",
    statusEn: "Security SaaS · Development",
    colorHex: "#98a9cb",
    accentHex: "#445e9c",
    emblem: "shield",
  },
];

export const RAINY_PROJECTS: RainyProject[] = RAW_PROJECTS.map((item, index) => {
  const pos = getRainyStationPosition(index);
  return {
    id: item.id,
    creationId: `rainy-proj-${item.id}`,
    title: item.title,
    stationName: { mn: item.stationMn, en: item.stationEn },
    kind: item.kind,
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

export function filterProjectsByKind(kind: "all" | ProjectKind): RainyProject[] {
  if (kind === "all") return RAINY_PROJECTS;
  return RAINY_PROJECTS.filter((p) => p.kind === kind);
}

export function getProjectByCreationId(creationId: string): RainyProject | null {
  return RAINY_PROJECTS.find((p) => p.creationId === creationId) ?? null;
}

export function getProjectById(id: string): RainyProject | null {
  return RAINY_PROJECTS.find((p) => p.id === id) ?? null;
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
    name: "Гэрийн үүд, бүтэц, хүндлэх ёс · Discover Mongolia",
    url: "https://www.discovermongolia.mn/kr/about-mongolia/culture-art-history/ger-mongolian-traditional-dwelling",
  },
];

export const RAINY_HERITAGE_NOTES: RainyHeritageNote[] = [
  {
    title: {
      mn: "Гэр — нүүдэлчний ухаан",
      en: "The Ger — Nomadic Engineering",
    },
    text: {
      mn: "Хана, унь, тооно, эсгий бүрээс, бүслүүр нь зөөж буулгахад тохирсон нэгэн цогц хийц. Гэр урлахад мод сийлэхээс эхлээд эсгий хийх, оёх, будах хүртэл өрхийн хамтын хөдөлмөр шингэдэг.",
      en: "Lattice walls (khana), roof poles (uni), crown (toono), felt cover and tension bands form a modular dwelling crafted through collective woodcarving, felting, sewing and painting.",
    },
    sourceIndex: 0,
  },
  {
    title: {
      mn: "Үүд ба хоймор",
      en: "Threshold & Place of Honor",
    },
    text: {
      mn: "Гэрийн үүдийг өмнө зүгт харуулах уламжлалыг энэ бууцны гэрүүдэд тусгав. Эсрэг талын хоймор нь хүндтэй байр. Босгыг гишгэлгүй, баганыг түшилгүй байх нь гэр, эзнийг хүндэтгэх ёсны нэг хэсэг.",
      en: "Traditional gers open toward the south sun, with the honored khoimor seat opposite the door. Stepping over the threshold without treading on it shows respect for the household.",
    },
    sourceIndex: 5,
  },
  {
    title: {
      mn: "Мал ба ахуй",
      en: "Herds & Steppe Life",
    },
    text: {
      mn: "Адуу, үхэр, тэмээ, хонь, ямаа — таван хошуу мал нь нүүдлийн аж ахуйн гол цөм. Эндэх тэрэг, уяа, адуу сүрэг нь тал нутгийг хоосон тайз биш, амьдралтай бууц болгон дүрслэх зохиомж юм.",
      en: "Horses, cattle, camels, sheep and goats form the heart of nomadic pastoralism. The roaming horses, carts and camp props keep the voxel steppe alive rather than an empty stage.",
    },
    sourceIndex: 2,
  },
  {
    title: {
      mn: "Нүүдлийн ордон",
      en: "Nomadic Pavilion Camp",
    },
    text: {
      mn: "Метрополитан музейн Ил хаадын үеийн тайлбарт том өргөө, бараа бологсдын жижиг гэр, үнэт эдлэл, нэхмэл эдээр баялаг нүүдлийн орчныг өгүүлдэг. Энэ арал дахь төв өргөө ба өртөөний гэрүүдийн шатлалыг тэр санаанаас сэдэвлэв.",
      en: "Inspired by historic Mongolian camp arrangements described by the Metropolitan Museum—a central grand ger ringed by smaller craft pavilions arranged in radial circles.",
    },
    sourceIndex: 3,
  },
  {
    title: {
      mn: "Бичгийн өв",
      en: "Calligraphic Lineage",
    },
    text: {
      mn: "Монгол уран бичлэгийн босоо, залгамал татлагын хэмнэлийг эдийн өнгө, бэхэн бичээс, тамга мэт өргөлтөөр сануулж, үндсэн агуулгыг уншихад хялбар монгол кирилл болон англи хэлээр бэлтгэв.",
      en: "Warm parchment surfaces, deep ink typography and vermilion seal accents echo Mongolian calligraphic rhythm while keeping project details effortless to scan in both Mongolian and English.",
    },
    sourceIndex: 1,
  },
  {
    title: {
      mn: "«Нууц товчоо»-ноос сэдэвлэв",
      en: "Inspired by the Chronicle Tradition",
    },
    text: {
      mn: "Энэ бол RAINY-ийн бүтээлийн орчин үеийн товчоон. Гэр бүрийн үүднээс нэг төслийн хуудсыг нээж, GeminIsland-ийн 3D воксель арал дээр амьдаар аялах боломжтой.",
      en: "A modern chronicle of RAINY's software and AI craft—remixed onto an interactive 3D voxel island where visitors can explore every ger or sculpt their own creation nearby.",
    },
    sourceIndex: 4,
  },
];

export const RAINY_I18N: Record<Locale, Record<string, string>> = {
  mn: {
    brand: "RAINY",
    works: "Бүтээлүүд",
    about: "Миний тухай",
    heritage: "Өв соёл",
    map: "Газрын зураг",
    contact: "Холбоо",
    pan: "Чирэх",
    orbit: "Эргүүлэх",
    walk: "Алхах",
    recenter: "Төвлөх",
    character: "Дүр",
    addCreation: "+ Нэмэх",
    pickSpot: "Байрлуулах газраа дарна уу",
    catalogTitle: "Миний бүтээлүүд",
    catalogIntro: "Вэбсайт, хиймэл оюуны хэрэгсэл, өдөр тутмын программын 16 өртөө.",
    all: "Бүгд",
    web: "Вэбсайт",
    software: "Программ",
    visitStation: "Өртөөнд очих",
    openSite: "Сайт нээх",
    details: "Дэлгэрэнгүй",
    featuresLabel: "Үндсэн боломжууд",
    prevStation: "Өмнөх",
    nextStation: "Дараах",
    close: "Хаах",
    aboutTitle: "RAINY — Сайн дурын хөгжүүлэгч",
    aboutText:
      "Би RAINY. Хүмүүст хэрэгтэй зүйл бүтээх дуртай сайн дурын хөгжүүлэгч. Монгол хэлтэй вэбсайт, хиймэл оюуны хэрэгсэл, өдөр тутмын ажлыг хөнгөвчлөх программ хөгжүүлдэг. Шинэ зүйл сурч, санаагаа туршиж, бүтээлээ улам сайжруулахыг хичээдэг. Энд миний хийсэн ажлууд, хөгжүүлж буй төслүүд болон цааш бүтээх хүсэл минь бий.",
    aboutRemixNote:
      "Энэхүү 3D воксель арал нь RAINY-ийн Монгол тал нутгийн портфолиог GeminIsland ертөнцтэй нэгтгэсэн интерактив ремикс юм. Гэр бүр дээр дарж төслийн дэлгэрэнгүйг үзэх, эсвэл «+ Нэмэх» товчоор арал дээр өөрийн воксель бүтээлээ үлдээх боломжтой.",
    statWorks: "Бүтээл",
    statLive: "Нээлттэй сайт",
    statRings: "Бууцны цагираг",
    flyToHomeGer: "Төв өргөөнд очих",
    browseWorks: "Бүтээлүүд үзэх",
    heritageTitle: "Монгол өв соёл ба бууцны санаа",
    heritageIntro:
      "Арлын гэрүүд, таван хошуу мал, овоо болон бичгийн өнгө аяс нь нүүдэлчний уламжлалт өвөөс сэдэвлэсэн.",
    sourcesLabel: "Эх сурвалжууд",
    mapTitle: "Бууцны газрын зураг",
    mapIntro:
      "Дурын өртөөн дээр дарж 3D камерыг тухайн гэр рүү нисгэнэ үү.",
    mapCentralGer: "Төв өргөө · RAINY",
    mapMailbox: "Шуудан · Холбоо",
    mapOvoo: "Овоо · Өв соёл",
    mapInnerRing: "Дотоод цагираг (1–8)",
    mapOuterRing: "Гадаад цагираг (9–16)",
    contactTitle: "Холбоо барих",
    contactIntro:
      "Хамтын ажиллагаа, төслийн санал болон санал хүсэлтээ доорх баталгаатай сувгуудаар илгээнэ үү.",
    emailLabel: "Имэйл",
    telegramLabel: "Telegram",
    copyEmail: "Имэйл хуулах",
    copiedEmail: "Хууллаа",
    openTelegram: "Telegram нээх",
    sendEmail: "Имэйл бичих",
    clickToOpen: "Дарж нээх",
    catalogFootnote:
      "Нийтийн сайттай төслүүдэд шууд холбоос бий; программ болон судалгааны ажлуудыг тусад нь тэмдэглэв.",
    homeGerSubtitle: "RAINY-ийн төв өргөө · Дарж танилцах",
    mailboxSubtitle: "Холбоо барих хайрцаг · Дарж нээх",
    ovooSubtitle: "Монгол өв соёл · Дарж унших",
    kindWeb: "Вэбсайт",
    kindSoftware: "Программ",
  },
  en: {
    brand: "RAINY",
    works: "Works",
    about: "About",
    heritage: "Heritage",
    map: "Map",
    contact: "Contact",
    pan: "Pan",
    orbit: "Orbit",
    walk: "Walk",
    recenter: "Recentre",
    character: "Character",
    addCreation: "+ Add",
    pickSpot: "Click where to add",
    catalogTitle: "Selected Work",
    catalogIntro: "16 stations of web experiences, creative AI tools and everyday software.",
    all: "All",
    web: "Websites",
    software: "Software",
    visitStation: "Go to station",
    openSite: "Open website",
    details: "Details",
    featuresLabel: "Key capabilities",
    prevStation: "Previous",
    nextStation: "Next",
    close: "Close",
    aboutTitle: "RAINY — A volunteer developer",
    aboutText:
      "I’m RAINY, a volunteer developer who enjoys building useful things. I develop Mongolian-language websites, AI tools and software that make everyday work easier. I keep learning, testing ideas and improving what I build. Here you’ll find my completed work, projects in progress and the ideas I hope to bring to life.",
    aboutRemixNote:
      "This sunlit 3D voxel island remixes RAINY’s Mongolian steppe portfolio into GeminIsland. Click any ger pavilion to inspect a project, walk between stations in first person, or click + Add to sculpt your own voxel creation on the island.",
    statWorks: "Projects",
    statLive: "Live websites",
    statRings: "Camp rings",
    flyToHomeGer: "Visit Central Ger",
    browseWorks: "Browse Works",
    heritageTitle: "Mongolian Heritage & Camp Design",
    heritageIntro:
      "The island’s gers, roaming horses, sacred ovoo cairn and warm ink palette draw inspiration from nomadic Mongolian craft.",
    sourcesLabel: "References & Sources",
    mapTitle: "Island Camp Map",
    mapIntro: "Select any station pin to glide the 3D camera directly to that ger.",
    mapCentralGer: "Central Ger · RAINY",
    mapMailbox: "Mailbox · Contact",
    mapOvoo: "Steppe Ovoo · Heritage",
    mapInnerRing: "Inner Ring (1–8)",
    mapOuterRing: "Outer Ring (9–16)",
    contactTitle: "Contact RAINY",
    contactIntro:
      "Reach out for collaborations, software feedback or new ideas through the verified channels below.",
    emailLabel: "Email",
    telegramLabel: "Telegram",
    copyEmail: "Copy email",
    copiedEmail: "Copied",
    openTelegram: "Open Telegram",
    sendEmail: "Send email",
    clickToOpen: "Click to inspect",
    catalogFootnote:
      "Verified public websites are linked directly; desktop software, research and planned works are labeled separately.",
    homeGerSubtitle: "RAINY's Central Ger · Click for About",
    mailboxSubtitle: "Camp Mailbox · Click for Contact",
    ovooSubtitle: "Mongolian Heritage · Click to read",
    kindWeb: "Website",
    kindSoftware: "Software",
  },
};

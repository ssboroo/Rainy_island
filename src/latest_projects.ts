import type { RainyProject } from "./rainy_portfolio_data";
import { UB_LOTS } from "./ub_streets";

type Listing = Omit<RainyProject, "creationId" | "index" | "ring" | "sizeTier" | "x" | "z" | "yaw">;

// Verified against the public project READMEs. Append to preserve existing lot numbers.
const listings: Listing[] = [
  {
    id: "songuuli", repoName: "songuuli", title: "Иргэдийн хяналт · 2027",
    stationName: { mn: "Тайлангийн төв", en: "Reporting centre" },
    district: "kharkhorum", archStyle: "admin_complex", v2AssetType: "imperial_admin_complex",
    kind: "web", tech: "Python / SQLite", emblem: "scroll",
    colorHex: "#7da4f8", accentHex: "#4969c0",
    summary: {
      mn: "Сонгуулийн сурталчилгааны зардал, санал асуулга, амлалтыг харьцуулж, тайлан нийтлэх туршилтын систем.",
      en: "A civic reporting prototype for comparing ad spending, polling and public commitments across organisations.",
    },
    features: {
      mn: ["Байгууллага бүр өөрийн тайланг нийтэлнэ", "Жишээ өгөгдлийг тусад нь үзнэ", "Бүртгэлийг JSON файлаар оруулна"],
      en: ["Reports by organisation", "Separate demo data", "JSON import"],
    },
    status: { mn: "Туршилтын систем", en: "Prototype" },
  },
  {
    id: "rainy-explain", repoName: "RAINY-EXPLAIN", title: "RAINY EXPLAIN",
    stationName: { mn: "Дүрслэлийн студи", en: "Animation studio" },
    district: "eternal_sky", archStyle: "creative_palace", v2AssetType: "creative_arts_palace",
    kind: "ai", tech: "Python / Qt / VITS / FFmpeg", emblem: "cinema",
    colorHex: "#fd9aa1", accentHex: "#ca5781",
    summary: {
      mn: "Монгол яриа, бичвэр, зургаа ашиглан Windows дээр интернэтгүйгээр тайлбар видео бүтээнэ.",
      en: "Make animated explainers offline on Windows from Mongolian narration, text and images.",
    },
    features: {
      mn: ["Монгол хэлээр дуу оруулна", "2D, 3D дүрслэлийг хослуулна", "Загварууд компьютер дээр ажиллана"],
      en: ["Mongolian speech synthesis", "2D, 3D and mixed scenes", "On-device models"],
    },
    status: { mn: "Офлайн студи · 5.0", en: "Offline studio · 5.0" },
  },
  {
    id: "rainy-monitor", repoName: "Rainy-Monitor", title: "Mongolia Monitor",
    stationName: { mn: "Мэдээллийн төв", en: "Monitoring centre" },
    district: "ortoo_network", archStyle: "observatory_dome", v2AssetType: "observatory_tower",
    kind: "web", tech: "Node.js / Leaflet / HLS.js", emblem: "radar",
    colorHex: "#55d2b4", accentHex: "#168d91",
    summary: {
      mn: "Улаанбаатар болон 21 аймгийн цаг агаар, агаарын чанар, замын мэдээллийг газрын зураг дээр нэгтгэнэ.",
      en: "Explore weather, air quality and transport information on a map of Ulaanbaatar and Mongolia’s 21 provinces.",
    },
    features: {
      mn: ["Аймгаар хайж, тав хоногийн төлөв харна", "Газар хөдлөлтийн цэгүүдийг харуулна", "Маршрут тооцож, нийтийн камерын эх сурвалжийг нээнэ"],
      en: ["Provincial search and five-day forecasts", "Earthquake locations", "Routing and links to public cameras"],
    },
    status: { mn: "Хяналтын самбар", en: "Dashboard" },
  },
  {
    id: "ub-delivery-sim", repoName: "Ub-delivery-simulator", title: "UB Delivery Simulator",
    stationName: { mn: "Хүргэлтийн салбар", en: "Delivery depot" },
    district: "swift_steeds", archStyle: "ortoo_stable", v2AssetType: "horse_relay_station",
    kind: "game", tech: "Godot 4.8 / GDScript", emblem: "game",
    colorHex: "#ffbf72", accentHex: "#ed7635",
    summary: {
      mn: "Улаанбаатараас сэдэвлэсэн 3D хотод захиалгаа авч, замаа сонгоод, ачаагаа хугацаанд нь хүргээрэй.",
      en: "Collect orders, plan your route and deliver on time in a 3D city inspired by Ulaanbaatar.",
    },
    features: {
      mn: ["9 бүс, 324 хүргэлтийн хаяг", "Дөрвөн төрлийн унаа", "Компьютерын хувилбарт 12 даалгавар, гурван төгсгөл бий"],
      en: ["Nine districts and 324 addresses", "Four vehicle types", "Twelve missions and three endings on PC"],
    },
    status: { mn: "PC тоглоом · 3.0", en: "PC game · 3.0" },
  },
  {
    id: "rainy-api-hub", repoName: "Rainy-api-hub", title: "RAINY API Hub",
    stationName: { mn: "API лавлах", en: "API library" },
    district: "ortoo_network", archStyle: "tech_academy", v2AssetType: "tech_headquarters",
    kind: "software", tech: "JavaScript / OpenAPI / Postman", emblem: "terminal",
    colorHex: "#ac9aff", accentHex: "#8162de",
    summary: {
      mn: "18,978 бүртгэлтэй лавлахаас API хайж, хандалтын нөхцөлийг шүүж, хүсэлтээ Postman-д туршина.",
      en: "Search 18,978 catalog entries offline, filter by access requirements and try requests in Postman.",
    },
    features: {
      mn: ["Интернэтгүй үед ч лавлахаас хайна", "OpenAPI тодорхойлолтыг Postman-д оруулна", "Шүүсэн жагсаалтыг JSON файлаар хадгална"],
      en: ["Offline search", "OpenAPI imports for Postman", "Save filtered results as JSON"],
    },
    status: { mn: "Хөгжүүлэгчийн хэрэгсэл", en: "Developer tool" },
  },
];

export const LATEST_IDS = listings.map(p => p.id).reverse();

export function cityAdditions(start: number): RainyProject[] {
  return listings.map((project, i) => {
    const index = start + i;
    const lot = UB_LOTS[index];
    if (!lot) throw new Error("No city lot for " + project.id);
    return { ...project, ...lot, index, creationId: "rainy-proj-" + project.id, ring: 2, sizeTier: "medium" };
  });
}

const profiles = {
  "rainy-movie": ["Rainy-movie", "Кино төв", "Cinema", "#d38039", "Монгол тайлбартай киноны каталог, хайлт, редакторын нийтлэлийн урсгал.", "A Mongolian movie catalog with search and editorial publishing."],
  itsupport: ["itsupport", "IT үйлчилгээний төв", "IT Service Center", "#2689bc", "Windows, программ, сүлжээ, принтер болон байгууллагын IT тусламж.", "Windows, software, network, printer, and business IT support."],
  borodub: ["BoroDUB", "Дуу оруулгын студи", "Dubbing Studio", "#955dba", "Яриа таних, монголчлох, дуу оруулах, MP4 болон SRT гаргах Windows студи.", "A Windows studio for transcription, Mongolian dubbing, MP4 and SRT export."],
  cinema3d: ["rainy-cinema-3d", "Тасалбарын танхим", "Ticket Hall", "#b54a70", "3D танхим, 2D суудлын зураг, тасалбарын захиалгын суурь.", "A 3D auditorium, accessible 2D seating chart, and ticket-booking foundation."],
  openwatch: ["OPENWATCH-MONGOLIA", "Мэдээллийн архив", "News Archive", "#3f9376", "RSS архив, локал хиймэл оюуны шинжилгээ, редакторын хяналттай тайлан.", "An RSS archive with local AI analysis and reviewed reports."],
  morinuraldaan: ["Morinuraldaan", "Хүлэг спортын төв", "Khüleg Sports Center", "#a9834d", "Монгол ахуйтай морин уралдааны тоглоом. Хөтчийн болон Windows хувилбартай.", "A Mongolian horse-racing game with browser and Windows editions."],
  downloader: ["Rainy-downloader", "Медиа үйлчилгээний цэг", "Media Shop", "#536ac4", "Windows дээр MP4, MP3 таталт, дараалал, дахин оролдох болон түүх.", "A Windows MP4 and MP3 downloader with a queue, retries, and history."],
  rainyqr: ["Rainyqr", "Баримт бичгийн төв", "Document Center", "#438c91", "Админаас PDF түгээж, хүлээн авагч QR кодоор нээх ажлын урсгал.", "An admin workflow for distributing PDFs that recipients can open by QR code."],
} as const;

export function getCityProjectProfile(id: string) {
  if (!Object.hasOwn(profiles, id)) return undefined;
  const [repo, mn, en, accent, detailMn, detailEn] = profiles[id as keyof typeof profiles];
  return {
    source: `https://github.com/ssboroo/${repo}`,
    building: { mn, en },
    detail: { mn: detailMn, en: detailEn },
    accent,
  };
}

export const IT_SUPPORT_OPTIONS = [
  { mn: "Windows ба компьютерийн алдаа", en: "Windows and PC troubleshooting" },
  { mn: "Программ суулгалт, тохиргоо", en: "Software installation and setup" },
  { mn: "Принтер, Wi-Fi ба сүлжээ", en: "Printers, Wi-Fi, and networking" },
  { mn: "Байгууллагын IT дэмжлэг", en: "Business IT support" },
] as const;

export function getSupportTelegramLink(service: string): string {
  const url = new URL("https://t.me/boroobro");
  url.searchParams.set("text", `Сайн байна уу? BORO ISLAND-ээс IT тусламж захиалах гэсэн юм.\nҮйлчилгээ: ${service}\nАсуудлын товч тайлбар: `);
  return url.href;
}

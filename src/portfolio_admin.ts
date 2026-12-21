// RAINY WORLD — Secure Server-Side Portfolio Administration Store (scrypt auth + live 3D landmark CRUD)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  RAINY_DISTRICTS,
  RAINY_PROJECTS,
  RAINY_V2_ASSET_LABELS,
  safePublicUrl,
  type ProjectKind,
  type RainyDistrictId,
  type RainyProject,
  type RainyV2AssetType,
} from "./rainy_portfolio_data";
import type { WorldCreation } from "./types";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

export interface LocationOverride {
  x: number;
  z: number;
  yaw?: number;
}

export interface CustomTourStop {
  id: string;
  title: string;
  subtitle?: string;
  note?: string;
  x: number;
  z: number;
  zoom?: number;
  duration?: number;
}

export interface AdminWorldSettings {
  timeOfDay: string;
  weather: string;
  season: string;
  ulaanbaatarSync: boolean;
}

interface AdminPersistedState {
  adminHash: string | null;
  adminSalt: string | null;
  customProjects: RainyProject[];
  archivedIds: string[];
  locationOverrides: Record<string, LocationOverride>;
  customTours: CustomTourStop[];
  worldSettings: AdminWorldSettings;
}

const DEFAULT_WORLD_SETTINGS: AdminWorldSettings = {
  timeOfDay: "midday",
  weather: "clear",
  season: "summer",
  ulaanbaatarSync: false,
};

const VALID_TIMES = new Set(["sunrise", "morning", "midday", "golden_hour", "sunset", "dusk", "moonlit_night"]);
const VALID_WEATHERS = new Set(["clear", "breeze", "rain", "snow", "storm"]);
const VALID_SEASONS = new Set(["spring", "summer", "autumn", "winter"]);

export interface AdminProjectInput {
  title: string;
  summaryMn: string;
  summaryEn?: string;
  tech?: string;
  kind?: ProjectKind;
  district?: RainyDistrictId;
  v2AssetType?: RainyV2AssetType;
  website?: string;
  stationMn?: string;
  stationEn?: string;
  featuresMn?: string[];
  featuresEn?: string[];
}

const VALID_KINDS: ReadonlySet<string> = new Set(["web", "ai", "software", "game"]);
const VALID_DISTRICTS: ReadonlySet<string> = new Set(RAINY_DISTRICTS.map((d) => d.id));
const VALID_ASSETS: ReadonlySet<string> = new Set(Object.keys(RAINY_V2_ASSET_LABELS));

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, maxLen);
}

function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const rand = crypto.randomBytes(3).toString("hex");
  return base ? `${base}-${rand}` : `project-${rand}`;
}

function hashPasscode(passcode: string, saltHex: string): Buffer {
  return crypto.scryptSync(passcode, saltHex, 32);
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function buildDynamicProjectCreation(project: RainyProject): WorldCreation {
  return {
    id: project.creationId,
    name: project.title,
    description: `${project.stationName.mn} · ${project.summary.en}`,
    category: "building",
    scaleClass: "medium",
    x: project.x,
    z: project.z,
    yaw: project.yaw,
    blueprint: normalizeAndGroundBlueprint({
      name: project.title,
      description: project.summary.en,
      category: "building",
      scaleClass: "medium",
      palette: {
        felt: "#f5efe2",
        roof: project.colorHex || "#397dad",
        gold: project.accentHex || "#d4b16a",
        stone: "#777a78",
      },
      ops: [
        { op: "cylinder", axis: "y", cx: 0, y0: 0, y1: 1, cz: 0, radius: 6, color: "stone" },
        { op: "cylinder", axis: "y", cx: 0, y0: 1, y1: 7, cz: 0, radius: 5, color: "felt" },
        { op: "cone", cx: 0, y0: 7, y1: 12, cz: 0, rBottom: 5.5, rTop: 1.4, color: "roof" },
        { op: "box", x0: -1, y0: 12, z0: -1, x1: 1, y1: 14, z1: 1, color: "gold", emit: 0.7 },
      ],
      parts: [],
    }),
    behavior: {
      type: "landmark",
      facingYaw: project.yaw,
      activity: project.stationName.en,
      statusLine: `${project.stationName.mn} · ${project.status.en}`,
    },
    integratedLevel: 2,
    createdAt: Date.now(),
    isSeed: false,
  };
}

export class PortfolioAdminStore {
  private readonly filePath: string;
  private readonly envPasscode: string | undefined;
  private state: AdminPersistedState;
  private sessions = new Map<string, number>();

  private readonly persisted?: { load: () => string | undefined; save: (value: string) => void };

  constructor(options: { filePath?: string; envPasscode?: string; persisted?: PortfolioAdminStore["persisted"] } = {}) {
    this.persisted = options.persisted;
    this.filePath = options.filePath || "/tmp/rainy-world-portfolio-admin-v1.json";
    this.envPasscode = options.envPasscode?.trim() || undefined;
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): AdminPersistedState {
    try {
      const saved = this.persisted
        ? this.persisted.load()
        : fs.existsSync(this.filePath) ? fs.readFileSync(this.filePath, "utf8") : undefined;
      if (saved) {
        const parsed = JSON.parse(saved);
        const rawWs = parsed.worldSettings && typeof parsed.worldSettings === "object" ? parsed.worldSettings : {};
        return {
          adminHash: typeof parsed.adminHash === "string" ? parsed.adminHash : null,
          adminSalt: typeof parsed.adminSalt === "string" ? parsed.adminSalt : null,
          customProjects: Array.isArray(parsed.customProjects) ? parsed.customProjects : [],
          archivedIds: Array.isArray(parsed.archivedIds) ? parsed.archivedIds : [],
          locationOverrides:
            parsed.locationOverrides && typeof parsed.locationOverrides === "object"
              ? parsed.locationOverrides
              : {},
          customTours: Array.isArray(parsed.customTours) ? parsed.customTours : [],
          worldSettings: {
            timeOfDay: VALID_TIMES.has(rawWs.timeOfDay) ? rawWs.timeOfDay : DEFAULT_WORLD_SETTINGS.timeOfDay,
            weather: VALID_WEATHERS.has(rawWs.weather) ? rawWs.weather : DEFAULT_WORLD_SETTINGS.weather,
            season: VALID_SEASONS.has(rawWs.season) ? rawWs.season : DEFAULT_WORLD_SETTINGS.season,
            ulaanbaatarSync: Boolean(rawWs.ulaanbaatarSync),
          },
        };
      }
    } catch {
      // start clean if disk store corrupt
    }
    return {
      adminHash: null,
      adminSalt: null,
      customProjects: [],
      archivedIds: [],
      locationOverrides: {},
      customTours: [],
      worldSettings: { ...DEFAULT_WORLD_SETTINGS },
    };
  }

  private saveToDisk(): void {
    try {
      if (this.persisted) {
        this.persisted.save(JSON.stringify(this.state));
        return;
      }
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.state, null, 2), "utf8");
    } catch {
      // non-fatal on ephemeral fs
    }
  }

  getAuthStatus(): { configuredViaEnv: boolean; claimed: boolean } {
    const configuredViaEnv = Boolean(this.envPasscode && this.envPasscode.length >= 8);
    return {
      configuredViaEnv,
      claimed: configuredViaEnv || Boolean(this.state.adminHash && this.state.adminSalt),
    };
  }

  claimAdminPasscode(passcode: string): { ok: boolean; token?: string; error?: string } {
    const status = this.getAuthStatus();
    if (status.claimed) {
      return { ok: false, error: "Admin passcode has already been claimed." };
    }
    const clean = typeof passcode === "string" ? passcode.trim() : "";
    if (clean.length < 8 || clean.length > 128) {
      return { ok: false, error: "Passcode must be between 8 and 128 characters." };
    }
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPasscode(clean, salt).toString("hex");
    this.state.adminSalt = salt;
    this.state.adminHash = hash;
    this.saveToDisk();
    return { ok: true, token: this.issueSessionToken() };
  }

  login(passcode: string): { ok: boolean; token?: string; error?: string } {
    const clean = typeof passcode === "string" ? passcode.trim() : "";
    if (!clean || clean.length > 128) return { ok: false, error: "Invalid passcode." };

    if (this.envPasscode && this.envPasscode.length >= 8) {
      if (!timingSafeTextEqual(clean, this.envPasscode)) {
        return { ok: false, error: "Invalid passcode." };
      }
      return { ok: true, token: this.issueSessionToken() };
    }

    if (!this.state.adminHash || !this.state.adminSalt) {
      return { ok: false, error: "Admin passcode is not set yet. Claim it first." };
    }
    const expected = Buffer.from(this.state.adminHash, "hex");
    const actual = hashPasscode(clean, this.state.adminSalt);
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      return { ok: false, error: "Invalid passcode." };
    }
    return { ok: true, token: this.issueSessionToken() };
  }

  private issueSessionToken(): string {
    const token = crypto.randomBytes(32).toString("hex");
    this.sessions.set(token, Date.now() + 4 * 60 * 60 * 1000);
    return token;
  }

  verifyBearerHeader(authHeader?: string | null): boolean {
    if (!authHeader || typeof authHeader !== "string") return false;
    const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(authHeader.trim());
    if (!match) return false;
    const token = match[1];
    const exp = this.sessions.get(token);
    if (!exp) return false;
    if (Date.now() > exp) {
      this.sessions.delete(token);
      return false;
    }
    return true;
  }

  getAllProjects(): RainyProject[] {
    const archived = new Set(this.state.archivedIds);
    const customMap = new Map<string, RainyProject>();
    for (const p of this.state.customProjects) {
      customMap.set(p.id, p);
    }
    const applyLoc = (p: RainyProject): RainyProject => {
      const ov = this.state.locationOverrides[p.creationId];
      if (!ov) return p;
      return {
        ...p,
        x: ov.x,
        z: ov.z,
        yaw: typeof ov.yaw === "number" ? ov.yaw : p.yaw,
      };
    };
    const merged: RainyProject[] = [];
    for (const base of RAINY_PROJECTS) {
      if (archived.has(base.id)) continue;
      merged.push(applyLoc(customMap.get(base.id) ?? base));
    }
    for (const custom of this.state.customProjects) {
      if (archived.has(custom.id)) continue;
      if (!RAINY_PROJECTS.some((b) => b.id === custom.id)) {
        merged.push(applyLoc(custom));
      }
    }
    return merged;
  }

  getWorldConfig(): {
    locationOverrides: Record<string, LocationOverride>;
    customTours: CustomTourStop[];
    worldSettings: AdminWorldSettings;
  } {
    return {
      locationOverrides: { ...this.state.locationOverrides },
      customTours: [...this.state.customTours],
      worldSettings: { ...this.state.worldSettings },
    };
  }

  setLocationOverride(
    creationId: string,
    x: number,
    z: number,
    yaw?: number,
  ): { ok: boolean; override?: LocationOverride; error?: string } {
    const cid = cleanText(creationId, 80);
    if (!cid || !/^[a-zA-Z0-9_-]+$/.test(cid)) {
      return { ok: false, error: "Invalid creation ID." };
    }
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > 155 || Math.abs(z) > 155) {
      return { ok: false, error: "Coordinates must be finite numbers between -155 and 155." };
    }
    const cleanX = Math.round(x * 10) / 10;
    const cleanZ = Math.round(z * 10) / 10;
    const override: LocationOverride = {
      x: cleanX,
      z: cleanZ,
      ...(typeof yaw === "number" && Number.isFinite(yaw) ? { yaw } : {}),
    };
    this.state.locationOverrides[cid] = override;
    this.saveToDisk();
    return { ok: true, override };
  }

  setCustomTours(rawStops: unknown): { ok: boolean; customTours?: CustomTourStop[]; error?: string } {
    if (!Array.isArray(rawStops)) {
      return { ok: false, error: "Tour stops must be an array." };
    }
    if (rawStops.length > 20) {
      return { ok: false, error: "Maximum 20 custom tour stops allowed." };
    }
    const cleanStops: CustomTourStop[] = [];
    for (let i = 0; i < rawStops.length; i++) {
      const item = rawStops[i] as Record<string, unknown>;
      if (!item || typeof item !== "object") continue;
      const title = cleanText(item.title, 80);
      if (title.length < 2) continue;
      const x = Number(item.x);
      const z = Number(item.z);
      if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > 155 || Math.abs(z) > 155) {
        return { ok: false, error: `Stop "${title}" has out-of-range coordinates.` };
      }
      const zoomRaw = Number(item.zoom);
      const durRaw = Number(item.duration);
      cleanStops.push({
        id: cleanText(item.id, 40) || `stop-${i + 1}`,
        title,
        subtitle: cleanText(item.subtitle, 96) || undefined,
        note: cleanText(item.note, 240) || undefined,
        x: Math.round(x * 10) / 10,
        z: Math.round(z * 10) / 10,
        zoom: Number.isFinite(zoomRaw) ? Math.max(0.4, Math.min(2.2, zoomRaw)) : 1.0,
        duration: Number.isFinite(durRaw) ? Math.max(3, Math.min(30, durRaw)) : 8.5,
      });
    }
    this.state.customTours = cleanStops;
    this.saveToDisk();
    return { ok: true, customTours: [...cleanStops] };
  }

  setWorldSettings(
    patch: Partial<AdminWorldSettings>,
  ): { ok: boolean; worldSettings?: AdminWorldSettings; error?: string } {
    const next: AdminWorldSettings = { ...this.state.worldSettings };
    if (patch.timeOfDay !== undefined) {
      if (!VALID_TIMES.has(String(patch.timeOfDay))) {
        return { ok: false, error: "Invalid timeOfDay preset." };
      }
      next.timeOfDay = String(patch.timeOfDay);
    }
    if (patch.weather !== undefined) {
      if (!VALID_WEATHERS.has(String(patch.weather))) {
        return { ok: false, error: "Invalid weather preset." };
      }
      next.weather = String(patch.weather);
    }
    if (patch.season !== undefined) {
      if (!VALID_SEASONS.has(String(patch.season))) {
        return { ok: false, error: "Invalid season preset." };
      }
      next.season = String(patch.season);
    }
    if (patch.ulaanbaatarSync !== undefined) {
      next.ulaanbaatarSync = Boolean(patch.ulaanbaatarSync);
    }
    this.state.worldSettings = next;
    this.saveToDisk();
    return { ok: true, worldSettings: { ...next } };
  }

  getCustomProjects(): RainyProject[] {
    return [...this.state.customProjects];
  }

  addProject(input: AdminProjectInput): { ok: boolean; project?: RainyProject; error?: string } {
    const title = cleanText(input.title, 64);
    if (title.length < 2) {
      return { ok: false, error: "Title must be at least 2 characters." };
    }
    const summaryMn = cleanText(input.summaryMn, 320);
    const summaryEn = cleanText(input.summaryEn || summaryMn, 320);
    if (summaryMn.length < 4) {
      return { ok: false, error: "Description must be at least 4 characters." };
    }

    let website: string | undefined;
    if (input.website && input.website.trim()) {
      const checked = safePublicUrl(input.website.trim());
      if (!checked) {
        return { ok: false, error: "Website URL must be a valid https:// address." };
      }
      website = checked;
    }

    const district: RainyDistrictId = VALID_DISTRICTS.has(String(input.district))
      ? (input.district as RainyDistrictId)
      : "kharkhorum";
    const kind: ProjectKind = VALID_KINDS.has(String(input.kind))
      ? (input.kind as ProjectKind)
      : "web";
    const v2AssetType: RainyV2AssetType = VALID_ASSETS.has(String(input.v2AssetType))
      ? (input.v2AssetType as RainyV2AssetType)
      : "courtyard_complex";

    const id = slugifyId(title);
    const distDef = RAINY_DISTRICTS.find((d) => d.id === district) ?? RAINY_DISTRICTS[0];
    const customCount = this.state.customProjects.length;
    const angle = distDef.sectorAngle + (customCount * 0.27 - 0.14);
    const radius = 116 + (customCount % 3) * 8;
    const x = Math.round(Math.cos(angle) * radius * 10) / 10;
    const z = Math.round(Math.sin(angle) * radius * 10) / 10;
    const yaw = Math.atan2(-x, -z);

    const project: RainyProject = {
      id,
      repoName: id,
      creationId: `rainy-proj-${id}`,
      title,
      stationName: {
        mn: cleanText(input.stationMn, 60) || `${title} ордон`,
        en: cleanText(input.stationEn, 60) || `${title} Pavilion`,
      },
      kind,
      district,
      archStyle: "royal_ger",
      v2AssetType,
      sizeTier: "medium",
      tech: cleanText(input.tech, 80) || "TypeScript · Web",
      summary: { mn: summaryMn, en: summaryEn },
      features: {
        mn: ((): [string, string, string] => {
          const parsed = Array.isArray(input.featuresMn)
            ? input.featuresMn.map((f) => cleanText(f, 80)).filter(Boolean)
            : [];
          return [
            parsed[0] || "Монгол дижитал бүтээл",
            parsed[1] || "Бодит үйлдвэрлэлийн систем",
            parsed[2] || "Интерактив 3D үзэсгэлэн",
          ];
        })(),
        en: ((): [string, string, string] => {
          const parsed = Array.isArray(input.featuresEn)
            ? input.featuresEn.map((f) => cleanText(f, 80)).filter(Boolean)
            : [];
          return [
            parsed[0] || "Real RAINY creation",
            parsed[1] || "Live production platform",
            parsed[2] || "Interactive 3D exhibition",
          ];
        })(),
      },
      status: { mn: "Идэвхтэй · Шинэ бүтээл", en: "Live · Added Creation" },
      website,
      colorHex: distDef.accentHex,
      accentHex: "#d4b16a",
      emblem: "studio",
      ring: 2,
      index: RAINY_PROJECTS.length + customCount,
      x,
      z,
      yaw,
    };

    this.state.customProjects.push(project);
    this.saveToDisk();
    return { ok: true, project };
  }

  updateProject(
    id: string,
    patch: Partial<AdminProjectInput>,
  ): { ok: boolean; project?: RainyProject; error?: string } {
    const existing = this.getAllProjects().find((p) => p.id === id);
    if (!existing) return { ok: false, error: "Project not found." };

    let website = existing.website;
    if (patch.website !== undefined) {
      const trimmed = patch.website.trim();
      if (!trimmed) {
        website = undefined;
      } else {
        const checked = safePublicUrl(trimmed);
        if (!checked) return { ok: false, error: "Website URL must be a valid https:// address." };
        website = checked;
      }
    }

    const updated: RainyProject = {
      ...existing,
      title: patch.title ? cleanText(patch.title, 64) || existing.title : existing.title,
      tech: patch.tech ? cleanText(patch.tech, 80) || existing.tech : existing.tech,
      district:
        patch.district && VALID_DISTRICTS.has(patch.district)
          ? patch.district
          : existing.district,
      v2AssetType:
        patch.v2AssetType && VALID_ASSETS.has(patch.v2AssetType)
          ? patch.v2AssetType
          : existing.v2AssetType,
      summary: {
        mn: patch.summaryMn ? cleanText(patch.summaryMn, 320) || existing.summary.mn : existing.summary.mn,
        en: patch.summaryEn ? cleanText(patch.summaryEn, 320) || existing.summary.en : existing.summary.en,
      },
      website,
    };

    const idx = this.state.customProjects.findIndex((p) => p.id === id);
    if (idx >= 0) this.state.customProjects[idx] = updated;
    else this.state.customProjects.push(updated);
    this.saveToDisk();
    return { ok: true, project: updated };
  }

  archiveProject(id: string): { ok: boolean; error?: string } {
    const exists = this.getAllProjects().some((p) => p.id === id);
    if (!exists) return { ok: false, error: "Project not found." };
    this.state.customProjects = this.state.customProjects.filter((p) => p.id !== id);
    if (!this.state.archivedIds.includes(id)) {
      this.state.archivedIds.push(id);
    }
    this.saveToDisk();
    return { ok: true };
  }
}

import { bindSound, soundPanel, weatherIcon } from "./city_settings.js";
import { UB_PARKING, UB_STREETS, TUUL_OUTLINE } from "../src/ub_streets.ts";
// Улаанбаатар — Minimal HUD: Live Mini-Map, Photo Mode, Tour Hub, Clean Settings & Secret Owner Control Room Panel
import {
  RAINY_DISTRICTS,
  RAINY_LANDMARK_IDS,
  RAINY_V2_ASSET_LABELS,
  getAllPortfolioProjects,
  setDynamicPortfolioProjects,
} from "../src/rainy_portfolio_data.ts";
import {
  QUALITY_PRESETS,
  SEASON_PRESETS,
  TIME_PRESETS,
  WEATHER_PRESETS,
} from "./voxel/world_atmosphere.js";

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function createWorldHudV3({
  world,
  getLocale,
  onStartTour,
  onReplayIntro,
  onOpenGames,
  onOpenProject,
  onOpenMap,
  onCatalogUpdated,
  onOwnerAuthChange,
  onCustomToursUpdated,
  onNotify,
}) {
  // ---------------- 1. Live Interactive Mini-Map + Compass ----------------
  const miniCanvas = document.getElementById("rw-minimap-canvas");
  const miniDistrictEl = document.getElementById("rw-minimap-district");
  const miniExpandBtn = document.getElementById("rw-minimap-expand");
  let lastCamState = { tx: 0, tz: 0, az: 0.785, fpActive: false };

  function resolveNearestDistrict(x, z) {
    const r = Math.hypot(x, z);
    if (r < 34) return RAINY_DISTRICTS[0]; // Улаанбаатар central district (id: kharkhorum)
    const projects = getAllPortfolioProjects();
    let best = projects[0];
    let bestD = Infinity;
    for (const p of projects) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return RAINY_DISTRICTS.find((d) => d.id === best?.district) || RAINY_DISTRICTS[0];
  }

  const mapUnitsPerWidth = 172 / .46;
  function drawMiniMap() {
    if (!miniCanvas) return;
    const ctx = miniCanvas.getContext("2d");
    const w = miniCanvas.width;
    const h = miniCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = w / mapUnitsPerWidth;

    ctx.clearRect(0, 0, w, h);

    // Midnight navy radial radar face
    ctx.fillStyle = "rgba(17, 29, 50, 0.92)";
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    for (const [x,z] of TUUL_OUTLINE) ctx.lineTo(cx+x*scale,cy+z*scale);
    ctx.closePath();
    ctx.fillStyle = "#277693";
    ctx.fill();
    ctx.fillStyle = "#f7be71";
    ctx.fillRect(cx-1,cy+108*scale,2,26*scale);
    ctx.strokeStyle = "rgba(175, 193, 207, 0.42)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const street of UB_STREETS) {
      const [[x1, z1], [x2, z2]] = street.points;
      ctx.moveTo(cx + x1 * scale, cy + z1 * scale);
      ctx.lineTo(cx + x2 * scale, cy + z2 * scale);
    }
    ctx.stroke();

    // Plot all projects tinted by district
    const projects = getAllPortfolioProjects();
    const distColor = new Map(RAINY_DISTRICTS.map((d) => [d.id, d.accentHex]));
    for (const p of projects) {
      const px = cx + p.x * scale;
      const py = cy + p.z * scale;
      ctx.fillStyle = distColor.get(p.district) || "#d4b16a";
      ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
    }

    // Central Hall & Silver Tree marker
    ctx.fillStyle = "#d4b16a";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    const st = UB_PARKING;
    ctx.fillStyle = "#5ec4d4";
    ctx.beginPath();
    ctx.arc(cx + st.x * scale, cy + st.z * scale, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Current camera/player marker
    const curX = Math.max(-165, Math.min(165, lastCamState.tx || 0));
    const curZ = Math.max(-165, Math.min(165, lastCamState.tz || 0));
    const mx = cx + curX * scale;
    const my = cy + curZ * scale;
    ctx.fillStyle = "#f5efe2";
    ctx.beginPath();
    ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9f302c";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Cardinal N compass letter
    ctx.fillStyle = "#d4b16a";
    ctx.font = "700 9px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("N", cx, 13);

    if (miniDistrictEl) {
      const dist = resolveNearestDistrict(curX, curZ);
      miniDistrictEl.textContent = dist.name[getLocale()] || dist.name.mn;
    }
  }

  miniCanvas?.addEventListener("click", (e) => {
    const rect = miniCanvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const wx = Math.max(-165, Math.min(165, nx * mapUnitsPerWidth / 2));
    const wz = Math.max(-165, Math.min(165, ny * mapUnitsPerWidth / 2));
    world.focusOn?.(wx, wz, 0.92);
  });
  miniExpandBtn?.addEventListener("click", () => onOpenMap?.());

  function updateCameraTelemetry(camInfo) {
    if (!camInfo) return;
    lastCamState = camInfo;
    drawMiniMap();
  }

  // ---------------- 2. Photo Mode & High-Res Export ----------------
  const photoBar = document.getElementById("rw-photo-bar");
  const photoHideBtn = document.getElementById("rw-photo-hide-ui");
  const photoWatermarkCheck = document.getElementById("rw-photo-watermark");
  const photoRatioSelect = document.getElementById("rw-photo-ratio");
  const photoTimeSelect = document.getElementById("rw-photo-time");
  const photoWeatherSelect = document.getElementById("rw-photo-weather");
  const photoCaptureBtn = document.getElementById("rw-photo-capture");
  const photoExitBtn = document.getElementById("rw-photo-exit");
  const photoRestoreBtn = document.getElementById("rw-photo-restore-btn");

  let photoModeActive = false;
  let uiHiddenForPhoto = false;

  function setPhotoMode(active) {
    photoModeActive = Boolean(active);
    uiHiddenForPhoto = false;
    document.body.classList.toggle("is-photo-mode", photoModeActive);
    document.body.classList.remove("is-photo-clean");
    if (photoBar) photoBar.hidden = !photoModeActive;
    if (photoRestoreBtn) photoRestoreBtn.hidden = true;
    if (photoModeActive) {
      const env = world.getEnvironmentState?.() || {};
      if (photoTimeSelect && env.timeOfDay) photoTimeSelect.value = env.timeOfDay;
      if (photoWeatherSelect && env.weather) photoWeatherSelect.value = env.weather;
      world.setCameraPreset?.("freephoto");
    }
  }

  photoHideBtn?.addEventListener("click", () => {
    uiHiddenForPhoto = !uiHiddenForPhoto;
    document.body.classList.toggle("is-photo-clean", uiHiddenForPhoto);
    if (photoRestoreBtn) photoRestoreBtn.hidden = !uiHiddenForPhoto;
  });
  photoRestoreBtn?.addEventListener("click", () => {
    uiHiddenForPhoto = false;
    document.body.classList.remove("is-photo-clean");
    photoRestoreBtn.hidden = true;
  });
  photoTimeSelect?.addEventListener("change", () => {
    world.setEnvironmentState?.({ ulaanbaatarSync: false, timeOfDay: photoTimeSelect.value });
  });
  photoWeatherSelect?.addEventListener("change", () => {
    world.setEnvironmentState?.({ weather: photoWeatherSelect.value });
  });
  photoCaptureBtn?.addEventListener("click", () => {
    const ratio = photoRatioSelect?.value || "1920x1080";
    const [w, h] = ratio.split("x").map((n) => Number(n) || 1080);
    const dataUrl = world.capturePhoto?.({
      width: w,
      height: h,
      watermark: Boolean(photoWatermarkCheck?.checked ?? true),
      title: "Улаанбаатар",
      subtitle: getLocale() === "mn" ? "МИНИЙ БҮТЭЭЛҮҮД · МИНИЙ ЕРТӨНЦ" : "MY CREATIONS · MY WORLD",
    });
    if (dataUrl) {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `boro-island-${ratio}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      onNotify?.(
        getLocale() === "mn"
          ? `Өндөр нягтралтай зураг (${ratio}) хадгалагдлаа.`
          : `High-resolution photo (${ratio}) saved.`,
      );
    }
  });
  photoExitBtn?.addEventListener("click", () => setPhotoMode(false));

  // ---------------- 3. Tour Picker Modal ----------------
  const tourModal = document.getElementById("rw-tour-modal");
  const tourBody = document.getElementById("rw-tour-body");
  const tourCloseBtn = document.getElementById("rw-tour-close");

  function openTourModal() {
    if (!tourModal || !tourBody) return;
    const loc = getLocale();
    const isMn = loc === "mn";
    const districtBtns = RAINY_DISTRICTS.map(
      (d) => `
        <button type="button" class="rw-tour-card" data-launch-tour="district:${d.id}">
          <span class="rw-tour-dot" style="background:${d.accentHex};"></span>
          <div>
            <strong>${escapeHtml(d.name[loc])}</strong>
            <p>${escapeHtml(d.description[loc])}</p>
          </div>
        </button>`,
    ).join("");

    tourBody.innerHTML = `
      <div class="rw-tour-featured">
        <button type="button" class="rw-tour-hero-btn" data-launch-tour="intro_60s">
          <strong>${isMn ? "Улаанбаатарын аялал" : "Ulaanbaatar Tour"}</strong>
          <span>${isMn ? "Хотын төв болон бүх 6 бүсээр аялах" : "Guided journey over City centre & all 6 districts"}</span>
        </button>
        <button type="button" class="rw-tour-hero-btn" data-launch-tour="portfolio_3m">
          <strong>${isMn ? "3 минутын Бүтээлийн Үзэсгэлэн" : "3-Minute Creations Showcase"}</strong>
          <span>${isMn ? "Онцлох 12 бодит программ, AI өргөө ба SaaS платформууд" : "Curated flight through 12 flagship software, AI & SaaS landmarks"}</span>
        </button>
      </div>
      <div class="rw-section-label">${isMn ? "Бүс тус бүрийн аялал" : "District-Specific Tours"}</div>
      <div class="rw-tour-grid">${districtBtns}</div>
      <div class="rw-tour-footer-actions">
        <button type="button" class="rw-btn-ghost" id="rw-replay-intro-btn">
          ${isMn ? "Кино нислэг үзэх" : "Watch Aerial Flyover"}
        </button>
        <button type="button" class="rw-btn-gold" id="rw-open-games-from-tour">
          ${isMn ? "Наадмын 4 тоглоом тоглох" : "Play 4 Naadam Mini-Games"}
        </button>
      </div>
    `;

    tourBody.querySelectorAll("[data-launch-tour]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tid = btn.dataset.launchTour;
        tourModal.hidden = true;
        onStartTour?.(tid);
      });
    });
    tourBody.querySelector("#rw-replay-intro-btn")?.addEventListener("click", () => {
      tourModal.hidden = true;
      onReplayIntro?.();
    });
    tourBody.querySelector("#rw-open-games-from-tour")?.addEventListener("click", () => {
      tourModal.hidden = true;
      onOpenGames?.("race");
    });

    tourModal.hidden = false;
  }

  tourCloseBtn?.addEventListener("click", () => {
    if (tourModal) tourModal.hidden = true;
  });
  tourModal?.addEventListener("click", (e) => {
    if (e.target === tourModal) tourModal.hidden = true;
  });

  // ---------------- 4. Public Settings Modal (Environment & Graphics/Audio ONLY — zero Admin!) ----------------
  const settingsModal = document.getElementById("rw-settings-modal");
  const settingsTabsEl = document.getElementById("rw-settings-tabs");
  const settingsBody = document.getElementById("rw-settings-body");
  const settingsCloseBtn = document.getElementById("rw-settings-close");

  let activeSettingsTab = "environment";
  let settingsReturnFocus;

  function renderSettingsTabs() {
    if (!settingsTabsEl) return;
    const isMn = getLocale() === "mn";
    const title = isMn ? "Тохиргоо" : "Settings";
    settingsModal.querySelector(".rw-modal-title").textContent = title;
    settingsModal.setAttribute("aria-label", title);
    settingsCloseBtn.setAttribute("aria-label", isMn ? "Хаах" : "Close");
    settingsTabsEl.setAttribute("aria-label", title);
    const tabs = [
      { id: "environment", label: isMn ? "Орчин" : "Environment" },
      { id: "graphics", label: isMn ? "График ба дуу" : "Graphics & Audio" },
      { id: "controls", label: isMn ? "Удирдлага" : "Controls" },
    ];
    settingsTabsEl.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="rw-tab-btn${t.id === activeSettingsTab ? " is-active" : ""}" data-settings-tab="${t.id}" role="tab" aria-selected="${t.id === activeSettingsTab}" tabindex="${t.id === activeSettingsTab ? 0 : -1}" aria-controls="rw-settings-body">${t.label}</button>`,
      )
      .join("");
  }

  function renderSettingsBody() {
    const focused = settingsBody?.contains(document.activeElement) ? document.activeElement : null;
    const focusIndex = focused ? [...settingsBody.querySelectorAll("button,input")].indexOf(focused) : -1;
    updateSettingsPanel();
    settingsBody.querySelectorAll("[data-env-time],[data-env-season],[data-env-weather],[data-env-quality]").forEach(btn => {
      btn.setAttribute("aria-pressed", String(btn.classList.contains("is-active")));
    });
    if (focusIndex >= 0) settingsBody.querySelectorAll("button,input")[focusIndex]?.focus({preventScroll:true});
    else settingsBody.scrollTop = 0;
  }

  function updateSettingsPanel() {
    if (!settingsBody) return;
    const loc = getLocale();
    const isMn = loc === "mn";

    if (activeSettingsTab === "environment") {
      const env = world.getEnvironmentState?.() || {
        timeOfDay: "dusk",
        weather: "clear",
        season: "summer",
        ulaanbaatarSync: false,
      };
      const timeBtns = Object.values(TIME_PRESETS)
        .map(
          (p) =>
            `<button type="button" class="rw-opt-btn${!env.ulaanbaatarSync && env.timeOfDay === p.id ? " is-active" : ""}" data-env-time="${p.id}"><span aria-hidden="true" class="city-sky" style="--sky:${p.skyTop};--sky-mid:${p.skyMid};--horizon:${p.skyHoriz}"></span>${p.label[loc]}</button>`,
        )
        .join("");
      const weatherBtns = Object.values(WEATHER_PRESETS)
        .map(
          (p) =>
            `<button type="button" class="rw-opt-btn${env.weather === p.id ? " is-active" : ""}" data-env-weather="${p.id}">${weatherIcon(p.id)}${p.label[loc]}</button>`,
        )
        .join("");
      const seasonBtns = Object.values(SEASON_PRESETS)
        .map(
          (p) =>
            `<button type="button" class="rw-opt-btn${env.season === p.id ? " is-active" : ""}" data-env-season="${p.id}">${p.label[loc]}</button>`,
        )
        .join("");

      settingsBody.innerHTML = `
        <div class="rw-settings-section">
          <div class="rw-section-row">
            <div class="rw-section-label">${isMn ? "Өдрийн цаг" : "Time of Day"}</div>
            <label class="rw-toggle-inline">
              <input type="checkbox" id="rw-ub-sync" ${env.ulaanbaatarSync ? "checked" : ""} />
              <span>${isMn ? "Улаанбаатарын цагаар" : "Ulaanbaatar time"}</span>
            </label>
          </div>
          <div class="rw-opt-grid">${timeBtns}</div>
        </div>
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Цаг агаар" : "Weather"}</div>
          <div class="rw-opt-grid">${weatherBtns}</div>
        </div>
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Улирал" : "Season"}</div>
          <div class="rw-opt-grid">${seasonBtns}</div>
        </div>
      `;

      settingsBody.querySelector("#rw-ub-sync")?.addEventListener("change", (e) => {
        world.setEnvironmentState?.({ ulaanbaatarSync: Boolean(e.target.checked) });
        renderSettingsBody();
      });
      settingsBody.querySelectorAll("[data-env-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
          world.setEnvironmentState?.({ ulaanbaatarSync: false, timeOfDay: btn.dataset.envTime });
          renderSettingsBody();
        });
      });
      settingsBody.querySelectorAll("[data-env-weather]").forEach((btn) => {
        btn.addEventListener("click", () => {
          world.setEnvironmentState?.({ weather: btn.dataset.envWeather });
          renderSettingsBody();
        });
      });
      settingsBody.querySelectorAll("[data-env-season]").forEach((btn) => {
        btn.addEventListener("click", () => {
          world.setEnvironmentState?.({ season: btn.dataset.envSeason });
          renderSettingsBody();
        });
      });
      return;
    }

    // Tab 2: Graphics & Audio
    const env = world.getEnvironmentState?.() || { quality: "high" };
    const qualBtns = Object.values(QUALITY_PRESETS)
      .map(
        (q) =>
          `<button type="button" class="rw-opt-btn${env.quality === q.id ? " is-active" : ""}" data-env-quality="${q.id}">${q.label[loc]}</button>`,
      )
      .join("");

    const controls = activeSettingsTab === "controls";
    settingsBody.innerHTML = `
      <div class="rw-settings-section" ${controls ? "hidden" : ""}>
        <div class="rw-section-label">${isMn ? "Графикийн чанар" : "Graphics Quality"}</div>
        <div class="rw-opt-grid">${qualBtns}</div>
      </div>
      ${controls ? "" : soundPanel(isMn)}
      <div class="rw-settings-section" ${controls ? "" : "hidden"}>
        <div class="rw-section-label">${isMn ? "Дэлгэц ба аялал" : "Display & Exploration"}</div>
        <dl class="rw-control-keys">
          <div><dt>W A S D</dt><dd>${isMn ? "Алхах / жолоодох" : "Walk / drive"}</dd></div>
          <div><dt>E</dt><dd>${isMn ? "Хаалга нээх / машинаас буух" : "Open door / exit car"}</dd></div>
          <div><dt>Esc</dt><dd>${isMn ? "Горимоос гарах" : "Exit mode"}</dd></div>
        </dl>
        <div class="rw-opt-grid">
          <button type="button" class="rw-opt-btn" id="rw-fullscreen-btn">${isMn ? "Бүтэн дэлгэц" : "Fullscreen"}</button>
          <button type="button" class="rw-opt-btn" id="rw-camera-birdseye">${isMn ? "Шувууны харц" : "Bird's-Eye View"}</button>
          <button type="button" class="rw-opt-btn" id="rw-camera-horse">${isMn ? "Машин" : "Drive"}</button>
          <button type="button" class="rw-opt-btn" id="rw-camera-photo">${isMn ? "Зураг авах" : "Photo Mode"}</button>
          <button type="button" class="rw-opt-btn" id="rw-open-tour-btn">${isMn ? "Аялал" : "Guided Tour"}</button>
          <button type="button" class="rw-opt-btn" id="rw-open-naadam-btn">${isMn ? "Наадам" : "Naadam Games"}</button>
        </div>
      </div>
    `;

    settingsBody.querySelectorAll("[data-env-quality]").forEach((btn) => {
      btn.addEventListener("click", () => {
        world.setGraphicsQuality?.(btn.dataset.envQuality);
        renderSettingsBody();
      });
    });
    if (!controls) bindSound(settingsBody, world.getSoundscape?.(), isMn);
    settingsBody.querySelector("#rw-fullscreen-btn")?.addEventListener("click", () => {
      const fullscreen = document.fullscreenElement
        ? document.exitFullscreen?.()
        : document.documentElement.requestFullscreen?.();
      fullscreen?.catch(() => onNotify?.(isMn ? "Бүтэн дэлгэцэд шилжих боломжгүй байна." : "Fullscreen is unavailable."));
    });
    settingsBody.querySelector("#rw-camera-birdseye")?.addEventListener("click", () => {
      settingsModal.hidden = true;
      world.setCameraPreset?.("birdseye");
    });
    settingsBody.querySelector("#rw-camera-horse")?.addEventListener("click", () => {
      settingsModal.hidden = true;
      world.setHorseRiding?.(true);
    });
    settingsBody.querySelector("#rw-camera-photo")?.addEventListener("click", () => {
      settingsModal.hidden = true;
      setPhotoMode(true);
    });
    settingsBody.querySelector("#rw-open-tour-btn")?.addEventListener("click", () => {
      settingsModal.hidden = true;
      openTourModal();
    });
    settingsBody.querySelector("#rw-open-naadam-btn")?.addEventListener("click", () => {
      settingsModal.hidden = true;
      onOpenGames?.("race");
    });
  }

  function openSettings(tab = "environment") {
    if (!settingsModal) return;
    settingsReturnFocus = document.activeElement;
    activeSettingsTab = ["graphics", "controls"].includes(tab) ? tab : "environment";
    renderSettingsTabs();
    renderSettingsBody();
    settingsModal.hidden = false;
    settingsCloseBtn?.focus();
  }

  function closeSettings() {
    if (!settingsModal || settingsModal.hidden) return;
    settingsModal.hidden = true;
    settingsReturnFocus?.focus();
  }

  settingsTabsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-settings-tab]");
    if (!btn) return;
    activeSettingsTab = btn.dataset.settingsTab;
    renderSettingsTabs();
    renderSettingsBody();
    settingsTabsEl.querySelector("[aria-selected='true']")?.focus();
  });
  settingsTabsEl?.addEventListener("keydown", e => {
    const tabs = [...settingsTabsEl.querySelectorAll("[role=tab]")];
    const current = tabs.indexOf(e.target);
    const idx = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: tabs.length - 1}[e.key];
    if (current < 0 || idx === undefined) return;
    e.preventDefault();
    tabs[(idx + tabs.length) % tabs.length].click();
  });
  settingsCloseBtn?.addEventListener("click", closeSettings);
  settingsModal?.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettings();
  });
  settingsModal?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeSettings();
    }
    if (e.key !== "Tab") return;
    const focusable = [...settingsModal.querySelectorAll("button:not([disabled]):not([tabindex='-1']), input:not([disabled])")]
      .filter((element) => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  });

  // ---------------- 5. Secret Owner Control Room Modal (Behind Central Hall Bookshelf) ----------------
  const ownerModal = document.getElementById("rw-owner-modal");
  const ownerTabsEl = document.getElementById("rw-owner-tabs");
  const ownerBody = document.getElementById("rw-owner-body");
  const ownerCloseBtn = document.getElementById("rw-owner-close");

  // Bearer token kept strictly in JS memory only (never stored in localStorage/sessionStorage!)
  let ownerBearerToken = null;
  let ownerVerified = false;
  let ownerStatus = { configuredViaEnv: false, claimed: false, allowClaim: false };
  let ownerAuthOnly = false;
  let ownerFeedback = "";
  let activeOwnerTab = "projects";
  let worldConfigState = {
    locationOverrides: {},
    customTours: [],
    worldSettings: {
      timeOfDay: "dusk",
      weather: "clear",
      season: "summer",
      ulaanbaatarSync: false,
    },
  };

  async function fetchAdminStatus() {
    try {
      const res = await fetch("/api/admin/status");
      if (res.ok) {
        const data = await res.json();
        ownerStatus = {
          configuredViaEnv: Boolean(data.configuredViaEnv),
          claimed: Boolean(data.claimed),
          allowClaim: Boolean(data.allowClaim),
        };
      }
    } catch {
      // ignore transient errors
    }
  }

  async function verifyOwnerSessionWithServer() {
    if (!ownerBearerToken) {
      ownerVerified = false;
      onOwnerAuthChange?.(false);
      return false;
    }
    try {
      const res = await fetch("/api/admin/me", {
        headers: { authorization: `Bearer ${ownerBearerToken}` },
      });
      const data = await res.json().catch(() => ({}));
      const ok = Boolean(res.ok && data.isOwner);
      ownerVerified = ok;
      if (!ok) ownerBearerToken = null;
      onOwnerAuthChange?.(ok);
      return ok;
    } catch {
      ownerVerified = false;
      onOwnerAuthChange?.(false);
      return false;
    }
  }

  async function syncCatalogFromServer() {
    try {
      const res = await fetch("/api/admin/projects");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.projects)) {
          setDynamicPortfolioProjects(data.projects);
          onCatalogUpdated?.(data.projects);
          drawMiniMap();
        }
      }
    } catch {
      // ignore transient fetch errors
    }
  }

  async function syncWorldConfigFromServer() {
    try {
      const res = await fetch("/api/world-config");
      if (res.ok) {
        const data = await res.json();
        worldConfigState = {
          locationOverrides: data.locationOverrides || {},
          customTours: Array.isArray(data.customTours) ? data.customTours : [],
          worldSettings: data.worldSettings || worldConfigState.worldSettings,
        };
        if (worldConfigState.worldSettings) {
          world.setEnvironmentState?.(worldConfigState.worldSettings);
        }
        onCustomToursUpdated?.(worldConfigState.customTours);
      }
    } catch {
      // ignore transient fetch errors
    }
  }

  function renderOwnerTabs() {
    if (!ownerTabsEl) return;
    if (!ownerVerified || !ownerBearerToken) {
      ownerTabsEl.innerHTML = "";
      return;
    }
    const isMn = getLocale() === "mn";
    const tabs = [
      { id: "projects", label: isMn ? "Төслүүд" : "Projects" },
      { id: "locations", label: isMn ? "Байршил" : "Locations" },
      { id: "tours", label: isMn ? "Аяллын маршрут" : "Tour Routes" },
      { id: "world", label: isMn ? "Ертөнцийн тохиргоо" : "World Settings" },
    ];
    ownerTabsEl.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="rw-tab-btn${t.id === activeOwnerTab ? " is-active" : ""}" data-owner-tab="${t.id}">${t.label}</button>`,
      )
      .join("");
  }

  function renderOwnerBody() {
    if (!ownerBody) return;
    const loc = getLocale();
    const isMn = loc === "mn";

    if (!ownerVerified || !ownerBearerToken) {
      const needsClaim = !ownerStatus.claimed && ownerStatus.allowClaim;
      if (!ownerStatus.claimed && !ownerStatus.allowClaim) {
        ownerBody.innerHTML = `<p class="rw-admin-note">${isMn ? "Эзэмшигчийн эрхийг сервер дээр тохируулна." : "Owner access is configured on the server."}</p>`;
        return;
      }
      ownerBody.innerHTML = `
        <div class="rw-settings-section">
          <div class="rw-section-label">${needsClaim ? (isMn ? "Эзэмшигчийн нууц үг анх удаа тохируулах" : "First-Run Owner Passcode Setup") : isMn ? "Эзэмшигчийн баталгаажуулалт" : "Owner Authentication"}</div>
          <p class="rw-admin-note">
            ${
              needsClaim
                ? isMn
                  ? "Дор хаяж 8 тэмдэгттэй эзэмшигчийн нууц үг үүсгэснээр Хотын төвний номын тавиурын цаана нууц удирдлагын өрөө нээгдэнэ."
                  : "Set an owner passcode (min 8 chars) once to unlock the secret control room behind the bookshelf inside City centre."
                : isMn
                  ? "Төв өргөөний нууц хаалга болон удирдлагын самбарыг нээхийн тулд эзэмшигчийн нууц үгээ оруулна уу."
                  : "Enter your owner passcode to unlock the secret bookshelf door and control room inside City centre."
            }
          </p>
          <form id="rw-owner-auth-form" class="rw-admin-form">
            <input type="password" id="rw-owner-pass" minlength="8" required placeholder="${isMn ? "Нууц үг (8+ тэмдэгт)" : "Passcode (8+ chars)"}" autocomplete="current-password" />
            <button type="submit" class="rw-btn-gold">${needsClaim ? (isMn ? "Нууц үг тохируулах" : "Set Passcode") : isMn ? "Баталгаажуулах" : "Verify Owner"}</button>
          </form>
          ${ownerFeedback ? `<p class="rw-admin-feedback">${escapeHtml(ownerFeedback)}</p>` : ""}
        </div>
      `;

      ownerBody.querySelector("#rw-owner-auth-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pass = ownerBody.querySelector("#rw-owner-pass")?.value || "";
        const endpoint = needsClaim ? "/api/admin/claim" : "/api/admin/login";
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "content-type": "application/json", "x-meadow-client": "1" },
            body: JSON.stringify({ passcode: pass }),
          });
          const data = await res.json();
          if (res.ok && data.ok && data.token) {
            ownerBearerToken = data.token;
            ownerStatus.claimed = true;
            const confirmed = await verifyOwnerSessionWithServer();
            if (confirmed) {
              ownerFeedback = isMn
                ? "Эзэмшигчийн эрх баталгаажлаа. Төв өргөөний номын тавиурын нууц хаалга идэвхжлээ."
                : "Owner verified. The secret bookshelf door inside City centre is now unlocked.";
              if (ownerAuthOnly) {
                ownerModal.hidden = true;
                onNotify?.(ownerFeedback);
                return;
              }
              await syncWorldConfigFromServer();
              renderOwnerTabs();
              renderOwnerBody();
              onNotify?.(ownerFeedback);
              return;
            }
          }
          ownerFeedback = data.error || "Authentication failed.";
          renderOwnerBody();
        } catch {
          ownerFeedback = "Network error.";
          renderOwnerBody();
        }
      });
      return;
    }

    // Authenticated Owner Control Panel
    if (activeOwnerTab === "projects") {
      const distOptions = RAINY_DISTRICTS.map(
        (d) => `<option value="${d.id}">${escapeHtml(d.name[loc])}</option>`,
      ).join("");
      const assetOptions = Object.entries(RAINY_V2_ASSET_LABELS)
        .map(([k, v]) => `<option value="${k}">${escapeHtml(v[loc])}</option>`)
        .join("");
      const allProjects = getAllPortfolioProjects();
      const customList = allProjects.slice(54);
      const customRows = customList.length
        ? customList
            .map(
              (p) => `
            <div class="rw-admin-item">
              <div>
                <strong>${escapeHtml(p.title)}</strong>
                <span>${escapeHtml(p.tech)}</span>
              </div>
              <div class="rw-admin-item-btns">
                <button type="button" class="rw-btn-ghost" data-owner-visit="${escapeHtml(p.id)}">${isMn ? "Очих" : "Visit"}</button>
                <button type="button" class="rw-btn-ghost" data-owner-del="${escapeHtml(p.id)}">${isMn ? "Устгах" : "Remove"}</button>
              </div>
            </div>`,
            )
            .join("")
        : `<p class="rw-admin-note">${isMn ? "Шинээр нэмсэн бүтээл одоогоор алга." : "No custom creations added yet."}</p>`;

      ownerBody.innerHTML = `
        <div class="rw-settings-section">
          <div class="rw-section-row">
            <div class="rw-section-label">${isMn ? "Шинэ бүтээл ба 3D барилга нэмэх" : "Add Creation & 3D Landmark"}</div>
            <button type="button" class="rw-btn-ghost" id="rw-owner-logout">${isMn ? "Түгжих" : "Lock"}</button>
          </div>
          <form id="rw-owner-add-form" class="rw-admin-form-grid">
            <input type="text" id="rw-adm-title" required minlength="2" maxlength="64" placeholder="${isMn ? "Бүтээлийн нэр *" : "Project Title *"}" />
            <input type="text" id="rw-adm-tech" maxlength="80" placeholder="${isMn ? "Технологи (ж: TypeScript, AI)" : "Tech Stack"}" />
            <textarea id="rw-adm-summary" required minlength="4" maxlength="320" rows="2" placeholder="${isMn ? "Товч танилцуулга *" : "Short Description *"}"></textarea>
            <select id="rw-adm-district" aria-label="District">${distOptions}</select>
            <select id="rw-adm-asset" aria-label="Architecture">${assetOptions}</select>
            <button type="submit" class="rw-btn-gold">${isMn ? "3D бүтээл нэмэх" : "Spawn 3D Landmark"}</button>
          </form>
          ${ownerFeedback ? `<p class="rw-admin-feedback">${escapeHtml(ownerFeedback)}</p>` : ""}
        </div>
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Нэмсэн бүтээлүүд" : "Added Creations"} (${customList.length})</div>
          <div class="rw-admin-list">${customRows}</div>
        </div>
      `;

      ownerBody.querySelector("#rw-owner-logout")?.addEventListener("click", () => {
        ownerBearerToken = null;
        ownerVerified = false;
        ownerFeedback = "";
        onOwnerAuthChange?.(false);
        renderOwnerTabs();
        renderOwnerBody();
      });

      ownerBody.querySelector("#rw-owner-add-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
          title: ownerBody.querySelector("#rw-adm-title")?.value || "",
          tech: ownerBody.querySelector("#rw-adm-tech")?.value || "",
          summaryMn: ownerBody.querySelector("#rw-adm-summary")?.value || "",
          summaryEn: ownerBody.querySelector("#rw-adm-summary")?.value || "",
          district: ownerBody.querySelector("#rw-adm-district")?.value || "kharkhorum",
          v2AssetType: ownerBody.querySelector("#rw-adm-asset")?.value || "courtyard_complex",
        };
        try {
          const res = await fetch("/api/admin/projects", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-meadow-client": "1",
              authorization: `Bearer ${ownerBearerToken}`,
            },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (res.ok && data.ok && data.project) {
            if (Array.isArray(data.projects)) {
              setDynamicPortfolioProjects(data.projects);
              onCatalogUpdated?.(data.projects);
            }
            ownerFeedback = isMn
              ? `«${data.project.title}» шинэ бүтээл Улаанбаатар-д нэмэгдлээ.`
              : `Spawned "${data.project.title}" in Улаанбаатар.`;
            drawMiniMap();
            renderOwnerBody();
          } else {
            ownerFeedback = data.error || "Could not add creation.";
            renderOwnerBody();
          }
        } catch {
          ownerFeedback = "Network error while saving.";
          renderOwnerBody();
        }
      });

      ownerBody.querySelectorAll("[data-owner-visit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ownerModal.hidden = true;
          onOpenProject?.(btn.dataset.ownerVisit);
        });
      });

      ownerBody.querySelectorAll("[data-owner-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.ownerDel;
          const res = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: {
              "x-meadow-client": "1",
              authorization: `Bearer ${ownerBearerToken}`,
            },
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            if (Array.isArray(data.projects)) {
              setDynamicPortfolioProjects(data.projects);
              onCatalogUpdated?.(data.projects);
            }
            drawMiniMap();
            renderOwnerBody();
          }
        });
      });
      return;
    }

    if (activeOwnerTab === "locations") {
      const projects = getAllPortfolioProjects().slice(0, 18);
      const rows = [
        {
          creationId: RAINY_LANDMARK_IDS.homeGer,
          title: "Хотын төв",
          x: worldConfigState.locationOverrides[RAINY_LANDMARK_IDS.homeGer]?.x ?? RAINY_CAMP_COORDS.homeGer.x,
          z: worldConfigState.locationOverrides[RAINY_LANDMARK_IDS.homeGer]?.z ?? RAINY_CAMP_COORDS.homeGer.z,
        },
        ...projects.map((p) => ({
          creationId: p.creationId,
          title: p.title,
          x: p.x,
          z: p.z,
        })),
      ];

      ownerBody.innerHTML = `
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Барилгын байршил засах (X / Z координат)" : "Adjust Building Coordinates (X / Z)"}</div>
          ${ownerFeedback ? `<p class="rw-admin-feedback">${escapeHtml(ownerFeedback)}</p>` : ""}
          <div class="rw-admin-list">
            ${rows
              .map(
                (r) => `
              <div class="rw-owner-row" data-loc-row="${escapeHtml(r.creationId)}">
                <strong>${escapeHtml(r.title)}</strong>
                <input type="number" step="0.5" min="-150" max="150" class="rw-owner-coord-input" data-loc-x value="${Number(r.x).toFixed(1)}" aria-label="X" />
                <input type="number" step="0.5" min="-150" max="150" class="rw-owner-coord-input" data-loc-z value="${Number(r.z).toFixed(1)}" aria-label="Z" />
                <button type="button" class="rw-btn-gold" data-loc-save="${escapeHtml(r.creationId)}">${isMn ? "Хадгалах" : "Move"}</button>
              </div>`,
              )
              .join("")}
          </div>
        </div>
      `;

      ownerBody.querySelectorAll("[data-loc-save]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cid = btn.dataset.locSave;
          const row = ownerBody.querySelector(`[data-loc-row="${CSS.escape(cid)}"]`);
          const x = Number(row?.querySelector("[data-loc-x]")?.value);
          const z = Number(row?.querySelector("[data-loc-z]")?.value);
          try {
            const res = await fetch("/api/admin/locations", {
              method: "PATCH",
              headers: {
                "content-type": "application/json",
                "x-meadow-client": "1",
                authorization: `Bearer ${ownerBearerToken}`,
              },
              body: JSON.stringify({ creationId: cid, x, z }),
            });
            const data = await res.json();
            if (res.ok && data.ok) {
              if (Array.isArray(data.projects)) {
                setDynamicPortfolioProjects(data.projects);
                onCatalogUpdated?.(data.projects);
              }
              if (data.worldConfig) worldConfigState = data.worldConfig;
              ownerFeedback = isMn ? `Байршил (${x}, ${z}) шинэчлэгдлээ.` : `Moved landmark to (${x}, ${z}).`;
              drawMiniMap();
            } else {
              ownerFeedback = data.error || "Could not update location.";
            }
          } catch {
            ownerFeedback = "Network error.";
          }
          renderOwnerBody();
        });
      });
      return;
    }

    if (activeOwnerTab === "tours") {
      const stops = worldConfigState.customTours || [];
      ownerBody.innerHTML = `
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Аяллын маршрутын цэг нэмэх" : "Add Guided Tour Stop"}</div>
          <form id="rw-owner-tour-form" class="rw-admin-form-grid">
            <input type="text" id="rw-tour-title" required minlength="2" maxlength="80" placeholder="${isMn ? "Цэгийн нэр *" : "Stop Title *"}" />
            <input type="text" id="rw-tour-note" maxlength="200" placeholder="${isMn ? "Тайлбар" : "Narration note"}" />
            <input type="number" step="1" id="rw-tour-x" required value="${Math.round(lastCamState.tx || 0)}" placeholder="X" />
            <input type="number" step="1" id="rw-tour-z" required value="${Math.round(lastCamState.tz || 0)}" placeholder="Z" />
            <button type="submit" class="rw-btn-gold">${isMn ? "Цэг нэмэх" : "Add Stop"}</button>
          </form>
          ${ownerFeedback ? `<p class="rw-admin-feedback">${escapeHtml(ownerFeedback)}</p>` : ""}
        </div>
        <div class="rw-settings-section">
          <div class="rw-section-label">${isMn ? "Хадгалсан аяллын цэгүүд" : "Saved Tour Stops"} (${stops.length})</div>
          <div class="rw-admin-list">
            ${
              stops.length
                ? stops
                    .map(
                      (s, idx) => `
                  <div class="rw-admin-item">
                    <div>
                      <strong>${escapeHtml(s.title)}</strong>
                      <span>(${s.x}, ${s.z}) ${s.note ? `· ${escapeHtml(s.note)}` : ""}</span>
                    </div>
                    <button type="button" class="rw-btn-ghost" data-tour-del="${idx}">${isMn ? "Устгах" : "Delete"}</button>
                  </div>`,
                    )
                    .join("")
                : `<p class="rw-admin-note">${isMn ? "Одоогоор тусгай аяллын цэг алга (үндсэн маршрутыг ашиглаж байна)." : "No custom tour stops saved (using default route)."}</p>`
            }
          </div>
        </div>
      `;

      async function saveStops(nextStops) {
        try {
          const res = await fetch("/api/admin/tours", {
            method: "PATCH",
            headers: {
              "content-type": "application/json",
              "x-meadow-client": "1",
              authorization: `Bearer ${ownerBearerToken}`,
            },
            body: JSON.stringify({ stops: nextStops }),
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            worldConfigState.customTours = data.customTours || [];
            onCustomToursUpdated?.(worldConfigState.customTours);
            ownerFeedback = isMn ? "Аяллын маршрут хадгалагдлаа." : "Tour route saved.";
          } else {
            ownerFeedback = data.error || "Could not save tour stops.";
          }
        } catch {
          ownerFeedback = "Network error.";
        }
        renderOwnerBody();
      }

      ownerBody.querySelector("#rw-owner-tour-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = ownerBody.querySelector("#rw-tour-title")?.value || "";
        const note = ownerBody.querySelector("#rw-tour-note")?.value || "";
        const x = Number(ownerBody.querySelector("#rw-tour-x")?.value);
        const z = Number(ownerBody.querySelector("#rw-tour-z")?.value);
        const nextStops = [...stops, { id: `stop-${Date.now()}`, title, note, x, z, zoom: 1.0, duration: 8.5 }];
        void saveStops(nextStops);
      });

      ownerBody.querySelectorAll("[data-tour-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.tourDel);
          const nextStops = stops.filter((_, i) => i !== idx);
          void saveStops(nextStops);
        });
      });
      return;
    }

    // Tab 4: World Settings (persisted server defaults)
    const ws = worldConfigState.worldSettings || {
      timeOfDay: "dusk",
      weather: "clear",
      season: "summer",
      ulaanbaatarSync: false,
    };
    ownerBody.innerHTML = `
      <div class="rw-settings-section">
        <div class="rw-section-label">${isMn ? "Ертөнцийн үндсэн тохиргоо" : "World Default Atmosphere"}</div>
        <form id="rw-owner-world-form" class="rw-admin-form-grid">
          <select id="rw-ws-time" aria-label="Time">
            ${Object.values(TIME_PRESETS)
              .map((p) => `<option value="${p.id}"${ws.timeOfDay === p.id ? " selected" : ""}>${escapeHtml(p.label[loc])}</option>`)
              .join("")}
          </select>
          <select id="rw-ws-weather" aria-label="Weather">
            ${Object.values(WEATHER_PRESETS)
              .map((p) => `<option value="${p.id}"${ws.weather === p.id ? " selected" : ""}>${escapeHtml(p.label[loc])}</option>`)
              .join("")}
          </select>
          <select id="rw-ws-season" aria-label="Season">
            ${Object.values(SEASON_PRESETS)
              .map((p) => `<option value="${p.id}"${ws.season === p.id ? " selected" : ""}>${escapeHtml(p.label[loc])}</option>`)
              .join("")}
          </select>
          <label class="rw-toggle-inline">
            <input type="checkbox" id="rw-ws-ub" ${ws.ulaanbaatarSync ? "checked" : ""} />
            <span>${isMn ? "Улаанбаатарын цаг (UTC+8)" : "Sync Ulaanbaatar Time"}</span>
          </label>
          <button type="submit" class="rw-btn-gold">${isMn ? "Ертөнцөд хадгалах" : "Save World Defaults"}</button>
        </form>
        ${ownerFeedback ? `<p class="rw-admin-feedback">${escapeHtml(ownerFeedback)}</p>` : ""}
      </div>
    `;

    ownerBody.querySelector("#rw-owner-world-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        timeOfDay: ownerBody.querySelector("#rw-ws-time")?.value || "midday",
        weather: ownerBody.querySelector("#rw-ws-weather")?.value || "clear",
        season: ownerBody.querySelector("#rw-ws-season")?.value || "summer",
        ulaanbaatarSync: Boolean(ownerBody.querySelector("#rw-ws-ub")?.checked),
      };
      try {
        const res = await fetch("/api/admin/world-settings", {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            "x-meadow-client": "1",
            authorization: `Bearer ${ownerBearerToken}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.ok && data.worldSettings) {
          worldConfigState.worldSettings = data.worldSettings;
          world.setEnvironmentState?.(data.worldSettings);
          ownerFeedback = isMn ? "Ертөнцийн тохиргоо хадгалагдлаа." : "World settings saved.";
        } else {
          ownerFeedback = data.error || "Could not save world settings.";
        }
      } catch {
        ownerFeedback = "Network error.";
      }
      renderOwnerBody();
    });
  }

  async function openOwnerPanel(tab = "projects", authOnly = false) {
    ownerAuthOnly = authOnly;
    if (!ownerModal) return;
    await fetchAdminStatus();
    if (ownerBearerToken) {
      await verifyOwnerSessionWithServer();
    }
    if (ownerVerified && ownerAuthOnly) {
      onNotify?.(getLocale() === "mn" ? "Эзэмшигчийн эрх идэвхтэй." : "Owner access is active.");
      return;
    }
    if (ownerVerified) {
      activeOwnerTab = tab;
      await syncWorldConfigFromServer();
    }
    renderOwnerTabs();
    renderOwnerBody();
    ownerModal.hidden = false;
  }

  async function openOwnerAuth() {
    await openOwnerPanel("projects", true);
  }

  ownerTabsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-owner-tab]");
    if (!btn) return;
    activeOwnerTab = btn.dataset.ownerTab;
    ownerFeedback = "";
    renderOwnerTabs();
    renderOwnerBody();
  });

  ownerCloseBtn?.addEventListener("click", () => {
    if (ownerModal) ownerModal.hidden = true;
  });
  ownerModal?.addEventListener("click", (e) => {
    if (e.target === ownerModal) ownerModal.hidden = true;
  });

  // Initial sync of dynamic catalog & world config
  syncCatalogFromServer();
  syncWorldConfigFromServer();
  drawMiniMap();

  return {
    updateCameraTelemetry,
    drawMiniMap,
    setPhotoMode,
    isPhotoMode: () => photoModeActive,
    openTourModal,
    openSettings,
    openOwnerPanel,
    openOwnerAuth,
    isOwnerVerified: () => ownerVerified,
    syncCatalogFromServer,
  };
}

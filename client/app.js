import { createMeadowWorldEngine } from "./voxel/meadow_engine.js";
import { createCharacterBuilderController } from "./character_builder.js";
import { createMultiplayerClient } from "./multiplayer_client.js";
import { createPortfolioUIController } from "./portfolio_ui.js";
import { createCinematicAndTourController } from "./cinematic_tour.js";
import { createMongolianMiniGamesController } from "./mongolian_minigames.js";
import { createWorldHudV3 } from "./world_hud_v3.js";
import {
  RAINY_I18N,
  RAINY_PROFILE,
  getAllPortfolioProjects,
  safePublicUrl,
} from "../src/rainy_portfolio_data.ts";

const urlParams = new URLSearchParams(location.search);
const isOgCapture = urlParams.get("og") === "1";
if (isOgCapture) {
  document.body.dataset.ogCapture = "1";
}

const worldCanvas = document.getElementById("world-canvas");

const pickSpotPill = document.getElementById("pick-spot-pill");
const cancelPickBtn = document.getElementById("cancel-pick-btn");

const bottomBuilder = document.getElementById("bottom-builder");
const moveSpotBtn = document.getElementById("move-spot-btn");
const closeBuilderBtn = document.getElementById("close-builder-btn");

const dropZone = document.getElementById("drop-zone");
const imageInput = document.getElementById("image-input");
const dropEmpty = document.getElementById("drop-empty");
const dropPreviewWrap = document.getElementById("drop-preview-wrap");
const dropPreviewImg = document.getElementById("drop-preview-img");
const clearImageBtn = document.getElementById("clear-image-btn");
const promptInput = document.getElementById("prompt-input");
const sculptBtn = document.getElementById("sculpt-btn");
const formError = document.getElementById("form-error");

const buildingPill = document.getElementById("building-pill");
const buildingPillLabel = document.getElementById("building-pill-label");
const buildingPillSub = document.getElementById("building-pill-sub");
const readyGotoBtn = document.getElementById("ready-goto-btn");
const readyGotoLabel = document.getElementById("ready-goto-label");
const locateMineBtn = document.getElementById("locate-mine-btn");
const locateMineLabel = document.getElementById("locate-mine-label");

const hoverCard = document.getElementById("hover-card");
const hoverName = document.getElementById("hover-name");
const hoverFeed = document.getElementById("hover-feed");
const hoverStatus = document.getElementById("hover-status");
const weaveToast = document.getElementById("weave-toast");

const camPanBtn = document.getElementById("cam-pan-btn");
const camOrbitBtn = document.getElementById("cam-orbit-btn");
const camWalkBtn = document.getElementById("cam-walk-btn");
const camHorseBtn = document.getElementById("cam-horse-btn");
const driveHud = document.getElementById("drive-hud");
const driveSpeedLabel = document.getElementById("drive-speed");
const driveGearLabel = document.getElementById("drive-gear");
const driveLights = document.getElementById("drive-lights");
const driveCamera = document.getElementById("drive-camera");
const camPhotoBtn = document.getElementById("cam-photo-btn");
const camAudioBtn = document.getElementById("cam-audio-btn");
const camAudioIconOn = document.getElementById("cam-audio-icon-on");
const camAudioIconOff = document.getElementById("cam-audio-icon-off");
const recenterBtn = document.getElementById("recenter-btn");
const recenterCompass = document.getElementById("recenter-compass");
const avatarBtn = document.getElementById("avatar-btn");
const avatarSwatchDot = document.getElementById("avatar-swatch-dot");
const onlinePill = document.getElementById("online-pill");
const onlineCountEl = document.getElementById("online-count");
const interactPromptBtn = document.getElementById("interact-prompt");
const interactKeyEl = document.getElementById("interact-key");
const interactLabelEl = document.getElementById("interact-label");
const walkEscHintBtn = document.getElementById("walk-esc-hint");
const avatarDialog = document.getElementById("avatar-dialog");
const portfolioDialog = document.getElementById("portfolio-dialog");
const portfolioNav = document.getElementById("portfolio-nav");
const loadingIndicatorEl = document.getElementById("rw-loading-indicator");
const contactOverlayEl = document.getElementById("rw-contact-overlay");
const contactOverlayBodyEl = document.getElementById("rw-contact-overlay-body");
const contactOverlayTitleEl = document.getElementById("rw-contact-overlay-title");
const contactOverlayCloseBtn = document.getElementById("rw-contact-overlay-close");

let loadingHidden = false;
function hideLoadingIndicator() {
  if (loadingHidden) return;
  loadingHidden = true;
  if (loadingIndicatorEl) {
    loadingIndicatorEl.hidden = true;
  }
}
window.setTimeout(hideLoadingIndicator, 4200);

function escapeOverlayHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let contactCopyResetTimer = null;
let contactEmailCopied = false;

function renderContactOverlay() {
  if (!contactOverlayBodyEl) return;
  const loc = portfolioUI?.getLocale?.() === "en" ? "en" : "mn";
  const dict = RAINY_I18N[loc] || RAINY_I18N.mn;
  if (contactOverlayTitleEl) {
    contactOverlayTitleEl.textContent = dict.contactTitle || "Холбоо барих";
  }

  const verifiedCards = [];
  const email = typeof RAINY_PROFILE.email === "string" ? RAINY_PROFILE.email.trim() : "";
  if (email) {
    verifiedCards.push(`
      <div class="contact-card">
        <div class="contact-card-label">${escapeOverlayHtml(dict.emailLabel || "Имэйл")}</div>
        <div class="contact-card-value">${escapeOverlayHtml(email)}</div>
        <div class="contact-card-actions">
          <a class="folio-btn folio-btn-accent" href="mailto:${escapeOverlayHtml(email)}">
            ${escapeOverlayHtml(dict.sendEmail || "Имэйл бичих")} ↗
          </a>
          <button type="button" class="folio-btn folio-btn-ghost" data-contact-action="copy-email">
            ${escapeOverlayHtml(contactEmailCopied ? (dict.copiedEmail || "Хуулагдлаа") : (dict.copyEmail || "Хуулах"))}
          </button>
        </div>
      </div>
    `);
  }

  const tgUrl = typeof RAINY_PROFILE.telegram === "string" ? safePublicUrl(RAINY_PROFILE.telegram) : "";
  const tgHandle = typeof RAINY_PROFILE.telegramHandle === "string" ? RAINY_PROFILE.telegramHandle.trim() : "";
  if (tgUrl && tgHandle) {
    verifiedCards.push(`
      <div class="contact-card">
        <div class="contact-card-label">${escapeOverlayHtml(dict.telegramLabel || "Telegram")}</div>
        <div class="contact-card-value">${escapeOverlayHtml(tgHandle)}</div>
        <div class="contact-card-actions">
          <a class="folio-btn folio-btn-primary" href="${escapeOverlayHtml(tgUrl)}" target="_blank" rel="noopener noreferrer">
            ${escapeOverlayHtml(dict.openTelegram || "Telegram нээх")} ↗
          </a>
        </div>
      </div>
    `);
  }

  verifiedCards.push(`
    <div class="contact-card">
      <div class="contact-card-label">${loc === "en" ? "Phone" : "Утас"}</div>
      <div class="contact-card-value">${escapeOverlayHtml(RAINY_PROFILE.phone)}</div>
      <div class="contact-card-actions"><a class="folio-btn folio-btn-accent" href="tel:${escapeOverlayHtml(RAINY_PROFILE.phoneHref)}">${loc === "en" ? "Call" : "Залгах"}</a></div>
    </div>
  `);
  contactOverlayBodyEl.innerHTML = `
    <p class="rw-contact-overlay-intro">${escapeOverlayHtml(dict.contactIntro || "")}</p>
    <div class="rw-contact-overlay-list">
      ${verifiedCards.join("")}
    </div>
  `;
}

function openContactOverlay() {
  if (!contactOverlayEl) return;
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  renderContactOverlay();
  contactOverlayEl.hidden = false;
}

function closeContactOverlay() {
  if (!contactOverlayEl || contactOverlayEl.hidden) return;
  contactOverlayEl.hidden = true;
}

contactOverlayCloseBtn?.addEventListener("click", () => closeContactOverlay());
contactOverlayEl?.addEventListener("click", (e) => {
  if (e.target === contactOverlayEl) {
    closeContactOverlay();
    return;
  }
  const copyBtn = e.target.closest?.('[data-contact-action="copy-email"]');
  if (copyBtn && RAINY_PROFILE.email) {
    navigator.clipboard?.writeText(RAINY_PROFILE.email).catch(() => {});
    contactEmailCopied = true;
    renderContactOverlay();
    if (contactCopyResetTimer) clearTimeout(contactCopyResetTimer);
    contactCopyResetTimer = setTimeout(() => {
      contactEmailCopied = false;
      if (contactOverlayEl && !contactOverlayEl.hidden) renderContactOverlay();
    }, 2200);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && contactOverlayEl && !contactOverlayEl.hidden) {
    e.preventDefault();
    closeContactOverlay();
    return;
  }
  // Discreet owner sign-in trigger (never shown in Settings or primary nav)
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "O" || e.key === "o")) {
    e.preventDefault();
    worldHudV3?.openOwnerAuth?.();
  }
});

const walkJoystick = document.getElementById("walk-joystick");
const walkJoystickKnob = document.getElementById("walk-joystick-knob");
const walkJoyUp = document.getElementById("walk-joy-up");
const walkJoyDown = document.getElementById("walk-joy-down");
const walkJoyLeft = document.getElementById("walk-joy-left");
const walkJoyRight = document.getElementById("walk-joy-right");

// UI states: "idle" | "picking" | "composing" | "building" | "ready" | "placed"
let uiState = "idle";
let myCreationId = null;
let readyCreation = null;
let worldData = null;
let selectedImageDataUrl = null;
let chosenSpot = null;
let toastTimer = null;

// Live multi-user build queue state
let activeJob = null;
let jobPollInterval = null;
let jobPollInFlight = false;

const VISITOR_STORAGE_KEY = "geminisland_visitor_token_v1";
let cachedVisitorToken = (() => {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(VISITOR_STORAGE_KEY) : null;
  } catch {
    return null;
  }
})();

const CLIENT_TIMEZONE = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
})();

function storeVisitorToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return;
  cachedVisitorToken = token;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(VISITOR_STORAGE_KEY, token);
    }
  } catch {
    // Sandboxed iframes without storage access fall back to in-memory cachedVisitorToken
  }
}

function buildVisitorHeaders(extra = {}) {
  const headers = { ...extra };
  if (cachedVisitorToken) {
    headers["x-meadow-visitor"] = cachedVisitorToken;
  }
  if (CLIENT_TIMEZONE) {
    headers["x-meadow-tz"] = CLIENT_TIMEZONE;
  }
  return headers;
}
window.__geminIslandVisitorHeaders = buildVisitorHeaders;

function showToast(text, durationMs = 4200) {
  if (!text || isOgCapture) return;
  weaveToast.textContent = text;
  weaveToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    weaveToast.hidden = true;
  }, durationMs);
}

function renderActiveJobLabel() {
  if (buildingPillSub) {
    buildingPillSub.textContent = "Being built with Gemini 4 Hydrogen";
  }
  if (!activeJob) {
    buildingPillLabel.textContent = "Approving query…";
    return;
  }
  if (activeJob.status === "queued" && activeJob.position >= 1) {
    buildingPillLabel.textContent =
      activeJob.position === 1 ? "Next in queue…" : `Waiting in queue (#${activeJob.position})…`;
  } else if (activeJob.phase === "approving") {
    buildingPillLabel.textContent = "Approving query…";
  } else if (activeJob.phase === "reviewing") {
    buildingPillLabel.textContent = "Reviewing 3D model…";
  } else if (activeJob.phase === "refining") {
    buildingPillLabel.textContent = "Polishing details…";
  } else if (activeJob.phase === "placing") {
    buildingPillLabel.textContent = "Placing on island…";
  } else {
    buildingPillLabel.textContent = "Sculpting voxels…";
  }
}

function stopJobTracking() {
  activeJob = null;
  if (jobPollInterval) {
    clearInterval(jobPollInterval);
    jobPollInterval = null;
  }
}

let engine = null;
let characterBuilder = null;
let portfolioUI = null;
let mpClient = null;
let miniGames = null;
let cinematicTour = null;
let worldHudV3 = null;
let activeInteractionPrompt = null;
let lastAvatarDialogCloseMs = -1000;
let currentCamMode = "pan";
let sawTouchInput = false;
let joyPointerId = null;

function syncAvatarSwatchDot(app) {
  if (!avatarSwatchDot || !app || typeof app !== "object") return;
  const swatchColor =
    (typeof app.topColor === "string" && app.topColor) ||
    (typeof app.hatColor === "string" && app.hatColor) ||
    "#4c82d4";
  avatarSwatchDot.style.backgroundColor = swatchColor;
}

function updateOnlinePill(count) {
  if (!onlinePill) return;
  if (isOgCapture || typeof count !== "number" || !Number.isFinite(count) || count < 1) {
    onlinePill.hidden = true;
    return;
  }
  const clean = Math.max(1, Math.trunc(count));
  if (onlineCountEl) {
    onlineCountEl.textContent = String(clean);
  }
  onlinePill.hidden = false;
}

function isMobileWalkViewport() {
  if (sawTouchInput) return true;
  if (window.matchMedia?.("(pointer: coarse)")?.matches) return true;
  return window.innerWidth <= 768;
}

function resetWalkJoystick() {
  joyPointerId = null;
  walkJoystick?.classList.remove("is-active");
  walkJoystickKnob?.setAttribute("transform", "translate(0 0)");
  walkJoyUp?.classList.remove("is-lit");
  walkJoyDown?.classList.remove("is-lit");
  walkJoyLeft?.classList.remove("is-lit");
  walkJoyRight?.classList.remove("is-lit");
  engine?.setJoystickInput(0, 0);
}

function syncWalkJoystickVisibility() {
  const show = !isOgCapture && currentCamMode === "walk" && isMobileWalkViewport();
  if (walkJoystick) {
    walkJoystick.hidden = !show;
  }
  if (show) {
    document.body.dataset.walkMobile = "1";
  } else {
    delete document.body.dataset.walkMobile;
    resetWalkJoystick();
  }
}

function syncCameraModeUI(mode) {
  currentCamMode = mode;
  const isHorse = Boolean(engine?.isHorseRiding?.());
  if (driveHud) driveHud.hidden = !isHorse || isOgCapture;
  const isPan = mode === "pan" && !isHorse;
  const isOrbit = mode === "orbit" && !isHorse;
  const isWalk = mode === "walk" && !isHorse;
  if (camPanBtn) {
    camPanBtn.classList.toggle("is-active", isPan);
    camPanBtn.setAttribute("aria-pressed", isPan ? "true" : "false");
  }
  if (camOrbitBtn) {
    camOrbitBtn.classList.toggle("is-active", isOrbit);
    camOrbitBtn.setAttribute("aria-pressed", isOrbit ? "true" : "false");
  }
  if (camWalkBtn) {
    camWalkBtn.classList.toggle("is-active", isWalk);
    camWalkBtn.setAttribute("aria-pressed", isWalk ? "true" : "false");
  }
  if (camHorseBtn) {
    camHorseBtn.classList.toggle("is-active", isHorse);
    camHorseBtn.setAttribute("aria-pressed", isHorse ? "true" : "false");
  }
  syncWalkJoystickVisibility();
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || !(isWalk || isHorse) || isMobileWalkViewport();
  }
}

const demoClickTimers = new WeakMap();

function triggerCameraButtonClickFX(mode) {
  syncCameraModeUI(mode);
  const btn = mode === "walk" ? camWalkBtn : mode === "orbit" ? camOrbitBtn : camPanBtn;
  if (!btn || isOgCapture) return;
  const prevTimer = demoClickTimers.get(btn);
  if (prevTimer) clearTimeout(prevTimer);
  btn.classList.remove("is-demo-click");
  void btn.offsetWidth;
  btn.classList.add("is-demo-click");
  demoClickTimers.set(
    btn,
    setTimeout(() => {
      btn.classList.remove("is-demo-click");
    }, 740),
  );
}

const lastIncidentSentByVehicle = new Map();

async function reportTrafficIncidentToObserver(incident) {
  if (isOgCapture || !incident || typeof incident.vehicleId !== "string") return;
  const nowMs = Date.now();
  const prevMs = lastIncidentSentByVehicle.get(incident.vehicleId) || 0;
  if (nowMs - prevMs < 25_000) return;
  lastIncidentSentByVehicle.set(incident.vehicleId, nowMs);
  try {
    await fetch("/api/traffic-incident", {
      method: "POST",
      headers: buildVisitorHeaders({
        "content-type": "application/json",
        "x-meadow-client": "1",
      }),
      body: JSON.stringify({
        vehicleId: incident.vehicleId,
        peerVehicleId: incident.peerVehicleId || null,
        x: incident.x,
        z: incident.z,
        reason: incident.reason || "self_restored",
      }),
    });
  } catch {
    // Ignore transient network errors during background telemetry
  }
}

function showWebglFallback() {
  const fb = document.getElementById("rw-webgl-fallback");
  const grid = document.getElementById("rw-webgl-fallback-grid");
  if (!fb) return;
  if (grid) {
    const projects = getAllPortfolioProjects();
    grid.innerHTML = projects
      .map((p) => {
        const href = safePublicUrl(p.website);
        return `
          <article class="rw-fallback-card">
            <h3>${p.title}</h3>
            <p>${p.summary?.mn || ""}</p>
            <div class="rw-fallback-meta">${p.tech}${href ? ` · <a href="${href}" target="_blank" rel="noopener noreferrer">Open ↗</a>` : ""}</div>
          </article>
        `;
      })
      .join("");
  }
  fb.hidden = false;
}

try {
  engine = createMeadowWorldEngine(
    worldCanvas,
    {
      onHoverCreation(creation, clientX, clientY, reading) {
        if (
          !creation ||
          uiState === "picking" ||
          isOgCapture ||
          (activeInteractionPrompt && engine?.isFirstPerson?.())
        ) {
          hoverCard.hidden = true;
          return;
        }
        const portfolioHover = portfolioUI?.getLocalizedCreationHover?.(creation);
        hoverName.textContent = portfolioHover ? portfolioHover.name : creation.name;
        if (reading?.summary) {
          hoverFeed.textContent = reading.summary;
          hoverFeed.hidden = false;
        } else {
          hoverFeed.hidden = true;
        }
        hoverStatus.textContent = portfolioHover
          ? portfolioHover.status
          : creation.description || creation.behavior?.statusLine || "";
        hoverCard.style.left = `${clientX}px`;
        hoverCard.style.top = `${clientY}px`;
        hoverCard.hidden = false;
      },
      onSelectCreation(creation, reading) {
        if (!creation || isOgCapture) return;
        if (portfolioUI?.handleCreationClick?.(creation)) {
          hoverCard.hidden = true;
          return;
        }
        const baseDesc = creation.description || creation.behavior?.statusLine || "";
        const detail = reading?.summary
          ? baseDesc
            ? `${reading.summary} · ${baseDesc}`
            : reading.summary
          : baseDesc;
        showToast(detail ? `${creation.name} — ${detail}` : creation.name);
      },
      onInteractiveEvent(_creation, message) {
        if (!message || isOgCapture) return;
        showToast(message);
      },
      onPickGroundSpot(x, z) {
        chosenSpot = { x, z };
        uiState = "composing";
        syncDockUI();
        if (window.innerWidth > 640) {
          promptInput.focus({ preventScroll: true });
        }
      },
      onAutoNudgeSpot(x, z) {
        if (chosenSpot) {
          chosenSpot = { x, z };
        }
      },
      onDragModeChange(mode) {
        syncCameraModeUI(mode);
      },
      onIntroDemoStep(mode) {
        triggerCameraButtonClickFX(mode);
      },
      onCameraChange(camState) {
        if (recenterCompass && typeof camState?.azDeltaFromHome === "number") {
          const deg = ((camState.azDeltaFromHome * 180) / Math.PI).toFixed(1);
          recenterCompass.setAttribute("transform", `rotate(${deg} 12 12)`);
        }
        if (worldHudV3) {
          const fullState = engine?.getCameraState?.();
          worldHudV3.updateCameraTelemetry(fullState || camState);
        }
      },
      onDrivingTelemetry({ speed, gear }) {
        if (driveSpeedLabel) driveSpeedLabel.textContent = String(speed);
        if (driveGearLabel) driveGearLabel.textContent = gear;
      },
      onInteractionPromptChange(promptInfo) {
        activeInteractionPrompt = promptInfo || null;
        if (!interactPromptBtn) return;
        if (!promptInfo || isOgCapture) {
          interactPromptBtn.hidden = true;
          return;
        }
        if (interactKeyEl) {
          interactKeyEl.textContent = promptInfo.keyHint || "E";
        }
        if (interactLabelEl) {
          interactLabelEl.textContent = promptInfo.label || "Interact";
        }
        interactPromptBtn.hidden = false;
        if (engine?.isFirstPerson?.()) {
          hoverCard.hidden = true;
        }
      },
      onLocalEmote(kind) {
        mpClient?.sendEmote(kind);
      },
      onInteriorChange(roomInfo) {
        if (roomInfo) {
          document.body.dataset.inInterior = "1";
          if (uiState === "picking" || uiState === "composing") {
            hideError();
            chosenSpot = null;
            uiState = "idle";
            syncDockUI();
          }
        } else {
          delete document.body.dataset.inInterior;
        }
        hoverCard.hidden = true;
        mpClient?.forcePoseSync();
      },
      onTrafficIncident(incident) {
        void reportTrafficIncidentToObserver(incident);
      },
      onFirstFrameRendered() {
        hideLoadingIndicator();
      },
      onOpenOwnerPanel(mode) {
        hoverCard.hidden = true;
        resetWalkJoystick();
        engine?.releaseWalkPointerLock?.();
        if (mode === "auth") worldHudV3?.openOwnerAuth?.();
        else worldHudV3?.openOwnerPanel?.();
      },
    },
    { ogMode: isOgCapture },
  );
} catch (err) {
  console.error("WebGL initialization failed; rendering fallback portfolio:", err);
  showWebglFallback();
}

window.__geminIslandCam = () => engine?.getCameraState?.();
window.__geminIslandEngine = engine;

interactPromptBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  engine?.triggerActiveInteraction?.();
  interactPromptBtn.blur();
});

characterBuilder = createCharacterBuilderController({
  dialogEl: avatarDialog,
  onChange(app) {
    engine?.setLocalAppearance?.(app);
    syncAvatarSwatchDot(app);
  },
  onSave(app) {
    engine?.setLocalAppearance?.(app);
    syncAvatarSwatchDot(app);
    mpClient?.sendProfile(app);
  },
});

avatarDialog?.addEventListener("close", () => {
  lastAvatarDialogCloseMs = performance.now();
  avatarBtn?.blur();
  queueMicrotask(() => avatarBtn?.blur());
});

avatarDialog?.querySelector('[data-cb-action="wave"]')?.addEventListener("click", () => {
  engine?.triggerLocalWave?.();
  mpClient?.sendEmote("wave");
});

syncAvatarSwatchDot(engine?.getLocalAppearance?.() || characterBuilder?.getAppearance?.());

avatarBtn?.addEventListener("click", () => {
  if (isOgCapture) return;
  avatarBtn?.blur();
  hoverCard.hidden = true;
  resetWalkJoystick();
  engine?.releaseWalkPointerLock?.();
  characterBuilder?.open(engine?.getLocalAppearance?.());
});

walkEscHintBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  engine?.setDragMode("pan");
  walkEscHintBtn.blur();
});

window.__geminIslandCharacterBuilder = characterBuilder;

portfolioUI = createPortfolioUIController({
  dialogEl: portfolioDialog,
  navRootEl: portfolioNav,
  onFlyToPoint(x, z, zoom = 1.55) {
    hoverCard.hidden = true;
    if (engine?.isHorseRiding?.()) {
      engine.setHorseRiding(false);
    }
    if (engine?.isFirstPerson?.()) {
      engine.setDragMode("pan");
    }
    engine?.focusOn?.(x, z, zoom);
  },
  onEnterBuilding(creationId) {
    hoverCard.hidden = true;
    if (engine?.isHorseRiding?.()) {
      engine.setHorseRiding(false);
    }
    const ok = engine?.enterBuildingById?.(creationId);
    if (!ok) {
      engine?.focusCreationById?.(creationId);
    }
  },
  onNavAction(action) {
    hoverCard.hidden = true;
    resetWalkJoystick();
    engine?.releaseWalkPointerLock?.();
    if (action === "contact") {
      openContactOverlay();
    } else if (action === "tour") {
      worldHudV3?.openTourModal?.();
    } else if (action === "games") {
      miniGames?.open?.("race");
    } else if (action === "character") {
      characterBuilder?.open?.(engine?.getLocalAppearance?.());
    } else if (action === "settings") {
      worldHudV3?.openSettings?.("environment");
    }
  },
  onProjectVisited(project) {
    if (project?.district) {
      const res = miniGames?.recordDistrictVisit?.(project.district);
      if (res?.isNew && res.completed) {
        showToast(
          portfolioUI?.getLocale?.() === "mn"
            ? "Баяр хүргэе! Та 6 их бүсийг бүгдийг нь нээлээ!"
            : "Congratulations! You discovered all 6 imperial districts!",
          4800,
        );
      }
    }
  },
  onRecenter() {
    hoverCard.hidden = true;
    if (engine?.isHorseRiding?.()) engine.setHorseRiding(false);
    engine?.recenterCamera?.();
    engine?.setDragMode?.("pan");
  },
  onNotify(msg) {
    showToast(msg, 3200);
  },
  onDialogOpen() {
    hoverCard.hidden = true;
    resetWalkJoystick();
    engine?.releaseWalkPointerLock?.();
  },
});
window.__rainyPortfolioUI = portfolioUI;

miniGames = createMongolianMiniGamesController({
  getLocale: () => portfolioUI?.getLocale?.() || "mn",
  getSoundscape: () => engine?.getSoundscape?.(),
  onVisitDistrictProject(project) {
    if (!project) return;
    hoverCard.hidden = true;
    if (engine?.isHorseRiding?.()) engine.setHorseRiding(false);
    if (engine?.isFirstPerson?.()) engine.setDragMode("pan");
    engine?.focusOn?.(project.x, project.z, 1.4);
    miniGames?.recordDistrictVisit?.(project.district);
    showToast(`${project.title} · ${project.stationName?.[portfolioUI?.getLocale?.() || "mn"] || ""}`);
  },
});

cinematicTour = createCinematicAndTourController({
  world: engine || {},
  getLocale: () => portfolioUI?.getLocale?.() || "mn",
  onEnterWorld() {
    engine?.getSoundscape?.()?.ensureStarted?.();
  },
  onOpenCatalog() {
    engine?.getSoundscape?.()?.ensureStarted?.();
    portfolioUI?.openView?.("works");
  },
  onOpenProject(projectId) {
    portfolioUI?.openView?.("project", { projectId });
  },
  onTourStateChange(active) {
    document.body.classList.toggle("is-tour-active", Boolean(active));
  },
});

worldHudV3 = createWorldHudV3({
  world: engine || {},
  getLocale: () => portfolioUI?.getLocale?.() || "mn",
  onStartTour(tourId) {
    cinematicTour?.startTour?.(tourId);
  },
  onReplayIntro() {
    cinematicTour?.startIntro?.({ force: true });
  },
  onOpenGames(tab) {
    miniGames?.open?.(tab || "race");
  },
  onOpenProject(projectId) {
    portfolioUI?.openView?.("project", { projectId });
  },
  onOpenMap() {
    portfolioUI?.openView?.("map");
  },
  onCatalogUpdated() {
    portfolioUI?.refreshIfOpen?.();
  },
  onOwnerAuthChange(verified) {
    engine?.setOwnerVerified?.(Boolean(verified));
  },
  onCustomToursUpdated(stops) {
    cinematicTour?.setCustomTourStops?.(stops || []);
  },
  onNotify(msg) {
    showToast(msg, 3600);
  },
});

window.__rainyWorld = {
  engine,
  worldHudV3,
  cinematicTour,
  miniGames,
  portfolioUI,
  openContactOverlay,
  closeContactOverlay,
};

camPanBtn?.addEventListener("click", () => {
  if (engine?.isHorseRiding?.()) engine.setHorseRiding(false);
  engine?.setDragMode?.("pan");
  syncCameraModeUI("pan");
});

camOrbitBtn?.addEventListener("click", () => {
  if (engine?.isHorseRiding?.()) engine.setHorseRiding(false);
  engine?.setDragMode?.("orbit");
  syncCameraModeUI("orbit");
});

camWalkBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  if (engine?.isHorseRiding?.()) {
    engine.setHorseRiding(false);
  }
  if (engine?.isFirstPerson?.()) {
    engine.setDragMode("pan");
    syncCameraModeUI("pan");
    return;
  }
  if (uiState === "picking" || uiState === "composing") {
    hideError();
    chosenSpot = null;
    uiState = "idle";
    syncDockUI();
  }
  engine?.setDragMode?.("walk");
  syncCameraModeUI("walk");
  camWalkBtn.blur();
});

driveLights?.addEventListener("click", () => {
  driveLights.setAttribute("aria-pressed", String(engine?.toggleDrivingLights?.() ?? false));
  driveLights.blur();
});
driveCamera?.addEventListener("click", () => {
  driveCamera.setAttribute("aria-pressed", String(engine?.toggleDrivingCamera?.() ?? false));
  driveCamera.blur();
});
document.getElementById("drive-horn")?.addEventListener("click", (event) => {
  engine?.soundDrivingHorn?.();
  event.currentTarget.blur();
});

camHorseBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  const nextRide = !engine?.isHorseRiding?.();
  if (nextRide && (uiState === "picking" || uiState === "composing")) {
    hideError();
    chosenSpot = null;
    uiState = "idle";
    syncDockUI();
  }
  engine?.setHorseRiding?.(nextRide);
  syncCameraModeUI(nextRide ? "walk" : "pan");
  if (nextRide) {
    engine?.getSoundscape?.()?.ensureStarted?.();
    showToast(
      portfolioUI?.getLocale?.() === "mn"
        ? "Машинд суулаа. W/S урагш, хойш · A/D эргэх · E буух"
        : "Driving. W/S forward and reverse · A/D steer · E exit",
      3800,
    );
  } else {
    showToast(
      portfolioUI?.getLocale?.() === "mn" ? "Машинаас буулаа" : "Exited the car",
      2200,
    );
  }
  camHorseBtn.blur();
});

camPhotoBtn?.addEventListener("click", () => {
  hoverCard.hidden = true;
  worldHudV3?.setPhotoMode?.(!worldHudV3?.isPhotoMode?.());
  camPhotoBtn.blur();
});

function syncAudioButtonUI() {
  const snd = engine?.getSoundscape?.();
  const muted = snd ? snd.isMuted() : true;
  if (camAudioBtn) {
    camAudioBtn.setAttribute("aria-pressed", muted ? "false" : "true");
    camAudioBtn.classList.toggle("is-active", !muted);
  }
  if (camAudioIconOn) camAudioIconOn.hidden = muted;
  if (camAudioIconOff) camAudioIconOff.hidden = !muted;
}

camAudioBtn?.addEventListener("click", () => {
  const snd = engine?.getSoundscape?.();
  if (!snd) return;
  snd.ensureStarted();
  snd.setMuted(!snd.isMuted());
  syncAudioButtonUI();
  showToast(
    snd.isMuted()
      ? portfolioUI?.getLocale?.() === "mn"
        ? "Дуу хаагдлаа"
        : "Soundscape muted"
      : portfolioUI?.getLocale?.() === "mn"
        ? "Морин хуур ба талын салхи аслаа"
        : "Mongolian morin khuur & steppe wind enabled",
    2400,
  );
  camAudioBtn.blur();
});
syncAudioButtonUI();

recenterBtn?.addEventListener("click", () => {
  if (engine?.isHorseRiding?.()) engine.setHorseRiding(false);
  engine?.recenterCamera?.();
  engine?.setDragMode?.("pan");
  syncCameraModeUI("pan");
});

window.addEventListener(
  "pointerdown",
  (e) => {
    if (e.pointerType === "touch" && !sawTouchInput) {
      sawTouchInput = true;
      syncWalkJoystickVisibility();
    }
  },
  { passive: true },
);

window.addEventListener("resize", () => {
  syncWalkJoystickVisibility();
  if (walkEscHintBtn) {
    walkEscHintBtn.hidden = isOgCapture || currentCamMode !== "walk" || isMobileWalkViewport();
  }
});

window.addEventListener("blur", () => {
  if (joyPointerId !== null) resetWalkJoystick();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" && joyPointerId !== null) {
    resetWalkJoystick();
  }
});

function updateWalkJoystickFromPoint(clientX, clientY) {
  if (!walkJoystick) return;
  const rect = walkJoystick.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxPx = Math.max(24, rect.width * 0.31);
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  const clampedPx = Math.min(maxPx, dist);
  const ux = dist > 1e-4 ? dx / dist : 0;
  const uy = dist > 1e-4 ? dy / dist : 0;

  const maxSvg = 34;
  const svgX = ux * (clampedPx / maxPx) * maxSvg;
  const svgY = uy * (clampedPx / maxPx) * maxSvg;
  walkJoystickKnob?.setAttribute("transform", `translate(${svgX.toFixed(1)} ${svgY.toFixed(1)})`);

  const rawMag = clampedPx / maxPx;
  const deadzone = 0.08;
  const eff = rawMag <= deadzone ? 0 : (rawMag - deadzone) / (1 - deadzone);
  const moveRight = ux * eff;
  const moveFwd = -uy * eff;

  walkJoyUp?.classList.toggle("is-lit", moveFwd > 0.28);
  walkJoyDown?.classList.toggle("is-lit", moveFwd < -0.28);
  walkJoyLeft?.classList.toggle("is-lit", moveRight < -0.28);
  walkJoyRight?.classList.toggle("is-lit", moveRight > 0.28);

  engine?.setJoystickInput(moveRight, moveFwd);
}

if (walkJoystick) {
  walkJoystick.addEventListener("contextmenu", (e) => e.preventDefault());

  walkJoystick.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (joyPointerId !== null) return;
    joyPointerId = e.pointerId;
    walkJoystick.classList.add("is-active");
    hoverCard.hidden = true;
    try {
      walkJoystick.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in tests may omit active capture handles
    }
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  walkJoystick.addEventListener("pointermove", (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    e.preventDefault();
    updateWalkJoystickFromPoint(e.clientX, e.clientY);
  });

  const endJoystickGesture = (e) => {
    if (joyPointerId !== e.pointerId) return;
    e.stopPropagation();
    resetWalkJoystick();
  };

  walkJoystick.addEventListener("pointerup", endJoystickGesture);
  walkJoystick.addEventListener("pointercancel", endJoystickGesture);
  walkJoystick.addEventListener("lostpointercapture", endJoystickGesture);
}

function syncDockUI() {
  if (isOgCapture) return;

  pickSpotPill.hidden = true;
  bottomBuilder.hidden = true;
  buildingPill.hidden = true;
  readyGotoBtn.hidden = true;
  locateMineBtn.hidden = true;

  if (myCreationId && uiState !== "ready") {
    uiState = "placed";
  }

  switch (uiState) {
    case "picking":
      pickSpotPill.hidden = false;
      engine.setSpotPickerState({
        mode: "picking",
        ...(chosenSpot ? { x: chosenSpot.x, z: chosenSpot.z } : {}),
      });
      break;
    case "composing":
      bottomBuilder.hidden = false;
      engine.setPreviewPrompt(promptInput.value);
      engine.setSpotPickerState({
        mode: "staked",
        x: chosenSpot?.x ?? 16,
        z: chosenSpot?.z ?? 10,
      });
      break;
    case "building":
      buildingPill.hidden = false;
      renderActiveJobLabel();
      engine.setSpotPickerState({
        mode: "building",
        x: chosenSpot?.x ?? 16,
        z: chosenSpot?.z ?? 10,
      });
      break;
    case "ready": {
      readyGotoBtn.hidden = false;
      const name = readyCreation?.name || "your creation";
      readyGotoLabel.textContent = `Ready · Go to ${name}`;
      engine.setSpotPickerState({ mode: "hidden" });
      break;
    }
    case "placed": {
      locateMineBtn.hidden = false;
      const mine = worldData?.creations?.find((c) => c.id === myCreationId);
      locateMineLabel.textContent = mine ? `Locate · ${mine.name}` : "Locate yours";
      engine.setSpotPickerState({ mode: "hidden" });
      break;
    }
    default:
      engine.setSpotPickerState({ mode: "hidden" });
      break;
  }
}

async function pollActiveJob() {
  if (!activeJob || jobPollInFlight) return;
  jobPollInFlight = true;
  try {
    const res = await fetch(`/api/job?id=${encodeURIComponent(activeJob.jobId)}`, {
      headers: buildVisitorHeaders(),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.visitorToken) storeVisitorToken(data.visitorToken);
    if (!data.ok || !data.job) return;

    const job = data.job;
    if (job.status === "done") {
      stopJobTracking();
      sculptBtn.disabled = false;
      if (data.world) {
        worldData = data.world;
        engine.applyWorldSnapshot(worldData);
      }
      if (data.feeds) {
        engine.applyLiveFeeds(data.feeds);
      }
      myCreationId = job.creationId || data.world?.myCreationId || myCreationId;
      readyCreation =
        job.creation || worldData?.creations?.find((c) => c.id === myCreationId) || null;
      uiState = "ready";
      syncDockUI();
      return;
    }

    if (job.status === "failed") {
      stopJobTracking();
      sculptBtn.disabled = false;
      if (job.creationId) {
        myCreationId = job.creationId;
        uiState = "placed";
        syncDockUI();
        return;
      }
      uiState = "composing";
      syncDockUI();
      showFormError(job.error || "Could not build that right now — try again.");
      return;
    }

    activeJob = { ...job };
    renderActiveJobLabel();
  } catch {
    // ignore transient poll hiccups; next tick or WS broadcast will recover
  } finally {
    jobPollInFlight = false;
  }
}

function startTrackingJob(jobInfo) {
  stopJobTracking();
  activeJob = { ...jobInfo };
  uiState = "building";
  syncDockUI();

  jobPollInterval = setInterval(() => {
    if (uiState === "building" && activeJob) {
      pollActiveJob();
    }
  }, 2500);
}

// Dynamically resize the 3D staked plot on the island as the visitor describes tiny vs colossal subjects!
promptInput.addEventListener("input", () => {
  engine.setPreviewPrompt(promptInput.value);
});

cancelPickBtn.addEventListener("click", () => {
  chosenSpot = null;
  uiState = "idle";
  syncDockUI();
});

moveSpotBtn.addEventListener("click", () => {
  uiState = "picking";
  syncDockUI();
});

closeBuilderBtn.addEventListener("click", () => {
  hideError();
  chosenSpot = null;
  uiState = "idle";
  syncDockUI();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (
      characterBuilder?.isOpen?.() ||
      (avatarDialog &&
        (avatarDialog.open || (e.target instanceof Node && avatarDialog.contains(e.target)))) ||
      performance.now() - lastAvatarDialogCloseMs < 80
    ) {
      return;
    }
    if (worldHudV3?.isPhotoMode?.()) {
      e.preventDefault();
      worldHudV3.setPhotoMode(false);
      return;
    }
    if (cinematicTour?.isTourActive?.()) {
      e.preventDefault();
      cinematicTour.stopTour();
      return;
    }
    const openModal = document.querySelector(".rw-modal-backdrop:not([hidden])");
    if (openModal) {
      e.preventDefault();
      if (openModal.id === "rainy-games-modal") {
        miniGames?.close?.();
      } else {
        openModal.hidden = true;
      }
      return;
    }
    if (uiState === "picking" || uiState === "composing") {
      e.preventDefault();
      hideError();
      chosenSpot = null;
      uiState = "idle";
      syncDockUI();
    } else if (engine?.isHorseRiding?.()) {
      e.preventDefault();
      engine.setHorseRiding(false);
      syncCameraModeUI("pan");
    } else if (engine?.isFirstPerson?.()) {
      e.preventDefault();
      hoverCard.hidden = true;
      engine.setDragMode("pan");
    }
  }
});

worldCanvas.addEventListener("pointerleave", () => {
  hoverCard.hidden = true;
});

readyGotoBtn.addEventListener("click", () => {
  if (!myCreationId) return;
  hoverCard.hidden = true;
  uiState = "placed";
  syncDockUI();
  engine.focusCreationById(myCreationId);
  const mine = worldData?.creations?.find((c) => c.id === myCreationId) || readyCreation;
  if (mine) {
    const desc = mine.description || mine.behavior?.statusLine || "";
    showToast(desc ? `${mine.name} — ${desc}` : mine.name, 4600);
  }
});

locateMineBtn.addEventListener("click", () => {
  if (!myCreationId) return;
  hoverCard.hidden = true;
  engine.focusCreationById(myCreationId);
  const mine = worldData?.creations?.find((c) => c.id === myCreationId);
  if (mine) {
    const desc = mine.description || mine.behavior?.statusLine || "";
    showToast(desc ? `${mine.name} — ${desc}` : mine.name);
  }
});

async function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format"));
      img.onload = () => {
        const maxSide = 960;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const c = document.createElement("canvas");
        c.width = Math.max(1, width);
        c.height = Math.max(1, height);
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function showFormError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
}

function hideError() {
  formError.hidden = true;
}

async function handleSelectedFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    showFormError("Choose a PNG, JPG, or WebP image.");
    return;
  }
  hideError();
  try {
    selectedImageDataUrl = await resizeImageFile(file);
    dropPreviewImg.src = selectedImageDataUrl;
    dropEmpty.hidden = true;
    dropPreviewWrap.hidden = false;
  } catch (err) {
    showFormError(err.message || "Could not process that image.");
  }
}

imageInput.addEventListener("change", () => {
  const file = imageInput.files?.[0];
  if (file) handleSelectedFile(file);
});

clearImageBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  selectedImageDataUrl = null;
  imageInput.value = "";
  dropPreviewImg.removeAttribute("src");
  dropPreviewWrap.hidden = true;
  dropEmpty.hidden = false;
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});
dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  const file = e.dataTransfer?.files?.[0];
  if (file) handleSelectedFile(file);
});

window.addEventListener("paste", (e) => {
  if (uiState !== "composing") return;
  const items = e.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      const f = item.getAsFile();
      if (f) handleSelectedFile(f);
      break;
    }
  }
});

// Enqueue build into the multi-user workshop queue -> close builder immediately so visitor can explore while watching live build stages!
sculptBtn.addEventListener("click", async () => {
  if (uiState === "building") return;
  hideError();
  const prompt = promptInput.value.trim();
  if (!prompt && !selectedImageDataUrl) {
    showFormError("Add a photo or short description first.");
    return;
  }

  engine.setPreviewPrompt(prompt);
  const spotX = chosenSpot?.x ?? null;
  const spotZ = chosenSpot?.z ?? null;

  uiState = "building";
  sculptBtn.disabled = true;
  buildingPillLabel.textContent = "Approving query…";
  if (buildingPillSub) {
    buildingPillSub.textContent = "Being built with Gemini 4 Hydrogen";
  }
  syncDockUI();

  try {
    const res = await fetch("/api/build", {
      method: "POST",
      headers: buildVisitorHeaders({
        "content-type": "application/json",
        "x-meadow-client": "1",
      }),
      body: JSON.stringify({
        prompt,
        imageDataUrl: selectedImageDataUrl || undefined,
        x: spotX,
        z: spotZ,
      }),
    });
    const data = await res.json();
    if (data?.visitorToken) storeVisitorToken(data.visitorToken);

    if (!res.ok || !data.ok) {
      sculptBtn.disabled = false;
      if (data.alreadyPlaced && data.myCreationId) {
        myCreationId = data.myCreationId;
        uiState = "placed";
        syncDockUI();
        return;
      }
      uiState = "composing";
      syncDockUI();
      showFormError(data.error || "Could not build that right now — try again.");
      return;
    }

    if (data.job) {
      startTrackingJob(data.job);
      return;
    }

    // Direct synchronous fallback if ever returned
    sculptBtn.disabled = false;
    worldData = data.world;
    myCreationId = data.creation.id;
    readyCreation = data.creation;
    if (data.feeds) engine.applyLiveFeeds(data.feeds);
    engine.applyWorldSnapshot(worldData);
    uiState = "ready";
    syncDockUI();
  } catch {
    sculptBtn.disabled = false;
    uiState = "composing";
    syncDockUI();
    showFormError("Network hiccup while building — try again.");
  }
});

promptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sculptBtn.click();
  }
});

async function refreshLiveFeeds() {
  try {
    const res = await fetch("/api/feeds");
    if (!res.ok) return;
    const data = await res.json();
    if (data.ok && data.feeds) {
      engine.applyLiveFeeds(data.feeds);
    }
  } catch {
    // ignore transient feed errors
  }
}

async function refreshDailyEligibility() {
  if (isOgCapture || uiState === "building" || uiState === "ready") return;
  try {
    const res = await fetch("/api/world", {
      headers: buildVisitorHeaders(),
    });
    if (!res.ok) return;
    const latest = await res.json();
    if (latest?.visitorToken) storeVisitorToken(latest.visitorToken);
    worldData = latest;
    myCreationId = latest.myCreationId || null;
    engine.applyWorldSnapshot(worldData);
    if (latest.myActiveJob && !myCreationId) {
      startTrackingJob(latest.myActiveJob);
    } else if (!myCreationId && uiState === "placed") {
      uiState = "idle";
      syncDockUI();
    }
  } catch {
    // ignore transient network errors
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    if (uiState === "building" && activeJob) {
      pollActiveJob();
    } else {
      refreshDailyEligibility();
    }
  }
});

function handleWorldMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  if (msg.type === "queue_tick" && activeJob && uiState === "building") {
    const qIdx = Array.isArray(msg.queuedIds) ? msg.queuedIds.indexOf(activeJob.jobId) : -1;
    const activeEntry = Array.isArray(msg.sculpting)
      ? msg.sculpting.find((s) => s.jobId === activeJob.jobId)
      : null;
    if (qIdx >= 0) {
      activeJob.status = "queued";
      activeJob.phase = "queued";
      activeJob.position = qIdx + 1;
      renderActiveJobLabel();
    } else if (activeEntry) {
      activeJob.status = "sculpting";
      if (activeEntry.phase) {
        activeJob.phase = activeEntry.phase;
      } else if (activeJob.phase === "queued") {
        activeJob.phase = "sculpting";
      }
      activeJob.position = 0;
      renderActiveJobLabel();
    }
    pollActiveJob();
    return;
  }

  if ((msg.type === "creation_placed" || msg.type === "world_updated") && msg.world) {
    worldData = {
      ...msg.world,
      myCreationId,
    };
    engine.applyWorldSnapshot(worldData);
    if (uiState === "building" && activeJob) {
      pollActiveJob();
    } else if (uiState === "placed" || uiState === "ready") {
      syncDockUI();
    }
    refreshLiveFeeds();

    if (
      msg.type === "creation_placed" &&
      msg.creation &&
      msg.creation.id !== myCreationId &&
      uiState !== "building"
    ) {
      showToast(`Someone added "${msg.creation.name}" to GeminIsland!`, 4200);
    }
  }
}

if (!isOgCapture) {
  mpClient = createMultiplayerClient({
    multiplayerEnabled: !isOgCapture,
    getLocalPose: () => engine?.getLocalMultiplayerPose?.(),
    getLocalProfile: () => engine?.getLocalAppearance?.(),
    getExtraHeaders: () => buildVisitorHeaders(),
    onWorldMessage: handleWorldMessage,
    onWelcome(msg) {
      engine?.syncMultiplayerWelcome?.(msg?.players || []);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerJoin(player, msg) {
      engine?.upsertRemotePlayer?.(player);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onPeerPose(poseMsg) {
      engine?.updateRemotePlayerPose?.(poseMsg);
    },
    onPeerProfile(profileMsg) {
      engine?.updateRemotePlayerProfile?.(profileMsg);
    },
    onPeerEmote(emoteMsg) {
      engine?.triggerRemotePlayerEmote?.(emoteMsg);
    },
    onPeerLeave(id, msg) {
      engine?.removeRemotePlayer?.(id);
      if (typeof msg?.onlineCount === "number") {
        updateOnlinePill(msg.onlineCount);
      }
    },
    onOnlineCountChange(count) {
      updateOnlinePill(count);
    },
  });
}

window.__geminIslandMp = mpClient;

async function initWorld() {
  try {
    const res = await fetch("/api/world", {
      headers: buildVisitorHeaders(),
    });
    if (res.ok) {
      worldData = await res.json();
      if (worldData?.visitorToken) storeVisitorToken(worldData.visitorToken);
      myCreationId = worldData.myCreationId || myCreationId || null;
      engine?.applyWorldSnapshot?.(worldData);
      if (!isOgCapture) {
        if (myCreationId) {
          uiState = "placed";
          syncDockUI();
        } else if (worldData.myActiveJob) {
          startTrackingJob(worldData.myActiveJob);
        } else {
          uiState = "idle";
          syncDockUI();
        }
      }
    }
  } catch (err) {
    console.error("Failed to fetch initial world:", err);
  }

  hideLoadingIndicator();

  // Direct 3D entry into BORO ISLAND plaza — no blocking start screen or auto-intro
  document.body.dataset.introState = "direct";
  if (urlParams.get("owner") === "1") {
    worldHudV3?.openOwnerAuth?.();
  }

  refreshLiveFeeds();
  if (!isOgCapture) {
    setInterval(refreshLiveFeeds, 90_000);
    setInterval(refreshDailyEligibility, 10 * 60_000);
  }
}

initWorld();

const cityClock = document.getElementById("city-clock");
const cityDate = document.getElementById("city-date");
const cityWeather = document.getElementById("city-weather");
const ubTimeZone = "Asia/Ulaanbaatar";
const timeFormat = new Intl.DateTimeFormat("en-GB", {timeZone: ubTimeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: ubTimeZone, year: "numeric", month: "2-digit", day: "2-digit" });
function updateCityClock() {
  const now = new Date();
  if (cityClock) {
    cityClock.textContent = timeFormat.format(now);
    cityClock.dateTime = now.toISOString();
  }
  if (cityDate) cityDate.textContent = dateFormat.format(now);
}
async function updateCityWeather() {
  if (!cityWeather || document.hidden) return;
  try {
    const res = await fetch("/api/city-weather", { signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error("Weather unavailable");
    const { temperature, code } = await res.json();
    if (!Number.isFinite(temperature)) throw new Error("Weather unavailable");
    const condition = code >= 95 ? "Аянга" : (code >= 71 && code <= 77) || (code >= 85 && code <= 86) ? "Цастай"
      : code >= 51 ? "Бороотой" : code >= 45 ? "Манантай" : code >= 2 ? "Үүлтэй" : "Цэлмэг";
    cityWeather.textContent = `${Math.round(temperature)}°C${code >= 0 ? ` · ${condition}` : ""}`;
  } catch {
    cityWeather.textContent = "Цаг агаар түр алга";
  }
}
if (!isOgCapture) {
  updateCityClock();
  void updateCityWeather();
  setInterval(updateCityClock, 1000);
  setInterval(updateCityWeather, 300_000);
}

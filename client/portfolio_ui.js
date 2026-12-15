import {
  RAINY_CAMP_COORDS,
  RAINY_HERITAGE_NOTES,
  RAINY_HERITAGE_SOURCES,
  RAINY_I18N,
  RAINY_LANDMARK_IDS,
  RAINY_PROFILE,
  RAINY_PROJECTS,
  filterProjectsByKind,
  getProjectByCreationId,
  getProjectById,
  safePublicUrl,
} from "../src/rainy_portfolio_data.ts";

const LOCALE_STORAGE_KEY = "rainy_geminisland_locale_v1";

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getEmblemSvg(kind) {
  switch (kind) {
    case "microphone":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4M8 21h8"/></svg>`;
    case "cinema":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="12" rx="2"/><path d="M17 10l4-2v8l-4-2z"/></svg>`;
    case "arch":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/></svg>`;
    case "shield":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="M9.5 12.2l1.8 1.8 3.6-3.8"/></svg>`;
    case "pharmacy":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`;
    case "neural":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="19" cy="17" r="2"/><circle cx="12" cy="13" r="2.2"/><path d="M12 7v3.8M10.2 14.3L6.6 16M13.8 14.3L17.4 16"/></svg>`;
    case "crystal":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 19 9 12 21 5 9 12 3"/><path d="M5 9h14M12 3l-2.5 6L12 21l2.5-12L12 3z"/></svg>`;
    case "studio":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/></svg>`;
    case "signal":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l5-5 4 3 7-9"/><path d="M16 7h4v4"/></svg>`;
    case "download":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7.5 11.5L12 16l4.5-4.5"/><path d="M4 19h16"/></svg>`;
    case "chat":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.4-4.2A7.5 7.5 0 1 1 20 11.5z"/></svg>`;
    case "chalkboard":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M7 19h10M12 17v2"/></svg>`;
    case "scroll":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M15 4v4h4M9 12h6M9 16h6"/></svg>`;
    case "compass":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/></svg>`;
    case "mobile":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>`;
    case "shop":
    default:
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9l1.5-4h13L20 9"/><path d="M5 9v10h14V9"/><path d="M9 19v-5h6v5"/></svg>`;
  }
}

export function createPortfolioUIController({
  dialogEl,
  navRootEl,
  onFlyToPoint,
  onRecenter,
  onNotify,
  onDialogOpen,
}) {
  let locale = (() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "mn" || saved === "en") return saved;
    } catch {
      // ignore sandboxed storage errors
    }
    return "mn";
  })();

  let activeView = null; // null | "works" | "project" | "about" | "heritage" | "map" | "contact"
  let activeFilter = "all"; // "all" | "web" | "software"
  let activeProjectId = null;
  let emailCopied = false;
  let copyTimer = null;

  const t = (key) => RAINY_I18N[locale]?.[key] || RAINY_I18N.en[key] || key;

  function setLocale(nextLocale) {
    locale = nextLocale === "en" ? "en" : "mn";
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
    syncChromeLabels();
    if (dialogEl?.open && activeView) {
      renderDialog();
    }
  }

  function syncChromeLabels() {
    if (navRootEl) {
      navRootEl.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = t(key);
      });
      const mnBtn = navRootEl.querySelector('[data-lang-btn="mn"]');
      const enBtn = navRootEl.querySelector('[data-lang-btn="en"]');
      if (mnBtn) {
        mnBtn.classList.toggle("is-active", locale === "mn");
        mnBtn.setAttribute("aria-pressed", locale === "mn" ? "true" : "false");
      }
      if (enBtn) {
        enBtn.classList.toggle("is-active", locale === "en");
        enBtn.setAttribute("aria-pressed", locale === "en" ? "true" : "false");
      }
    }

    // Sync shared GeminIsland toolbar labels cleanly
    const labelMap = {
      "cam-pan-label": "pan",
      "cam-orbit-label": "orbit",
      "cam-walk-label": "walk",
      "recenter-label": "recenter",
      "avatar-label": "character",
      "add-btn": "addCreation",
      "pick-spot-label": "pickSpot",
    };
    for (const [id, key] of Object.entries(labelMap)) {
      const node = document.getElementById(id);
      if (node) node.textContent = t(key);
    }
  }

  function closeDialog() {
    activeView = null;
    if (dialogEl?.open) {
      dialogEl.close();
    }
  }

  function openView(view, opts = {}) {
    activeView = view;
    if (view === "project" && opts.projectId) {
      activeProjectId = opts.projectId;
    }
    if (view === "works" && opts.filter) {
      activeFilter = opts.filter;
    }
    onDialogOpen?.();
    renderDialog();
    if (dialogEl && !dialogEl.open) {
      dialogEl.showModal();
    }
  }

  function flyToProject(project) {
    if (!project) return;
    closeDialog();
    onFlyToPoint?.(project.x, project.z, 1.55);
    onNotify?.(`${project.title} · ${project.stationName[locale]}`);
  }

  function renderHeader(title, subtitle) {
    return `
      <header class="folio-header">
        <div class="folio-header-copy">
          <h2 class="folio-title">${escapeHtml(title)}</h2>
          ${subtitle ? `<p class="folio-subtitle">${escapeHtml(subtitle)}</p>` : ""}
        </div>
        <button type="button" class="folio-close-btn" data-folio-action="close" aria-label="${escapeHtml(t("close"))}">
          &times;
        </button>
      </header>
    `;
  }

  function renderWorksView() {
    const webCount = RAINY_PROJECTS.filter((p) => p.kind === "web").length;
    const swCount = RAINY_PROJECTS.filter((p) => p.kind === "software").length;
    const list = filterProjectsByKind(activeFilter);

    const cardsHtml = list
      .map((p) => {
        const idxStr = String(p.index + 1).padStart(2, "0");
        const kindLabel = p.kind === "web" ? t("kindWeb") : t("kindSoftware");
        const pubUrl = safePublicUrl(p.website);
        return `
          <article class="work-card" data-project-card="${escapeHtml(p.id)}">
            <div class="work-card-top">
              <div class="work-card-emblem" style="--proj-accent: ${escapeHtml(p.accentHex)}; --proj-tint: ${escapeHtml(p.colorHex)}">
                ${getEmblemSvg(p.emblem)}
              </div>
              <div class="work-card-heading">
                <div class="work-card-meta">
                  <span class="tabular-nums">${idxStr}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(p.stationName[locale])}</span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(kindLabel)}</span>
                </div>
                <h3 class="work-card-title">${escapeHtml(p.title)}</h3>
              </div>
            </div>
            <p class="work-card-summary">${escapeHtml(p.summary[locale])}</p>
            <div class="work-card-status">${escapeHtml(p.status[locale])}</div>
            <div class="work-card-actions">
              <button type="button" class="folio-btn folio-btn-primary" data-folio-action="open-project" data-project-id="${escapeHtml(p.id)}">
                ${escapeHtml(t("details"))}
              </button>
              <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}">
                ${escapeHtml(t("visitStation"))}
              </button>
              ${
                pubUrl
                  ? `<a class="folio-btn folio-btn-link" href="${escapeHtml(pubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("openSite"))} ↗</a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");

    return `
      ${renderHeader(t("catalogTitle"), t("catalogIntro"))}
      <div class="folio-filter-bar" role="tablist" aria-label="${escapeHtml(t("catalogTitle"))}">
        <button type="button" role="tab" aria-selected="${activeFilter === "all"}" class="folio-filter-btn ${activeFilter === "all" ? "is-active" : ""}" data-folio-filter="all">
          ${escapeHtml(t("all"))} <span class="tabular-nums">(${RAINY_PROJECTS.length})</span>
        </button>
        <button type="button" role="tab" aria-selected="${activeFilter === "web"}" class="folio-filter-btn ${activeFilter === "web" ? "is-active" : ""}" data-folio-filter="web">
          ${escapeHtml(t("web"))} <span class="tabular-nums">(${webCount})</span>
        </button>
        <button type="button" role="tab" aria-selected="${activeFilter === "software"}" class="folio-filter-btn ${activeFilter === "software" ? "is-active" : ""}" data-folio-filter="software">
          ${escapeHtml(t("software"))} <span class="tabular-nums">(${swCount})</span>
        </button>
      </div>
      <div class="folio-body">
        <div class="works-grid">${cardsHtml}</div>
        <p class="folio-footnote">${escapeHtml(t("catalogFootnote"))}</p>
      </div>
    `;
  }

  function renderProjectView() {
    const project = getProjectById(activeProjectId) || RAINY_PROJECTS[0];
    const idx = project.index;
    const prevProj = RAINY_PROJECTS[(idx - 1 + RAINY_PROJECTS.length) % RAINY_PROJECTS.length];
    const nextProj = RAINY_PROJECTS[(idx + 1) % RAINY_PROJECTS.length];
    const pubUrl = safePublicUrl(project.website);
    const kindLabel = project.kind === "web" ? t("kindWeb") : t("kindSoftware");
    const stationNum = String(idx + 1).padStart(2, "0");

    const featuresHtml = project.features[locale]
      .map(
        (feat, i) => `
          <li class="project-feature-item">
            <span class="project-feature-num tabular-nums">0${i + 1}.</span>
            <span>${escapeHtml(feat)}</span>
          </li>
        `,
      )
      .join("");

    return `
      <div class="project-hero-banner" style="--proj-accent: ${escapeHtml(project.accentHex)}; --proj-tint: ${escapeHtml(project.colorHex)}">
        <div class="project-hero-left">
          <div class="project-hero-emblem">${getEmblemSvg(project.emblem)}</div>
          <div>
            <div class="project-hero-kicker">
              <span class="tabular-nums">${stationNum} / 16</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(project.stationName[locale])}</span>
            </div>
            <h2 class="project-hero-title">${escapeHtml(project.title)}</h2>
          </div>
        </div>
        <button type="button" class="folio-close-btn" data-folio-action="close" aria-label="${escapeHtml(t("close"))}">
          &times;
        </button>
      </div>
      <div class="folio-body">
        <div class="project-meta-row">
          <span>${escapeHtml(kindLabel)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(project.status[locale])}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(project.stationName[locale === "mn" ? "en" : "mn"])}</span>
        </div>
        <p class="project-lead">${escapeHtml(project.summary[locale])}</p>

        <div class="project-section">
          <h3 class="project-section-label">${escapeHtml(t("featuresLabel"))}</h3>
          <ol class="project-feature-list">${featuresHtml}</ol>
        </div>

        <div class="project-cta-row">
          ${
            pubUrl
              ? `<a class="folio-btn folio-btn-accent" href="${escapeHtml(pubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("openSite"))} ↗</a>`
              : ""
          }
          <button type="button" class="folio-btn folio-btn-primary" data-folio-action="fly-project" data-project-id="${escapeHtml(project.id)}">
            ${escapeHtml(t("visitStation"))}
          </button>
          <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="open-works">
            ${escapeHtml(t("works"))}
          </button>
        </div>

        <div class="project-pager">
          <button type="button" class="folio-pager-btn" data-folio-action="open-project" data-project-id="${escapeHtml(prevProj.id)}">
            ← ${escapeHtml(t("prevStation"))}: ${escapeHtml(prevProj.title)}
          </button>
          <button type="button" class="folio-pager-btn" data-folio-action="open-project" data-project-id="${escapeHtml(nextProj.id)}">
            ${escapeHtml(t("nextStation"))}: ${escapeHtml(nextProj.title)} →
          </button>
        </div>
      </div>
    `;
  }

  function renderAboutView() {
    const liveCount = RAINY_PROJECTS.filter((p) => Boolean(safePublicUrl(p.website))).length;
    return `
      ${renderHeader(t("aboutTitle"), "RAINY · GeminIsland Remix")}
      <div class="folio-body">
        <p class="about-lead">${escapeHtml(t("aboutText"))}</p>
        <p class="about-note">${escapeHtml(t("aboutRemixNote"))}</p>

        <div class="about-stats-row">
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">${RAINY_PROJECTS.length}</div>
            <div class="about-stat-label">${escapeHtml(t("statWorks"))}</div>
          </div>
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">${liveCount}</div>
            <div class="about-stat-label">${escapeHtml(t("statLive"))}</div>
          </div>
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">2</div>
            <div class="about-stat-label">${escapeHtml(t("statRings"))}</div>
          </div>
        </div>

        <div class="project-cta-row">
          <button type="button" class="folio-btn folio-btn-accent" data-folio-action="open-works">
            ${escapeHtml(t("browseWorks"))}
          </button>
          <button type="button" class="folio-btn folio-btn-primary" data-folio-action="fly-home">
            ${escapeHtml(t("flyToHomeGer"))}
          </button>
          <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="open-contact">
            ${escapeHtml(t("contact"))}
          </button>
        </div>
      </div>
    `;
  }

  function renderHeritageView() {
    const notesHtml = RAINY_HERITAGE_NOTES.map((note, idx) => {
      const src = RAINY_HERITAGE_SOURCES[note.sourceIndex];
      return `
        <article class="heritage-card">
          <div class="heritage-num tabular-nums">0${idx + 1}.</div>
          <h3 class="heritage-card-title">${escapeHtml(note.title[locale])}</h3>
          <p class="heritage-card-text">${escapeHtml(note.text[locale])}</p>
          ${
            src
              ? `<a class="heritage-source-link" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.name)} ↗</a>`
              : ""
          }
        </article>
      `;
    }).join("");

    return `
      ${renderHeader(t("heritageTitle"), t("heritageIntro"))}
      <div class="folio-body">
        <div class="heritage-grid">${notesHtml}</div>
      </div>
    `;
  }

  function renderMapView() {
    // Map coordinates range [-60, 60] onto SVG viewBox [0..360]
    const toSvg = (val) => (180 + val * 2.7).toFixed(1);

    const pinsSvg = RAINY_PROJECTS.map((p) => {
      const sx = toSvg(p.x);
      const sy = toSvg(p.z);
      return `
        <g class="map-svg-pin" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}" role="button" tabindex="0" aria-label="${escapeHtml(p.title)}">
          <circle cx="${sx}" cy="${sy}" r="11" fill="${escapeHtml(p.accentHex)}" stroke="#fbfaf5" stroke-width="2.2" />
          <text x="${sx}" y="${(Number(sy) + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">${p.index + 1}</text>
        </g>
      `;
    }).join("");

    const innerItems = RAINY_PROJECTS.filter((p) => p.ring === 0)
      .map(
        (p) => `
          <button type="button" class="map-station-row" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}">
            <span class="map-station-dot" style="background: ${escapeHtml(p.accentHex)}"></span>
            <span class="map-station-num tabular-nums">${String(p.index + 1).padStart(2, "0")}</span>
            <span class="map-station-name">${escapeHtml(p.title)}</span>
            <span class="map-station-sub">${escapeHtml(p.stationName[locale])}</span>
          </button>
        `,
      )
      .join("");

    const outerItems = RAINY_PROJECTS.filter((p) => p.ring === 1)
      .map(
        (p) => `
          <button type="button" class="map-station-row" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}">
            <span class="map-station-dot" style="background: ${escapeHtml(p.accentHex)}"></span>
            <span class="map-station-num tabular-nums">${String(p.index + 1).padStart(2, "0")}</span>
            <span class="map-station-name">${escapeHtml(p.title)}</span>
            <span class="map-station-sub">${escapeHtml(p.stationName[locale])}</span>
          </button>
        `,
      )
      .join("");

    return `
      ${renderHeader(t("mapTitle"), t("mapIntro"))}
      <div class="folio-body map-layout">
        <div class="map-canvas-panel">
          <svg class="camp-map-svg" viewBox="0 0 360 360" aria-label="${escapeHtml(t("mapTitle"))}">
            <circle cx="180" cy="180" r="168" fill="#e9f2df" stroke="#c8d9b8" stroke-width="1.5" />
            <circle cx="180" cy="180" r="136" fill="none" stroke="#c7bfa8" stroke-width="1.5" stroke-dasharray="4 4" />
            <circle cx="180" cy="180" r="77" fill="none" stroke="#c7bfa8" stroke-width="1.5" stroke-dasharray="4 4" />
            <line x1="180" y1="68" x2="180" y2="292" stroke="#d5ccb4" stroke-width="1.2" />
            <line x1="68" y1="180" x2="292" y2="180" stroke="#d5ccb4" stroke-width="1.2" />
            <!-- Ovoo -->
            <g class="map-svg-pin" data-folio-action="fly-ovoo" role="button" tabindex="0" aria-label="${escapeHtml(t("mapOvoo"))}">
              <circle cx="${toSvg(RAINY_CAMP_COORDS.ovoo.x)}" cy="${toSvg(RAINY_CAMP_COORDS.ovoo.z)}" r="8" fill="#2d87d9" stroke="#fbfaf5" stroke-width="2" />
            </g>
            <!-- Mailbox -->
            <g class="map-svg-pin" data-folio-action="fly-mailbox" role="button" tabindex="0" aria-label="${escapeHtml(t("mapMailbox"))}">
              <circle cx="${toSvg(RAINY_CAMP_COORDS.mailbox.x)}" cy="${toSvg(RAINY_CAMP_COORDS.mailbox.z)}" r="8" fill="#2f6ea8" stroke="#fbfaf5" stroke-width="2" />
            </g>
            <!-- Central Grand Ger -->
            <g class="map-svg-pin" data-folio-action="fly-home" role="button" tabindex="0" aria-label="${escapeHtml(t("mapCentralGer"))}">
              <circle cx="180" cy="180" r="16" fill="#c73c2e" stroke="#fbfaf5" stroke-width="2.5" />
              <text x="180" y="183.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#ffffff">RAINY</text>
            </g>
            ${pinsSvg}
          </svg>
          <div class="map-landmarks-row">
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-home">${escapeHtml(t("mapCentralGer"))}</button>
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-mailbox">${escapeHtml(t("mapMailbox"))}</button>
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-ovoo">${escapeHtml(t("mapOvoo"))}</button>
          </div>
        </div>
        <div class="map-directory">
          <div class="map-ring-group">
            <h3 class="map-ring-heading">${escapeHtml(t("mapInnerRing"))}</h3>
            <div class="map-station-list">${innerItems}</div>
          </div>
          <div class="map-ring-group">
            <h3 class="map-ring-heading">${escapeHtml(t("mapOuterRing"))}</h3>
            <div class="map-station-list">${outerItems}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderContactView() {
    return `
      ${renderHeader(t("contactTitle"), t("contactIntro"))}
      <div class="folio-body">
        <div class="contact-grid">
          <div class="contact-card">
            <div class="contact-card-label">${escapeHtml(t("emailLabel"))}</div>
            <div class="contact-card-value">${escapeHtml(RAINY_PROFILE.email)}</div>
            <div class="contact-card-actions">
              <a class="folio-btn folio-btn-accent" href="mailto:${escapeHtml(RAINY_PROFILE.email)}">
                ${escapeHtml(t("sendEmail"))} ↗
              </a>
              <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="copy-email">
                ${escapeHtml(emailCopied ? t("copiedEmail") : t("copyEmail"))}
              </button>
            </div>
          </div>
          <div class="contact-card">
            <div class="contact-card-label">${escapeHtml(t("telegramLabel"))}</div>
            <div class="contact-card-value">${escapeHtml(RAINY_PROFILE.telegramHandle)}</div>
            <div class="contact-card-actions">
              <a class="folio-btn folio-btn-primary" href="${escapeHtml(RAINY_PROFILE.telegram)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(t("openTelegram"))} ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDialog() {
    if (!dialogEl || !activeView) return;
    dialogEl.dataset.view = activeView;
    switch (activeView) {
      case "works":
        dialogEl.innerHTML = renderWorksView();
        break;
      case "project":
        dialogEl.innerHTML = renderProjectView();
        break;
      case "about":
        dialogEl.innerHTML = renderAboutView();
        break;
      case "heritage":
        dialogEl.innerHTML = renderHeritageView();
        break;
      case "map":
        dialogEl.innerHTML = renderMapView();
        break;
      case "contact":
        dialogEl.innerHTML = renderContactView();
        break;
      default:
        dialogEl.innerHTML = "";
    }
  }

  // Event delegation for dialog interactions
  dialogEl?.addEventListener("click", (e) => {
    if (e.target === dialogEl) {
      closeDialog();
      return;
    }
    const filterBtn = e.target.closest?.("[data-folio-filter]");
    if (filterBtn) {
      activeFilter = filterBtn.getAttribute("data-folio-filter") || "all";
      renderDialog();
      return;
    }
    const actionEl = e.target.closest?.("[data-folio-action]");
    if (!actionEl) return;
    const action = actionEl.getAttribute("data-folio-action");
    const projectId = actionEl.getAttribute("data-project-id");

    if (action === "close") {
      closeDialog();
    } else if (action === "open-works") {
      openView("works");
    } else if (action === "open-contact") {
      openView("contact");
    } else if (action === "open-project" && projectId) {
      openView("project", { projectId });
    } else if (action === "fly-project" && projectId) {
      const proj = getProjectById(projectId);
      if (proj) flyToProject(proj);
    } else if (action === "fly-home") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.homeGer.x, RAINY_CAMP_COORDS.homeGer.z, 1.35);
    } else if (action === "fly-mailbox") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.mailbox.x, RAINY_CAMP_COORDS.mailbox.z, 1.85);
    } else if (action === "fly-ovoo") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.ovoo.x, RAINY_CAMP_COORDS.ovoo.z, 1.75);
    } else if (action === "copy-email") {
      navigator.clipboard?.writeText(RAINY_PROFILE.email).catch(() => {});
      emailCopied = true;
      renderDialog();
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        emailCopied = false;
        if (activeView === "contact" && dialogEl.open) renderDialog();
      }, 2200);
    }
  });

  dialogEl?.addEventListener("close", () => {
    activeView = null;
  });

  // Top nav bindings
  navRootEl?.addEventListener("click", (e) => {
    const langBtn = e.target.closest?.("[data-lang-btn]");
    if (langBtn) {
      setLocale(langBtn.getAttribute("data-lang-btn"));
      return;
    }
    const navBtn = e.target.closest?.("[data-nav-view]");
    if (!navBtn) return;
    const view = navBtn.getAttribute("data-nav-view");
    if (view === "home") {
      onRecenter?.();
      return;
    }
    if (view) {
      openView(view);
    }
  });

  /**
   * Handles hovering a 3D creation on the island — returns localized hover card copy
   * if the creation belongs to RAINY's portfolio camp.
   */
  function getLocalizedCreationHover(creation) {
    if (!creation?.id) return null;
    if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
      return {
        name: t("aboutTitle"),
        status: t("homeGerSubtitle"),
      };
    }
    if (creation.id === RAINY_LANDMARK_IDS.mailbox) {
      return {
        name: t("contactTitle"),
        status: t("mailboxSubtitle"),
      };
    }
    if (creation.id === RAINY_LANDMARK_IDS.ovoo) {
      return {
        name: t("heritageTitle"),
        status: t("ovooSubtitle"),
      };
    }
    const proj = getProjectByCreationId(creation.id);
    if (proj) {
      return {
        name: proj.title,
        status: `${proj.stationName[locale]} · ${t("clickToOpen")}`,
      };
    }
    return null;
  }

  /**
   * Handles clicking a 3D creation on the island. Returns true if a portfolio dialog was opened.
   */
  function handleCreationClick(creation) {
    if (!creation?.id) return false;
    if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
      openView("about");
      return true;
    }
    if (creation.id === RAINY_LANDMARK_IDS.mailbox) {
      openView("contact");
      return true;
    }
    if (creation.id === RAINY_LANDMARK_IDS.ovoo) {
      openView("heritage");
      return true;
    }
    const proj = getProjectByCreationId(creation.id);
    if (proj) {
      openView("project", { projectId: proj.id });
      return true;
    }
    return false;
  }

  document.documentElement.lang = locale;
  syncChromeLabels();

  return {
    openView,
    closeDialog,
    setLocale,
    getLocale: () => locale,
    getLocalizedCreationHover,
    handleCreationClick,
    t,
  };
}

import { UB_FOUNTAINS, UB_PARKING, TUUL_OUTLINE, UB_STREETS } from "../src/ub_streets.ts";
import { LATEST_IDS } from "../src/latest_projects.ts";
import { getCityProjectProfile, IT_SUPPORT_OPTIONS, getSupportTelegramLink } from "../src/city_project_profiles.ts";
import {
  RAINY_CAMP_COORDS,
  RAINY_DISTRICTS,
  RAINY_HERITAGE_NOTES,

  RAINY_I18N,
  RAINY_LANDMARK_IDS,
  RAINY_PROFILE,
  filterProjectsByDistrict,
  getAllPortfolioProjects,
  getDistrictById,
  getProjectByCreationId,
  getProjectById,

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
    case "horse":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19v-6l3-3 3-4 4-1 3 3-1 3-3 1v7"/><path d="M8 15h6"/><path d="M12 6l2-2"/></svg>`;
    case "game":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="4"/><path d="M8 10v4M6 12h4"/><circle cx="15.5" cy="11" r="0.8" fill="currentColor"/><circle cx="17.5" cy="13" r="0.8" fill="currentColor"/></svg>`;
    case "satellite":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M3 10l4-4 2 2-4 4zM15 16l4-4 2 2-4 4z"/><path d="M15 9l2-2M7 17l2-2"/></svg>`;
    case "qr":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2v6h-6v-2"/></svg>`;
    case "terminal":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2.5L7 15M12 15h5"/></svg>`;
    case "leaf":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-6.5 0-12 3.8-13 11 5.5 0 11.5-2.5 13-11z"/><path d="M6 19c1.5-3.2 4.3-6 8-8"/></svg>`;
    case "radar":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l5.8-5.8"/></svg>`;
    case "tarot":
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8l1.4 2.8L16 12l-2.6 1.2L12 16l-1.4-2.8L8 12l2.6-1.2z"/></svg>`;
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
  onEnterBuilding,
  onNavAction,
  onProjectVisited,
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
  let activeFilter = "all"; // "all" | RainyDistrictId
  let searchQuery = "";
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
      document.querySelectorAll("#portfolio-nav [data-i18n], #drive-hud [data-i18n]").forEach((el) => {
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

    const labelMap = {
      "cam-pan-label": "pan",
      "cam-orbit-label": "orbit",
      "cam-walk-label": "walk",
      "cam-horse-label": "horseRide",
      "cam-photo-label": "navPhoto",
      "recenter-label": "recenter",
      "avatar-label": "character",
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
      const proj = getProjectById(opts.projectId);
      if (proj) onProjectVisited?.(proj);
    }
    if (view === "works") {
      if (opts.filter) activeFilter = opts.filter;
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
    onProjectVisited?.(project);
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

  function renderTechnology(project) {
    if (project.id === "itsupport") return "";
    const tech = String(project.tech || "").trim();
    if (!tech) return "";
    return `<div class="project-section" style="margin:8px 0 14px;overflow-wrap:anywhere">
      <strong class="project-section-label">${locale === "mn" ? "Ашигласан технологи" : "Technology"}</strong>
      <div style="margin-top:5px;line-height:1.5">${escapeHtml(tech)}</div></div>`;
  }

  function renderWorksCardsHtml() {
    const recent = activeFilter === "latest";
    const list = filterProjectsByDistrict(recent ? "all" : activeFilter, searchQuery)
      .filter(p => !recent || LATEST_IDS.includes(p.id))
      .sort((a,b) => {
        const rank = p => LATEST_IDS.includes(p.id) ? LATEST_IDS.indexOf(p.id) : LATEST_IDS.length;
        return rank(a) - rank(b);
      });
    if (list.length === 0) {
      return `<div class="works-empty">${escapeHtml(t("emptySearch"))}</div>`;
    }
    return list
      .map((p) => {
        const idxStr = String(p.index + 1).padStart(2, "0");
        const district = getDistrictById(p.district);
        const archLabel = getCityProjectProfile(p.id)?.building[locale] ?? p.stationName[locale];

        return `
          <article class="work-card" data-project-card="${escapeHtml(p.id)}">
            <div class="work-card-top">
              <div class="work-card-emblem" style="--proj-accent: ${escapeHtml(p.accentHex)}; --proj-tint: ${escapeHtml(p.colorHex)}">
                ${getEmblemSvg(p.emblem)}
              </div>
              <div class="work-card-heading">
                <div class="work-card-meta">
                  ${LATEST_IDS.includes(p.id) ? `<b class="city-new">${locale === "mn" ? "Шинэ" : "New"}</b>` : ""}
                  <span class="tabular-nums">${idxStr}</span>
                  <span aria-hidden="true">·</span>
                  <span class="work-card-district">
                    <i class="work-district-dot" style="background: ${escapeHtml(district.accentHex)}"></i>
                    ${escapeHtml(district.shortName[locale])}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>${escapeHtml(archLabel)}</span>
                </div>
                <h3 class="work-card-title">${escapeHtml(p.title)}</h3>
              </div>
            </div>
            <p class="work-card-summary">${escapeHtml(getCityProjectProfile(p.id)?.detail[locale] ?? p.summary[locale])}</p>
            ${renderTechnology(p)}
            <div class="work-card-actions">
              <button type="button" class="folio-btn folio-btn-primary" data-folio-action="open-project" data-project-id="${escapeHtml(p.id)}">
                ${escapeHtml(t("details"))}
              </button>
              <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}">
                ${escapeHtml(t("visitStation"))}
              </button>
              
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderWorksView() {
    const allProjects = getAllPortfolioProjects();
    const districtTabsHtml = RAINY_DISTRICTS.map((d) => {
      const count = allProjects.filter((p) => p.district === d.id).length;
      const isAct = activeFilter === d.id;
      return `
        <button type="button" role="tab" aria-selected="${isAct}" class="folio-filter-btn ${isAct ? "is-active" : ""}" data-folio-filter="${escapeHtml(d.id)}">
          ${escapeHtml(d.shortName[locale])} <span class="tabular-nums">(${count})</span>
        </button>
      `;
    }).join("");

    return `
      ${renderHeader(t("catalogTitle"), t("catalogIntro"))}
      <div class="folio-filter-bar">
        <div class="folio-filter-tabs" role="tablist" aria-label="${escapeHtml(t("catalogTitle"))}">
          <button type="button" role="tab" aria-selected="${activeFilter === "all"}" class="folio-filter-btn ${activeFilter === "all" ? "is-active" : ""}" data-folio-filter="all">
            ${escapeHtml(t("all"))} <span class="tabular-nums">(${allProjects.length})</span>
          </button>
          <button type="button" role="tab" aria-selected="${activeFilter === 'latest'}" class="folio-filter-btn ${activeFilter === 'latest' ? 'is-active' : ''}" data-folio-filter="latest">
            ${locale === "mn" ? "Шинэ" : "Latest"} (${LATEST_IDS.length})
          </button>
          ${districtTabsHtml}
        </div>
        <div class="folio-search-wrap">
          <input
            type="search"
            id="folio-search-input"
            class="folio-search-input"
            value="${escapeHtml(searchQuery)}"
            placeholder="${escapeHtml(t("searchPlaceholder"))}"
            aria-label="${escapeHtml(t("searchPlaceholder"))}"
          />
        </div>
      </div>
      <div class="folio-body">
        <div id="works-grid-root" class="works-grid">${renderWorksCardsHtml()}</div>
        <p class="folio-footnote">${escapeHtml(t("catalogFootnote"))}</p>
      </div>
    `;
  }

  function renderProjectView() {
    const allProjects = getAllPortfolioProjects();
    const project = getProjectById(activeProjectId) || allProjects[0];
    const listIdx = Math.max(0, allProjects.findIndex((p) => p.id === project.id));
    const prevProj = allProjects[(listIdx - 1 + allProjects.length) % allProjects.length];
    const nextProj = allProjects[(listIdx + 1) % allProjects.length];

    const district = getDistrictById(project.district);
    const profile = getCityProjectProfile(project.id);
    const archLabel = profile?.building[locale] ?? (locale === "mn" ? "Хотын барилга" : "City building");

    const stationNum = String(listIdx + 1).padStart(2, "0");
    const covers = { "ub-delivery-sim": "delivery.jpg", "rainy-api-hub": "api-hub.svg", "rainy-monitor": "monitor.svg" };
    const cover = Object.hasOwn(covers, project.id) ? covers[project.id] : "";
    const mn = locale === "mn";
    const external = '<svg class="out-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>';
    const services = project.id === "itsupport" ? `
      <section class="remote-apps">
        <h3>${mn ? "Алсын тусламжийн программ" : "Remote support apps"}</h3>
        <div class="remote-links">
          <a href="https://anydesk.com/en" target="_blank" rel="noopener noreferrer">
            <svg class="remote-logo" viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="10" fill="#ee3d32"/>
              <path fill="white" d="m4 20 11-11 11 11-11 11zm16-11h5l11 11-11 11h-5l11-11z"/>
            </svg> AnyDesk ${external}
          </a>
          <a href="https://www.ultraviewer.net/en/" target="_blank" rel="noopener noreferrer">
            <svg class="remote-logo" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="20" fill="#297ecc"/>
              <rect x="9" y="10" width="22" height="16" rx="2.5" fill="none" stroke="white" stroke-width="2.2"/>
              <path fill="white" d="M11.5 12.5h17l-17 11ZM17 26h6v4h-6z"/><path d="M13 31h14" stroke="white" stroke-width="2.3" stroke-linecap="round"/>
            </svg> UltraViewer ${external}
          </a>
        </div>
        <h3>${mn ? "Telegram-аар тусламж авах" : "Get support on Telegram"}</h3>
        <div class="city-services">${IT_SUPPORT_OPTIONS.map(opt => `<a href="${escapeHtml(getSupportTelegramLink(opt[locale]))}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.4 10.8 20.5 3.6q1.9-.7 1.4 1.6l-3.1 14.4q-.3 1.3-1.7.6l-5.5-4.1-2.9 2.7.5-4.4L18 6.8 7 13.2l-4.6-1.3q-1.4-.5 0-1.1"/></svg>${escapeHtml(opt[locale])}</a>`).join("")}</div>
      </section>` : "";

    return `
      <div class="project-hero-banner" style="--proj-accent: ${escapeHtml(project.accentHex)}; --proj-tint: ${escapeHtml(project.colorHex)}">
        <div class="project-hero-left">
          <div class="project-hero-emblem">${getEmblemSvg(project.emblem)}</div>
          <div>
            <div class="project-hero-kicker">
              <span class="tabular-nums">${stationNum} / ${allProjects.length}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(district.name[locale])}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(archLabel)}</span>
            </div>
            <h2 class="project-hero-title">${escapeHtml(project.title)}</h2>
          </div>
        </div>
        <button type="button" class="folio-close-btn" data-folio-action="close" aria-label="${escapeHtml(t("close"))}">
          &times;
        </button>
      </div>
      <div class="folio-body">
        ${cover ? `<img class="city-cover" src="/${cover}" alt="">` : ""}
        ${project.id === "rainy-monitor" ? '<small>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://www.geoboundaries.org/">geoBoundaries</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a></small>' : ""}
        <p class="project-lead">${escapeHtml(profile?.detail[locale] ?? project.summary[locale])}</p>
        ${services}
        ${services ? "" : `<ul class="city-features">${project.features[locale].map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>`}
        ${renderTechnology(project)}

        <div class="project-cta-row">
          
          <button type="button" class="folio-btn folio-btn-primary" data-folio-action="enter-building" data-creation-id="${escapeHtml(project.creationId)}" data-project-id="${escapeHtml(project.id)}">
            ${escapeHtml(t("enterBuilding"))}
          </button>
          <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-project" data-project-id="${escapeHtml(project.id)}">
            ${escapeHtml(t("visitStation"))}
          </button>
          <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="open-works">
            ${escapeHtml(t("works"))}
          </button>
        </div>

        <div class="project-pager">
          <button type="button" class="folio-pager-btn" data-folio-action="open-project" data-project-id="${escapeHtml(prevProj.id)}">
            ${escapeHtml(t("prevStation"))}: ${escapeHtml(prevProj.title)}
          </button>
          <button type="button" class="folio-pager-btn" data-folio-action="open-project" data-project-id="${escapeHtml(nextProj.id)}">
            ${escapeHtml(t("nextStation"))}: ${escapeHtml(nextProj.title)}
          </button>
        </div>
      </div>
    `;
  }

  function renderAboutView() {
    const allProjects = getAllPortfolioProjects();
    const districtsHtml = RAINY_DISTRICTS.map((d) => {
      const count = allProjects.filter((p) => p.district === d.id).length;
      return `
        <button type="button" class="empire-district-card" data-folio-action="open-district" data-district-id="${escapeHtml(d.id)}">
          <div class="empire-district-top">
            <span class="empire-district-num tabular-nums" style="color: ${escapeHtml(d.accentHex)}">0${d.order}.</span>
            <span class="empire-district-count tabular-nums">${count}</span>
          </div>
          <h4 class="empire-district-title">${escapeHtml(d.name[locale])}</h4>
          <p class="empire-district-desc">${escapeHtml(d.description[locale])}</p>
        </button>
      `;
    }).join("");

    return `
      ${renderHeader(t("aboutTitle"), t("motto"))}
      <div class="folio-body">
        <blockquote class="empire-motto-quote">«${escapeHtml(t("motto"))}»</blockquote>
        <p class="about-lead">${escapeHtml(t("aboutText"))}</p>
        <p class="about-note">${escapeHtml(t("aboutRemixNote"))}</p>

        <div class="about-stats-row about-stats-four">
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">${allProjects.length}</div>
            <div class="about-stat-label">${escapeHtml(t("statWorks"))}</div>
          </div>
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">${RAINY_DISTRICTS.length}</div>
            <div class="about-stat-label">${escapeHtml(t("statDistricts"))}</div>
          </div>
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">11</div>
            <div class="about-stat-label">${escapeHtml(t("statHorses"))}</div>
          </div>
          <div class="about-stat">
            <div class="about-stat-val tabular-nums">${UB_STREETS.length}</div>
            <div class="about-stat-label">${escapeHtml(t("statRings"))}</div>
          </div>
        </div>

        <h3 class="project-section-label empire-districts-heading">${escapeHtml(t("districtsHeading"))}</h3>
        <div class="empire-districts-grid">${districtsHtml}</div>

        <div class="project-cta-row">
          <button type="button" class="folio-btn folio-btn-accent" data-folio-action="open-works">
            ${escapeHtml(t("browseWorks"))}
          </button>
          <button type="button" class="folio-btn folio-btn-primary" data-folio-action="fly-herds">
            ${escapeHtml(t("flyToHerds"))}
          </button>
          <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-home">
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

      return `
        <article class="heritage-card">
          <div class="heritage-num tabular-nums">0${idx + 1}.</div>
          <h3 class="heritage-card-title">${escapeHtml(note.title[locale])}</h3>
          <p class="heritage-card-text">${escapeHtml(note.text[locale])}</p>
          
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

  function renderMapDistrictRows(districtId) {
    return getAllPortfolioProjects()
      .filter((p) => p.district === districtId)
      .map((p) => {
        const archLabel = getCityProjectProfile(p.id)?.building[locale] ?? p.stationName[locale];
        return `
          <button type="button" class="map-station-row" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}">
            <span class="map-station-dot" style="background: ${escapeHtml(p.accentHex)}"></span>
            <span class="map-station-num tabular-nums">${String(p.index + 1).padStart(2, "0")}</span>
            <span class="map-station-name">${escapeHtml(p.title)}</span>
            <span class="map-station-sub">${escapeHtml(archLabel)}</span>
          </button>
        `;
      })
      .join("");
  }

  function renderMapView() {
    // Leave room for the outer project pins at ±105.
    const toSvg = (val) => (190 + val * 1.30).toFixed(1);

    const pinsSvg = getAllPortfolioProjects()
      .map((p) => {
        const sx = toSvg(p.x);
        const sy = toSvg(p.z);
        const r = p.ring === 0 ? 8.2 : p.ring === 1 ? 7.2 : 6.4;
        const fs = p.ring === 2 ? 6.5 : 7.5;
        const d = getDistrictById(p.district);
        return `
        <g class="map-svg-pin" data-folio-action="fly-project" data-project-id="${escapeHtml(p.id)}" role="button" tabindex="0" aria-label="${escapeHtml(p.title)}">
          <circle cx="${sx}" cy="${sy}" r="${r}" fill="${escapeHtml(d.accentHex)}" stroke="#fbfaf5" stroke-width="1.6" />
          <text x="${sx}" y="${(Number(sy) + 2.5).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#ffffff">${p.index + 1}</text>
        </g>
      `;
      })
      .join("");

    const districtDirHtml = RAINY_DISTRICTS.map(
      (d) => `
        <div class="map-ring-group">
          <h3 class="map-ring-heading">
            <span style="color: ${escapeHtml(d.accentHex)}">0${d.order}.</span>
            ${escapeHtml(d.name[locale])}
          </h3>
          <div class="map-station-list">${renderMapDistrictRows(d.id)}</div>
        </div>
      `,
    ).join("");

    return `
      ${renderHeader(t("mapTitle"), t("mapIntro"))}
      <div class="folio-body map-layout">
        <div class="map-canvas-panel">
          <svg class="camp-map-svg" viewBox="0 0 380 380" aria-label="${escapeHtml(t("mapTitle"))}">
            <rect x="18" y="56" width="344" height="319" rx="25" fill="#e2e8db" stroke="#c2cdbe"/>
            <polygon points="${TUUL_OUTLINE.map(([x,z]) => `${toSvg(x)},${toSvg(z)}`).join(" ")}" fill="#528e9d"/>
            <path d="M190 330 V364" stroke="#cf883c" stroke-width="4"/>
            ${UB_FOUNTAINS.map(({ x, z }) => `<circle cx="${toSvg(x)}" cy="${toSvg(z)}" r="3.3" fill="#40a6bd" stroke="#f0ede2" stroke-width="1"/>`).join("")}
            ${UB_STREETS.map((road) => `<polyline points="${road.points.map(([x, z]) => `${toSvg(x)},${toSvg(z)}`).join(" ")}" fill="none" stroke="#8b9299" stroke-width="4"/>`).join("")}
            <g class="map-svg-pin" data-folio-action="fly-gate" role="button" tabindex="0" aria-label="${escapeHtml(t("mapGate"))}">
              <rect x="185" y="${Number(toSvg(18)) - 5}" width="10" height="10" rx="2" fill="#b18b4b"/>
            </g>
            <g class="map-svg-pin" data-folio-action="fly-herds" role="button" tabindex="0" aria-label="${escapeHtml(t("mapHerds"))}">
              <circle cx="${toSvg(UB_PARKING.x)}" cy="${toSvg(UB_PARKING.z)}" r="7" fill="#38668f"/>
              <text x="${toSvg(UB_PARKING.x)}" y="${Number(toSvg(UB_PARKING.z)) + 2.5}" text-anchor="middle" font-size="7.5" fill="#fff">P</text>
            </g>
            <!-- Central BORO ISLAND Hall -->
            <g class="map-svg-pin" data-folio-action="fly-home" role="button" tabindex="0" aria-label="${escapeHtml(t("mapCentralGer"))}">
              <circle cx="190" cy="190" r="14" fill="#9a3428" stroke="#d8a848" stroke-width="2.4" />
              <text x="190" y="193" text-anchor="middle" font-size="7.2" font-weight="800" fill="#ffffff">BORO</text>
            </g>
            ${pinsSvg}
          </svg>
          <div class="map-landmarks-row">
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-home">${escapeHtml(t("mapCentralGer"))}</button>
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-herds">${escapeHtml(t("mapHerds"))}</button>
            <button type="button" class="folio-btn folio-btn-ghost" data-folio-action="fly-gate">${escapeHtml(t("mapGate"))}</button>
          </div>
        </div>
        <div class="map-directory">
          ${districtDirHtml}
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
          <div class="contact-card">
            <div class="contact-card-label">${locale === "en" ? "Phone" : "Утас"}</div>
            <div class="contact-card-value">${escapeHtml(RAINY_PROFILE.phone)}</div>
            <div class="contact-card-actions"><a class="folio-btn folio-btn-accent" href="tel:${escapeHtml(RAINY_PROFILE.phoneHref)}">${locale === "en" ? "Call" : "Залгах"}</a></div>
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

  // Live search input inside Works dialog without losing focus
  dialogEl?.addEventListener("input", (e) => {
    const input = e.target;
    if (input?.id !== "folio-search-input") return;
    searchQuery = input.value || "";
    const grid = dialogEl.querySelector("#works-grid-root");
    if (grid) {
      grid.innerHTML = renderWorksCardsHtml();
      grid.parentElement.scrollTop = 0;
    }
  });

  // Event delegation for dialog interactions
  dialogEl?.addEventListener("click", (e) => {
    if (e.target === dialogEl) {
      closeDialog();
      return;
    }
    const filterBtn = e.target.closest?.("[data-folio-filter]");
    if (filterBtn) {
      activeFilter = filterBtn.getAttribute("data-folio-filter") || "all";
      dialogEl.querySelectorAll("[data-folio-filter]").forEach(tab => {
        tab.setAttribute("aria-selected", String(tab === filterBtn));
        tab.classList.toggle("is-active",tab === filterBtn);
      });
      dialogEl.querySelector("#works-grid-root").innerHTML = renderWorksCardsHtml();
      dialogEl.querySelector(".folio-body").scrollTop = 0;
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
    } else if (action === "open-district") {
      activeFilter = actionEl.getAttribute("data-district-id") || "all";
      openView("works");
    } else if (action === "open-contact") {
      closeDialog();
      onNavAction?.("contact");
    } else if (action === "open-project" && projectId) {
      openView("project", { projectId });
    } else if (action === "enter-building") {
      const creationId = actionEl.getAttribute("data-creation-id");
      const proj = projectId ? getProjectById(projectId) : null;
      if (proj) onProjectVisited?.(proj);
      closeDialog();
      if (creationId) {
        onEnterBuilding?.(creationId);
      }
    } else if (action === "fly-project" && projectId) {
      const proj = getProjectById(projectId);
      if (proj) flyToProject(proj);
    } else if (action === "fly-home") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.homeGer.x, RAINY_CAMP_COORDS.homeGer.z, 1.3);
    } else if (action === "fly-silver-tree") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.silverTree.x, RAINY_CAMP_COORDS.silverTree.z, 1.55);
      onNotify?.(t("mapSilverTree"));
    } else if (action === "fly-gate") {
      closeDialog();
      onFlyToPoint?.(0, 18, 1.65);
    } else if (action === "fly-turtle") {
      closeDialog();
      onFlyToPoint?.(RAINY_CAMP_COORDS.stoneTurtle.x, RAINY_CAMP_COORDS.stoneTurtle.z, 1.75);
    } else if (action === "fly-herds") {
      closeDialog();
      onFlyToPoint?.(UB_PARKING.x, UB_PARKING.z, 1.45);
      onNotify?.(t("mapHerds"));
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

  const menuToggle = navRootEl?.querySelector("#portfolio-menu-toggle");
  function setMobileMenu(open) {
    menuToggle?.setAttribute("aria-expanded", String(open));
    navRootEl?.classList.toggle("is-menu-open", open);
  }
  menuToggle?.addEventListener("click", () => setMobileMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("pointerdown", (event) => {
    if (!navRootEl?.contains(event.target)) setMobileMenu(false);
  });
  navRootEl?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle?.getAttribute("aria-expanded") !== "true") return;
    event.preventDefault();
    event.stopPropagation();
    setMobileMenu(false);
    menuToggle.focus();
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
    setMobileMenu(false);
    const view = navBtn.getAttribute("data-nav-view");
    if (view === "home") {
      onRecenter?.();
      return;
    }
    if (view === "works") { activeFilter = "all"; searchQuery = ""; }
    if (view === "support") {
      openView("project", { projectId: "itsupport" });
      return;
    }
    if (view === "tour" || view === "games" || view === "character" || view === "settings" || view === "contact") {
      closeDialog();
      onNavAction?.(view);
      return;
    }
    if (view) {
      openView(view);
    }
  });

  function getLocalizedCreationHover(creation) {
    if (!creation?.id) return null;
    if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
      return { name: t("aboutTitle"), status: t("homeGerSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.silverTree) {
      return { name: t("mapSilverTree"), status: t("silverTreeSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.mailbox) {
      return { name: t("contactTitle"), status: t("mailboxSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.ovoo) {
      return { name: t("heritageTitle"), status: t("ovooSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.nineBanners) {
      return { name: creation.name, status: t("bannersSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.stoneTurtle) {
      return { name: creation.name, status: t("turtleSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.imperialGate) {
      return { name: creation.name, status: t("gateSubtitle") };
    }
    if (creation.id === RAINY_LANDMARK_IDS.hitchingPost) {
      return { name: creation.name, status: t("hitchingSubtitle") };
    }
    const proj = getProjectByCreationId(creation.id);
    if (proj) {
      const dist = getDistrictById(proj.district);
      const arch = getCityProjectProfile(proj.id)?.building[locale] ?? proj.stationName[locale];
      return {
        name: proj.title,
        status: `${dist.shortName[locale]} · ${arch} · ${t("clickToOpen")}`,
      };
    }
    return null;
  }

  function handleCreationClick(creation) {
    if (!creation?.id) return false;
    if (creation.id === RAINY_LANDMARK_IDS.homeGer || creation.id === RAINY_LANDMARK_IDS.imperialGate) {
      openView("about");
      return true;
    }
    if (creation.id === RAINY_LANDMARK_IDS.mailbox) {
      onNavAction?.("contact");
      return true;
    }
    if (
      creation.id === RAINY_LANDMARK_IDS.silverTree ||
      creation.id === RAINY_LANDMARK_IDS.ovoo ||
      creation.id === RAINY_LANDMARK_IDS.hitchingPost ||
      creation.id === RAINY_LANDMARK_IDS.nineBanners ||
      creation.id === RAINY_LANDMARK_IDS.stoneTurtle
    ) {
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

  function refreshIfOpen() {
    if (dialogEl?.open && activeView) {
      renderDialog();
    }
  }

  document.documentElement.lang = locale;
  syncChromeLabels();

  return {
    openView,
    closeDialog,
    refreshIfOpen,
    setLocale,
    getLocale: () => locale,
    getLocalizedCreationHover,
    handleCreationClick,
    t,
  };
}

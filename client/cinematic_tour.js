// BORO ISLAND — Guided Multimedia Tours & Optional Cinematic Flyover
import {
  RAINY_CAMP_COORDS,
  RAINY_DISTRICTS,
  getAllPortfolioProjects,
  getDistrictById,
} from "../src/rainy_portfolio_data.ts";

let customTourStopsOverride = [];

export function setCustomTourStopsOverride(stops) {
  customTourStopsOverride = Array.isArray(stops) ? stops : [];
}

const INTRO_SCENES = [
  {
    id: "studio",
    duration: 2.1,
    env: { timeOfDay: "moonlit_night", weather: "clear" },
    caption: { mn: "BORO ISLAND · ТАНИЛЦУУЛЖ БАЙНА", en: "BORO ISLAND · PRESENTS" },
    pose: { tx: 0, tz: 8, az: 0.78, el: 0.52, zoom: 0.62 },
  },
  {
    id: "steppe_sunrise",
    duration: 2.4,
    env: { timeOfDay: "sunrise", weather: "clear" },
    caption: { mn: "Үүрийн туяа Монголын уудам тал, адуун сүрэг дээгүүр мандана", en: "Sunrise sweeps across the Mongolian steppe and wild herds" },
    pose: { tx: 68, tz: 74, az: 0.42, el: 0.42, zoom: 0.85 },
  },
  {
    id: "mountain_valley",
    duration: 2.3,
    env: { timeOfDay: "morning", weather: "clear" },
    caption: { mn: "Хангайн уулс ба Орхоны хөндийн мөнх ногоон нутаг", en: "Gliding over northern Khangai ridges and the Orkhon valley" },
    pose: { tx: -12, tz: -66, az: -0.35, el: 0.46, zoom: 0.64 },
  },
  {
    id: "kharkhorum_reveal",
    duration: 2.5,
    env: { timeOfDay: "golden_hour", weather: "clear" },
    caption: { mn: "BORO ISLAND · Төв өргөө ба Хархорумын уламжлалт хийц", en: "Revealing BORO ISLAND · Central Hall inspired by 13th-century Kharkhorum" },
    pose: { tx: -6, tz: 4, az: 0.68, el: 0.56, zoom: 0.78 },
  },
  {
    id: "imperial_gate",
    duration: 2.5,
    env: { timeOfDay: "midday", weather: "clear" },
    caption: { mn: "Их Хаалгаар нэвтэрч BORO ISLAND ертөнцөд тавтай морил", en: "Passing through the main archway into BORO ISLAND" },
    pose: { tx: 0, tz: 18, az: 0.785, el: 0.62, zoom: 0.46 },
  },
];

export function buildGuidedTourStops(tourId, locale = "mn") {
  const projects = getAllPortfolioProjects();
  const isMn = locale === "mn";

  if (tourId === "custom" && customTourStopsOverride.length > 0) {
    return customTourStopsOverride.map((s) => ({
      title: s.title || "BORO ISLAND",
      subtitle: s.subtitle || (isMn ? "Эзэмшигчийн аяллын цэг" : "Custom Tour Stop"),
      text: s.note || s.text || "",
      x: Number(s.x) || 0,
      z: Number(s.z) || 0,
      zoom: Number(s.zoom) || 1.05,
      az: typeof s.az === "number" ? s.az : 0.72,
      el: typeof s.el === "number" ? s.el : 0.55,
      duration: Number(s.duration) || 8.5,
      timeOfDay: s.timeOfDay || undefined,
    }));
  }

  if (tourId === "intro_60s") {
    if (customTourStopsOverride.length > 0) {
      return customTourStopsOverride.map((s) => ({
        title: s.title || "BORO ISLAND",
        subtitle: s.subtitle || (isMn ? "BORO ISLAND · Аяллын цэг" : "BORO ISLAND · Tour Stop"),
        text: s.note || s.text || "",
        x: Number(s.x) || 0,
        z: Number(s.z) || 0,
        zoom: Number(s.zoom) || 1.0,
        az: typeof s.az === "number" ? s.az : 0.72,
        el: typeof s.el === "number" ? s.el : 0.56,
        duration: Number(s.duration) || 8.5,
        timeOfDay: s.timeOfDay || "midday",
      }));
    }
    return [
      {
        title: isMn ? "BORO ISLAND · Төв өргөө" : "BORO ISLAND · Central Hall",
        subtitle: isMn ? "BORO ISLAND-ийн зүрхэн хэсэг" : "Heart of BORO ISLAND",
        text: isMn
          ? "XIII зууны Хархорум хотын хийцээс сэдэвлэсэн BORO ISLAND · Төв өргөө нь бүх 6 бүсийг холбодог гол талбай юм."
          : "Inspired by 13th-century Kharkhorum architecture, BORO ISLAND · Central Hall anchors the central plaza and connects all six districts.",
        x: RAINY_CAMP_COORDS.homeGer.x,
        z: RAINY_CAMP_COORDS.homeGer.z,
        zoom: 0.84,
        az: 0.72,
        el: 0.58,
        duration: 8.5,
        timeOfDay: "midday",
      },
      {
        title: isMn ? "Хархорумын Мөнгөн мод" : "Kharkhorum Silver Tree Fountain",
        subtitle: isMn ? "Түүхэн урлахуйн бэлгэдэл" : "Heritage Craft Inspiration",
        text: isMn
          ? "XIII зууны Хархорумын домогт Мөнгөн мод усан оргилуураас сэдэвлэсэн энэхүү дурсгал нь урлаг ба инженерчлэлийн нэгдлийг илэрхийлнэ."
          : "Inspired by the legendary 13th-century Silver Tree of Kharkhorum, symbolizing the union of craftsmanship and engineering.",
        x: RAINY_CAMP_COORDS.silverTree.x,
        z: RAINY_CAMP_COORDS.silverTree.z,
        zoom: 1.28,
        az: 0.55,
        el: 0.56,
        duration: 8.0,
        timeOfDay: "morning",
      },
      {
        title: isMn ? "Мөнх тэнгэрийн ордон · AI бүс" : "Eternal Sky Palace · AI District",
        subtitle: isMn ? "Хиймэл оюун ба одон орны асар" : "Artificial Intelligence & Observatory",
        text: isMn
          ? "Хиймэл оюуны дуу, видео, орчуулга ба аналитикийн төслүүд энд эвхэгддэг тоонотой одон орны асар, судалгааны өргөө болон сүндэрлэжээ."
          : "AI voice, cinema, translation, and analytics systems rise here as 13th-century-inspired observatories and study halls.",
        x: 36,
        z: -38,
        zoom: 0.78,
        az: 0.92,
        el: 0.55,
        duration: 8.5,
        timeOfDay: "midday",
      },
      {
        title: isMn ? "Их Торгоны зам · SaaS & Худалдаа" : "Great Silk Road · SaaS & Commerce",
        subtitle: isMn ? "Жингийн буудал ба худалдааны гудамж" : "Caravan Stops & Merchant Lanes",
        text: isMn
          ? "Түүхэн Торгоны замын жинчдийн буудал, нарийн гудамж, агуулахын хийцтэй SaaS, CRM, худалдааны бүтээгдэхүүнүүд энд төвлөрнө."
          : "Echoing historic caravan stops and timber-awning merchant lanes, modern SaaS, CRM, and commerce products thrive here.",
        x: 56,
        z: 36,
        zoom: 0.76,
        az: 1.15,
        el: 0.56,
        duration: 8.5,
        timeOfDay: "golden_hour",
      },
      {
        title: isMn ? "Морин өртөөний сүлжээ ба Дархны урлан" : "Horse Relay Network & Artisans Guild",
        subtitle: isMn ? "API, сервер ба дархчуудын гудамж" : "APIs, Relay Stations & Craft Workshops",
        text: isMn
          ? "Замын хажуугийн цагаан гэр, намхан жүчээ, морь уях шонтой морин өртөө болон зуухны утаа савсах дархны урлангийн бүс."
          : "Roadside white-felt horse relay stations with low stables and hitching posts alongside stone-based craft workshops.",
        x: -54,
        z: -24,
        zoom: 0.74,
        az: -0.68,
        el: 0.58,
        duration: 8.5,
        timeOfDay: "golden_hour",
      },
      {
        title: isMn ? "Хүлэг морьдын тал ба Наадмын талбай" : "Steppe of Swift Steeds & Naadam",
        subtitle: isMn ? "Задгай тал, Хүлэг ба наадам" : "Open Steppe, Horse Riding & Naadam",
        text: isMn
          ? "Задгай уудам тал дээр Хүлэгт мордон давхиж, морь барианы газар, шагай няслах, сур харвах наадамд оролцоорой."
          : "Mount a steppe horse in Хүлэг mode across the open plains, visit the Naadam finish line, and play traditional games.",
        x: RAINY_CAMP_COORDS.horsePasture.x,
        z: RAINY_CAMP_COORDS.horsePasture.z,
        zoom: 0.85,
        az: 0.65,
        el: 0.52,
        duration: 9.0,
        timeOfDay: "sunset",
      },
      {
        title: isMn ? "BORO ISLAND · Чөлөөт аялал" : "BORO ISLAND · Explore Freely",
        subtitle: isMn ? "Миний бүтээлүүд. Миний ертөнц." : "My creations. My world.",
        text: isMn
          ? "Дурын өргөө, өртөө, урлан дээр дарж бодит бүтээлтэй танилцах, дотор нь орох эсвэл Хүлэгт мордон чөлөөтэй аялаарай."
          : "Click any hall, relay station, or workshop to inspect real projects, step inside authentic gers, or ride across BORO ISLAND.",
        x: 0,
        z: 10,
        zoom: 0.48,
        az: 0.785,
        el: 0.62,
        duration: 7.5,
        timeOfDay: "midday",
      },
    ];
  }

  if (tourId === "portfolio_3m") {
    const featured = projects.slice(0, 12);
    return featured.map((p, idx) => {
      const dist = getDistrictById(p.district);
      return {
        title: p.title,
        subtitle: `${dist.name[locale]} · ${p.stationName[locale]}`,
        text: p.summary[locale],
        x: p.x,
        z: p.z,
        zoom: 1.15,
        az: 0.65 + (idx % 4) * 0.35,
        el: 0.58,
        duration: 13.0,
        projectId: p.id,
        timeOfDay: idx < 4 ? "morning" : idx < 8 ? "midday" : "golden_hour",
      };
    });
  }

  if (tourId.startsWith("district:")) {
    const distId = tourId.slice("district:".length);
    const dist = getDistrictById(distId);
    const inDist = projects.filter((p) => p.district === distId).slice(0, 8);
    return inDist.map((p, idx) => ({
      title: p.title,
      subtitle: `${dist.name[locale]} · ${p.tech}`,
      text: p.summary[locale],
      x: p.x,
      z: p.z,
      zoom: 1.18,
      az: 0.55 + (idx % 3) * 0.45,
      el: 0.58,
      duration: 9.5,
      projectId: p.id,
    }));
  }

  if (tourId.startsWith("project:")) {
    const pid = tourId.slice("project:".length);
    const p = projects.find((item) => item.id === pid);
    if (!p) return [];
    const dist = getDistrictById(p.district);
    return [
      {
        title: p.title,
        subtitle: `${dist.name[locale]} · ${p.stationName[locale]}`,
        text: p.summary[locale],
        x: p.x,
        z: p.z,
        zoom: 1.25,
        az: 0.78,
        el: 0.54,
        duration: 10.0,
        projectId: p.id,
      },
      {
        title: `${p.title} — ${isMn ? "Онцлог боломжууд" : "Key Features"}`,
        subtitle: p.tech,
        text: (p.features[locale] || []).join(" · "),
        x: p.x,
        z: p.z,
        zoom: 1.38,
        az: 1.65,
        el: 0.46,
        duration: 10.0,
        projectId: p.id,
      },
    ];
  }

  return [];
}

export function createCinematicAndTourController({
  world,
  getLocale,
  onEnterWorld,
  onOpenCatalog,
  onOpenProject,
  onTourStateChange,
}) {
  // ---------------- 1. 5-Scene Real-Time Cinematic Opening ----------------
  const overlay = document.getElementById("rainy-cinematic-overlay");
  const studioStage = document.getElementById("cinematic-studio-stage");
  const titleCard = document.getElementById("cinematic-title-card");
  const captionEl = document.getElementById("cinematic-caption");
  const progressBar = document.getElementById("cinematic-progress-fill");
  const skipBtn = document.getElementById("cinematic-skip-btn");
  const exploreBtn = document.getElementById("cinematic-explore-btn");
  const worksBtn = document.getElementById("cinematic-works-btn");
  const tourBtn = document.getElementById("cinematic-tour-btn");

  let introActive = false;
  let introTimer = 0;
  let introRaf = 0;
  let lastIntroTs = 0;
  let lastSceneIdx = -1;
  const totalIntroDur = INTRO_SCENES.reduce((acc, s) => acc + s.duration, 0);

  function finishIntro(action = "explore") {
    introActive = false;
    if (introRaf) {
      cancelAnimationFrame(introRaf);
      introRaf = 0;
    }
    if (overlay) {
      overlay.classList.add("is-fading");
      window.setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove("is-fading");
      }, 360);
    }
    document.body.dataset.introState = "complete";
    world.setEnvironmentState?.({ timeOfDay: "midday", weather: "clear" });
    world.recenterCamera?.();
    try {
      sessionStorage.setItem("rainy_world_intro_seen", "1");
    } catch {
      // ignore storage restrictions
    }
    if (action === "works") onOpenCatalog?.();
    else if (action === "tour") startTour("intro_60s");
    else onEnterWorld?.();
  }

  function showTitleCard() {
    if (studioStage) studioStage.hidden = true;
    if (captionEl) captionEl.hidden = true;
    if (titleCard) titleCard.hidden = false;
    if (skipBtn) skipBtn.hidden = true;
    document.body.dataset.introState = "title";
  }

  function tickIntro(ts) {
    if (!introActive) return;
    if (!lastIntroTs) lastIntroTs = ts;
    const dt = Math.min(0.1, (ts - lastIntroTs) / 1000);
    lastIntroTs = ts;
    introTimer += dt;

    const pct = Math.min(100, (introTimer / totalIntroDur) * 100);
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;

    let acc = 0;
    let sceneIdx = INTRO_SCENES.length - 1;
    for (let i = 0; i < INTRO_SCENES.length; i++) {
      acc += INTRO_SCENES[i].duration;
      if (introTimer < acc) {
        sceneIdx = i;
        break;
      }
    }

    if (sceneIdx !== lastSceneIdx) {
      lastSceneIdx = sceneIdx;
      const sc = INTRO_SCENES[sceneIdx];
      const loc = getLocale();
      if (studioStage) studioStage.hidden = sceneIdx !== 0;
      if (captionEl) {
        captionEl.hidden = sceneIdx === 0;
        captionEl.textContent = sc.caption[loc] || sc.caption.mn;
      }
      if (sc.env) world.setEnvironmentState?.(sc.env);
      if (sc.pose) {
        world.setCameraPose?.({
          tx: sc.pose.tx,
          tz: sc.pose.tz,
          az: sc.pose.az,
          el: sc.pose.el,
          zoom: sc.pose.zoom,
          snap: sceneIdx === 0,
        });
      }
    }

    if (introTimer >= totalIntroDur) {
      introActive = false;
      showTitleCard();
      return;
    }

    introRaf = requestAnimationFrame(tickIntro);
  }

  function startIntro({ force = false } = {}) {
    if (!overlay) return;
    const params = new URLSearchParams(window.location.search);
    const autoSkip =
      params.get("autostart") === "1" ||
      params.get("og") === "1" ||
      (!force && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

    if (autoSkip) {
      overlay.hidden = true;
      document.body.dataset.introState = "skipped";
      return;
    }

    overlay.hidden = false;
    overlay.classList.remove("is-fading");
    if (titleCard) titleCard.hidden = true;
    if (studioStage) studioStage.hidden = false;
    if (skipBtn) skipBtn.hidden = false;
    if (progressBar) progressBar.style.width = "0%";

    introActive = true;
    introTimer = 0;
    lastIntroTs = 0;
    lastSceneIdx = -1;
    document.body.dataset.introState = "playing";
    introRaf = requestAnimationFrame(tickIntro);
  }

  skipBtn?.addEventListener("click", () => finishIntro("explore"));
  exploreBtn?.addEventListener("click", () => finishIntro("explore"));
  worksBtn?.addEventListener("click", () => finishIntro("works"));
  tourBtn?.addEventListener("click", () => finishIntro("tour"));

  // ---------------- 2. Synchronized Guided Multimedia Tours ----------------
  const tourHud = document.getElementById("rainy-tour-hud");
  const tourTitleEl = document.getElementById("tour-hud-title");
  const tourSubEl = document.getElementById("tour-hud-subtitle");
  const tourTextEl = document.getElementById("tour-hud-text");
  const tourCountEl = document.getElementById("tour-hud-count");
  const tourProgressEl = document.getElementById("tour-hud-progress");
  const tourPlayBtn = document.getElementById("tour-play-btn");
  const tourPrevBtn = document.getElementById("tour-prev-btn");
  const tourNextBtn = document.getElementById("tour-next-btn");
  const tourInspectBtn = document.getElementById("tour-inspect-btn");
  const tourExitBtn = document.getElementById("tour-exit-btn");

  let tourStops = [];
  let tourIndex = 0;
  let tourPlaying = false;
  let tourPaused = false;
  let tourElapsed = 0;
  let tourRaf = 0;
  let lastTourTs = 0;

  function applyTourStop(idx) {
    if (!tourStops.length) return;
    tourIndex = ((idx % tourStops.length) + tourStops.length) % tourStops.length;
    tourElapsed = 0;
    const stop = tourStops[tourIndex];

    if (tourTitleEl) tourTitleEl.textContent = stop.title;
    if (tourSubEl) tourSubEl.textContent = stop.subtitle || "";
    if (tourTextEl) tourTextEl.textContent = stop.text || "";
    if (tourCountEl) tourCountEl.textContent = `${tourIndex + 1} / ${tourStops.length}`;
    if (tourInspectBtn) {
      tourInspectBtn.hidden = !stop.projectId;
      tourInspectBtn.dataset.projectId = stop.projectId || "";
    }

    if (stop.timeOfDay) {
      world.setEnvironmentState?.({ timeOfDay: stop.timeOfDay });
    }
    world.setCameraPose?.({
      tx: stop.x,
      tz: stop.z,
      zoom: stop.zoom || 1.0,
      az: stop.az ?? 0.78,
      el: stop.el ?? 0.58,
      snap: false,
    });
  }

  function tickTour(ts) {
    if (!tourPlaying) return;
    if (!lastTourTs) lastTourTs = ts;
    const dt = Math.min(0.1, (ts - lastTourTs) / 1000);
    lastTourTs = ts;

    const stop = tourStops[tourIndex];
    if (!tourPaused && stop) {
      tourElapsed += dt;
      const pct = Math.min(100, (tourElapsed / (stop.duration || 8.5)) * 100);
      if (tourProgressEl) tourProgressEl.style.width = `${pct.toFixed(1)}%`;
      if (tourElapsed >= (stop.duration || 8.5)) {
        if (tourIndex + 1 < tourStops.length) {
          applyTourStop(tourIndex + 1);
        } else {
          stopTour();
          return;
        }
      }
    }
    tourRaf = requestAnimationFrame(tickTour);
  }

  function startTour(tourId = "intro_60s") {
    const stops = buildGuidedTourStops(tourId, getLocale());
    if (!stops.length) return;
    tourStops = stops;
    tourPlaying = true;
    tourPaused = false;
    lastTourTs = 0;
    if (tourHud) tourHud.hidden = false;
    if (tourPlayBtn) tourPlayBtn.textContent = getLocale() === "mn" ? "Түр зогсоох" : "Pause";
    applyTourStop(0);
    onTourStateChange?.(true);
    if (tourRaf) cancelAnimationFrame(tourRaf);
    tourRaf = requestAnimationFrame(tickTour);
  }

  function stopTour() {
    tourPlaying = false;
    tourPaused = false;
    if (tourRaf) {
      cancelAnimationFrame(tourRaf);
      tourRaf = 0;
    }
    if (tourHud) tourHud.hidden = true;
    onTourStateChange?.(false);
  }

  tourPlayBtn?.addEventListener("click", () => {
    tourPaused = !tourPaused;
    const isMn = getLocale() === "mn";
    tourPlayBtn.textContent = tourPaused
      ? isMn ? "Үргэлжлүүлэх" : "Resume"
      : isMn ? "Түр зогсоох" : "Pause";
  });
  tourPrevBtn?.addEventListener("click", () => applyTourStop(tourIndex - 1));
  tourNextBtn?.addEventListener("click", () => applyTourStop(tourIndex + 1));
  tourExitBtn?.addEventListener("click", () => stopTour());
  tourInspectBtn?.addEventListener("click", () => {
    const pid = tourInspectBtn.dataset.projectId;
    if (pid) {
      stopTour();
      onOpenProject?.(pid);
    }
  });

  return {
    startIntro,
    finishIntro,
    isIntroActive: () => introActive || Boolean(overlay && !overlay.hidden),
    startTour,
    stopTour,
    setCustomTourStops: setCustomTourStopsOverride,
    isTourActive: () => tourPlaying,
    getAvailableDistricts: () => RAINY_DISTRICTS,
  };
}

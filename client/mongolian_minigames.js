// RAINY WORLD — Interactive Playable Mongolian Naadam Mini-Games Hub (Horse Race, Shagai, Archery, Discovery Quest)
import {
  RAINY_DISTRICTS,
  getAllPortfolioProjects,
} from "../src/rainy_portfolio_data.ts";
import {
  QUEST_DISTRICTS,
  SHAGAI_LABELS,
  createInitialHorseRace,
  evaluateArcheryShot,
  markDistrictDiscovered,
  rollFourShagai,
  spurPlayerHorse,
  stepHorseRace,
} from "../src/mongolian_games_logic.ts";

const SHAGAI_GLYPHS = {
  horse: "🐎",
  camel: "🐪",
  sheep: "🐑",
  goat: "🐐",
};

export function createMongolianMiniGamesController({
  getLocale,
  getSoundscape,
  onVisitDistrictProject,
}) {
  const modal = document.getElementById("rainy-games-modal");
  const bodyEl = document.getElementById("rainy-games-body");
  const tabsEl = document.getElementById("rainy-games-tabs");
  const closeBtn = document.getElementById("rainy-games-close");

  let activeTab = "race";
  let discoveredDistricts = new Set();

  // Horse Race state
  let race = createInitialHorseRace();
  let raceRaf = 0;
  let lastRaceTs = 0;
  let raceNote = "";

  // Shagai state
  let shagaiRound = 0;
  let shagaiScore = 0;
  let shagaiBest = 0;
  let shagaiHistory = [];
  let lastShagai = null;

  // Archery state
  let archRound = 0;
  let archScore = 0;
  let archBest = 0;
  let archWind = 0.25;
  let archAimX = 0;
  let archAimY = 0;
  let archPower = 0.5;
  let archPowerDir = 1;
  let archDrawing = false;
  let archShots = [];
  let archRaf = 0;

  function stopLoops() {
    if (raceRaf) {
      cancelAnimationFrame(raceRaf);
      raceRaf = 0;
    }
    if (archRaf) {
      cancelAnimationFrame(archRaf);
      archRaf = 0;
    }
  }

  function recordDistrictVisit(districtId) {
    const res = markDistrictDiscovered(discoveredDistricts, districtId);
    discoveredDistricts = res.discovered;
    if (modal && !modal.hidden && activeTab === "quest") {
      renderActiveGame();
    }
    return res;
  }

  function renderTabs() {
    if (!tabsEl) return;
    const isMn = getLocale() === "mn";
    const tabs = [
      { id: "race", label: isMn ? "Хурдан морь" : "Horse Racing" },
      { id: "shagai", label: isMn ? "Шагай · Дөрвөн бэрх" : "Shagai Toss" },
      { id: "archery", label: isMn ? "Сур харваа" : "Target Archery" },
      { id: "quest", label: isMn ? `Бүсийн эрэл (${discoveredDistricts.size}/6)` : `Discovery Quest (${discoveredDistricts.size}/6)` },
    ];
    tabsEl.innerHTML = tabs
      .map(
        (t) => `
        <button type="button" class="rw-tab-btn${t.id === activeTab ? " is-active" : ""}" data-game-tab="${t.id}">
          ${t.label}
        </button>`,
      )
      .join("");
  }

  function renderHorseRace() {
    if (!bodyEl) return;
    const loc = getLocale();
    const isMn = loc === "mn";
    const player = race.horses[0];

    const lanesHtml = race.horses
      .map((h) => {
        const pct = Math.min(100, (h.distance / race.trackLength) * 100);
        return `
          <div class="rw-race-lane${h.isPlayer ? " is-player" : ""}">
            <div class="rw-race-lane-head">
              <span>${h.name[loc]}</span>
              <span>${Math.round(h.distance)}м · ${Math.round(h.speed)} м/с</span>
            </div>
            <div class="rw-race-track">
              <div class="rw-race-fill" style="width:${pct.toFixed(1)}%;background:${h.color};"></div>
              <div class="rw-race-rider" style="left:calc(${pct.toFixed(1)}% - 12px);">🐎</div>
            </div>
          </div>
        `;
      })
      .join("");

    const markerPct = (race.rhythmPhase * 100).toFixed(1);
    const statusText =
      race.phase === "ready"
        ? isMn
          ? "Алтан бүсэд хэмнэл тааруулан ташуурдаж 1000м зайд түрүүлээрэй!"
          : "Tap Spur inside the golden rhythm zone to win the 1000m steppe sprint!"
        : race.phase === "finished"
          ? isMn
            ? `Барианд орлоо! ${race.playerRank}-р байр · Хугацаа: ${(player.finishedAt || race.elapsed).toFixed(2)} сек`
            : `Finished! Rank #${race.playerRank} · Time: ${(player.finishedAt || race.elapsed).toFixed(2)}s`
          : raceNote || (isMn ? `Байр: ${race.playerRank}/4 · Хүч: ${Math.round(player.stamina)}%` : `Rank: #${race.playerRank}/4 · Stamina: ${Math.round(player.stamina)}%`);

    bodyEl.innerHTML = `
      <div class="rw-game-stage">
        <div class="rw-game-status">${statusText}</div>
        <div class="rw-race-lanes">${lanesHtml}</div>
        <div class="rw-rhythm-wrap">
          <div class="rw-rhythm-label">${isMn ? "Хэмнэлийн ташуур · Алтан бүсэд дар" : "Gallop Rhythm · Tap in Gold Zone"}</div>
          <div class="rw-rhythm-bar">
            <div class="rw-rhythm-sweet"></div>
            <div class="rw-rhythm-needle" style="left:${markerPct}%;"></div>
          </div>
          <div class="rw-stamina-bar">
            <div class="rw-stamina-fill" style="width:${Math.round(player.stamina)}%;"></div>
          </div>
        </div>
        <div class="rw-game-actions">
          ${
            race.phase === "ready"
              ? `<button type="button" class="rw-btn-gold" id="rw-race-start">${isMn ? "Уралдаан эхлүүлэх" : "Start Race"}</button>`
              : race.phase === "racing"
                ? `<button type="button" class="rw-btn-gold" id="rw-race-spur">${isMn ? "Ташуурдах (Space)" : "Spur Gallop (Space)"}</button>
                   <button type="button" class="rw-btn-ghost" id="rw-race-reset">${isMn ? "Дахин эхлэх" : "Restart"}</button>`
                : `<button type="button" class="rw-btn-gold" id="rw-race-reset">${isMn ? "Дахин уралдах" : "Race Again"}</button>`
          }
        </div>
      </div>
    `;

    bodyEl.querySelector("#rw-race-start")?.addEventListener("click", () => {
      race = createInitialHorseRace();
      race.phase = "racing";
      raceNote = "";
      lastRaceTs = 0;
      getSoundscape?.()?.playSfx("fanfare");
      startRaceLoop();
    });
    bodyEl.querySelector("#rw-race-spur")?.addEventListener("click", triggerRaceSpur);
    bodyEl.querySelector("#rw-race-reset")?.addEventListener("click", () => {
      stopLoops();
      race = createInitialHorseRace();
      raceNote = "";
      renderHorseRace();
    });
  }

  function triggerRaceSpur() {
    if (race.phase !== "racing") return;
    const isMn = getLocale() === "mn";
    const { quality } = spurPlayerHorse(race);
    getSoundscape?.()?.playSfx("hoof");
    raceNote =
      quality === "perfect"
        ? isMn ? "Төгс хэмнэл! Хурд нэмэгдлээ!" : "Perfect rhythm! Speed surge!"
        : quality === "tired"
          ? isMn ? "Морь ядарч байна — түр амсхий!" : "Steed tired — let stamina recover!"
          : isMn ? "Сайн байна! Алтан бүсийг тааруул" : "Good! Aim for the golden zone";
  }

  function startRaceLoop() {
    stopLoops();
    const tick = (ts) => {
      if (activeTab !== "race" || modal?.hidden) return;
      if (!lastRaceTs) lastRaceTs = ts;
      const dt = Math.min(0.08, (ts - lastRaceTs) / 1000);
      lastRaceTs = ts;
      stepHorseRace(race, dt);
      renderHorseRace();
      if (race.phase === "racing") {
        raceRaf = requestAnimationFrame(tick);
      } else {
        getSoundscape?.()?.playSfx("fanfare");
      }
    };
    raceRaf = requestAnimationFrame(tick);
  }

  function renderShagai() {
    if (!bodyEl) return;
    const loc = getLocale();
    const isMn = loc === "mn";
    const maxRounds = 5;
    const finished = shagaiRound >= maxRounds;

    const bones = lastShagai
      ? lastShagai.faces
          .map(
            (f) => `
          <div class="rw-shagai-bone is-${f}">
            <div class="rw-shagai-glyph">${SHAGAI_GLYPHS[f]}</div>
            <div class="rw-shagai-name">${SHAGAI_LABELS[f][loc]}</div>
          </div>`,
          )
          .join("")
      : `<div class="rw-shagai-placeholder">${isMn ? "Дөрвөн шагайгаа хаяж «Дөрвөн бэрх» буулгаарай!" : "Toss all 4 anklebones to roll the prized Four Difficulties!"}</div>`;

    bodyEl.innerHTML = `
      <div class="rw-game-stage">
        <div class="rw-game-scoreboard">
          <span>${isMn ? "Үе" : "Round"}: <strong>${shagaiRound} / ${maxRounds}</strong></span>
          <span>${isMn ? "Оноо" : "Score"}: <strong>${shagaiScore}</strong></span>
          <span>${isMn ? "Дээд оноо" : "Best"}: <strong>${shagaiBest}</strong></span>
        </div>
        <div class="rw-shagai-tray">${bones}</div>
        <div class="rw-game-status">
          ${
            lastShagai
              ? lastShagai.comboLabel[loc]
              : isMn
                ? "Морь +5 · Тэмээ +3 · Хонь/Ямаа +1 · Дөрвөн бэрх +25!"
                : "Horse +5 · Camel +3 · Sheep/Goat +1 · Four Distinct +25!"
          }
        </div>
        ${
          shagaiHistory.length
            ? `<div class="rw-shagai-history">${shagaiHistory.map((h, i) => `<span>#${i + 1}: +${h.points}</span>`).join(" · ")}</div>`
            : ""
        }
        <div class="rw-game-actions">
          ${
            finished
              ? `<button type="button" class="rw-btn-gold" id="rw-shagai-reset">${isMn ? "Шинээр тоглох" : "Play Again"}</button>`
              : `<button type="button" class="rw-btn-gold" id="rw-shagai-roll">${isMn ? "Шагай хаях" : "Toss 4 Shagai"}</button>
                 <button type="button" class="rw-btn-ghost" id="rw-shagai-reset">${isMn ? "Эхнээс нь" : "Reset"}</button>`
          }
        </div>
      </div>
    `;

    bodyEl.querySelector("#rw-shagai-roll")?.addEventListener("click", () => {
      if (shagaiRound >= maxRounds) return;
      const res = rollFourShagai();
      lastShagai = res;
      shagaiRound += 1;
      shagaiScore += res.points;
      shagaiBest = Math.max(shagaiBest, shagaiScore);
      shagaiHistory.push(res);
      getSoundscape?.()?.playSfx(res.combo === "dorvon_berkh" ? "fanfare" : "shagai");
      renderShagai();
    });

    bodyEl.querySelector("#rw-shagai-reset")?.addEventListener("click", () => {
      shagaiRound = 0;
      shagaiScore = 0;
      shagaiHistory = [];
      lastShagai = null;
      renderShagai();
    });
  }

  function drawArcheryCanvas() {
    const cvs = bodyEl?.querySelector("#rw-archery-canvas");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const w = cvs.width;
    const h = cvs.height;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const r = 74;

    // Steppe sky & ground horizon
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1c395c");
    sky.addColorStop(0.58, "#397dad");
    sky.addColorStop(0.62, "#5b7a44");
    sky.addColorStop(1, "#3d592e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Traditional Mongolian Sur target rings
    const rings = [
      { rad: r, col: "#f5efe2" },
      { rad: r * 0.62, col: "#397dad" },
      { rad: r * 0.28, col: "#9f302c" },
      { rad: r * 0.11, col: "#d4b16a" },
    ];
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(cx, cy, ring.rad, 0, Math.PI * 2);
      ctx.fillStyle = ring.col;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#111d32";
      ctx.stroke();
    }

    // Past arrows embedded in target
    for (const s of archShots) {
      const ax = cx + s.hitX * r;
      const ay = cy + s.hitY * r;
      ctx.beginPath();
      ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#111d32";
      ctx.fill();
      ctx.strokeStyle = "#d4b16a";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Aim reticle
    const rx = cx + archAimX * r;
    const ry = cy + archAimY * r;
    ctx.strokeStyle = "#d4b16a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.moveTo(rx - 15, ry);
    ctx.lineTo(rx + 15, ry);
    ctx.moveTo(rx, ry - 15);
    ctx.lineTo(rx, ry + 15);
    ctx.stroke();
  }

  function renderArchery() {
    if (!bodyEl) return;
    const isMn = getLocale() === "mn";
    const maxArrows = 5;
    const finished = archRound >= maxArrows;
    const windLabel =
      archWind > 0.08
        ? `${isMn ? "Баруун салхи" : "Right wind"} +${(archWind * 10).toFixed(1)} м/с →`
        : archWind < -0.08
          ? `← ${isMn ? "Зүүн салхи" : "Left wind"} ${(Math.abs(archWind) * 10).toFixed(1)} м/с`
          : isMn ? "Тогтуун салхи" : "Calm wind";

    bodyEl.innerHTML = `
      <div class="rw-game-stage">
        <div class="rw-game-scoreboard">
          <span>${isMn ? "Сум" : "Arrow"}: <strong>${archRound} / ${maxArrows}</strong></span>
          <span>${isMn ? "Оноо" : "Score"}: <strong>${archScore} / 50</strong></span>
          <span>${windLabel}</span>
        </div>
        <canvas id="rw-archery-canvas" class="rw-archery-canvas" width="440" height="210"></canvas>
        <div class="rw-archery-controls">
          <label>
            <span>${isMn ? "Хэвтээ онилгоо" : "Horizontal Aim"}</span>
            <input type="range" id="rw-arch-x" min="-1" max="1" step="0.04" value="${archAimX.toFixed(2)}" />
          </label>
          <label>
            <span>${isMn ? "Босоо онилгоо" : "Vertical Aim"}</span>
            <input type="range" id="rw-arch-y" min="-1" max="1" step="0.04" value="${archAimY.toFixed(2)}" />
          </label>
        </div>
        <div class="rw-rhythm-bar">
          <div class="rw-rhythm-sweet" style="left:74%;width:20%;"></div>
          <div class="rw-rhythm-needle" id="rw-arch-power-needle" style="left:${(archPower * 100).toFixed(1)}%;"></div>
        </div>
        <div class="rw-game-actions">
          ${
            finished
              ? `<button type="button" class="rw-btn-gold" id="rw-arch-reset">${isMn ? "Дахин харвах" : "Shoot Again"}</button>`
              : `<button type="button" class="rw-btn-gold" id="rw-arch-shoot">${isMn ? "Сум тавих (Салхи тооцоол!)" : "Release Arrow"}</button>
                 <button type="button" class="rw-btn-ghost" id="rw-arch-reset">${isMn ? "Эхнээс нь" : "Reset"}</button>`
          }
        </div>
      </div>
    `;

    drawArcheryCanvas();

    const aimXInput = bodyEl.querySelector("#rw-arch-x");
    const aimYInput = bodyEl.querySelector("#rw-arch-y");
    aimXInput?.addEventListener("input", () => {
      archAimX = Number(aimXInput.value) || 0;
      drawArcheryCanvas();
    });
    aimYInput?.addEventListener("input", () => {
      archAimY = Number(aimYInput.value) || 0;
      drawArcheryCanvas();
    });

    bodyEl.querySelector("#rw-arch-shoot")?.addEventListener("click", () => {
      if (archRound >= maxArrows) return;
      const res = evaluateArcheryShot({
        aimX: archAimX,
        aimY: archAimY,
        windX: archWind,
        power: archPower,
      });
      archShots.push(res);
      archRound += 1;
      archScore += res.points;
      archBest = Math.max(archBest, archScore);
      archWind = Math.round(((Math.random() * 1.4) - 0.7) * 10) / 10;
      getSoundscape?.()?.playSfx(res.ring === "bullseye" ? "fanfare" : "bow");
      renderArchery();
    });

    bodyEl.querySelector("#rw-arch-reset")?.addEventListener("click", () => {
      archRound = 0;
      archScore = 0;
      archShots = [];
      archAimX = 0;
      archAimY = 0;
      archWind = 0.25;
      renderArchery();
    });

    if (!finished) {
      startArcheryLoop();
    }
  }

  function startArcheryLoop() {
    stopLoops();
    const tick = () => {
      if (activeTab !== "archery" || modal?.hidden || archRound >= 5) return;
      archPower += archPowerDir * 0.014;
      if (archPower >= 0.98) {
        archPower = 0.98;
        archPowerDir = -1;
      } else if (archPower <= 0.12) {
        archPower = 0.12;
        archPowerDir = 1;
      }
      const needle = bodyEl?.querySelector("#rw-arch-power-needle");
      if (needle) needle.style.left = `${(archPower * 100).toFixed(1)}%`;
      archRaf = requestAnimationFrame(tick);
    };
    archRaf = requestAnimationFrame(tick);
  }

  function renderDiscoveryQuest() {
    if (!bodyEl) return;
    const loc = getLocale();
    const isMn = loc === "mn";
    const projects = getAllPortfolioProjects();
    const doneCount = discoveredDistricts.size;
    const allDone = doneCount >= QUEST_DISTRICTS.length;

    const cards = RAINY_DISTRICTS.map((d) => {
      const visited = discoveredDistricts.has(d.id);
      const sample = projects.find((p) => p.district === d.id);
      return `
        <div class="rw-quest-row${visited ? " is-done" : ""}">
          <div class="rw-quest-info">
            <span class="rw-quest-dot" style="background:${d.accentHex};"></span>
            <div>
              <strong>${d.name[loc]}</strong>
              <p>${d.description[loc]}</p>
            </div>
          </div>
          <button type="button" class="${visited ? "rw-btn-ghost" : "rw-btn-gold"}" data-quest-dist="${d.id}" data-quest-proj="${sample?.id || ""}">
            ${visited ? (isMn ? "Нээсэн ✓" : "Visited ✓") : isMn ? "Зочлох" : "Explore"}
          </button>
        </div>
      `;
    }).join("");

    bodyEl.innerHTML = `
      <div class="rw-game-stage">
        <div class="rw-game-status">
          ${
            allDone
              ? isMn
                ? "Баяр хүргэе! Та RAINY WORLD-ийн бүх 6 их бүсийг бүрэн нээлээ!"
                : "Congratulations! You discovered all 6 imperial districts of RAINY WORLD!"
              : isMn
                ? `Гүрний 6 их бүсээр аялж бүтээлүүдийг нээнэ үү (${doneCount}/6)`
                : `Visit a landmark in every imperial district (${doneCount}/6)`
          }
        </div>
        <div class="rw-quest-list">${cards}</div>
      </div>
    `;

    bodyEl.querySelectorAll("[data-quest-dist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const distId = btn.dataset.questDist;
        const projId = btn.dataset.questProj;
        recordDistrictVisit(distId);
        getSoundscape?.()?.playSfx("fanfare");
        close();
        if (projId) onVisitDistrictProject?.(projId);
      });
    });
  }

  function renderActiveGame() {
    stopLoops();
    renderTabs();
    if (activeTab === "race") renderHorseRace();
    else if (activeTab === "shagai") renderShagai();
    else if (activeTab === "archery") renderArchery();
    else renderDiscoveryQuest();
  }

  function open(tab = "race") {
    if (!modal) return;
    activeTab = tab;
    modal.hidden = false;
    renderActiveGame();
  }

  function close() {
    stopLoops();
    if (modal) modal.hidden = true;
  }

  tabsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-game-tab]");
    if (!btn) return;
    activeTab = btn.dataset.gameTab;
    renderActiveGame();
  });

  closeBtn?.addEventListener("click", close);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  window.addEventListener("keydown", (e) => {
    if (modal?.hidden) return;
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.code === "Space" && activeTab === "race" && race.phase === "racing") {
      e.preventDefault();
      triggerRaceSpur();
    }
  });

  return {
    open,
    close,
    recordDistrictVisit,
    getDiscoveredCount: () => discoveredDistricts.size,
  };
}

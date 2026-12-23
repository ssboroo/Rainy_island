// RAINY WORLD — Dynamic Mongolian Sky, Time-of-Day, Ulaanbaatar Clock, Weather, Seasons & Quality Engine
import * as THREE from "three";

export const TIME_PRESETS = Object.freeze({
  sunrise: {
    id: "sunrise",
    label: { mn: "Үүр цайх", en: "Sunrise" },
    sunDir: [0.85, 0.28, -0.44],
    sunColor: 0xffa65e,
    sunIntensity: 1.75,
    hemiSky: 0xffd2a6,
    hemiGround: 0x5d4f48,
    hemiIntensity: 0.92,
    rimColor: 0x7aa4d6,
    rimIntensity: 0.42,
    exposure: 1.04,
    fogColor: 0xe6b898,
    fogDensity: 0.0019,
    skyTop: "#365580",
    skyMid: "#a67d8e",
    skyHoriz: "#f6be88",
    starOpacity: 0.12,
    moonOpacity: 0.0,
    ambientNight: 0.0,
  },
  morning: {
    id: "morning",
    label: { mn: "Өглөө", en: "Morning" },
    sunDir: [0.68, 0.62, 0.39],
    sunColor: 0xfff0d4,
    sunIntensity: 2.15,
    hemiSky: 0xdff2ff,
    hemiGround: 0x6ea44c,
    hemiIntensity: 1.08,
    rimColor: 0xffe4be,
    rimIntensity: 0.36,
    exposure: 1.08,
    fogColor: 0xcfe8f7,
    fogDensity: 0.00125,
    skyTop: "#2c6ea3",
    skyMid: "#6cb0da",
    skyHoriz: "#e4f2fb",
    starOpacity: 0.0,
    moonOpacity: 0.0,
    ambientNight: 0.0,
  },
  midday: {
    id: "midday",
    label: { mn: "Үд дунд", en: "Midday" },
    sunDir: [0.38, 0.88, 0.42],
    sunColor: 0xfff8eb,
    sunIntensity: 2.38,
    hemiSky: 0xeef8ff,
    hemiGround: 0x718d50,
    hemiIntensity: 1.16,
    rimColor: 0xffe8c6,
    rimIntensity: 0.32,
    exposure: 1.1,
    fogColor: 0xd8eefc,
    fogDensity: 0.00105,
    skyTop: "#25679c",
    skyMid: "#5ea6d8",
    skyHoriz: "#e3f4ff",
    starOpacity: 0.0,
    moonOpacity: 0.0,
    ambientNight: 0.0,
  },
  golden_hour: {
    id: "golden_hour",
    label: { mn: "Алтан үдэш", en: "Golden Hour" },
    sunDir: [-0.74, 0.38, 0.56],
    sunColor: 0xffc676,
    sunIntensity: 2.05,
    hemiSky: 0xffdfb0,
    hemiGround: 0x6f603e,
    hemiIntensity: 0.96,
    rimColor: 0x6a96cc,
    rimIntensity: 0.44,
    exposure: 1.07,
    fogColor: 0xe8c79a,
    fogDensity: 0.00165,
    skyTop: "#2f5787",
    skyMid: "#948494",
    skyHoriz: "#f4c88c",
    starOpacity: 0.05,
    moonOpacity: 0.15,
    ambientNight: 0.0,
  },
  sunset: {
    id: "sunset",
    label: { mn: "Нар жаргах", en: "Sunset" },
    sunDir: [-0.88, 0.19, 0.42],
    sunColor: 0xff824c,
    sunIntensity: 1.55,
    hemiSky: 0xd67c72,
    hemiGround: 0x45343c,
    hemiIntensity: 0.78,
    rimColor: 0x5c7eb8,
    rimIntensity: 0.48,
    exposure: 0.98,
    fogColor: 0xc67e6d,
    fogDensity: 0.00215,
    skyTop: "#1a2b4d",
    skyMid: "#7d4a68",
    skyHoriz: "#ec8a5c",
    starOpacity: 0.35,
    moonOpacity: 0.42,
    ambientNight: 0.25,
  },
  dusk: {
    id: "dusk", label: { mn: "Хотын үдэш", en: "Blue hour" },
    sunDir: [.52,.65,.58], sunColor: 0xffedd8, sunIntensity: 2.31,
    hemiSky: 0xc4dfff, hemiGround: 0x9299ad, hemiIntensity: 1.43,
    rimColor: 0x85caff, rimIntensity: .58, exposure: 1.02,
    fogColor: 0x6290b8, fogDensity: .00069, skyTop: "#10274a",
    skyMid: "#4177a9", skyHoriz: "#f3b276", starOpacity:.28, moonOpacity:.55, ambientNight:.52,
  },
  moonlit_night: {
    id: "moonlit_night",
    label: { mn: "Сартай шөнө", en: "Moonlit Night" },
    sunDir: [-0.46, 0.64, -0.62],
    sunColor: 0x9fc2ff,
    sunIntensity: 0.92,
    hemiSky: 0x385585,
    hemiGround: 0x1a2638,
    hemiIntensity: 0.62,
    rimColor: 0xd4b16a,
    rimIntensity: 0.28,
    exposure: 0.92,
    fogColor: 0x14223b,
    fogDensity: 0.00235,
    skyTop: "#091121",
    skyMid: "#13233e",
    skyHoriz: "#243b5e",
    starOpacity: 0.96,
    moonOpacity: 1.0,
    ambientNight: 1.0,
  },
});

export const WEATHER_PRESETS = Object.freeze({
  clear: { id: "clear", label: { mn: "Цэлмэг", en: "Clear Sky" }, fogMult: 0.48, cloudAlpha: 0, dim: 1.0, wind: 0.35 },
  clouds: { id: "clouds", label: { mn: "Үүлэрхэг", en: "Clouds" }, fogMult: 1.32, cloudAlpha: 0.78, dim: 0.86, wind: 0.65 },
  wind: { id: "wind", label: { mn: "Талын салхи", en: "Steppe Wind" }, fogMult: 1.38, cloudAlpha: 0.52, dim: 0.92, wind: 1.75 },
  rain: { id: "rain", label: { mn: "Зөөлөн бороо", en: "Gentle Rain" }, fogMult: 1.85, cloudAlpha: 0.85, dim: 0.74, wind: 1.1 },
  thunderstorm: { id: "thunderstorm", label: { mn: "Аянга цахилгаан", en: "Thunderstorm" }, fogMult: 2.25, cloudAlpha: 0.95, dim: 0.58, wind: 2.15 },
  snow: { id: "snow", label: { mn: "Цас", en: "Snowfall" }, fogMult: 1.95, cloudAlpha: 0.82, dim: 0.88, wind: 0.95 },
  fog: { id: "fog", label: { mn: "Уулын манан", en: "Mountain Fog" }, fogMult: 3.1, cloudAlpha: 0.65, dim: 0.82, wind: 0.45 },
});

export const SEASON_PRESETS = Object.freeze({
  spring: { id: "spring", label: { mn: "Хавар", en: "Spring" }, tint: [0.96, 1.06, 0.95, 0.0] },
  summer: { id: "summer", label: { mn: "Зун", en: "Summer" }, tint: [1.0, 1.0, 1.0, 0.0] },
  autumn: { id: "autumn", label: { mn: "Намар", en: "Autumn" }, tint: [1.24, 0.93, 0.62, 0.0] },
  winter: { id: "winter", label: { mn: "Өвөл", en: "Winter" }, tint: [1.02, 1.06, 1.12, 0.82] },
});

export const QUALITY_PRESETS = Object.freeze({
  low: { id: "low", label: { mn: "Бага", en: "Low" }, dpr: 1.0, shadows: false, post: false, particles: 0.25 },
  medium: { id: "medium", label: { mn: "Дунд", en: "Medium" }, dpr: 1.35, shadows: true, post: false, particles: 0.55 },
  high: { id: "high", label: { mn: "Өндөр", en: "High" }, dpr: 1.75, shadows: true, post: true, particles: 0.85 },
  ultra: { id: "ultra", label: { mn: "Ультра", en: "Ultra" }, dpr: 2.0, shadows: true, post: true, particles: 1.0 },
});

export function getUlaanbaatarTimePreset(date = new Date()) {
  // Asia/Ulaanbaatar is UTC+8 year-round
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const ubHour = (utcHours + 8) % 24;
  if (ubHour >= 5.5 && ubHour < 8) return "sunrise";
  if (ubHour >= 8 && ubHour < 11.5) return "morning";
  if (ubHour >= 11.5 && ubHour < 16.5) return "midday";
  if (ubHour >= 16.5 && ubHour < 19) return "golden_hour";
  if (ubHour >= 19 && ubHour < 20) return "sunset";
  if (ubHour >= 20 && ubHour < 21) return "dusk";
  return "moonlit_night";
}

function makeSkyGradientTexture(top, mid, horiz) {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, top);
  grad.addColorStop(0.48, mid);
  grad.addColorStop(0.84, horiz);
  grad.addColorStop(1.0, horiz);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

export function createWorldAtmosphere({
  scene,
  renderer,
  sun,
  hemi,
  rim,
  grassUniforms,
  isSoftwareGpu = false,
  composer = null,
  gtaoPass = null,
  bloomPass = null,
  smaaPass = null,
  onPostProcessingChange = null,
}) {
  const state = {
    timeOfDay: "dusk",
    weather: "clear",
    season: "summer",
    ulaanbaatarSync: false,
    quality: isSoftwareGpu ? "low" : "high",
  };

  // Cache sky gradient textures by preset key
  const skyCache = new Map();
  function getSkyTex(presetId) {
    const p = TIME_PRESETS[presetId] || TIME_PRESETS.midday;
    if (!skyCache.has(p.id)) {
      skyCache.set(p.id, makeSkyGradientTexture(p.skyTop, p.skyMid, p.skyHoriz));
    }
    return skyCache.get(p.id);
  }

  // Atmospheric Fog matching horizon
  const fog = new THREE.FogExp2(TIME_PRESETS.midday.fogColor, TIME_PRESETS.midday.fogDensity);
  scene.fog = fog;

  // Starfield + Moon celestial dome (visible at dusk/moonlit night)
  const celestialGroup = new THREE.Group();
  const starCount = isSoftwareGpu ? 220 : 620;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 2.399963) % (Math.PI * 2));
    const phi = Math.acos(0.14 + ((i * 0.618034) % 0.84));
    const r = 360;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 18;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf7f2de,
    size: 2.3,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  celestialGroup.add(stars);

  const moonGeo = new THREE.SphereGeometry(11, 14, 12);
  const moonMat = new THREE.MeshBasicMaterial({
    color: 0xf9eed0,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.position.set(-140, 188, -195);
  celestialGroup.add(moonMesh);
  scene.add(celestialGroup);

  // Volumetric Voxel Steppe Clouds
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8f6f0,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const cloudBox = new THREE.BoxGeometry(1, 1, 1);
  const cloudItems = [];
  const cloudCount = isSoftwareGpu ? 10 : 18;
  for (let i = 0; i < cloudCount; i++) {
    const cg = new THREE.Group();
    const ang = (i / cloudCount) * Math.PI * 2;
    const rad = 42 + (i % 5) * 28;
    const cx = Math.cos(ang) * rad;
    const cy = 92 + (i % 4) * 12;
    const cz = Math.sin(ang) * rad;
    const puffs = [
      [0, 0, 0, 14, 3.2, 8],
      [-5.5, 1.2, 0.8, 9, 2.8, 6.2],
      [6.0, 0.8, -0.6, 10, 2.6, 6.4],
      [1.2, 2.2, 0.4, 7.5, 2.2, 5.2],
    ];
    for (const [px, py, pz, sx, sy, sz] of puffs) {
      const m = new THREE.Mesh(cloudBox, cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      cg.add(m);
    }
    cg.position.set(cx, cy, cz);
    cg.rotation.y = (i * 0.7) % Math.PI;
    cloudsGroup.add(cg);
    cloudItems.push({ group: cg, baseX: cx, baseY: cy, baseZ: cz, speed: 1.4 + (i % 4) * 0.45 });
  }
  scene.add(cloudsGroup);

  // Weather Particles (Rain / Snow / Steppe Wind Dust)
  const MAX_PARTICLES = isSoftwareGpu ? 320 : 1100;
  const pPos = new Float32Array(MAX_PARTICLES * 3);
  const pVel = new Float32Array(MAX_PARTICLES * 3);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 150;
    pPos[i * 3 + 1] = Math.random() * 58;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 150;
    pVel[i * 3] = (Math.random() - 0.5) * 2.5;
    pVel[i * 3 + 1] = 10 + Math.random() * 14;
    pVel[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
  }
  const weatherGeo = new THREE.BufferGeometry();
  weatherGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const weatherMat = new THREE.PointsMaterial({
    color: 0xd8ecff,
    size: 1.6,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const weatherPoints = new THREE.Points(weatherGeo, weatherMat);
  weatherPoints.visible = false;
  weatherPoints.frustumCulled = false;
  scene.add(weatherPoints);

  // Reusable colors for smooth transitions
  const curSunCol = new THREE.Color(TIME_PRESETS.midday.sunColor);
  const tgtSunCol = new THREE.Color(TIME_PRESETS.midday.sunColor);
  const curHemiSky = new THREE.Color(TIME_PRESETS.midday.hemiSky);
  const tgtHemiSky = new THREE.Color(TIME_PRESETS.midday.hemiSky);
  const curHemiGnd = new THREE.Color(TIME_PRESETS.midday.hemiGround);
  const tgtHemiGnd = new THREE.Color(TIME_PRESETS.midday.hemiGround);
  const curRimCol = new THREE.Color(TIME_PRESETS.midday.rimColor);
  const tgtRimCol = new THREE.Color(TIME_PRESETS.midday.rimColor);
  const curFogCol = new THREE.Color(TIME_PRESETS.midday.fogColor);
  const tgtFogCol = new THREE.Color(TIME_PRESETS.midday.fogColor);
  const targetSunDir = new THREE.Vector3(...TIME_PRESETS.midday.sunDir).normalize();
  const currentSunDir = targetSunDir.clone();

  let targetSunIntensity = TIME_PRESETS.midday.sunIntensity;
  let targetHemiIntensity = TIME_PRESETS.midday.hemiIntensity;
  let targetRimIntensity = TIME_PRESETS.midday.rimIntensity;
  let targetExposure = TIME_PRESETS.midday.exposure;
  let targetFogDensity = TIME_PRESETS.midday.fogDensity;
  let targetStarOpacity = 0;
  let targetMoonOpacity = 0;
  let targetCloudAlpha = 0.18;
  let activeParticleBudget = Math.floor(MAX_PARTICLES * 0.75);
  let lightningFlash = 0;
  let nextLightningAt = 6.5;

  function applyTargets(instant = false) {
    const tPreset = TIME_PRESETS[state.timeOfDay] || TIME_PRESETS.midday;
    const wPreset = WEATHER_PRESETS[state.weather] || WEATHER_PRESETS.clear;
    const sPreset = SEASON_PRESETS[state.season] || SEASON_PRESETS.summer;

    targetSunDir.set(tPreset.sunDir[0], tPreset.sunDir[1], tPreset.sunDir[2]).normalize();
    tgtSunCol.setHex(tPreset.sunColor);
    tgtHemiSky.setHex(tPreset.hemiSky);
    tgtHemiGnd.setHex(tPreset.hemiGround);
    tgtRimCol.setHex(tPreset.rimColor);
    tgtFogCol.setHex(tPreset.fogColor);

    if (state.weather === "snow") {
      tgtFogCol.lerp(new THREE.Color(0xdbe8f5), 0.45);
    } else if (state.weather === "rain" || state.weather === "thunderstorm") {
      tgtFogCol.lerp(new THREE.Color(0x526378), state.weather === "thunderstorm" ? 0.55 : 0.35);
    }

    targetSunIntensity = tPreset.sunIntensity * wPreset.dim;
    targetHemiIntensity = tPreset.hemiIntensity * (0.78 + 0.22 * wPreset.dim);
    targetRimIntensity = tPreset.rimIntensity;
    targetExposure = tPreset.exposure * (state.weather === "thunderstorm" ? 0.9 : 1.0);
    targetFogDensity = tPreset.fogDensity * wPreset.fogMult;
    targetStarOpacity = tPreset.starOpacity * (state.weather === "clear" || state.weather === "wind" ? 1 : 0.25);
    targetMoonOpacity = tPreset.moonOpacity * (state.weather === "thunderstorm" ? 0.2 : 1);
    targetCloudAlpha = wPreset.cloudAlpha;

    scene.background = getSkyTex(tPreset.id);

    // Update season tint uniform (snow weather also adds light frost cover)
    if (grassUniforms?.uSeasonTint) {
      const snowBoost = state.weather === "snow" ? Math.max(sPreset.tint[3], 0.52) : sPreset.tint[3];
      grassUniforms.uSeasonTint.value.set(sPreset.tint[0], sPreset.tint[1], sPreset.tint[2], snowBoost);
    }

    // Configure weather particles
    const showParticles =
      state.weather === "rain" ||
      state.weather === "thunderstorm" ||
      state.weather === "snow" ||
      state.weather === "wind";
    weatherPoints.visible = showParticles;
    if (state.weather === "snow") {
      weatherMat.color.setHex(0xffffff);
      weatherMat.size = 1.95;
      weatherMat.opacity = 0.88;
    } else if (state.weather === "wind") {
      weatherMat.color.setHex(0xebd29a);
      weatherMat.size = 1.35;
      weatherMat.opacity = 0.48;
    } else {
      weatherMat.color.setHex(0xc8e0ff);
      weatherMat.size = 1.5;
      weatherMat.opacity = 0.65;
    }
    weatherGeo.setDrawRange(0, activeParticleBudget);

    if (instant) {
      currentSunDir.copy(targetSunDir);
      curSunCol.copy(tgtSunCol);
      curHemiSky.copy(tgtHemiSky);
      curHemiGnd.copy(tgtHemiGnd);
      curRimCol.copy(tgtRimCol);
      curFogCol.copy(tgtFogCol);
      sun.color.copy(curSunCol);
      sun.intensity = targetSunIntensity;
      hemi.color.copy(curHemiSky);
      hemi.groundColor.copy(curHemiGnd);
      hemi.intensity = targetHemiIntensity;
      rim.color.copy(curRimCol);
      rim.intensity = targetRimIntensity;
      renderer.toneMappingExposure = targetExposure;
      fog.color.copy(curFogCol);
      fog.density = targetFogDensity;
      starMat.opacity = targetStarOpacity;
      moonMat.opacity = targetMoonOpacity;
      cloudMat.opacity = targetCloudAlpha;
    }
  }

  function applyQuality(presetId) {
    const q = QUALITY_PRESETS[presetId] || QUALITY_PRESETS.high;
    state.quality = q.id;
    const effDpr = isSoftwareGpu ? 1.0 : Math.min(window.devicePixelRatio || 1, q.dpr);
    renderer.setPixelRatio(effDpr);
    renderer.shadowMap.enabled = !isSoftwareGpu && q.shadows;
    activeParticleBudget = Math.max(60, Math.floor(MAX_PARTICLES * q.particles));
    weatherGeo.setDrawRange(0, activeParticleBudget);

    const allowPost = !isSoftwareGpu && Boolean(composer) && q.post;
    if (gtaoPass) gtaoPass.enabled = allowPost && (q.id === "high" || q.id === "ultra");
    if (bloomPass) bloomPass.enabled = allowPost;
    if (smaaPass) smaaPass.enabled = allowPost;
    onPostProcessingChange?.(allowPost);
  }

  function setState(patch = {}, instant = false) {
    if (typeof patch.ulaanbaatarSync === "boolean") {
      state.ulaanbaatarSync = patch.ulaanbaatarSync;
    } else if (patch.timeOfDay && TIME_PRESETS[patch.timeOfDay]) {
      state.ulaanbaatarSync = false;
    }
    if (state.ulaanbaatarSync) {
      state.timeOfDay = getUlaanbaatarTimePreset();
    } else if (patch.timeOfDay && TIME_PRESETS[patch.timeOfDay]) {
      state.timeOfDay = patch.timeOfDay;
    }
    if (patch.weather && WEATHER_PRESETS[patch.weather]) {
      state.weather = patch.weather;
    }
    if (patch.season && SEASON_PRESETS[patch.season]) {
      state.season = patch.season;
    }
    if (patch.quality && QUALITY_PRESETS[patch.quality]) {
      applyQuality(patch.quality);
    }
    applyTargets(instant);
    return getState();
  }

  function getState() {
    return { ...state };
  }

  function getSunOffset(out = new THREE.Vector3()) {
    return out.copy(currentSunDir).multiplyScalar(155);
  }

  let ubSyncTimer = 0;

  function step(dt, t, focusX = 0, focusZ = 0) {
    if (state.ulaanbaatarSync) {
      ubSyncTimer += dt;
      if (ubSyncTimer > 30) {
        ubSyncTimer = 0;
        const nextPreset = getUlaanbaatarTimePreset();
        if (nextPreset !== state.timeOfDay) {
          state.timeOfDay = nextPreset;
          applyTargets(false);
        }
      }
    }

    const k = 1 - Math.exp(-dt * 3.2);
    currentSunDir.lerp(targetSunDir, k).normalize();
    curSunCol.lerp(tgtSunCol, k);
    curHemiSky.lerp(tgtHemiSky, k);
    curHemiGnd.lerp(tgtHemiGnd, k);
    curRimCol.lerp(tgtRimCol, k);
    curFogCol.lerp(tgtFogCol, k);

    // Thunderstorm lightning flash
    if (state.weather === "thunderstorm") {
      if (t >= nextLightningAt) {
        lightningFlash = 1.0;
        nextLightningAt = t + 4.5 + Math.random() * 7.5;
      }
      lightningFlash = Math.max(0, lightningFlash - dt * 4.8);
    } else {
      lightningFlash = 0;
    }

    sun.color.copy(curSunCol);
    sun.intensity += (targetSunIntensity - sun.intensity) * k;
    sun.intensity += lightningFlash * 2.2;
    hemi.color.copy(curHemiSky);
    hemi.groundColor.copy(curHemiGnd);
    hemi.intensity += (targetHemiIntensity - hemi.intensity) * k;
    rim.color.copy(curRimCol);
    rim.intensity += (targetRimIntensity - rim.intensity) * k;
    renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * k;

    fog.color.copy(curFogCol);
    fog.density += (targetFogDensity - fog.density) * k;

    starMat.opacity += (targetStarOpacity - starMat.opacity) * k;
    moonMat.opacity += (targetMoonOpacity - moonMat.opacity) * k;
    celestialGroup.visible = starMat.opacity > 0.01 || moonMat.opacity > 0.01;
    celestialGroup.position.set(focusX, 0, focusZ);

    // Drift steppe clouds smoothly
    cloudsGroup.visible = targetCloudAlpha > 0 || cloudMat.opacity > .005;
    cloudMat.opacity += (targetCloudAlpha - cloudMat.opacity) * k;
    cloudMat.color.lerp(
      state.timeOfDay === "sunset"
        ? new THREE.Color(0xf2b59c)
        : state.timeOfDay === "moonlit_night"
          ? new THREE.Color(0x3a4d6d)
          : state.weather === "thunderstorm"
            ? new THREE.Color(0x606b7a)
            : new THREE.Color(0xf8f6f0),
      k,
    );
    const windFactor = (WEATHER_PRESETS[state.weather] || WEATHER_PRESETS.clear).wind;
    for (let i = 0; i < cloudItems.length; i++) {
      const c = cloudItems[i];
      c.group.position.x = ((c.baseX + t * c.speed * windFactor + 180) % 360) - 180;
      c.group.position.z = c.baseZ + Math.sin(t * 0.14 + i) * 3.5;
    }

    // Update active weather particles around focus
    if (weatherPoints.visible) {
      const posAttr = weatherGeo.attributes.position;
      const arr = posAttr.array;
      const isSnow = state.weather === "snow";
      const isWind = state.weather === "wind";
      const fallSpeed = isSnow ? 4.8 : isWind ? 0.6 : state.weather === "thunderstorm" ? 36 : 24;
      const driftX = isWind ? 26 : isSnow ? 3.5 : 4.5 * windFactor;

      for (let i = 0; i < activeParticleBudget; i++) {
        const idx = i * 3;
        arr[idx] += (driftX + pVel[idx] * 0.4) * dt;
        arr[idx + 1] -= fallSpeed * (0.7 + (i % 5) * 0.12) * dt;
        arr[idx + 2] += (pVel[idx + 2] * 0.35 + (isSnow ? Math.sin(t * 1.4 + i) * 1.2 : 0)) * dt;

        // Wrap particles within 140m box around focus
        const dx = arr[idx] - focusX;
        const dz = arr[idx + 2] - focusZ;
        if (dx > 75) arr[idx] -= 150;
        else if (dx < -75) arr[idx] += 150;
        if (dz > 75) arr[idx + 2] -= 150;
        else if (dz < -75) arr[idx + 2] += 150;
        if (arr[idx + 1] < 0.2) arr[idx + 1] = 44 + (i % 14);
        if (isWind && arr[idx + 1] > 18) arr[idx + 1] = 1.2 + (i % 12);
      }
      posAttr.needsUpdate = true;
    }
  }

  applyTargets(true);

  return {
    setState,
    getState,
    applyQuality,
    getSunOffset,
    step,
    TIME_PRESETS,
    WEATHER_PRESETS,
    SEASON_PRESETS,
    QUALITY_PRESETS,
  };
}

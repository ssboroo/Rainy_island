import { UB_STREETS, UB_CITY_LAYOUT } from "./ub_streets";
import { buildCityRoom } from "../client/voxel/interiors_and_transit.js";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isCreationAllowedOnIsland } from "./content_policy";
import {
  RAINY_ARCH_LABELS,
  RAINY_CAMP_COORDS,
  RAINY_DISTRICTS,
  RAINY_HERITAGE_NOTES,
  RAINY_HERITAGE_SOURCES,
  RAINY_I18N,
  RAINY_LANDMARK_IDS,
  RAINY_PROFILE,
  RAINY_PROJECTS,
  filterProjectsByDistrict,
  filterProjectsByKind,
  getDistrictById,
  getProjectByCreationId,
  getProjectById,
  getRainyStationPosition,
  safePublicUrl,
} from "./rainy_portfolio_data";
import { buildHeritageSeedWorld, buildRainySeedWorld } from "./rainy_world_seed";
import { getCityProjectProfile, getSupportTelegramLink, IT_SUPPORT_OPTIONS } from "./city_project_profiles";
import { WorldStore } from "./world_store";
import { isAllowedAppletOrigin } from "./security";
import { getIslandInlandMargin } from "./town_planner";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  MONGOLIAN_V2_ASSETS,
  buildMongolianArchitectureV2Group,
} from "../client/voxel/mongolian_architecture_v2.js";
import {
  createInitialHorseRace,
  evaluateArcheryShot,
  evaluateShagaiRoll,
  markDistrictDiscovered,
  spurPlayerHorse,
  stepHorseRace,
} from "./mongolian_games_logic";
import { PortfolioAdminStore } from "./portfolio_admin";

describe("RAINY KHANATE 60-product catalog, 6 imperial districts & architectural diversity", () => {
  it("contains all 60 RAINY products with complete MN/EN short descriptions, districts, and unique IDs", () => {
    assert.equal(RAINY_PROJECTS.length, 60);
    assert.equal(RAINY_DISTRICTS.length, 6);

    const ids = new Set<string>();
    const repoNames = new Set<string>();
    const creationIds = new Set<string>();
    const archStyles = new Set<string>();
    const districtCounts = new Map<string, number>();

    for (const p of RAINY_PROJECTS) {
      assert.ok(p.id.length > 0);
      assert.ok(!ids.has(p.id), `Duplicate project id: ${p.id}`);
      ids.add(p.id);

      assert.ok(!repoNames.has(p.repoName), `Duplicate repoName: ${p.repoName}`);
      repoNames.add(p.repoName);

      assert.ok(!creationIds.has(p.creationId), `Duplicate creationId: ${p.creationId}`);
      creationIds.add(p.creationId);

      assert.ok(p.title.length > 0);
      assert.ok(p.tech.length > 0);
      assert.ok(p.stationName.mn.length > 0);
      assert.ok(p.stationName.en.length > 0);
      assert.ok(p.summary.mn.length > 10);
      assert.ok(p.summary.en.length > 10);
      assert.equal(p.features.mn.length, 3);
      assert.equal(p.features.en.length, 3);
      assert.ok(p.status.mn.length > 0);
      assert.ok(p.status.en.length > 0);

      assert.ok(getDistrictById(p.district), `Unknown district ${p.district} on ${p.id}`);
      assert.ok(RAINY_ARCH_LABELS[p.archStyle], `Unknown archStyle ${p.archStyle} on ${p.id}`);
      archStyles.add(p.archStyle);
      districtCounts.set(p.district, (districtCounts.get(p.district) ?? 0) + 1);

      assert.equal(getProjectById(p.id)?.id, p.id);
      assert.equal(getProjectByCreationId(p.creationId)?.id, p.id);

      // Station coordinates sit comfortably inland on the island plateau
      assert.ok(
        getIslandInlandMargin(p.x, p.z) > 40,
        `Project ${p.id} at (${p.x}, ${p.z}) is too close to the coast`,
      );
    }

    // All 6 imperial districts must be populated and total 60
    let sum = 0;
    for (const d of RAINY_DISTRICTS) {
      const count = districtCounts.get(d.id) ?? 0;
      assert.ok(count >= 4, `District ${d.id} has too few products (${count})`);
      sum += count;
    }
    assert.equal(sum, 60);

    // Architectural diversity: all 14 distinct authentic Mongolian architectural types (>= 12 required)
    assert.ok(
      archStyles.size >= 14,
      `Expected >= 14 Mongolian architectural styles, found ${archStyles.size}`,
    );

    // Flagship RAINY products have their bespoke iconic Mongolian landmarks
    assert.equal(getProjectById("studio")?.archStyle, "khan_pavilion");
    assert.equal(getProjectById("video")?.archStyle, "creative_palace");
    assert.equal(getProjectById("voice")?.archStyle, "sound_tower");
    assert.equal(getProjectById("socialtool")?.archStyle, "trading_complex");
    assert.equal(getProjectById("rainy-market")?.archStyle, "imperial_market");
    assert.equal(getProjectById("vyron")?.archStyle, "tech_academy");
    assert.equal(getProjectById("llm")?.archStyle, "intelligence_palace");
    assert.equal(getProjectById("agent-crm")?.archStyle, "merchant_hq");
    assert.equal(getProjectById("borosec")?.archStyle, "admin_complex");
    assert.equal(getProjectById("earth-signal")?.archStyle, "observatory_dome");
    assert.equal(getProjectById("itsupport")?.archStyle, "caravan_hall");
    assert.equal(getProjectById("rainymine")?.archStyle, "artisan_workshop");
    assert.equal(getProjectById("morinuraldaan")?.archStyle, "ortoo_stable");
    assert.equal(getProjectById("mongolz")?.archStyle, "royal_ger");
  });

  it("arranges all 60 project landmarks into an organic, varied-radius imperial skyline (11 / 18 / 31) with zero overlap", () => {
    const r0 = RAINY_PROJECTS.filter((p) => p.ring === 0);
    const r1 = RAINY_PROJECTS.filter((p) => p.ring === 1);
    const r2 = RAINY_PROJECTS.filter((p) => p.ring === 2);
    assert.equal(r0.length, 11);
    assert.equal(r1.length, 18);
    assert.equal(r2.length, 31);

    // Verify natural skyline layout — radii must vary significantly inside each district band (NOT a flat uniform circle)
    for (const group of [r0, r1, r2]) {
      const radii = group.map((p) => Math.hypot(p.x, p.z));
      const spread = Math.max(...radii) - Math.min(...radii);
      assert.ok(spread >= 7.0, `Expected varied organic radial spread >= 7m, got ${spread.toFixed(2)}m`);
    }

    // Verify 5-tier architectural scale distribution (~20% small / ~30% medium / ~25% large / ~15% monumental / ~10% landmark)
    const tierCounts = new Map<string, number>();
    for (const p of RAINY_PROJECTS) {
      tierCounts.set(p.sizeTier, (tierCounts.get(p.sizeTier) ?? 0) + 1);
    }
    assert.equal(tierCounts.get("landmark"), 6);
    assert.equal(tierCounts.get("monumental"), 8);
    assert.equal(tierCounts.get("large"), 14);
    assert.equal(tierCounts.get("medium"), 22);
    assert.equal(tierCounts.get("small"), 10);

    for (let i = 0; i < RAINY_PROJECTS.length; i++) {
      for (let j = i + 1; j < RAINY_PROJECTS.length; j++) {
        const a = RAINY_PROJECTS[i];
        const b = RAINY_PROJECTS[j];
        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        assert.ok(
          dist > 15,
          `Stations ${a.id} and ${b.id} are too close (${dist.toFixed(2)})`,
        );
      }
    }

    assert.equal(getRainyStationPosition(0).ring, 0);
    assert.equal(getRainyStationPosition(10).ring, 1);
    assert.equal(getRainyStationPosition(28).ring, 2);
  });

  it("filters products by all 6 Imperial Districts, kinds, and live bilingual search", () => {
    assert.equal(filterProjectsByDistrict("all").length, 60);
    const districtSum = RAINY_DISTRICTS.reduce(
      (acc, d) => acc + filterProjectsByDistrict(d.id).length,
      0,
    );
    assert.equal(districtSum, 60);

    // Kind filtering stays backward compatible
    const web = filterProjectsByKind("web");
    const ai = filterProjectsByKind("ai");
    const software = filterProjectsByKind("software");
    const game = filterProjectsByKind("game");
    assert.equal(web.length + ai.length + software.length + game.length, 60);

    // Search matching Mongolian, English, and tech stack
    const horseMatches = filterProjectsByDistrict("all", "морин");
    assert.ok(horseMatches.some((p) => p.id === "morinuraldaan"));

    const rustMatches = filterProjectsByDistrict("all", "rust");
    assert.ok(rustMatches.some((p) => p.id === "vyron"));
    assert.ok(rustMatches.some((p) => p.id === "borosec"));
    assert.ok(rustMatches.some((p) => p.id === "cipher1"));
  });

  it("enforces safePublicUrl() rules, origin security, and ZERO volunteer-developer copy", () => {
    assert.equal(safePublicUrl("https://voice.rainy.studio/"), "https://voice.rainy.studio/");
    assert.equal(safePublicUrl("https://suhsug.vercel.app/"), "https://suhsug.vercel.app/");
    assert.equal(safePublicUrl("https://github.com/ssboroo/Rainy-portfolio"), null);
    assert.equal(safePublicUrl("http://rainy.studio/"), null);
    assert.equal(safePublicUrl("javascript:alert(1)"), null);

    const liveProjects = RAINY_PROJECTS.filter((p) => Boolean(p.website));
    // The city edition does not publish external website links.
    assert.equal(liveProjects.length, 0);
    for (const p of liveProjects) {
      assert.ok(safePublicUrl(p.website), `Invalid website on ${p.id}`);
    }

    assert.equal(isAllowedAppletOrigin("http://localhost:3000"), true);
    assert.equal(
      isAllowedAppletOrigin("https://ais-dev-63epxninbgn6igt7kj6dzp-59833223699.asia-northeast1.run.app"),
      true,
    );
    assert.equal(isAllowedAppletOrigin("https://evil.example"), false);

    // Explicitly verify zero "сайн дурын хөгжүүлэгч" or "volunteer developer" copy anywhere
    const forbidden = /сайн дурын|volunteer developer/i;
    const allCopyChunks = [
      ...Object.values(RAINY_I18N.mn),
      ...Object.values(RAINY_I18N.en),
      ...RAINY_DISTRICTS.flatMap((d) => [d.name.mn, d.name.en, d.description.mn, d.description.en]),
      ...RAINY_PROJECTS.flatMap((p) => [
        p.title,
        p.summary.mn,
        p.summary.en,
        p.stationName.mn,
        p.stationName.en,
        ...p.features.mn,
        ...p.features.en,
      ]),
      ...RAINY_HERITAGE_NOTES.flatMap((n) => [n.title.mn, n.title.en, n.text.mn, n.text.en]),
    ];
    for (const text of allCopyChunks) {
      assert.ok(!forbidden.test(text), `Forbidden volunteer-developer text found: ${text}`);
    }

    // RAINY WORLD motto present in both languages
    assert.ok(RAINY_I18N.mn.motto.includes("Миний бүтээлүүд"));
    assert.ok(RAINY_I18N.en.motto.includes("My creations"));
    assert.ok(RAINY_PROFILE.mottoMn.includes("Миний бүтээлүүд"));
  });

  it("keeps MN and EN i18n dictionaries in sync and heritage sources valid", () => {
    assert.equal(RAINY_HERITAGE_NOTES.length, 6);
    // These six local walking tips have no external sources.
    assert.equal(RAINY_HERITAGE_SOURCES.length, 0);
    for (const note of RAINY_HERITAGE_NOTES) assert.ok(note.text.mn && note.text.en);
    for (const src of RAINY_HERITAGE_SOURCES) {
      assert.ok(safePublicUrl(src.url));
    }
    assert.equal(RAINY_PROFILE.email, "business@rainy.studio");

    const mnKeys = Object.keys(RAINY_I18N.mn).sort();
    const enKeys = Object.keys(RAINY_I18N.en).sort();
    assert.deepEqual(mnKeys, enKeys);
  });
});

describe("RAINY KHANATE Mongolian Digital Empire voxel world seed", () => {
  it("builds Kharkhorum Khan's Palace, imperial monuments, 60 diverse Mongolian landmarks, livestock, Khangai peaks, and 3 non-asphalt avenues", () => {
    const seed = buildHeritageSeedWorld();
    const byId = new Map(seed.creations.map((c) => [c.id, c]));

    // Central Kharkhorum capital & monuments (including Silver Tree Fountain)
    assert.ok(byId.has(RAINY_LANDMARK_IDS.homeGer));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.silverTree));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.nineBanners));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.stoneTurtle));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.imperialGate));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.mailbox));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.ovoo));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.hitchingPost));
    assert.ok(byId.has(RAINY_LANDMARK_IDS.naadamCorral));
    assert.equal(byId.get(RAINY_LANDMARK_IDS.homeGer)?.x, RAINY_CAMP_COORDS.homeGer.x);
    assert.equal(byId.get(RAINY_LANDMARK_IDS.silverTree)?.x, RAINY_CAMP_COORDS.silverTree.x);

    // All 60 project landmarks present with animated rooftop emblems
    for (const p of RAINY_PROJECTS) {
      const landmark = byId.get(p.creationId);
      assert.ok(landmark, `Missing voxel landmark for ${p.id}`);
      assert.equal(landmark.x, p.x);
      assert.equal(landmark.z, p.z);
      assert.ok(
        (landmark.blueprint.parts?.length ?? 0) >= 1,
        `Landmark ${p.id} missing animated emblem`,
      );
    }

    // Authentic Mongolian livestock & natural wildlife
    const horseCount = seed.creations.filter(
      (c) => c.id.startsWith("rainy-horse-") || c.id.startsWith("rainy-foal-"),
    ).length;
    assert.equal(horseCount, 20);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-camel-")).length, 4);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-yak-")).length, 3);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-goat-")).length, 3);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-sheep-")).length, 5);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-golden-eagle")).length, 2);
    assert.equal(seed.creations.filter((c) => c.id.startsWith("rainy-khangai-peak-")).length, 4);

    // 3 concentric Mongolian stone/caravan/earthen avenues and ZERO black asphalt roads
    assert.equal(seed.paths.length, 3);
    assert.equal(seed.paths.filter((p) => p.kind === "road").length, 0);
    assert.equal(seed.villagers.length, 14);

    // Orkhon Valley lakes stay well clear of every product landmark
    const ponds = seed.props.filter((p) => p.kind === "pond");
    assert.ok(ponds.length >= 2, "Expected Orkhon Valley lakes/ponds");
    for (const pond of ponds) {
      for (const p of RAINY_PROJECTS) {
        const dist = Math.hypot(pond.x - p.x, pond.z - p.z);
        assert.ok(
          dist > 14,
          `Water feature ${pond.id} too close to ${p.id} (${dist.toFixed(2)})`,
        );
      }
    }

    // Every single creation passes island content policy and has grounded voxels inside the plateau
    for (const c of seed.creations) {
      assert.ok(
        isCreationAllowedOnIsland(c),
        `Seed creation blocked by content policy: ${c.id} (${c.name})`,
      );
      const voxels = c.blueprint.stats?.voxels ?? 0;
      assert.ok(voxels > 0, `Creation ${c.id} produced 0 voxels`);
      assert.ok(
        getIslandInlandMargin(c.x, c.z) > 15,
        `Creation ${c.id} at (${c.x}, ${c.z}) is outside safe plateau`,
      );
    }
  });

  it("replaces all island buildings & landmarks with 20 independent V2 Mongolian Imperial architectural assets + THREE.LOD while keeping creatures untouched", () => {
    const seed = buildHeritageSeedWorld();
    const byId = new Map(seed.creations.map((c) => [c.id, c]));

    assert.ok(MONGOLIAN_V2_ASSETS.length >= 20, "V2 library must define at least 20 named architectural asset types");

    const expectedBuildingIds = [
      RAINY_LANDMARK_IDS.homeGer,
      RAINY_LANDMARK_IDS.silverTree,
      RAINY_LANDMARK_IDS.imperialGate,
      RAINY_LANDMARK_IDS.hitchingPost,
      RAINY_LANDMARK_IDS.stoneTurtle,
      RAINY_LANDMARK_IDS.nineBanners,
      RAINY_LANDMARK_IDS.ovoo,
      RAINY_LANDMARK_IDS.mailbox,
      ...RAINY_PROJECTS.map((p) => p.creationId),
    ];
    assert.equal(expectedBuildingIds.length, RAINY_PROJECTS.length + 8);

    const renderedV2Assets = new Set<string>();
    const signatureSet = new Set<string>();
    const productHeights: number[] = [];
    const productRadii: number[] = [];
    let lodCount = 0;
    let skylineDominatorCount = 0;
    let palaceTopY = 0;
    let palaceRadius = 0;
    let gateTopY = 0;
    let gateRadius = 0;

    for (let idx = 0; idx < expectedBuildingIds.length; idx++) {
      const id = expectedBuildingIds[idx];
      const creation = byId.get(id);
      assert.ok(creation, `Missing creation ${id}`);

      const group = buildMongolianArchitectureV2Group(creation, { seedIndex: idx });
      assert.ok(group, `Expected V2 Mongolian 3D group for ${id}`);
      assert.equal(group.userData.isMongolianAsset, true, `${id} missing isMongolianAsset flag`);
      assert.equal(group.userData.archVersion, 2, `${id} missing V2 archVersion flag`);
      assert.equal(group.userData.creationId, id, `${id} missing creationId for click/hover`);
      assert.ok(
        MONGOLIAN_V2_ASSETS.includes(group.userData.v2AssetType),
        `${id} has unrecognized v2AssetType: ${group.userData.v2AssetType}`,
      );
      renderedV2Assets.add(group.userData.v2AssetType);

      if (group.userData.hasLOD) {
        lodCount++;
        let foundLodNode = false;
        group.traverse((obj: { isLOD?: boolean; levels?: unknown[] }) => {
          if (obj.isLOD && Array.isArray(obj.levels) && obj.levels.length >= 2) {
            foundLodNode = true;
          }
        });
        assert.ok(foundLodNode, `${id} declared hasLOD=true but has no 2-level THREE.LOD node`);
      }

      assert.ok(
        typeof group.userData.topY === "number" && group.userData.topY > 3.5,
        `${id} has invalid topY (${group.userData.topY})`,
      );
      assert.ok(
        typeof group.userData.footprintRadius === "number" && group.userData.footprintRadius >= 2.2,
        `${id} has invalid footprintRadius (${group.userData.footprintRadius})`,
      );
      if (group.userData.topY >= 18.0) {
        skylineDominatorCount++;
      }

      let meshCount = 0;
      let totalVerts = 0;
      group.traverse((obj: { isMesh?: boolean; geometry?: { attributes?: { position?: { count: number; array: ArrayLike<number> } } }; userData?: { creationId?: string } }) => {
        if (obj.isMesh && obj.geometry?.attributes?.position) {
          meshCount++;
          const pos = obj.geometry.attributes.position;
          totalVerts += pos.count;
          assert.equal(obj.userData?.creationId, id, `Mesh inside ${id} missing creationId`);
          assert.ok(!Number.isNaN(pos.array[0]), `NaN vertex found in ${id}`);
        }
      });

      assert.ok(meshCount >= 3, `${id} rendered too few meshes (${meshCount})`);
      assert.ok(totalVerts >= 120, `${id} rendered too few vertices (${totalVerts})`);

      if (id === RAINY_LANDMARK_IDS.homeGer) {
        palaceTopY = group.userData.topY;
        palaceRadius = group.userData.footprintRadius;
      } else if (id === RAINY_LANDMARK_IDS.imperialGate) {
        gateTopY = group.userData.topY;
        gateRadius = group.userData.footprintRadius;
      } else if (id.startsWith("rainy-proj-")) {
        signatureSet.add(`${group.userData.sizeTier}:${group.userData.v2AssetType}:${Math.round(group.userData.topY)}`);
        productHeights.push(group.userData.topY);
        productRadii.push(group.userData.footprintRadius);
      }

      // Exercise animate hook & safe disposal
      if (typeof group.userData.animate === "function") {
        group.userData.animate(1.25);
      }
      if (typeof group.userData.dispose === "function") {
        group.userData.dispose();
      }
    }

    // Acceptance criterion 1 & 2: ALL unique V2 architectural models (including Silver Tree) instantiated on the island!
    assert.ok(
      renderedV2Assets.size >= 20,
      `Expected >= 20 unique V2 architectural assets on island, got ${renderedV2Assets.size}`,
    );
    assert.ok(
      signatureSet.size >= 24,
      `Expected >= 24 distinct architectural silhouette+scale combinations, got ${signatureSet.size}`,
    );

    // Acceptance criterion 3: At least 5 monumental structures dominate the skyline (>= 18m tall)
    assert.ok(
      skylineDominatorCount >= 10,
      `Expected >= 10 towering skyline landmarks (>= 18m), got ${skylineDominatorCount}`,
    );

    // Performance: real THREE.LOD enabled on monumental & landmark structures
    assert.ok(lodCount >= 16, `Expected >= 16 buildings using THREE.LOD, got ${lodCount}`);

    // Acceptance criterion 6: Extreme scale & height hierarchy (6x-8x contrast!)
    const minProdH = Math.min(...productHeights);
    const maxProdH = Math.max(...productHeights);
    const minProdR = Math.min(...productRadii);
    const maxProdR = Math.max(...productRadii);
    assert.ok(minProdH <= 5.2, `Expected small Örtöö/craft buildings <= 5.2m tall, got ${minProdH.toFixed(2)}m`);
    assert.ok(maxProdH >= 28.0, `Expected Sky Observatory / Communication Tower >= 28m tall, got ${maxProdH.toFixed(2)}m`);
    assert.ok(
      maxProdH / minProdH >= 5.5,
      `Expected >= 5.5x height ratio between towers and small huts, got ${(maxProdH / minProdH).toFixed(2)}x`,
    );
    assert.ok(
      palaceRadius / minProdR >= 4.0,
      `Expected >= 4x footprint radius contrast between Gigantic Palace and small huts, got ${(palaceRadius / minProdR).toFixed(2)}x`,
    );

    // Gigantic Great Khan's Imperial Palace (32m x 26m x 30m) & Huge Imperial South Gate scale assertions
    assert.ok(palaceTopY >= 28.0, `Expected Gigantic Imperial Palace >= 28m tall, got ${palaceTopY.toFixed(2)}m`);
    assert.ok(palaceRadius >= 15.0, `Expected Gigantic Imperial Palace footprintRadius >= 15m, got ${palaceRadius.toFixed(2)}m`);
    assert.ok(gateTopY >= 17.0, `Expected Huge Imperial Gate Complex >= 17m tall, got ${gateTopY.toFixed(2)}m`);
    assert.ok(gateRadius >= 10.0, `Expected Huge Imperial Gate Complex footprintRadius >= 10m, got ${gateRadius.toFixed(2)}m`);

    // Living animals must stay on their animated voxel creature models (not replaced by buildings)
    const sampleHorse = seed.creations.find((c) => c.id.startsWith("rainy-horse-"));
    assert.ok(sampleHorse);
    assert.equal(buildMongolianArchitectureV2Group(sampleHorse), null);
  });
});

describe("RAINY WORLD V3 Mongolian Naadam Mini-Games pure logic", () => {
  it("evaluates Shagai Four Difficulties (Дөрвөн бэрх), Four Horses, and standard rolls accurately", () => {
    const fourDiff = evaluateShagaiRoll(["horse", "camel", "sheep", "goat"]);
    assert.equal(fourDiff.combo, "dorvon_berkh");
    assert.equal(fourDiff.points, 25);

    const fourHorses = evaluateShagaiRoll(["horse", "horse", "horse", "horse"]);
    assert.equal(fourHorses.combo, "four_horses");
    assert.equal(fourHorses.points, 20);

    const twoHorses = evaluateShagaiRoll(["horse", "horse", "sheep", "goat"]);
    assert.equal(twoHorses.combo, "horse_surge");
    assert.equal(twoHorses.points, 12);
  });

  it("evaluates Archery bullseye vs wind drift and off-target shots", () => {
    const bull = evaluateArcheryShot({ aimX: 0, aimY: 0, windX: 0, power: 0.85 });
    assert.equal(bull.ring, "bullseye");
    assert.equal(bull.points, 10);

    const windyMiss = evaluateArcheryShot({ aimX: 0.85, aimY: 0.75, windX: 0.9, power: 0.35 });
    assert.equal(windyMiss.ring, "miss");
    assert.equal(windyMiss.points, 0);
  });

  it("simulates Mongolian Horse Race spurring, stamina, and finish ranking", () => {
    let race = createInitialHorseRace();
    assert.equal(race.horses.length, 4);
    race.phase = "racing";
    const spurred = spurPlayerHorse(race);
    race = spurred.state;
    assert.equal(spurred.quality, "perfect");
    assert.ok(race.horses[0].stamina < 100);
    for (let i = 0; i < 400 && race.phase !== "finished"; i++) {
      race = stepHorseRace(race, 0.1);
    }
    assert.equal(race.phase, "finished");
    assert.ok(race.playerRank >= 1 && race.playerRank <= 4);
  });

  it("tracks 6-district Discovery Quest completion", () => {
    let set = new Set<typeof RAINY_DISTRICTS[number]["id"]>();
    let lastRes = markDistrictDiscovered(set, "kharkhorum");
    assert.equal(lastRes.isNew, true);
    assert.equal(lastRes.completed, false);
    set = lastRes.discovered;
    for (const d of RAINY_DISTRICTS) {
      lastRes = markDistrictDiscovered(set, d.id);
      set = lastRes.discovered;
    }
    assert.equal(lastRes.count, 6);
    assert.equal(lastRes.completed, true);
  });
});

describe("RAINY WORLD V3 Secure PortfolioAdminStore", () => {
  it("enforces first-run claim, scrypt passcode verification, Bearer auth, URL validation, and persistence", () => {
    const tmpPath = path.join(os.tmpdir(), `rainy-admin-test-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    try {
      const store = new PortfolioAdminStore({ filePath: tmpPath });
      assert.equal(store.getAuthStatus().claimed, false);

      // Reject too-short passcode
      const shortClaim = store.claimAdminPasscode("123");
      assert.equal(shortClaim.ok, false);

      // Claim valid passcode once
      const claim = store.claimAdminPasscode("Kharkhorum2026!");
      assert.equal(claim.ok, true);
      assert.ok(claim.token && store.verifyBearerHeader(`Bearer ${claim.token}`));

      // Duplicate claim must fail
      assert.equal(store.claimAdminPasscode("AnotherPass99!").ok, false);

      // Wrong passcode fails login, right passcode succeeds
      assert.equal(store.login("WrongPass123").ok, false);
      const login = store.login("Kharkhorum2026!");
      assert.equal(login.ok, true);
      assert.ok(login.token && store.verifyBearerHeader(`Bearer ${login.token}`));

      // Reject dangerous javascript: URLs strictly
      const badUrl = store.addProject({
        title: "Unsafe Demo",
        district: "eternal_sky",
        summaryMn: "Туршилтын бүтээл.",
        website: "javascript:alert(1)",
      });
      assert.equal(badUrl.ok, false);

      // Add a valid dynamic project with safe https URL
      const added = store.addProject({
        title: "Steppe AI Studio",
        district: "eternal_sky",
        v2AssetType: "observatory_tower",
        tech: "TypeScript / Three.js",
        summaryMn: "Монгол талын хиймэл оюуны студи.",
        summaryEn: "Mongolian steppe AI creative studio.",
        website: "https://rainy.studio/",
      });
      assert.equal(added.ok, true);
      assert.equal(added.project?.website, "https://rainy.studio/");
      assert.ok(added.project?.creationId.startsWith("rainy-proj-"));

      // Edit project
      const edited = store.updateProject(added.project!.id, {
        title: "Steppe AI Studio Pro",
      });
      assert.equal(edited.ok, true);
      assert.equal(edited.project?.title, "Steppe AI Studio Pro");

      // Reload from disk verifies persistence & scrypt hash survives restart
      const reloaded = new PortfolioAdminStore({ filePath: tmpPath });
      assert.equal(reloaded.getAuthStatus().claimed, true);
      assert.equal(reloaded.login("Kharkhorum2026!").ok, true);
      assert.ok(reloaded.getCustomProjects().some((p) => p.title === "Steppe AI Studio Pro"));

      // Archive project removes it cleanly
      const archived = reloaded.archiveProject(added.project!.id);
      assert.equal(archived.ok, true);
      assert.equal(reloaded.getCustomProjects().some((p) => p.id === added.project!.id), false);
    } finally {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup errors
      }
    }
  });
});


it("serves the Ulaanbaatar layout with walkable streets and every portfolio project", () => {
  const city = buildRainySeedWorld();
  const creations = new Map(city.creations.map((item) => [item.id, item]));
  for (const project of RAINY_PROJECTS) {
    const building = creations.get(project.creationId);
    assert.equal(building?.architecture, "urban");
    assert.deepEqual([building.x, building.z], [project.x, project.z]);
    assert.ok(building.blueprint.parts?.length);
    assert.equal(buildMongolianArchitectureV2Group(building), null);
    assert.ok(isCreationAllowedOnIsland(building));
  }
  assert.equal(creations.get("ub-city-bus")?.behavior.type, "vehicle_route");
  assert.deepEqual(city.paths.filter((item) => item.kind === "road"), UB_STREETS);
  const buildingPalettes = RAINY_PROJECTS.map((project) => creations.get(project.creationId)?.blueprint.palette);
  assert.ok(new Set(buildingPalettes.map((palette) => palette?.facade)).size >= 50);
  assert.equal(city.creations.filter((item) => item.behavior.type === "vehicle_route").length, 10);
  assert.equal(creations.get(UB_CITY_LAYOUT)?.category, "vehicle");
  assert.ok(!city.creations.some((item) => item.id.startsWith("rainy-horse-")));
  assert.equal(city.villagers.length, 80);
  assert.equal(new Set(city.villagers.map((item) => item.id)).size, 80);
  for (const pedestrian of city.villagers) {
    assert.ok(pedestrian.stops.length >= 4);
    assert.ok(pedestrian.stops.every(([x, z]) => getIslandInlandMargin(x, z) > 10));
  }
});

it("upgrades a saved heritage world and serves city avenues, custom builds and pedestrians together", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "boro-city-test-"));
  try {
    const persistPath = path.join(dir, "world.json");
    const heritage = buildHeritageSeedWorld();
    const custom = { ...heritage.creations[0], id: "custom-building", isSeed: false, x: 115, z: 18 };
    const communityVillager = { ...heritage.villagers[0], id: "villager-aabb1234" };
    fs.writeFileSync(persistPath, JSON.stringify({
      ...heritage,
      creations: [...heritage.creations, custom],
      villagers: [...heritage.villagers, communityVillager],
    }));
    const store = new WorldStore({ getEnv: () => ({}), onBroadcast() {}, persistPath });
    const city = store.getWorldSnapshot("", "");
    assert.equal(city.creations.find((item) => item.id === RAINY_LANDMARK_IDS.homeGer)?.architecture, "urban");
    assert.ok(city.creations.some((item) => item.id === custom.id));
    assert.equal(city.paths.filter((item) => item.id.startsWith("ub-grid-")).length, UB_STREETS.length);
    assert.ok(!city.paths.some((item) => item.id === "rainy-kharkhorum-avenue"));
    assert.equal(city.paths.filter((item) => item.id.startsWith("ub-walkway-")).length, 10);
    assert.equal(city.villagers.length, 81);
    assert.ok(city.villagers.some((item) => item.id === communityVillager.id));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

it("labels the movie venue and opens Telegram with the selected IT service", () => {
  const movie = getProjectById("rainy-movie");
  assert.equal(movie?.creationId, "rainy-proj-rainy-movie");
  assert.equal(getCityProjectProfile(movie.id)?.building.mn, "Кино төв");
  assert.ok(filterProjectsByDistrict("all", "кино төв").some((project) => project.id === movie.id));
  for (const service of IT_SUPPORT_OPTIONS) {
    const destination = new URL(getSupportTelegramLink(service.mn));
    assert.equal(destination.origin, "https://t.me");
    assert.equal(destination.pathname, "/boroobro");
    assert.ok(destination.searchParams.get("text")?.includes(service.mn));
  }
});

it("opens both apartment doors and clears their collision bounds", () => {
  const room = buildCityRoom({ id: "rainy-proj-rainy-movie", name: "KINOMON", blueprint: {} });
  try {
    assert.equal(room.theme, "city_room");
    assert.equal(room.hotspots.length, 3);
    const exhibit = room.hotspots.find(item => item.id === "portfolio-exhibit");
    assert.ok(exhibit && "label" in exhibit && exhibit.label?.startsWith("KINOMON"));
    const doors = room.hotspots.filter(item => item.id.endsWith("-door"));
    assert.equal(doors.length, 2);
    for (const door of doors) {
      assert.match(door.getLabel?.() ?? "", /Орох/);
      door.onTrigger?.();
      assert.match(door.getLabel?.() ?? "", /Хаах/);
    }
    assert.equal(room.boxObstacles.filter((obstacle) => obstacle.inactive).length, 2);
  } finally {
    room.dispose();
  }
});

it("furnishes the repair center and movie theater with different room programs", () => {
  const repair = buildCityRoom({ id: "rainy-proj-itsupport", name: "IT", blueprint: {} });
  const movie = buildCityRoom({ id: "rainy-proj-rainy-movie", name: "KINOMON", blueprint: {} });
  try {
    assert.match(repair.hotspots.find(h => h.id === "office-door")?.getLabel?.() ?? "", /Засварын өрөө/);
    assert.match(movie.hotspots.find(h => h.id === "office-door")?.getLabel?.() ?? "", /Кино танхим/);
    assert.notEqual(repair.boxObstacles.length, movie.boxObstacles.length);
  } finally {
    repair.dispose();
    movie.dispose();
  }
});

it("lists all five new repos and keeps KINOMON on its reserved lot", () => {
  const additions = ["songuuli", "RAINY-EXPLAIN", "Rainy-Monitor", "Ub-delivery-simulator", "Rainy-api-hub"];
  assert.deepEqual(RAINY_PROJECTS.slice(55).map(p => p.repoName), additions);
  assert.equal(RAINY_PROJECTS[54].repoName, "Rainy_movie");
  assert.equal(new Set(RAINY_PROJECTS.map(p => p.index)).size, RAINY_PROJECTS.length);
  for (const p of RAINY_PROJECTS.slice(55)) {
    assert.ok(filterProjectsByDistrict("all", p.repoName).includes(p));
    const room = buildCityRoom({ id: p.creationId, name: p.title, blueprint: {} });
    try {
      assert.equal(room.hotspots.filter(h => h.id.endsWith("-door")).length, 2);
      assert.ok(room.hotspots.some(h => h.id === "portfolio-exhibit" && h.label?.includes(p.title)));
    } finally { room.dispose(); }
  }
});

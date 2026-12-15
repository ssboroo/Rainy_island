import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isCreationAllowedOnIsland } from "./content_policy";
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
  getRainyStationPosition,
  safePublicUrl,
} from "./rainy_portfolio_data";
import { buildRainySeedWorld } from "./rainy_world_seed";
import { getIslandInlandMargin } from "./town_planner";

describe("RAINY portfolio catalog & bilingual metadata", () => {
  it("contains all 16 RAINY projects with complete MN/EN copy and unique IDs", () => {
    assert.equal(RAINY_PROJECTS.length, 16);

    const ids = new Set<string>();
    const creationIds = new Set<string>();

    for (const p of RAINY_PROJECTS) {
      assert.ok(p.id.length > 0);
      assert.ok(!ids.has(p.id), `Duplicate project id: ${p.id}`);
      ids.add(p.id);

      assert.ok(!creationIds.has(p.creationId), `Duplicate creationId: ${p.creationId}`);
      creationIds.add(p.creationId);

      assert.ok(p.title.length > 0);
      assert.ok(p.stationName.mn.length > 0);
      assert.ok(p.stationName.en.length > 0);
      assert.ok(p.summary.mn.length > 10);
      assert.ok(p.summary.en.length > 10);
      assert.equal(p.features.mn.length, 3);
      assert.equal(p.features.en.length, 3);
      assert.ok(p.status.mn.length > 0);
      assert.ok(p.status.en.length > 0);

      // Lookup helpers match
      assert.equal(getProjectById(p.id)?.id, p.id);
      assert.equal(getProjectByCreationId(p.creationId)?.id, p.id);

      // Station coordinates sit comfortably inland on the island plateau
      assert.ok(
        getIslandInlandMargin(p.x, p.z) > 10,
        `Project ${p.id} at (${p.x}, ${p.z}) is too close to the coast`
      );
    }
  });

  it("arranges the 16 project stations into 2 non-overlapping concentric rings", () => {
    const inner = RAINY_PROJECTS.filter((p) => p.ring === 0);
    const outer = RAINY_PROJECTS.filter((p) => p.ring === 1);
    assert.equal(inner.length, 8);
    assert.equal(outer.length, 8);

    // Every pair of project stations keeps generous clearance (> 10 world units)
    for (let i = 0; i < RAINY_PROJECTS.length; i++) {
      for (let j = i + 1; j < RAINY_PROJECTS.length; j++) {
        const a = RAINY_PROJECTS[i];
        const b = RAINY_PROJECTS[j];
        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        assert.ok(
          dist > 10,
          `Stations ${a.id} and ${b.id} are too close (${dist.toFixed(2)})`
        );
      }
    }

    // Ring helper returns expected radius
    const pos0 = getRainyStationPosition(0);
    const pos8 = getRainyStationPosition(8);
    assert.equal(pos0.ring, 0);
    assert.equal(pos8.ring, 1);
    assert.ok(Math.abs(Math.hypot(pos0.x, pos0.z) - 28.5) < 0.1);
    assert.ok(Math.abs(Math.hypot(pos8.x, pos8.z) - 50.5) < 0.1);
  });

  it("filters projects cleanly by kind (all: 16, web: 11, software: 5)", () => {
    assert.equal(filterProjectsByKind("all").length, 16);
    assert.equal(filterProjectsByKind("web").length, 11);
    assert.equal(filterProjectsByKind("software").length, 5);
  });

  it("enforces safePublicUrl() rules (HTTPS only, never GitHub)", () => {
    assert.equal(safePublicUrl("https://voice.rainy.studio/"), "https://voice.rainy.studio/");
    assert.equal(safePublicUrl("https://rainy.studio/"), "https://rainy.studio/");
    assert.equal(
      safePublicUrl("https://auto-boost-mongolia.vercel.app/"),
      "https://auto-boost-mongolia.vercel.app/"
    );

    // Rejected URLs
    assert.equal(safePublicUrl("https://github.com/ssboroo/Rainy-portfolio"), null);
    assert.equal(safePublicUrl("https://raw.githubusercontent.com/ssboroo/Rainy-portfolio/main/README.md"), null);
    assert.equal(safePublicUrl("http://rainy.studio/"), null);
    assert.equal(safePublicUrl("javascript:alert(1)"), null);
    assert.equal(safePublicUrl("https://user:pass@rainy.studio/"), null);
    assert.equal(safePublicUrl(""), null);
    assert.equal(safePublicUrl(undefined), null);

    // Every project with a website has a verified safe non-GitHub URL
    const liveProjects = RAINY_PROJECTS.filter((p) => Boolean(p.website));
    assert.equal(liveProjects.length, 5);
    for (const p of liveProjects) {
      assert.ok(safePublicUrl(p.website), `Invalid website on ${p.id}`);
    }
  });

  it("provides 6 heritage notes backed by verified non-GitHub HTTPS sources and matching i18n keys", () => {
    assert.equal(RAINY_HERITAGE_NOTES.length, 6);
    assert.equal(RAINY_HERITAGE_SOURCES.length, 6);

    for (const src of RAINY_HERITAGE_SOURCES) {
      assert.ok(safePublicUrl(src.url), `Heritage source URL invalid: ${src.url}`);
    }

    for (const note of RAINY_HERITAGE_NOTES) {
      assert.ok(note.title.mn.length > 0 && note.title.en.length > 0);
      assert.ok(note.text.mn.length > 10 && note.text.en.length > 10);
      assert.ok(
        note.sourceIndex >= 0 && note.sourceIndex < RAINY_HERITAGE_SOURCES.length,
        `Out-of-bounds sourceIndex ${note.sourceIndex}`
      );
    }

    assert.equal(RAINY_PROFILE.email, "business@rainy.studio");
    assert.ok(safePublicUrl(RAINY_PROFILE.telegram));

    // MN and EN dictionaries share identical key sets
    const mnKeys = Object.keys(RAINY_I18N.mn).sort();
    const enKeys = Object.keys(RAINY_I18N.en).sort();
    assert.deepEqual(mnKeys, enKeys);
  });
});

describe("RAINY Mongolian steppe voxel island seed", () => {
  it("builds Central Grand Ger, all 16 project gers, landmarks, wildlife, paths, and villagers", () => {
    const seed = buildRainySeedWorld();

    const byId = new Map(seed.creations.map((c) => [c.id, c]));

    // Core landmarks present at expected camp coordinates
    const homeGer = byId.get(RAINY_LANDMARK_IDS.homeGer);
    const mailbox = byId.get(RAINY_LANDMARK_IDS.mailbox);
    const ovoo = byId.get(RAINY_LANDMARK_IDS.ovoo);

    assert.ok(homeGer, "Central Grand Ger missing");
    assert.ok(mailbox, "Camp Mailbox missing");
    assert.ok(ovoo, "Steppe Ovoo missing");
    assert.equal(homeGer.x, RAINY_CAMP_COORDS.homeGer.x);
    assert.equal(homeGer.z, RAINY_CAMP_COORDS.homeGer.z);

    // Every single one of the 16 projects has a corresponding 3D voxel ger
    for (const p of RAINY_PROJECTS) {
      const ger = byId.get(p.creationId);
      assert.ok(ger, `Missing voxel ger for project ${p.id}`);
      assert.equal(ger.x, p.x);
      assert.equal(ger.z, p.z);
      assert.ok(
        (ger.blueprint.parts?.length ?? 0) >= 1,
        `Project ger ${p.id} should have an animated rooftop emblem part`
      );
    }

    // Wildlife & scenic props
    assert.ok(byId.has("rainy-nomad-cart"));
    assert.ok(byId.has("rainy-horse-chestnut"));
    assert.ok(byId.has("rainy-horse-white"));
    assert.ok(byId.has("rainy-horse-bay"));
    assert.ok(byId.has("rainy-sheep-1"));
    assert.ok(byId.has("rainy-sheep-2"));
    assert.ok(byId.has("rainy-golden-eagle"));

    assert.ok(seed.paths.length >= 1);
    assert.ok(seed.terrainZones.length >= 6);
    assert.ok(seed.props.length >= 10);
    assert.ok(seed.villagers.length >= 5);

    // Pond stays well clear of every ger station
    const pond = seed.props.find((p) => p.id === "prop-steppe-pond");
    assert.ok(pond, "Steppe pond prop missing");
    for (const p of RAINY_PROJECTS) {
      const dist = Math.hypot(pond.x - p.x, pond.z - p.z);
      assert.ok(
        dist > 14,
        `Steppe pond too close to ${p.id} (${dist.toFixed(2)})`
      );
    }

    // Every creation passes island content policy and has valid grounded voxels
    for (const c of seed.creations) {
      assert.ok(
        isCreationAllowedOnIsland(c),
        `Seed creation blocked by content policy: ${c.id} (${c.name})`
      );
      const voxels = c.blueprint.stats?.voxels ?? 0;
      assert.ok(voxels > 0, `Creation ${c.id} produced 0 voxels`);
      assert.ok(
        getIslandInlandMargin(c.x, c.z) > 10,
        `Creation ${c.id} at (${c.x}, ${c.z}) is outside safe plateau`
      );
    }
  });
});

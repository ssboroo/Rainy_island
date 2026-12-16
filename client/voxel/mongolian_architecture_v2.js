import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  RAINY_LANDMARK_IDS,
  getProjectByCreationId,
} from "../../src/rainy_portfolio_data.ts";

/**
 * RAINY ISLAND V2 — COMPLETE MONGOLIAN IMPERIAL ARCHITECTURE LIBRARY
 *
 * Brand-new procedural Three.js architectural civilization containing 20 independent,
 * structurally distinct Mongolian Imperial architectural asset classes with real THREE.LOD
 * optimization, per-material geometry merging, orthogonal swept/gabled/domed roof grammars,
 * sky-bridges, rampart walls, corner watchtowers, courtyards, and extreme 7x–8x scale contrast:
 *
 *   1. gigantic_imperial_palace  (32m x 26m x 30.8m tall — dominates the entire island!)
 *   2. golden_khan_residence     (17m x 14m x 17.2m tall — gilded octagonal residence + twin domed wings)
 *   3. imperial_admin_complex    (16.6m x 13.2m x 16.8m tall — 3-story cantilevered crimson Yamen)
 *   4. knowledge_palace          (21m x 17m x 22.8m tall — colossal celestial dome + 3 radiating wings)
 *   5. observatory_tower         (12.5m base x 31.5m TALL — 5-deck astronomical tower + sky platform)
 *   6. imperial_academy          (21.5m x 18m x 20.2m tall — walled H-wing academy + central lantern)
 *   7. trading_palace            (21m x 17.5m x 18.5m tall — open market street + twin 3-story arcades + guild tower)
 *   8. stone_fortress            (20m x 17m x 18.8m tall — dark-granite ramparts + 4 corner towers + barbican)
 *   9. imperial_gate_complex     (22m wide x 18.5m tall — colossal 3-arch triumphal fortress gatehouse)
 *  10. tall_watchtower           (8.8m base x 23.8m TALL — 5-tier square frontier beacon watchtower)
 *  11. communication_tower       (11.5m base x 29.8m TALL — 5-tier acoustic bell spire + harmonic rings)
 *  12. creative_arts_palace      (19.5m x 15.8m x 19.5m tall — 3-pavilion theater + sky-bridged towers)
 *  13. engineering_complex       (16.8m x 10.6m x 20.0m tall — twin brass-dome spires + high sky-bridge)
 *  14. tech_headquarters         (17.6m x 14.6m x 15.4m tall — U-shaped multi-wing courtyard HQ)
 *  15. royal_library             (14.5m x 12m x 14.5m tall — stepped-pyramid scriptorium + rooftop dome)
 *  16. horse_relay_station       (5.4m x 4.6m x 4.2m tall — intimate single-story Örtöö horse relay)
 *  17. craftsman_complex         (13.5m x 16.5m tall foundry chimney down to 4.8m craft booths)
 *  18. ceremonial_hall           (13.2m x 10.8m x 12.8m tall — wide colonnaded assembly hall)
 *  19. courtyard_complex         (14m walled L-courtyard compound down to 4.8m steppe homesteads)
 *  20. cultural_monument         (5 sculpted Kharkhorum monuments: Warhorse, Stone Turtle, 9 Banners, Ovoo, Paiza)
 */

// ---------------- Shared Cached PBR Mongolian Architectural Materials ----------------

const SHARED_MATS = {
  feltWhite: new THREE.MeshStandardMaterial({ color: 0xf7f2e6, roughness: 0.85, metalness: 0.02 }),
  feltCream: new THREE.MeshStandardMaterial({ color: 0xebe1cc, roughness: 0.83, metalness: 0.02 }),
  plasterWarm: new THREE.MeshStandardMaterial({ color: 0xe6dac2, roughness: 0.8, metalness: 0.03 }),
  marble: new THREE.MeshStandardMaterial({ color: 0xded7c8, roughness: 0.6, metalness: 0.05 }),
  granite: new THREE.MeshStandardMaterial({ color: 0x9c968b, roughness: 0.88, metalness: 0.05 }),
  graniteLight: new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.82, metalness: 0.04 }),
  graniteDark: new THREE.MeshStandardMaterial({ color: 0x69645b, roughness: 0.9, metalness: 0.07 }),
  crimson: new THREE.MeshStandardMaterial({ color: 0xb82d24, roughness: 0.43, metalness: 0.09 }),
  crimsonDark: new THREE.MeshStandardMaterial({ color: 0x741c16, roughness: 0.56, metalness: 0.08 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x9b5f31, roughness: 0.74, metalness: 0.04 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x543017, roughness: 0.8, metalness: 0.05 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xf0b83a, roughness: 0.22, metalness: 0.84 }),
  bronze: new THREE.MeshStandardMaterial({ color: 0xb0803a, roughness: 0.32, metalness: 0.74 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x42474e, roughness: 0.5, metalness: 0.68 }),
  turquoise: new THREE.MeshStandardMaterial({ color: 0x198591, roughness: 0.35, metalness: 0.16 }),
  lapis: new THREE.MeshStandardMaterial({ color: 0x1f4c8f, roughness: 0.4, metalness: 0.14 }),
  emerald: new THREE.MeshStandardMaterial({ color: 0x207355, roughness: 0.42, metalness: 0.12 }),
  khadag: new THREE.MeshStandardMaterial({ color: 0x2777c4, roughness: 0.65, metalness: 0.04 }),
  saffron: new THREE.MeshStandardMaterial({ color: 0xd98722, roughness: 0.54, metalness: 0.08 }),
  plume: new THREE.MeshStandardMaterial({ color: 0xfaf7ef, roughness: 0.85, metalness: 0.02 }),
  hay: new THREE.MeshStandardMaterial({ color: 0xd6b052, roughness: 0.92, metalness: 0.0 }),
  smoke: new THREE.MeshStandardMaterial({
    color: 0xf4f7fa,
    roughness: 0.95,
    transparent: true,
    opacity: 0.52,
  }),
  glow: new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffb338,
    emissiveIntensity: 1.05,
    roughness: 0.22,
    metalness: 0.05,
  }),
  forgeGlow: new THREE.MeshStandardMaterial({
    color: 0xffb25e,
    emissive: 0xff5a1f,
    emissiveIntensity: 1.25,
    roughness: 0.24,
    metalness: 0.05,
  }),
  cyanGlow: new THREE.MeshStandardMaterial({
    color: 0xa2f8f0,
    emissive: 0x25c4cb,
    emissiveIntensity: 0.98,
    roughness: 0.2,
    metalness: 0.05,
  }),
  aoInner: new THREE.MeshBasicMaterial({
    color: 0x1d3422,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
  }),
  aoOuter: new THREE.MeshBasicMaterial({
    color: 0x1d3422,
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
  }),
};

const dynamicMatCache = new Map();
function getAccentMaterial(hex, roughness = 0.38, metalness = 0.12) {
  const key = `${hex}|${roughness}|${metalness}`;
  let mat = dynamicMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex || "#215a9c"),
      roughness,
      metalness,
    });
    dynamicMatCache.set(key, mat);
  }
  return mat;
}

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();

function toMergeable(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.normal) g.computeVertexNormals();
  for (const name of Object.keys(g.attributes)) {
    if (name !== "position" && name !== "normal") {
      g.deleteAttribute(name);
    }
  }
  return g;
}

// ---------------- V2 Procedural Geometry Composer ----------------

class V2ArchComposer {
  constructor(paletteOverrides = {}) {
    this.buckets = new Map();
    this.materials = { ...SHARED_MATS, ...paletteOverrides };
    this.maxY = 2.0;
    this.maxR = 1.6;
    this.minX = 0;
    this.maxX = 0;
    this.minZ = 0;
    this.maxZ = 0;
  }

  _resolveMat(keyOrMat) {
    if (typeof keyOrMat === "string") {
      return this.materials[keyOrMat] || SHARED_MATS.feltWhite;
    }
    return keyOrMat || SHARED_MATS.feltWhite;
  }

  addGeo(geo, matKey, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const clean = toMergeable(geo);
    _pos.set(x, y, z);
    _euler.set(rx, ry, rz, "YXZ");
    _quat.setFromEuler(_euler);
    _scale.set(sx, sy, sz);
    _mat4.compose(_pos, _quat, _scale);
    clean.applyMatrix4(_mat4);

    clean.computeBoundingBox();
    if (clean.boundingBox) {
      const bb = clean.boundingBox;
      if (bb.max.y > this.maxY) this.maxY = bb.max.y;
      if (bb.min.x < this.minX) this.minX = bb.min.x;
      if (bb.max.x > this.maxX) this.maxX = bb.max.x;
      if (bb.min.z < this.minZ) this.minZ = bb.min.z;
      if (bb.max.z > this.maxZ) this.maxZ = bb.max.z;
      const rCorner = Math.max(
        Math.hypot(bb.min.x, bb.min.z),
        Math.hypot(bb.max.x, bb.min.z),
        Math.hypot(bb.min.x, bb.max.z),
        Math.hypot(bb.max.x, bb.max.z),
      );
      if (rCorner > this.maxR) this.maxR = rCorner;
    }

    const mat = this._resolveMat(matKey);
    let list = this.buckets.get(mat);
    if (!list) {
      list = [];
      this.buckets.set(mat, list);
    }
    list.push(clean);
  }

  box(w, h, d, matKey, x = 0, yBase = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.addGeo(new THREE.BoxGeometry(w, h, d), matKey, x, yBase + h * 0.5, z, rx, ry, rz);
  }

  cyl(rTop, rBottom, h, segs, matKey, x = 0, yBase = 0, z = 0, ry = 0) {
    this.addGeo(new THREE.CylinderGeometry(rTop, rBottom, h, segs), matKey, x, yBase + h * 0.5, z, 0, ry, 0);
  }

  sphere(r, wSeg, hSeg, matKey, x = 0, yCenter = 0, z = 0, sx = 1, sy = 1, sz = 1) {
    this.addGeo(new THREE.SphereGeometry(r, wSeg, hSeg), matKey, x, yCenter, z, 0, 0, 0, sx, sy, sz);
  }

  torus(r, tube, rSeg, tSeg, matKey, x = 0, yCenter = 0, z = 0, rx = Math.PI * 0.5, ry = 0, rz = 0) {
    this.addGeo(new THREE.TorusGeometry(r, tube, rSeg, tSeg), matKey, x, yCenter, z, rx, ry, rz);
  }

  /**
   * Non-shearing orthogonal sweeping concave Mongolian roof via LatheGeometry!
   * Rotates the raw polygon into axis-aligned orientation FIRST, then scales (sx, 1, sz)
   * cleanly so 4-sided rectangular roofs NEVER shear into diamonds/kites!
   */
  sweptRoof({
    rBottom,
    rTop = 0.25,
    height,
    sides = 8,
    matKey = "roofAccent",
    trimMatKey = "gold",
    x = 0,
    yBase = 0,
    z = 0,
    ry = 0,
    sx = 1,
    sz = 1,
    upcurl = 0.28,
  }) {
    const pts = [];
    const steps = 6;
    pts.push(new THREE.Vector2(Math.max(0.05, rBottom * 0.88), -0.06));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = rBottom * Math.pow(1 - t, 0.82) + rTop * t;
      const y = height * Math.pow(t, 1.38) + upcurl * Math.pow(1 - t, 2.4);
      pts.push(new THREE.Vector2(Math.max(0.04, r), y));
    }
    pts.push(new THREE.Vector2(0.03, height));

    const roofGeo = new THREE.LatheGeometry(pts, sides);
    if (ry) roofGeo.rotateY(ry);
    if (sx !== 1 || sz !== 1) roofGeo.scale(sx, 1, sz);
    this.addGeo(roofGeo, matKey, x, yBase, z);

    // Matching non-sheared golden upturned eave rim
    const eaveGeo = new THREE.TorusGeometry(rBottom * 0.99, Math.max(0.08, rBottom * 0.03), 5, sides);
    eaveGeo.rotateX(Math.PI * 0.5);
    if (ry) eaveGeo.rotateY(ry);
    if (sx !== 1 || sz !== 1) eaveGeo.scale(sx, 1, sz);
    this.addGeo(eaveGeo, trimMatKey, x, yBase + upcurl * 0.9, z);

    // Upturned corner horns matching exact post-rotation + post-scale corners
    const hornCount = Math.min(sides, 8);
    const hornSize = Math.max(0.14, Math.min(0.34, rBottom * 0.052));
    for (let i = 0; i < hornCount; i++) {
      const a = ry + (i / hornCount) * Math.PI * 2;
      const hx = x + Math.sin(a) * rBottom * 0.99 * sx;
      const hz = z + Math.cos(a) * rBottom * 0.99 * sz;
      const outwardAngle = Math.atan2(hx - x, hz - z);
      this.addGeo(
        new THREE.ConeGeometry(hornSize * 0.55, hornSize * 1.9, 5),
        trimMatKey,
        hx,
        yBase + upcurl + hornSize * 0.65,
        hz,
        0,
        outwardAngle,
        -0.26,
      );
    }
  }

  /**
   * Pitched Mongolian saddle-and-hip gable roof with flared upturned eaves & dragon-horn ridge.
   */
  gableRoof({
    width,
    depth,
    height,
    matKey = "roofAccent",
    trimMatKey = "gold",
    x = 0,
    yBase = 0,
    z = 0,
    ry = 0,
  }) {
    const hw = width * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw * 1.12, 0.14);
    shape.quadraticCurveTo(-hw * 0.5, height * 0.34, 0, height);
    shape.quadraticCurveTo(hw * 0.5, height * 0.34, hw * 1.12, 0.14);
    shape.lineTo(hw * 1.0, -0.06);
    shape.lineTo(-hw * 1.0, -0.06);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth * 0.5);
    this.addGeo(geo, matKey, x, yBase, z, 0, ry, 0);

    const rThick = Math.max(0.15, height * 0.1);
    this.box(rThick * 1.25, rThick, depth + 0.55, trimMatKey, x, yBase + height - 0.04, z, ry);
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    for (const end of [-1, 1]) {
      const oz = end * (depth * 0.5 + 0.22);
      this.addGeo(
        new THREE.ConeGeometry(rThick * 0.85, rThick * 2.5, 5),
        trimMatKey,
        x + sin * oz,
        yBase + height + rThick * 1.1,
        z + cos * oz,
        end * 0.25,
        ry,
        0,
      );
    }
  }

  /**
   * Eternal Sky ribbed celestial dome with golden meridian ribs.
   */
  ribbedDome({
    radius,
    height,
    matKey = "feltWhite",
    ribMatKey = "gold",
    x = 0,
    yBase = 0,
    z = 0,
    ribs = 10,
  }) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const theta = t * Math.PI * 0.5;
      pts.push(new THREE.Vector2(Math.max(0.05, Math.cos(theta) * radius), Math.sin(theta) * height));
    }
    this.addGeo(new THREE.LatheGeometry(pts, 20), matKey, x, yBase, z);
    this.torus(radius * 1.02, Math.max(0.09, radius * 0.036), 6, 20, ribMatKey, x, yBase + 0.08, z);

    for (let i = 0; i < ribs; i++) {
      const a = (i / ribs) * Math.PI * 2;
      const ribGeo = new THREE.TorusGeometry(radius * 1.01, Math.max(0.055, radius * 0.022), 5, 12, Math.PI * 0.5);
      this.addGeo(ribGeo, ribMatKey, x, yBase, z, 0, a, 0, 1, height / radius, 1);
    }
  }

  /**
   * Elevated crimson-and-gold covered Mongolian Sky-Bridge connecting palace wings or twin towers.
   */
  skyBridge({ x1, z1, x2, z2, yFloor, width = 1.85, height = 2.1, roofMat = "turquoise" }) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;
    const ry = Math.atan2(dx, dz);

    this.box(width, 0.3, len, "graniteLight", cx, yFloor, cz, ry);
    this.box(width + 0.16, 0.15, len, "gold", cx, yFloor + 0.28, cz, ry);
    const posts = Math.max(2, Math.round(len / 1.5));
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    for (let i = 0; i <= posts; i++) {
      const t = i / posts - 0.5;
      const along = t * (len - 0.4);
      for (const side of [-1, 1]) {
        const lat = side * (width * 0.44);
        const px = cx + sin * along + cos * lat;
        const pz = cz + cos * along - sin * lat;
        this.cyl(0.085, 0.095, height, 6, "crimson", px, yFloor + 0.28, pz);
      }
    }
    this.gableRoof({
      width: width + 0.6,
      depth: len + 0.38,
      height: 0.9,
      matKey: roofMat,
      trimMatKey: "gold",
      x: cx,
      yBase: yFloor + height + 0.26,
      z: cz,
      ry,
    });
  }

  /**
   * Secondary corner watchtower module for citadels, palaces, fortresses & gates.
   */
  watchtower({ x, z, yBase = 0, width = 2.8, baseH = 3.2, upperH = 3.2, roofMat = "turquoise", glowMat = "glow" }) {
    this.box(width * 1.1, baseH, width * 1.1, "graniteDark", x, yBase, z);
    this.box(width * 0.95, upperH, width * 0.95, "feltWhite", x, yBase + baseH, z);
    this.box(width * 1.16, 0.34, width * 1.16, "crimson", x, yBase + baseH + upperH - 0.2, z);
    this.box(width * 1.2, 0.14, width * 1.2, "gold", x, yBase + baseH + upperH + 0.12, z);
    this.box(width * 0.32, upperH * 0.42, width * 0.99, glowMat, x, yBase + baseH + upperH * 0.28, z);
    this.box(width * 0.99, upperH * 0.42, width * 0.32, glowMat, x, yBase + baseH + upperH * 0.28, z);
    const roofY = yBase + baseH + upperH + 0.22;
    this.sweptRoof({
      rBottom: width * 0.96,
      rTop: 0.22,
      height: width * 0.64,
      sides: 4,
      matKey: roofMat,
      trimMatKey: "gold",
      x,
      yBase: roofY,
      z,
      ry: Math.PI / 4,
      upcurl: 0.28,
    });
    this.goldenFinial(x, roofY + width * 0.62, z, Math.max(0.6, width * 0.28));
  }

  /**
   * Secondary Mongolian Royal Ceremonial Felt Tent (only used inside Palace inner court or small nomadic/relay sites).
   */
  royalGer({
    radius = 2.3,
    wallH = 1.9,
    roofH = 1.4,
    x = 0,
    yBase = 0,
    z = 0,
    doorYaw = 0,
    bandMatKey = "crimson",
    trimMatKey = "turquoise",
    roofMatKey = "feltCream",
  }) {
    this.cyl(radius * 1.08, radius * 1.12, 0.26, 16, "granite", x, yBase, z);
    const y0 = yBase + 0.26;
    this.cyl(radius, radius * 1.02, wallH, 16, "feltWhite", x, y0, z);
    this.torus(radius * 1.015, 0.075, 5, 16, bandMatKey, x, y0 + wallH * 0.34, z);
    this.torus(radius * 1.015, 0.075, 5, 16, trimMatKey, x, y0 + wallH * 0.72, z);
    this.torus(radius * 1.03, 0.065, 5, 16, "gold", x, y0 + wallH - 0.04, z);
    this.cyl(radius * 0.3, radius * 1.08, roofH, 16, roofMatKey, x, y0 + wallH, z);
    this.torus(radius * 0.72, 0.06, 5, 16, bandMatKey, x, y0 + wallH + roofH * 0.45, z);
    this.torus(radius * 0.34, 0.095, 6, 14, "crimson", x, y0 + wallH + roofH + 0.05, z);
    this.box(radius * 0.62, 0.09, 0.09, "gold", x, y0 + wallH + roofH + 0.06, z, 0);
    this.box(0.09, 0.09, radius * 0.62, "gold", x, y0 + wallH + roofH + 0.06, z, 0);
    this.sphere(radius * 0.14, 7, 6, "glow", x, y0 + wallH + roofH + 0.2, z);

    const dx = x + Math.sin(doorYaw) * (radius * 0.96);
    const dz = z + Math.cos(doorYaw) * (radius * 0.96);
    this.box(radius * 0.56, wallH * 0.86, 0.32, "crimsonDark", dx, y0, dz, doorYaw);
    this.box(radius * 0.42, wallH * 0.76, 0.38, "crimson", dx, y0 + 0.05, dz, doorYaw);
    this.box(radius * 0.68, 0.14, 0.44, "gold", dx, y0 + wallH * 0.86, dz, doorYaw);
  }

  /**
   * Crenellated granite fortress/compound perimeter wall segment with merlons.
   */
  rampartWall(x1, z1, x2, z2, yBase = 0, height = 3.2, thickness = 0.95) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.3) return;
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;
    const ry = Math.atan2(dx, dz);
    this.box(thickness, height, len, "granite", cx, yBase, cz, ry);
    this.box(thickness + 0.16, 0.22, len, "graniteLight", cx, yBase + height - 0.1, cz, ry);
    // Battlement merlons
    const count = Math.max(2, Math.floor(len / 1.4));
    const sin = Math.sin(ry);
    const cos = Math.cos(ry);
    for (let i = 0; i < count; i++) {
      const along = ((i + 0.5) / count - 0.5) * (len - 0.7);
      this.box(
        thickness * 0.85,
        0.58,
        0.62,
        "graniteDark",
        cx + sin * along,
        yBase + height + 0.1,
        cz + cos * along,
        ry,
      );
    }
  }

  goldenFinial(x, yBase, z, scale = 1.0) {
    this.cyl(0.24 * scale, 0.48 * scale, 0.46 * scale, 8, "gold", x, yBase, z);
    this.sphere(0.34 * scale, 8, 6, "gold", x, yBase + 0.66 * scale, z);
    this.torus(0.45 * scale, 0.075 * scale, 6, 12, "gold", x, yBase + 1.22 * scale, z, 0, 0, 0);
    this.cyl(0.03 * scale, 0.17 * scale, 1.0 * scale, 8, "gold", x, yBase + 1.54 * scale, z);
  }

  stairs(width, height, depth, x, yBase, z, ry = 0, steps = 6) {
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    for (let i = 0; i < steps; i++) {
      const sh = (height / steps) * (steps - i);
      const sd = depth / steps;
      const offset = -depth * 0.5 + sd * (i + 0.5);
      this.box(width, sh, sd + 0.06, "graniteLight", x + sin * offset, yBase, z + cos * offset, ry);
    }
    for (const side of [-1, 1]) {
      const lx = side * (width * 0.5 + 0.2);
      this.box(0.32, height * 0.76, depth + 0.16, "granite", x + cos * lx, yBase, z - sin * lx, ry);
    }
  }

  brazier(x, yBase, z, scale = 1.0) {
    this.box(0.72 * scale, 0.78 * scale, 0.72 * scale, "graniteDark", x, yBase, z);
    this.cyl(0.46 * scale, 0.26 * scale, 0.42 * scale, 8, "bronze", x, yBase + 0.78 * scale, z);
    this.sphere(0.3 * scale, 7, 6, "forgeGlow", x, yBase + 1.34 * scale, z, 1, 1.38, 1);
  }

  pillarRing(count, radius, yBase, height, x = 0, z = 0, phase = 0, pillarMat = "crimson", thickness = 1.0) {
    for (let i = 0; i < count; i++) {
      const a = phase + (i / count) * Math.PI * 2;
      const px = x + Math.sin(a) * radius;
      const pz = z + Math.cos(a) * radius;
      this.cyl(0.23 * thickness, 0.28 * thickness, 0.26, 8, "graniteLight", px, yBase, pz);
      this.cyl(0.18 * thickness, 0.2 * thickness, height - 0.46, 8, pillarMat, px, yBase + 0.26, pz);
      this.box(0.44 * thickness, 0.22, 0.44 * thickness, "gold", px, yBase + height - 0.2, pz, a);
    }
  }

  /**
   * Builds per-material merged meshes + soft ground AO + optional THREE.LOD distant silhouette proxy!
   */
  finalize(creationId, { enableLOD = false, proxyRoofMat = "crimson" } = {}) {
    const root = new THREE.Group();
    root.userData.creationId = creationId;
    const disposables = [];

    const hiDetail = new THREE.Group();
    hiDetail.userData.creationId = creationId;

    for (const [mat, geoList] of this.buckets.entries()) {
      if (!geoList.length) continue;
      const merged = geoList.length === 1 ? geoList[0] : mergeGeometries(geoList, false);
      if (geoList.length > 1) {
        for (const g of geoList) g.dispose();
      }
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = mat !== SHARED_MATS.smoke;
      mesh.receiveShadow = true;
      mesh.userData.creationId = creationId;
      hiDetail.add(mesh);
      disposables.push(merged);
    }

    // Soft two-ring ground AO disk
    const aoR = Math.max(2.0, this.maxR * 1.02);
    const outerGeo = new THREE.CircleGeometry(aoR, 28);
    outerGeo.rotateX(-Math.PI / 2);
    const outerMesh = new THREE.Mesh(outerGeo, SHARED_MATS.aoOuter);
    outerMesh.position.y = 0.024;
    outerMesh.renderOrder = 1;
    outerMesh.userData.creationId = creationId;
    hiDetail.add(outerMesh);
    disposables.push(outerGeo);

    const innerGeo = new THREE.CircleGeometry(aoR * 0.8, 28);
    innerGeo.rotateX(-Math.PI / 2);
    const innerMesh = new THREE.Mesh(innerGeo, SHARED_MATS.aoInner);
    innerMesh.position.y = 0.03;
    innerMesh.renderOrder = 2;
    innerMesh.userData.creationId = creationId;
    hiDetail.add(innerMesh);
    disposables.push(innerGeo);

    if (enableLOD) {
      const lod = new THREE.LOD();
      lod.userData.creationId = creationId;
      lod.addLevel(hiDetail, 0);

      // Streamlined Low-Poly Distance Silhouette Proxy (Level 1 @ 900m+ effective ortho distance)
      const proxyGroup = new THREE.Group();
      proxyGroup.userData.creationId = creationId;
      const w = Math.max(4, this.maxX - this.minX);
      const d = Math.max(4, this.maxZ - this.minZ);
      const h = Math.max(4, this.maxY);

      const plinthGeo = new THREE.BoxGeometry(w * 0.9, Math.max(0.8, h * 0.1), d * 0.9);
      const plinthMesh = new THREE.Mesh(plinthGeo, SHARED_MATS.granite);
      plinthMesh.position.y = Math.max(0.4, h * 0.05);
      plinthMesh.userData.creationId = creationId;
      proxyGroup.add(plinthMesh);
      disposables.push(plinthGeo);

      const baseGeo = new THREE.BoxGeometry(w * 0.72, h * 0.44, d * 0.72);
      const baseMesh = new THREE.Mesh(baseGeo, SHARED_MATS.feltWhite);
      baseMesh.position.y = h * 0.32;
      baseMesh.userData.creationId = creationId;
      proxyGroup.add(baseMesh);
      disposables.push(baseGeo);

      const friezeGeo = new THREE.BoxGeometry(w * 0.76, Math.max(0.5, h * 0.06), d * 0.76);
      const friezeMesh = new THREE.Mesh(friezeGeo, SHARED_MATS.crimson);
      friezeMesh.position.y = h * 0.56;
      friezeMesh.userData.creationId = creationId;
      proxyGroup.add(friezeMesh);
      disposables.push(friezeGeo);

      const capGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.44, h * 0.4, 8);
      const capMesh = new THREE.Mesh(capGeo, this._resolveMat(proxyRoofMat));
      capMesh.position.y = h * 0.78;
      capMesh.userData.creationId = creationId;
      proxyGroup.add(capMesh);
      disposables.push(capGeo);

      lod.addLevel(proxyGroup, 900);
      root.add(lod);
      root.userData.hasLOD = true;
    } else {
      root.add(hiDetail);
      root.userData.hasLOD = false;
    }

    return { group: root, disposables, topY: this.maxY, maxR: this.maxR };
  }
}

// ---------------- Animated Authentic Mongolian Banners & Rooftop Crests ----------------

function addSwayingBanner(parentGroup, animators, disposables, {
  x,
  yBase,
  z,
  poleH = 5.8,
  bannerMat = SHARED_MATS.plume,
  trimMat = SHARED_MATS.crimson,
  phase = 0,
  creationId,
}) {
  const poleGeo = new THREE.CylinderGeometry(0.065, 0.095, poleH, 6);
  const pole = new THREE.Mesh(poleGeo, SHARED_MATS.woodDark);
  pole.position.set(x, yBase + poleH * 0.5, z);
  pole.castShadow = true;
  pole.userData.creationId = creationId;
  parentGroup.add(pole);
  disposables.push(poleGeo);

  const tipGeo = new THREE.ConeGeometry(0.11, 0.62, 6);
  const tip = new THREE.Mesh(tipGeo, SHARED_MATS.gold);
  tip.position.set(x, yBase + poleH + 0.3, z);
  tip.userData.creationId = creationId;
  parentGroup.add(tip);
  disposables.push(tipGeo);

  const prongGeo = new THREE.TorusGeometry(0.22, 0.045, 6, 10, Math.PI);
  const prong = new THREE.Mesh(prongGeo, SHARED_MATS.gold);
  prong.position.set(x, yBase + poleH + 0.16, z);
  prong.rotation.z = Math.PI;
  prong.userData.creationId = creationId;
  parentGroup.add(prong);
  disposables.push(prongGeo);

  const pivot = new THREE.Group();
  pivot.position.set(x, yBase + poleH - 0.08, z);

  const collarGeo = new THREE.CylinderGeometry(0.34, 0.28, 0.16, 12);
  const collar = new THREE.Mesh(collarGeo, trimMat);
  collar.position.set(0, -0.08, 0);
  collar.userData.creationId = creationId;
  pivot.add(collar);
  disposables.push(collarGeo);

  const plumePts = [
    new THREE.Vector2(0.06, 0.0),
    new THREE.Vector2(0.42, 0.08),
    new THREE.Vector2(0.46, 0.38),
    new THREE.Vector2(0.38, 0.78),
    new THREE.Vector2(0.29, 1.22),
    new THREE.Vector2(0.2, 1.48),
  ];
  const clothGeo = new THREE.LatheGeometry(plumePts, 10);
  const cloth = new THREE.Mesh(clothGeo, bannerMat);
  cloth.position.set(0, -1.58, 0);
  cloth.castShadow = true;
  cloth.userData.creationId = creationId;
  pivot.add(cloth);
  disposables.push(clothGeo);

  parentGroup.add(pivot);
  animators.push((t) => {
    pivot.rotation.z = Math.sin(t * 2.1 + phase) * 0.14;
    pivot.rotation.x = Math.cos(t * 1.5 + phase) * 0.07;
  });
}

function addAnimatedProjectEmblem(parentGroup, animators, disposables, {
  emblem,
  y,
  accentHex,
  creationId,
  phase = 0,
  scale = 1.0,
}) {
  const pivot = new THREE.Group();
  pivot.position.set(0, y, 0);
  pivot.scale.setScalar(scale);
  const accentMat = getAccentMaterial(accentHex, 0.3, 0.25);

  const addPart = (geo, mat, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.userData.creationId = creationId;
    pivot.add(m);
    disposables.push(geo);
    return m;
  };

  if (emblem === "neural" || emblem === "crystal" || emblem === "satellite") {
    addPart(new THREE.OctahedronGeometry(0.48, 0), SHARED_MATS.cyanGlow, 0, 0.56, 0);
    addPart(new THREE.TorusGeometry(0.82, 0.08, 6, 18), SHARED_MATS.gold, 0, 0.56, 0, 0.5, 0, 0);
    addPart(new THREE.TorusGeometry(0.82, 0.08, 6, 18), accentMat, 0, 0.56, 0, -0.5, 1.0, 0);
  } else if (emblem === "microphone" || emblem === "signal" || emblem === "radar") {
    addPart(new THREE.CylinderGeometry(0.32, 0.32, 0.76, 10), accentMat, 0, 0.52, 0);
    addPart(new THREE.TorusGeometry(0.62, 0.075, 6, 14), SHARED_MATS.gold, 0, 0.52, 0, Math.PI * 0.5, 0, 0);
    addPart(new THREE.TorusGeometry(0.86, 0.06, 6, 14), SHARED_MATS.glow, 0, 0.92, 0, Math.PI * 0.5, 0, 0);
  } else if (emblem === "cinema" || emblem === "studio") {
    addPart(new THREE.BoxGeometry(0.98, 0.6, 0.52), accentMat, -0.08, 0.48, 0);
    addPart(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 10), SHARED_MATS.gold, -0.32, 0.95, 0, Math.PI * 0.5, 0, 0);
    addPart(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 10), SHARED_MATS.gold, 0.24, 0.95, 0, Math.PI * 0.5, 0, 0);
    addPart(new THREE.ConeGeometry(0.29, 0.46, 8), SHARED_MATS.glow, 0.58, 0.48, 0, 0, 0, -Math.PI * 0.5);
  } else if (emblem === "shield" || emblem === "qr") {
    addPart(new THREE.CylinderGeometry(0.58, 0.44, 0.22, 6), SHARED_MATS.gold, 0, 0.6, 0, Math.PI * 0.5, 0, 0);
    addPart(new THREE.OctahedronGeometry(0.34, 0), SHARED_MATS.glow, 0, 0.6, 0.12);
  } else if (emblem === "horse") {
    addPart(new THREE.ConeGeometry(0.26, 0.92, 6), SHARED_MATS.gold, 0, 0.64, 0);
    addPart(new THREE.TorusGeometry(0.46, 0.065, 6, 12), accentMat, 0, 0.44, 0, 0, 0, 0);
  } else {
    addPart(new THREE.TorusGeometry(0.58, 0.085, 6, 16), SHARED_MATS.gold, 0, 0.62, 0, 0, 0, 0);
    addPart(new THREE.OctahedronGeometry(0.34, 0), accentMat, 0, 0.62, 0);
    addPart(new THREE.SphereGeometry(0.18, 8, 6), SHARED_MATS.glow, 0, 1.3, 0);
  }

  parentGroup.add(pivot);
  const spinSpeed = emblem === "microphone" || emblem === "horse" ? 0.55 : 0.85;
  animators.push((t) => {
    pivot.rotation.y = t * spinSpeed + phase;
    pivot.position.y = y + Math.sin(t * 2.0 + phase) * 0.18 * scale;
  });
}

// =========================================================================
// ASSET 01: GIGANTIC MONGOLIAN IMPERIAL PALACE (32m x 26m x 30.8m TALL!)
// =========================================================================

function buildAsset01GiganticImperialPalace(creation) {
  const b = new V2ArchComposer();
  const animators = [];

  // 1. Gigantic Triple-Tiered Carved Granite & White Marble Imperial Citadel Acropolis (32m x 26m)
  b.box(32.0, 0.9, 26.0, "graniteDark", 0, 0, 0);
  b.box(29.8, 1.0, 23.8, "granite", 0, 0.9, 0);
  b.box(27.2, 1.0, 21.2, "marble", 0, 1.9, 0);
  const py = 2.9;

  // Crenellated Marble Citadel Courtyard Perimeter Walls & Four Corner Palace Watchtowers!
  b.rampartWall(-12.6, -9.8, 12.6, -9.8, py, 2.2, 0.72);
  b.rampartWall(-12.6, -9.8, -12.6, 9.8, py, 2.2, 0.72);
  b.rampartWall(12.6, -9.8, 12.6, 9.8, py, 2.2, 0.72);
  b.rampartWall(-12.6, 9.8, -4.4, 9.8, py, 2.2, 0.72);
  b.rampartWall(4.4, 9.8, 12.6, 9.8, py, 2.2, 0.72);

  for (const sx of [-12.2, 12.2]) {
    for (const sz of [-9.4, 9.4]) {
      b.watchtower({
        x: sx,
        z: sz,
        yBase: py,
        width: 3.1,
        baseH: 3.6,
        upperH: 3.4,
        roofMat: sz > 0 ? "turquoise" : "crimson",
        glowMat: "glow",
      });
    }
  }

  // Grand 10-Step Imperial Southern Ceremonial Stairway & Flaming Bronze Braziers
  b.stairs(7.2, py, 4.6, 0, 0, 13.6, 0, 10);
  b.box(2.4, 0.08, 5.2, "crimson", 0, py + 0.02, 8.8);
  b.brazier(-4.6, py, 10.6, 1.45);
  b.brazier(4.6, py, 10.6, 1.45);
  b.brazier(-5.2, 0.9, 13.8, 1.25);
  b.brazier(5.2, 0.9, 13.8, 1.25);

  // 2. Soaring 4-Story Central Octagonal Great Khan Throne Hall (reaches ~30.8m tall!!)
  b.cyl(7.2, 7.6, 0.95, 8, "graniteLight", 0, py, -0.6, Math.PI / 8);
  const t1 = py + 0.95;

  // Story 1: Colossal White & Crimson Throne Hall + 16 Tall Imperial Colonnade Pillars
  b.cyl(6.2, 6.4, 5.4, 8, "feltWhite", 0, t1, -0.6, Math.PI / 8);
  b.torus(6.42, 0.22, 6, 8, "crimson", 0, t1 + 1.8, -0.6, Math.PI * 0.5, 0, Math.PI / 8);
  b.torus(6.44, 0.22, 6, 8, "turquoise", 0, t1 + 4.4, -0.6, Math.PI * 0.5, 0, Math.PI / 8);
  b.pillarRing(16, 7.05, t1, 5.4, 0, -0.6, Math.PI / 16, "crimson", 1.35);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    if (Math.abs(Math.sin(a)) < 0.25 && Math.cos(a) > 0) continue;
    b.box(1.3, 2.2, 0.28, "glow", Math.sin(a) * 6.22, t1 + 2.1, -0.6 + Math.cos(a) * 6.22, a);
  }
  b.sweptRoof({
    rBottom: 9.1,
    rTop: 5.0,
    height: 2.75,
    sides: 8,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: t1 + 5.35,
    z: -0.6,
    ry: Math.PI / 8,
    upcurl: 0.52,
  });

  // Story 2: Imperial Grand Council Chamber & Golden Colonnade
  const t2 = t1 + 7.8;
  b.cyl(4.85, 5.05, 4.2, 8, "feltWhite", 0, t2, -0.6, Math.PI / 8);
  b.pillarRing(12, 5.45, t2, 4.2, 0, -0.6, Math.PI / 12, "gold", 1.18);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(1.05, 1.75, 0.26, "glow", Math.sin(a) * 4.88, t2 + 1.5, -0.6 + Math.cos(a) * 4.88, a);
  }
  b.sweptRoof({
    rBottom: 6.95,
    rTop: 3.4,
    height: 2.4,
    sides: 8,
    matKey: "turquoise",
    trimMatKey: "gold",
    x: 0,
    yBase: t2 + 4.15,
    z: -0.6,
    ry: Math.PI / 8,
    upcurl: 0.45,
  });

  // Story 3: Eternal Sky Audience Gallery
  const t3 = t2 + 6.3;
  b.cyl(3.25, 3.42, 3.3, 8, "feltCream", 0, t3, -0.6, Math.PI / 8);
  b.pillarRing(8, 3.68, t3, 3.3, 0, -0.6, Math.PI / 8, "crimson", 1.0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(0.75, 1.35, 0.22, "glow", Math.sin(a) * 3.3, t3 + 1.05, -0.6 + Math.cos(a) * 3.3, a);
  }
  b.sweptRoof({
    rBottom: 4.85,
    rTop: 1.9,
    height: 2.0,
    sides: 8,
    matKey: "lapis",
    trimMatKey: "gold",
    x: 0,
    yBase: t3 + 3.25,
    z: -0.6,
    ry: Math.PI / 8,
    upcurl: 0.36,
  });

  // Story 4: Gilded Sovereign Cupola & Colossal Golden Soyombo Spire (~30.8m!)
  const t4 = t3 + 5.05;
  b.cyl(1.85, 2.0, 2.2, 8, "gold", 0, t4, -0.6, Math.PI / 8);
  b.sweptRoof({
    rBottom: 2.95,
    rTop: 0.38,
    height: 2.25,
    sides: 8,
    matKey: "gold",
    trimMatKey: "crimson",
    x: 0,
    yBase: t4 + 2.15,
    z: -0.6,
    ry: Math.PI / 8,
    upcurl: 0.32,
  });
  b.goldenFinial(0, t4 + 4.35, -0.6, 2.05);

  // 3. Monumental Double-Eaved Crimson Southern Ceremonial Entrance Portico (orthogonal non-sheared roof!)
  b.box(6.0, 5.2, 3.0, "crimsonDark", 0, t1, 6.4);
  b.box(3.4, 4.0, 3.2, "crimson", 0, t1 + 0.1, 6.45);
  b.box(0.5, 3.4, 3.35, "gold", 0, t1 + 0.4, 6.45);
  b.box(2.8, 1.1, 0.35, "gold", 0, t1 + 4.6, 7.95);
  b.sweptRoof({
    rBottom: 4.4,
    rTop: 0.7,
    height: 1.95,
    sides: 4,
    matKey: "turquoise",
    trimMatKey: "gold",
    x: 0,
    yBase: t1 + 5.2,
    z: 6.5,
    ry: Math.PI / 4,
    sx: 1.25,
    sz: 0.72,
    upcurl: 0.36,
  });

  // 4. Twin 2-Story Flanking East & West Royal Palace Wings + Elevated Crimson Sky-Bridges
  for (const side of [-1, 1]) {
    const wx = side * 10.6;
    b.skyBridge({
      x1: side * 6.0,
      z1: -0.6,
      x2: side * 8.6,
      z2: -0.6,
      yFloor: t1 + 4.0,
      width: 2.1,
      height: 2.2,
      roofMat: "turquoise",
    });
    b.box(4.8, 4.2, 8.6, "feltWhite", wx, py, -0.6);
    b.box(5.2, 0.36, 9.0, "crimson", wx, py + 4.1, -0.6);
    b.box(3.8, 3.2, 6.8, "feltCream", wx, py + 4.45, -0.6);
    b.box(0.28, 1.45, 4.2, "glow", wx + side * 1.92, py + 5.2, -0.6);
    b.gableRoof({
      width: 5.0,
      depth: 8.0,
      height: 2.5,
      matKey: "crimson",
      trimMatKey: "gold",
      x: wx,
      yBase: py + 7.6,
      z: -0.6,
      ry: 0,
    });
    b.goldenFinial(wx, py + 10.05, -0.6, 0.9);

    // Twin Inner Royal Audience Felt Gers nestled cleanly in the rear citadel courtyard
    b.royalGer({
      radius: 2.45,
      wallH: 2.1,
      roofH: 1.6,
      x: side * 6.8,
      yBase: py,
      z: -6.8,
      doorYaw: 0,
      bandMatKey: "crimson",
      trimMatKey: "turquoise",
      roofMatKey: "feltCream",
    });
  }

  const { group, disposables, topY, maxR } = b.finalize(creation.id, {
    enableLOD: true,
    proxyRoofMat: "gold",
  });

  // 5. Eight Tall Animated Imperial Horse-Tail Standards flanking the Gigantic Imperial Palace
  const bannerSpots = [
    [-7.8, py, 10.2, 0.0],
    [7.8, py, 10.2, 0.9],
    [-14.2, 1.9, 4.2, 1.8],
    [14.2, 1.9, 4.2, 2.7],
    [-14.2, 1.9, -4.2, 3.6],
    [14.2, 1.9, -4.2, 4.5],
    [-8.0, py, -10.2, 5.4],
    [8.0, py, -10.2, 6.1],
  ];
  for (const [bx, by, bz, ph] of bannerSpots) {
    addSwayingBanner(group, animators, disposables, {
      x: bx,
      yBase: by,
      z: bz,
      poleH: 6.8,
      bannerMat: SHARED_MATS.plume,
      trimMat: SHARED_MATS.crimson,
      phase: ph,
      creationId: creation.id,
    });
  }

  // Ceremonial hearth mist drifting above the golden spire
  const smokePivot = new THREE.Group();
  smokePivot.position.set(0, topY + 0.65, -0.6);
  for (const [sx, sy, sz, sr] of [
    [0, 0, 0, 0.56],
    [0.42, 0.78, -0.28, 0.44],
    [-0.3, 1.48, 0.2, 0.34],
  ]) {
    const g = new THREE.SphereGeometry(sr, 7, 6);
    const m = new THREE.Mesh(g, SHARED_MATS.smoke);
    m.position.set(sx, sy, sz);
    m.userData.creationId = creation.id;
    smokePivot.add(m);
    disposables.push(g);
  }
  group.add(smokePivot);
  animators.push((t) => {
    smokePivot.position.y = topY + 0.65 + Math.sin(t * 1.4) * 0.3;
    smokePivot.rotation.y = t * 0.35;
  });

  group.userData.topY = topY + 1.4;
  group.userData.footprintRadius = Math.max(15.5, maxR * 0.82);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "gigantic_imperial_palace";
  group.userData.archStyle = "imperial_palace";
  group.userData.sizeTier = "landmark";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t, motion) => {
    for (const fn of animators) fn(t, motion);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

// =========================================================================
// ASSET 02..19: 18 INDEPENDENT ARCHITECTURAL BUILDERS FOR ALL 54 PRODUCTS
// =========================================================================

// ASSET 02: Grand Golden Khan Residence
function composeAsset02GoldenKhanResidence(b, s = 1.0) {
  b.box(16.8 * s, 0.75 * s, 14.0 * s, "graniteDark", 0, 0, 0);
  b.box(15.4 * s, 0.7 * s, 12.6 * s, "marble", 0, 0.75 * s, 0);
  b.stairs(4.2 * s, 1.45 * s, 2.6 * s, 0, 0, 7.6 * s, 0, 6);
  const y0 = 1.45 * s;

  b.cyl(4.4 * s, 4.7 * s, 4.4 * s, 8, "feltWhite", 0, y0, -0.4 * s, Math.PI / 8);
  b.pillarRing(12, 4.95 * s, y0, 4.4 * s, 0, -0.4 * s, Math.PI / 12, "crimson", 1.05 * s);
  b.sweptRoof({
    rBottom: 6.4 * s,
    rTop: 3.1 * s,
    height: 2.2 * s,
    sides: 8,
    matKey: "gold",
    trimMatKey: "crimson",
    x: 0,
    yBase: y0 + 4.35 * s,
    z: -0.4 * s,
    ry: Math.PI / 8,
    upcurl: 0.4 * s,
  });
  b.cyl(2.95 * s, 3.15 * s, 3.2 * s, 8, "feltCream", 0, y0 + 6.4 * s, -0.4 * s, Math.PI / 8);
  b.pillarRing(8, 3.3 * s, y0 + 6.4 * s, 3.2 * s, 0, -0.4 * s, Math.PI / 8, "gold", 0.92 * s);
  b.sweptRoof({
    rBottom: 4.5 * s,
    rTop: 0.42 * s,
    height: 2.4 * s,
    sides: 8,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 9.55 * s,
    z: -0.4 * s,
    ry: Math.PI / 8,
    upcurl: 0.36 * s,
  });
  b.goldenFinial(0, y0 + 11.9 * s, -0.4 * s, 1.25 * s);

  // Twin connected flanking circular turquoise-domed wing pavilions
  for (const side of [-1, 1]) {
    b.skyBridge({
      x1: side * 4.2 * s,
      z1: -0.4 * s,
      x2: side * 5.6 * s,
      z2: -0.4 * s,
      yFloor: y0 + 1.8 * s,
      width: 1.5 * s,
      height: 1.8 * s,
      roofMat: "gold",
    });
    b.cyl(2.3 * s, 2.45 * s, 3.6 * s, 10, "feltCream", side * 6.3 * s, y0, 0.2 * s);
    b.ribbedDome({
      radius: 2.5 * s,
      height: 2.4 * s,
      matKey: "turquoise",
      ribMatKey: "gold",
      x: side * 6.3 * s,
      yBase: y0 + 3.6 * s,
      z: 0.2 * s,
      ribs: 8,
    });
    b.brazier(side * 3.0 * s, y0, 5.4 * s, s);
  }
  return y0 + 14.5 * s;
}

// ASSET 03: Monumental Imperial Administration Complex (3-story cantilevered Mongolian Yamen)
function composeAsset03ImperialAdminComplex(b, s = 1.0) {
  b.box(16.6 * s, 0.75 * s, 12.8 * s, "graniteDark", 0, 0, 0);
  b.box(15.2 * s, 0.65 * s, 11.4 * s, "granite", 0, 0.75 * s, 0);
  b.stairs(4.0 * s, 1.4 * s, 2.6 * s, 0, 0, 7.0 * s, 0, 6);
  const y0 = 1.4 * s;

  // Story 1 + Flanking Archive Wings
  b.box(13.6 * s, 3.8 * s, 7.8 * s, "feltWhite", 0, y0, -0.5 * s);
  b.box(14.6 * s, 0.42 * s, 8.8 * s, "crimson", 0, y0 + 3.75 * s, -0.5 * s);
  b.box(2.6 * s, 3.0 * s, 0.55 * s, "crimsonDark", 0, y0, 3.4 * s);
  // Story 2 with Cantilevered Wrap-Around Crimson Balcony Gallery
  b.box(10.0 * s, 3.4 * s, 6.2 * s, "feltCream", 0, y0 + 4.15 * s, -0.5 * s);
  b.box(11.0 * s, 0.38 * s, 7.2 * s, "crimson", 0, y0 + 7.5 * s, -0.5 * s);
  b.box(11.2 * s, 0.16 * s, 7.4 * s, "gold", 0, y0 + 7.86 * s, -0.5 * s);
  // Story 3 Crown Ministerial Pavilion + Sweeping Orthogonal Saddle Roof
  b.box(7.0 * s, 2.9 * s, 4.6 * s, "feltWhite", 0, y0 + 8.0 * s, -0.5 * s);
  b.box(4.6 * s, 1.3 * s, 0.24 * s, "glow", 0, y0 + 8.7 * s, 1.82 * s);
  b.sweptRoof({
    rBottom: 5.5 * s,
    rTop: 0.75 * s,
    height: 2.6 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 10.85 * s,
    z: -0.5 * s,
    ry: Math.PI / 4,
    sx: 1.26,
    sz: 0.88,
    upcurl: 0.38 * s,
  });
  b.goldenFinial(0, y0 + 13.4 * s, -0.5 * s, 1.1 * s);

  for (const side of [-1, 1]) {
    b.gableRoof({
      width: 3.8 * s,
      depth: 8.6 * s,
      height: 1.6 * s,
      matKey: "turquoise",
      trimMatKey: "gold",
      x: side * 5.7 * s,
      yBase: y0 + 4.16 * s,
      z: -0.5 * s,
      ry: 0,
    });
  }
  return y0 + 15.2 * s;
}

// ASSET 04: Enormous Mongolian Knowledge Palace (Colossal Dome + 3 Radiating Scholar Wings!)
function composeAsset04KnowledgePalace(b, s = 1.0) {
  b.box(21.0 * s, 0.8 * s, 17.0 * s, "graniteDark", 0, 0, 0);
  b.box(19.4 * s, 0.8 * s, 15.4 * s, "marble", 0, 0.8 * s, 0);
  b.stairs(5.2 * s, 1.6 * s, 3.2 * s, 0, 0, 9.2 * s, 0, 7);
  const y0 = 1.6 * s;

  // Central Colossal 2-Story Marble & Lapis Rotunda
  b.cyl(6.0 * s, 6.4 * s, 0.7 * s, 12, "graniteLight", 0, y0, -0.6 * s);
  b.cyl(5.2 * s, 5.4 * s, 4.8 * s, 12, "feltWhite", 0, y0 + 0.7 * s, -0.6 * s);
  b.pillarRing(14, 5.85 * s, y0 + 0.7 * s, 4.8 * s, 0, -0.6 * s, 0, "crimson", 1.2 * s);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(1.0 * s, 1.85 * s, 0.26 * s, "cyanGlow", Math.sin(a) * 5.22 * s, y0 + 2.2 * s, -0.6 * s + Math.cos(a) * 5.22 * s, a);
  }
  b.sweptRoof({
    rBottom: 7.4 * s,
    rTop: 4.4 * s,
    height: 2.1 * s,
    sides: 12,
    matKey: "lapis",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 5.45 * s,
    z: -0.6 * s,
    upcurl: 0.42 * s,
  });

  // Upper Celestial Drum + Colossal Ribbed Golden Eternal Sky Grand Dome
  b.cyl(4.15 * s, 4.35 * s, 3.5 * s, 12, "feltCream", 0, y0 + 7.35 * s, -0.6 * s);
  b.pillarRing(12, 4.55 * s, y0 + 7.35 * s, 3.5 * s, 0, -0.6 * s, 0, "gold", 1.0 * s);
  b.ribbedDome({
    radius: 4.8 * s,
    height: 5.4 * s,
    matKey: "roofAccent",
    ribMatKey: "gold",
    x: 0,
    yBase: y0 + 10.85 * s,
    z: -0.6 * s,
    ribs: 12,
  });
  b.goldenFinial(0, y0 + 16.2 * s, -0.6 * s, 1.55 * s);

  // Three Radiating 2-Story Scholar Wings (East, West, and Rear North Library Wing!)
  for (const side of [-1, 1]) {
    const wx = side * 7.8 * s;
    b.skyBridge({
      x1: side * 4.9 * s,
      z1: -0.6 * s,
      x2: side * 6.4 * s,
      z2: -0.6 * s,
      yFloor: y0 + 3.8 * s,
      width: 1.8 * s,
      height: 2.0 * s,
      roofMat: "turquoise",
    });
    b.box(3.8 * s, 4.0 * s, 9.2 * s, "feltWhite", wx, y0, 0.2 * s);
    b.box(4.1 * s, 0.34 * s, 9.5 * s, "crimson", wx, y0 + 3.9 * s, 0.2 * s);
    b.box(3.2 * s, 3.0 * s, 7.6 * s, "feltCream", wx, y0 + 4.25 * s, 0.2 * s);
    b.box(0.26 * s, 1.4 * s, 4.8 * s, "cyanGlow", wx + side * 1.62 * s, y0 + 4.9 * s, 0.2 * s);
    b.gableRoof({
      width: 4.0 * s,
      depth: 8.6 * s,
      height: 2.1 * s,
      matKey: "turquoise",
      trimMatKey: "gold",
      x: wx,
      yBase: y0 + 7.2 * s,
      z: 0.2 * s,
      ry: 0,
    });
    b.brazier(side * 3.8 * s, y0, 6.8 * s, 1.2 * s);
  }
  // North Rear Archive Pavilion
  b.box(6.4 * s, 4.2 * s, 3.4 * s, "feltCream", 0, y0, -6.2 * s);
  b.gableRoof({
    width: 4.0 * s,
    depth: 7.0 * s,
    height: 1.9 * s,
    matKey: "lapis",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 4.2 * s,
    z: -6.2 * s,
    ry: Math.PI * 0.5,
  });

  return y0 + 19.6 * s;
}

// ASSET 05: Multi-level Astronomical Observatory Tower (31.5m TALL!! Sky Observation Platform + Meridian Dome!)
function composeAsset05ObservatoryTower(b, s = 1.0) {
  b.cyl(6.2 * s, 6.9 * s, 1.0 * s, 8, "graniteDark", 0, 0, 0, Math.PI / 8);
  b.cyl(5.2 * s, 5.8 * s, 3.6 * s, 8, "granite", 0, 1.0 * s, 0, Math.PI / 8);
  b.stairs(3.2 * s, 1.5 * s, 2.4 * s, 0, 0, 6.6 * s, 0, 6);

  // Twin flanking mini celestial chart pavilions at tower base
  for (const side of [-1, 1]) {
    b.box(2.8 * s, 2.9 * s, 2.8 * s, "feltCream", side * 5.2 * s, 1.0 * s, 0);
    b.sweptRoof({
      rBottom: 2.35 * s,
      rTop: 0.25 * s,
      height: 1.4 * s,
      sides: 4,
      matKey: "lapis",
      trimMatKey: "gold",
      x: side * 5.2 * s,
      yBase: 3.9 * s,
      z: 0,
      ry: Math.PI / 4,
      upcurl: 0.25 * s,
    });
  }

  // Five Tapering Astronomical Shaft Levels with Open Timber Observation Decks!
  const levels = [
    { r: 4.1 * s, h: 4.2 * s, rr: 5.4 * s, mat: "lapis" },
    { r: 3.4 * s, h: 4.0 * s, rr: 4.6 * s, mat: "crimson" },
    { r: 2.8 * s, h: 3.8 * s, rr: 3.9 * s, mat: "turquoise" },
    { r: 2.3 * s, h: 3.6 * s, rr: 3.3 * s, mat: "roofAccent" },
    { r: 1.9 * s, h: 3.2 * s, rr: 3.4 * s, mat: "crimson" }, // Broad flaring Sky Observation Platform!
  ];

  let curY = 4.6 * s;
  for (let i = 0; i < levels.length; i++) {
    const lv = levels[i];
    b.cyl(lv.r + 0.65 * s, lv.r + 0.42 * s, 0.34 * s, 8, "crimsonDark", 0, curY, 0, Math.PI / 8);
    b.torus(lv.r + 0.64 * s, 0.09 * s, 6, 8, "gold", 0, curY + 0.52 * s, 0, Math.PI * 0.5, 0, Math.PI / 8);
    b.cyl(lv.r * 0.96, lv.r, lv.h, 8, i % 2 === 0 ? "feltWhite" : "feltCream", 0, curY + 0.3 * s, 0, Math.PI / 8);
    b.pillarRing(8, lv.r + 0.3 * s, curY + 0.3 * s, lv.h, 0, 0, Math.PI / 8, i % 2 === 0 ? "crimson" : "gold", 0.9 * s);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + (i % 2) * (Math.PI / 4);
      b.box(0.65 * s, lv.h * 0.52, 0.24 * s, "cyanGlow", Math.sin(a) * lv.r, curY + lv.h * 0.35, Math.cos(a) * lv.r, a);
    }
    b.sweptRoof({
      rBottom: lv.rr,
      rTop: i === levels.length - 1 ? 1.5 * s : levels[i + 1].r * 0.95,
      height: 1.45 * s,
      sides: 8,
      matKey: lv.mat,
      trimMatKey: "gold",
      x: 0,
      yBase: curY + lv.h + 0.25 * s,
      z: 0,
      ry: Math.PI / 8,
      upcurl: 0.34 * s,
    });
    curY += lv.h + 1.25 * s;
  }

  // Open-Air Crown Sky Observation Platform + Brass Meridian Dome + Giant Telescope Barrel!
  b.cyl(2.65 * s, 2.35 * s, 0.45 * s, 12, "marble", 0, curY, 0);
  b.torus(2.62 * s, 0.1 * s, 6, 16, "gold", 0, curY + 0.72 * s, 0);
  b.ribbedDome({
    radius: 2.1 * s,
    height: 2.8 * s,
    matKey: "lapis",
    ribMatKey: "gold",
    x: 0,
    yBase: curY + 0.45 * s,
    z: 0,
    ribs: 10,
  });
  // Colossal Brass Astronomical Telescope pointing skyward + Orbital Meridian Rings
  b.addGeo(new THREE.CylinderGeometry(0.28 * s, 0.42 * s, 4.0 * s, 8), "gold", 0, curY + 2.8 * s, 1.6 * s, 0.85, 0, 0);
  b.torus(2.65 * s, 0.11 * s, 6, 18, "gold", 0, curY + 1.8 * s, 0, 0.42, 0.25, 0);
  return curY + 4.4 * s;
}

// ASSET 06: Massive Imperial Academy (Wide Walled Multi-Wing Compound — Эрдмийн их хүрээлэн!)
function composeAsset06ImperialAcademy(b, s = 1.0) {
  b.box(21.5 * s, 0.75 * s, 18.0 * s, "graniteDark", 0, 0, 0);
  b.box(20.2 * s, 0.65 * s, 16.8 * s, "marble", 0, 0.75 * s, 0);
  b.stairs(5.4 * s, 1.4 * s, 2.8 * s, 0, 0, 9.6 * s, 0, 6);
  const y0 = 1.4 * s;

  // Low Carved Stone Academic Compound Perimeter Walls + Southern Entry Gatehouse
  b.rampartWall(-9.6 * s, -7.8 * s, 9.6 * s, -7.8 * s, y0, 2.1 * s, 0.65 * s);
  b.rampartWall(-9.6 * s, 7.8 * s, -3.2 * s, 7.8 * s, y0, 2.1 * s, 0.65 * s);
  b.rampartWall(3.2 * s, 7.8 * s, 9.6 * s, 7.8 * s, y0, 2.1 * s, 0.65 * s);
  // Southern Arched Scholar Gatehouse
  b.box(1.6 * s, 3.6 * s, 1.8 * s, "crimsonDark", -2.6 * s, y0, 7.8 * s);
  b.box(1.6 * s, 3.6 * s, 1.8 * s, "crimsonDark", 2.6 * s, y0, 7.8 * s);
  b.box(7.2 * s, 1.1 * s, 1.9 * s, "crimson", 0, y0 + 3.4 * s, 7.8 * s);
  b.sweptRoof({
    rBottom: 3.9 * s,
    rTop: 0.45 * s,
    height: 1.65 * s,
    sides: 4,
    matKey: "lapis",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 4.48 * s,
    z: 7.8 * s,
    ry: Math.PI / 4,
    sx: 1.38,
    sz: 0.62,
    upcurl: 0.3 * s,
  });

  // Grand Central Elevated Colonnaded Lecture Hall
  b.box(10.8 * s, 5.0 * s, 6.8 * s, "feltWhite", 0, y0, -1.8 * s);
  for (const px of [-4.6, -2.3, 0, 2.3, 4.6]) {
    b.cyl(0.24 * s, 0.28 * s, 5.0 * s, 8, "crimson", px * s, y0, 2.1 * s);
  }
  b.box(11.4 * s, 0.42 * s, 7.6 * s, "crimson", 0, y0 + 4.95 * s, -1.6 * s);
  b.gableRoof({
    width: 8.0 * s,
    depth: 11.8 * s,
    height: 3.0 * s,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 5.32 * s,
    z: -1.7 * s,
    ry: Math.PI * 0.5,
  });

  // Soaring Central Octagonal Scholarly Lantern Tower rising out of the Main Hall!
  b.cyl(2.85 * s, 3.1 * s, 4.2 * s, 8, "feltCream", 0, y0 + 7.9 * s, -1.7 * s, Math.PI / 8);
  b.pillarRing(8, 3.2 * s, y0 + 7.9 * s, 4.2 * s, 0, -1.7 * s, Math.PI / 8, "gold", 0.98 * s);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.box(0.68 * s, 1.7 * s, 0.22 * s, "cyanGlow", Math.sin(a) * 2.88 * s, y0 + 8.9 * s, -1.7 * s + Math.cos(a) * 2.88 * s, a);
  }
  b.sweptRoof({
    rBottom: 4.4 * s,
    rTop: 0.45 * s,
    height: 2.7 * s,
    sides: 8,
    matKey: "turquoise",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 12.05 * s,
    z: -1.7 * s,
    ry: Math.PI / 8,
    upcurl: 0.4 * s,
  });
  b.goldenFinial(0, y0 + 14.7 * s, -1.7 * s, 1.35 * s);

  // Twin Long H-Shaped 2-Story Engineering Wing Halls
  for (const side of [-1, 1]) {
    const wx = side * 7.6 * s;
    b.box(4.2 * s, 4.0 * s, 13.4 * s, "feltCream", wx, y0, 0.2 * s);
    b.box(4.5 * s, 0.36 * s, 13.8 * s, "crimson", wx, y0 + 3.9 * s, 0.2 * s);
    b.box(3.4 * s, 2.9 * s, 11.4 * s, "feltWhite", wx, y0 + 4.25 * s, 0.2 * s);
    b.box(0.24 * s, 1.35 * s, 7.2 * s, "glow", wx - side * 1.72 * s, y0 + 4.9 * s, 0.2 * s);
    b.gableRoof({
      width: 4.4 * s,
      depth: 12.6 * s,
      height: 2.15 * s,
      matKey: "lapis",
      trimMatKey: "gold",
      x: wx,
      yBase: y0 + 7.12 * s,
      z: 0.2 * s,
      ry: 0,
    });
    b.goldenFinial(wx, y0 + 9.22 * s, 0.2 * s, 0.72 * s);
  }

  // Grand Academic Quad Golden Celestial Globe Monument
  b.cyl(1.65 * s, 1.9 * s, 0.9 * s, 8, "graniteLight", 0, y0, 4.2 * s);
  b.torus(1.25 * s, 0.1 * s, 6, 16, "gold", 0, y0 + 2.3 * s, 4.2 * s, 0.6, 0.3, 0);
  b.torus(1.25 * s, 0.1 * s, 6, 16, "turquoise", 0, y0 + 2.3 * s, 4.2 * s, -0.6, 1.1, 0);
  b.sphere(0.42 * s, 8, 6, "cyanGlow", 0, y0 + 2.3 * s, 4.2 * s);

  return y0 + 17.6 * s;
}

// ASSET 07: Grand Mongolian Trading Palace (Open Market Plaza, Bazaar Street & 4-Tier Guild Tower!)
function composeAsset07TradingPalace(b, s = 1.0) {
  b.box(21.0 * s, 0.65 * s, 17.5 * s, "graniteDark", 0, 0, 0);
  b.box(19.8 * s, 0.55 * s, 16.3 * s, "granite", 0, 0.65 * s, 0);
  const y0 = 1.2 * s;

  // Rear North: Towering 4-Tier Imperial Guild Bell & Exchange Tower
  b.box(7.8 * s, 4.2 * s, 4.8 * s, "feltWhite", 0, y0, -5.4 * s);
  b.box(8.3 * s, 0.38 * s, 5.3 * s, "crimson", 0, y0 + 4.05 * s, -5.4 * s);
  b.box(6.0 * s, 3.4 * s, 3.9 * s, "feltCream", 0, y0 + 4.4 * s, -5.4 * s);
  b.box(6.5 * s, 0.34 * s, 4.4 * s, "turquoise", 0, y0 + 7.7 * s, -5.4 * s);
  b.box(4.2 * s, 3.0 * s, 3.2 * s, "feltWhite", 0, y0 + 8.0 * s, -5.4 * s);
  b.box(1.8 * s, 1.5 * s, 0.28 * s, "glow", 0, y0 + 8.7 * s, -3.75 * s);
  b.sweptRoof({
    rBottom: 3.9 * s,
    rTop: 0.5 * s,
    height: 2.4 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 10.95 * s,
    z: -5.4 * s,
    ry: Math.PI / 4,
    sx: 1.24,
    sz: 0.94,
    upcurl: 0.38 * s,
  });
  b.goldenFinial(0, y0 + 13.3 * s, -5.4 * s, 1.25 * s);

  // East & West: Twin 3-Story Stepped Merchant Gallery Arcades bordering the Open Market Street!
  for (const side of [-1, 1]) {
    const wx = side * 7.6 * s;
    b.box(4.0 * s, 3.6 * s, 11.8 * s, "feltCream", wx, y0, 0.5 * s);
    b.box(4.4 * s, 0.34 * s, 12.2 * s, "crimson", wx, y0 + 3.5 * s, 0.5 * s);
    b.box(3.2 * s, 2.9 * s, 10.4 * s, "feltWhite", wx, y0 + 3.85 * s, 0.5 * s);
    b.box(0.26 * s, 1.35 * s, 6.8 * s, "glow", wx - side * 1.62 * s, y0 + 4.55 * s, 0.5 * s);
    b.gableRoof({
      width: 4.2 * s,
      depth: 11.6 * s,
      height: 2.0 * s,
      matKey: side < 0 ? "turquoise" : "crimson",
      trimMatKey: "gold",
      x: wx,
      yBase: y0 + 6.72 * s,
      z: 0.5 * s,
      ry: 0,
    });
  }

  // South: Monumental Orthogonal Caravan Trading Gatehouse Archway
  b.box(2.3 * s, 4.4 * s, 2.5 * s, "crimsonDark", -3.9 * s, y0, 6.8 * s);
  b.box(2.3 * s, 4.4 * s, 2.5 * s, "crimsonDark", 3.9 * s, y0, 6.8 * s);
  b.box(10.6 * s, 1.4 * s, 2.6 * s, "crimson", 0, y0 + 4.2 * s, 6.8 * s);
  b.box(3.8 * s, 0.85 * s, 2.8 * s, "gold", 0, y0 + 4.48 * s, 6.8 * s);
  b.sweptRoof({
    rBottom: 5.2 * s,
    rTop: 0.65 * s,
    height: 2.0 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 5.58 * s,
    z: 6.8 * s,
    ry: Math.PI / 4,
    sx: 1.48,
    sz: 0.56,
    upcurl: 0.34 * s,
  });

  // Open Market Plaza & Street: Central Hexagonal Golden Pavilion + 6 Silk Road Bazaar Stalls
  b.cyl(2.4 * s, 2.6 * s, 0.42 * s, 6, "graniteLight", 0, y0, 0.8 * s);
  b.pillarRing(6, 2.15 * s, y0 + 0.42 * s, 2.9 * s, 0, 0.8 * s, 0, "crimson", 0.85 * s);
  b.sweptRoof({
    rBottom: 3.1 * s,
    rTop: 0.3 * s,
    height: 1.8 * s,
    sides: 6,
    matKey: "saffron",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 3.3 * s,
    z: 0.8 * s,
    upcurl: 0.28 * s,
  });
  const stallColors = ["saffron", "turquoise", "crimson", "lapis", "emerald", "saffron"];
  const stallPos = [
    [-3.8, -1.6],
    [3.8, -1.6],
    [-3.8, 1.4],
    [3.8, 1.4],
    [-3.8, 4.1],
    [3.8, 4.1],
  ];
  stallPos.forEach(([sx, sz], i) => {
    b.box(2.1 * s, 0.95 * s, 1.45 * s, "wood", sx * s, y0, sz * s);
    b.box(2.35 * s, 0.2 * s, 1.75 * s, stallColors[i], sx * s, y0 + 2.25 * s, sz * s, 0, 0.14, 0);
    b.cyl(0.08 * s, 0.08 * s, 2.2 * s, 6, "woodDark", (sx - 0.9) * s, y0, (sz + 0.55) * s);
    b.cyl(0.08 * s, 0.08 * s, 2.2 * s, 6, "woodDark", (sx + 0.9) * s, y0, (sz + 0.55) * s);
  });
  return y0 + 16.4 * s;
}

// ASSET 08: Monumental Stone Fortress (Эзэнт гүрний их хэрэм — Dark Ramparts, 4 Towers & Barbican Gate!)
function composeAsset08StoneFortress(b, s = 1.0) {
  b.box(20.0 * s, 0.85 * s, 17.0 * s, "graniteDark", 0, 0, 0);
  const y0 = 0.85 * s;

  // Heavy Battered Crenellated Stone Fortress Rampart Walls!
  b.rampartWall(-8.6 * s, -7.2 * s, 8.6 * s, -7.2 * s, y0, 4.2 * s, 1.35 * s);
  b.rampartWall(-8.6 * s, -7.2 * s, -8.6 * s, 7.2 * s, y0, 4.2 * s, 1.35 * s);
  b.rampartWall(8.6 * s, -7.2 * s, 8.6 * s, 7.2 * s, y0, 4.2 * s, 1.35 * s);
  b.rampartWall(-8.6 * s, 7.2 * s, -3.4 * s, 7.2 * s, y0, 4.2 * s, 1.35 * s);
  b.rampartWall(3.4 * s, 7.2 * s, 8.6 * s, 7.2 * s, y0, 4.2 * s, 1.35 * s);

  // Colossal Twin-Tower Barbican Fortress Gatehouse
  b.box(5.6 * s, 5.6 * s, 2.8 * s, "granite", 0, y0, 7.2 * s);
  b.box(3.0 * s, 3.8 * s, 3.0 * s, "crimsonDark", 0, y0, 7.2 * s);
  b.box(2.0 * s, 3.2 * s, 3.1 * s, "woodDark", 0, y0, 7.2 * s);
  b.sweptRoof({
    rBottom: 4.0 * s,
    rTop: 0.55 * s,
    height: 2.0 * s,
    sides: 4,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 5.58 * s,
    z: 7.2 * s,
    ry: Math.PI / 4,
    sx: 1.35,
    sz: 0.68,
    upcurl: 0.34 * s,
  });

  // Four Massive 3-Story Corner Stone & Turquoise Fortress Watchtowers!
  for (const sx of [-8.2 * s, 8.2 * s]) {
    for (const sz of [-6.8 * s, 6.8 * s]) {
      b.watchtower({
        x: sx,
        z: sz,
        yBase: y0,
        width: 3.3 * s,
        baseH: 4.4 * s,
        upperH: 3.8 * s,
        roofMat: "turquoise",
        glowMat: "cyanGlow",
      });
    }
  }

  // Elevated Inner Stone Citadel Keep & Sweeping Roof
  b.box(8.2 * s, 8.0 * s, 6.8 * s, "plasterWarm", 0, y0, -0.5 * s);
  b.box(8.8 * s, 3.2 * s, 7.4 * s, "graniteDark", 0, y0, -0.5 * s);
  b.box(9.0 * s, 0.45 * s, 7.6 * s, "crimson", 0, y0 + 7.9 * s, -0.5 * s);
  b.sweptRoof({
    rBottom: 6.9 * s,
    rTop: 0.85 * s,
    height: 3.4 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 8.3 * s,
    z: -0.5 * s,
    ry: Math.PI / 4,
    sx: 1.15,
    sz: 0.96,
    upcurl: 0.42 * s,
  });
  b.goldenFinial(0, y0 + 11.65 * s, -0.5 * s, 1.35 * s);
  return y0 + 15.2 * s;
}

// ASSET 10: Tall Watchtower (23.8m TALL Square Tapered Frontier Beacon Tower!)
function composeAsset10TallWatchtower(b, s = 1.0) {
  b.box(8.8 * s, 0.85 * s, 8.8 * s, "graniteDark", 0, 0, 0);
  b.box(7.4 * s, 4.2 * s, 7.4 * s, "granite", 0, 0.85 * s, 0);
  b.box(2.5 * s, 3.0 * s, 0.7 * s, "crimsonDark", 0, 0.85 * s, 3.65 * s);

  const tiers = [
    { w: 5.8 * s, h: 3.9 * s, rr: 4.8 * s, mat: "crimson" },
    { w: 4.7 * s, h: 3.7 * s, rr: 4.1 * s, mat: "roofAccent" },
    { w: 3.7 * s, h: 3.5 * s, rr: 3.4 * s, mat: "turquoise" },
    { w: 2.9 * s, h: 3.2 * s, rr: 2.9 * s, mat: "crimson" },
  ];
  let curY = 5.05 * s;
  for (const lv of tiers) {
    b.box(lv.w + 0.85 * s, 0.34 * s, lv.w + 0.85 * s, "crimsonDark", 0, curY, 0);
    b.box(lv.w, lv.h, lv.w, "feltWhite", 0, curY + 0.3 * s, 0);
    b.box(lv.w * 0.34, lv.h * 0.46, lv.w + 0.1 * s, "cyanGlow", 0, curY + 1.1 * s, 0);
    b.box(lv.w + 0.1 * s, lv.h * 0.46, lv.w * 0.34, "cyanGlow", 0, curY + 1.1 * s, 0);
    b.sweptRoof({
      rBottom: lv.rr,
      rTop: lv.w * 0.45,
      height: 1.55 * s,
      sides: 4,
      matKey: lv.mat,
      trimMatKey: "gold",
      x: 0,
      yBase: curY + lv.h + 0.25 * s,
      z: 0,
      ry: Math.PI / 4,
      upcurl: 0.32 * s,
    });
    curY += lv.h + 1.35 * s;
  }
  // Open Signal Fire-Basket crowning the Watchtower!
  b.brazier(0, curY + 0.25 * s, 0, 1.45 * s);
  return curY + 3.2 * s;
}

// ASSET 11: Grand Communication Tower (29.8m TALL Octagonal Acoustic Bell & Signal Spire!)
function composeAsset11CommunicationTower(b, s = 1.0) {
  b.cyl(5.8 * s, 6.4 * s, 0.95 * s, 8, "graniteDark", 0, 0, 0, Math.PI / 8);
  b.cyl(4.8 * s, 5.2 * s, 3.0 * s, 8, "granite", 0, 0.95 * s, 0, Math.PI / 8);
  b.stairs(3.0 * s, 1.35 * s, 2.2 * s, 0, 0, 6.0 * s, 0, 5);

  // Twin flanking mini acoustic gong pavilions at base
  for (const side of [-1, 1]) {
    b.cyl(1.6 * s, 1.75 * s, 2.6 * s, 6, "feltCream", side * 4.9 * s, 0.95 * s, 0);
    b.sweptRoof({
      rBottom: 2.3 * s,
      rTop: 0.25 * s,
      height: 1.3 * s,
      sides: 6,
      matKey: "crimson",
      trimMatKey: "gold",
      x: side * 4.9 * s,
      yBase: 3.55 * s,
      z: 0,
      upcurl: 0.24 * s,
    });
  }

  const rings = [
    { r: 3.7 * s, h: 4.0 * s, rr: 5.0 * s, mat: "crimson" },
    { r: 3.0 * s, h: 3.8 * s, rr: 4.2 * s, mat: "roofAccent" },
    { r: 2.4 * s, h: 3.5 * s, rr: 3.5 * s, mat: "turquoise" },
    { r: 1.85 * s, h: 3.2 * s, rr: 2.85 * s, mat: "crimson" },
    { r: 1.4 * s, h: 2.8 * s, rr: 2.25 * s, mat: "gold" },
  ];
  let curY = 3.95 * s;
  for (let idx = 0; idx < rings.length; idx++) {
    const lv = rings[idx];
    b.cyl(lv.r + 0.55 * s, lv.r + 0.35 * s, 0.3 * s, 8, "crimsonDark", 0, curY, 0, Math.PI / 8);
    b.cyl(lv.r * 0.96, lv.r, lv.h, 8, idx % 2 === 0 ? "feltWhite" : "feltCream", 0, curY + 0.28 * s, 0, Math.PI / 8);
    b.pillarRing(8, lv.r + 0.26 * s, curY + 0.28 * s, lv.h, 0, 0, Math.PI / 8, idx % 2 === 0 ? "crimson" : "gold", 0.85 * s);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      b.box(0.55 * s, lv.h * 0.54, 0.22 * s, "glow", Math.sin(a) * lv.r, curY + lv.h * 0.35, Math.cos(a) * lv.r, a);
    }
    b.sweptRoof({
      rBottom: lv.rr,
      rTop: idx === rings.length - 1 ? 0.65 * s : rings[idx + 1].r * 0.96,
      height: 1.4 * s,
      sides: 8,
      matKey: lv.mat,
      trimMatKey: "gold",
      x: 0,
      yBase: curY + lv.h + 0.22 * s,
      z: 0,
      ry: Math.PI / 8,
      upcurl: 0.32 * s,
    });
    curY += lv.h + 1.2 * s;
  }
  // Openwork Golden Belfry & Glowing Harmonic Signal Rings!
  b.cyl(1.0 * s, 1.25 * s, 2.2 * s, 8, "gold", 0, curY, 0);
  b.torus(2.2 * s, 0.11 * s, 6, 16, "glow", 0, curY + 1.2 * s, 0);
  b.goldenFinial(0, curY + 2.15 * s, 0, 1.45 * s);
  return curY + 4.8 * s;
}

// ASSET 12: Massive Creative Arts Palace (3-Pavilion Grand Theater + Twin Sky-Bridged Projection Towers!)
function composeAsset12CreativeArtsPalace(b, s = 1.0) {
  b.box(19.5 * s, 0.75 * s, 15.8 * s, "graniteDark", 0, 0, 0);
  b.box(18.0 * s, 0.7 * s, 14.4 * s, "granite", 0, 0.75 * s, 0);
  b.stairs(5.2 * s, 1.45 * s, 2.8 * s, 0, 0, 8.4 * s, 0, 6);
  const y0 = 1.45 * s;

  // Soaring 2-Story Central Imperial Theater & Cinema Stage Hall
  b.box(10.0 * s, 5.0 * s, 8.4 * s, "feltWhite", 0, y0, -0.5 * s);
  b.box(3.8 * s, 3.6 * s, 0.6 * s, "crimsonDark", 0, y0, 3.7 * s);
  b.box(2.5 * s, 3.0 * s, 0.7 * s, "crimson", 0, y0 + 0.15 * s, 3.74 * s);
  b.box(10.6 * s, 0.42 * s, 9.0 * s, "crimson", 0, y0 + 4.95 * s, -0.5 * s);
  b.sweptRoof({
    rBottom: 7.1 * s,
    rTop: 3.6 * s,
    height: 2.2 * s,
    sides: 4,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 5.32 * s,
    z: -0.5 * s,
    ry: Math.PI / 4,
    sx: 1.16,
    sz: 0.94,
    upcurl: 0.42 * s,
  });

  // Upper Clerestory Lantern Hall + Sweeping Accent Theater Roof
  b.box(6.6 * s, 3.6 * s, 5.4 * s, "feltCream", 0, y0 + 7.35 * s, -0.5 * s);
  b.box(4.8 * s, 1.6 * s, 0.28 * s, "glow", 0, y0 + 8.3 * s, 2.22 * s);
  b.box(4.8 * s, 1.6 * s, 0.28 * s, "glow", 0, y0 + 8.3 * s, -3.22 * s);
  b.sweptRoof({
    rBottom: 5.5 * s,
    rTop: 0.72 * s,
    height: 2.8 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 10.9 * s,
    z: -0.5 * s,
    ry: Math.PI / 4,
    sx: 1.18,
    sz: 0.92,
    upcurl: 0.4 * s,
  });
  b.goldenFinial(0, y0 + 13.65 * s, -0.5 * s, 1.35 * s);

  // Twin Flanking 3-Story Projection & Stage Watchtowers linked by Elevated Golden Sky-Bridges
  for (const side of [-1, 1]) {
    const tx = side * 7.5 * s;
    b.skyBridge({
      x1: side * 4.8 * s,
      z1: -0.5 * s,
      x2: side * 6.0 * s,
      z2: -0.5 * s,
      yFloor: y0 + 4.0 * s,
      width: 1.75 * s,
      height: 2.0 * s,
      roofMat: "gold",
    });
    b.watchtower({
      x: tx,
      z: 0.2 * s,
      yBase: y0,
      width: 3.5 * s,
      baseH: 4.2 * s,
      upperH: 4.2 * s,
      roofMat: "turquoise",
      glowMat: "glow",
    });
    b.brazier(side * 3.6 * s, y0, 5.6 * s, 1.25 * s);
  }
  return y0 + 16.8 * s;
}

// ASSET 13: Imperial Engineering Complex (Twin Tall Brass-Dome Spires Linked by High Sky-Bridge!)
function composeAsset13EngineeringComplex(b, s = 1.0) {
  b.box(16.8 * s, 0.75 * s, 10.6 * s, "graniteDark", 0, 0, 0);
  const y0 = 0.75 * s;

  // Central Arched Granite Turbine Hall underneath the Sky-Bridge
  b.box(5.6 * s, 3.8 * s, 6.2 * s, "granite", 0, y0, 0);
  b.box(3.2 * s, 2.4 * s, 6.4 * s, "cyanGlow", 0, y0 + 0.6 * s, 0);

  for (const side of [-1, 1]) {
    const tx = side * 5.2 * s;
    b.cyl(3.2 * s, 3.65 * s, 5.4 * s, 10, "granite", tx, y0, 0);
    b.cyl(2.8 * s, 3.05 * s, 5.8 * s, 10, "feltWhite", tx, y0 + 5.4 * s, 0);
    b.torus(3.22 * s, 0.16 * s, 6, 12, "crimson", tx, y0 + 5.4 * s, 0);
    b.torus(2.96 * s, 0.16 * s, 6, 12, "gold", tx, y0 + 11.1 * s, 0);
    b.box(0.8 * s, 3.2 * s, 5.8 * s, "cyanGlow", tx, y0 + 6.6 * s, 0);
    b.ribbedDome({
      radius: 3.1 * s,
      height: 3.9 * s,
      matKey: side < 0 ? "roofAccent" : "turquoise",
      ribMatKey: "gold",
      x: tx,
      yBase: y0 + 11.2 * s,
      z: 0,
      ribs: 10,
    });
    b.goldenFinial(tx, y0 + 15.05 * s, 0, 1.05 * s);
  }

  // High Aerial Crimson & Gold Sky-Bridge linking the Twin Engineering Spires!
  b.skyBridge({
    x1: -2.4 * s,
    z1: 0,
    x2: 2.4 * s,
    z2: 0,
    yFloor: y0 + 7.4 * s,
    width: 2.2 * s,
    height: 2.2 * s,
    roofMat: "crimson",
  });
  return y0 + 18.2 * s;
}

// ASSET 14: Large Multi-Wing Technology Headquarters (U-Shaped Courtyard Complex + Triumphal Arch)
function composeAsset14TechHeadquarters(b, s = 1.0) {
  b.box(17.6 * s, 0.65 * s, 14.6 * s, "graniteDark", 0, 0, 0);
  const y0 = 0.65 * s;

  // Grand 2-Story North Command Hall with Sweeping Saddle Roof
  b.box(14.6 * s, 6.2 * s, 5.2 * s, "feltWhite", 0, y0, -4.1 * s);
  b.box(15.2 * s, 0.4 * s, 5.8 * s, "crimson", 0, y0 + 3.2 * s, -4.1 * s);
  b.box(6.4 * s, 1.6 * s, 0.28 * s, "glow", 0, y0 + 4.1 * s, -1.45 * s);
  b.gableRoof({
    width: 6.2 * s,
    depth: 15.6 * s,
    height: 3.1 * s,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 6.18 * s,
    z: -4.1 * s,
    ry: Math.PI * 0.5,
  });

  // Twin Long 2-Story Flanking Wing Galleries enclosing a Landscaped Courtyard
  for (const side of [-1, 1]) {
    const wx = side * 6.2 * s;
    b.box(3.8 * s, 4.9 * s, 8.2 * s, "feltCream", wx, y0, 2.2 * s);
    b.box(4.2 * s, 0.32 * s, 8.6 * s, "woodDark", wx, y0 + 2.5 * s, 2.2 * s);
    b.gableRoof({
      width: 4.3 * s,
      depth: 8.8 * s,
      height: 1.9 * s,
      matKey: "crimson",
      trimMatKey: "gold",
      x: wx,
      yBase: y0 + 4.88 * s,
      z: 2.2 * s,
      ry: 0,
    });
  }

  // Southern Timber Triumphal Arch & Courtyard Pavilion
  b.box(1.6 * s, 4.2 * s, 1.4 * s, "crimson", -3.4 * s, y0, 5.9 * s);
  b.box(1.6 * s, 4.2 * s, 1.4 * s, "crimson", 3.4 * s, y0, 5.9 * s);
  b.box(8.8 * s, 1.15 * s, 1.6 * s, "crimson", 0, y0 + 4.0 * s, 5.9 * s);
  b.box(9.2 * s, 0.28 * s, 1.85 * s, "gold", 0, y0 + 5.15 * s, 5.9 * s);
  b.cyl(1.8 * s, 1.95 * s, 2.2 * s, 8, "feltWhite", 0, y0, 1.2 * s, Math.PI / 8);
  b.sweptRoof({
    rBottom: 2.5 * s,
    rTop: 0.25 * s,
    height: 1.4 * s,
    sides: 8,
    matKey: "turquoise",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 2.2 * s,
    z: 1.2 * s,
    ry: Math.PI / 8,
    upcurl: 0.22 * s,
  });
  return y0 + 11.4 * s;
}

// ASSET 15: Monumental Royal Library (Stepped-Pyramid Scriptorium + Arched Scroll Hall + Rooftop Dome!)
function composeAsset15RoyalLibrary(b, s = 1.0) {
  b.box(14.6 * s, 0.7 * s, 12.2 * s, "graniteDark", 0, 0, 0);
  b.box(13.2 * s, 0.65 * s, 10.8 * s, "marble", 0, 0.7 * s, 0);
  b.stairs(3.8 * s, 1.35 * s, 2.2 * s, 0, 0, 6.6 * s, 0, 5);
  const y0 = 1.35 * s;

  // Broad Ground Reading Veranda & Colonnaded Scroll Hall
  b.box(11.0 * s, 3.8 * s, 8.6 * s, "feltWhite", 0, y0, -0.3 * s);
  for (const px of [-4.6, -2.3, 0, 2.3, 4.6]) {
    b.cyl(0.2 * s, 0.24 * s, 3.8 * s, 8, "crimson", px * s, y0, 4.35 * s);
  }
  b.sweptRoof({
    rBottom: 7.4 * s,
    rTop: 4.6 * s,
    height: 1.8 * s,
    sides: 4,
    matKey: "lapis",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 3.78 * s,
    z: -0.3 * s,
    ry: Math.PI / 4,
    sx: 1.18,
    sz: 0.94,
    upcurl: 0.32 * s,
  });

  // Stepped Upper Clerestory Archive Drum + Golden-Ribbed Scriptorium Lantern Dome!
  b.box(7.2 * s, 3.2 * s, 5.8 * s, "feltCream", 0, y0 + 5.45 * s, -0.3 * s);
  b.box(5.0 * s, 1.5 * s, 0.25 * s, "glow", 0, y0 + 6.25 * s, 2.62 * s);
  b.gableRoof({
    width: 6.4 * s,
    depth: 8.0 * s,
    height: 2.15 * s,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 8.6 * s,
    z: -0.3 * s,
    ry: Math.PI * 0.5,
  });
  b.ribbedDome({
    radius: 2.15 * s,
    height: 2.4 * s,
    matKey: "gold",
    ribMatKey: "crimson",
    x: 0,
    yBase: y0 + 10.35 * s,
    z: -0.3 * s,
    ribs: 8,
  });
  return y0 + 13.3 * s;
}

// ASSET 16: Horse Relay Station (Intimate Small Single-Story Örtöö Post — 7.5x Smaller Contrast!)
function composeAsset16HorseRelayStation(b) {
  b.box(5.4, 0.26, 4.4, "granite", 0, 0, 0);
  // Open-front larch timber horse stable
  b.box(3.0, 2.0, 2.8, "wood", 0.9, 0.26, -0.4);
  b.box(2.5, 1.5, 0.3, "woodDark", 0.9, 0.26, 0.92);
  b.gableRoof({
    width: 3.3,
    depth: 3.2,
    height: 1.15,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0.9,
    yBase: 2.25,
    z: -0.4,
    ry: 0,
  });
  // Small courier yurt tent beside the stable + hitching rail + golden hay bales
  b.royalGer({
    radius: 1.3,
    wallH: 1.15,
    roofH: 0.9,
    x: -1.5,
    yBase: 0.26,
    z: -0.25,
    doorYaw: 0,
    bandMatKey: "crimson",
    trimMatKey: "gold",
    roofMatKey: "feltCream",
  });
  b.cyl(0.08, 0.095, 1.08, 6, "woodDark", 0.25, 0.26, 1.8);
  b.cyl(0.08, 0.095, 1.08, 6, "woodDark", 2.1, 0.26, 1.8);
  b.box(2.05, 0.11, 0.11, "wood", 1.18, 1.05, 1.8);
  b.cyl(0.42, 0.56, 0.7, 7, "hay", 2.15, 0.26, 1.2);
  return 3.75;
}

// ASSET 17: Traditional Craftsman Complex (Soaring Tapered Smelter Chimney Foundry OR Cozy Craft Booth!)
function composeAsset17CraftsmanComplex(b, tier) {
  if (tier === "small") {
    // Cozy Single-Story Artisan Booth & Anvil Stall (~4.8m wide, 4.3m tall)
    b.box(4.8, 0.28, 4.0, "graniteDark", 0, 0, 0);
    b.box(3.7, 2.15, 2.9, "plasterWarm", -0.2, 0.28, -0.15);
    b.box(0.9, 1.5, 0.26, "crimson", -0.9, 0.28, 1.32);
    b.box(0.85, 0.78, 0.2, "glow", 0.55, 1.15, 1.3);
    b.gableRoof({
      width: 3.4,
      depth: 4.3,
      height: 1.35,
      matKey: "roofAccent",
      trimMatKey: "gold",
      x: -0.2,
      yBase: 2.42,
      z: -0.15,
      ry: Math.PI * 0.5,
    });
    b.box(0.6, 0.42, 0.36, "iron", 1.7, 0.56, 1.25);
    b.box(0.42, 0.32, 0.42, "woodDark", 1.7, 0.28, 1.25);
    return 4.15;
  }

  const s = tier === "large" ? 1.15 : 0.74;
  // Asymmetric Master Blacksmith & Craft Foundry with Soaring Tapered Stone Smelter Chimney!
  b.box(12.2 * s, 0.6 * s, 9.2 * s, "graniteDark", 0, 0, 0);
  const y0 = 0.6 * s;
  b.box(7.6 * s, 1.8 * s, 6.2 * s, "granite", -1.5 * s, y0, -0.5 * s);
  b.box(7.3 * s, 3.2 * s, 5.9 * s, "plasterWarm", -1.5 * s, y0 + 1.8 * s, -0.5 * s);
  b.gableRoof({
    width: 6.8 * s,
    depth: 8.2 * s,
    height: 2.8 * s,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: -1.5 * s,
    yBase: y0 + 4.98 * s,
    z: -0.5 * s,
    ry: Math.PI * 0.5,
  });
  // Soaring Asymmetric Tapered Stone Forge Chimney Stack (reaches 16.5m on large foundry!)
  b.cyl(0.9 * s, 2.0 * s, 13.0 * s, 4, "graniteDark", 3.9 * s, y0, -1.7 * s, Math.PI / 4);
  b.box(2.25 * s, 0.4 * s, 2.25 * s, "graniteLight", 3.9 * s, y0 + 12.8 * s, -1.7 * s);
  b.sphere(0.68 * s, 7, 6, "forgeGlow", 3.9 * s, y0 + 13.5 * s, -1.7 * s);
  // Open Glowing Molten Hearth & Timber Forge Canopy
  b.box(3.2 * s, 2.3 * s, 2.8 * s, "granite", 3.6 * s, y0, 1.9 * s);
  b.box(1.7 * s, 1.25 * s, 1.7 * s, "forgeGlow", 3.6 * s, y0 + 0.65 * s, 2.4 * s);
  b.box(3.8 * s, 0.24 * s, 3.6 * s, "woodDark", 3.5 * s, y0 + 3.3 * s, 1.9 * s, 0, 0.16, 0);
  return y0 + 13.8 * s;
}

// ASSET 18: Grand Ceremonial Hall (Wide Colonnaded Mongolian Assembly Hall with Broad Sweeping Roof!)
function composeAsset18CeremonialHall(b, s = 1.0) {
  b.box(14.0 * s, 0.65 * s, 10.6 * s, "graniteDark", 0, 0, 0);
  b.box(12.8 * s, 0.55 * s, 9.4 * s, "marble", 0, 0.65 * s, 0);
  b.stairs(4.6 * s, 1.2 * s, 2.2 * s, 0, 0, 5.8 * s, 0, 5);
  const y0 = 1.2 * s;

  // Wide Crimson-Colonnaded Ceremonial Hall
  b.box(11.4 * s, 4.4 * s, 7.0 * s, "feltWhite", 0, y0, -0.4 * s);
  for (const px of [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0]) {
    b.cyl(0.22 * s, 0.26 * s, 4.4 * s, 8, "crimson", px * s, y0, 3.45 * s);
  }
  b.box(2.6 * s, 3.2 * s, 0.5 * s, "crimsonDark", 0, y0, 3.18 * s);
  b.box(12.0 * s, 0.42 * s, 7.8 * s, "crimson", 0, y0 + 4.35 * s, -0.4 * s);
  // Broad Double-Swept Upturned Mongolian Assembly Roof
  b.sweptRoof({
    rBottom: 7.2 * s,
    rTop: 2.2 * s,
    height: 2.2 * s,
    sides: 4,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 4.72 * s,
    z: -0.4 * s,
    ry: Math.PI / 4,
    sx: 1.32,
    sz: 0.86,
    upcurl: 0.4 * s,
  });
  b.cyl(2.1 * s, 2.25 * s, 1.9 * s, 8, "feltCream", 0, y0 + 6.75 * s, -0.4 * s, Math.PI / 8);
  b.sweptRoof({
    rBottom: 3.1 * s,
    rTop: 0.35 * s,
    height: 1.7 * s,
    sides: 8,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 8.6 * s,
    z: -0.4 * s,
    ry: Math.PI / 8,
    upcurl: 0.28 * s,
  });
  b.goldenFinial(0, y0 + 10.25 * s, -0.4 * s, 0.95 * s);
  return y0 + 12.0 * s;
}

// ASSET 19: Large Imperial Courtyard Complex (Walled L-Wing Compound OR Compact Steppe Homestead!)
function composeAsset19CourtyardComplex(b, project) {
  if (project.sizeTier === "small") {
    if (project.archStyle === "royal_ger") {
      // Intimate Small Single-Story Nomadic Felt Homestead (~4.8m wide, 3.9m tall)
      b.royalGer({
        radius: 2.2,
        wallH: 1.7,
        roofH: 1.3,
        x: 0,
        yBase: 0,
        z: 0,
        doorYaw: 0,
        bandMatKey: "crimson",
        trimMatKey: "trimAccent",
        roofMatKey: "feltCream",
      });
      b.cyl(0.09, 0.12, 1.65, 6, "woodDark", -2.6, 0, 1.25);
      b.box(0.24, 0.16, 0.24, "gold", -2.6, 1.6, 1.25);
      return 3.7;
    }
    // Small Steppe Courtyard Courier Kiosk (~5.0m wide, 4.4m tall)
    b.box(5.0, 0.32, 4.2, "granite", 0, 0, 0);
    b.box(4.0, 2.25, 3.1, "feltCream", 0, 0.32, -0.1);
    b.box(1.1, 1.65, 0.28, "crimson", 0, 0.32, 1.48);
    b.sweptRoof({
      rBottom: 3.0,
      rTop: 0.38,
      height: 1.45,
      sides: 4,
      matKey: "roofAccent",
      trimMatKey: "gold",
      x: 0,
      yBase: 2.55,
      z: -0.1,
      ry: Math.PI / 4,
      sx: 1.14,
      sz: 0.9,
      upcurl: 0.24,
    });
    return 4.25;
  }

  const s = project.sizeTier === "large" ? 1.05 : 0.72;
  // Walled L-Shaped Imperial Courtyard & Dispatch Compound!
  b.box(14.0 * s, 0.55 * s, 11.4 * s, "granite", 0, 0, 0);
  const y0 = 0.55 * s;
  b.rampartWall(-6.4 * s, 5.1 * s, -1.6 * s, 5.1 * s, y0, 2.0 * s, 0.55 * s);
  b.rampartWall(1.6 * s, 5.1 * s, 6.4 * s, 5.1 * s, y0, 2.0 * s, 0.55 * s);
  b.rampartWall(6.4 * s, -5.1 * s, 6.4 * s, 5.1 * s, y0, 2.0 * s, 0.55 * s);
  // Main Long Timber-Framed Rear Hall
  b.box(11.2 * s, 4.6 * s, 5.2 * s, "feltCream", 0, y0, -2.2 * s);
  b.gableRoof({
    width: 5.8 * s,
    depth: 12.0 * s,
    height: 2.6 * s,
    matKey: "roofAccent",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 4.58 * s,
    z: -2.2 * s,
    ry: Math.PI * 0.5,
  });
  // Projecting West L-Wing Hall
  b.box(4.8 * s, 3.6 * s, 5.4 * s, "feltWhite", -3.2 * s, y0, 2.2 * s);
  b.gableRoof({
    width: 5.3 * s,
    depth: 5.8 * s,
    height: 1.85 * s,
    matKey: "crimson",
    trimMatKey: "gold",
    x: -3.2 * s,
    yBase: y0 + 3.58 * s,
    z: 2.2 * s,
    ry: 0,
  });
  // Steppe Dispatch Cart inside East Courtyard
  b.box(2.1 * s, 0.75 * s, 1.3 * s, "wood", 3.1 * s, y0 + 0.5 * s, 2.2 * s, 0.15);
  b.torus(0.48 * s, 0.09 * s, 6, 10, "woodDark", 2.5 * s, y0 + 0.48 * s, 2.85 * s, 0, 0.15, 0);
  b.torus(0.48 * s, 0.09 * s, 6, 10, "woodDark", 3.7 * s, y0 + 0.48 * s, 2.7 * s, 0, 0.15, 0);
  return y0 + 8.6 * s;
}

// ---------------- Product Architectural Router (Routes all 54 Products to their V2 Asset) ----------------

function buildProductV2Asset(creation, project, seedIndex = 0) {
  const roofAccent = getAccentMaterial(project.colorHex, 0.43, 0.11);
  const trimAccent = getAccentMaterial(project.accentHex, 0.35, 0.18);
  const b = new V2ArchComposer({ roofAccent, trimAccent });
  const animators = [];
  const tier = project.sizeTier || "medium";
  const assetType = project.v2AssetType || "courtyard_complex";

  // Genuine structural scale factor ONLY where an asset appears across multiple tiers (never flat clones)
  const tierScale =
    tier === "landmark"
      ? 1.0
      : tier === "monumental"
        ? 0.92
        : tier === "large"
          ? 0.74
          : tier === "medium"
            ? 0.56
            : 0.45;

  let emblemY = 6.0;
  let emblemScale =
    tier === "landmark" ? 1.45 : tier === "monumental" ? 1.22 : tier === "large" ? 1.0 : tier === "medium" ? 0.82 : 0.65;

  switch (assetType) {
    case "golden_khan_residence":
      emblemY = composeAsset02GoldenKhanResidence(b, tier === "monumental" ? 1.0 : 0.78);
      break;
    case "imperial_admin_complex":
      emblemY = composeAsset03ImperialAdminComplex(b, tier === "monumental" ? 1.0 : 0.62);
      break;
    case "knowledge_palace":
      emblemY = composeAsset04KnowledgePalace(b, tier === "landmark" ? 1.0 : 0.68);
      break;
    case "observatory_tower":
      emblemY = composeAsset05ObservatoryTower(b, tier === "landmark" ? 1.0 : 0.72);
      break;
    case "imperial_academy":
      emblemY = composeAsset06ImperialAcademy(b, tier === "landmark" ? 1.0 : 0.68);
      break;
    case "trading_palace":
      emblemY = composeAsset07TradingPalace(b, tier === "landmark" ? 1.0 : 0.68);
      break;
    case "stone_fortress":
      emblemY = composeAsset08StoneFortress(b, tier === "monumental" ? 1.0 : 0.72);
      break;
    case "tall_watchtower":
      emblemY = composeAsset10TallWatchtower(b, tier === "monumental" ? 1.0 : 0.56);
      break;
    case "communication_tower":
      emblemY = composeAsset11CommunicationTower(b, tier === "landmark" ? 1.0 : tier === "large" ? 0.66 : 0.48);
      break;
    case "creative_arts_palace":
      emblemY = composeAsset12CreativeArtsPalace(b, tier === "landmark" ? 1.0 : tier === "monumental" ? 0.84 : tier === "large" ? 0.66 : 0.52);
      break;
    case "engineering_complex":
      emblemY = composeAsset13EngineeringComplex(b, tier === "monumental" ? 1.0 : 0.58);
      break;
    case "tech_headquarters":
      emblemY = composeAsset14TechHeadquarters(b, tier === "monumental" ? 1.0 : tier === "large" ? 0.74 : 0.54);
      break;
    case "royal_library":
      emblemY = composeAsset15RoyalLibrary(b, tier === "large" ? 0.92 : 0.64);
      break;
    case "horse_relay_station":
      emblemY = composeAsset16HorseRelayStation(b);
      break;
    case "craftsman_complex":
      emblemY = composeAsset17CraftsmanComplex(b, tier);
      break;
    case "ceremonial_hall":
      emblemY = composeAsset18CeremonialHall(b, tier === "large" ? 0.94 : 0.62);
      break;
    case "courtyard_complex":
    default:
      emblemY = composeAsset19CourtyardComplex(b, project);
      break;
  }

  const useLOD = tier === "landmark" || tier === "monumental";
  const { group, disposables, topY, maxR } = b.finalize(creation.id, {
    enableLOD: useLOD,
    proxyRoofMat: "roofAccent",
  });

  // Add swaying Mongolian horse-tail banners on Enormous Landmarks & Monumental buildings
  if (tier === "landmark") {
    for (const side of [-1, 1]) {
      addSwayingBanner(group, animators, disposables, {
        x: side * Math.min(9.6, maxR * 0.74),
        yBase: 0.75,
        z: Math.min(7.8, maxR * 0.58),
        poleH: 6.2,
        bannerMat: SHARED_MATS.plume,
        trimMat: trimAccent,
        phase: seedIndex * 0.7 + (side > 0 ? 1.6 : 0),
        creationId: creation.id,
      });
    }
  } else if (tier === "monumental") {
    addSwayingBanner(group, animators, disposables, {
      x: Math.min(7.5, maxR * 0.72),
      yBase: 0.65,
      z: Math.min(6.2, maxR * 0.56),
      poleH: 5.2,
      bannerMat: SHARED_MATS.plume,
      trimMat: trimAccent,
      phase: seedIndex * 0.7,
      creationId: creation.id,
    });
  }

  addAnimatedProjectEmblem(group, animators, disposables, {
    emblem: project.emblem,
    y: Math.max(emblemY, topY + 0.3),
    accentHex: project.accentHex,
    creationId: creation.id,
    phase: seedIndex * 0.61,
    scale: emblemScale,
  });

  group.userData.topY = Math.max(topY, emblemY) + 1.2 * emblemScale;
  group.userData.footprintRadius = Math.max(2.4, Math.min(12.2, maxR * 0.86 + 0.25));
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = assetType;
  group.userData.archStyle = project.archStyle;
  group.userData.sizeTier = tier;
  group.userData.tierScale = tierScale;
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t, motion) => {
    for (const fn of animators) fn(t, motion);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

// =========================================================================
// ASSET 09: HUGE IMPERIAL GATE COMPLEX (22m WIDE x 18.5m TALL!)
// =========================================================================

function buildAsset09HugeImperialGateComplex(creation) {
  const b = new V2ArchComposer();
  const animators = [];

  b.box(22.0, 0.85, 7.6, "graniteDark", 0, 0, 0);
  const y0 = 0.85;

  // Sweeping Flanking Crenellated Curtain Ramparts
  b.rampartWall(-10.4, 0, -7.8, 0, y0, 4.4, 1.4);
  b.rampartWall(7.8, 0, 10.4, 0, y0, 4.4, 1.4);

  // Twin Towering 4-Story Flanking Kharkhorum Fortress Watchtowers!
  for (const side of [-1, 1]) {
    const tx = side * 7.6;
    b.box(4.6, 4.6, 5.0, "granite", tx, y0, 0);
    b.box(4.1, 4.2, 4.5, "feltWhite", tx, y0 + 4.6, 0);
    b.box(4.65, 0.44, 5.05, "crimson", tx, y0 + 8.65, 0);
    b.box(1.2, 1.75, 0.28, "glow", tx, y0 + 6.0, 2.3);
    b.box(1.2, 1.75, 0.28, "glow", tx, y0 + 6.0, -2.3);
    b.sweptRoof({
      rBottom: 4.2,
      rTop: 0.42,
      height: 2.8,
      sides: 4,
      matKey: "turquoise",
      trimMatKey: "gold",
      x: tx,
      yBase: y0 + 9.05,
      z: 0,
      ry: Math.PI / 4,
      upcurl: 0.42,
    });
    b.goldenFinial(tx, y0 + 11.8, 0, 1.15);
  }

  // Colossal 3-Arch Central Imperial Boulevard Portal & 2-Story Ceremonial Gate Pavilion
  for (const cx of [-4.4, -2.5, 2.5, 4.4]) {
    b.cyl(0.38, 0.45, 6.8, 8, "crimson", cx, y0, 0);
  }
  b.box(11.6, 1.6, 2.8, "crimson", 0, y0 + 6.4, 0);
  b.box(4.6, 1.25, 3.05, "gold", 0, y0 + 6.6, 0);
  b.box(12.2, 0.42, 3.15, "turquoise", 0, y0 + 8.0, 0);

  // Upper 2-Story Imperial Gate Pavilion spanning above the arch!
  b.box(9.0, 3.4, 4.0, "feltWhite", 0, y0 + 8.4, 0);
  b.pillarRing(8, 3.9, y0 + 8.4, 3.4, 0, 0, Math.PI / 8, "crimson", 1.05);
  b.box(4.0, 1.5, 0.28, "glow", 0, y0 + 9.3, 2.04);
  b.sweptRoof({
    rBottom: 7.0,
    rTop: 0.85,
    height: 3.3,
    sides: 4,
    matKey: "crimson",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 11.75,
    z: 0,
    ry: Math.PI / 4,
    sx: 1.42,
    sz: 0.72,
    upcurl: 0.46,
  });
  b.goldenFinial(0, y0 + 15.0, 0, 1.55);

  b.brazier(-4.6, y0, 2.8, 1.38);
  b.brazier(4.6, y0, 2.8, 1.38);

  const { group, disposables, topY, maxR } = b.finalize(creation.id, {
    enableLOD: true,
    proxyRoofMat: "crimson",
  });
  for (const side of [-1, 1]) {
    for (const [sz, ph, mat] of [
      [2.6, 0, SHARED_MATS.crimson],
      [-2.6, 2.1, SHARED_MATS.gold],
    ]) {
      addSwayingBanner(group, animators, disposables, {
        x: side * 9.8,
        yBase: y0,
        z: sz,
        poleH: 6.8,
        bannerMat: SHARED_MATS.plume,
        trimMat: mat,
        phase: ph + (side > 0 ? 1.4 : 0),
        creationId: creation.id,
      });
    }
  }
  group.userData.topY = topY + 0.5;
  group.userData.footprintRadius = Math.max(10.5, maxR * 0.84);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "imperial_gate_complex";
  group.userData.archStyle = "imperial_gate";
  group.userData.sizeTier = "landmark";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t) => {
    for (const fn of animators) fn(t);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

// =========================================================================
// ASSET 20: UNIQUE MONGOLIAN CULTURAL MONUMENTS (5 Sculpted Kharkhorum Monuments)
// =========================================================================

function buildAsset20BronzeWarhorseMonument(creation) {
  const b = new V2ArchComposer();
  b.box(5.6, 0.7, 6.4, "graniteDark", 0, 0, 0);
  b.box(4.6, 0.7, 5.4, "granite", 0, 0.7, 0);
  b.box(3.3, 2.2, 4.0, "graniteLight", 0, 1.4, 0);
  b.box(3.6, 0.3, 4.3, "gold", 0, 3.6, 0);
  const y0 = 3.9;

  b.addGeo(new THREE.BoxGeometry(1.18, 1.4, 2.6), "bronze", 0, y0 + 1.72, -0.05, -0.24, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.22, 0.17, 1.5, 8), "bronze", -0.4, y0 + 0.75, -0.95, 0.12, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.22, 0.17, 1.5, 8), "bronze", 0.4, y0 + 0.75, -0.95, 0.12, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.2, 0.14, 1.45, 8), "bronze", -0.4, y0 + 1.25, 1.08, -0.78, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.2, 0.14, 1.45, 8), "bronze", 0.4, y0 + 1.45, 1.28, -1.05, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.29, 0.46, 1.5, 8), "bronze", 0, y0 + 2.75, 1.02, 0.42, 0, 0);
  b.addGeo(new THREE.BoxGeometry(0.52, 0.52, 1.05), "gold", 0, y0 + 3.4, 1.5, 0.22, 0, 0);
  b.addGeo(new THREE.ConeGeometry(0.24, 1.6, 7), "bronze", 0, y0 + 1.2, -1.62, -0.45, 0, 0);
  b.cyl(0.32, 0.42, 1.35, 8, "gold", 0, y0 + 2.35, -0.15);
  b.sphere(0.31, 8, 6, "bronze", 0, y0 + 3.9, -0.12);
  b.cyl(0.065, 0.34, 0.42, 8, "gold", 0, y0 + 4.12, -0.12);
  b.cyl(0.06, 0.06, 3.2, 6, "gold", 0.62, y0 + 2.55, 0.12);
  b.box(0.68, 0.88, 0.12, "crimson", 0.96, y0 + 4.65, 0.12);

  const { group, disposables, topY, maxR } = b.finalize(creation.id);
  group.userData.topY = topY + 0.45;
  group.userData.footprintRadius = Math.max(3.8, maxR + 0.25);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "horse_monument";
  group.userData.animatorCount = 0;
  group.userData.animate = null;
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

function buildAsset20StoneTurtleMonument(creation) {
  const b = new V2ArchComposer();
  const animators = [];
  b.box(5.4, 0.55, 6.2, "graniteDark", 0, 0, 0);
  const y0 = 0.55;
  for (const sx of [-1.5, 1.5]) {
    for (const sz of [-1.5, 1.5]) {
      b.cyl(0.45, 0.54, 1.0, 8, "graniteDark", sx, y0, sz);
    }
  }
  b.sphere(2.15, 12, 8, "granite", 0, y0 + 1.25, 0, 0.96, 0.64, 1.18);
  b.torus(1.96, 0.18, 6, 12, "graniteLight", 0, y0 + 1.08, 0, Math.PI * 0.5, 0, 0);
  b.torus(1.5, 0.12, 6, 8, "graniteDark", 0, y0 + 1.78, 0, Math.PI * 0.5, 0, 0);
  b.addGeo(new THREE.CylinderGeometry(0.5, 0.62, 1.45, 8), "graniteLight", 0, y0 + 1.68, 2.38, 0.72, 0, 0);
  b.sphere(0.64, 8, 6, "graniteLight", 0, y0 + 2.22, 2.95, 0.92, 0.85, 1.15);
  b.sphere(0.12, 6, 6, "graniteDark", -0.3, y0 + 2.4, 3.38);
  b.sphere(0.12, 6, 6, "graniteDark", 0.3, y0 + 2.4, 3.38);
  b.box(1.68, 0.42, 1.0, "graniteDark", 0, y0 + 2.4, -0.1);
  b.box(1.42, 3.9, 0.56, "graniteLight", 0, y0 + 2.8, -0.1);
  b.box(0.85, 3.0, 0.62, "gold", 0, y0 + 3.2, -0.1);
  b.box(1.78, 0.54, 0.8, "graniteDark", 0, y0 + 6.68, -0.1);
  b.goldenFinial(0, y0 + 7.2, -0.1, 0.62);

  const { group, disposables, topY, maxR } = b.finalize(creation.id);
  const khPivot = new THREE.Group();
  khPivot.position.set(0.8, y0 + 6.3, -0.1);
  const khGeo = new THREE.BoxGeometry(0.2, 1.65, 0.42);
  const khMesh = new THREE.Mesh(khGeo, SHARED_MATS.khadag);
  khMesh.position.set(0.14, -0.78, 0);
  khMesh.userData.creationId = creation.id;
  khPivot.add(khMesh);
  group.add(khPivot);
  disposables.push(khGeo);
  animators.push((t) => {
    khPivot.rotation.z = 0.22 + Math.sin(t * 2.2) * 0.16;
  });

  group.userData.topY = topY + 0.45;
  group.userData.footprintRadius = Math.max(3.6, maxR + 0.2);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "stone_turtle";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t) => {
    for (const fn of animators) fn(t);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

function buildAsset20NineWhiteBannersMonument(creation) {
  const b = new V2ArchComposer();
  const animators = [];
  b.cyl(4.4, 4.9, 0.72, 12, "graniteDark", 0, 0, 0);
  b.cyl(3.6, 3.9, 0.58, 12, "granite", 0, 0.72, 0);
  b.cyl(2.85, 3.05, 0.4, 12, "crimson", 0, 1.3, 0);
  b.torus(2.9, 0.1, 6, 16, "gold", 0, 1.68, 0);

  const { group, disposables, maxR } = b.finalize(creation.id);
  addSwayingBanner(group, animators, disposables, {
    x: 0,
    yBase: 1.7,
    z: 0,
    poleH: 9.8,
    bannerMat: SHARED_MATS.plume,
    trimMat: SHARED_MATS.gold,
    phase: 0,
    creationId: creation.id,
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addSwayingBanner(group, animators, disposables, {
      x: Math.sin(a) * 2.35,
      yBase: 1.48,
      z: Math.cos(a) * 2.35,
      poleH: 7.2,
      bannerMat: SHARED_MATS.plume,
      trimMat: SHARED_MATS.crimson,
      phase: i * 0.78,
      creationId: creation.id,
    });
  }

  group.userData.topY = 12.2;
  group.userData.footprintRadius = Math.max(4.6, maxR + 0.25);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "nine_banners";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t) => {
    for (const fn of animators) fn(t);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

function buildAsset20SacredOvooMonument(creation) {
  const b = new V2ArchComposer();
  const animators = [];
  b.cyl(3.2, 3.85, 1.0, 10, "graniteDark", 0, 0, 0);
  b.cyl(2.4, 3.05, 1.05, 9, "granite", 0, 0.98, 0, 0.3);
  b.cyl(1.55, 2.3, 1.0, 8, "graniteLight", 0, 2.0, 0, 0.7);
  b.cyl(0.8, 1.45, 0.85, 7, "granite", 0, 2.95, 0, 1.1);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    b.sphere(0.54, 6, 5, i % 2 === 0 ? "graniteLight" : "graniteDark", Math.sin(a) * 3.0, 0.4, Math.cos(a) * 3.0);
  }
  b.cyl(0.095, 0.14, 5.4, 6, "wood", 0, 2.6, 0);
  b.addGeo(new THREE.CylinderGeometry(0.07, 0.095, 4.0, 6), "wood", -0.65, 4.25, 0.22, 0.14, 0, 0.22);
  b.addGeo(new THREE.CylinderGeometry(0.07, 0.095, 3.9, 6), "wood", 0.62, 4.2, -0.28, -0.16, 0, -0.2);

  const { group, disposables, topY, maxR } = b.finalize(creation.id);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.sin(a) * 0.32, 7.0 - i * 0.28, Math.cos(a) * 0.32);
    const geo = new THREE.BoxGeometry(0.16, 1.75, 0.4);
    const mesh = new THREE.Mesh(geo, i % 2 === 0 ? SHARED_MATS.khadag : SHARED_MATS.saffron);
    mesh.position.set(Math.sin(a) * 0.28, -0.82, Math.cos(a) * 0.28);
    mesh.userData.creationId = creation.id;
    pivot.add(mesh);
    group.add(pivot);
    disposables.push(geo);
    animators.push((t) => {
      pivot.rotation.z = Math.sin(t * 2.3 + i * 1.4) * 0.24;
      pivot.rotation.x = Math.cos(t * 1.8 + i) * 0.14;
    });
  }

  group.userData.topY = topY + 0.55;
  group.userData.footprintRadius = Math.max(3.8, maxR + 0.2);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "golden_ovoo";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t) => {
    for (const fn of animators) fn(t);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

function buildAsset20OrtooDispatchPavilion(creation) {
  const b = new V2ArchComposer();
  b.cyl(2.1, 2.35, 0.48, 8, "granite", 0, 0, 0, Math.PI / 8);
  const y0 = 0.48;
  b.pillarRing(4, 1.42, y0, 2.75, 0, 0, Math.PI / 4, "crimson", 0.92);
  b.box(0.95, 2.1, 0.46, "woodDark", 0, y0, 0);
  b.box(0.66, 1.32, 0.56, "gold", 0, y0 + 0.6, 0);
  b.box(0.36, 0.52, 0.6, "glow", 0, y0 + 0.98, 0);
  b.sweptRoof({
    rBottom: 2.55,
    rTop: 0.25,
    height: 1.45,
    sides: 4,
    matKey: "turquoise",
    trimMatKey: "gold",
    x: 0,
    yBase: y0 + 2.72,
    z: 0,
    ry: Math.PI / 4,
    upcurl: 0.26,
  });
  b.goldenFinial(0, y0 + 4.12, 0, 0.72);

  const { group, disposables, topY, maxR } = b.finalize(creation.id);
  group.userData.topY = topY + 0.4;
  group.userData.footprintRadius = Math.max(2.6, maxR + 0.2);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "ortoo_dispatch";
  group.userData.animatorCount = 0;
  group.userData.animate = null;
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

function buildAsset20SilverTreeFountain(creation) {
  const b = new V2ArchComposer();
  const animators = [];

  // Stepped octagonal Kharkhorum marble & granite fountain basin
  b.cyl(5.2, 5.7, 0.55, 8, "graniteDark", 0, 0, 0, Math.PI / 8);
  b.cyl(4.5, 4.9, 0.85, 8, "marble", 0, 0.55, 0, Math.PI / 8);
  // Shimmering turquoise-blue sacred pool surface
  b.cyl(4.05, 4.05, 0.14, 16, "turquoise", 0, 1.24, 0);
  b.torus(4.35, 0.16, 6, 8, "gold", 0, 1.4, 0, Math.PI * 0.5, 0, Math.PI / 8);

  // Four silver-carved guardian lions around the base of the tree
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lx = Math.sin(a) * 2.15;
    const lz = Math.cos(a) * 2.15;
    b.box(0.85, 1.15, 1.35, "marble", lx, 1.35, lz, a);
    b.sphere(0.45, 8, 6, "gold", Math.sin(a) * 2.65, 2.25, Math.cos(a) * 2.65);
  }

  // Iconic sculpted Kharkhorum Silver Tree trunk & flaring boughs
  b.cyl(0.68, 1.15, 4.6, 10, "marble", 0, 1.3, 0);
  b.cyl(0.48, 0.72, 3.2, 10, "marble", 0, 5.8, 0);
  b.torus(0.92, 0.14, 6, 12, "gold", 0, 4.2, 0);
  b.torus(0.7, 0.12, 6, 12, "gold", 0, 6.4, 0);

  // Sweeping metallic silver branches & golden fruit orbs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bx = Math.sin(a) * 1.85;
    const bz = Math.cos(a) * 1.85;
    b.addGeo(new THREE.CylinderGeometry(0.14, 0.28, 3.3, 7), "marble", bx * 0.62, 6.45, bz * 0.62, Math.cos(a) * 0.68, 0, -Math.sin(a) * 0.68);
    b.sphere(0.75, 8, 6, "marble", bx, 7.8, bz);
    b.sphere(0.32, 8, 6, "gold", bx * 1.18, 7.55, bz * 1.18);
  }
  // Upper crown canopy & Golden Imperial Herald Finial
  b.sphere(1.35, 10, 8, "marble", 0, 8.95, 0);
  b.goldenFinial(0, 9.95, 0, 1.25);

  const { group, disposables, topY, maxR } = b.finalize(creation.id);

  // Animated shimmering water arcs & floating silver-blue water droplets
  const dropletGeo = new THREE.SphereGeometry(0.18, 6, 6);
  disposables.push(dropletGeo);
  const droplets = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(dropletGeo, SHARED_MATS.cyanGlow);
    m.userData.creationId = creation.id;
    group.add(m);
    droplets.push({ mesh: m, arm: i % 4, phase: (i / 16) * Math.PI * 2 });
  }
  animators.push((t) => {
    for (let i = 0; i < droplets.length; i++) {
      const d = droplets[i];
      const u = ((t * 0.85 + d.phase) % 1 + 1) % 1;
      const a = (d.arm / 4) * Math.PI * 2 + Math.PI / 4;
      const dist = 1.6 + u * 2.25;
      const y = 2.45 + Math.sin(u * Math.PI) * 1.55 - u * 1.05;
      d.mesh.position.set(Math.sin(a) * dist, Math.max(1.35, y), Math.cos(a) * dist);
      const sc = 0.65 + Math.sin(u * Math.PI) * 0.55;
      d.mesh.scale.setScalar(sc);
    }
  });

  group.userData.topY = topY + 0.5;
  group.userData.footprintRadius = Math.max(5.8, maxR + 0.35);
  group.userData.isMongolianAsset = true;
  group.userData.isV2Asset = true;
  group.userData.assetType = "cultural_monument";
  group.userData.archStyle = "silver_tree";
  group.userData.animatorCount = animators.length;
  group.userData.animate = (t) => {
    for (const fn of animators) fn(t);
  };
  group.userData.dispose = () => {
    for (const g of disposables) g.dispose();
  };
  return group;
}

// ---------------- Complete 20-Asset Public Registry & Entry Point ----------------

export const MONGOLIAN_V2_ASSETS = [
  "gigantic_imperial_palace",
  "golden_khan_residence",
  "imperial_admin_complex",
  "knowledge_palace",
  "observatory_tower",
  "imperial_academy",
  "trading_palace",
  "stone_fortress",
  "imperial_gate_complex",
  "tall_watchtower",
  "communication_tower",
  "creative_arts_palace",
  "engineering_complex",
  "tech_headquarters",
  "royal_library",
  "horse_relay_station",
  "craftsman_complex",
  "ceremonial_hall",
  "courtyard_complex",
  "cultural_monument",
];

/**
 * RAINY WORLD V3 — Builds independent procedural Mongolian Imperial Architecture
 * with real THREE.LOD optimization for ALL island buildings, Kharkhorum monuments & dynamic admin landmarks.
 * Returns null for living creatures (horses, camels, sheep, yaks, eagles) & user-added freeform builds.
 */
export function buildMongolianArchitectureV2Group(creation, options = {}) {
  if (!creation?.id || creation.architecture === "urban") return null;
  const seedIndex = Number(options.seedIndex) || 0;

  let group = null;
  if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
    group = buildAsset01GiganticImperialPalace(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.imperialGate) {
    group = buildAsset09HugeImperialGateComplex(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.silverTree) {
    group = buildAsset20SilverTreeFountain(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.hitchingPost) {
    group = buildAsset20BronzeWarhorseMonument(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.stoneTurtle) {
    group = buildAsset20StoneTurtleMonument(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.nineBanners) {
    group = buildAsset20NineWhiteBannersMonument(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.ovoo) {
    group = buildAsset20SacredOvooMonument(creation);
  } else if (creation.id === RAINY_LANDMARK_IDS.mailbox) {
    group = buildAsset20OrtooDispatchPavilion(creation);
  } else {
    const project = getProjectByCreationId(creation.id);
    if (project) {
      group = buildProductV2Asset(creation, project, seedIndex);
    } else if (creation.id.startsWith("rainy-proj-")) {
      // Fallback for dynamically added portfolio projects synced before catalog hydration
      group = buildProductV2Asset(
        creation,
        {
          id: creation.id.replace(/^rainy-proj-/, ""),
          title: creation.name || "RAINY Creation",
          v2AssetType: creation.v2AssetType || "courtyard_complex",
          sizeTier: "medium",
          accentHex: "#d4b16a",
          colorHex: "#397dad",
          district: "kharkhorum",
        },
        seedIndex,
      );
    }
  }

  if (group) {
    group.userData.archVersion = 2;
    group.userData.isV2Asset = true;
    group.userData.v2AssetType = group.userData.assetType;
  }
  return group;
}

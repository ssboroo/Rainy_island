import * as THREE from "three";
import { UB_FOUNTAINS, UB_LOTS, UB_RIVER } from "../../src/ub_streets.ts";

function buildBatch(items, { water = false } = {}) {
  const geometry = new THREE.BoxGeometry();
  const material = water
    ? new THREE.MeshStandardMaterial({ roughness: 0.27, metalness: 0.17, emissive: "#176d8c", emissiveIntensity: 0.12 })
    : new THREE.MeshStandardMaterial({ roughness: 0.86 });
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const transform = new THREE.Object3D();
  const tint = new THREE.Color();
  items.forEach(([x, y, z, width, height, depth, color], index) => {
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
    mesh.setColorAt(index, tint.set(color));
  });
  mesh.receiveShadow = true;
  return mesh;
}

export function createUlaanbaatarPublicSpace() {
  const group = new THREE.Group();
  group.name = "Ulaanbaatar parks and Tuul river";
  const stone = [];
  const water = [];
  const jets = [];
  const { northBank, southBank, bridgeX, bridgeHalfWidth } = UB_RIVER;
  for (let x = -126; x < 126; x += 6) {
    const waterColor = ["#347f95", "#418b9d", "#3a8499"][(x + 126) / 6 % 3];
    water.push([x + 3, 0.015, (northBank + southBank) / 2, 6.02, 0.055, southBank - northBank, waterColor]);
    if (Math.abs(x + 3 - bridgeX) > 7) {
      stone.push([x + 3, 0.10, northBank - 0.45, 6, 0.28, 0.9, "#a9a79a"]);
      stone.push([x + 3, 0.075, northBank - 2.45, 6, 0.14, 3.2, "#d0c9b8"]);
    }
  }

  stone.push([bridgeX, 0.06, 120, bridgeHalfWidth * 2, 0.13, 27, "#555b63"]);
  for (const side of [-1, 1]) {
    const x = bridgeX + side * bridgeHalfWidth;
    stone.push([x, 0.29, 120, 0.3, 0.42, 23, "#c4bfb1"]);
    for (let z = 109; z <= 131; z += 2) stone.push([x, 0.52, z, 0.48, 0.77, 0.43, "#e3ded2"]);
  }

  const hillColors = ["#4b713e", "#638649", "#6e8f50"];
  for (let x = -136; x <= 132; x += 8) {
    for (let row = 0; row < 6; row += 1) {
      const z = 147 + row * 8;
      const peak = 8 + 14 * Math.max(0, Math.sin((x - 12) / 37)) + 7 * Math.cos((x + 60) / 49) ** 2;
      const height = Math.round((row + 1) * peak / 6);
      stone.push([x, height / 2 - 0.3, z, 8.02, height, 8.02, hillColors[(row + Math.abs(x / 8)) % 3]]);
    }
  }

  UB_LOTS.forEach(({ x, z }, index) => {
    const turf = ["#779957", "#81a463", "#6f9557"][index % 3];
    stone.push([x, 0.021, z, 16.1, 0.04, 20, turf]);
    stone.push([x, 0.044, z + 7.55, 14.4, 0.060, 1.25, "#c4c1ae"]);
    stone.push([x, 0.043, z + 9.25, 1.9, 0.056, 2.25, "#d2cdbb"]);
    for (const side of [-1, 1]) {
      const tx = x + side * 6.5;
      const tz = z + (index % 2 === 0 ? 6.6 : -7.3);
      stone.push([tx, 0.16, tz, 1.7, 0.27, 1.7, "#a7ab92"]);
      stone.push([tx, 0.8, tz, 0.33, 1.42, 0.33, "#745938"]);
      stone.push([tx, 1.95, tz, 2, 1.5, 1.74, index % 7 ? "#568347" : "#c9849f"]);
      stone.push([tx - 0.25, 2.9, tz, 1.35, 0.9, 1.18, index % 7 ? "#75954e" : "#dfa7ba"]);
    }
  });

  for (const center of [-66, 67]) {
    const parkZ = 103;
    stone.push([center, 0.055, parkZ, 31, 0.10, 16, "#bcb6a4"]);
    for (const xSide of [-1, 1]) {
      for (const zSide of [-1, 1]) {
        const x = center + xSide * 8.1;
        const z = parkZ + zSide * 4.15;
        stone.push([x, 0.117, z, 12.4, 0.09, 5.9, "#aec0a0"]);
        stone.push([x, 0.17, z, 11.9, 0.07, 5.42, "#759e59"]);
      }
    }
  }

  for (const { x, z, radius } of UB_FOUNTAINS) {
    const tile = 0.5;
    for (let dx = -radius; dx <= radius; dx += tile) {
      for (let dz = -radius; dz <= radius; dz += tile) {
        const r = Math.hypot(dx, dz);
        if (r < radius - 0.49) water.push([x + dx, 0.22, z + dz, tile, 0.11, tile, "#48acc1"]);
        else if (r <= radius) stone.push([x + dx, 0.23, z + dz, tile, 0.46, tile, "#e0dbca"]);
      }
    }
    stone.push([x, 0.38, z, 0.82, 0.76, 0.82, "#d6d4ca"]);
    jets.push([x, 1.46, z, 0.21, 1.56, 0.21, "#9ce8ef"]);
    for (let i = 0; i < 8; i += 1) {
      const theta = i * Math.PI / 4;
      jets.push([x + Math.cos(theta) * 1.25, 0.65, z + Math.sin(theta) * 1.25, 0.13, 0.83, 0.13, "#7ddbe8"]);
    }
  }
  for (const x of [-55, -15, 15, 55]) {
    for (const z of [-41, 41]) {
      for (let i = -3; i <= 3; i += 1) {
        stone.push([x + i * 0.49, 0.115, z + 3.2, 0.25, 0.018, 1.78, "#e7e3d7"]);
        stone.push([x - 3.2, 0.115, z + i * 0.49, 1.78, 0.018, 0.25, "#e7e3d7"]);
      }
    }
  }
  const sprays = buildBatch(jets, { water: true });
  group.add(buildBatch(stone), buildBatch(water, { water: true }), sprays);
  return { group, step: (time) => { sprays.scale.y = 0.94 + 0.11 * Math.sin(time * 4.1); } };
}

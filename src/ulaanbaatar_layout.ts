import { getCityProjectProfile } from "./city_project_profiles";
import { RAINY_LANDMARK_IDS, RAINY_PROJECTS } from "./rainy_portfolio_data";
import type { VoxelOp, WorldCreation, WorldStateSnapshot, WorldVillager } from "./types";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

const palette = {
  stone: "#c5bdad",
  trim: "#e4dfd1",
  concrete: "#878e95",
  glass: "#3d6983",
  clear: "#72adc2",
  dark: "#263e51",
  light: "#e1b674",
  accent: "#2689bc",
};

function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number,
  color: keyof typeof palette): VoxelOp {
  return { op: "box", x0, y0, z0, x1, y1, z1, color };
}

function civicHall(): VoxelOp[] {
  const ops = [
    box(-24, 0, -10, 24, 2, 12, "concrete"),
    box(-12, 0, 12, 12, 1, 17, "stone"),
    box(-10, 1, 11, 10, 2, 15, "trim"),
    box(-22, 2, -9, 22, 15, 7, "stone"),
    box(-23, 14, -10, 23, 16, 8, "trim"),
    box(-12, 15, -9, 12, 19, 8, "stone"),
    box(-13, 18, -10, 13, 20, 9, "trim"),
    box(-4, 2, 7, 4, 11, 8, "dark"),
    box(-14, 12, 7, 14, 14, 12, "trim"),
  ];
  for (let x = -20; x <= 20; x += 4) {
    ops.push(box(x, 6, 7, x + 2, 11, 8, "dark"));
  }
  for (const x of [-12, -8, -4, 3, 7, 11]) {
    ops.push(box(x, 2, 10, x + 1, 12, 11, "trim"));
  }
  return ops;
}

function cityBuilding(index: number, ring: number): { ops: VoxelOp[]; roof: number } {
  const tower = ring === 0 || (ring === 1 && index % 3 === 0);
  const podium = box(-13, 0, -9, 13, 2, 10, "concrete");
  const entrance = box(-3, 2, 8, 3, 7, 10, "dark");

  if (index === 0) {
    // The curved, sloping profile of Blue Sky Tower, stepped in voxels.
    const ops = [podium];
    for (let y = 2; y < 54; y += 3) {
      const left = -10 + Math.floor(y / 7);
      const right = 13 - Math.floor(y / 4);
      ops.push(box(left, y, -7, right, y + 3, 8, "glass"));
      ops.push(box(left, y + 2, 8, right, y + 3, 9, "clear"));
      ops.push(box(left, y, 8, left + 1, y + 2, 9, "dark"));
    }
    ops.push(entrance);
    return { ops, roof: 55 };
  }

  const floors = tower ? 6 + index % 5 : 2 + index % 4;
  const roof = 5 + floors * 4;
  const wall = tower ? "glass" : index % 2 ? "stone" : "trim";
  const ops = [
    podium,
    box(-11, 2, -8, 11, roof, 8, wall),
    box(-12, roof - 1, -9, 12, roof + 1, 9, tower ? "dark" : "concrete"),
    entrance,
  ];
  for (let y = 6; y < roof - 1; y += 4) {
    for (let x = -9; x <= 8; x += 6) {
      const window = (x + y + index) % 7 === 0 ? "light" : tower ? "clear" : "glass";
      ops.push(box(x, y, 8, x + 2, y + 2, 9, window));
      ops.push(box(x, y, -9, x + 2, y + 2, -8, window));
    }
    ops.push(box(-12, y, -5, -11, y + 2, 5, tower ? "clear" : "glass"));
    ops.push(box(11, y, -5, 12, y + 2, 5, tower ? "clear" : "glass"));
  }
  return { ops, roof: roof + 1 };
}

function storefront(cinema: boolean): { ops: VoxelOp[]; roof: number } {
  const width = cinema ? 14 : 10;
  const height = cinema ? 16 : 12;
  const ops = [
    box(-width - 1, 0, -8, width + 1, 2, 10, "concrete"),
    box(-width, 2, -7, width, height, 7, cinema ? "dark" : "trim"),
    box(-width, height - 2, 7, width, height, 8, "accent"),
    box(-width - 1, 9, 7, width + 1, 10, 11, "accent"),
    box(-3, 2, 7, 3, 8, 8, "clear"),
    box(-width + 1, 2, 7, -4, 8, 8, "glass"),
    box(4, 2, 7, width - 1, 8, 8, "glass"),
  ];
  if (cinema) {
    for (let x = -12; x <= 12; x += 3) ops.push(box(x, 9, 11, x + 1, 10, 12, "light"));
    ops.push(box(-8, 11, 7, 8, 14, 8, "trim"));
  } else {
    ops.push(box(-1, 10, 8, 1, 14, 9, "accent"), box(-3, 11, 8, 3, 13, 9, "accent"));
  }
  return { ops, roof: height };
}

function urbanize(creation: WorldCreation, ops: VoxelOp[], roof: number, scaleClass: WorldCreation["scaleClass"], accent = palette.accent) {
  return {
    ...creation,
    architecture: "urban" as const,
    scaleClass,
    blueprint: normalizeAndGroundBlueprint({
      name: creation.name,
      description: creation.description,
      category: creation.category,
      scaleClass,
      palette: { ...creation.blueprint.palette, ...palette, accent },
      ops,
      parts: roof ? creation.blueprint.parts?.map((part) => ({
        ...part,
        pivot: [part.pivot[0], roof + 2, part.pivot[2]],
      })) : [],
    }),
  };
}

const walkways: [number, number][][] = [
  [[-18, 9], [-8, 9], [7, 9], [17, 9]],
  [[17, 12], [12, 15], [0, 17], [-12, 15], [-17, 12]],
  [[-18, 24], [-9, 23], [8, 23], [18, 23]],
  [[12, -13], [12, -24], [10, -35], [8, -44]],
  [[-13, -13], [-12, -23], [-10, -34], [-9, -44]],
  [[34, -26], [37, -13], [38, 1], [36, 14], [32, 26]],
  [[-34, 24], [-37, 12], [-38, -1], [-37, -14], [-34, -26]],
  [[-26, -34], [-19, -36], [-7, -39], [7, -39], [21, -36]],
];

const names = ["Ану", "Билгүүн", "Номин", "Тэмүүлэн", "Энхжин", "Мөнх-Оргил", "Саруул", "Тэнүүн"];
const coats = ["#234356", "#a75b42", "#e2af56", "#526957", "#844c6b", "#38455c", "#e1d6c5", "#467791"];
const hats = ["#343946", "#795247", "#b9ab9c", "#352d38", "#615264"];
const roles: WorldVillager["role"][] = ["commuter", "student", "artist", "explorer"];

function buildPedestrians(): WorldVillager[] {
  return walkways.flatMap((route, street) => Array.from({ length: 8 }, (_, i) => {
    const index = street * 8 + i;
    const stops = route.map(([x, z]): [number, number] => [x + (i % 3 - 1) * 1.1, z + (i - 3.5) * 0.56]);
    const [homeX, homeZ] = stops[i % stops.length];
    const loop = [...stops, ...stops.slice(1, -1).reverse()];
    if (i % 2) loop.reverse();
    const start = loop.findIndex(([x, z]) => x === homeX && z === homeZ);
    return {
      id: `ub-pedestrian-${index}`,
      name: names[(i + street * 3) % names.length],
      role: roles[(i + street) % roles.length],
      hatColor: hats[(i + street) % hats.length],
      shirtColor: coats[(i + street * 3) % coats.length],
      homeX,
      homeZ,
      stops: [...loop.slice(start), ...loop.slice(0, start)],
      usesTransit: false,
    };
  }));
}

function monument(): VoxelOp[] {
  return [
    box(-7, 0, -5, 7, 2, 5, "concrete"),
    box(-5, 2, -4, 5, 8, 4, "stone"),
    box(-6, 8, -5, 6, 9, 5, "trim"),
    box(-3, 9, -3, -1, 14, -1, "dark"),
    box(2, 9, 1, 4, 14, 3, "dark"),
    box(-3, 13, -3, 4, 16, 3, "dark"),
    box(2, 15, -2, 4, 19, 2, "dark"),
    box(3, 18, -2, 6, 20, 2, "dark"),
    box(-2, 16, -1, 1, 20, 1, "concrete"),
    box(-2, 20, -1, 1, 22, 1, "concrete"),
  ];
}

function cityBus(points: [number, number][]): WorldCreation {
  const [x, z] = points[0];
  const name = "Хотын автобус";
  const description = "Төв тойргоор явдаг нийтийн тээврийн автобус.";
  const ops = [
    box(-5, 2, -13, 5, 11, 13, "glass"),
    box(-5, 8, -12, 5, 11, 12, "trim"),
    box(-4, 5, 13, 4, 9, 14, "dark"),
    box(-4, 5, -14, 4, 8, -13, "dark"),
    box(-4, 3, 13, -2, 5, 14, "light"),
    box(2, 3, 13, 4, 5, 14, "light"),
  ];
  for (const side of [-1, 1]) {
    const sideX = side === -1 ? -6 : 5;
    for (const windowZ of [-10, -5, 0, 5]) {
      ops.push(box(sideX, 6, windowZ, sideX + 1, 9, windowZ + 3, "dark"));
    }
    for (const wheelZ of [-8, 8]) {
      ops.push({ op: "cylinder", axis: "x", x0: sideX, x1: sideX + 1,
        cy: 2, cz: wheelZ, radius: 2.1, color: "dark" });
    }
  }
  return {
    id: "ub-city-bus", name, description, category: "vehicle", scaleClass: "large",
    x, z, yaw: 0, isSeed: true, createdAt: 0, integratedLevel: 2,
    blueprint: normalizeAndGroundBlueprint({
      name, description, category: "vehicle", scaleClass: "large", palette, ops,
    }),
    behavior: { type: "vehicle_route", speed: 5.4, waypoints: points, stops: [], loopMode: "loop", statusLine: description },
  };
}

export function applyUlaanbaatarLayout(seed: Omit<WorldStateSnapshot, "myCreationId">) {
  const projects = new Map(RAINY_PROJECTS.map((project, index) => [project.creationId, { project, index }]));
  const avenues = seed.paths.map((path, index) => {
    if (index >= 2) return path;
    const radius = index === 0 ? 62 : 89;
    const points = path.points.map(([x, z]): [number, number] => {
      const ratio = radius / Math.hypot(x, z);
      return [x * ratio, z * ratio];
    });
    return { ...path, kind: "road" as const, points };
  });
  return {
    ...seed,
    version: seed.version + 1,
    creations: [...seed.creations.map((creation) => {
      if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
        return urbanize({
          ...creation,
          name: "BORO ISLAND · Төв өргөө",
          description: "Сүхбаатарын талбай, Төрийн ордны төрхөөс сэдэвлэсэн портфолиогийн төв.",
        }, civicHall(), 0, "colossal");
      }
      if (creation.id === RAINY_LANDMARK_IDS.imperialGate) {
        return urbanize({
          ...creation,
          name: "Сүхбаатарын талбай · Морьт хөшөө",
          description: "Нийслэлийн төв талбайн морьт хөшөөнөөс сэдэвлэсэн воксел баримал.",
          category: "prop",
          behavior: { type: "landmark", facingYaw: 0, activity: "Төв талбай", statusLine: "Сүхбаатарын талбай" },
        }, monument(), 0, "colossal");
      }
      const entry = projects.get(creation.id);
      if (!entry) return creation;
      const { project, index } = entry;
      const profile = getCityProjectProfile(project.id);
      const isCinema = project.id === "rainy-movie" || project.id === "cinema3d";
      const isStorefront = isCinema || project.id === "itsupport";
      const { ops, roof } = isStorefront ? storefront(isCinema) : cityBuilding(index, project.ring);
      if (profile && !isStorefront) ops.push(box(-8, 4, 9, 8, 5, 10, "accent"));
      return urbanize(creation, ops, roof, project.ring === 0 ? "colossal" : "large", profile?.accent);
    }), cityBus(avenues[0].points)],
    paths: [
      ...avenues,
      ...walkways.map((points, index) => ({ id: `ub-walkway-${index}`, kind: "cobblestone" as const, points })),
    ],
    villagers: buildPedestrians(),
    lastWeaveNote: "BORO ISLAND · Улаанбаатар — хотын 6 бүс, 55 бүтээл, 64 явган зорчигч.",
  };
}

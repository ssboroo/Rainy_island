import { UB_CITY_LAYOUT, UB_PARKING, UB_STREETS } from "./ub_streets";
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
  brick: "#ad785c",
  facade: "#ccc4b4",
  facadeShade: "#9a8a79",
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

  const floors = tower ? 6 + index % 5 : 2 + (index * 3 + Math.floor(index / 4)) % 5;
  const roof = 5 + floors * 4;
  const variant = index % 8;
  const wall = tower ? "glass" : "facade";
  const profile = [7, 11, 9, 10, 8, 11, 8, 10][variant];
  const warmWall = variant % 3 === 0 ? "brick" : "facadeShade";
  const ops = [
    podium,
    box(-11, 2, -8, 11, tower ? 9 : roof, 8, wall),
    box(-profile, 8, -7, profile, roof, 7, wall),
    box(-profile - 1, roof - 1, -8, profile + 1, roof + 1, 8, tower ? "dark" : "concrete"),
    entrance,
    box(-11, 5, 8, -4, 7, 9, "glass"),
    box(4, 5, 8, 11, 7, 9, "glass"),
    box(-12, 8, 7, 12, 9, 10, "accent"),
  ];
  if (!tower) {
    ops.push(box(-17, 0, -10, 17, 1, 11, "stone"));
    const wingX = variant % 2 === 0 ? -16 : 12;
    ops.push(box(wingX, 1, -10, wingX + 4, 11, 10, warmWall));
    ops.push(box(wingX - 1, 11, -11, wingX + 5, 12, 11, "trim"));
    ops.push(box(-10, 2, 7, 10, 5, 9, "glass"));
    for (const x of [-10, -4, 3, 9]) {
      ops.push(box(x, 4, 8, x + 1, 6, 9, warmWall));
    }
  }
  if (variant === 4) {
    for (const x of [-10, -5, 4, 9]) ops.push(box(x, 8, 8, x + 1, roof + 1, 9, "accent"));
  } else if (variant === 5) {
    ops.push(box(-10, roof, -7, 10, roof + 2, 7, "trim"));
    ops.push(box(-8, roof + 2, -6, 8, roof + 3, 6, "glass"));
  } else if (variant === 6) {
    ops.push(box(-13, 7, -4, -9, roof - 1, 5, "accent"));
    ops.push(box(9, 7, -4, 13, roof - 1, 5, "facadeShade"));
  } else if (variant === 7) {
    ops.push(box(-9, roof, -6, 0, roof + 5, 5, "trim"));
    ops.push(box(-7, roof + 4, -5, -2, roof + 6, 4, "accent"));
  }
  if (tower) {
    if (variant === 0) {
      ops.push(box(-8, 8, -6, -6, roof + 3, 6, "clear"), box(6, 12, -6, 8, roof + 3, 6, "trim"));
    } else if (variant === 1) {
      ops.push(box(-12, 9, -5, -10, roof, 5, "trim"), box(-5, roof, -5, 6, roof + 6, 5, "glass"));
    } else {
      ops.push(box(-3, roof, -3, 4, roof + 3, 3, "concrete"));
    }
  }
  for (let y = 10; y < roof - 1; y += 4) {
    for (let x = -profile + 2; x < profile - 1; x += 5) {
      const window = (x + y + index) % 7 === 0 ? "light" : tower ? "clear" : "glass";
      ops.push(box(x, y, 7, x + 2, y + 2, 8, window));
      ops.push(box(x, y, -8, x + 2, y + 2, -7, window));
    }
    if (!tower && variant % 2 === 0) {
      ops.push(box(-profile + 1, y - 1, 8, -1, y, 10, "concrete"));
      ops.push(box(1, y - 1, 8, profile - 1, y, 10, "concrete"));
    } else {
      ops.push(box(-profile - 1, y, -5, -profile, y + 2, 5, "clear"));
      ops.push(box(profile, y, -5, profile + 1, y + 2, 5, "clear"));
    }
  }
  return { ops, roof: roof + (variant === 7 || (tower && variant === 1) ? 6 : tower || variant === 5 ? 3 : 1) };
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
    for (const x of [-9, -6, 5, 8]) {
      ops.push(box(x, 10, 8, x + 1, 18, 9, "stone"));
      ops.push(box(x, 11, 9, x + 1, 16, 10, "light"));
    }
  } else {
    ops.push(box(-1, 10, 8, 1, 14, 9, "accent"), box(-3, 11, 8, 3, 13, 9, "accent"));
  }
  return { ops, roof: cinema ? 18 : height };
}

function mixFacadeColor(a: string, b: string, fraction: number): string {
  const first = Number.parseInt(a.slice(1), 16);
  const second = Number.parseInt(b.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => {
    const primary = (first >> shift) & 255;
    const secondary = (second >> shift) & 255;
    return Math.round(primary * (1 - fraction) + secondary * fraction).toString(16).padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

function urbanize(creation: WorldCreation, ops: VoxelOp[], roof: number, scaleClass: WorldCreation["scaleClass"], accent = palette.accent, facade = palette.facade) {
  return {
    ...creation,
    architecture: "urban" as const,
    scaleClass,
    blueprint: normalizeAndGroundBlueprint({
      name: creation.name,
      description: creation.description,
      category: creation.category,
      scaleClass,
      palette: {
        ...creation.blueprint.palette, ...palette, accent, facade,
        facadeShade: mixFacadeColor(facade, accent, 0.48),
        glass: mixFacadeColor(palette.glass, accent, 0.22),
        trim: mixFacadeColor(palette.trim, facade, 0.28),
      },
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
  [[12, -13], [12, -24], [12, -34], [12, -41]],
  [[-12, -13], [-12, -23], [-12, -34], [-12, -41]],
  [[38, -40], [38, -21], [38, -3], [38, 20], [38, 39]],
  [[-38, 39], [-38, 20], [-38, 3], [-38, -21], [-38, -40]],
  [[-62, -44], [-42, -44], [-21, -44], [2, -44], [22, -44]],
  [[-83, 108], [-62, 108], [-38, 108], [-15, 108], [10, 108]],
  [[10, 108], [32, 108], [50, 108], [72, 108], [93, 108]],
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

function cityVehicle(id: string, name: string, color: string, points: [number, number][], style: "bus" | "van" | "sedan" | "pickup"): WorldCreation {
  const [x, z] = points[0];
  const description = name;
  const isBus = style === "bus";
  const isVan = style === "van";
  const length = isBus ? 13 : isVan ? 9 : 7;
  const roof = isBus ? 11 : isVan ? 10 : 7;
  const ops = [
    box(-5, 2, -length, 5, 5, length, "accent"),
    box(-4, 5, -length + 2, 4, roof, isBus || isVan ? length - 1 : 2, "dark"),
    box(-4, roof - 1, -length + 2, 4, roof, isBus || isVan ? length - 1 : 2, "accent"),
    box(-5, 3, length, -2, 4, length + 1, "light"),
    box(2, 3, length, 5, 4, length + 1, "light"),
  ];
  if (style === "pickup") ops.push(box(-4, 5, 3, 4, 6, length, "concrete"));
  for (const side of [-1, 1]) {
    const sideX = side === -1 ? -6 : 5;
    for (const wheelZ of [-length + 3, length - 3]) {
      ops.push({ op: "cylinder", axis: "x", x0: sideX, x1: sideX + 1,
        cy: 2, cz: wheelZ, radius: 2.1, color: "dark" });
    }
  }
  return {
    id, name, description, category: "vehicle", scaleClass: "large",
    x, z, yaw: 0, isSeed: true, createdAt: 0, integratedLevel: 2,
    blueprint: normalizeAndGroundBlueprint({
      name, description, category: "vehicle", scaleClass: "large", palette: { ...palette, accent: color }, ops,
    }),
    behavior: points.length > 1
      ? { type: "vehicle_route", speed: isBus ? 6 : isVan ? 7 : 8.4,
          waypoints: points.flatMap(([x, z], index): [number, number][] => {
            const previous = points[(index + points.length - 1) % points.length];
            const next = points[(index + 1) % points.length];
            return [
              [x + 3 * Math.sign(previous[0] - x), z + 3 * Math.sign(previous[1] - z)],
              [x + 3 * Math.sign(next[0] - x), z + 3 * Math.sign(next[1] - z)],
            ];
          }),
          stops: [], loopMode: "loop", statusLine: description }
      : { type: "landmark", facingYaw: 0, activity: "Зогсоол", statusLine: "Машин жолоодох" },
  };
}

export function applyUlaanbaatarLayout(seed: Omit<WorldStateSnapshot, "myCreationId">) {
  const projects = new Map(RAINY_PROJECTS.map((project, index) => [project.creationId, { project, index }]));
  const traffic = [
    cityVehicle(UB_CITY_LAYOUT, "Седан · Зогсоол", "#557da5", [[UB_PARKING.x, UB_PARKING.z]], "sedan"),
    cityVehicle("ub-city-bus", "Хотын автобус", "#3382a0", [[-33,-40],[34,-40],[34,40],[-33,40]], "bus"),
    cityVehicle("ub-traffic-taxi", "Шар такси", "#e4ab30", [[-53,-66],[76,-66],[76,66],[-53,66]], "sedan"),
    cityVehicle("ub-traffic-delivery", "Хүргэлтийн фургон", "#e4e0d2", [[-93,-92],[96,-92],[96,-42],[-93,-42]], "van"),
    cityVehicle("ub-traffic-pickup", "Пикап", "#a65243", [[-94,42],[94,42],[94,92],[-94,92]], "pickup"),
    cityVehicle("ub-traffic-sedan", "Ногоон суудлын машин", "#479480", [[-74,1],[-16,1],[-16,68],[-74,68]], "sedan"),
    cityVehicle("ub-traffic-shuttle", "Хотын жижиг автобус", "#6d70a0", [[16,0],[55,0],[55,-66],[16,-66]], "van"),
    cityVehicle("ub-traffic-citybus", "Нийтийн тээврийн автобус", "#3b8e64", [[-113,39],[-54,39],[-54,91],[-113,91]], "bus"),
    cityVehicle("ub-traffic-cab-east", "Хотын такси", "#f8b729", [[56,42],[113,42],[113,66],[56,66]], "sedan"),
    cityVehicle("ub-traffic-utility", "Үйлчилгээний пикап", "#344c7e", [[-74,-42],[-34,-42],[-34,-67],[-74,-67]], "pickup"),
    cityVehicle("ub-traffic-silver", "Мөнгөлөг суудлын машин", "#b8c4cb", [[-113,-94],[-96,-94],[-96,42],[-113,42]], "sedan"),
  ];
  return {
    ...seed,
    version: seed.version + 2,
    creations: [...seed.creations.filter((creation) => projects.has(creation.id) ||
      creation.id === RAINY_LANDMARK_IDS.homeGer || creation.id === RAINY_LANDMARK_IDS.imperialGate ||
      creation.id === RAINY_LANDMARK_IDS.mailbox).map((creation) => {
      if (creation.id === RAINY_LANDMARK_IDS.homeGer) {
        return urbanize({
          ...creation,
          name: "BORO ISLAND · Хотын захиргаа",
          description: "Сүхбаатарын талбай, Төрийн ордны төрхөөс сэдэвлэсэн портфолиогийн төв.",
        }, civicHall(), 0, "colossal");
      }
      if (creation.id === RAINY_LANDMARK_IDS.imperialGate) {
        return urbanize({
          ...creation,
          z: 18,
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
      const accent = profile?.accent ?? project.accentHex;
      const tints = ["#dbd3c1", "#b4c4c5", "#d1ae92", "#c7c8b2", "#d3c2bd", "#b6bdce"];
      const facade = mixFacadeColor(tints[(index * 5 + Math.floor(index / 7)) % tints.length], project.colorHex, 0.21 + (index % 9) * 0.024);
      return urbanize(creation, ops, roof, "colossal", accent, facade);
    }), ...traffic],
    paths: [
      ...UB_STREETS,
      ...walkways.map((points, index) => ({ id: `ub-walkway-${index}`, kind: "cobblestone" as const, points })),
    ],
    villagers: buildPedestrians(),
    terrainZones: [
      { id: "ub-square", biome: "stone_plaza" as const, x: 0, z: 15, radius: 25, intensity: 0.96 },
      { id: "ub-north-park", biome: "autumn_grove" as const, x: 0, z: -120, radius: 22, intensity: 0.8 },
    ],
    props: [
      ...seed.props.filter((prop) => prop.kind !== "pond"),
      ...[-104, -87, -49, -31, -13, 11, 31, 46, 66, 84, 103].map((x) => ({
        id: `ub-promenade-grove-${x}`, kind: "tree_cluster" as const, x, z: 105.3, radius: 1.8, yaw: x * 0.17,
      })),
      ...[-9, 9].flatMap((x) => [12, 22, 32].map((z) => ({
        id: `ub-civic-flowers-${x}-${z}`, kind: "flower_patch" as const, x, z, radius: 1.8, yaw: 0,
      }))),
      ...[-75, -53, -25, 25, 53, 75].map((x) => ({
        id: `ub-park-seat-${x}`, kind: "bench" as const, x, z: 108.7, yaw: Math.PI,
      })),
      ...[-64, -38, 38, 64].flatMap((z) =>
        [-92, -52, -12, 18, 58, 98].map((x) => ({
          id: `ub-street-light-${x}-${z}`, kind: "lamp_post" as const, x, z, yaw: 0,
        }))),
    ],
    lastWeaveNote: "BORO ISLAND · Улаанбаатар — хотын 6 бүс, 55 бүтээл, 80 явган зорчигч.",
  };
}

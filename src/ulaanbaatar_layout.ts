import { cityVenue } from "./city_venues";
import { UB_CITY_LAYOUT, UB_PARKING, UB_STREETS } from "./ub_streets";
import { getCityProjectProfile } from "./city_project_profiles";
import { RAINY_LANDMARK_IDS, RAINY_PROJECTS } from "./rainy_portfolio_data";
import type { VoxelOp, WorldCreation, WorldStateSnapshot, WorldVillager } from "./types";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

const palette = {
  stone: "#c5bdad",
  copper: "#d48a51",
  ice: "#a1e1ea",
  midnight: "#243651",
  pine: "#327867",
  leaf: "#8ebc58",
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
  for(let j=0;j<4;j++) ops.push(box(-12+j*2,20+j,-9+j,12-j*2,21+j,9-j,j===0?"trim":"midnight"));
  for(const dir of [-1,1]){
    for(let j=0;j<5;j++) {
      const x=dir*(14+2*j);
      ops.push(box(x,2,8,x+1,14,10,"trim"));
    }
    const left=dir<0?-23:12;
    ops.push(box(left,16,-9,left+11,17,7,"midnight"));
    ops.push(box(left+1,17,-8,left+10,18,6,"glass"));
  }
  return ops;
}

function cityBuilding(index: number, ring: number, venue: string): { ops: VoxelOp[]; roof: number } {
  // Every storefront faces the entry trigger on +Z. Stay inside each block and
  // within the 96-operation blueprint limit, including the highest towers.
  const tower = index === 0 || ring === 0 || (ring === 1 && index%3 === 0);
  const glass = tower || venue === "lab" || venue === "office";
  const floors = tower ? 6 + index%5 : 2 + (index*3 + Math.floor(index/4))%4;
  const roof = 9 + floors*4;
  const width = 9 + index%4;
  const body = venue==="studio" ? "brick" : venue==="arcade" ? "dark" : glass ? "glass" : "facade";
  const ops = [
    box(-14,0,-10,14,2,11,"concrete"),
    box(-13,2,-9,13,9,9,"dark"),
    box(-14,8,-10,14,9,10,"trim"),
    box(-11,3,9,11,7,10,"glass"),
    box(-3,2,9,3,8,11,"dark"),
    box(-2,2,11,2,7,12,"clear"),
    box(0,2,12,1,7,13,"dark"),
    box(-5,7,9,5,8,14,"copper"),
    box(-4,7,13,4,8,14,"light"),
    box(-4,1,10,4,2,14,"stone"),
    box(-5,0,10,5,1,15,"trim"),
  ];
  for (const x of [-12,-8,-4,3,7,11]) ops.push(box(x,2,9,x+1,8,11,"facadeShade"));
  for (const x of [-12,7]) {
    ops.push(box(x,2,10,x+5,3,13,"stone"),box(x,3,10,x+5,4,13,"pine"),box(x+1,4,11,x+4,5,12,"leaf"));
  }
  if (index===0) {
    // Asymmetric curved sail, pearl edge, blue glass ribbons.
    for(let row=0;row<16;row++) {
      const a=-11+Math.floor(row*row/26), b=12-Math.floor(row*row/19), y=9+row*3;
      ops.push(box(a,y,-8,b,y+3,8,"glass"),box(a,y+2,-8,b,y+3,9,"clear"),
        box(a,y,-8,a+1,y+3,9,"trim"),box(b-1,y,-8,b,y+3,8,"midnight"));
    }
    return {ops, roof:57};
  }
  const terrace = venue==="residence" || venue==="gallery" || index%4===2;
  const split = venue==="lab" || venue==="arcade";
  const sash = venue==="studio" ? "copper" : glass ? "midnight" : "trim";
  const skyline = venue==="studio" ? 4 : terrace ? 3 : split ? 5 : 2;
  for (let j=0;j<floors;j++) {
    const y=9+4*j;
    const w=width-(terrace && j>=floors-2 ? 2 : 0);
    ops.push(box(-w,y,-8,w,y+4,8,body),box(-w-1,y,-9,w+1,y+1,9,sash));
    if (glass) {
      ops.push(box(-w+1,y+1,8,w-1,y+3,9,j%3===0?"ice":"clear"),
        box(w,y+1,-7,w+1,y+3,7,"clear"),box(-w-1,y+1,-7,-w,y+3,7,"clear"),
        box(-w+1,y+1,-9,w-1,y+3,-8,"clear"));
    } else {
      for (let k=-3;k<=3;k+=2) {
        const x=Math.round(k*w/4);
        ops.push(box(x-1,y+1,8,x+1,y+3,9,(index+k+j)%6===0?"light":"glass"));
      }
      ops.push(box(w,y+1,-6,w+1,y+3,6,"glass"),box(-w-1,y+1,-6,-w,y+3,6,"glass"),
        box(-w+1,y+1,-9,w-1,y+3,-8,"glass"));
    }
    if(terrace) ops.push(box(-w,y+1,9,0,y+2,10,j%2?"leaf":"pine"));
  }
  const w=width-(terrace?2:0);
  ops.push(box(-w-1,roof,-9,w+1,roof+1,9,"trim"));
  if(split) {
    ops.push(box(-3,9,8,3,roof+3,10,"midnight"),box(-1,10,10,1,roof+2,11,"accent"),
      box(-4,roof,-5,4,roof+5,5,"dark"),box(-4,roof+3,-5,4,roof+4,5,"ice"));
  } else if(venue==="studio") {
    for(const x of [-6,0,6]) {
      ops.push(box(x-2,roof+1,-6,x+2,roof+2,6,"copper"),box(x-2,roof+2,-6,x,roof+4,6,"ice"));
    }
  } else if(terrace) {
    ops.push(box(-w,roof+1,-8,w,roof+2,8,"pine"),box(-w+1,roof+2,-7,w-1,roof+3,-4,"leaf"),
      box(-3,roof+1,-3,4,roof+3,4,"facade"));
  } else {
    ops.push(box(-w+1,roof+1,-7,w-1,roof+2,6,"midnight"));
    for(const x of [-6,-2,2,6])ops.push(box(x-1,roof+2,-5,x+1,roof+3,4,"clear"));
  }
  if (venue==="retail" || venue==="arcade") {
    for(let i=-4;i<=4;i++) ops.push(box(i*3-1,7,10,i*3+2,8,13,i%2?"accent":"trim"));
  } else if(venue==="clinic") {
    ops.push(box(-3,11,9,3,13,10,"pine"),box(-1,9,9,1,15,10,"pine"));
  } else {
    for(const x of [-w,-Math.floor(w/2),Math.floor(w/2),w]) {
      ops.push(box(x-1,9,9,x,roof+1,10,index%2?"copper":split?"ice":"trim"));
    }
  }
  return {ops, roof:roof+skyline+1};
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
  // Framed lobby doors, deep marquee, illuminated piers and roof garden.
  ops.push(box(-2,2,8,2,7,9,"glass"), box(0,2,9,1,7,10,"copper"),
    box(-5,0,8,5,1,13,"trim"),box(-4,1,8,4,2,12,"stone"),
    box(-width+1,height,-6,width-1,height+1,6,"pine"),
    box(-width+2,height+1,-5,width-2,height+2,-3,"leaf"));
  for (const dir of [-1,1]) {
    const x=dir*(width-2);
    ops.push(box(x-1,2,8,x+1,height+2,9,"copper"),box(x,3,9,x+1,height+1,10,"light"),
      box(x-2,2,10,x+2,3,12,"stone"),box(x-2,3,10,x+2,4,12,"leaf"));
  }
  if(cinema) {
    for(let j=0;j<4;j++)ops.push(box(-8+j*2,16+j,-4,8-j*2,17+j,5,j%2?"copper":"dark"));
    for(let j=-3;j<=3;j++)ops.push(box(j*2,12,8,j*2+1,14,9,"accent"));
  }
  return { ops, roof: cinema ? 20 : height+2 };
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
    // Bronze rider with a raised foreleg, reins, mane and stepped tail.
    box(-4, 9, -2, -3, 14, -1, "dark"),
    box(-3, 9, 1, -2, 14, 2, "dark"),
    box(3, 12, -2, 6, 14, -1, "dark"),
    box(5, 11, -2, 6, 13, -1, "dark"),
    box(-5, 14, -1, -3, 16, 1, "dark"),
    box(-6, 11, -1, -5, 15, 1, "dark"),
    box(2, 9, 1, 4, 14, 3, "dark"),
    box(-4, 13, -2, 4, 16, 2, "dark"),
    box(2, 15, -2, 4, 19, 2, "dark"),
    box(3, 18, -2, 6, 20, 2, "dark"),
    box(-2, 16, -1, 1, 20, 1, "midnight"),
    box(-1, 18, 0, 4, 19, 1, "dark"),
    box(-1, 15, 1, 1, 18, 3, "midnight"),
    box(-2, 20, -1, 1, 22, 1, "dark"),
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
      const isCinema = cityVenue(project.id,project.kind) === "cinema";
      const isStorefront = isCinema || project.id === "itsupport";
      const { ops, roof } = isStorefront ? storefront(isCinema) : cityBuilding(index, project.ring, cityVenue(project.id,project.kind));
      if (profile && !isStorefront) ops.push(box(-4, 8, 10, 4, 9, 11, "accent"));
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
    lastWeaveNote: `Boro Portfolio · Улаанбаатар — хотын 6 бүс, ${RAINY_PROJECTS.length} бүтээл, 80 явган зорчигч.`,
  };
}

import { createLandscape } from "./island_landscape.js";
import { createIslandLights } from "./island_lighting.js";
import * as THREE from "three";
import { UB_FOUNTAINS, UB_LOTS } from "../../src/ub_streets.ts";

function buildBatch(items, { water = false } = {}) {
  const geometry = new THREE.BoxGeometry();
  const material = water
    ? new THREE.MeshStandardMaterial({ roughness: 0.27, metalness: 0.17, emissive: "#176d8c", emissiveIntensity: 0.12 })
    : new THREE.MeshStandardMaterial({ roughness: 0.86 });
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const transform = new THREE.Object3D();
  const tint = new THREE.Color();
  items.forEach(([x, y, z, width, height, depth, color, yaw=0], index) => {
    transform.rotation.y=yaw;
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
  const landscape=createLandscape();
  const {solid: stone,water}=landscape;
  const jets=[];
  const lighting=createIslandLights(group,landscape,UB_LOTS,buildBatch);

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

  const flowers = ["#d76991", "#f2c95c", "#efefe0", "#aa8ac8", "#ed8251"];
  for (const center of [-66, 67]) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 15; i += 1) {
        const x = center - 13.5 + i * 1.88;
        const z = 103 + side * 5.25 + (i % 2) * 0.45;
        stone.push([x, .27, z, .13, .35, .13, "#527e42"]);
        stone.push([x, .47, z, .42, .24, .42, flowers[(i + (side > 0 ? 2 : 0)) % flowers.length]]);
      }
      for (const x of [center - 12, center + 12]) {
        const z = 103 + side * 6.4;
        stone.push([x, .9, z, .32, 1.8, .32, "#755639"], [x, 2.3, z, 2.1, 1.45, 2, "#3d7049"], [x-.28, 3.28, z, 1.58, 1.04, 1.5, "#649752"]);
      }
      stone.push([center, .36, 103 + side * 2.9, 2.8, .24, .65, "#a2734b"],
        [center, .66, 103 + side * 3.15, 2.8, .51, .15, "#754e35"]);
    }
    stone.push([center, .21, 103, 3.35, .42, 3.35, "#c2b49d"],
      [center, .68, 103, 1.91, .58, 1.65, "#e0d5c3"]);
    if (center < 0) {
      stone.push([center, 1.32, 103, 1.47, .63, .60, "#735745"],
        [center+.48, 1.69, 103, .38, .63, .40, "#8e6a4c"],
        [center+.70, 2.04, 103, .51, .29, .33, "#8e6a4c"],
        [center, 1.92, 103, .41, .72, .41, "#a48259"],
        [center, 2.41, 103, .27, .30, .29, "#b89669"]);
      for (const side of [-1, 1]) for (const leg of [-1, 1])
        stone.push([center + side * .44, 1.09, 103 + leg * .20, .17, .43, .16, "#735745"]);
    } else {
      stone.push([center, 1.38, 103, .55, .84, .55, "#657c77"],
        [center, 1.99, 103, .38, .38, .38, "#819893"],
        [center + .43, 1.77, 103, .41, .22, .24, "#657c77"]);
    }
  }
  const kioskSigns = [];
  for (const [x, z, fascia, label] of [[-84.5, 104, "#a55237", "КОФЕ"], [85.5, 104, "#477b73", "ДЭЛГҮҮР"]]) {
    stone.push([x, .10, z, 4.6, .20, 3.8, "#d0c8b6"],
      [x, 1.26, z - 1.72, 4.19, 2.46, .22, "#ad825b"],
      [x, 2.48, z, 4.55, .24, 3.81, fascia],
      [x, 2.13, z + 1.62, 4.55, .38, .30, fascia],
      [x, .48, z + .66, 3.52, .96, .66, "#8d6447"],
      [x, .98, z + .66, 3.62, .14, .73, "#e2c7a0"]);
    for (const side of [-1, 1]) stone.push([x + side * 2.06, 1.16, z + 1.5, .17, 2.30, .20, "#a67b57"]);
    for (let i = 0; i < 6; i++) {
      stone.push([x + i * .46 - 1.15, 1.15 + (i % 2) * .07, z + .63, .27, .27, .22, flowers[i % flowers.length]]);
    }
    if (typeof document !== "undefined") {
      const sign = document.createElement("canvas");
      sign.width = 256; sign.height = 48;
      const context = sign.getContext("2d");
      if (context) {
        context.fillStyle = fascia;
        context.fillRect(0, 0, sign.width, sign.height);
        context.fillStyle = "#fff9eb";
        context.font = "bold 29px sans-serif";
        context.textAlign = "center"; context.textBaseline = "middle";
        context.fillText(label, 128, 25);
        const texture = new THREE.CanvasTexture(sign);
        texture.colorSpace = THREE.SRGBColorSpace;
        const face = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .33), new THREE.MeshBasicMaterial({ map: texture }));
        face.position.set(x, 2.14, z + 1.78);
        kioskSigns.push(face);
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
  // North portico and stepped colonnade of the Government Palace.
  const add = (...cell) => stone.push(cell);
  const cream = "#e8dfc9", bronze = "#93653a";
  add(0,3,-30,19,6,6,cream);
  for (let k=0;k<5;k++) add(0,.13+k*.25,-26-k*.4,17-k,.25,4,"#c5bba9");
  for(let k=-8;k<=8;k++) {
    add(k,3.65,-26.94,.66,3.9,.16,"#394657");
    add(k,3.66,-25.5,.33,5,.34,cream);
    add(k,6.05,-25.5,.55,.32,.55,bronze);
  }
  add(0,6.41,-29,20,.52,8.5,cream);
  add(0,6.88,-29,8,.46,8.6,bronze);
  add(0,8.2,-29,.1,3,.1,cream);
  ["#ca353b","#2870b5","#ca353b"].forEach((c,i)=>add(.32+i*.62,9.12,-29,.62,.95,.09,c));
  // Blue Sky's tapering sail and Shangri-La's paired wings.
  const lit = [];
  for(let f=0;f<24;f++) {
    const t=f/24, w=6.8*Math.sqrt(1-t), x=-9.5+w/2+1.6*t*t;
    add(x,.55+f,54,w,1,5,"#387fa8");
    add(x,1+f,54,w+.08,.11,5.1,"#b9e8f2");
    add(x-w/2,.55+f,54,.26,1,5.15,"#c5e2eb");
    if(f%3!==0) for(const side of [-1,1]) lit.push([x,.6+f,54+side*2.52,w*.73,.35,.08,"#aadaff"]);
  }
  for(const side of [-1,1]) for(let f=0;f<(side<0?14:18);f++) {
    const x=6.3+side*1.94;
    add(x,f+.5,54,3.85,1,6,"#cdb293");
    for(const face of [-1,1]) for(let j=-1;j<=1;j++){
      const cell=[x+j*1.12,f+.57,54+face*3.03,.86,.68,.1,"#395366"];
      if((j+f*3+side)%5===0){cell[6]="#ffcd82";lit.push(cell)}
      else stone.push(cell);
    }
    if(f===0) add(x,1,54,4,2,7,bronze);
  }
  // Blue copper roof and illuminated colonnade around the central square.
  for(let k=0;k<4;k++){
    add(0,7+k*.47,-29,20-2*k,.48,8.8-k*1.45,k===0?cream:"#28608d");
  }
  for(let k=-8;k<9;k+=2) {
    landscape.lights.push([k+.38,3.38,-26.71,.62,3.55,.14,"#ffd990"]);
  }
  for(let x=-12;x<=12;x+=2){
    add(x,.084,9,.054,.02,55,"#bfa994");
  }
  for(let z=-17;z<=36;z+=2)add(0,.082,z,24,.022,.055,"#bfa994");
  add(0,.035,9,24,.07,55,"#d7c6af");
  // Illuminated recesses behind the colonnade of the main civic hall.
  for(let i=-20;i<=20;i+=4){
    if(Math.abs(i)<5)continue;
    landscape.lights.push([(i+1)*.43,3.65,3.48,.74,1.93,.1,"#ffd994"]);
  }
  add(0,11.54,0,.11,3,.11,cream);
  ["#ca353b","#2870b5","#ca353b"].forEach((c,i)=>add(.32+i*.62,12.55,0,.62,.95,.09,c));
  const lanterns=buildBatch(landscape.lights);
  lanterns.material.emissive.set("#ffad38");
  group.add(lanterns);
  const windows=buildBatch(lit);
  windows.material.emissive.set("#ffc786");
  group.add(windows);
  // East-west signals on Peace Avenue.
  const red=[],green=[];
  for(const x of [-95,-55,-15,15,55,95]) for(const side of [-1,1]){
    const px=x+side*3.6,pz=41-side*3.1;
    add(px,1.55,pz,.13,3.1,.13,"#394453");
    add(px,2.8,pz,.4,1,.4,"#18212b");
    red.push([px,3.04,pz,.45,.24,.45,"#ff362d"]);
    green.push([px,2.58,pz,.45,.24,.45,"#34ed99"]);
  }
  const stop=buildBatch(red),go=buildBatch(green);
  stop.material.emissive.set("#ff2211");go.material.emissive.set("#16c782");
  group.add(stop,go);
  function vehicle(bus){
    const length=bus?5.2:2.65;
    const cells=[[0,.67,0,length,.69,1.29,bus?"#158c74":"#ffc636"],
      [0,1.26,0,length-.64,bus ? .88:.53,1.18,"#283f52"],
      [0,bus?1.76:1.56,0,length-.58,.12,1.25,bus?"#dbe8df":"#ffe39d"]];
    if(!bus) cells.push([0,1.71,0,.45,.2,.52,"#fff9c0"]);
    for(const sign of [-1,1]) {
      for(const end of [-1,1]) cells.push([end*length*.32,.34,sign*.61,.52,.52,.22,"#242934"]);
      if(bus) for(let i=-2;i<=2;i++)cells.push([i*.78,1.31,sign*.6,.07,.8,.08,"#d3e4df"]);
    }
    const mesh=buildBatch(cells);group.add(mesh);return mesh;
  }
  const bus=vehicle(true),taxi=vehicle(false);
  const sprays = buildBatch(jets, { water: true });
  group.add(buildBatch(stone), buildBatch(water, { water: true }), sprays, ...kioskSigns);
  return { group, syncBuildings: lighting.syncBuildings, step: (time, environment = {}) => {
    const night=environment.timeOfDay==="moonlit_night";
    const intensity=night||environment.timeOfDay==="dusk" ? 1 : environment.timeOfDay==="sunset" ? .84 :
      environment.timeOfDay==="golden_hour"||environment.timeOfDay==="sunrise" ? .6 : .19;
    lighting.step(time,intensity);
    lanterns.material.emissiveIntensity=2.75*intensity;
    windows.material.emissiveIntensity=.87*intensity;
    const phase=time%16;
    stop.visible=phase>=12;go.visible=!stop.visible;
    // Travel between stop lines. Wrap only beyond the west/east limits.
    const lines=[-62,-22,8,48,88,138,178];
    const segment=Math.floor(time/16)%6;
    const travel=lines[segment]+(lines[segment+1]-lines[segment])*Math.min(phase/12,1);
    const lane=travel>=120?travel-240:travel;
    bus.position.set(lane,0,42.18);
    taxi.position.set(-lane,0,39.82);
    sprays.visible=environment.season!=="winter";
    sprays.scale.y = 0.94 + 0.11 * Math.sin(time * 4.1); } };
}

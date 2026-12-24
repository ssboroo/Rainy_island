import test from "node:test";
import { strict as assert } from "node:assert";
import { skyBlocks, skyAnchor, SKY_TITLE } from "../client/voxel/sky_banner.js";
import { createUlaanbaatarPublicSpace } from "../client/voxel/ub_public_space.js";
import { orbitBounds, HOME_AZ, HOME_EL, HOME_TX, HOME_TZ, homeZoom } from "../client/voxel/island_view.js";
import { createLandscape, ridgeHeight } from "../client/voxel/island_landscape.js";
import { TUUL_CROSSINGS, riverSection, riverBarrier, bridgeHeight, UB_STREETS } from "./ub_streets";
const THREE = await import(import.meta.resolve("three"));

test("entire orthographic viewport can see the ocean at all orbit limits", () => {
  const sea = new THREE.Plane(new THREE.Vector3(0,1,0), .56);
  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();
  for (const [width,height] of [[2048,983],[1920,1080],[3440,1440],[390,844],[820,1180]]) {
    const aspect = width/height;
    const cam = new THREE.OrthographicCamera(-34*aspect,34*aspect,34,-34,12,980);
    for (const zoom of [.22,.23,.32,.43,.59,.85,1.45,2.4,3.4,homeZoom(aspect,height)]) {
      for (const el of [.135,.195,.26,.32,.38,HOME_EL,.45,.455,.59,.8,1.01,1.24]) {
        const bounds = orbitBounds(zoom,el,aspect);
        const target = new THREE.Vector3(0,Math.max(0,.32-el)*14,22);
        cam.zoom = zoom;
        cam.far = bounds.far;
        cam.updateProjectionMatrix();
        for (const az of [0,.26,.67,1.8,2.7,3.2,4.6,5.7]) {
          cam.position.set(Math.sin(az)*Math.cos(el), Math.sin(el), Math.cos(az)*Math.cos(el))
            .multiplyScalar(bounds.distance).add(target);
          cam.lookAt(target);
          cam.updateMatrixWorld();
          for(const x of [-1,0,1]) for (const y of [-1,0,1]) {
            ray.setFromCamera(new THREE.Vector2(x,y),cam);
            assert.ok(ray.ray.intersectPlane(sea,point));
            assert.ok(Math.max(Math.abs(point.x),Math.abs(point.z))<2300*bounds.waterScale);
            assert.ok(Math.abs(point.project(cam).z)<=1);
          }
        }
      }
    }
  }
});

test("Tuul has two traffic lanes across the river and one pedestrian-only crossing", () => {
  assert.equal(TUUL_CROSSINGS.filter(b=>b.foot).length,1);
  for(const {x,foot} of TUUL_CROSSINGS){
    const {middle,north,south} = riverSection(x);
    assert.equal(riverBarrier(x,middle),middle);
    assert.equal(riverBarrier(x,middle,true)===middle,!foot);
    assert.equal(UB_STREETS.some(s=>s.points[0][0]===x && s.points[1][1]>south),!foot);
    assert.ok(bridgeHeight(x,middle)>bridgeHeight(x,north));
    assert.ok(bridgeHeight(x,south)>0);
    assert.equal(bridgeHeight(x,middle+15),0);
  }
  const {north,south}=riverSection(22);
  assert.ok(riverBarrier(22,north+1)<north);
  assert.ok(riverBarrier(22,south-1)>south);
});

test("ridge is behind the city and all scenery instances have a valid volume",()=>{
  const landscape=createLandscape();
  assert.ok(ridgeHeight(40,-132)>16);
  assert.equal(ridgeHeight(40,132),0);
  for(const box of [...landscape.solid,...landscape.lights,...landscape.water]){
    assert.ok(box.slice(0,6).every(Number.isFinite));
    assert.ok(box.slice(3,6).every((n:number)=>n>0));
    assert.match(String(box[6]),/^#[a-f\d]{6}$/i);
  }
});

test("the north garden behind the palace has a clear centre path, no extra hall or lights",()=>{
  const { group } = createUlaanbaatarPublicSpace();
  const mat = new THREE.Matrix4();
  let pavers = 0;
  for(const mesh of group.children){
    if(!mesh.isInstancedMesh) continue;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat);
      const [x,y,z] = mat.elements.slice(12);
      if(Math.abs(x)>10 || z < -36 || z > -20) continue;
      const top=y+mat.elements[5]/2;
      assert.ok(top<6, "Only the trees and lamps belong north of the square");
      if(Math.abs(x)<1.8){
        assert.ok(top<.2, "The path to the palace must remain unobstructed");
        pavers++;
      }
    }
  }
  assert.ok(pavers>0);
});

test("the original cloud lettering clears the city toolbar at the home camera",()=>{
  assert.equal(SKY_TITLE,"RAINY ISLAND");
  const blocks=skyBlocks();
  assert.ok(blocks.length>0);
  for (const [width,height] of [[2048,983],[1440,850],[1280,620],[844,390],[667,375],[320,568],[390,844],[430,932]]) {
    const {x,y,z,size}=skyAnchor(width,height);
    const scale=height*homeZoom(width/height,height)/68;
    const offset=(x-HOME_TX)*Math.cos(HOME_AZ)-(z-HOME_TZ)*Math.sin(HOME_AZ);
    const depth=(x-HOME_TX)*Math.sin(HOME_AZ)+(z-HOME_TZ)*Math.cos(HOME_AZ);
    const centre=height/2+scale*(depth*Math.sin(HOME_EL)-(y+.42)*Math.cos(HOME_EL));
    for(const [bx,by,bz,w,h,d] of blocks){
      assert.ok(Math.abs(offset+size*bx)+size*w/2<width/(2*scale));
      const top=(by+h/2)*Math.cos(HOME_EL/2)-(bz-d/2)*Math.sin(HOME_EL/2);
      assert.ok(centre-scale*size*top > (width<=1070 && height>=540 ? 103 : 56),String(width));
    }
  }
});

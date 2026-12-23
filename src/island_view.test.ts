import test from "node:test";
import { strict as assert } from "node:assert";
import { orbitBounds, HOME_EL, homeZoom } from "../client/voxel/island_view.js";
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
    for (const zoom of [.22,.23,.32,.43,.59,.85,1.45,2.4,3.4,homeZoom(aspect)]) {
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

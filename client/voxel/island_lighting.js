import * as THREE from "three";
import { getWorldVoxelSize } from "./vox.js";

// Soft contact shadows, pools of light and camera-facing halos. Each family
// shares one instanced quad and radial texture, even on devices without bloom.
export function createIslandLights(scene, landscape, lots, buildBatch){
  const n=64, data=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const d=Math.hypot(i%n-31.5,Math.floor(i/n)-31.5)/32;
    data.set([255,255,255,Math.round(255*Math.max(0,1-d)**2)],4*i);
  }
  const gradient=new THREE.DataTexture(data,n,n);
  gradient.magFilter=THREE.LinearFilter;
  gradient.needsUpdate=true;
  function decals(items,color,opacity,additive,face=false){
    const mat=new THREE.MeshBasicMaterial({map:gradient,color,transparent:true,depthWrite:false,opacity,
      blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,toneMapped:false,fog:false});
    const geo=new THREE.PlaneGeometry(1,1);
    if(!face)geo.rotateX(-Math.PI/2);
    const mesh=new THREE.InstancedMesh(geo,mat,items.length);
    const m=new THREE.Matrix4();
    items.forEach(([x,y,z,w,h=w],i)=>mesh.setMatrixAt(i,m.makeScale(w,face?h:1,face?1:h).setPosition(x,y,z)));
    mesh.renderOrder=additive?3:1;
    mesh.raycast=()=>{};
    scene.add(mesh);
    return mat;
  }
  const shadows=landscape.shade.filter(c=>!c[5]);
  for(const {x,z} of lots)shadows.push([x-2,.118,z+.8,25,22]);
  decals(shadows,"#0c2542",.66,false);
  const pools=decals(landscape.shade.filter(c=>c[5]),"#ffae45",.5,true);
  const halos=decals(landscape.halos,"#ffab38",.75,true,true);
  const glints=[];
  for(const [x,z,sign,len] of landscape.ripples){
    for(let i=1;i<=12;i++){
      glints.push([x+.43*Math.sin(i*17+x),.124,z+sign*len*i/12,.44+Math.abs(Math.sin(i+x))*1.05,.03,.12,"#ffbd62"]);
    }
  }
  const spark=buildBatch(glints);
  spark.material.emissive.set("#ffab39");
  spark.material.transparent=true;
  spark.material.depthWrite=false;
  scene.add(spark);
  let windows;
  function syncBuildings(creations){
    const cells=[];
    for(const b of creations){
      if(b.architecture!=="urban"||!b.id.startsWith("rainy-proj-"))continue;
      const unit=getWorldVoxelSize(b.scaleClass);
      const sin=Math.sin(b.yaw||0), cos=Math.cos(b.yaw||0);
      for (const op of b.blueprint.ops){
        if(op.op!=="box"||!["glass","clear","light","ice"].includes(op.color)||op.y1-op.y0>5||op.y1<6)continue;
        const front=op.z1-op.z0===1&&op.z0>1, right=op.x1-op.x0===1&&op.x0>3;
        if(!front&&!right)continue;
        const lo=front?op.x0:op.z0, hi=front?op.x1:op.z1;
        const count=Math.max(1,Math.round((hi-lo)/3.4));
        for(let j=0;j<count;j++){
          const v=Math.sin(b.x*3.7+b.z*1.23+j*4.39+op.y0*2.333);
          if(v<-.32)continue;
          const mid=lo+(j+.5)*(hi-lo)/count;
          const dx=(front?mid:op.x1+.17)*unit,dz=(front?op.z1+.17:mid)*unit;
          const w=(hi-lo)/count*unit*.78;
          cells.push([b.x+cos*dx+sin*dz,(op.y0+op.y1)*unit*.5,b.z+cos*dz-sin*dx,
            front?w:.055,(op.y1-op.y0)*unit*.92,front?.055:w,v>.18?"#ffab38":"#ffdf8b",b.yaw||0]);
        }
      }
    }
    if(windows){scene.remove(windows);windows.geometry.dispose();windows.material.dispose();windows.dispose()}
    if(!cells.length){windows=null;return}
    windows=buildBatch(cells);
    windows.material.emissive.set("#ffac39");
    windows.material.transparent=true;
    scene.add(windows);
  }
  return {
    syncBuildings,
    step(t,intensity){
      pools.opacity=.67*intensity;
      halos.opacity=.88*intensity;
      spark.material.opacity=(.49+.19*Math.sin(t*2.75))*intensity;
      spark.position.x=.26*Math.sin(t*2.26);
      if(windows){
        windows.material.opacity=intensity;
        windows.material.emissiveIntensity=1.03*intensity;
      }
    }
  };
}

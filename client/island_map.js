import { skyBlocks, skyAnchor } from "./voxel/sky_banner.js";
import { renderBlocks } from "./axonometric.js";
import { createLandscape } from "./voxel/island_landscape.js";
import { clampPointToIsland } from "./voxel/island_surface.js";
import { HOME_AZ, HOME_EL } from "./voxel/island_view.js";

// Cache the scenery once. Panning and zooming only move a bitmap and the
// individual, selectable project models, including on software-only devices.
export function createMapBackdrop(ctx,project) {
  const {solid,lights,water,halos}=createLandscape();
  const blocks=[];
  for(const [x,y,z,w,h,d,col,angle=0] of [...solid,...water,...lights]){
    const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
    const a=(w*c+d*s)/2,b=(w*s+d*c)/2;
    blocks.push([x-a,y-h/2,z-b,x+a,y+h/2,z+b,col]);
  }
  const img=renderBlocks(blocks,6,HOME_AZ,Math.sin(HOME_EL));
  const banner=renderBlocks(skyBlocks().map(([x,y,z,w,h,d,color])=>
    [x-w/2,y-h/2,z-d/2,x+w/2,y+h/2,z+d/2,color]),12,.015,Math.sin(HOME_EL/2));
  const shore=[[-13,"#105582"],[-8,"#178597"],[-5,"#72babc"],[-3,"#def6e3"],[-2,"#cfc3a3"],[1,"#819f56"]].map(([m,color])=>{
    const path=Array.from({length:240},(_,i)=>{
      const a=Math.PI*i/120;
      return clampPointToIsland(260*Math.cos(a),260*Math.sin(a),m);
    });
    return {path,color};
  });
  const tile=document.createElement("canvas");
  tile.width=384;tile.height=192;
  const g=tile.getContext("2d");
  g.fillStyle="#063668";g.fillRect(0,0,384,192);
  for(let i=0;i<1300;i++){
    g.fillStyle=i%19?"#2879a635":"#93d9ed78";
    g.fillRect(192+191*Math.sin(i*8),96+95*Math.sin(i*17),2+6*Math.cos(i*.73),.8);
  }
  const sea=ctx.createPattern(tile,"repeat");
  return {
    ground(width,height){
      ctx.fillStyle=sea;ctx.fillRect(0,0,width,height);
      for(const {path,color} of shore){
        ctx.beginPath();
        for(const [x,z] of path)ctx.lineTo(...project(x,z));
        ctx.closePath();ctx.fillStyle=color;ctx.fill();
      }
    },
    sky(width,height,scale){
      const {x,y,z,size}=skyAnchor(width,height);
      const [a,b]=project(x,z,y), unit=scale*size;
      ctx.drawImage(banner.canvas,a+banner.left*unit,b+banner.top*unit,banner.width*unit,banner.height*unit);
    },
    scenery(scale){
      const [a,b]=project(0,0);
      ctx.drawImage(img.canvas,a+img.left*scale,b+img.top*scale,img.width*scale,img.height*scale);
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      for(const [x,y,z,w] of halos){
        const [u,v]=project(x,z,y),r=w*scale*.58;
        const light=ctx.createRadialGradient(u,v,0,u,v,r);
        light.addColorStop(0,"#ffe6a3");light.addColorStop(.25,"#ff972c76");light.addColorStop(1,"#ff9b3000");
        ctx.fillStyle=light;ctx.fillRect(u-r,v-r,r*2,r*2);
      }
      ctx.restore();
    }
  };
}

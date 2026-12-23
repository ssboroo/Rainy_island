import { buildCityRoom } from "./voxel/interiors_and_transit.js";
import { renderBlocks } from "./axonometric.js";

// Slice the same instanced geometry used by first-person walking at the
// partition, removing the ceiling and the two walls facing the camera.
export function cutawayBlocks(room,section) {
  const lobby=section===0, left=section===1;
  const x0=lobby?-5.3:left?-5.3:0, x1=lobby?4.83:left?-.09:5.1;
  const z0=lobby?-.90:-5.3,z1=lobby?4.84:-1.11;
  const boxes=[];
  room.group.traverse(mesh=>{
    if(!mesh.isMesh || mesh.material.map)return;
    const color="#"+mesh.material.color.getHexString();
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      const m=mesh.isInstancedMesh?mesh.instanceMatrix.array:mesh.matrix.elements;
      if(!mesh.isInstancedMesh)mesh.updateMatrix();
      const n=16*i,x=m[n+12],y=m[n+13],z=m[n+14];
      if(y>3.04 || (!lobby && y>2.91))continue;
      const w=m[n]/2,h=m[n+5]/2,d=m[n+10]/2;
      const a=Math.max(x0,x-w),b=Math.max(z0,z-d),A=Math.min(x1,x+w),B=Math.min(z1,z+d);
      if(A-a<.001 || B-b<.001)continue;
      boxes.push([a,y-h,b,A,y+h,B,color]);
    }
  });
  // Edge binding on the open side of the floor.
  boxes.push([x0,-.27,z1-.05,x1,-.06,z1+.03,"#c69256"]);
  boxes.push([x1-.06,-.27,z0,x1+.02,-.06,z1,"#936a41"]);
  return boxes;
}
const english={theater:"Cinema",reception:"Reception",lounge:"Lounge",gallery:"Gallery",workbench:"Workspace",
  clinic:"Consultation",kitchen:"Kitchen",lab:"Lab",studio:"Studio",library:"Library",meeting:"Meeting room",
  classroom:"Classroom",arcade:"Arcade"};
export function roomArtwork(project,locale) {
  const room=buildCityRoom({id:project.creationId,name:project.title,blueprint:{}});
  try {
    const names=locale==="mn"?["Үүдний хэсэг",room.leftLabel,room.rightLabel]:["Lobby",english[room.leftRoom],english[room.rightRoom]];
    const blocks=names.map((_,i)=>cutawayBlocks(room,i));
    return {names,draw:i=>renderBlocks(blocks[i],i?196:122,i?.53:.38,i?.53:.51).canvas};
  } finally { room.dispose(); }
}

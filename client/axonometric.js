// CPU rendering of the city's actual voxel and furnishing boxes. Only run when
// a model changes. Each screen column intersects the object's X and Z slabs
// once, giving the top and two visible sides without a triangle rasterizer.
export function renderBlocks(blocks, pixels, angle=.48, tilt=.59) {
  const c=Math.cos(angle),s=Math.sin(angle),up=Math.sqrt(1-tilt*tilt);
  const u=(x,z)=>x*c-z*s, v=(x,y,z)=>tilt*(x*s+z*c)-up*y;
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(const [x,y,z,X,Y,Z] of blocks) {
    l=Math.min(l,u(x,Z));r=Math.max(r,u(X,z));
    t=Math.min(t,v(x,Y,z));b=Math.max(b,v(X,y,Z));
  }
  if(!Number.isFinite(l+r+t+b))return null;
  const scale=Math.min(pixels,1800/Math.max(r-l,b-t));
  l-=1/scale;t-=1/scale;
  const canvas=document.createElement("canvas");
  const W=canvas.width=Math.ceil((r-l)*scale)+1,H=canvas.height=Math.ceil((b-t)*scale)+1;
  const ctx=canvas.getContext("2d");
  const image=ctx.createImageData(W,H),rgba=image.data;
  const depth=new Float32Array(W*H).fill(-Infinity);
  const norm=1/scale,shift=tilt/up;
  const col=x=>Math.ceil((x-l)*scale-.5),row=y=>Math.ceil((y-t)*scale-.5);
  for(const [x,y,z,X,Y,Z,hex] of blocks) {
    const rgb=parseInt(hex.slice(1),16);
    const red=rgb>>16,green=rgb>>8&255,blue=rgb&255;
    const end=col(u(X,z));
    for(let i=col(u(x,Z)); i<end;i++) {
      const q=l+(i+.5)*norm;
      const nearX=(X-q*c)/s,nearZ=(Z+q*s)/c;
      const front=Math.min(nearX,nearZ),back=Math.max((x-q*c)/s,(z+q*s)/c);
      const split=row(tilt*front-Y*up),bottom=row(tilt*front-y*up);
      const side=nearX<nearZ;
      for(let j=row(tilt*back-Y*up);j<bottom;j++){
        const at=i+j*W,top=j<split;
        const py=t+(j+.5)*norm;
        const dist=top?(py*up+Y)/tilt:front/up-py*shift;
        if(depth[at]>dist+1e-5)continue;
        depth[at]=dist;
        const shade=top?1.12:side?.72:.986;
        const k=at*4;
        rgba[k]=red*shade+(top?9:1);rgba[k+1]=green*shade+(top?7:2);
        rgba[k+2]=blue*shade+(side?12:4);rgba[k+3]=255;
      }
    }
  }
  // Small-scale contact shade at joints, sills, under cabinets and between feet.
  const radius=Math.max(2,Math.round(scale*.11));
  const offsets=[-1,1,-W,W,-radius,radius,-radius*W,radius*W];
  for(let at=0;at<depth.length;at++){
    if(depth[at]===-Infinity)continue;
    let ao=1;
    for(let k=0;k<8;k++){
      const delta=(depth[at+offsets[k]]-depth[at])*scale;
      const d=k<4?1:radius;
      if(delta>2.4*d && delta<24*d)ao-=.062;
    }
    rgba[at*4]*=ao;rgba[at*4+1]*=ao;rgba[at*4+2]*=ao;
  }
  ctx.putImageData(image,0,0);
  return {canvas,left:l,top:t,width:W*norm,height:H*norm};
}

export function buildingImage(blueprint,angle,tilt) {
  const unit=.43;
  const boxes=blueprint.ops.filter(op=>op.op==="box").map(op=>[
    unit*op.x0,unit*op.y0,unit*op.z0,unit*op.x1,unit*op.y1,unit*op.z1,
    blueprint.palette[op.color]||"#e1dccd",
  ]);
  return renderBlocks(boxes,14,angle,tilt);
}

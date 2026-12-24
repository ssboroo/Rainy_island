import { bindSound, soundPanel } from "./city_settings.js";
import { HOME_TX, HOME_TZ, HOME_AZ, HOME_EL, homeZoom } from "./voxel/island_view.js";
import { createMapBackdrop } from "./island_map.js";
import { cityAudio } from "./voxel/soundscape.js";
import { buildingImage } from "./axonometric.js";
// Orthographic city renderer for browsers without a WebGL 2 context.
// Use the same coordinates, project IDs and navigation as the 3D engine.
import { getAllPortfolioProjects, getProjectById, setDynamicPortfolioProjects } from "../src/rainy_portfolio_data.ts";
import { UB_STREETS } from "../src/ub_streets.ts";
import { LATEST_IDS } from "../src/latest_projects.ts";
import { createPortfolioUIController } from "./portfolio_ui.js";

document.body.classList.add("canvas-city");
document.body.dataset.introState = "direct";
const prior = document.getElementById("world-canvas");
const canvas = prior.cloneNode();
prior.replaceWith(canvas);
canvas.setAttribute("aria-label","Улаанбаатар · Барилга сонгох / Select a building");
const g = canvas.getContext("2d",{alpha:false});
const controls = document.createElement("div");
controls.className="city-tools";
controls.innerHTML = '<button data-zoom="in" aria-label="Томруулах / Zoom in">+</button><button data-zoom="out" aria-label="Жижигрүүлэх / Zoom out">−</button><button data-zoom="home" aria-label="Төвлөх / Centre"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/></svg></button>';
const audioButton=document.createElement("button");
audioButton.className="city-audio";
function syncSound() {
  const on=!cityAudio.isMuted();
  audioButton.setAttribute("aria-label","Дууны эффект / Sound effects");
  audioButton.setAttribute("aria-pressed",String(on));
  audioButton.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(on?'M15 9q3 3 0 6M18 6q6 6 0 12':'M16 9l6 6m-6 0l6-6')+'"/></svg>';
}
audioButton.onclick=()=>cityAudio.setMuted(!cityAudio.isMuted());
syncSound();
document.addEventListener("city-audio-change",syncSound);
controls.prepend(audioButton);
document.body.append(controls);
const models=new Map();
fetch("/city.json").then(res=>res.json()).then(({creations})=>{
  for(const c of creations) if(c.architecture==="urban" && c.category==="building") models.set(c.id,{blueprint:c.blueprint});
  drawSoon();
}).catch(()=>{});
const focus = {x:HOME_TX,z:HOME_TZ,zoom:1};
let width, height, scale, hovered, selected, drag, frame;
let targets=[];
const c=Math.cos(HOME_AZ), s=Math.sin(HOME_AZ), depth=Math.sin(HOME_EL);
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
const project = (x,z,y=0)=>[
  width/2+scale*(c*(x-focus.x)-s*(z-focus.z)),
  height*.5+scale*(depth*(s*(x-focus.x)+c*(z-focus.z))-y*Math.cos(HOME_EL)),
];
function at(dx,dz) {
  const a=dx/scale, b=dz/(scale*depth);
  return {x:c*a+s*b,z:-s*a+c*b};
}
function move(dx,dz) {
  focus.x=clamp(focus.x+dx,-122,122);
  focus.z=clamp(focus.z+dz,-104,123);
  drawSoon();
}
function polygon(points,fill) {
  g.fillStyle=fill;
  g.beginPath();
  for(const [x,y] of points) g.lineTo(x,y);
  g.closePath();
  g.fill();
}
function rect(x,z,w,d,y,color) {
  polygon([project(x-w/2,z-d/2,y),project(x+w/2,z-d/2,y),project(x+w/2,z+d/2,y),project(x-w/2,z+d/2,y)],color);
}
function box(x,z,w,d,base,h,roof,front,side) {
  const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,top=base+h;
  polygon([project(l,f,base),project(r,f,base),project(r,f,top),project(l,f,top)],front);
  polygon([project(r,b,base),project(r,f,base),project(r,f,top),project(r,b,top)],side);
  rect(x,z,w,d,top,roof);
}
function road(points,stroke,w,dashes=[]) {
  g.beginPath();
  for(const pt of points) g.lineTo(...project(...pt));
  g.lineWidth=w*scale; g.strokeStyle=stroke;
  g.setLineDash(dashes.map(n=>n*scale));g.stroke();g.setLineDash([]);
}
function tree(x,z,h,variant) {
  const [a,b]=project(x,z);
  if (a < -24 || a > width+24 || b < -20 || b > height+50) return;
  const r=h*scale*.33;
  g.fillStyle="#31555752";
  g.beginPath(); g.ellipse(a-r*.6,b,r*1.3,r*.44,0,0,Math.PI*2);g.fill();
  g.fillStyle="#734a39"; g.fillRect(a-r*.12,b-r,r*.24,r);
  g.fillStyle=["#378457","#357767","#638f42","#c37030"][variant%4];
  g.beginPath();g.arc(a,b-r*1.48,r,0,Math.PI*2);g.fill();
  g.fillStyle=["#86c854","#65ae70","#b9cd53","#f6b23d"][variant%4];
  g.beginPath();g.arc(a-r*.2,b-r*1.75,r*.78,0,Math.PI*2);g.fill();
}
function palace() {
  box(0,0,22,11,0,1,"#fff2cc","#ded1b8","#b9aa9a");
  box(0,-1,21,8,1,6,"#ffeac3","#f5dfb1","#bd9879");
  for(let x=-9;x<=9;x+=1.5) {
    box(x,3.1,.87,.35,2,3.9,"#9eb9c7","#416479","#294152");
    box(x-.59,3.4,.39,.49,1,5.4,"#fff1da","#fff2d1","#b09475");
  }
  for(let f=0;f<3;f++) box(0,-1,22-f*1.35,9-f*1.15,7+f*.48,.52,"#487785","#41616a","#2f4a58");
  box(0,2.4,8,6,6.8,1.5,"#fff8d6","#eedcaa","#c9b18b");
  for(let f=0;f<4;f++) box(0,2.5,9-f*1.6,7-f*1.1,8.25+f*.55,.56,"#598690","#436766","#2c505d");
  box(0,3,.2,.2,10.46,2.4,"#fbd782","#ffd47e","#a87249");
  for(let i=0;i<4;i++) box(0,6+i*.68,8+i,.85,0,1-i*.23,"#f5e3c6","#b4a591","#aa987a");
  box(0,17,4,4,0,1,"#e7dccc","#b8a385","#a48e71");
  box(0,17,3,3,1,1.8,"#766551","#865b48","#664333");
  box(0,17,2.4,1.4,2.8,1.5,"#74583c","#4c392d","#302825");
  box(1,17,.9,1.2,4,1.5,"#74583c","#433a32","#312821");
}
const walls=["#f0d4ad","#eaa783","#cbe2df","#e8e4da","#efd0bd","#a3bdc9"];
const shadow=["#a58b81","#9c6768","#6c98a5","#a2a6b4","#ca9280","#73869b"];
function building(p) {
  const i=p.index, {x,z}=p;
  const floors=i===0 ? 10 : i<10 ? 6+i%4 : 2+((i*7+Math.floor(i/6))%5);
  const h=floors*2.22, w=10+i%3, d=9+i%4;
  const [a,b]=project(x,z);
  if(a<-scale*14||b<-scale*10||a>width+scale*14||b>height+scale*33)return;
  const glass=i<9 || i%6===0;
  const active=p.id===hovered || p.id===selected;
  const model=models.get(p.creationId);
  if(model) {
    model.image ??= buildingImage(model.blueprint,HOME_AZ,depth);
    const img=model.image;
    if(img) {
      if(active) rect(x,z,14.8,17,.2,"#ffe68b");
      g.drawImage(img.canvas,a+img.left*scale,b+img.top*scale,img.width*scale,img.height*scale);
      targets.push({p,a,b,top:b+img.top*scale,img});
      return;
    }
  }
  const tint=p.colorHex;
  if(active) rect(x,z,14.8,17,.2,"#ffe68b");
  box(x,z,w+1,d+1,.2,.72,"#e9e2d5","#c4bab1","#a7a099");
  const variant=(i*5+Math.floor(i/6))%walls.length;
  for(let j=0;j<floors;j++) {
    const base=.92+j*2.22;
    const taper=i===0 ? j*j*.068 : j>=floors-2&&i%3===1?1.5:0;
    const W=w-taper;
    box(x,z,W,d,base,2.25,"#ece9e2",glass?"#74b6cf":walls[variant],glass?"#325b80":shadow[variant]);
    const slots=glass?1:4;
    for(let k=0;k<slots;k++) {
      const fw=glass?W-.6:1.45;
      const center=x+(k+.5-slots/2)*(W/4);
      box(center,z+d/2,fw,.08,base+.48,1.22,"#d3e3de",glass?(j%3?"#36799b":"#4286ab"):(j*7+i+k)%6?"#425d71":"#ffe9af","#2c4f70");
    }
    box(x+W/2,z,.06,d-1.2,base+.47,1.25,"#94a6b1",shadow[variant],glass?"#254972":"#45576b");
    if (!glass) for (const dz of [-2,0,2]) box(x+W/2,z+dz,.1,.64,base,2.22,shadow[variant],shadow[variant],shadow[variant]);
  }
  const roofW=i===0 ? 5 : w-(i%3===1?1:0)+.4;
  box(x,z,roofW,d+.38,h+.92,.52,active?"#fff098":i%4===2?tint:"#e1e4df",p.accentHex,"#718e98");
  box(x-1,z-1,roofW*.53,d*.55,h+1.44,1.22,"#e0e4df","#bcc7c7","#84969c");
  if(i%3===0) box(x,z,.26,.26,h+2.65,2.35,"#fa9270","#546479","#293e56");
  box(x,z+d/2+.3,2.6,.62,.35,2.2,"#dec9a6","#173249","#3c4546");
  box(x,z+d/2+.5,4.4,1.4,2.5,.6,tint,p.accentHex,"#545775");
  targets.push({p,a,b,top:b-(h+3)*scale*.81});
}
function label(x,y,text,highlight) {
  g.font="600 14px system-ui";
  const w=g.measureText(text).width+26;
  x=clamp(x,w/2+6,width-w/2-6);
  y=clamp(y,85,height-22);
  g.fillStyle=highlight?"#ffcd87":"#11293bef";
  g.beginPath();g.roundRect(x-w/2,y-16,w,31,9);g.fill();
  polygon([[x-6,y+14],[x+6,y+14],[x,y+22]],g.fillStyle);
  g.fillStyle=highlight?"#182b3b":"#fff7ed";
  g.textAlign="center";g.fillText(text,x,y+4);
}
const backdrop=createMapBackdrop(g,project);
function paint() {
  frame=null;
  const projects=getAllPortfolioProjects();
  scale=height/68*homeZoom(width/height,height)*focus.zoom;
  backdrop.ground(width,height);
  let seed=17;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(const street of UB_STREETS)road(street.points,"#eee3ce",9);
  for(const street of UB_STREETS)road(street.points,"#627382",5.9);
  for(const street of UB_STREETS)road(street.points,"#f8dda5",.26,[1.7,1.3]);
  rect(0,7,24,54,0,"#eee1c9");
  for(let x=-10;x<=10;x+=2)rect(x,14,.11,35,0,"#d4c8b4");
  for(let z=0;z<32;z+=2)rect(0,z,24,.11,0,"#d4c8b4");
  backdrop.scenery(scale);
  const items=[{x:0,z:1,paint:palace}];
  for(const p of projects){
    rect(p.x,p.z,14.7,17.8,0,"#dedac9");
    rect(p.x-1.2,p.z+1.6,13,11,.08,"#39536d48");
    for(const sign of [-1,1])items.push({x:p.x+6*sign,z:p.z+7.8,paint:()=>tree(p.x+6*sign,p.z+7.8,4+(p.index%2),p.index%4)});
    items.push({x:p.x,z:p.z,paint:()=>building(p)});
  }
  for(let i=0;i<95;i++){
    const street=UB_STREETS[i%UB_STREETS.length];
    const [[x0,z0],[x1,z1]]=street.points;
    const r=rand(),lane=i%2?1.45:-1.45,horiz=z1===z0;
    const x=x0+(x1-x0)*r+(horiz?0:lane), z=z0+(z1-z0)*r+(horiz?lane:0);
    const w=horiz?3.8:1.7,d=horiz?1.7:3.8;
    items.push({x,z,paint:()=>{
      const color=["#fffaf4","#406299","#e87242","#fffaf4","#ffbd36","#335054"][i%6];
      box(x,z,w,d,0,.8,color,color,"#2a4663");
      box(x,z,w*.67,d*.67,.8,.48,color,"#40546a","#1c354c");
    }});
  }
  targets=[];
  items.sort((a,b)=>(a.x-b.x)*s+(a.z-b.z)*c).forEach(item=>item.paint());
  for(const {p,a,top} of targets) {
    if(!LATEST_IDS.includes(p.id)||a<12||a>width-12||top<92||top>height-8)continue;
    g.fillStyle="#ffbe61";g.strokeStyle="#623c14";g.lineWidth=1.8;
    g.beginPath();g.arc(a,top-8,5.8,0,Math.PI*2);g.fill();g.stroke();
  }
  backdrop.sky(width,height,scale);
  const target=targets.find(item=>item.p.id===(hovered||selected));
  if(target) label(target.a,target.top-22,target.p.title,true);
}
function drawSoon(){if(!frame)frame=requestAnimationFrame(paint)}
function resize(){
  const ratio=Math.min(window.devicePixelRatio||1,2);
  width=innerWidth;height=innerHeight;
  canvas.width=width*ratio;canvas.height=height*ratio;
  g.setTransform(ratio,0,0,ratio,0,0);drawSoon();
}
function reset(){
  exitRoom();
  Object.assign(focus,{x:HOME_TX,z:HOME_TZ,zoom:1});selected=hovered=null;drawSoon();
}
function zoom(factor) {
  focus.zoom=clamp(focus.zoom*factor,.32,5);drawSoon();
}
function fly(x,z){
  exitRoom();
  selected=getAllPortfolioProjects().find(p=>p.x===x&&p.z===z)?.id;
  hovered=null;
  Object.assign(focus,{x,z:z-6,zoom:2.45});drawSoon();
}
let room,entryToken=0;
const roomEl=document.createElement("section");
roomEl.className="room-view";roomEl.hidden=true;
document.body.append(roomEl);
function exitRoom(){
  entryToken++;
  if(!room)return;
  cityAudio.playSfx("door");
  room=null;
  roomEl.hidden=true;
  roomEl.replaceChildren();
  document.body.classList.remove("inside-cutaway");
  drawSoon();
}
async function enterRoom(id){
  const p=getAllPortfolioProjects().find(p=>p.creationId===id);
  if(!p)return;
  const token=++entryToken;
  const mn=ui.getLocale()==="mn";
  cityAudio.playSfx("door");
  room=p;
  document.body.classList.add("inside-cutaway");
  roomEl.hidden=false;
  roomEl.innerHTML='<header><button data-room="exit"></button><h2></h2><button data-info></button></header><div class="room-model" aria-live="polite"></div><div class="room-controls"></div>';
  const exit=roomEl.querySelector("[data-room]");
  exit.textContent=mn?"← Хот":"← City";
  exit.onclick=exitRoom;
  exit.focus();
  roomEl.querySelector("h2").textContent=p.title;
  const details=roomEl.querySelector("[data-info]");
  details.textContent=mn?"Төсөл":"Project";
  details.onclick=()=>ui.openView("project",{projectId:p.id});
  const image=roomEl.querySelector(".room-model");
  image.textContent=mn?"Өрөөг бэлдэж байна…":"Preparing interior…";
  try{
    const {roomArtwork}=await import("./room_view.js");
    if (token!==entryToken)return;
    const art=roomArtwork(p,ui.getLocale());
    const controls=roomEl.querySelector(".room-controls");
    let current=-1;
    function change(i) {
      if(current===i)return;
      if(current!==-1)cityAudio.playSfx("door");
      current=i;
      const drawing=art.draw(i);
      drawing.setAttribute("role","img");
      drawing.setAttribute("aria-label",p.title+" · "+art.names[i]);
      image.replaceChildren(drawing);
      Array.from(controls.children).forEach((el,j)=>el.setAttribute("aria-pressed",String(i===j)));
    }
    art.names.forEach((name,i)=>{
      const button=document.createElement("button");
      button.type="button";button.textContent=name;button.dataset.room=String(i);
      button.onclick=()=>change(i);
      controls.append(button);
    });
    change(0);
  }catch(error){
    if(token===entryToken)image.textContent=mn?"Өрөөг нээж чадсангүй.":"Unable to open this room.";
    console.error(error);
  }
}
function hit(x,y){
  for(let i=targets.length-1;i>=0;i--){
    const {a,b,top,p,img}=targets[i];
    if(img) {
      const cx=Math.floor(((x-a)/scale-img.left)*img.canvas.width/img.width);
      const cy=Math.floor(((y-b)/scale-img.top)*img.canvas.height/img.height);
      if(cx>=0&&cy>=0&&cx<img.canvas.width&&cy<img.canvas.height) {
        img.pixels ??= img.canvas.getContext("2d").getImageData(0,0,img.canvas.width,img.canvas.height).data;
        if(img.pixels[(cy*img.canvas.width+cx)*4+3]>20)return p;
      }
      continue;
    }
    if(Math.abs(x-a)<scale*7.2&&y>=top-10&&y<b+scale*3.8)return p;
  }
}
// The map has its own camera and no weather or GPU quality controls.
const mapSettings = document.createElement("dialog");
mapSettings.className = "map-settings";
mapSettings.setAttribute("closedby", "any");
mapSettings.setAttribute("aria-labelledby", "map-settings-title");
document.body.append(mapSettings);
function openMapSettings() {
  const mn = ui.getLocale() === "mn";
  mapSettings.innerHTML = `
    <header class="rw-modal-header">
      <h2 class="rw-modal-title" id="map-settings-title">${mn ? "Тохиргоо" : "Settings"}</h2>
      <button type="button" class="rw-modal-close" aria-label="${mn ? "Хаах" : "Close"}">&times;</button>
    </header>
    <div class="rw-modal-body">
      <section class="rw-settings-section">
        <div class="rw-section-label">${mn ? "Газрын зураг" : "Map view"}</div>
        <div class="rw-opt-grid">${[["out", "−", mn ? "Жижигрүүлэх" : "Zoom out"], ["home", "◎", mn ? "Төвлөх" : "Center"], ["in", "+", mn ? "Томруулах" : "Zoom in"]].map(([key, icon, label]) =>
          `<button class="rw-opt-btn" data-map-action="${key}"><b aria-hidden="true">${icon}</b> ${label}</button>`).join("")}</div>
      </section>
      ${soundPanel(mn, true)}
    </div>`;
  mapSettings.querySelector(".rw-modal-close").onclick = () => mapSettings.close();
  for (const btn of mapSettings.querySelectorAll("[data-map-action]")) btn.onclick = () => {
    mapSettings.close();
    const key = btn.dataset.mapAction;
    if (key === "home") reset(); else zoom(key === "in" ? 1.26 : 1 / 1.26);
  };
  bindSound(mapSettings, cityAudio, mn);
  mapSettings.showModal();
}
const ui=createPortfolioUIController({
  dialogEl:document.getElementById("portfolio-dialog"), navRootEl:document.getElementById("portfolio-nav"),
  onFlyToPoint:fly,onRecenter:reset,onEnterBuilding:enterRoom,
  onNavAction(action){if(action==="contact")ui.openView("contact");else if(action==="settings")openMapSettings()},
});
window.__rainyPortfolioUI=ui;
controls.onclick=e=>{
  const op=e.target.closest("button")?.dataset.zoom;
  if(op==="home")reset();else if(op)zoom(op==="in"?1.26:1/1.26);
};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};
};
canvas.onpointermove=e=>{
  if(!drag){
    const next=hit(e.clientX,e.clientY)?.id;
    if(next!==hovered){hovered=next;canvas.style.cursor=hovered?"pointer":"grab";drawSoon()}
  }else if(drag.id===e.pointerId){
    const dx=drag.x-e.clientX,dz=drag.y-e.clientY;
    drag.distance+=Math.hypot(dx,dz);
    drag.x=e.clientX;drag.y=e.clientY;
    hovered=selected=null;
    const delta=at(dx,dz);
    move(delta.x,delta.z);
  }
};
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.distance<6){
    const p=hit(e.clientX,e.clientY);
    if(p){selected=p.id;enterRoom(p.creationId);drawSoon()}
  }
  drag=null;
};
canvas.onpointercancel=()=>{drag=null};
canvas.onpointerleave=()=>{hovered=null;drawSoon()};
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))};
window.addEventListener("resize",resize);
window.addEventListener("keydown",e=>{
  if(document.querySelector("dialog[open]"))return;
  if(room){if(e.key==="Escape")exitRoom();return;}
  const dir={ArrowUp:[0,-60],ArrowDown:[0,60],ArrowLeft:[-60,0],ArrowRight:[60,0]}[e.key];
  if(dir){const d=at(...dir);move(d.x,d.z)}
  else if(e.key==="+"||e.key==="=")zoom(1.2);
  else if(e.key==="-")zoom(1/1.2);
  else if(e.key==="Home")reset();
});
document.getElementById("portfolio-nav").addEventListener("click",drawSoon);
resize();
const projectId=new URLSearchParams(location.search).get("project");
const initial=getProjectById(projectId);
if(initial)fly(initial.x,initial.z);
paint();
document.getElementById("rw-loading-indicator").hidden=true;
fetch("/api/admin/projects").then(async res=>{
  if(!res.ok||!res.headers.get("content-type")?.includes("application/json"))return;
  const data=await res.json();
  if(Array.isArray(data.projects)&&data.customCount>0){
    setDynamicPortfolioProjects(data.projects);
    drawSoon();
  }
}).catch(()=>{});

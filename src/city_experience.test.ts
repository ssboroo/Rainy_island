import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCityRoom, canEnterCreation } from "../client/voxel/interiors_and_transit.js";
import { cutawayBlocks } from "../client/room_view.js";
import { createCityAudio } from "../client/voxel/soundscape.js";
import { RAINY_PROJECTS } from "./rainy_portfolio_data";
import { buildRainySeedWorld } from "./rainy_world_seed";

test("all venues have coherent façades, working doors and three furnished views", () => {
  const world = new Map(buildRainySeedWorld().creations.map(c => [c.id,c]));
  const programs = new Set<string>();
  for (const p of RAINY_PROJECTS) {
    const c = world.get(p.creationId)!;
    assert.ok(canEnterCreation(c),p.title);
    assert.ok(c.blueprint.ops.length < 96, "Blueprint clipped: "+p.id);
    const room = buildCityRoom(c);
    try {
      programs.add(room.program);
      assert.ok(room.leftLabel && room.rightLabel);
      for (const i of [0,1,2]) {
        const blocks = cutawayBlocks(room,i);
        assert.ok(blocks.length>50,p.id+" / "+i);
        for(const block of blocks) {
          assert.ok(block.slice(0,6).every(Number.isFinite));
          assert.ok(/^#[0-9a-f]{6}$/i.test(String(block[6])));
        }
      }
      const doors=room.hotspots.filter(h=>h.id.endsWith("-door"));
      assert.equal(doors.length,2);
      for(const door of doors) door.onTrigger?.();
      assert.equal(room.boxObstacles.filter(b=>b.inactive).length,2);
      for(const door of doors) door.onTrigger?.();
      assert.ok(!room.boxObstacles.some(b=>b.inactive));
    } finally { room.dispose(); }
  }
  assert.equal(programs.size,12);
});

test("no music while idle, movement stops when parked, effects respect zero and mute", () => {
  let count=0;
  const looping = new Set<object>();
  const param = () => ({setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
  const source = () => ({
    loop:false,frequency:param(),playbackRate:param(),connect(){},
    start(){count++;if(this.loop)looping.add(this);},
    stop(){looping.delete(this);},
  });
  class TestContext {
    state="running";currentTime=0;sampleRate=8000;
    createGain(){return {gain:param(),connect(){}};}
    createBuffer(_channels:number,n:number){return {getChannelData:()=>new Float32Array(n)};}
    createBiquadFilter(){return {frequency:param(),Q:param(),connect(){}};}
    createBufferSource=source;
    createOscillator=source;
    async close(){}
  }
  const previous=Object.getOwnPropertyDescriptor(globalThis,"window");
  Object.defineProperty(globalThis,"window",{configurable:true,value:{AudioContext:TestContext}});
  const audio=createCityAudio();
  try{
    audio.ensureStarted();
    for(const kind of ["chime","wind","music","fanfare","hoof","shagai"])audio.playSfx(kind);
    for(let i=0;i<500;i++)audio.motion(0,.016,false,false);
    assert.equal(count,0);
    for(const kind of ["menu","door","jump","land","step","car_horn"]){
      const before=count;
      audio.playSfx(kind);
      assert.ok(count>before);
    }
    const start=count;
    for(let i=0;i<60;i++)audio.motion(6,1/60,false,true);
    assert.equal(count,start);
    for(let i=0;i<60;i++)audio.motion(6,1/60,false,false);
    assert.ok(count>start);
    audio.motion(7,.016,true,false);
    audio.motion(8,.016,true,false);
    assert.equal(looping.size,1);
    audio.motion(0,.016,true,false);
    assert.equal(looping.size,0);
    audio.setVolume(0);
    const paused=count;
    audio.playSfx("door");audio.motion(4,.1,true,false);
    audio.setMuted(true);audio.setVolume(.55);audio.playSfx("menu");
    assert.equal(count,paused);
  } finally {
    audio.dispose();
    if(previous)Object.defineProperty(globalThis,"window",previous);
    else Reflect.deleteProperty(globalThis,"window");
  }
});

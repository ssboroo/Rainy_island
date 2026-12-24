import { HOME_AZ, HOME_EL, HOME_TX, HOME_TZ, homeZoom } from "./island_view.js";

// The original RAINY ISLAND voxel typeface, shared by both city renderers.
export const SKY_TITLE = "RAINY ISLAND";
const glyphs = {
  R: ["######.", "#######", "##...##", "##...##", "#######", "######.", "##..##.", "##...##", "##...##", "##...##", "##...##"],
  A: ["..####..", ".######.", "##....##", "##....##", "##....##", "########", "########", "##....##", "##....##", "##....##", "##....##"],
  I: ["######", "######", "..##..", "..##..", "..##..", "..##..", "..##..", "..##..", "..##..", "######", "######"],
  N: ["##....##", "###...##", "####..##", "####..##", "##.##.##", "##.##.##", "##.##.##", "##..####", "##..####", "##...###", "##....##"],
  Y: ["##...##", "##...##", "##...##", ".##.##.", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
  S: [".#####.", "#######", "##...##", "###....", ".####..", ".#####.", "..####.", "....###", "##...##", "#######", ".#####."],
  L: ["##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "#######", "#######"],
  D: ["#####..", "######.", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "######.", "#####.."],
};

// Place the sign in the world above the northern ridge. At the home view its
// centre clears the toolbar. Panning and zooming still move it with the city.
export function skyAnchor(width,height) {
  const z=-113, x=HOME_TX+(z-HOME_TZ)*Math.tan(HOME_AZ);
  const scale=height*homeZoom(width/height,height)/68;
  const size=Math.min(.76,width*.82/(scale*124));
  const y=(89+(z-HOME_TZ)*Math.sin(HOME_EL)/Math.cos(HOME_AZ))/Math.cos(HOME_EL);
  return {x,y,z,size};
}

// Combine horizontal strokes; a warm edge and a dark blue return keep the
// white lettering readable over water, snow, and clouds.
/** @returns {Array<[number, number, number, number, number, number, string]>} */
export function skyBlocks() {
  const blocks=[];
  const letters=Array.from(SKY_TITLE, ch => ch===" " ? null : glyphs[ch]);
  const widths=letters.map(g=>g ? g[0].length : 4);
  const width=widths.reduce((n,w)=>n+w+2,-2);
  let cursor=-width/2;
  letters.forEach((rows,i)=>{
    if (rows) {
      const u=2*i/(letters.length-1)-1;
      const arch=1.6*(1-u*u)+.34*Math.sin(2.4*i);
      rows.forEach((row,r)=>{
        for (const match of row.matchAll(/#+/g)) {
          const w=match[0].length, x=cursor+match.index+w/2, y=5-r+arch;
          blocks.push([x+.42,y-.82,-.85,w+.51,1.53,1.1,"#183d67"]);
          blocks.push([x+.2,y-.38,.05,w+.2,1.2,.7,"#efac59"]);
          blocks.push([x,y,.75,w,1,.7,r<8 ? "#fffef6" : "#fff0c9"]);
        }
      });
    }
    cursor+=widths[i]+2;
  });
  for (const [cx,cy,s] of [[-54,-5,.96],[-32,-8,.54],[1,-7,.76],[34,-8,.5],[54,-4,.88]]) {
    blocks.push([cx,cy-1,-2,14*s,1.8*s,3*s,"#85b9da"]);
    blocks.push([cx,cy,-2,12*s,1.9*s,3*s,"#c4e6f8"]);
    blocks.push([cx-s,cy+1.1*s,-2,6*s,2*s,2.7*s,"#f2fcff"]);
    blocks.push([cx+3*s,cy+.6*s,-2,3*s,1.6*s,2.8*s,"#e3f4fc"]);
  }
  return blocks;
}

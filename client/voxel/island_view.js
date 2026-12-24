// Keep the plaza under the visual centre and leave room for the ridge and pier.
export const HOME_TX=-8, HOME_AZ=.155, HOME_EL=.463, HOME_TZ=-17;
export function homeZoom(aspect,height=Infinity) {
  const zoom=Math.min(.369,Math.max(.285,aspect*.168));
  // Keep space for the sign above the ridge. Short landscape screens
  // move the camera controls to the bottom instead of adding a second row.
  const rows=aspect*height<=1070 && height>=540 ? 2 : 1;
  const clearance=rows===2 ? 110 : 64;
  return Math.min(zoom,Math.max(.18,68*(.5-clearance/height)/95));
}
// Each screen ray has a different origin. The bottom ray must start above
// sea level, even for a shallow elevation. Leave headroom for the far coast.
export function orbitBounds(zoom, elevation, aspect, halfFrame=34) {
  const half=halfFrame/zoom;
  const span=half/Math.tan(elevation);
  const distance=Math.max(240,span+32);
  const far=Math.max(980,distance+span+8/Math.sin(elevation)+24);
  const waterScale=Math.max(1,Math.hypot(half*aspect,(half+5)/Math.sin(elevation))/2280);
  return {distance,far,waterScale};
}

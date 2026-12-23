// Keep sound controls identical in WebGL and on the lightweight map.
export function soundPanel(mn, map = false) {
  const title = map ? (mn ? "Цэс, хаалганы чимээ" : "Menu and door sounds")
    : (mn ? "Хөдөлгөөн, цэс, хаалганы чимээ" : "Movement, menu and door sounds");
  return `<section class="rw-settings-section">
    <div class="rw-section-label">${title}</div>
    <div class="rw-audio-row">
      <button type="button" class="rw-opt-btn" id="rw-audio-toggle"></button>
      <input type="range" id="rw-audio-vol" min="0" max="100" step="1" aria-label="${mn ? "Дууны хэмжээ" : "Volume"}">
      <output for="rw-audio-vol"></output>
    </div>
  </section>`;
}

export function bindSound(root, player, mn) {
  const toggle = root.querySelector("#rw-audio-toggle");
  if (!toggle || !player) return;
  const level = root.querySelector("#rw-audio-vol");
  function refresh() {
    const { muted, volume } = player.getState();
    toggle.textContent = muted ? (mn ? "Дуу нээх" : "Unmute") : (mn ? "Дуу хаах" : "Mute");
    toggle.classList.toggle("is-active", !muted);
    level.value = Math.round(volume * 100);
    level.nextElementSibling.value = level.value + "%";
  }
  toggle.onclick = () => { player.setMuted(!player.getState().muted); refresh(); };
  level.oninput = () => { player.setVolume(Number(level.value) / 100); refresh(); };
  refresh();
}

const weatherPaths = {
  clear:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  clouds:"M5 17a4 4 0 0 1 0-8 6 6 0 0 1 11.7-1A4.5 4.5 0 1 1 18 17Z",
  wind:"M3 8h9c4 0 4-5 1-5M2 12h17c4 0 4-5 1-5M5 16h9c4 0 4 5 1 5",
  snow:"M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1",
  fog:"M5 6h14M2 10h14m4 0h2M3 14h5m4 0h10M5 18h14",
};
const cloud = "M5 14a3.5 3.5 0 0 1 .5-7A6 6 0 0 1 17 7a3.5 3.5 0 1 1 1 7";
weatherPaths.rain = cloud + "M9 13l-2 5m6-5-3 8m7-5-2 5";
weatherPaths.thunderstorm = cloud + "M14 10l-5 6h6l-5 6";

export function weatherIcon(id) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${weatherPaths[id] || ""}"/></svg>`;
}

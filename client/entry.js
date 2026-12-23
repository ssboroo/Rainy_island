// Enter the city immediately. No landing screen, device prompt, or external redirect.
import "./city-hud.js";
import "./city.css";

const opts = new URLSearchParams(location.search);
const start = async () => {
  if (opts.get("view") !== "map" && typeof WebGL2RenderingContext !== "undefined") {
    try {
      await import("./app.js");
      return;
    } catch (error) {
      console.warn("Using the lightweight city renderer", error);
    }
  }
  await import("./canvas_city.js");
};
void start();

// Keep an explorable city on static hosting and when the Worker is temporarily offline.
// The fallback contains only public seed data produced at build time.
export async function loadCity(headers, request = fetch) {
  async function read(path, options) {
    const res = await request(path, options);
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) {
      throw new Error("No city data at " + path);
    }
    const world = await res.json();
    if (!world?.creations?.length || !Array.isArray(world.paths)) throw new Error("Invalid city data");
    return world;
  }
  try {
    return { world: await read("/api/world", { headers, signal: AbortSignal.timeout(8000) }), live: true };
  } catch {
    return { world: await read("/city.json", { signal: AbortSignal.timeout(12000) }), live: false };
  }
}

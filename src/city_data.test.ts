import { test } from "node:test";
import assert from "node:assert/strict";
import { loadCity } from "../client/city_data.js";

const example = { creations: [{id:"rainy-proj-rainy-api-hub"}], paths: [] };

test("live city uses the same-origin world API", async () => {
  const result = await loadCity({}, async path => {
    assert.equal(path, "/api/world");
    return Response.json(example);
  });
  assert.equal(result.live, true);
  assert.deepEqual(result.world, example);
});

test("static city fallback keeps visitor headers off the public asset", async () => {
  for (const response of [new Response("<html>"), new Response(null,{status:503}), Response.json({})]) {
    const calls: string[] = [];
    const result = await loadCity({"X-Visitor": "demo"}, async (path, init) => {
      calls.push(String(path));
      if (path === "/api/world") return response;
      assert.equal(init?.headers, undefined);
      return Response.json(example);
    });
    assert.deepEqual(calls, ["/api/world","/city.json"]);
    assert.equal(result.live, false);
    assert.deepEqual(result.world, example);
  }
});

test("missing API and missing backup are reported", async () => {
  await assert.rejects(loadCity({}, async () => new Response("unavailable")), /city.json/);
});

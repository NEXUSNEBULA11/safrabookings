// Run offline with node --test mcp-server/test/guide-links.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../src/index.js";

test("destination search and trip planning use published, localized guide URLs", async t => {
  const catalog = {
    core: [
      {slug: "georgia", en: "Georgia", ar: "جورجيا"},
      {slug: "france", en: "France", ar: "فرنسا"}
    ],
    cities: [
      {slug: "tbilisi", en: "Tbilisi", ar: "تبليسي", code: "TBS", country_en: "Georgia"},
      {slug: "paris", en: "Paris", ar: "باريس", code: "CDG", country_en: "France"}
    ]
  };
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/destinations.json")) return Response.json(catalog);
    if (url.endsWith("/prices.json")) return Response.json({flights: []});
    throw new Error("Unexpected request");
  });
  async function call(name, args) {
    const response = await handle(new Request("https://example.test/mcp", {
      method: "POST", headers: {"content-type": "application/json"},
      body: JSON.stringify({jsonrpc: "2.0", id: 1, method: "tools/call", params: {name, arguments: args}})
    }));
    const {result, error} = await response.json();
    assert.ifError(error);
    assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
    return result.structuredContent;
  }

  for (const language of ["en", "ar"]) {
    const root = "https://safrabookings.com/" + (language === "en" ? "en/" : "");
    for (const query of ["Tbilisi", "تبليسي", "TBS"]) {
      const search = await call("search_destinations", {query, language});
      const plan = await call("plan_trip", {destination: query, month: 1, language});
      assert.equal(search.results[0].safra_guide, root + "georgia.html");
      assert.equal(plan.destinations[0].safra_guide, root + "georgia.html");
    }
    const all = await call("search_destinations", {language});
    assert.deepEqual(all.results.map(r => r.safra_guide), [
      root + "georgia.html", root + "destinations.html",
      root + "georgia.html", root + "destinations.html"
    ]);
  }
});

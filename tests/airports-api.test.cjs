const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

function loadAirports(response) {
  const calls = [];
  const api = { async get(url, config) { calls.push({ url, config }); return { data: response }; } };
  const source = fs.readFileSync(path.join(__dirname, "../src/services/api/airports.ts"), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, require(name) {
    if (name === "@/services/api/client") return { api };
    if (name === "@/utils/constants") return { ENDPOINTS: { AIRPORTS: { LIST: "/airports/" } } };
    throw new Error(`Unexpected import: ${name}`);
  } });
  return { service: exports, calls };
}

test("airport lookup uses the city for ranking without filtering other airports", async () => {
  const airports = [
    { display_name: "Airport A", place_id: "a", address: "A", region_code: "A" },
    { display_name: "Airport B", place_id: "b", address: "B", region_code: "B" },
  ];
  const { service, calls } = loadAirports(airports);
  const signal = new AbortController().signal;
  assert.equal(await service.getAirports("London", { signal }), airports);
  assert.equal(calls[0].url, "/airports/");
  assert.equal(calls[0].config.params.city, "London");
  assert.equal(calls[0].config.params.filter, false);
  assert.equal(calls[0].config.signal, signal);
});

test("airport lookup permits no city and an empty list, but rejects invalid responses", async () => {
  const empty = loadAirports([]);
  assert.equal((await empty.service.getAirports()).length, 0);
  assert.equal("city" in empty.calls[0].config.params, false);
  assert.equal(empty.calls[0].config.params.filter, false);
  await assert.rejects(loadAirports({}).service.getAirports(), /Unexpected airport list/);
  await assert.rejects(loadAirports([{ display_name: "Missing fields" }]).service.getAirports(), /Unexpected airport list/);
});

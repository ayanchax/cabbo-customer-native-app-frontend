const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

function loadCustomerApi(response) {
  const calls = [];
  const api = {
    async get(url, config) { calls.push({ url, config }); if (response instanceof Error) throw response; return { data: response }; },
    async post(url) { calls.push({ url }); if (response instanceof Error) throw response; return { data: response }; },
  };
  const source = fs.readFileSync(path.join(__dirname, "../src/services/api/customer.ts"), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, Error, require(name) {
    if (name === "@/services/api/client") return { api };
    if (name === "@/utils/constants") return { ENDPOINTS: { CUSTOMER: { PROFILE: "/api/v1/customer/profile", LOGOUT: "/api/v1/customer/profile/logout" } } };
    throw new Error(`Unexpected import: ${name}`);
  } });
  return { service: exports, calls };
}

test("profile uses the authenticated endpoint and passes the abort signal", async () => {
  const profile = { phone_number: "test-phone", name: null };
  const { service, calls } = loadCustomerApi(profile);
  const signal = new AbortController().signal;
  assert.equal(await service.fetchCustomerProfile(signal), profile);
  assert.equal(calls[0].url, "/api/v1/customer/profile/");
  assert.equal(calls[0].config.signal, signal);
});

test("profile rejects malformed responses and propagates request failures", async () => {
  await assert.rejects(loadCustomerApi({}).service.fetchCustomerProfile());
  const failure = new Error("request failed");
  await assert.rejects(loadCustomerApi(failure).service.fetchCustomerProfile(), (error) => error === failure);
});

test("logout posts to the customer endpoint and propagates failures", async () => {
  const response = { message: "Logged out successfully" };
  const { service, calls } = loadCustomerApi(response);
  assert.equal(await service.logoutCustomer(), response);
  assert.equal(calls[0].url, "/api/v1/customer/profile/logout");
  const failure = new Error("request failed");
  await assert.rejects(loadCustomerApi(failure).service.logoutCustomer(), (error) => error === failure);
});

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const endpoints = { AUTH: { INITIATE_LOGIN: "/login/initiate", INITIATE_ONBOARDING: "/onboard/initiate", RESEND_OTP: "/resend", LOGIN_WITH_OTP: "/login", VERIFY_ONBOARDING_WITH_OTP: "/onboard/verify", ONBOARD_AND_LOGIN: "/onboard" }, CUSTOMER: { IS_LOGGED_IN: "/session" } };

function loadApi(responses) {
  const calls = [];
  const api = {
    async post(url, body) { calls.push({ url, body }); const value = responses.shift(); if (value instanceof Error) throw value; return { data: value }; },
    async get(url) { calls.push({ url }); const value = responses.shift(); if (value instanceof Error) throw value; return { data: value }; },
  };
  const source = fs.readFileSync(path.join(__dirname, "../src/services/api/auth.ts"), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, require(name) {
    if (name === "@/services/api/client") return { api };
    if (name === "@/utils/constants") return { ENDPOINTS: endpoints };
    if (name === "@/utils/serverConstants") return { SERVER_ERROR_CODES: { OTP_ALREADY_SENT: "OTP_ALREADY_SENT" }, SERVER_STATUS_CODES: { NOT_FOUND: 404 } };
    if (name === "axios") return { isAxiosError: (value) => value?.isAxiosError === true };
    throw new Error(`Unexpected import: ${name}`);
  }, Date, Error });
  return { service: exports, calls };
}

function httpError(status, error_code) {
  const error = new Error("HTTP error");
  error.isAxiosError = true;
  error.response = { status, data: { error_code } };
  return error;
}

test("returning customer initiation sends the phone once", async () => {
  const { service, calls } = loadApi([{ resend_interval_seconds: 60, last_sent_at: "2026-01-01T00:00:00Z" }]);
  const result = await service.requestOtp("test-phone");
  assert.equal(result.flow, "login");
  assert.equal(result.resendAt, Date.parse("2026-01-01T00:01:00Z"));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/login/initiate");
  assert.equal(calls[0].body.phone_number, "test-phone");
});

test("OTP timestamps without an offset are interpreted as UTC", async () => {
  const { service } = loadApi([{ resend_interval_seconds: 60, last_sent_at: "2026-01-01T00:00:00" }]);
  assert.equal((await service.requestOtp("test-phone")).resendAt, Date.parse("2026-01-01T00:01:00Z"));
});

test("OTP timestamps with an explicit negative offset retain it", async () => {
  const { service } = loadApi([{ resend_interval_seconds: 60, last_sent_at: "2026-01-01T00:00:00-05:00" }]);
  assert.equal((await service.resendOtp("test-phone")).resendAt, Date.parse("2026-01-01T05:01:00Z"));
});

test("only a 404 falls back to onboarding", async () => {
  const { service, calls } = loadApi([httpError(404), {}]);
  assert.equal((await service.requestOtp("test-phone")).flow, "onboarding");
  assert.deepEqual(calls.map((call) => call.url), ["/login/initiate", "/onboard/initiate"]);
  const failed = loadApi([httpError(500)]);
  await assert.rejects(failed.service.requestOtp("test-phone"));
  assert.equal(failed.calls.length, 1);
});

test("already sent OTP proceeds without a second request", async () => {
  const { service, calls } = loadApi([httpError(400, "OTP_ALREADY_SENT")]);
  assert.equal((await service.requestOtp("test-phone")).flow, "login");
  assert.equal(calls.length, 1);
});

test("verify and onboarding use their respective endpoint payloads", async () => {
  const { service, calls } = loadApi([{}, {}, {}]);
  await service.verifyOtp("test-phone", "123456", "login");
  await service.verifyOtp("test-phone", "123456", "onboarding");
  await service.completeOnboarding("test-phone", "Test", "");
  assert.deepEqual(calls.map((call) => call.url), ["/login", "/onboard/verify", "/onboard"]);
  assert.equal(calls[2].body.email, null);
});

test("session check requires an explicit boolean", async () => {
  assert.equal(await loadApi([true]).service.checkSession(), true);
  assert.equal(await loadApi([false]).service.checkSession(), false);
  await assert.rejects(loadApi([{}]).service.checkSession());
});

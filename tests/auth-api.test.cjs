const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const endpoints = { AUTH: { INITIATE_LOGIN: "/login/initiate", INITIATE_ONBOARDING: "/onboard/initiate", RESEND_OTP: "/resend", LOGIN_WITH_OTP: "/login", SWITCH_DEVICE: "/login/switch", VERIFY_ONBOARDING_WITH_OTP: "/onboard/verify", ONBOARD_AND_LOGIN: "/onboard" }, CUSTOMER: { IS_LOGGED_IN: "/session" } };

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
    if (name === "@/utils/dateTimeConstants") return { ONE_SECOND_MS: 1000 };
    if (name === "@/utils/serverConstants") return { SERVER_ERROR_CODES: { OTP_ALREADY_SENT: "OTP_ALREADY_SENT" }, SERVER_STATUS_CODES: { NOT_FOUND: 404, UNAUTHORIZED: 401 } };
    if (name === "axios") return { isAxiosError: (value) => value?.isAxiosError === true };
    throw new Error(`Unexpected import: ${name}`);
  }, Date, Error, __DEV__: false });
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
  const before = Date.now();
  const result = await service.requestOtp("test-phone");
  const after = Date.now();
  assert.equal(result.flow, "login");
  assert.ok(result.resendAt >= before + 60000 && result.resendAt <= after + 60000);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/login/initiate");
  assert.equal(calls[0].body.phone_number, "test-phone");
});

test("resend uses the server interval from response receipt, independent of server time", async () => {
  const { service } = loadApi([{ resend_interval_seconds: 90, last_sent_at: "2026-01-01T00:00:00-05:00" }]);
  const before = Date.now();
  const result = await service.resendOtp("test-phone");
  const after = Date.now();
  assert.ok(result.resendAt >= before + 90000 && result.resendAt <= after + 90000);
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
  const result = await service.requestOtp("test-phone");
  assert.equal(result.flow, "login");
  assert.equal(calls.length, 1);
});

test("rate-limit retry duration uses the response or a safe fallback", () => {
  const { service } = loadApi([]);
  const error = httpError(429, "OTP_RATE_LIMITED");
  error.response.data.retry_after_seconds = 3120;
  assert.equal(service.authRetryAfterSeconds(error), 3120);
  error.response.data.retry_after_seconds = -1;
  assert.equal(service.authRetryAfterSeconds(error), 60);
  assert.equal(service.authRetryAfterSeconds(new Error("network")), 60);
});

test("login propagates a forced 429 and does not initiate onboarding", async () => {
  const error = httpError(429, "OTP_RATE_LIMITED");
  error.response.data.retry_after_seconds = 125;
  const { service, calls } = loadApi([error]);
  await assert.rejects(service.requestOtp("test-phone"), (failure) => {
    assert.equal(failure, error);
    assert.equal(service.authErrorCode(failure), "OTP_RATE_LIMITED");
    assert.equal(service.authRetryAfterSeconds(failure), 125);
    return true;
  });
  assert.deepEqual(calls.map((call) => call.url), ["/login/initiate"]);
});

test("verify and onboarding use their respective endpoint payloads", async () => {
  const { service, calls } = loadApi([{}, {}, {}]);
  await service.verifyOtp("test-phone", "123456", "login");
  await service.verifyOtp("test-phone", "123456", "onboarding");
  await service.completeOnboarding("test-phone", "Test", "");
  assert.deepEqual(calls.map((call) => call.url), ["/login", "/onboard/verify", "/onboard"]);
  assert.equal(calls[2].body.email, null);
});

test("device switching sends consent and carries the switch flag only into login verification", async () => {
  const { service, calls } = loadApi([{ resend_interval_seconds: 90 }, {}, {}, {}]);
  const before = Date.now();
  const result = await service.requestDeviceSwitch("test-phone");
  assert.ok(result.resendAt >= before + 90000);
  assert.equal(calls[0].url, "/login/switch");
  assert.equal(calls[0].body.phone_number, "test-phone");
  assert.equal(calls[0].body.consent, true);
  await service.verifyOtp("test-phone", "123456", "login", true);
  await service.verifyOtp("test-phone", "123456", "login");
  await service.verifyOtp("test-phone", "123456", "onboarding", true);
  assert.equal(calls[1].body.switch_session, true);
  assert.equal("switch_session" in calls[2].body, false);
  assert.equal("switch_session" in calls[3].body, false);
});

test("device switch accepts an already-sent code and propagates other failures", async () => {
  const existing = loadApi([httpError(400, "OTP_ALREADY_SENT")]);
  const before = Date.now();
  const result = await existing.service.requestDeviceSwitch("test-phone");
  assert.ok(result.resendAt >= before + 60000);
  assert.equal(existing.calls.length, 1);
  const failure = httpError(429, "OTP_RATE_LIMITED");
  const limited = loadApi([failure]);
  await assert.rejects(limited.service.requestDeviceSwitch("test-phone"), (error) => error === failure);
});

test("session check requires an explicit boolean", async () => {
  assert.equal(await loadApi([true]).service.checkSession(), true);
  assert.equal(await loadApi([false]).service.checkSession(), false);
  await assert.rejects(loadApi([{}]).service.checkSession());
  assert.equal(await loadApi([httpError(401)]).service.checkSession(), false);
  await assert.rejects(loadApi([httpError(500)]).service.checkSession());
});

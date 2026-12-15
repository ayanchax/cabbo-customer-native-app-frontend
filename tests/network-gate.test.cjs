const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

test("offline startup waits, reconnects, and only retries failed active queries", () => {
  const states = [];
  const effects = [];
  const refetches = [];
  let onChange;
  let removed = false;
  let offlineCalls = 0;
  const source = fs.readFileSync(path.join(__dirname, "../src/startup/gates/NetworkGate.tsx"), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, setTimeout, clearTimeout, require(name) {
    if (name === "react") return {
      useState(initial) { const index = states.length; states.push(initial); return [initial, (value) => { states[index] = value; }]; },
      useRef(initial) { return { current: initial }; },
      useEffect(effect) { effects.push(effect); },
    };
    if (name === "react/jsx-runtime") return { jsx: () => null, jsxs: () => null };
    if (name === "@tanstack/react-query") return { useQueryClient: () => ({ refetchQueries: (filters) => { refetches.push(filters); return Promise.resolve(); } }) };
    if (name === "expo-network") return {
      addNetworkStateListener(callback) { onChange = callback; return { remove() { removed = true; } }; },
      getNetworkStateAsync: () => new Promise(() => {}),
    };
    if (name === "@/components" || name === "@/components/OfflineState") return { OfflineState: () => null };
    if (name === "react-native") return { View: () => null };
    if (name === "react-native-safe-area-context") return { SafeAreaView: () => null };
    throw new Error(`Unexpected import: ${name}`);
  } });

  exports.NetworkGate({ children: null, onOffline: () => { offlineCalls++; } });
  const cleanup = effects[0]();
  onChange({ isConnected: false, isInternetReachable: false });
  assert.equal(states[0], true);
  assert.equal(states[1], false);
  assert.equal(offlineCalls, 1);

  onChange({ isConnected: true, isInternetReachable: true });
  assert.equal(states[0], false);
  assert.equal(states[1], true);
  assert.equal(refetches.length, 0);

  onChange({ isConnected: false, isInternetReachable: false });
  onChange({ isConnected: true, isInternetReachable: true });
  assert.equal(refetches.length, 1);
  assert.equal(refetches[0].type, "active");
  assert.equal(refetches[0].predicate({ state: { status: "error" } }), true);
  assert.equal(refetches[0].predicate({ state: { status: "success" } }), false);
  cleanup();
  assert.equal(removed, true);
});

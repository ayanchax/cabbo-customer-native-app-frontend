const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");
const { QueryClient } = require("@tanstack/react-query");

function compile(file, requireModule) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(js, { exports, require: requireModule, Promise });
  return exports;
}

test("successful logout clears all customer data while retaining public geography", async () => {
  const queryClient = new QueryClient();
  const { customerQueryKeys } = compile("src/features/profile/queryKeys.ts", () => { throw new Error("Unexpected import"); });
  const { authQueryKeys } = compile("src/features/auth/queryKeys.ts", () => { throw new Error("Unexpected import"); });
  const { useLogoutCustomer } = compile("src/features/profile/hooks/mutation/identity/useLogoutCustomer.ts", (name) => {
    if (name === "@/features/profile/queryKeys") return { customerQueryKeys };
    if (name === "@/features/auth/queryKeys") return { authQueryKeys };
    if (name === "@/services/api/") return { logoutCustomer: async () => ({ message: "Logged out successfully" }) };
    if (name === "@tanstack/react-query") return { useMutation: (options) => options, useQueryClient: () => queryClient };
    throw new Error(`Unexpected import: ${name}`);
  });
  queryClient.setQueryData(["customer", "profile"], { name: "test" });
  queryClient.setQueryData(["customer", "bookings"], ["test"]);
  queryClient.setQueryData(["serverGeography"], { country_code: "IN" });
  queryClient.setQueryData(["auth", "session"], true);

  const mutation = useLogoutCustomer();
  await mutation.mutationFn();
  await mutation.onSuccess();

  assert.equal(queryClient.getQueryData(["customer", "profile"]), undefined);
  assert.equal(queryClient.getQueryData(["customer", "bookings"]), undefined);
  assert.deepEqual(queryClient.getQueryData(["serverGeography"]), { country_code: "IN" });
  assert.equal(queryClient.getQueryData(["auth", "session"]), false);
  queryClient.clear();
});

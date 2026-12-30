import test from "node:test";
import assert from "node:assert/strict";
import {backendFetch} from "../lib/backend-fetch.ts";
import {sessionFetch} from "../lib/session.ts";

const url = new URL("https://example.invalid/me");
test("safe reads recover after a gateway failure", async t => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => new Response(null,{status: ++calls === 1 ? 502 : 200}));
  assert.equal((await backendFetch(url,{})).status,200);
  assert.equal(calls,2);
});
test("never repeat writes or ignore Retry-After", async t => {
  const mock = t.mock.method(globalThis, "fetch", async (_,init) =>
    new Response(null,{status:503,headers:init.method ? {} : {"Retry-After":"20"}}));
  for (const method of ["POST","PUT","PATCH","DELETE",undefined]) {
    assert.equal((await backendFetch(url,{method})).status,503);
  }
  assert.equal(mock.mock.callCount(),5);
});
test("concurrent profile reads share one request and preserve outages", async t => {
  let calls = 0;
  t.mock.method(globalThis,"fetch",async () => new Response(null,{status:++calls === 1 ? 401 : 502}));
  const results = await Promise.all([sessionFetch("/api/bridge/me"),sessionFetch("/api/bridge/me")]);
  assert.deepEqual(results.map(r=>r.status),[503,503]);
  assert.equal(calls,2);
});

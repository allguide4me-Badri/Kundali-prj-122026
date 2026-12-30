import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "../app/api/positions/route.ts";

const originalFetch = globalThis.fetch;
const originalBackend = process.env.BACKEND_URL;
const originalRender = process.env.RENDER;
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of [["BACKEND_URL", originalBackend], ["RENDER", originalRender]]) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function request(body = '{"latitude":28.6139}') {
  return new Request("http://localhost/api/positions", { method: "POST", headers: { "Content-Type": "application/json" }, body });
}

test("forwards request and preserves upstream validation errors", async () => {
  process.env.BACKEND_URL = "https://example-api.onrender.com/";
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://example-api.onrender.com/api/v1/planets/positions");
    assert.deepEqual(JSON.parse(options.body), { latitude: 28.6139 });
    assert.equal(options.cache, "no-store");
    return Response.json({ error: { code: "invalid_input", message: "Ambiguous local time" } }, { status: 422 });
  };
  const result = await POST(request());
  assert.equal(result.status, 422);
  assert.equal((await result.json()).error.message, "Ambiguous local time");
});

test("rejects malformed JSON without calling the API", async () => {
  globalThis.fetch = async () => { throw new Error("must not reach upstream"); };
  const result = await POST(request("{"));
  assert.equal(result.status, 400);
  assert.equal((await result.json()).error.code, "invalid_json");
});

test("does not silently use localhost on Render when configuration is missing", async () => {
  delete process.env.BACKEND_URL;
  process.env.RENDER = "true";
  const result = await POST(request());
  assert.equal(result.status, 503);
  assert.equal((await result.json()).error.code, "configuration_error");
});

test("returns a retryable error when a cold or unavailable API returns HTML", async () => {
  process.env.BACKEND_URL = "https://example-api.onrender.com";
  globalThis.fetch = async () => new Response("<html>Starting</html>", { status: 503 });
  const result = await POST(request());
  assert.equal(result.status, 503);
  assert.equal((await result.json()).error.code, "calculation_service_unavailable");
});

test("passes through successful calculation results", async () => {
  process.env.BACKEND_URL = "https://example-api.onrender.com";
  const data = { planets: [{ name: "Sun", longitude: 256.1 }] };
  globalThis.fetch = async () => Response.json(data);
  const result = await POST(request());
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), data);
});

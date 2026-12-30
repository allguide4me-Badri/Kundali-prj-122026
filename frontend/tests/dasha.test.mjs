import assert from "node:assert/strict";
import { test } from "node:test";
import { activeDasha } from "../lib/dasha.ts";
const period = (lord, start, end, subperiods = []) => ({ lord, start, end, visible_start: start, visible_end: end, subperiods });
const a = "2000-01-01T00:00:00Z", b = "2001-01-01T00:00:00Z", c = "2002-01-01T00:00:00Z";
const periods = [period("Ketu", a, b, [period("Venus", a, b, [period("Sun", a, b)])]), period("Venus", b, c)];
test("finds three active levels and includes the start", () => {
  assert.deepEqual(activeDasha(periods, Date.parse(a)).map(p => p.lord), ["Ketu", "Venus", "Sun"]);
});
test("switches lords exactly at the exclusive boundary", () => {
  assert.deepEqual(activeDasha(periods, Date.parse(b)).map(p => p.lord), ["Venus"]);
  assert.deepEqual(activeDasha(periods, Date.parse(c)), []);
});
test("handles before birth, invalid time and empty data", () => {
  assert.deepEqual(activeDasha(periods, Date.parse(a)-1), []);
  assert.deepEqual(activeDasha(periods, NaN), []);
  assert.deepEqual(activeDasha([], Date.parse(a)), []);
});

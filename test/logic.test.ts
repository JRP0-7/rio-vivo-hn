import assert from "node:assert/strict";
import { test } from "node:test";
import { insideHonduras, type Report } from "../lib/domain.ts";
import { parseClassification } from "../lib/gemini.ts";
import { rankZones, weekly } from "../lib/stats.ts";

const report = (lat: number, severity: number, created_at = "2026-12-15T12:00:00Z") =>
  ({ river: "Río Pelo", lat, lng: -87.8, severity, created_at }) as Report;

test("rankZones groups nearby reports and orders by score", () => {
  const zones = rankZones([report(15.41, 5), report(15.4001, 3), report(15.4002, 4)]);
  assert.deepEqual(zones.map((z) => [z.count, z.score]), [[2, 7], [1, 5]]);
});

test("weekly buckets by Honduras Monday", () => {
  const now = Date.parse("2026-12-15T12:00:00Z");
  const weeks = weekly([report(15, 1, "2026-12-14T05:00:00Z"), report(15, 1, "2026-12-14T07:00:00Z")], now, 2);
  assert.deepEqual(weeks, [{ label: "12-07", count: 1 }, { label: "12-14", count: 1 }]);
});

test("parseClassification clamps severity and rejects unknown types", () => {
  const ok = { pollution: true, trash_type: "plastico", severity: 9, summary: "x" };
  assert.equal(parseClassification(JSON.stringify(ok)).severity, 5);
  assert.throws(() => parseClassification(JSON.stringify({ ...ok, trash_type: "toString" })));
});

test("insideHonduras rejects outside and missing coordinates", () => {
  assert.ok(insideHonduras(15.4, -87.8));
  assert.ok(!insideHonduras(40, -3));
  assert.ok(!insideHonduras(NaN, -87.8));
});

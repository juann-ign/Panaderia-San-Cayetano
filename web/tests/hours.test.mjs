import test from "node:test";
import assert from "node:assert/strict";
import { localHours } from "../lib/hours.ts";
const { status, label, ranges } = localHours;
for (const [when, state, at] of [
  ["2026-12-25T06:59:59", "later", "07:00"],
  ["2026-12-25T07:00:00", "open", "21:00"],
  ["2026-12-25T20:59:59", "open", "21:00"],
  ["2026-12-25T21:00:00", "tomorrow", "08:00"],
  ["2026-12-26T00:00:00", "later", "08:00"],
  ["2026-12-26T07:59:59", "later", "08:00"],
  ["2026-12-26T08:00:00", "open", "21:00"],
  ["2026-12-26T21:00:00", "tomorrow", "08:00"],
  ["2026-12-27T07:30:00", "later", "08:00"],
  ["2026-12-27T20:59:59", "open", "21:00"],
  ["2026-12-27T21:00:00", "tomorrow", "07:00"],
  ["2026-12-28T07:00:00", "open", "21:00"],
  ["2026-12-31T23:59:59", "tomorrow", "07:00"],
  ["2027-01-01T07:00:00", "open", "21:00"],
  ["2027-12-25T07:30:00", "later", "08:00"],
])
  test(when, () => {
    let actual = status(new Date(when + "-03:00"));
    assert.deepEqual(actual, { state, at });
    for (const lang of ["es", "en"])
      assert.ok(label(actual, lang).endsWith(at));
  });
test("Igual en cualquier país", () =>
  assert.deepEqual(
    status(new Date("2026-12-28T08:50:00+09:00")),
    status(new Date("2026-12-27T20:50:00-03:00")),
  ));
test("Franjas del inicio y de la visita", () =>
  assert.deepEqual(ranges, ["07:00–21:00", "08:00–21:00"]));

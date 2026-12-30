import assert from "node:assert/strict";
import { test } from "node:test";
import { schoolDay } from "../content/schoolDay.js";
import { periods } from "./forms/admin.js";
import { average, firstName, letterGrade, termsUpTo } from "./portal.js";

test("letters change at the WAEC limits", () => {
  const limits = { A1: [75, 100], B2: [70, 74], B3: [65, 69], C4: [60, 64], C5: [55, 59], C6: [50, 54], D7: [45, 49], E8: [40, 44], F9: [0, 39] };
  for (const [letter, ends] of Object.entries(limits))
    for (const total of ends) assert.equal(letterGrade(total).letter, letter, String(total));
});

test("the average has one decimal", () => {
  assert.equal(average([80]), 80);
  assert.equal(average([80, 65, 70]), 71.7);
  assert.equal(average([0, 0]), 0);
});

test("the greeting skips titles and survives an empty name", () => {
  assert.equal(firstName("Ada Obi"), "Ada");
  assert.equal(firstName("Mrs Ngozi Okafor"), "Ngozi");
  assert.equal(firstName("Dr. Musa Bello"), "Musa");
  assert.equal(firstName("Mrs"), "");
  assert.equal(firstName(""), "");
});

test("teachers look back from the term now, never ahead", () => {
  const terms = termsUpTo({ school_year: "2026/2027", term: 2 });
  assert.deepEqual(terms.slice(0, 3), [
    { school_year: "2026/2027", term: 2 },
    { school_year: "2026/2027", term: 1 },
    { school_year: "2025/2026", term: 3 },
  ]);
  assert.deepEqual(terms.at(-1), { school_year: "2021/2022", term: 1 });
});

test("the school day has every period once, and no gaps", () => {
  assert.deepEqual(schoolDay.flatMap(({ period }) => period ?? []), periods);
  schoolDay.slice(1).forEach(({ start }, index) => assert.equal(start, schoolDay[index].end));
});

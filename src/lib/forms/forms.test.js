import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContact } from "./contact.js";
import { checkVisit, visitRange } from "./visit.js";

// Tuesday 29 December 2026, midday in Lagos.
const now = new Date("2026-12-29T11:00:00Z");
const visit = {
  name: "Ada Obi",
  phone: "0803 000 0000",
  email: "ada@example.com",
  visit_date: "2027-01-04",
  class_of_interest: "JSS1",
  note: "",
};
const contact = { name: "Ada Obi", email: "ada@example.com", message: "Hello" };

const dateError = (visit_date, at = now) =>
  checkVisit({ ...visit, visit_date }, at).errors.visit_date;

test("a good visit request passes, and unknown fields are dropped", () => {
  assert.deepEqual(checkVisit({ ...visit, status: "confirmed" }, now), {
    values: visit,
    errors: {},
  });
});

test("weekends are refused, Friday and Monday are not", () => {
  assert.equal(dateError("2027-01-08"), undefined);
  assert.match(dateError("2027-01-09"), /Monday to Friday/);
  assert.match(dateError("2027-01-10"), /Monday to Friday/);
  assert.equal(dateError("2027-01-11"), undefined);
});

test("only tomorrow up to 3 months ahead is allowed", () => {
  assert.match(dateError("2026-12-28"), /from tomorrow/);
  assert.match(dateError("2026-12-29"), /from tomorrow/);
  assert.equal(dateError("2026-12-30"), undefined);
  assert.equal(dateError("2027-03-29"), undefined);
  assert.match(dateError("2027-03-30"), /from tomorrow/);
});

test("the day changes at midnight in Lagos, which is 23:00 UTC", () => {
  const before = new Date("2026-12-29T22:59:59Z");
  const midnight = new Date("2026-12-29T23:00:00Z");
  assert.equal(visitRange(before).first, "2026-12-30");
  assert.equal(visitRange(midnight).first, "2026-12-31");
  assert.equal(dateError("2026-12-30", before), undefined);
  assert.match(dateError("2026-12-30", midnight), /from tomorrow/);
});

test("3 months ahead stops at the end of a shorter month", () => {
  const last = (day) => visitRange(new Date(`${day}T11:00:00Z`)).last;
  assert.equal(last("2026-11-30"), "2027-02-28");
  assert.equal(last("2027-11-30"), "2028-02-29");
  assert.equal(last("2027-01-31"), "2027-04-30");
  assert.equal(last("2026-10-15"), "2027-01-15");
});

test("dates that are not real days are refused", () => {
  for (const day of ["", "soon", "2027-02-30", "2027-1-4", "2027-13-01", null, 5, ["2027-01-04"]])
    assert.equal(dateError(day), "Choose a date.", String(day));
});

test("phone, class and note rules", () => {
  const errors = (change) =>
    Object.keys(checkVisit({ ...visit, ...change }, now).errors);
  assert.deepEqual(errors({ phone: "+234 (803) 000-0000" }), []);
  for (const phone of ["", "0803", "0803 000 000x", "1".repeat(16)])
    assert.deepEqual(errors({ phone }), ["phone"], phone);
  assert.deepEqual(errors({ class_of_interest: "Primary 6" }), ["class_of_interest"]);
  assert.deepEqual(errors({ note: "a".repeat(1000) }), []);
  assert.deepEqual(errors({ note: "a".repeat(1001) }), ["note"]);
});

test("emails that could add a second address or header are refused", () => {
  const ok = (email) => !checkContact({ ...contact, email }).errors.email;
  assert.ok(ok(" o'neil+school@mail.example.co.uk "));
  for (const email of [
    "",
    "ada",
    "ada@example",
    "ada@example.com, eve@example.com",
    "ada@example.com,eve@example.com",
    "Ada <ada@example.com>",
    "ada@example.com\r\nBcc: eve@example.com",
    `${"a".repeat(250)}@example.com`,
  ])
    assert.ok(!ok(email), email);
});

test("missing or wrong types become errors, not crashes", () => {
  assert.deepEqual(Object.keys(checkContact({}).errors), ["name", "email", "message"]);
  assert.deepEqual(
    Object.keys(checkContact({ name: {}, email: 1, message: [] }).errors),
    ["name", "email", "message"],
  );
  assert.equal(Object.keys(checkVisit({}, now).errors).length, 5);
});

test("a name stays on one line, a message keeps its lines", () => {
  const { values } = checkContact({
    ...contact,
    name: "Ada\r\nBcc: eve\u0000",
    message: " Hello\r\n\r\nBye\u0000 ",
  });
  assert.equal(values.name, "Ada Bcc: eve");
  assert.equal(values.message, "Hello\n\nBye");
  assert.ok(checkContact({ ...contact, message: "a".repeat(3001) }).errors.message);
});

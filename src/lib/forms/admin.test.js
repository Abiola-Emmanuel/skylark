import assert from "node:assert/strict";
import { test } from "node:test";
import { checkHandled, checkMessageList, checkPeopleList, checkPerson, checkVisitList, checkVisitStatus } from "./admin.js";

const student = { full_name: "Ada Obi", role: "student", class_id: "2", was: null };
const wrong = (check, input) => Object.keys(check(input).errors);

test("a student needs a class, and nobody else keeps one", () => {
  assert.deepEqual(checkPerson(student), { values: { ...student, class_id: 2 }, errors: {} });
  for (const class_id of ["", undefined, null, "x", "0", "-1", "1.5", "99999", {}])
    assert.deepEqual(wrong(checkPerson, { ...student, class_id }), ["class_id"], String(class_id));
  for (const role of ["teacher", "admin"])
    assert.equal(checkPerson({ ...student, role }).values.class_id, null);
});

test("removing access sends no name and no class", () => {
  assert.deepEqual(checkPerson({ ...student, role: null, was: "student" }), {
    values: { role: null, class_id: null, was: "student" },
    errors: {},
  });
});

test("unknown roles, empty names and extra fields are refused or dropped", () => {
  assert.deepEqual(wrong(checkPerson, { ...student, role: "owner" }), ["role"]);
  assert.deepEqual(wrong(checkPerson, { ...student, role: ["admin"] }), ["role"]);
  assert.deepEqual(wrong(checkPerson, { ...student, was: undefined }), ["was"]);
  assert.deepEqual(wrong(checkPerson, { ...student, full_name: " " }), ["full_name"]);
  assert.equal("email" in checkPerson({ ...student, email: "x" }).values, false);
  assert.deepEqual(wrong(checkPerson, {}), ["full_name", "role", "was"]);
});

test("lists have safe starting values and refuse the rest", () => {
  assert.deepEqual(checkPeopleList({}).values, { tab: "waiting", search: "", page: 1 });
  assert.deepEqual(checkVisitList({}).values, { status: "all", page: 1 });
  assert.deepEqual(checkMessageList({}).values, { show: "all", page: 1 });
  for (const page of ["0", "-1", "1.5", "abc", "", "1000000"])
    assert.deepEqual(wrong(checkVisitList, { page }), ["page"], page);
  assert.deepEqual(wrong(checkPeopleList, { tab: "owner", search: "a".repeat(101) }), ["tab", "search"]);
});

test("a status and a handled mark take only the known values", () => {
  assert.deepEqual(checkVisitStatus({ status: "confirmed", note: "x" }).values, { status: "confirmed" });
  assert.deepEqual(wrong(checkVisitStatus, { status: "lost" }), ["status"]);
  assert.deepEqual(checkHandled({ handled: false }).errors, {});
  assert.deepEqual(wrong(checkHandled, { handled: "true" }), ["handled"]);
});

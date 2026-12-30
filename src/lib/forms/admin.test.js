import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkAnnouncement,
  checkHandled,
  checkLesson,
  checkMessageList,
  checkPeopleList,
  checkPerson,
  checkSettings,
  checkTeaching,
  checkVisitList,
  checkVisitStatus,
} from "./admin.js";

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

test("a school year is two years that follow each other, with term 1 to 3", () => {
  const good = { school_year: " 2026/2027 ", term: "3" };
  assert.deepEqual(checkSettings(good), { values: { school_year: "2026/2027", term: 3 }, errors: {} });
  for (const school_year of ["2026", "2026/2028", "2027/2026", "2026-2027", "1999/2000", "", null])
    assert.deepEqual(wrong(checkSettings, { ...good, school_year }), ["school_year"], String(school_year));
  for (const term of ["0", "4", "1.5", "", undefined])
    assert.deepEqual(wrong(checkSettings, { ...good, term }), ["term"], String(term));
});

test("a lesson has a real day and period, and a job has a class, subject and teacher", () => {
  const lesson = { class_id: "1", day: "5", period: "8", subject_id: "17" };
  assert.deepEqual(checkLesson(lesson), { values: { class_id: 1, day: 5, period: 8, subject_id: 17 }, errors: {} });
  assert.deepEqual(wrong(checkLesson, { ...lesson, day: "6", period: "9" }), ["day", "period"]);
  assert.deepEqual(wrong(checkLesson, {}), ["class_id", "day", "period", "subject_id"]);
  assert.deepEqual(wrong(checkTeaching, { class_id: "", subject_id: "x", teacher_id: "1" }), [
    "class_id",
    "subject_id",
    "teacher_id",
  ]);
});

test("an announcement is for everyone only when that was chosen", () => {
  const good = { title: "Holiday", body: "No school.\nSee you Monday.", class_id: "" };
  assert.equal(checkAnnouncement(good).values.class_id, null);
  assert.equal(checkAnnouncement({ ...good, class_id: "2" }).values.class_id, 2);
  for (const class_id of [undefined, null, "0", "x"])
    assert.deepEqual(wrong(checkAnnouncement, { ...good, class_id }), ["class_id"], String(class_id));
  assert.deepEqual(wrong(checkAnnouncement, { ...good, title: " ", body: "a".repeat(3001) }), ["title", "body"]);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { maxFileSize } from "../noteFiles.js";
import { checkClassAnnouncement, checkClassGrades, checkGradeChanges, checkScore, checkUpload, checkUploaded } from "./portal.js";

const wrong = (check, input) => Object.keys(check(input).errors);
const id = "00000000-0000-4000-a000-000000000002";
const change = { student_id: id, test: "30", exam: " 50 ", published: false, was: { test: null, exam: null, published: false } };
const list = { class_id: "1", subject_id: "2", school_year: "2026/2027", term: 1, changes: [change] };
const withChange = (more) => ({ ...list, changes: [{ ...change, ...more }] });

test("a score is a whole number in its range, or empty", () => {
  assert.deepEqual(checkScore("", 40), { value: null });
  assert.deepEqual(checkScore(null, 40), { value: null });
  for (const good of ["0", "40", 40, " 7 ", "07"]) assert.equal(checkScore(good, 40).value, Number(good), String(good));
  for (const bad of ["41", "-1", "1.5", "1e1", "abc", "3 0", {}, [], true]) assert.ok(checkScore(bad, 40).error, String(bad));
});

test("typed scores become numbers, next to what the teacher saw", () => {
  assert.deepEqual(checkGradeChanges(list), {
    values: {
      class_id: 1,
      subject_id: 2,
      school_year: "2026/2027",
      term: 1,
      changes: [{ student_id: id, test: 30, exam: 50, published: false, was_test: null, was_exam: null, was_published: false }],
    },
    errors: {},
  });
});

test("each wrong score is named after its box", () => {
  assert.deepEqual(wrong(checkGradeChanges, withChange({ test: "41", exam: "61" })), [`${id}.test`, `${id}.exam`]);
  assert.deepEqual(wrong(checkGradeChanges, withChange({ exam: "", published: true })), [`${id}.exam`]);
});

test("a broken list of grades is refused, not a crash", () => {
  for (const changes of [undefined, null, "x", {}, [], [null], [1], [change, change], Array(501).fill(change)])
    assert.deepEqual(wrong(checkGradeChanges, { ...list, changes }), ["changes"], JSON.stringify(changes)?.slice(0, 40));
  for (const more of [{ was: undefined }, { was: { test: "x", published: false } }, { published: "yes" }, { student_id: "1" }])
    assert.ok(wrong(checkGradeChanges, withChange(more)).includes("changes"), JSON.stringify(more));
});

test("a term is asked for fully or not at all", () => {
  const job = { class_id: "1", subject_id: "2" };
  assert.deepEqual(wrong(checkClassGrades, job), []);
  assert.deepEqual(wrong(checkClassGrades, { ...job, school_year: "2026/2027" }), ["term"]);
  assert.deepEqual(wrong(checkClassGrades, { ...job, term: "1" }), ["school_year"]);
});

test("only the allowed kinds of file, up to exactly 10 MB", () => {
  const upload = { class_id: "1", subject_id: "2", title: "Algebra", file_name: "a.PDF", size: maxFileSize };
  assert.deepEqual(wrong(checkUpload, upload), []);
  assert.equal(checkUpload({ ...upload, file_name: "photo.JPEG" }).values.file.ending, "jpg");
  assert.deepEqual(wrong(checkUpload, { ...upload, size: maxFileSize + 1 }), ["file"]);
  for (const size of [0, -1, "5", undefined]) assert.deepEqual(wrong(checkUpload, { ...upload, size }), ["file"], String(size));
  for (const file_name of ["", undefined, 5, "a", "a.exe", "a.pdf.exe", "a.svg", "a.html", "a.constructor", "pdf"])
    assert.deepEqual(wrong(checkUpload, { ...upload, file_name }), ["file"], String(file_name));
});

test("only a path our server can have made", () => {
  const good = `1/2/${id}.pdf`;
  assert.deepEqual(wrong(checkUploaded, { path: good, title: "x" }), []);
  for (const path of [undefined, `../${good}`, `${good}/x`, `1/2/${id}.exe`, "1/2/x.pdf", ` ${good}`, `${good}\n`])
    assert.deepEqual(wrong(checkUploaded, { path, title: "x" }), ["path"], String(path));
});

test("a teacher must choose a class for an announcement", () => {
  const post = { title: "Test", body: "Friday", class_id: "1" };
  assert.deepEqual(wrong(checkClassAnnouncement, post), []);
  assert.deepEqual(wrong(checkClassAnnouncement, { ...post, class_id: "" }), ["class_id"]);
});

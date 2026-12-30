import { kindOf, maxFileSize } from "../noteFiles.js";
import {
  checkAnnouncement,
  checkClass,
  checkLine,
  checkPage,
  checkSettings,
  checkSubjectId,
  isPersonId,
  oneOf,
} from "./admin.js";
import { collect } from "./checks.js";

// What the portal pages may ask for and send. Used in the browser and again on the server.

export const maxTest = 40;
export const maxExam = 60;

export const checkList = ({ page }) => collect({ page: checkPage(page) });

// subject_id is optional: without it, every subject.
export const checkNoteList = ({ page, subject_id }) =>
  collect({
    page: checkPage(page),
    subject_id: subject_id === undefined ? { value: null } : checkSubjectId(subject_id),
  });

// Empty is allowed: a draft may still miss a score.
export function checkScore(typed, max) {
  const text = ["string", "number"].includes(typeof (typed ?? "")) ? String(typed ?? "").trim() : "?";
  if (!text) return { value: null };
  return /^\d{1,3}$/.test(text) && Number(text) <= max
    ? { value: Number(text) }
    : { error: `Use a whole number from 0 to ${max}.` };
}

const both = (...checks) => ({
  values: Object.assign({}, ...checks.map(({ values }) => values)),
  errors: Object.assign({}, ...checks.map(({ errors }) => errors)),
});

const checkJob = ({ class_id, subject_id }) =>
  collect({ class_id: checkClass(class_id), subject_id: checkSubjectId(subject_id) });

// Without a school year and term, it is the term now.
export const checkClassGrades = (input) =>
  input.school_year === undefined && input.term === undefined
    ? checkJob(input)
    : both(checkJob(input), checkSettings(input));

const reload = "Reload the page and try again.";

// One student's new scores. was holds the scores the teacher saw.
// Errors are named after the student and the box, like "<student_id>.test".
function checkChange(change) {
  const { student_id, test, exam, published, was } = change ?? {};
  if (!isPersonId(student_id)) return { values: {}, errors: { changes: reload } };

  const scores = { test: checkScore(test, maxTest), exam: checkScore(exam, maxExam) };
  for (const [name, score] of Object.entries(scores))
    if (published === true && !score.error && score.value === null)
      score.error = "A published grade needs this score.";

  const { values } = collect({ ...scores, published: oneOf([true, false], published, reload) });
  const seen = collect({
    was_test: checkScore(was?.test, maxTest),
    was_exam: checkScore(was?.exam, maxExam),
    was_published: oneOf([true, false], was?.published, reload),
  });
  const errors = {};
  for (const [name, { error }] of Object.entries(scores)) if (error) errors[`${student_id}.${name}`] = error;
  if (values.published === undefined || Object.keys(seen.errors).length) errors.changes = reload;
  return { values: { student_id, ...values, ...seen.values }, errors };
}

export function checkGradeChanges(input) {
  const { changes } = input;
  const start = both(checkJob(input), checkSettings(input));
  const people = Array.isArray(changes) ? new Set(changes.map((change) => change?.student_id)) : null;
  if (!people?.size || people.size !== changes.length || changes.length > 500)
    return both(start, { values: {}, errors: { changes: reload } });

  const checks = changes.map(checkChange);
  return {
    values: { ...start.values, changes: checks.map(({ values }) => values) },
    errors: both(start, ...checks).errors,
  };
}

function checkFile(file_name, size) {
  const kind = typeof file_name === "string" ? kindOf(file_name) : undefined;
  if (!file_name) return { error: "Choose a file." };
  if (!kind) return { error: "Choose a PDF, Word, PowerPoint, JPG, PNG or WebP file." };
  if (!Number.isInteger(size) || size <= 0) return { error: "This file is empty. Choose another one." };
  if (size > maxFileSize) return { error: "This file is larger than 10 MB. Choose a smaller one." };
  return { value: kind };
}

export const checkUpload = (input) =>
  both(
    checkJob(input),
    collect({ title: checkLine(input.title, "Enter a title."), file: checkFile(input.file_name, input.size) }),
  );

const filePath = /^\d{1,5}\/\d{1,16}\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(pdf|docx?|pptx?|jpg|png|webp)$/;

export const checkUploaded = ({ path, title }) =>
  collect({
    path: filePath.test(path) ? { value: path } : { error: "Please upload the file again." },
    title: checkLine(title, "Enter a title."),
  });

export const checkTitle = ({ title }) => collect({ title: checkLine(title, "Enter a title.") });

// Teachers must choose a class. Only admins post to everyone.
export const checkClassAnnouncement = (input) =>
  both(checkAnnouncement(input), collect({ class_id: checkClass(input.class_id) }));

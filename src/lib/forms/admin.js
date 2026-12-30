import { checkName, checkText, collect } from "./checks.js";

// What the admin pages may ask for and send. Used in the browser and again on the server.

export const pageSize = 25;
export const roles = ["student", "teacher", "admin"];
export const peopleTabs = ["waiting", ...roles];
export const visitStatuses = ["new", "confirmed", "completed", "cancelled"];
export const messageTabs = ["unread", "handled", "all"];

export const oneOf = (allowed, value, error) => (allowed.includes(value) ? { value } : { error });

export const checkPage = (typed = "1") =>
  /^[1-9]\d{0,5}$/.test(typed)
    ? { value: Number(typed) }
    : { error: "This page number does not exist." };

const noList = "This list does not exist.";

export const checkPeopleList = ({ tab = "waiting", search, page }) =>
  collect({
    tab: oneOf(peopleTabs, tab, noList),
    search: checkText(search, { max: 100 }),
    page: checkPage(page),
  });

export const checkVisitList = ({ status = "all", page }) =>
  collect({ status: oneOf(["all", ...visitStatuses], status, noList), page: checkPage(page) });

export const checkMessageList = ({ show = "all", page }) =>
  collect({ show: oneOf(messageTabs, show, noList), page: checkPage(page) });

export const checkVisitStatus = ({ status }) =>
  collect({ status: oneOf(visitStatuses, status, "Choose a status.") });

export const checkHandled = ({ handled }) =>
  collect({ handled: oneOf([true, false], handled, "Say if it is handled or not.") });

// The database says if it exists.
function checkNumber(typed, max, error) {
  const value = Number(typed);
  return Number.isInteger(value) && value > 0 && value <= max ? { value } : { error };
}

// smallint ends at 32767.
export const checkClass = (typed) => checkNumber(typed, 32767, "Choose a class.");
export const checkSubjectId = (typed) => checkNumber(typed, Number.MAX_SAFE_INTEGER, "Choose a subject.");

// One line of up to 100 characters. missing is what to say when it is empty.
export function checkLine(typed, missing) {
  const line = checkName(typed);
  return line.value ? line : { ...line, error: missing };
}

// role null removes access. was is the role the admin saw on the page, null when waiting.
export function checkPerson({ full_name, role, class_id, was }) {
  const seen = oneOf([null, ...roles], was, "Reload the page and try again.");
  if (role === null) return collect({ role: { value: null }, class_id: { value: null }, was: seen });

  return collect({
    full_name: checkLine(full_name, "Enter a name."),
    role: oneOf(roles, role, "Choose a role."),
    class_id: role === "student" ? checkClass(class_id) : { value: null },
    was: seen,
  });
}

// Class lists start with the first class, like the tabs above them.
const firstClass = "1";

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
export const periods = [1, 2, 3, 4, 5, 6, 7, 8];
export const terms = [1, 2, 3];

export const checkSubjectList = ({ page }) => collect({ page: checkPage(page) });

export const checkSubject = ({ name }) => collect({ name: checkLine(name, "Enter a name.") });

export const checkTeachingList = ({ class_id = firstClass, page }) =>
  collect({ class_id: checkClass(class_id), page: checkPage(page) });

export const isPersonId = (typed) =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(typed);

const checkTeacherId = (typed) =>
  isPersonId(typed) ? { value: typed } : { error: "Choose a teacher." };

export const checkTeacher = ({ teacher_id }) => collect({ teacher_id: checkTeacherId(teacher_id) });

export const checkTeaching = ({ class_id, subject_id, teacher_id }) =>
  collect({
    class_id: checkClass(class_id),
    subject_id: checkSubjectId(subject_id),
    teacher_id: checkTeacherId(teacher_id),
  });

export const checkTimetable = ({ class_id = firstClass }) => collect({ class_id: checkClass(class_id) });

export const checkLessonSubject = ({ subject_id }) => collect({ subject_id: checkSubjectId(subject_id) });

export const checkLesson = ({ class_id, day, period, subject_id }) =>
  collect({
    class_id: checkClass(class_id),
    day: checkNumber(day, days.length, "Choose a day."),
    period: checkNumber(period, periods.length, "Choose a period."),
    subject_id: checkSubjectId(subject_id),
  });

export function checkSettings({ school_year, term }) {
  const { value } = checkName(school_year);
  const [, start, end] = /^(20\d\d)\/(20\d\d)$/.exec(value) ?? [];
  return collect({
    school_year:
      start && Number(end) === Number(start) + 1
        ? { value }
        : { error: "Enter two years that follow each other, like 2026/2027." },
    term: checkNumber(term, terms.length, "Choose a term."),
  });
}

export const checkAnnouncementList = ({ page }) => collect({ page: checkPage(page) });

// An empty class means everyone. It must be sent as "", so a missing one is never read as everyone.
export const checkAnnouncement = ({ title, body, class_id }) =>
  collect({
    title: checkLine(title, "Enter a title."),
    body: checkText(body, { max: 3000, required: "Enter the text." }),
    class_id: class_id === "" ? { value: null } : checkClass(class_id),
  });

export const checkHidden = ({ hidden }) =>
  collect({ hidden: oneOf([true, false], hidden, "Say if it is hidden or not.") });

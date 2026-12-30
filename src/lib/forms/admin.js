import { checkName, checkText, collect } from "./checks.js";

// What the admin pages may ask for and send. Used in the browser and again on the server.

export const pageSize = 25;
export const roles = ["student", "teacher", "admin"];
export const peopleTabs = ["waiting", ...roles];
export const visitStatuses = ["new", "confirmed", "completed", "cancelled"];
export const messageTabs = ["unread", "handled", "all"];

const oneOf = (allowed, value, error) => (allowed.includes(value) ? { value } : { error });

const checkPage = (typed = "1") =>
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

function checkClass(typed) {
  const value = Number(typed);
  // The database says if the class exists. smallint ends at 32767.
  return Number.isInteger(value) && value > 0 && value <= 32767
    ? { value }
    : { error: "Choose a class." };
}

// role null removes access. was is the role the admin saw on the page, null when waiting.
export function checkPerson({ full_name, role, class_id, was }) {
  const seen = oneOf([null, ...roles], was, "Reload the page and try again.");
  if (role === null) return collect({ role: { value: null }, class_id: { value: null }, was: seen });

  const name = checkName(full_name);
  return collect({
    full_name: name.value ? name : { ...name, error: "Enter a name." },
    role: oneOf(roles, role, "Choose a role."),
    class_id: role === "student" ? checkClass(class_id) : { value: null },
    was: seen,
  });
}

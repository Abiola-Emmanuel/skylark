import { classes } from "../../content/school.js";
import {
  checkEmail,
  checkName,
  checkPhone,
  checkText,
  collect,
} from "./checks.js";

// Swedish dates are written year-month-day, the format date fields use.
const lagosDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos" });

const toDay = (date) => date.toISOString().slice(0, 10);

// The first and last day a visitor may ask for, as year-month-day.
export function visitRange(now) {
  const today = lagosDay.format(now);

  const first = new Date(today);
  first.setUTCDate(first.getUTCDate() + 1);

  const last = new Date(today);
  const month = last.getUTCMonth() + 3;
  last.setUTCMonth(month);
  // 30 November plus 3 months lands in March. Go back to the last day of February.
  if (last.getUTCMonth() !== month % 12) last.setUTCDate(0);

  return { first: toDay(first), last: toDay(last) };
}

function checkVisitDate(value, now) {
  const date = new Date(value);
  // The second test catches days that do not exist, like 30 February.
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(date.getTime()) ||
    toDay(date) !== value
  )
    return { value, error: "Choose a date." };

  const { first, last } = visitRange(now);
  if (value < first || value > last)
    return {
      value,
      error: "Choose a date from tomorrow up to 3 months ahead.",
    };
  if ([0, 6].includes(date.getUTCDay()))
    return { value, error: "Choose a day from Monday to Friday." };
  return { value };
}

// Field names match the columns of visit_requests.
export function checkVisit(input, now = new Date()) {
  return collect({
    name: checkName(input.name),
    phone: checkPhone(input.phone),
    email: checkEmail(input.email),
    visit_date: checkVisitDate(input.visit_date, now),
    class_of_interest: classes.includes(input.class_of_interest)
      ? { value: input.class_of_interest }
      : { error: "Choose a class." },
    note: checkText(input.note, { max: 1000 }),
  });
}

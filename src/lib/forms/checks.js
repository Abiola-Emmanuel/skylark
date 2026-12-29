// Checks shared by every form. They run in the browser and again on the server.
// Each takes what was typed and gives back { value } or { error }.

const oneLine = (typed) =>
  typeof typed === "string" ? typed.replace(/[\s\p{Cc}]+/gu, " ").trim() : "";

const manyLines = (typed) =>
  typeof typed === "string"
    ? typed.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n\t]/gu, "").trim()
    : "";

export function checkName(typed) {
  const value = oneLine(typed);
  if (!value) return { value, error: "Enter your name." };
  if (value.length > 100)
    return { value, error: "Use 100 characters or fewer." };
  return { value };
}

// The browser's own email rule, plus a dot in the domain. It lets no space, comma,
// quote or angle bracket through, so the value is always one safe reply-to address.
const emailPattern =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function checkEmail(typed) {
  const value = oneLine(typed);
  if (!value) return { value, error: "Enter your email address." };
  if (value.length > 254 || !emailPattern.test(value))
    return {
      value,
      error: "Enter a full email address, like name@example.com.",
    };
  return { value };
}

export function checkPhone(typed) {
  const value = oneLine(typed);
  if (!value) return { value, error: "Enter your phone number." };
  const digits = value.replace(/\D/g, "").length;
  if (!/^\+?[\d ()-]{1,29}$/.test(value) || digits < 10 || digits > 15)
    return { value, error: "Enter a full phone number, like 0803 000 0000." };
  return { value };
}

export function checkText(typed, { max, required }) {
  const value = manyLines(typed);
  if (!value && required) return { value, error: required };
  if (value.length > max)
    return {
      value,
      error: `Use ${max} characters or fewer. You have ${value.length}.`,
    };
  return { value };
}

// Turns { name: { value, error } } into { values, errors }.
export function collect(fields) {
  const values = {};
  const errors = {};
  for (const [name, { value, error }] of Object.entries(fields)) {
    values[name] = value;
    if (error) errors[name] = error;
  }
  return { values, errors };
}

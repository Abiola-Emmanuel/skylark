import { checkEmail, checkName, collect } from "./checks.js";

// Passwords are never trimmed or changed: every character counts.
function checkPassword(typed) {
  const value = typeof typed === "string" ? typed : "";
  if (!value) return { value, error: "Enter your password." };
  return { value };
}

function checkNewPassword(typed) {
  const { value, error } = checkPassword(typed);
  if (error) return { value, error: "Enter a password." };
  if ([...value].length < 8)
    return { value, error: "Use at least 8 characters." };
  // Supabase refuses more than 72 bytes.
  if (new TextEncoder().encode(value).length > 72)
    return { value, error: "This password is too long. Use a shorter one." };
  return { value };
}

const checkToken = (typed) => ({
  value: typeof typed === "string" ? typed.slice(0, 200) : "",
});

export const checkSignUp = (input) =>
  collect({
    full_name: checkName(input.full_name),
    email: checkEmail(input.email),
    password: checkNewPassword(input.password),
  });

export const checkLogin = (input) =>
  collect({
    email: checkEmail(input.email),
    password: checkPassword(input.password),
  });

export const checkEmailOnly = (input) =>
  collect({ email: checkEmail(input.email) });

export const checkLink = (input) => collect({ token: checkToken(input.token) });

export const checkReset = (input) =>
  collect({
    token: checkToken(input.token),
    password: checkNewPassword(input.password),
  });

import assert from "node:assert/strict";
import { test } from "node:test";
import { checkEmailOnly, checkLink, checkLogin, checkReset, checkSignUp } from "./account.js";

const person = { full_name: "Ada Obi", email: "ada@example.com", password: "blue sky 9" };
const passwordError = (password) => checkSignUp({ ...person, password }).errors.password;

test("a good sign-up passes, and a role or class sent with it is dropped", () => {
  assert.deepEqual(checkSignUp({ ...person, role: "admin", class_id: 1 }), {
    values: person,
    errors: {},
  });
});

test("a new password needs 8 characters and at most 72 bytes", () => {
  assert.match(passwordError(""), /Enter a password/);
  assert.match(passwordError("1234567"), /at least 8/);
  assert.match(passwordError("😀😀😀😀"), /at least 8/);
  assert.equal(passwordError("12345678"), undefined);
  assert.equal(passwordError("a".repeat(72)), undefined);
  assert.match(passwordError("a".repeat(73)), /too long/);
  assert.match(passwordError("é".repeat(37)), /too long/);
});

test("spaces in a password are kept", () => {
  assert.equal(checkSignUp({ ...person, password: "  a b c  " }).values.password, "  a b c  ");
  assert.equal(checkLogin({ ...person, password: " x " }).values.password, " x ");
});

test("login takes any password, so a short one gets the same answer as a wrong one", () => {
  assert.deepEqual(checkLogin({ email: person.email, password: "x" }).errors, {});
});

test("missing or wrong types become errors, not crashes", () => {
  assert.deepEqual(Object.keys(checkSignUp({}).errors), ["full_name", "email", "password"]);
  assert.deepEqual(Object.keys(checkLogin({ email: 1, password: {} }).errors), ["email", "password"]);
  assert.deepEqual(Object.keys(checkEmailOnly({ email: [] }).errors), ["email"]);
  assert.deepEqual(checkReset({ token: {}, password: person.password }).values.token, "");
  assert.deepEqual(checkLink({}), { values: { token: "" }, errors: {} });
});

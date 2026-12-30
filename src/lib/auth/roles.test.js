import assert from "node:assert/strict";
import { test } from "node:test";
import { homeFor, sendAway } from "./roles.js";

const pages = ["/waiting", "/portal", "/admin"];

test("each role goes to its own page after login", () => {
  assert.equal(homeFor("student"), "/portal");
  assert.equal(homeFor("teacher"), "/portal");
  assert.equal(homeFor("admin"), "/admin");
});

test("no role, or one we do not know, waits for approval", () => {
  for (const role of [null, undefined, "", "Admin", "owner", "toString", "__proto__", ["admin"]])
    assert.equal(homeFor(role), "/waiting", String(role));
});

test("without a login, every private page goes to the login page", () => {
  for (const page of pages) assert.equal(sendAway(null, page), "/login");
});

test("a person can open only their own page", () => {
  for (const role of [null, "student", "teacher", "admin"])
    for (const page of pages)
      assert.equal(sendAway({ role }, page), homeFor(role) === page ? null : homeFor(role));
});

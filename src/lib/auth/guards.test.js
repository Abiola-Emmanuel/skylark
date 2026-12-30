import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const files = (pattern) => {
  const found = globSync(pattern);
  assert.ok(found.length, `no files match ${pattern}`);
  return found.map((name) => [name, readFileSync(name, "utf8")]);
};

test("every admin API route goes through the shared check", () => {
  for (const [name, code] of files("src/app/api/admin/**/route.js")) {
    const routes = code.match(/^export .*/gm);
    assert.ok(routes?.length, name);
    for (const route of routes)
      assert.match(route, /^export const (GET|POST|PATCH|DELETE) = privateRoute\(\["admin"\], \w+\);$/, name);
  }
});

test("every portal API route goes through the shared check, and changes are for teachers only", () => {
  for (const [name, code] of files("src/app/api/portal/**/route.js")) {
    const routes = code.match(/^export .*/gm);
    assert.ok(routes?.length, name);
    for (const route of routes)
      assert.match(
        route,
        /^export const (GET = privateRoute\(\["student", "teacher"\]|GET = privateRoute\(\["student"\]|(GET|POST|PATCH|DELETE) = privateRoute\(\["teacher"\]), \w+\);$/,
        name,
      );
  }
});

test("every portal page checks the person first", () => {
  for (const [name, code] of files("src/app/portal/**/{page,layout}.js")) {
    assert.match(
      code,
      /export default async function \w+\(.*\) {\n {2}const (person|{ role }) = await requirePerson\("\/portal"\);/,
      name,
    );
    assert.match(code, /export const instant = false;/, name);
  }
});

test("every admin page checks the person first", () => {
  for (const [name, code] of files("src/app/admin/**/{page,layout}.js")) {
    assert.match(code, /export default async function \w+\(.*\) {\n {2}await requirePerson\("\/admin"\);/, name);
    assert.match(code, /export const instant = false;/, name);
  }
});

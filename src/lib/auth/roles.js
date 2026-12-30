const homes = new Map([
  ["student", "/portal"],
  ["teacher", "/portal"],
  ["admin", "/admin"],
]);

// Each person's own page. Anyone without a known role waits for approval.
export const homeFor = (role) => homes.get(role) ?? "/waiting";

// Where to send someone who opened a private page, or null when it is their own.
export function sendAway(person, page) {
  if (!person) return "/login";
  const home = homeFor(person.role);
  return home === page ? null : home;
}

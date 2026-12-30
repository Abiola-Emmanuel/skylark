"use client";

// Copies the code from the emailed link into the form. Opening the page does nothing with it:
// only sending the form uses the link up, because some email apps open links by themselves.
function fill(input) {
  if (input) input.value = new URLSearchParams(window.location.search).get("token_hash") ?? "";
}

export default function LinkToken() {
  return <input type="hidden" name="token" ref={fill} />;
}

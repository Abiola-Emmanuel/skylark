import assert from "node:assert/strict";
import { test } from "node:test";
import { isReally } from "./realFile.js";

const bytes = (...parts) => Buffer.concat(parts.map((part) => Buffer.from(part)));
const zip = [0x50, 0x4b, 0x03, 0x04];
const old = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const wide = (text) => Buffer.from(text, "utf16le");

const real = {
  pdf: bytes("%PDF-1.7\n...\n%%EOF\n"),
  doc: bytes(old, "....", wide("WordDocument")),
  docx: bytes(zip, "[Content_Types].xml ... word/document.xml"),
  ppt: bytes(old, "....", wide("PowerPoint Document")),
  pptx: bytes(zip, "[Content_Types].xml ... ppt/presentation.xml"),
  jpg: bytes([0xff, 0xd8, 0xff, 0xe0]),
  png: bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  webp: bytes("RIFF", [1, 2, 3, 4], "WEBPVP8 "),
};

test("each kind of file is only what it really is", () => {
  for (const [kind, file] of Object.entries(real))
    for (const ending of Object.keys(real)) assert.equal(isReally(file, ending), kind === ending, `${kind} as ${ending}`);
});

test("fake, cut off and empty files are refused", () => {
  const fakes = {
    "a program": bytes("MZ", [0x90, 0x00], "This program cannot be run in DOS mode"),
    "a web page": bytes("<html><script>alert(1)</script></html>"),
    "plain text": bytes("Hello"),
    "an Excel file": bytes(zip, "[Content_Types].xml ... xl/workbook.xml"),
    "any zip file": bytes(zip, "photo.jpg"),
    "a PDF that is cut off": bytes("%PDF-1.7\n..."),
    empty: Buffer.alloc(0),
  };
  for (const [name, file] of Object.entries(fakes))
    for (const ending of Object.keys(real)) assert.equal(isReally(file, ending), false, `${name} as ${ending}`);
});

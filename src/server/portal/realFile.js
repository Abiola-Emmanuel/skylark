// Looks inside a file, because its name and the type a browser claims can both be wrong.
// Takes a Buffer. Only says what the file is, not that it is free of viruses.

const startsWith = (file, ...bytes) => file.subarray(0, bytes.length).equals(Buffer.from(bytes));

// New Word and PowerPoint files are zip files with these names inside.
const isZipWith = (file, part) =>
  startsWith(file, 0x50, 0x4b, 0x03, 0x04) && file.includes("[Content_Types].xml") && file.includes(part);

// Old ones share one format, and name their parts in two-byte letters.
const isOldOfficeWith = (file, part) =>
  startsWith(file, 0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1) && file.includes(part, 0, "utf16le");

const checks = {
  // A PDF may start with a few other bytes. Without the end mark it is cut off.
  pdf: (file) => file.subarray(0, 1024).includes("%PDF-") && file.includes("%%EOF"),
  doc: (file) => isOldOfficeWith(file, "WordDocument"),
  docx: (file) => isZipWith(file, "word/document"),
  ppt: (file) => isOldOfficeWith(file, "PowerPoint Document"),
  pptx: (file) => isZipWith(file, "ppt/presentation"),
  jpg: (file) => startsWith(file, 0xff, 0xd8, 0xff),
  png: (file) => startsWith(file, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
  webp: (file) => file.toString("latin1", 0, 4) === "RIFF" && file.toString("latin1", 8, 12) === "WEBP",
};

export const isReally = (file, ending) => checks[ending](file);

// The files a note may have. The storage bucket allows the same types and size.
export const maxFileSize = 10 * 1024 * 1024;

const office = "application/vnd.openxmlformats-officedocument";

const kinds = {
  pdf: { name: "PDF", type: "application/pdf" },
  doc: { name: "Word", type: "application/msword" },
  docx: { name: "Word", type: `${office}.wordprocessingml.document` },
  ppt: { name: "PowerPoint", type: "application/vnd.ms-powerpoint" },
  pptx: { name: "PowerPoint", type: `${office}.presentationml.presentation` },
  jpg: { name: "Picture", type: "image/jpeg" },
  png: { name: "Picture", type: "image/png" },
  webp: { name: "Picture", type: "image/webp" },
};

export const fileChoices = [".jpeg", ...Object.keys(kinds).map((kind) => `.${kind}`)].join(",");

// The ending of a file's name, name and type of its kind. Nothing when notes cannot have it.
export function kindOf(fileName) {
  const typed = /\.([a-z]+)$/i.exec(fileName)?.[1].toLowerCase();
  const ending = typed === "jpeg" ? "jpg" : typed;
  return Object.hasOwn(kinds, ending) ? { ending, ...kinds[ending] } : undefined;
}

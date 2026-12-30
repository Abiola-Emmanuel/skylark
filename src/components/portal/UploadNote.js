"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/admin/Button";
import Dialog, { closeDialog } from "@/components/admin/Dialog";
import Problem from "@/components/admin/Problem";
import Field from "@/components/Field";
import { useSave } from "@/lib/admin/api";
import { checkUpload } from "@/lib/forms/portal";
import { fileChoices } from "@/lib/noteFiles";
import { JobOptions } from "./jobs";

// Three steps: get a link from our server, send the file straight to storage, then let our server check it.
export default function UploadNote({ jobs, onClose, onDone }) {
  const [wrong, setWrong] = useState({});
  const [failed, setFailed] = useState("");
  const [percent, setPercent] = useState(null);
  // So an answer about an older file does not show for a new one.
  const [checked, setChecked] = useState(false);
  const start = useSave();
  const finish = useSave();
  const busy = start.saving || percent !== null || finish.saving;

  // Closing the dialog stops the upload. Storage throws a half-sent file away by itself.
  const stop = useRef(null);
  useEffect(() => () => stop.current?.abort(), []);
  // A file that arrived, but whose check got no answer. So trying again does not send it twice.
  const arrived = useRef(null);

  async function sendFile(file, input) {
    const link = await start.save("post", "notes/upload", input);
    if (!link) return null;

    stop.current = new AbortController();
    setPercent(0);
    try {
      await axios.put(link.url, file, {
        headers: { "Content-Type": link.type },
        signal: stop.current.signal,
        onUploadProgress: ({ progress = 0 }) => setPercent(Math.round(progress * 100)),
      });
      return link.path;
    } catch (error) {
      if (axios.isCancel(error)) return null;
      setFailed(
        error.response?.data?.statusCode === "413"
          ? "This file is larger than 10 MB. Choose a smaller one."
          : "The file was not sent. Check your internet and try again. What you typed is still here.",
      );
      return null;
    } finally {
      setPercent(null);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;

    const form = event.currentTarget;
    const { job, title, file } = Object.fromEntries(new FormData(form));
    const [class_id, subject_id] = job.split("/");
    const input = { class_id, subject_id, title, file_name: file.name, size: file.size };
    const { values, errors } = checkUpload(input);
    setWrong(errors);
    setFailed("");
    setChecked(false);
    const [first] = Object.keys(errors);
    if (first) return form.elements[first]?.focus();

    // Without a clear "no" from the server, the note may still come from the same file.
    const again = arrived.current;
    const sameFile = again?.file === form.elements.file.files[0] && again.job === job;
    const noAnswer = !finish.status || finish.status >= 500;
    const path = sameFile && noAnswer ? again.path : await sendFile(file, input);
    if (!path) return;

    arrived.current = { file: form.elements.file.files[0], job, path };
    setChecked(true);
    if (await finish.save("post", "notes", { path, title })) onDone(values.title);
  }

  const errors = { ...start.errors, ...(checked && finish.errors), ...wrong };

  return (
    <Dialog title="Add a note" onClose={onClose}>
      <form noValidate onSubmit={submit} className="mt-6 grid gap-6">
        <Field as="select" label="Class and subject" name="job" required>
          <JobOptions jobs={jobs} />
        </Field>
        <Field label="Title" name="title" required autoComplete="off" error={errors.title} />
        <Field
          label="File"
          name="file"
          type="file"
          accept={fileChoices}
          required
          hint="PDF, Word, PowerPoint, JPG, PNG or WebP. 10 MB at most."
          error={errors.file}
        />
        {percent !== null && percent < 100 && (
          <div>
            <label htmlFor="upload-progress" className="flex justify-between font-semibold">
              Sending the file <span>{percent}%</span>
            </label>
            <progress id="upload-progress" value={percent} max={100} className="mt-2 h-3 w-full appearance-none overflow-hidden rounded-full bg-brand-pale [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-brand-pale [&::-webkit-progress-value]:bg-brand" />
          </div>
        )}
        <p role="status" className="empty:hidden">
          {(percent === 100 || finish.saving) && "The file is there. Checking it..."}
        </p>
        <Problem>{!busy && (failed || start.message || (checked && !errors.file && finish.message))}</Problem>
        <div className="flex flex-wrap gap-3">
          <Button onClick={closeDialog}>Cancel</Button>
          <Button type="submit" look="main" busy={busy} busyText="Adding...">
            Add the note
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

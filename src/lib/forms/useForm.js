"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";

const failed =
  "Sorry, this could not be sent. What you typed is still here. Please try again, or call the school.";

// Checks and sends a form. Fields keep their own text, so a failed send never clears them.
export function useForm({ url, check }) {
  const [status, setStatus] = useState("ready"); // ready, sending, sent
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const form = useRef(null);
  // State changes too late to stop the second click of a double click.
  const sending = useRef(false);

  useEffect(() => {
    form.current?.querySelector("[aria-invalid=true]")?.focus();
  }, [errors]);

  async function onSubmit(event) {
    event.preventDefault();
    if (sending.current) return;

    form.current = event.currentTarget;
    const input = Object.fromEntries(new FormData(form.current));
    const found = check(input).errors;
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length) return;

    sending.current = true;
    setStatus("sending");
    try {
      const { data } = await axios.post(url, input, { timeout: 30_000 });
      // A full page load, so the next page sees the new login. The button stays busy until then.
      if (data.go) return window.location.replace(data.go);
      setStatus("sent");
    } catch (error) {
      const answer = error.response?.data;
      if (answer?.errors) setErrors(answer.errors);
      else setMessage(answer?.message ?? failed);
      setStatus("ready");
      sending.current = false;
    }
  }

  return { status, errors, message, onSubmit };
}

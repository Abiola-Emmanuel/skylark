"use client";

import axios from "axios";
import { useEffect, useRef, useState } from "react";

// How the admin pages talk to src/app/api/admin, and the portal pages to src/app/api/portal.
// The time is long because approving waits for the email to be sent.
const api = (request) =>
  axios({ baseURL: `/api/${window.location.pathname.split("/")[1]}`, timeout: 60_000, ...request });

function problem(error, keepPage) {
  // Logged out in the meantime. The server then sends a reload of this page to Log in.
  if (error.response?.status === 401) {
    if (keepPage) return "You are logged out. Log in again in another tab, then come back and save here.";
    window.location.reload();
  }
  return (
    error.response?.data?.message ?? "We could not reach the website. Check your internet and try again."
  );
}

// Loads path, and again when it changes or after reload(). The old rows stay while reloading.
export function useLoad(path) {
  const [answer, setAnswer] = useState({});
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const stop = new AbortController();

    async function load() {
      try {
        const { data } = await api({ url: path, signal: stop.signal });
        setAnswer({ path, data });
      } catch (error) {
        if (!axios.isCancel(error)) setAnswer({ path, error: problem(error) });
      }
    }

    load();
    return () => stop.abort();
  }, [path, turn]);

  const { data, error } = answer.path === path ? answer : {};
  return {
    data,
    error,
    reload: () => setTurn((old) => old + 1),
    // For an answer to a change that already holds the new rows.
    replace: (fresh) => setAnswer({ path, data: fresh }),
  };
}

// Sends one change at a time. save() gives back the answer, or null when it failed.
// status is the code of a failed answer, and undefined when no answer came.
// keepPage: do not reload when logged out, because the page holds unsaved work.
// onClash runs when someone else changed the same thing first.
export function useSave({ keepPage, onClash } = {}) {
  const [state, setState] = useState({ saving: false, message: "", errors: {} });
  // State changes too late to stop the second click of a double click.
  const busy = useRef(false);

  async function save(method, path, body) {
    if (busy.current) return null;
    busy.current = true;
    setState({ saving: true, message: "", errors: {} });
    try {
      const { data } = await api({ method, url: path, data: body });
      setState({ saving: false, message: "", errors: {} });
      return data;
    } catch (error) {
      setState({
        saving: false,
        message: problem(error, keepPage),
        errors: error.response?.data?.errors ?? {},
        status: error.response?.status,
      });
      if (error.response?.status === 409) onClash?.();
      return null;
    } finally {
      busy.current = false;
    }
  }

  return { ...state, save };
}

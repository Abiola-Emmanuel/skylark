"use client";

import { useEffect } from "react";

const mayLeave = () => window.confirm("You have grades that are not saved. Leave this page and lose them?");

// Asks before unsaved work is lost: when closing or reloading, following a link, or going back.
// onLeave runs after the person chose to leave.
export function useLeaveWarning(unsaved, onLeave) {
  useEffect(() => {
    if (!unsaved) return;
    const listening = new AbortController();
    const { signal } = listening;

    window.addEventListener("beforeunload", (event) => event.preventDefault(), { signal });

    // Before Next.js sees the click, because moving inside the site does not close the page.
    function onClick(event) {
      const link = event.target.closest?.("a[href]");
      if (!link || link.target || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (link.pathname === window.location.pathname && link.hash) return;
      if (mayLeave()) onLeave();
      else {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("click", onClick, { capture: true, signal });

    // Back and Forward. Browsers without this keep the page and its numbers for a while.
    function onNavigate(event) {
      if (event.navigationType !== "traverse" || !event.cancelable || !event.destination.sameDocument) return;
      if (mayLeave()) onLeave();
      else event.preventDefault();
    }
    window.navigation?.addEventListener("navigate", onNavigate, { signal });

    return () => listening.abort();
  });

  // For a choice on the page itself, like another class.
  return () => {
    if (!unsaved) return true;
    if (!mayLeave()) return false;
    onLeave();
    return true;
  };
}

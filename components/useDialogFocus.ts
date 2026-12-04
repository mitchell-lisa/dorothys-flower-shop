"use client";

import { useEffect, type RefObject } from "react";

const SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])';

/** Moves focus into an open dialog and keeps Tab inside it. Restores focus on close. */
export function useDialogFocus(open: boolean, container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const root = container.current;
    if (!root) return;
    const previously = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const list = () => Array.from(root.querySelectorAll<HTMLElement>(SELECTOR));
    list()[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const nodes = list();
      if (!nodes.length) return;
      const head = nodes[0];
      const tail = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === head) {
        event.preventDefault();
        tail.focus();
      } else if (!event.shiftKey && document.activeElement === tail) {
        event.preventDefault();
        head.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previously?.focus();
    };
  }, [open, container]);
}

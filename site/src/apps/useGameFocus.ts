import { useEffect, useRef, type RefObject } from "react";

/**
 * Gives a game's canvas the keyboard whenever its window is the active one: when the
 * game starts, when the window is clicked anywhere (title bar included), picked on
 * the taskbar or restored. Lets go when another window (or the Start menu) takes over.
 */
export function useGameFocus(canvas: RefObject<HTMLCanvasElement | null>, active: boolean, ready: boolean) {
  const wanted = useRef(false);
  wanted.current = active && ready;

  useEffect(() => {
    if (active && ready) canvas.current?.focus();
    else canvas.current?.blur();
  }, [canvas, active, ready]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    // A click on the window's own frame moves focus to the page: take it back.
    const onBlur = () =>
      setTimeout(() => {
        if (wanted.current && document.activeElement === document.body) el.focus();
      });
    el.addEventListener("blur", onBlur);
    return () => el.removeEventListener("blur", onBlur);
  }, [canvas]);
}

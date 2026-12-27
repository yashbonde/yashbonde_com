import { useEffect, useLayoutEffect } from "react";

// Layout effects can't run on the server, where React would warn about them.
export const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

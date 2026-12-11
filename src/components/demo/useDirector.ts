"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

export class Cancelled extends Error {}

/**
 * Drives a scripted autoplay. `begin()` starts a new run and cancels any earlier one;
 * `sleep(ms, id)` waits (honouring pause and speed) and throws Cancelled once the run is stale.
 */
export function useDirector() {
  const runId = useRef(0);
  const pausedRef = useRef(false);
  const speedRef = useRef(1);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    pausedRef.current = !playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(
    () => () => {
      runId.current++;
    },
    []
  );

  const sleep = useCallback(async (ms: number, id: number) => {
    let left = ms;
    while (left > 0) {
      if (runId.current !== id) throw new Cancelled();
      const step = Math.min(40, left);
      await new Promise((r) => setTimeout(r, step));
      if (!pausedRef.current) left -= step * speedRef.current;
    }
    if (runId.current !== id) throw new Cancelled();
  }, []);

  const begin = useCallback(() => {
    setPlaying(true);
    return ++runId.current;
  }, []);

  const cancel = useCallback(() => {
    runId.current++;
  }, []);

  return { sleep, begin, cancel, playing, setPlaying, speed, setSpeed, speedRef };
}

/** Sets `started` once the element is at least 35% on screen. */
export function useStartWhenVisible(ref: RefObject<HTMLElement | null>) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (started || !ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, started]);
  return started;
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false
  );
}

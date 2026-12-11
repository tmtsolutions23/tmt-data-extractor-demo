"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const supportedNow = () => typeof window !== "undefined" && "speechSynthesis" in window;

let unlocked = false;
let lastCancel = 0;

/**
 * Browsers (iOS Safari especially) only allow speech that starts from a user gesture.
 * Call this inside a click/tap handler: it speaks a silent utterance so later, non-gesture
 * speech (autoplay lines, AI replies after a network wait) is allowed.
 */
export function unlockSpeech() {
  if (!supportedNow() || unlocked) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(u);
    unlocked = true;
  } catch {
    /* ignore */
  }
}

/** Browser text-to-speech with two distinct voices. Free: it runs on the visitor's device. */
export function useSpeech(defaultOn = true) {
  const supported = supportedNow();
  const [enabled, setEnabled] = useState(defaultOn && supported);
  const enabledRef = useRef(enabled);
  const voices = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voices.current = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supportedNow()) return;
    lastCancel = Date.now();
    window.speechSynthesis.cancel();
  }, []);

  const pause = useCallback(() => {
    if (supportedNow()) window.speechSynthesis.pause();
  }, []);

  const resume = useCallback(() => {
    if (supportedNow()) window.speechSynthesis.resume();
  }, []);

  /** Whether speech is currently on (reads live state, safe inside long-running loops). */
  const isOn = useCallback(() => supportedNow() && enabledRef.current, []);

  /** Speaks and resolves when done, or right away when speech is off or blocked. */
  const speak = useCallback(
    (text: string, who: "ai" | "caller") =>
      new Promise<void>((resolve) => {
        if (!supportedNow() || !enabledRef.current) return resolve();
        const synth = window.speechSynthesis;
        if (!voices.current.length) voices.current = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
        const list = voices.current;
        const u = new SpeechSynthesisUtterance(text);
        const preferred =
          who === "ai"
            ? list.find((v) => /samantha|aria|jenny|zira|google us english|female/i.test(v.name))
            : list.find((v) => /daniel|guy|david|alex|google uk english male|\bmale/i.test(v.name));
        const fallback = list.filter((v) => v !== preferred);
        u.voice = preferred ?? fallback[who === "ai" ? 0 : Math.min(1, fallback.length - 1)] ?? null;
        u.lang = u.voice?.lang ?? "en-US";
        u.rate = who === "ai" ? 1.04 : 1.0;
        u.pitch = who === "ai" ? 1.05 : 0.9;
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          resolve();
        };
        u.onend = done;
        u.onerror = done;
        // Safety net in case a browser never fires onend.
        const guard = setTimeout(done, Math.min(20000, 2500 + text.length * 90));
        const go = () => {
          synth.resume(); // Chrome can get stuck in a paused state
          synth.speak(u);
        };
        // Chrome drops an utterance queued right after cancel(); give it a beat.
        const sinceCancel = Date.now() - lastCancel;
        if (sinceCancel < 150) setTimeout(go, 150 - sinceCancel);
        else go();
      }),
    []
  );

  const toggle = useCallback(() => {
    // Called from a click, so this is the moment to unlock speech on mobile.
    unlockSpeech();
    setEnabled((e) => {
      const next = !e;
      enabledRef.current = next;
      if (!next) {
        lastCancel = Date.now();
        window.speechSynthesis?.cancel();
      }
      return next;
    });
  }, []);

  return { enabled, toggle, speak, stop, pause, resume, isOn, supported };
}

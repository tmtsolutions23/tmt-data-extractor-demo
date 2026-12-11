"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Browser text-to-speech with two distinct voices. Off by default; free (runs on the device). */
export function useSpeech() {
  const [enabled, setEnabled] = useState(false);
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voices.current = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  /** Speaks and resolves when done (or right away when sound is off). */
  const speak = useCallback(
    (text: string, who: "ai" | "caller") =>
      new Promise<void>((resolve) => {
        if (!supported || !enabled) return resolve();
        const u = new SpeechSynthesisUtterance(text);
        const list = voices.current;
        const preferred = who === "ai" ? list.find((v) => /female|samantha|aria|jenny|zira|google us english/i.test(v.name)) : list.find((v) => /male|daniel|guy|david|alex|google uk english male/i.test(v.name));
        u.voice = preferred ?? list[who === "ai" ? 0 : Math.min(1, list.length - 1)] ?? null;
        u.rate = who === "ai" ? 1.04 : 1.0;
        u.pitch = who === "ai" ? 1.05 : 0.9;
        const done = () => resolve();
        u.onend = done;
        u.onerror = done;
        setTimeout(done, 15000);
        window.speechSynthesis.speak(u);
      }),
    [enabled, supported]
  );

  const toggle = useCallback(() => {
    setEnabled((e) => {
      if (e) stop();
      return !e;
    });
  }, [stop]);

  return { enabled, toggle, speak, stop, supported };
}

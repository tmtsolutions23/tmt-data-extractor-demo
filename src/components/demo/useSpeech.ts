"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const supportedNow = () => typeof window !== "undefined" && "speechSynthesis" in window;

let unlocked = false;
let lastCancel = 0;
// Chrome can garbage-collect an utterance mid-speech (its onend then never fires); keep references.
const live = new Set<SpeechSynthesisUtterance>();

/**
 * Safari (and every browser on iPhone/iPad, which all use WebKit) wants speech "unlocked" inside a tap.
 * Chrome, Edge and other Chromium browsers don't need it, and a silent utterance can jam Chrome's queue.
 */
function needsUnlock() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const desktopSafari = /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  return ios || desktopSafari;
}

function englishVoices() {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  // Prefer voices installed on the device: Chrome's online "Google" voices can stall silently.
  const local = all.filter((v) => v.localService);
  return local.length ? local : all;
}

/**
 * Browsers (iOS Safari especially) only allow speech that starts from a user gesture.
 * Call this inside a click/tap handler: it speaks a silent utterance so later, non-gesture
 * speech (autoplay lines, AI replies after a network wait) is allowed.
 */
export function unlockSpeech() {
  if (!supportedNow() || unlocked || !needsUnlock()) return;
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
      voices.current = englishVoices();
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
    if (supportedNow() && window.speechSynthesis.paused) window.speechSynthesis.resume();
  }, []);

  /** Whether speech is currently on (reads live state, safe inside long-running loops). */
  const isOn = useCallback(() => supportedNow() && enabledRef.current, []);

  /** Speaks and resolves when done, or right away when speech is off or blocked. */
  const speak = useCallback(
    (text: string, who: "ai" | "caller") =>
      new Promise<void>((resolve) => {
        if (!supportedNow() || !enabledRef.current) return resolve();
        const synth = window.speechSynthesis;
        if (!voices.current.length) voices.current = englishVoices();
        const list = voices.current;
        const preferred =
          who === "ai"
            ? list.find((v) => /samantha|aria|jenny|zira|ava|allison|female/i.test(v.name)) ?? list.find((v) => /google us english/i.test(v.name))
            : list.find((v) => /daniel|guy|david|tom|fred|\bmale/i.test(v.name)) ?? list.find((v) => /google uk english male/i.test(v.name));
        const others = list.filter((v) => v !== preferred);
        const voice = preferred ?? others[who === "ai" ? 0 : Math.min(1, others.length - 1)] ?? null;

        let finished = false;
        let started = false;
        let retried = false;
        let retrying = false;
        let watchdog: ReturnType<typeof setTimeout> | undefined;
        const guard = setTimeout(() => done(), Math.min(20000, 3000 + text.length * 90));
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          clearTimeout(watchdog);
          resolve();
        };

        const attempt = () => {
          if (finished || !enabledRef.current) return done();
          const u = new SpeechSynthesisUtterance(text);
          if (voice) u.voice = voice;
          u.lang = voice?.lang ?? "en-US";
          u.rate = who === "ai" ? 1.04 : 1.0;
          u.pitch = who === "ai" ? 1.05 : 0.9;
          live.add(u);
          u.onstart = () => {
            started = true;
          };
          u.onend = () => {
            live.delete(u);
            done();
          };
          u.onerror = () => {
            live.delete(u);
            // Our watchdog's own cancel() also lands here; it retries, so don't finish then.
            if (!retrying) done();
          };
          if (synth.paused) synth.resume();
          synth.speak(u);
          // Chrome sometimes leaves its queue stuck so nothing ever starts: clear it and retry once.
          // Generous: the Mac's speech engine can take a couple of seconds to start its first line.
          watchdog = setTimeout(() => {
            if (started || finished) return;
            if (synth.speaking && !retried) {
              // The engine says it's busy (likely warming up): give it one more window before intervening.
              retried = true;
              watchdog = setTimeout(() => !started && !finished && done(), 4000);
              return;
            }
            if (!retried) {
              retried = true;
              retrying = true;
              lastCancel = Date.now();
              synth.cancel();
              setTimeout(() => {
                retrying = false;
                attempt();
              }, 180);
            } else {
              done();
            }
          }, 5000);
        };

        // Chrome drops an utterance queued right after cancel(); give it a beat.
        const sinceCancel = Date.now() - lastCancel;
        if (sinceCancel < 150) setTimeout(attempt, 150 - sinceCancel);
        else attempt();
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

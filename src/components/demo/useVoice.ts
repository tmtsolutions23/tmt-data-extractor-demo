"use client";

import { useCallback, useEffect, useRef } from "react";
import { unlockSpeech, useSpeech } from "./useSpeech";

/**
 * One shared <audio> element for the whole page. Mobile Safari only lets an element play
 * without a tap once it has played inside one, so we "unlock" this element on the first tap
 * and reuse it for every line.
 */
let player: HTMLAudioElement | null = null;
let audioUnlocked = false;

function getPlayer() {
  if (typeof window === "undefined") return null;
  if (!player) {
    player = new Audio();
    player.preload = "auto";
  }
  return player;
}

/** 50 ms of silence as a WAV data URI: built in code so no file has to be shipped. */
function silentWav() {
  const rate = 8000;
  const samples = 400;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true); // 8-bit
  text(36, "data");
  view.setUint32(40, samples, true);
  bytes.fill(128, 44); // 8-bit silence
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${btoa(bin)}`;
}

/** Call inside a click/tap handler so later lines (autoplay, AI replies) are allowed to play. */
export function unlockVoice() {
  unlockSpeech();
  const a = getPlayer();
  if (!a || audioUnlocked) return;
  try {
    a.src = silentWav();
    const p = a.play();
    audioUnlocked = true;
    p?.catch(() => {
      audioUnlocked = false;
    });
  } catch {
    /* ignore */
  }
}

/** Warm the browser cache for upcoming lines so playback starts instantly. */
export function prefetchVoice(urls: string[]) {
  for (const url of urls) {
    fetch(url, { priority: "low" } as RequestInit).catch(() => {});
  }
}

/**
 * Natural (recorded or AI-generated) voice playback, with the browser's built-in voice as a
 * fallback when the audio can't be loaded. Same interface as useSpeech, plus an audio source.
 */
export function useVoice(defaultOn = true) {
  const speech = useSpeech(defaultOn);
  const finishRef = useRef<(() => void) | null>(null);
  const isOnRef = useRef(speech.isOn);
  useEffect(() => {
    isOnRef.current = speech.isOn;
  }, [speech.isOn]);

  /** Stops the current line (if any) and resolves its promise. */
  const stopAudio = useCallback(() => {
    const a = player;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    finishRef.current?.();
  }, []);

  useEffect(() => stopAudio, [stopAudio]);

  const speak = useCallback(
    (text: string, who: "ai" | "caller", src?: string | null) =>
      new Promise<void>((resolve) => {
        finishRef.current?.();
        if (!isOnRef.current()) return resolve();
        const a = getPlayer();
        if (!src || !a) {
          void speech.speak(text, who).then(resolve);
          return;
        }

        let finished = false;
        let playing = false;
        const cleanup = () => {
          a.removeEventListener("ended", onEnded);
          a.removeEventListener("error", onError);
          a.removeEventListener("playing", onPlaying);
          clearTimeout(startGuard);
          clearTimeout(lengthGuard);
        };
        const done = () => {
          if (finished) return;
          finished = true;
          cleanup();
          if (finishRef.current === done) finishRef.current = null;
          resolve();
        };
        // The audio couldn't load (server down, network): use the browser's voice instead.
        const fallback = () => {
          if (finished) return;
          finished = true;
          cleanup();
          if (finishRef.current === done) finishRef.current = null;
          if (!isOnRef.current()) return resolve();
          void speech.speak(text, who).then(resolve);
        };
        const onEnded = () => done();
        const onError = () => fallback();
        const onPlaying = () => {
          playing = true;
        };
        // If nothing has started after a while, move on rather than hold the demo up.
        const startGuard = setTimeout(() => !playing && done(), 9000);
        // Upper bound on any single line, in case "ended" never fires.
        const lengthGuard = setTimeout(done, Math.min(30000, 9000 + text.length * 120));

        finishRef.current = done;
        a.addEventListener("ended", onEnded);
        a.addEventListener("error", onError);
        a.addEventListener("playing", onPlaying);
        a.src = src;
        a.play().catch((err: DOMException) => {
          // NotAllowedError: the browser wants a tap first. The browser voice would be blocked
          // too, so stay quiet and let the captions carry the line.
          if (err?.name === "NotAllowedError") done();
          else if (err?.name !== "AbortError") fallback();
        });
      }),
    [speech]
  );

  const stop = useCallback(() => {
    stopAudio();
    speech.stop();
  }, [speech, stopAudio]);

  const pause = useCallback(() => {
    if (player && finishRef.current && !player.paused) player.pause();
    speech.pause();
  }, [speech]);

  const resume = useCallback(() => {
    if (player && finishRef.current && player.paused && player.src) void player.play().catch(() => {});
    speech.resume();
  }, [speech]);

  const toggle = useCallback(() => {
    unlockVoice();
    if (speech.isOn()) stopAudio();
    speech.toggle();
  }, [speech, stopAudio]);

  return { enabled: speech.enabled, supported: true, toggle, speak, stop, pause, resume, isOn: speech.isOn };
}

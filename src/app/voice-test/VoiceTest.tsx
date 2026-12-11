"use client";

import { useEffect, useState } from "react";

type Row = { t: string; msg: string };

// Keep utterances referenced so the browser can't garbage-collect them mid-speech.
const keep: SpeechSynthesisUtterance[] = [];

function say(label: string, voice: SpeechSynthesisVoice | null, add: (msg: string) => void) {
  const s = window.speechSynthesis;
  add(`${label}: speak() · voice=${voice ? `${voice.name} (${voice.lang}, ${voice.localService ? "local" : "online"})` : "browser default"} · before: speaking=${s.speaking} pending=${s.pending} paused=${s.paused}`);
  const u = new SpeechSynthesisUtterance(`This is the ${label} test. Can you hear me?`);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  }
  const t0 = Date.now();
  u.onstart = () => add(`${label}: onstart after ${Date.now() - t0} ms`);
  u.onend = () => add(`${label}: onend after ${Date.now() - t0} ms`);
  u.onerror = (e) => add(`${label}: onerror "${e.error}" after ${Date.now() - t0} ms`);
  keep.push(u);
  s.speak(u);
  setTimeout(() => add(`${label}: +1.5 s · speaking=${s.speaking} pending=${s.pending} paused=${s.paused}`), 1500);
}

/** Hidden diagnostics for browser text-to-speech (used to debug the receptionist demo's voice). */
export default function VoiceTest() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [log, setLog] = useState<Row[]>([]);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [ua, setUa] = useState("");

  const add = (msg: string) => setLog((l) => [...l, { t: new Date().toISOString().slice(11, 23), msg }]);

  useEffect(() => {
    const ok = "speechSynthesis" in window;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    const t = setTimeout(() => {
      setSupported(ok);
      setUa(navigator.userAgent);
      if (ok) load();
    }, 0);
    if (ok) window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      clearTimeout(t);
      if (ok) window.speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);

  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const local = en.filter((v) => v.localService);
  const samantha = local.find((v) => /samantha/i.test(v.name)) ?? local[0] ?? null;
  const online = en.find((v) => !v.localService) ?? null;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10 text-slate-200">
      <h1 className="text-2xl font-bold">Voice test</h1>
      <p className="mt-2 text-sm text-slate-400">Diagnostics for the AI receptionist&apos;s voice. Turn your volume up, click each button, then send a screenshot of this page.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          ["Default voice", null],
          ["Mac voice", samantha],
          ["Online voice", online],
        ].map(([label, v]) => (
          <button
            key={label as string}
            type="button"
            disabled={!supported || (label !== "Default voice" && !v)}
            onClick={() => say(label as string, v as SpeechSynthesisVoice | null, add)}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-navy-950 disabled:opacity-40"
          >
            Test: {label as string}
          </button>
        ))}
        <button type="button" onClick={() => { window.speechSynthesis?.cancel(); add("cancel()"); }} className="rounded-lg border border-white/20 px-4 py-2 text-sm">
          Reset speech
        </button>
      </div>

      <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-[12.5px]">
        <div>supported: {String(supported)}</div>
        <div className="break-all">browser: {ua}</div>
        <div>voices: {voices.length} total · {en.length} English · {local.length} English on-device</div>
        <div>picked Mac voice: {samantha ? `${samantha.name} (${samantha.lang})` : "none"}</div>
      </section>

      <section className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-[12.5px]">
        <div className="mb-2 font-sans text-sm font-semibold">Events</div>
        {log.length === 0 ? <div className="text-slate-500">Click a test button…</div> : log.map((r, i) => <div key={i}>{r.t} · {r.msg}</div>)}
      </section>

      <details className="mt-4 text-[12px] text-slate-400">
        <summary className="cursor-pointer">All English voices ({en.length})</summary>
        <ul className="mt-2 font-mono">
          {en.map((v) => (
            <li key={v.voiceURI}>
              {v.name} · {v.lang} · {v.localService ? "local" : "online"}
              {v.default ? " · default" : ""}
            </li>
          ))}
        </ul>
      </details>
    </main>
  );
}

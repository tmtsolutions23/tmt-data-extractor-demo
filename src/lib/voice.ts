// Shared settings for the AI receptionist's natural voices (ElevenLabs via Vercel AI Gateway).

/** Scripted autoplay lines: generated once, then served from the CDN cache. */
export const SCRIPTED_VOICE_MODEL = "elevenlabs/eleven-multilingual-v2";
/** Live replies: the low-latency model. */
export const LIVE_VOICE_MODEL = "elevenlabs/eleven-flash-v2.5";

/** ElevenLabs premade voices per business: the receptionist and the scripted caller. */
export const VOICES: Record<string, { agent: string; caller: string }> = {
  dental: { agent: "EXAVITQu4vr4xnSDxMaL", caller: "cgSgspJ2msm6clMCkdW9" }, // Sarah · Jessica
  plumbing: { agent: "cjVigY5qzO86Huf0OWal", caller: "nPczCjzI2devNBz1zQrb" }, // Eric · Brian
  vet: { agent: "XrExE9yKIg1WjnnlVkGX", caller: "TX3LPaxmHKxFdv7VOQHJ" }, // Matilda · Liam
  auto: { agent: "FGY2WhTYpPnrIDTdsKH5", caller: "bIHbv24MWmeRgasZH58o" }, // Laura · Will
};

/** Short, stable hash of a line's text: part of the audio URL so edits bust the CDN cache. */
export function textHash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** URL of the natural-voice audio for a scripted line ("g" = the live-call greeting). */
export function lineAudioUrl(vertical: string, index: number | "g", text: string) {
  return `/api/voice?v=${vertical}&i=${index}&h=${textHash(text)}`;
}

import { NextRequest } from "next/server";
import { RECEPTION_VERTICALS } from "@/lib/receptionist-demos";
import { SCRIPTED_VOICE_MODEL, VOICES, textHash } from "@/lib/voice";
import { synthesize } from "@/lib/tts";

export const maxDuration = 30;

const ALLOWED = new Set(["v", "i", "h"]);

/**
 * Natural-voice audio for the receptionist's scripted lines. Only the site's own script can be
 * voiced (no free-form text), and responses are cached by the CDN for a year, so each line is
 * generated once.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  // Reject extra parameters so nobody can bypass the CDN cache with junk query strings.
  for (const key of params.keys()) if (!ALLOWED.has(key)) return notFound();

  const v = RECEPTION_VERTICALS[params.get("v") ?? ""];
  const voices = VOICES[params.get("v") ?? ""];
  if (!v || !voices) return notFound();

  const i = params.get("i");
  let text: string;
  let who: "ai" | "caller";
  if (i === "g") {
    text = v.greeting;
    who = "ai";
  } else {
    const line = v.script.lines[Number(i)];
    if (!line || !/^\d+$/.test(i ?? "")) return notFound();
    text = line.text;
    who = line.who;
  }
  if (params.get("h") !== textHash(text)) return notFound();

  const audio = await synthesize(text, who === "ai" ? voices.agent : voices.caller, SCRIPTED_VOICE_MODEL);
  if (!audio) {
    return new Response("Voice unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(new Uint8Array(audio), {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(audio.length),
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}

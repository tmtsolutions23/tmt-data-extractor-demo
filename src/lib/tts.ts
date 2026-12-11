import "server-only";
import { getVercelOidcToken } from "@vercel/oidc";

/**
 * Text-to-speech through Vercel AI Gateway. Authenticates with AI_GATEWAY_API_KEY when set,
 * otherwise with the deployment's Vercel OIDC token (no key needed on Vercel).
 * Returns MP3 bytes, or null on any failure (callers fall back gracefully).
 */
export async function synthesize(text: string, voice: string, model: string, timeoutMs = 15000): Promise<Buffer | null> {
  let token = process.env.AI_GATEWAY_API_KEY;
  if (!token) {
    try {
      token = await getVercelOidcToken();
    } catch {
      console.error("TTS: no AI Gateway credentials (AI_GATEWAY_API_KEY or Vercel OIDC)");
      return null;
    }
  }
  try {
    const res = await fetch("https://ai-gateway.vercel.sh/v4/ai/speech-model", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "ai-gateway-protocol-version": "0.0.1",
        "ai-speech-model-specification-version": "4",
        "ai-model-id": model,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, voice, outputFormat: "mp3" }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) {
      console.error("TTS failed", res.status, (await res.text()).slice(0, 300));
      return null;
    }
    const data = (await res.json()) as { audio?: string; warnings?: unknown[] };
    if (data.warnings?.length) console.warn("TTS warnings", JSON.stringify(data.warnings).slice(0, 300));
    return data.audio ? Buffer.from(data.audio, "base64") : null;
  } catch (err) {
    console.error("TTS error", err);
    return null;
  }
}

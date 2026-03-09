export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text?.trim()) {
      return new Response("Missing text", { status: 400 });
    }

    const apiKey = process.env.MURF_API_KEY;
    if (!apiKey) {
      return new Response("MURF_API_KEY not configured", { status: 500 });
    }

    const murfRes = await fetch("https://api.murf.ai/v1/speech/stream", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voiceId: "en-US-natalie", // Change to any Falcon-compatible voice from your Murf dashboard
        model: "FALCON",
        locale: "en-US",
        sampleRate: 24000,
        format: "PCM",
      }),
    });

    if (!murfRes.ok) {
      const errText = await murfRes.text();
      console.error("Murf API error:", murfRes.status, errText);
      return new Response(`Murf API error: ${murfRes.status}`, { status: 502 });
    }

    // Stream PCM audio back to the client
    return new Response(murfRes.body, {
      headers: {
        "Content-Type": "audio/pcm",
        "Cache-Control": "no-cache",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (err) {
    console.error("TTS route error:", err);
    return new Response("Internal error", { status: 500 });
  }
}

import { SYSTEM_PROMPT } from "./site-knowledge";

const FALLBACK_REPLY =
  "Sorry, I couldn't generate an answer. Please visit the site's Contact section (/#contact), call +91 80505 82288, or connect via LinkedIn (https://linkedin.com).";

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad Request" }, { status: 400 });
  }

  const token =
    body &&
    (typeof body["cf-turnstile-response"] === "string"
      ? body["cf-turnstile-response"]
      : body.turnstileToken);

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return Response.json({ error: "Missing security token" }, { status: 403 });
  }

  const expectedHostnames = new Set(
    (env.TURNSTILE_HOSTNAMES ?? "brittocj.com,www.brittocj.com")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );

  let result;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
        remoteip: request.headers.get("cf-connecting-ip") || "127.0.0.1",
      }),
    });
    if (!r.ok) throw new Error(`siteverify ${r.status}`);
    result = await r.json();
  } catch (err) {
    console.error("Turnstile siteverify request failed:", err);
    return Response.json(
      { error: `Turnstile siteverify request failed: ${err?.message || "network error"}` },
      { status: 403 },
    );
  }

  if (!result || typeof result !== "object") {
    return Response.json(
      { error: "Verification failed (no result returned)" },
      { status: 403 },
    );
  }
  if (result.success !== true) {
    return Response.json(
      { error: `Verification failed (invalid token: ${result.error || "unknown"})` },
      { status: 403 },
    );
  }
  if (result.action !== "chat") {
    return Response.json(
      { error: `Verification failed (wrong action: ${result.action || "none"})` },
      { status: 403 },
    );
  }
  if (!expectedHostnames.has(result.hostname)) {
    return Response.json(
      { error: `Verification failed (hostname not allowed: ${result.hostname || "unknown"})` },
      { status: 403 },
    );
  }

  // Support both messages array (from chat-widget.js) and single message string
  const chatHistory = Array.isArray(body.messages)
    ? body.messages.slice(-6)
    : typeof body.message === "string"
      ? [{ role: "user", content: body.message }]
      : [];

  if (chatHistory.length === 0) {
    return Response.json({ error: "Empty message" }, { status: 400 });
  }

  const latestUserMessage = String(
    chatHistory[chatHistory.length - 1]?.content ?? "",
  ).trim();

  if (!latestUserMessage) {
    return Response.json({ error: "Empty message" }, { status: 400 });
  }

  // Instant fast-path for simple greetings (avoids reasoning token variance)
  if (/^(hi|hello|hey|greetings|namaste)[!.,?]*$/i.test(latestUserMessage)) {
    return Response.json({
      reply:
        "Hello! I am Antony Britto C J's Site Assistant. I'd be happy to help you learn about his background in AI Solutions and Cloud Architecture, his multi-cloud expertise, featured projects, or his blog. How can I assist you today?",
    });
  }

  // Optional: Search website pages if SITE_SEARCH (AI Search) is bound
  let retrievedContext = "";
  if (env.SITE_SEARCH) {
    try {
      const searchResults = await env.SITE_SEARCH.search({
        query: latestUserMessage,
        max_num_results: 4,
        score_threshold: 0.4,
      });
      if (searchResults?.chunks?.length > 0) {
        retrievedContext = searchResults.chunks
          .map((c) => `Source (${c.metadata?.url || "Site"}):\n${c.text}`)
          .join("\n\n---\n\n");
      }
    } catch (e) {
      console.error("SITE_SEARCH error:", e);
    }
  }

  const systemContent = retrievedContext
    ? `${SYSTEM_PROMPT}\n\nADDITIONAL RETRIEVED SITE CONTENT\n${retrievedContext}`
    : SYSTEM_PROMPT;

  if (!env.AI) {
    return Response.json(
      { error: "AI binding missing in wrangler.toml" },
      { status: 500 },
    );
  }

  try {
    const out = await env.AI.run("@cf/zai-org/glm-4.7-flash", {
      messages: [{ role: "system", content: systemContent }, ...chatHistory],
      max_tokens: 2048,
      temperature: 0.2,
    });

    const reply = (
      out?.response ??
      out?.result?.response ??
      out?.choices?.[0]?.message?.content ??
      ""
    ).trim();

    if (!reply) {
      console.warn(
        "Empty AI reply payload:",
        JSON.stringify(out).slice(0, 500),
      );
      return Response.json({ reply: FALLBACK_REPLY });
    }

    return Response.json({ reply });
  } catch (err) {
    console.error("Workers AI error:", err);
    return Response.json({ reply: FALLBACK_REPLY });
  }
}

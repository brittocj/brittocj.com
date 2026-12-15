export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("Bad Request", { status: 400 });
  }

  const token =
    body &&
    (typeof body["cf-turnstile-response"] === "string"
      ? body["cf-turnstile-response"]
      : body.turnstileToken);

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return new Response("Forbidden", { status: 403 });
  }

  const expectedAction = "chat";
  const expectedHostnames = new Set(
    (env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );

  if (expectedHostnames.size === 0) {
    return new Response("Forbidden", { status: 403 });
  }

  let result;
  try {
    const r = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: token,
          remoteip: request.headers.get("cf-connecting-ip") || "127.0.0.1",
        }),
      },
    );
    if (!r.ok) throw new Error(`siteverify ${r.status}`);
    result = await r.json();
  } catch {
    return new Response("Forbidden", { status: 403 });
  }

  console.log("siteverify outcome:", JSON.stringify(result));

  if (
    !result ||
    result.success !== true ||
    result.action !== expectedAction ||
    !expectedHostnames.has(result.hostname)
  ) {
    return new Response("Forbidden", { status: 403 });
  }

  const { message } = body;

  // Runs natively on Cloudflare's GPUs using your free AI binding
  const out = await env.AI.run("@cf/zai-org/glm-4.7-flash", {
    messages: [
      {
        role: "system",
        content:
          "You are a helpful assistant for this website. Keep answers concise.",
      },
      { role: "user", content: message },
    ],
    max_tokens: 512,
  });

  console.log("AI raw:", JSON.stringify(out).slice(0, 400));

  const reply =
    out?.response ??
    out?.result?.response ??
    out?.choices?.[0]?.message?.content ??
    "";

  if (!reply) {
    return Response.json(
      {
        reply:
          "Sorry, I couldn't generate an answer. Please email info@g9clouds.com.",
      },
      { status: 200 },
    );
  }

  return Response.json({ reply });
}

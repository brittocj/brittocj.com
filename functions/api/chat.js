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
    (env.TURNSTILE_HOSTNAMES ?? "brittocj.com, www.brittocj.com, localhost")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );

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
    return Response.json(
      { error: "Turnstile verification error" },
      { status: 403 },
    );
  }

  console.log("siteverify outcome:", JSON.stringify(result));

  if (
    !result ||
    result.success !== true ||
    result.action !== "chat" ||
    !expectedHostnames.has(result.hostname)
  ) {
    return Response.json(
      { error: `Verification failed (${result?.hostname || "invalid token"})` },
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

  const latestUserMessage = chatHistory[chatHistory.length - 1].content;

  // Optional: Search your website pages if SITE_SEARCH (AI Search) is bound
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

  // Load the published knowledge base (llms.txt or SITE_KNOWLEDGE.md) from
  // the site (root-relative so it works from / and /blog/ subpages) so that
  // every answer can be grounded strictly in the published facts.
  let knowledgeBaseText = "";
  const knowledgeCandidates = ["https://www.brittocj.com/SITE_KNOWLEDGE.md"];
  try {
    knowledgeCandidates.push(new URL("/llms.txt", request.url).href);
  } catch (e) {
    // request.url unavailable; fall back to absolute URLs below
  }
  knowledgeCandidates.push("https://www.brittocj.com/llms.txt");
  knowledgeCandidates.push("https://brittocj.com/llms.txt");
  for (const candidate of knowledgeCandidates) {
    try {
      const kr = await fetch(candidate);
      if (kr.ok) {
        const text = await kr.text();
        if (text && text.trim()) {
          knowledgeBaseText = text;
          break;
        }
      }
    } catch (e) {
      // try the next candidate
    }
  }

  let systemPrompt = [
    "You are the official website assistant for Antony Britto C J's website (brittocj.com).",
    "Answer ONLY using facts explicitly provided in the knowledge base and retrieved content below.",
    "Never guess, invent, or assume any technology, role, certification, project, date, number, or any other fact that is not present in the provided content.",
    "If the question cannot be answered from the provided content, politely state that the information is not listed on the site.",
    "When the question is about a specific site section or content, direct the visitor to the relevant section anchor (e.g., /#projects or /#contact).",
    "Note that the site hides the raw email address behind email protection; direct users to the /#contact form, phone number, or LinkedIn profile instead.",
    "Do not invent consulting rates, availability windows, or unlisted projects.",
    "For conversational greetings and introductions (e.g., \"hi\", \"hello\", \"hey\", \"who are you?\"), respond warmly and concisely with a welcome that introduces the assistant as Antony Britto C J's Site Assistant and invites the visitor to ask about his AI Solutions and Cloud Architecture background, multi-cloud expertise, projects, or blog. Do not state any personal facts in the greeting response beyond what is in the knowledge base.",
    "Keep answers concise.",
  ].join(" ");

  const contextSections = [];
  if (knowledgeBaseText) {
    contextSections.push(
      "Published Knowledge Base (SITE_KNOWLEDGE.md / llms.txt):\n" +
        knowledgeBaseText,
    );
  }
  if (retrievedContext) {
    contextSections.push("Retrieved Website Content:\n" + retrievedContext);
  }
  if (contextSections.length > 0) {
    systemPrompt += "\n\n" + contextSections.join("\n\n---\n\n");
  }

  if (!env.AI) {
    return Response.json(
      { error: "AI binding missing in wrangler.toml" },
      { status: 500 },
    );
  }

  const out = await env.AI.run("@cf/zai-org/glm-4.7-flash", {
    messages: [{ role: "system", content: systemPrompt }, ...chatHistory],
    max_tokens: 512,
  });

  const reply =
    out?.response ??
    out?.result?.response ??
    out?.choices?.[0]?.message?.content ??
    "";

  if (!reply) {
    return Response.json({
      reply:
        "Sorry, I couldn't generate an answer. Please visit the site's Contact section (/#contact), call +91 80505 82288, or connect via LinkedIn (https://www.linkedin.com/in/brittocj).",
    });
  }

  return Response.json({ reply });
}

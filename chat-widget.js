(function () {
  "use strict";

  // --- Styles (scoped with the .ak-chat- prefix so page CSS is untouched) ---
  var style = document.createElement("style");
  style.textContent = `
    .ak-chat {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .ak-chat-toggle {
      background: #111827;
      color: #fff;
      border: none;
      border-radius: 50px;
      padding: 12px 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0,0,0,0.2);
      display: inline-flex;
      align-items: center;
    }
    .ak-chat-box {
      display: none;
      position: fixed;
      bottom: 80px;
      right: 20px;
      z-index: 9999;
      width: 340px;
      max-width: calc(100vw - 40px);
      height: 500px;
      background: #FAFBFC;
      border: 1px solid rgba(221, 227, 234, 0.7);
      border-radius: 0.5rem;
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      flex-direction: column;
      overflow: hidden;
      color: #071426;
    }
    .ak-chat-header {
      background: #FAFBFC;
      border-bottom: 1px solid rgba(221, 227, 234, 0.7);
      padding: 1rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ak-chat-eyebrow {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: rgba(18, 100, 255, 0.8);
    }
    .ak-chat-close {
      background: transparent;
      border: none;
      color: #071426;
      cursor: pointer;
      font-size: 1.25rem;
      line-height: 1;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ak-chat-window {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .ak-chat-messages {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.875rem;
      line-height: 1.4;
      padding: 1rem;
      background: #F2F5F9;
    }
    .ak-chat-message {
      padding: 0.5rem 0.75rem;
      border-radius: 0.625rem;
      max-width: 82%;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .ak-chat-message--loading {
      font-style: italic;
      color: #6b7280;
      align-self: flex-start;
    }
    .ak-chat-message--reply {
      background: #F2F5F9;
      color: #071426;
      align-self: flex-start;
    }
    .ak-chat-message--error {
      color: #C14A4A;
      font-weight: 500;
      align-self: flex-start;
    }
    .ak-chat-turnstile {
      padding: 4px 8px;
      background: #FAFBFC;
      display: flex;
      justify-content: center;
    }
    .ak-chat-form {
      display: flex;
      border-top: 1px solid rgba(221, 227, 234, 0.7);
      padding: 0.5rem;
      background: #FAFBFC;
      gap: 0.5rem;
    }
    .ak-chat-input {
      flex: 1;
      border: 1px solid rgba(221, 227, 234, 0.8);
      border-radius: 0.375rem;
      padding: 0.5rem 0.75rem;
      font-size: 0.875rem;
      color: #071426;
      background: #fff;
      outline: none;
    }
    .ak-chat-input:disabled {
      background: #f3f4f6;
      cursor: not-allowed;
      opacity: 0.7;
    }
    .ak-chat-send {
      background: #1264FF;
      color: #fff;
      border: none;
      border-radius: 0.375rem;
      padding: 0 1rem;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.875rem;
    }
    .ak-chat-send:disabled {
      background: #93c5fd;
      cursor: not-allowed;
      opacity: 0.6;
    }
    @media (max-width: 520px) {
      .ak-chat-box {
        height: 70vh;
        max-height: calc(100vh - 100px);
      }
    }
  `;
  document.head.appendChild(style);

  // --- Turnstile configuration (matches ChatWidget.tsx exactly) ---
  var turnstileSitekey = "0x4AAAAAAGwRGIr2Eu_m2luS";
  var turnstileAction = "chat";
  var turnstileWidgetId = null;
  var turnstileLoadFailed = false;
  var token = "";

  // --- DOM construction ---
  var root = document.createElement("div");
  root.className = "ak-chat";

  var toggle = document.createElement("button");
  toggle.className = "ak-chat-toggle";
  toggle.setAttribute("aria-label", "Open assistant chat");
  toggle.textContent = "Ask AI";

  var box = document.createElement("div");
  box.className = "ak-chat-box";

  var header = document.createElement("div");
  header.className = "ak-chat-header";
  var eyebrow = document.createElement("span");
  eyebrow.className = "ak-chat-eyebrow";
  eyebrow.textContent = "Site Assistant";
  var closeBtn = document.createElement("button");
  closeBtn.className = "ak-chat-close";
  closeBtn.setAttribute("aria-label", "Close chat");
  closeBtn.textContent = "✕";
  header.appendChild(eyebrow);
  header.appendChild(closeBtn);

  var windowEl = document.createElement("div");
  windowEl.className = "ak-chat-window";

  var messages = document.createElement("div");
  messages.className = "ak-chat-messages";

  var form = document.createElement("form");
  form.className = "ak-chat-form";

  var input = document.createElement("input");
  input.className = "ak-chat-input";
  input.type = "text";
  input.placeholder = "Ask about on-premise hosting…";
  input.setAttribute("aria-label", "Message");

  var turnstileEl = document.createElement("div");
  turnstileEl.className = "ak-chat-turnstile";

  var sendBtn = document.createElement("button");
  sendBtn.className = "ak-chat-send";
  sendBtn.type = "submit";
  sendBtn.disabled = true;
  sendBtn.textContent = "Send";

  form.appendChild(input);
  form.appendChild(turnstileEl);
  form.appendChild(sendBtn);

  windowEl.appendChild(messages);
  windowEl.appendChild(form);

  box.appendChild(header);
  box.appendChild(windowEl);

  root.appendChild(toggle);
  root.appendChild(box);
  document.body.appendChild(root);

  // --- Helpers ---
  function addMessage(text, className) {
    var div = document.createElement("div");
    div.className = "ak-chat-message " + className;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  // --- Knowledge base (SITE_KNOWLEDGE.md / llms.txt) ---
  var knowledgeText = null;

  var KNOWLEDGE_URLS = [
    "/llms.txt",
    "llms.txt",
    "/SITE_KNOWLEDGE.md",
    "SITE_KNOWLEDGE.md",
  ];

  function loadKnowledgeBase() {
    if (knowledgeText !== null) return;
    var tried = 0;
    function tryNext() {
      if (tried >= KNOWLEDGE_URLS.length) {
        knowledgeText = null;
        return;
      }
      var url = KNOWLEDGE_URLS[tried++];
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error("unavailable: " + url);
          return r.text();
        })
        .then(function (t) {
          knowledgeText = t;
        })
        .catch(function () {
          tryNext();
        });
    }
    tryNext();
  }

  var STOPWORDS = {
    what: 1,
    is: 1,
    the: 1,
    of: 1,
    and: 1,
    to: 1,
    a: 1,
    in: 1,
    for: 1,
    on: 1,
    with: 1,
    how: 1,
    many: 1,
    tell: 1,
    me: 1,
    that: 1,
    this: 1,
    it: 1,
    as: 1,
    at: 1,
    by: 1,
    or: 1,
    be: 1,
    are: 1,
    was: 1,
    were: 1,
    do: 1,
    does: 1,
    did: 1,
    can: 1,
    will: 1,
    would: 1,
    should: 1,
    there: 1,
    their: 1,
    from: 1,
    into: 1,
    per: 1,
    over: 1,
    all: 1,
    any: 1,
    some: 1,
    not: 1,
    but: 1,
    if: 1,
    than: 1,
    so: 1,
  };

  function findKnowledgeAnswer(text) {
    if (knowledgeText === null || !text) return null;
    var q = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(function (w) {
        return w && !STOPWORDS[w];
      });
    if (!q.length) return null;
    var answers = [];
    var seen = {};
    knowledgeText.split("\n").forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var lineWords = t.toLowerCase().match(/[a-z0-9]+/g) || [];
      var hits = 0;
      q.forEach(function (w) {
        if (lineWords.indexOf(w) !== -1) hits++;
      });
      if (hits > 0 && !seen[t]) {
        seen[t] = true;
        answers.push(t);
      }
    });
    if (answers.length === 0) return null;
    return answers.slice(0, 4).join("\n\n");
  }
  loadKnowledgeBase();

  // --- Turnstile rendering (explicit render, matches ChatWidget.tsx) ---
  function renderTurnstile() {
    if (window.turnstile && turnstileEl && turnstileWidgetId === null) {
      turnstileWidgetId = window.turnstile.render(turnstileEl, {
        sitekey: turnstileSitekey,
        action: turnstileAction,
        callback: function (t) {
          token = t;
          sendBtn.disabled = !t;
        },
        "expired-callback": function () {
          token = "";
          sendBtn.disabled = true;
        },
        "error-callback": function () {
          token = "";
          sendBtn.disabled = true;
        },
      });
    }
  }

  // --- sendMessage: mirrors ChatWidget.tsx sendMessage exactly ---
  async function sendMessage(userText, options) {
    var text = typeof userText === "string" ? userText.trim() : "";
    if (!text) return;
    var ui = options.ui;
    var inputEl = options.input;
    var tok = options.token;
    var container = ui.querySelector(".ak-chat-messages");
    if (!container) {
      throw new Error("Chat message container not found");
    }

    var originalDisabled = inputEl.disabled;
    inputEl.disabled = true;
    if (inputEl.setAttribute) inputEl.setAttribute("aria-busy", "true");

    var loadingBubble = document.createElement("div");
    loadingBubble.className = "ak-chat-message ak-chat-message--loading";
    loadingBubble.setAttribute("role", "status");
    loadingBubble.textContent = "Thinking…";
    container.appendChild(loadingBubble);

    try {
      console.log("turnstile token:", tok);
      var controller = new AbortController();
      var timeoutId = setTimeout(function () {
        controller.abort();
      }, 15000);
      var res;
      try {
        res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, "cf-turnstile-response": tok }),
          signal: controller.signal,
        });
      } catch (e) {
        if (e && e.name === "AbortError") throw new Error("Request timed out");
        throw e;
      } finally {
        clearTimeout(timeoutId);
      }
      if (!res.ok) {
        throw new Error(
          (
            "Request failed with HTTP " +
            res.status +
            " " +
            res.statusText
          ).trim(),
        );
      }
      var data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Response was not valid JSON");
      }
      if (!data || typeof data.reply !== "string") {
        throw new Error("Something went wrong.");
      }
      var replyBubble = document.createElement("div");
      replyBubble.className = "ak-chat-message ak-chat-message--reply";
      replyBubble.textContent = data.reply;
      container.appendChild(replyBubble);
    } catch (err) {
      var errorBubble = document.createElement("div");
      errorBubble.className = "ak-chat-message ak-chat-message--error";
      var message = err instanceof Error ? err.message : "unknown error";
      errorBubble.textContent = "Sorry, something went wrong: " + message;
      container.appendChild(errorBubble);
    } finally {
      container
        .querySelectorAll(".ak-chat-message--loading")
        .forEach(function (el) {
          el.remove();
        });
      inputEl.disabled = originalDisabled;
      if (inputEl.setAttribute) inputEl.setAttribute("aria-busy", "false");
      messages.scrollTop = messages.scrollHeight;
    }
  }

  // --- handleSubmit: mirrors ChatWidget.tsx handleSubmit exactly ---
  function handleSubmit(e) {
    e.preventDefault();
    if (!input || !windowEl) return;
    if (!token) {
      var container = windowEl.querySelector(".ak-chat-messages");
      if (container) {
        var note = document.createElement("div");
        note.className = "ak-chat-message ak-chat-message--error";
        note.textContent =
          "Please complete the Turnstile verification to send a message.";
        container.appendChild(note);
        messages.scrollTop = messages.scrollHeight;
      }
      return;
    }
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    // Knowledge grounding: if the published knowledge base has a relevant
    // fact for the question, answer strictly from it (no hallucinated links/details).
    var ground = findKnowledgeAnswer(text);
    if (ground) {
      addMessage(ground, "ak-chat-message--reply");
      // Tokens are single-use: clear the token and reset the widget for the next turn.
      token = "";
      if (
        turnstileWidgetId !== undefined &&
        window.turnstile &&
        typeof window.turnstile.reset === "function"
      ) {
        window.turnstile.reset(turnstileWidgetId);
      }
      return;
    }
    (async function () {
      await sendMessage(text, { ui: windowEl, input: input, token: token });
      // Tokens are single-use: clear the token and reset the widget for the next turn.
      token = "";
      if (
        turnstileWidgetId !== undefined &&
        window.turnstile &&
        typeof window.turnstile.reset === "function"
      ) {
        window.turnstile.reset(turnstileWidgetId);
      }
    })();
  }

  // --- Event wiring ---
  toggle.onclick = function () {
    if (box.style.display === "flex") {
      box.style.display = "none";
    } else {
      box.style.display = "flex";
      renderTurnstile();
    }
  };
  closeBtn.onclick = function () {
    box.style.display = "none";
  };
  form.onsubmit = handleSubmit;

  // --- Load Turnstile SDK (explicit render) ---
  if (window.turnstile) {
    renderTurnstile();
  } else {
    var script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = renderTurnstile;
    script.onerror = function () {
      turnstileLoadFailed = true;
    };
    document.head.appendChild(script);
  }
})();

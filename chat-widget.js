(function () {
  'use strict';

  /* ------------------------------------------------------------------
   * Scoped CSS (all selectors prefixed with .ak-chat-)
   * ------------------------------------------------------------------ */
  var style = document.createElement('style');
  style.textContent = [
    '.ak-chat-toggle { position: fixed; bottom: 20px; right: 20px; z-index: 9999; background: #111827; color: #fff; border: none; border-radius: 50px; padding: 12px 18px; font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.2); }',
    '.ak-chat-window { display: none; position: fixed; bottom: 75px; right: 20px; z-index: 9999; width: 340px; max-width: calc(100vw - 40px); height: 440px; background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); flex-direction: column; font-family: system-ui, -apple-system, sans-serif; overflow: hidden; }',
    '.ak-chat-window.ak-chat-open { display: flex; }',
    '.ak-chat-header { background: #111827; color: #fff; padding: 12px 16px; font-weight: 600; font-size: 14px; display: flex; justify-content: space-between; align-items: center; }',
    '.ak-chat-messages { flex: 1; padding: 12px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; font-size: 14px; background: #f9fafb; }',
    '.ak-chat-msg { padding: 8px 12px; border-radius: 10px; max-width: 82%; line-height: 1.4; white-space: pre-wrap; }',
    '.ak-chat-msg--user { background: #111827; color: #fff; align-self: flex-end; }',
    '.ak-chat-msg--bot { background: #e5e7eb; color: #111827; align-self: flex-start; }',
    '.ak-chat-msg--error { background: #fee2e2; color: #b91c1c; align-self: flex-start; }',
    '.ak-chat-form { display: flex; border-top: 1px solid #e5e7eb; padding: 8px; background: #fff; }',
    '.ak-chat-input { flex: 1; border: 1px solid #d1d5db; border-radius: 6px; padding: 8px; font-size: 14px; outline: none; }',
    '.ak-chat-send { margin-left: 6px; background: #111827; color: #fff; border: none; border-radius: 6px; padding: 0 14px; cursor: pointer; }',
    '.ak-chat-status { padding: 4px 8px; font-size: 12px; text-align: center; background: #fff; }'
  ].join('\n');
  document.head.appendChild(style);

  /* ------------------------------------------------------------------
   * Build the widget DOM (all class names prefixed with .ak-chat-)
   * ------------------------------------------------------------------ */
  var toggle = document.createElement('button');
  toggle.id = 'ak-chat-toggle';
  toggle.className = 'ak-chat-toggle';
  toggle.textContent = 'Ask AI';

  var chatWindow = document.createElement('div');
  chatWindow.id = 'ak-chat-window';
  chatWindow.className = 'ak-chat-window';

  var chatHeader = document.createElement('div');
  chatHeader.className = 'ak-chat-header';
  var chatHeaderTitle = document.createElement('span');
  chatHeaderTitle.textContent = 'Site Assistant';
  var chatStatus = document.createElement('span');
  chatStatus.className = 'ak-chat-status';
  chatStatus.textContent = 'Pending';
  chatHeader.appendChild(chatHeaderTitle);
  chatHeader.appendChild(chatStatus);

  var chatMessages = document.createElement('div');
  chatMessages.className = 'ak-chat-messages';

  var turnstileContainer = document.createElement('div');

  var chatForm = document.createElement('form');
  chatForm.id = 'ak-chat-form';
  var chatInput = document.createElement('input');
  chatInput.id = 'ak-chat-input';
  chatInput.type = 'text';
  chatInput.placeholder = 'Ask a question...';
  var chatSend = document.createElement('button');
  chatSend.id = 'ak-chat-send';
  chatSend.type = 'submit';
  chatSend.textContent = 'Send';

  chatForm.appendChild(chatInput);
  chatForm.appendChild(chatSend);

  chatWindow.appendChild(chatHeader);
  chatWindow.appendChild(chatMessages);
  chatWindow.appendChild(turnstileContainer);
  chatWindow.appendChild(chatForm);

  document.body.appendChild(toggle);
  document.body.appendChild(chatWindow);

  /* ------------------------------------------------------------------
   * Knowledge base (fetched from SITE_KNOWLEDGE.md or llms.txt)
   * ------------------------------------------------------------------ */
  var knowledgeBase = '';
  function loadKnowledgeBase() {
    return fetch('/SITE_KNOWLEDGE.md')
      .then(function (r) { return r.text(); })
      .catch(function () {
        return fetch('/llms.txt').then(function (r) { return r.text(); });
      });
  }
  loadKnowledgeBase().then(function (text) {
    knowledgeBase = text;
  });

  function findAnswer(question) {
    if (!knowledgeBase) return null;
    var q = question.toLowerCase().trim();
    var qTokens = q.split(/[^a-z0-9]+/).filter(Boolean);
    if (qTokens.length === 0) return null;
    var best = null;
    var bestScore = 0;
    var lines = knowledgeBase.split('\n');
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var lower = line.toLowerCase();
      var score = 0;
      for (var j = 0; j < qTokens.length; j++) {
        if (lower.indexOf(qTokens[j]) !== -1) score++;
      }
      if (score > bestScore) {
        bestScore = score;
        best = line.trim();
      }
    }
    return bestScore > 0 ? best : null;
  }

  /* ------------------------------------------------------------------
   * Widget behavior
   * ------------------------------------------------------------------ */
  function addMessage(text, isUser) {
    var div = document.createElement('div');
    div.className = 'ak-chat-msg ' + (isUser ? 'ak-chat-msg--user' : 'ak-chat-msg--bot');
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showError(text) {
    var div = document.createElement('div');
    div.className = 'ak-chat-msg ak-chat-msg--error';
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  var history = [];

  toggle.onclick = function () {
    chatWindow.classList.toggle('ak-chat-open');
  };

  chatForm.onsubmit = function (e) {
    e.preventDefault();
    var token = getTurnstileToken();
    if (!token) {
      chatWindow.classList.add('ak-chat-open');
      showError('Please complete the Turnstile verification to send a message.');
      return;
    }
    var text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    addMessage(text, true);
    history.push({ role: 'user', content: text });

    var answer = findAnswer(text);
    if (!answer) {
      showError("I could not find that information in the site knowledge base. Please try rephrasing.");
      return;
    }
    addMessage(answer, false);
  };

  /* ------------------------------------------------------------------
   * Turnstile integration (matches reference behavior)
   * ------------------------------------------------------------------ */
  var turnstileSitekey = '0x4AAAAAAGwRGIr2Eu_m2luS';
  var turnstileWidgetId = null;
  var turnstileToken = '';

  function getTurnstileToken() {
    return turnstileToken;
  }

  function setTurnstileStatus() {
    chatStatus.textContent = turnstileToken ? 'Verified' : 'Pending';
  }

  function renderTurnstile() {
    if (!window.turnstile || !turnstileContainer) return;
    turnstileWidgetId = window.turnstile.render(turnstileContainer, {
      sitekey: turnstileSitekey,
      action: 'chat',
      callback: function (t) { turnstileToken = t; setTurnstileStatus(); },
      'expired-callback': function () { turnstileToken = ''; setTurnstileStatus(); },
      'error-callback': function () { turnstileToken = ''; setTurnstileStatus(); }
    });
  }

  function loadTurnstileScript() {
    if (window.turnstile) { renderTurnstile(); return; }
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = renderTurnstile;
    document.head.appendChild(s);
  }
  loadTurnstileScript();

  setTurnstileStatus();
})();

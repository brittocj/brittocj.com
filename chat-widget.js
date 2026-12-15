(function () {
  'use strict';

  var style = document.createElement('style');
  style.textContent = `
  #ai-chat-btn {
    position: fixed; bottom: 20px; right: 20px; z-index: 9999;
    background: #111827; color: #fff; border: none; border-radius: 50px;
    padding: 12px 18px; font-size: 14px; font-weight: 600; cursor: pointer;
    box-shadow: 0 4px 14px rgba(0,0,0,0.2);
  }
  #ai-chat-box {
    display: none; position: fixed; bottom: 75px; right: 20px; z-index: 9999;
    width: 340px; max-width: calc(100vw - 40px); height: 470px;
    background: #fff; border: 1px solid #e5e7eb; border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15); flex-direction: column;
    font-family: system-ui, -apple-system, sans-serif; overflow: hidden;
  }
  #ai-chat-header {
    background: #111827; color: #fff; padding: 12px 16px;
    font-weight: 600; font-size: 14px; display: flex; justify-content: space-between;
  }
  #ai-chat-messages {
    flex: 1; padding: 12px; overflow-y: auto; display: flex;
    flex-direction: column; gap: 8px; font-size: 14px; background: #f9fafb;
  }
  .ai-msg { padding: 8px 12px; border-radius: 10px; max-width: 82%; line-height: 1.4; white-space: pre-wrap; }
  .ai-user { background: #111827; color: #fff; align-self: flex-end; }
  .ai-bot { background: #e5e7eb; color: #111827; align-self: flex-start; }
  #ai-turnstile-wrap { padding: 4px 8px 0; background: #fff; display: flex; justify-content: center; }
  #ai-turnstile-status { padding: 4px 8px 0; background: #fff; font-size: 12px; text-align: center; }
  #ai-chat-form { display: flex; border-top: 1px solid #e5e7eb; padding: 8px; background: #fff; }
  #ai-chat-input { flex: 1; border: 1px solid #d1d5db; border-radius: 6px; padding: 8px; font-size: 14px; outline: none; }
  #ai-chat-send { margin-left: 6px; background: #111827; color: #fff; border: none; border-radius: 6px; padding: 0 14px; cursor: pointer; }
  `;
  document.head.appendChild(style);

  var turnstileLoader = document.createElement('script');
  turnstileLoader.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  turnstileLoader.async = true;
  turnstileLoader.defer = true;
  document.head.appendChild(turnstileLoader);

  var chatBtn = document.createElement('button');
  chatBtn.id = 'ai-chat-btn';
  chatBtn.textContent = 'Ask AI';

  var chatBox = document.createElement('div');
  chatBox.id = 'ai-chat-box';

  var chatHeader = document.createElement('div');
  chatHeader.id = 'ai-chat-header';
  chatHeader.innerHTML = '<span>Site Assistant</span><span id="ai-chat-close" style="cursor:pointer;">✕</span>';

  var chatMessages = document.createElement('div');
  chatMessages.id = 'ai-chat-messages';
  var botMsg = document.createElement('div');
  botMsg.className = 'ai-msg ai-bot';
  botMsg.textContent = 'Hi! How can I help you today?';
  chatMessages.appendChild(botMsg);

  var turnstileWrap = document.createElement('div');
  turnstileWrap.id = 'ai-turnstile-wrap';

  var turnstileStatus = document.createElement('div');
  turnstileStatus.id = 'ai-turnstile-status';
  turnstileStatus.textContent = 'Pending';

  var chatForm = document.createElement('form');
  chatForm.id = 'ai-chat-form';
  var chatInput = document.createElement('input');
  chatInput.id = 'ai-chat-input';
  chatInput.type = 'text';
  chatInput.placeholder = 'Type a message...';
  chatInput.required = true;
  var chatSend = document.createElement('button');
  chatSend.id = 'ai-chat-send';
  chatSend.type = 'submit';
  chatSend.textContent = 'Send';
  chatForm.appendChild(chatInput);
  chatForm.appendChild(chatSend);

  chatBox.appendChild(chatHeader);
  chatBox.appendChild(chatMessages);
  chatBox.appendChild(turnstileWrap);
  chatBox.appendChild(turnstileStatus);
  chatBox.appendChild(chatForm);

  document.body.appendChild(chatBtn);
  document.body.appendChild(chatBox);

  var chatClose = document.getElementById('ai-chat-close');
  var chatFormEl = document.getElementById('ai-chat-form');
  var chatInputEl = document.getElementById('ai-chat-input');
  var chatMessagesEl = document.getElementById('ai-chat-messages');
  var history = [];
  var STORAGE_KEY = 'ai-chat-history';

  function loadHistory() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {}
  }

  var turnstileSitekey = '0x4AAAAAAGwl-ZgL-Axh0nz9';
  var turnstileWidgetId = null;

  function renderTurnstile() {
    if (window.turnstile && turnstileWrap && turnstileWidgetId === null) {
      turnstileWidgetId = turnstile.render(turnstileWrap, {
        sitekey: turnstileSitekey
      });
    }
  }

  chatBtn.onclick = function () {
    if (chatBox.style.display === 'flex') {
      chatBox.style.display = 'none';
    } else {
      chatBox.style.display = 'flex';
      renderTurnstile();
    }
  };
  chatClose.onclick = function () {
    chatBox.style.display = 'none';
  };

  function addMessage(text, isUser) {
    var div = document.createElement('div');
    div.className = 'ai-msg ' + (isUser ? 'ai-user' : 'ai-bot');
    div.textContent = text;
    chatMessagesEl.appendChild(div);
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    return div;
  }

  history = loadHistory();
  history.forEach(function (msg) {
    addMessage(msg.content, msg.role === 'user');
  });

  chatFormEl.onsubmit = async function (e) {
    e.preventDefault();
    var text = chatInputEl.value.trim();
    if (!text) return;

    var tokenInput = document.querySelector('[name="cf-turnstile-response"]');
    var turnstileToken = tokenInput ? tokenInput.value : '';

    if (!turnstileToken) {
      chatBox.style.display = 'flex';
      renderTurnstile();
      addMessage('Please wait a moment for security verification to finish.', false);
      return;
    }

    turnstileStatus.textContent = 'Verified';

    addMessage(text, true);
    history.push({ role: 'user', content: text });
    chatInputEl.value = '';
    var loadingDiv = addMessage('Thinking...', false);

    try {
      var res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, turnstileToken })
      });
      var data = await res.json();
      var reply = data.reply || data.error || 'Something went wrong.';
      loadingDiv.textContent = reply;
      history.push({ role: 'assistant', content: reply });
    } catch {
      loadingDiv.textContent = 'Network error. Please try again.';
    } finally {
      if (window.turnstile) {
        window.turnstile.reset();
      }
    }
    saveHistory();
  };
})();

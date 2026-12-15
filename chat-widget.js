(function () {
  'use strict';

  // --- Styles ---
  const style = document.createElement('style');
  style.textContent = `
    .ak-chat-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: system-ui, -apple-system, sans-serif;
    }

    .ak-chat-btn {
      background: #111827;
      color: #fff;
      border: none;
      border-radius: 50px;
      padding: 12px 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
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
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
      flex-direction: column;
      overflow: hidden;
    }

    .ak-chat-header {
      background: #111827;
      color: #fff;
      padding: 12px 16px;
      font-weight: 600;
      font-size: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .ak-chat-messages {
      flex: 1;
      padding: 12px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 14px;
      background: #f9fafb;
    }

    .ak-chat-message {
      padding: 8px 12px;
      border-radius: 10px;
      max-width: 82%;
      line-height: 1.4;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .ak-chat-message--user {
      background: #111827;
      color: #fff;
      align-self: flex-end;
    }

    .ak-chat-message--bot {
      background: #e5e7eb;
      color: #111827;
      align-self: flex-start;
    }

    .ak-chat-message--loading {
      font-style: italic;
      color: #6b7280;
    }

    .ak-chat-message--error {
      color: #dc2626;
      font-weight: 500;
    }

    .ak-chat-turnstile-wrap {
      padding: 4px 8px;
      background: #fff;
      display: flex;
      justify-content: center;
    }

    .ak-chat-turnstile-status {
      padding: 4px 8px;
      background: #fff;
      font-size: 12px;
      text-align: center;
    }

    .ak-chat-form {
      display: flex;
      border-top: 1px solid #e5e7eb;
      padding: 8px;
      background: #fff;
    }

    .ak-chat-input {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      padding: 8px;
      font-size: 14px;
      outline: none;
    }

    .ak-chat-input:disabled {
      background: #f3f4f6;
      cursor: not-allowed;
    }

    .ak-chat-send {
      margin-left: 6px;
      background: #111827;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 0 14px;
      cursor: pointer;
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);

  // --- Initialization ---

  const turnstileSitekey = '0x4AAAAAAGwl-ZgL-Axh0nz9';
  let turnstileWidgetId = null;

  // Create elements
  const chatBtn = document.createElement('button');
  chatBtn.className = 'ak-chat-btn';
  chatBtn.textContent = 'Ask AI';

  const chatBox = document.createElement('div');
  chatBox.className = 'ak-chat-box';

  const chatHeader = document.createElement('div');
  chatHeader.className = 'ak-chat-header';
  chatHeader.innerHTML = `<span>Site Assistant</span><span id="ak-chat-close" style="cursor:pointer;">✕</span>`;

  const chatMessages = document.createElement('div');
  chatMessages.className = 'ak-chat-messages';

  const botMsg = document.createElement('div');
  botMsg.className = 'ak-chat-message ak-chat-message--bot';
  botMsg.textContent = 'Hi! How can I help you today?';
  chatMessages.appendChild(botMsg);

  const turnstileWrap = document.createElement('div');
  turnstileWrap.className = 'ak-chat-turnstile-wrap';

  const turnstileStatus = document.createElement('div');
  turnstillStatus.className = 'ak-chat-turnstile-status';
  turnstillStatus.textContent = 'Pending';

  const chatForm = document.createElement('form');
  chatForm.className = 'ak-chat-form';

  const chatInput = document.createElement('input');
  chatInput.className = 'ak-chat-input';
  chatInput.type = 'text';
  chatInput.placeholder = 'Ask about on-premise hosting...';
  chatInput.required = true;

  const chatSend = document.createElement('button');
  chatSend.className = 'ak-chat-send';
  chatSend.type = 'submit';
  chatSend.textContent = 'Send';

  chatForm.appendChild(chatInput);
  chatForm.appendChild(chatSend);

  chatBox.appendChild(chatHeader);
  chatBox.appendChild(chatMessages);
  chatBox.appendChild(turnstileWrap);
  chatBox.appendChild(turnstillStatus);
  chatBox.appendChild(chatForm);

  const chatContainer = document.createElement('div');
  chatContainer.className = 'ak-chat-container';
  chatContainer.appendChild(chatBtn);
  chatContainer.appendChild(chatBox);
  document.body.appendChild(chatContainer);

  // --- Logic ---

  const history = [];
  const STORAGE_KEY = 'ak-chat-history';

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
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

  function renderTurnstile() {
    if (window.turnstile && turnstileWrap && turnstileWidgetId === null) {
      turnstillStatus.textContent = 'Verifying...';
      turnstileWidgetId = window.turnstile.render(turnstillStatus.parentElement, {
        sitekey: turnstileSitekey,
        action: 'chat',
        callback: (token) => {
          turnstillStatus.textContent = 'Verified';
        },
        'expired-callback': () => {
          turnstillStatus.textContent = 'Expired';
        },
        'error-callback': () => {
          turnstillStatus.textContent = 'Error';
        }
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

  document.getElementById('ak-chat-close').onclick = function () {
    chatBox.style.display = 'none';
  };

  function addMessage(text, isUser) {
    const div = document.createElement('div');
    div.className = 'ak-chat-message ' + (isUser ? 'ak-chat-message--user' : 'ak-chat-message--bot');
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return div;
  }

  history = loadHistory();
  history.forEach(function (msg) {
    addMessage(msg.content, msg.role === 'user');
  });

  chatForm.onsubmit = async function (e) {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    const turnstileToken = document.querySelector('[name="cf-turnstile-response"]')?.value;

    if (!turnstileToken) {
      chatBox.style.display = 'flex';
      renderTurnstile();
      addMessage('Please complete the Turnstile verification to send a message.', false);
      return;
    }

    chatInput.disabled = true;
    addMessage(text, true);
    history.push({ role: 'user', content: text });
    chatInput.value = '';
    
    const loadingDiv = addMessage('Thinking...', false);
    loadingDiv.classList.add('ak-chat-message--loading');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: history, 
          'cf-turnstile-response': turnstileToken 
        })
      });
      
      const data = await res.json();
      const reply = data.reply || data.error || 'Something went wrong.';
      
      loadingDiv.textContent = reply;
      history.push({ role: 'assistant', content: reply });
    } catch (err) {
      loadingDiv.textContent = 'Network error. Please try again.';
      loadingDiv.classList.add('ak-chat-message--error');
    } finally {
      chatInput.disabled = false;
      if (window.turnstile && turnstileWidgetId !== undefined) {
        window.turnstile.reset(turnstileWidgetId);
      }
      saveHistory();
    }
  };

  // Load Turnstile script
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
})();

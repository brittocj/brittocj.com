(function () {
  var key = 'blog-contact-flag-dismissed-until';
  var flag = document.getElementById('blogContactFlag');
  var closeBtn = document.getElementById('blogContactFlagClose');
  var form = document.getElementById('blogContactFlagForm');
  var msgInput = document.getElementById('blogContactFlagMsg');
  var sendBtn = document.getElementById('blogContactFlagSend');
  if (!flag) return;
  var now = Date.now();
  var until = parseInt(localStorage.getItem(key) || '0', 10);
  if (now < until) return;
  setTimeout(function () { flag.hidden = false; }, 3000);
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      flag.hidden = true;
      localStorage.setItem(key, String(now + 7 * 24 * 60 * 60 * 1000));
    });
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var body = (msgInput && msgInput.value) ? msgInput.value.trim() : '';
      if (!body) return;
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'Sending...'; }

      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 120000);

      fetch('https://formsubmit.co/ajax/e91a6b67557e276576cf2b7d588d8fec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ message: body, _captcha: 'false', _subject: 'Blog contact flag' }),
        signal: controller.signal,
        keepalive: true,
      }).then(function (res) { return res.json(); }).then(function (data) {
        clearTimeout(timer);
        if (!data || data.success === false) throw new Error('send failed');
        if (msgInput) msgInput.value = '';
        if (sendBtn) sendBtn.textContent = 'Sent';
        setTimeout(function () {
          flag.hidden = true;
          localStorage.setItem(key, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
        }, 1200);
      }).catch(function (err) {
        clearTimeout(timer);
        console.error('Contact flag error:', err);
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Delayed'; setTimeout(function () { sendBtn.textContent = 'Send'; }, 3000); }
      });
    });
  }
})();

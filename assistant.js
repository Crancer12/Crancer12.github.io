(() => {
  if (typeof translatePage === 'function') translatePage();
  const t = key => typeof translateText === 'function' ? translateText(key) : key;
  const form = document.getElementById('assistant-form');
  if (!form) return;

  const input = document.getElementById('assistant-input');
  const messagesElement = document.getElementById('assistant-messages');
  const sendButton = document.getElementById('assistant-send');
  const newChatButton = document.getElementById('assistant-new-chat');
  const status = document.getElementById('assistant-status');
  const greeting = t('Hi! I can answer questions, explain things, brainstorm, or help you explore this site.');
  let conversation = [];

  function addMessage(text, sender) {
    const message = document.createElement('div');
    message.className = `assistant-message assistant-message-${sender}`;
    message.textContent = text;
    messagesElement.appendChild(message);
    messagesElement.scrollTop = messagesElement.scrollHeight;
    return message;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text || sendButton.disabled) return;

    conversation.push({ role: 'user', content: text });
    conversation = conversation.slice(-14);
    addMessage(text, 'user');
    input.value = '';
    sendButton.disabled = true;
    status.textContent = t('Thinking…');
    const pendingMessage = addMessage(t('Thinking…'), 'bot');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation })
      });
      const responseText = await response.text();
      let data = null;
      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch {
        data = null;
      }
      if (!data) {
        if ([404, 405, 501].includes(response.status)) {
          throw new Error(t('The chat endpoint is unavailable. Start the site with its Node server (npm start), then reload this page.'));
        }
        throw new Error(t('The chat server returned an empty or invalid reply (HTTP {status}). Restart the Node server and try again.').replace('{status}', response.status));
      }
      if (!response.ok) throw new Error(t(data.error || 'The assistant could not reply. Please try again.'));

      pendingMessage.textContent = data.answer;
      conversation.push({ role: 'assistant', content: data.answer });
      conversation = conversation.slice(-14);
      status.textContent = '';
    } catch (error) {
      pendingMessage.remove();
      status.textContent = error.message.includes('Failed to fetch')
        ? t('Cannot reach the chatbot server. Open this page through the Node server to use the assistant.')
        : t(error.message);
    } finally {
      sendButton.disabled = false;
      input.focus({ preventScroll: true });
    }
  });

  newChatButton.addEventListener('click', () => {
    conversation = [];
    messagesElement.replaceChildren();
    addMessage(greeting, 'bot');
    status.textContent = '';
    input.value = '';
    input.focus({ preventScroll: true });
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
})();

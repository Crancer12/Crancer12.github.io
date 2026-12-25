(() => {
  if (typeof translatePage === 'function') translatePage();
  const t = key => typeof translateText === 'function' ? translateText(key) : key;
  const chatWindow = document.getElementById('chatWindow');
  const chatForm = document.getElementById('chatForm');
  const messageInput = document.getElementById('messageInput');
  const sendButton = document.getElementById('chatSendButton');
  const connectionStatus = document.getElementById('chat-connection');
  const usernameDisplay = document.getElementById('chat-current-user');
  const messageDateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
  let socket;
  let username = '';
  let reconnectDelay = 1000;
  let reconnectTimer;

  function setConnectionState(state, text) {
    connectionStatus.className = `chat-connection ${state}`;
    connectionStatus.textContent = t(text);
    sendButton.disabled = state !== 'connected';
  }

  function makeMessage(message) {
    if (!message || typeof message.username !== 'string' || typeof message.message !== 'string') return;
    const sentAt = new Date(message.sentAt);
    if (Number.isNaN(sentAt.getTime())) return;

    const row = document.createElement('article');
    row.className = `chat-message${message.username === username ? ' own-message' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'chat-message-meta';
    const name = document.createElement('strong');
    name.textContent = message.username;
    const time = document.createElement('time');
    time.dateTime = sentAt.toISOString();
    time.textContent = messageDateFormat.format(sentAt);
    meta.append(name, time);

    const text = document.createElement('p');
    text.className = 'chat-message-text';
    text.textContent = message.message;
    row.append(meta, text);
    return row;
  }

  function addMessages(messages, replace = false) {
    const wasAtBottom = chatWindow.scrollHeight - chatWindow.scrollTop - chatWindow.clientHeight < 80;
    if (replace) chatWindow.replaceChildren();
    for (const message of messages) {
      const row = makeMessage(message);
      if (row) chatWindow.appendChild(row);
    }
    if (!chatWindow.children.length) {
      const placeholder = document.createElement('p');
      placeholder.className = 'chat-placeholder';
      placeholder.textContent = t('No messages yet. Start the conversation!');
      chatWindow.appendChild(placeholder);
    }
    if (replace || wasAtBottom) chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function connect() {
    clearTimeout(reconnectTimer);
    setConnectionState('connecting', 'Connecting…');
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    socket = new WebSocket(`${protocol}//${window.location.host}/ws/chat`);

    socket.addEventListener('open', () => {
      reconnectDelay = 1000;
      setConnectionState('connected', 'Connected');
    });

    socket.addEventListener('message', event => {
      let payload;
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }

      if (payload.type === 'history' && Array.isArray(payload.messages)) {
        addMessages(payload.messages, true);
      } else if (payload.type === 'message') {
        addMessages([payload.message]);
      } else if (payload.type === 'error') {
        connectionStatus.textContent = t(payload.message || 'Message could not be sent.');
      }
    });

    socket.addEventListener('close', () => {
      setConnectionState('disconnected', 'Disconnected — reconnecting…');
      reconnectTimer = window.setTimeout(connect, reconnectDelay);
      reconnectDelay = Math.min(reconnectDelay * 2, 15000);
    });

    socket.addEventListener('error', () => {
      setConnectionState('disconnected', 'Chat connection error');
      socket.close();
    });
  }

  chatForm.addEventListener('submit', event => {
    event.preventDefault();
    const message = messageInput.value.trim();
    if (!message) return;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setConnectionState('disconnected', 'Not connected — please wait…');
      return;
    }

    socket.send(JSON.stringify({ type: 'message', message }));
    messageInput.value = '';
  });

  fetch('/api/auth/me', { credentials: 'same-origin' })
    .then(async response => {
      if (!response.ok) throw new Error('Please sign in to use live chat.');
      return response.json();
    })
    .then(account => {
      username = account.username;
      localStorage.setItem('currentUser', username);
      localStorage.setItem('username', username);
      localStorage.setItem('selectedProfile', JSON.stringify(account.profile));
      usernameDisplay.textContent = `${t('Signed in as')} ${username}`;
      connect();
    })
    .catch(() => { window.location.href = 'login.html'; });
})();

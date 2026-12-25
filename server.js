const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const app = express();
const port = Number(process.env.PORT) || 3000;
const requestBuckets = new Map();
const authRateLimits = new Map();
const sessions = new Map();
const scrypt = promisify(crypto.scrypt);
const accountDirectory = path.join(__dirname, '.private-data');
const accountFile = path.join(accountDirectory, 'accounts.json');

function loadAccounts() {
  try {
    const stored = JSON.parse(fs.readFileSync(accountFile, 'utf8'));
    return stored && typeof stored === 'object' && !Array.isArray(stored)
      ? Object.assign(Object.create(null), stored)
      : Object.create(null);
  } catch (error) {
    if (error.code === 'ENOENT') return Object.create(null);
    throw new Error(`Could not load account storage: ${error.message}`);
  }
}

let accounts = loadAccounts();

function saveAccounts() {
  fs.mkdirSync(accountDirectory, { recursive: true });
  const temporaryFile = `${accountFile}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(accounts, null, 2), { mode: 0o600 });
  fs.renameSync(temporaryFile, accountFile);
}

function parseCookies(header = '') {
  return Object.fromEntries(header.split(';').map(part => {
    const separator = part.indexOf('=');
    return separator < 0 ? ['', ''] : [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
  }).filter(([key]) => key));
}

function sessionUsername(request) {
  const token = parseCookies(request.headers.cookie).site_session;
  const session = token && sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.username;
}

function createSession(request, response, username) {
  const token = crypto.randomBytes(32).toString('base64url');
  const lifetimeSeconds = 60 * 60 * 24 * 30;
  sessions.set(token, { username, expiresAt: Date.now() + lifetimeSeconds * 1000 });
  const secure = request.secure || request.headers['x-forwarded-proto'] === 'https';
  response.setHeader('Set-Cookie', `site_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${lifetimeSeconds}${secure ? '; Secure' : ''}`);
}

function checkAuthRateLimit(request, response) {
  const now = Date.now();
  const bucket = authRateLimits.get(request.ip);
  if (!bucket || now - bucket.startedAt >= 60_000) {
    authRateLimits.set(request.ip, { startedAt: now, count: 1 });
    return false;
  }
  bucket.count += 1;
  if (bucket.count <= 12) return false;
  response.status(429).json({ error: 'Too many sign-in attempts. Wait a minute and try again.' });
  return true;
}

function validateNewUsername(value) {
  return typeof value === 'string' && /^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]{2,23}$/u.test(value.trim());
}

function publicAccount(account) {
  return { username: account.username, profile: account.profile };
}

function sendAuthError(response, status, message) {
  response.status(status).json({ error: message });
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

app.post('/api/auth/signup', async (req, res) => {
  if (checkAuthRateLimit(req, res)) return;
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = req.body?.password;
  if (!validateNewUsername(username)) return sendAuthError(res, 400, 'Choose a username of 3–24 characters using letters, numbers, spaces, underscores, or hyphens.');
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return sendAuthError(res, 400, 'Choose a password between 8 and 128 characters.');
  }
  const key = username.toLocaleLowerCase('en-US');
  if (accounts[key]) return sendAuthError(res, 409, 'That username is already taken. Sign in instead.');

  const salt = crypto.randomBytes(16);
  const passwordHash = await scrypt(password, salt, 64);
  const account = {
    username,
    salt: salt.toString('base64'),
    passwordHash: passwordHash.toString('base64'),
    profile: { username, bio: 'New user!', email: '', joined: new Date().toISOString().slice(0, 10), image: 'default-avatar.png' }
  };
  accounts[key] = account;
  try {
    saveAccounts();
  } catch (error) {
    delete accounts[key];
    console.error('Account save failed:', error.message);
    return sendAuthError(res, 500, 'Account storage is unavailable right now. Please try again later.');
  }
  createSession(req, res, username);
  res.status(201).json(publicAccount(account));
});

app.post('/api/auth/login', async (req, res) => {
  if (checkAuthRateLimit(req, res)) return;
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = req.body?.password;
  if (!username || typeof password !== 'string' || password.length > 128) {
    return sendAuthError(res, 401, 'That username and password do not match.');
  }
  const account = accounts[username.toLocaleLowerCase('en-US')];
  if (!account) return sendAuthError(res, 401, 'That username and password do not match.');
  const candidate = await scrypt(password, Buffer.from(account.salt, 'base64'), 64);
  const expected = Buffer.from(account.passwordHash, 'base64');
  if (candidate.length !== expected.length || !crypto.timingSafeEqual(candidate, expected)) {
    return sendAuthError(res, 401, 'That username and password do not match.');
  }
  createSession(req, res, account.username);
  res.json(publicAccount(account));
});

app.get('/api/auth/me', (req, res) => {
  const username = sessionUsername(req);
  const account = username && accounts[username.toLocaleLowerCase('en-US')];
  if (!account) return sendAuthError(res, 401, 'Please sign in.');
  res.json(publicAccount(account));
});

app.patch('/api/auth/profile', (req, res) => {
  const signedInUsername = sessionUsername(req);
  const oldKey = signedInUsername?.toLocaleLowerCase('en-US');
  const account = oldKey && accounts[oldKey];
  if (!account) return sendAuthError(res, 401, 'Please sign in again.');
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  if (!validateNewUsername(username)) return sendAuthError(res, 400, 'Choose a username of 3–24 characters using letters, numbers, spaces, underscores, or hyphens.');
  const newKey = username.toLocaleLowerCase('en-US');
  if (newKey !== oldKey && accounts[newKey]) return sendAuthError(res, 409, 'That username is already taken.');

  const oldAccount = JSON.parse(JSON.stringify(account));
  delete accounts[oldKey];
  account.username = username;
  account.profile.username = username;
  accounts[newKey] = account;
  try {
    saveAccounts();
  } catch (error) {
    delete accounts[newKey];
    accounts[oldKey] = oldAccount;
    console.error('Profile save failed:', error.message);
    return sendAuthError(res, 500, 'Could not save the profile right now. Please try again later.');
  }
  for (const session of sessions.values()) {
    if (session.username.toLocaleLowerCase('en-US') === oldKey) session.username = username;
  }
  res.json(publicAccount(account));
});

app.post('/api/auth/logout', (req, res) => {
  const token = parseCookies(req.headers.cookie).site_session;
  if (token) sessions.delete(token);
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('Set-Cookie', `site_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`);
  res.status(204).end();
});

app.post('/api/chat', async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'The chatbot is not configured yet. Set OPENAI_API_KEY on the server, then restart it.' });
  }

  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 16) {
    return res.status(400).json({ error: 'Send between 1 and 16 messages.' });
  }

  const safeMessages = [];
  for (const message of messages) {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      return res.status(400).json({ error: 'One of the chat messages has an invalid format.' });
    }
    const content = message.content.trim();
    if (!content || content.length > 3000) {
      return res.status(400).json({ error: 'Each message must contain 1 to 3000 characters.' });
    }
    safeMessages.push({ role: message.role, content });
  }
  if (safeMessages.at(-1)?.role !== 'user') {
    return res.status(400).json({ error: 'The last chat message must be from the user.' });
  }

  const now = Date.now();
  const bucket = requestBuckets.get(req.ip);
  if (!bucket || now - bucket.startedAt >= 60_000) {
    requestBuckets.set(req.ip, { startedAt: now, count: 1 });
  } else if (bucket.count >= 12) {
    return res.status(429).json({ error: 'You have sent several messages recently. Please wait a minute and try again.' });
  } else {
    bucket.count += 1;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
        instructions: 'You are a friendly, helpful assistant on Crancer\'s personal website. Answer clearly and concisely, and help with general questions, learning, and creative tasks. Be honest when you are unsure. Keep your responses appropriate for a teen audience.',
        input: safeMessages,
        max_output_tokens: 700
      }),
      signal: AbortSignal.timeout(45_000)
    });
    const data = await response.json();

    if (!response.ok) {
      console.error('OpenAI API request failed:', response.status, data.error?.message || 'Unknown API error');
      return res.status(502).json({ error: 'The assistant could not answer just now. Please try again in a moment.' });
    }

    const answer = (data.output || [])
      .filter(item => item.type === 'message')
      .flatMap(item => item.content || [])
      .filter(item => item.type === 'output_text')
      .map(item => item.text)
      .join('\n')
      .trim();

    if (!answer) {
      return res.status(502).json({ error: 'The assistant returned an empty reply. Please try again.' });
    }
    return res.json({ answer });
  } catch (error) {
    console.error('Chat request error:', error.message);
    return res.status(502).json({ error: 'Could not reach the assistant right now. Please try again in a moment.' });
  }
});

app.use(express.static(__dirname));

const server = http.createServer(app);
const wss = new WebSocket.Server({
  server,
  path: '/ws/chat',
  maxPayload: 8192,
  verifyClient: (info, callback) => {
    const username = sessionUsername(info.req);
    if (!username) return callback(false, 401, 'Sign in required');
    info.req.authenticatedUsername = username;
    callback(true);
  }
});
const chatHistory = [];
const maxChatHistory = 100;

wss.on('connection', (ws, request) => {
  const recentMessages = [];
  const username = request.authenticatedUsername;
  ws.send(JSON.stringify({ type: 'history', messages: chatHistory }));

  ws.on('message', rawMessage => {
    let payload;
    try {
      payload = JSON.parse(rawMessage.toString());
    } catch {
      ws.send(JSON.stringify({ type: 'error', message: 'That message could not be read.' }));
      return;
    }

    if (payload?.type !== 'message' || typeof payload.message !== 'string') {
      ws.send(JSON.stringify({ type: 'error', message: 'That message has an invalid format.' }));
      return;
    }

    const messageText = payload.message.trim();
    if (!messageText || messageText.length > 1000) {
      ws.send(JSON.stringify({ type: 'error', message: 'Messages must be 1–1000 characters.' }));
      return;
    }

    const now = Date.now();
    while (recentMessages.length && now - recentMessages[0] > 10_000) recentMessages.shift();
    if (recentMessages.length >= 8) {
      ws.send(JSON.stringify({ type: 'error', message: 'You are sending messages too quickly. Please wait a moment.' }));
      return;
    }
    recentMessages.push(now);

    const message = {
      username,
      message: messageText,
      sentAt: new Date(now).toISOString()
    };
    chatHistory.push(message);
    if (chatHistory.length > maxChatHistory) chatHistory.shift();

    const broadcast = JSON.stringify({ type: 'message', message });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(broadcast);
    }
  });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Website, chatbot API, and live chat running on port ${port}`);
});

const CURRENT_USER_KEY = 'currentUser';
const PASSWORD_HASH_ROUNDS = 210000;

function showMessage(message, type = 'danger') {
  const messageElement = document.getElementById('message');
  messageElement.textContent = typeof translateText === 'function' ? translateText(message) : message;
  messageElement.className = `alert alert-${type} mt-3 mb-0`;
  messageElement.hidden = false;
}

function enterSite(account) {
  localStorage.setItem(CURRENT_USER_KEY, account.username);
  localStorage.setItem('username', account.username);
  localStorage.setItem('selectedProfile', JSON.stringify(account.profile));
  window.location.href = 'hub.html';
}

async function postAuth(path, payload) {
  const response = await fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const bodyText = await response.text();
  let data = {};
  try { data = bodyText ? JSON.parse(bodyText) : {}; } catch {}
  if (!response.ok) throw Object.assign(new Error(data.error || 'Sign-in failed. Please try again.'), { status: response.status });
  return data;
}

function localUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem('userDatabase') || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
}

function fromBase64(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

async function verifyLegacyCredential(credential, password) {
  if (typeof credential === 'string') return credential === password;
  if (!credential || credential.algorithm !== 'PBKDF2-SHA-256' || !credential.salt || !credential.hash || !crypto.subtle) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(credential.salt), iterations: credential.iterations || PASSWORD_HASH_ROUNDS
  }, key, 256);
  const bytes = new Uint8Array(bits);
  return btoa(String.fromCharCode(...bytes)) === credential.hash;
}

async function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  if (!username || !password) return showMessage('Enter your username and password.');

  try {
    const account = await postAuth('/api/auth/login', { username, password });
    enterSite(account);
  } catch (error) {
    // Accounts made by the earlier browser-only version can be moved to the server
    // the first time they sign in on the browser that still has the old credential.
    if (error.status === 401) {
      const users = localUsers();
      const key = Object.keys(users).find(name => name.toLocaleLowerCase() === username.toLocaleLowerCase());
      if (key && await verifyLegacyCredential(users[key], password)) {
        try {
          const account = await postAuth('/api/auth/signup', { username: key, password });
          delete users[key];
          localStorage.setItem('userDatabase', JSON.stringify(users));
          enterSite(account);
          return;
        } catch (migrationError) {
          if (migrationError.status === 409) {
            return showMessage('That username already has a shared account. Sign in with the password used for that account.');
          }
          return showMessage(migrationError.message);
        }
      }
    }
    showMessage(error.message);
  }
}

async function signup() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  const passwordConfirmation = document.getElementById('password-confirmation').value;
  if (!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]{2,23}$/u.test(username)) {
    return showMessage('Choose a username of 3–24 characters using letters, numbers, spaces, underscores, or hyphens.');
  }
  if (password.length < 8 || password.length > 128) return showMessage('Choose a password between 8 and 128 characters.');
  if (password !== passwordConfirmation) return showMessage('The password confirmation does not match.');
  try {
    const account = await postAuth('/api/auth/signup', { username, password });
    enterSite(account);
  } catch (error) { showMessage(error.message); }
}

document.addEventListener('DOMContentLoaded', () => {
  const existingUsername = localStorage.getItem(CURRENT_USER_KEY);
  if (existingUsername) document.getElementById('username').value = existingUsername;
  document.getElementById('authForm').addEventListener('submit', event => {
    event.preventDefault();
    login();
  });
  document.getElementById('signupButton').addEventListener('click', signup);
});

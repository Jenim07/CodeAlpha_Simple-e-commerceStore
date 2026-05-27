async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  return res.json();
}

function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast' + (isError ? ' error' : '');
  t.style.display = 'block';
  setTimeout(() => t.style.display = 'none', 3000);
}

async function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (!el) return;
  try {
    const cart = await api('/api/cart');
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    el.textContent = count;
  } catch {
    el.textContent = '0';
  }
}

async function checkAuth() {
  try {
    const data = await api('/api/auth/me');
    const authLinks = document.getElementById('authLinks');
    const userInfo = document.getElementById('userInfo');
    const userName = document.getElementById('userName');
    if (data.user) {
      if (authLinks) authLinks.classList.add('hidden');
      if (userInfo) userInfo.classList.remove('hidden');
      if (userName) userName.textContent = data.user.name;
    }
  } catch {}
}

document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  updateCartCount();

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      await api('/api/auth/logout', { method: 'POST' });
      showToast('Logged out');
      window.location.reload();
    });
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('loginError');
      const data = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (data.error) {
        errorEl.textContent = data.error;
      } else {
        showToast('Login successful!');
        window.location.href = '/';
      }
    });
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const errorEl = document.getElementById('registerError');
      const data = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      if (data.error) {
        errorEl.textContent = data.error;
      } else {
        showToast('Registration successful!');
        window.location.href = '/';
      }
    });
  }
});

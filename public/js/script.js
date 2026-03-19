function $(selector, parent = document) {
  return parent.querySelector(selector);
}

function $all(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

function setTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    localStorage.setItem('easyweb-theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark');
    localStorage.setItem('easyweb-theme', 'light');
  }
}

function toggleTheme() {
  const current = localStorage.getItem('easyweb-theme') || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
}

function applySavedTheme() {
  const stored = localStorage.getItem('easyweb-theme');
  if (stored) {
    setTheme(stored);
  } else {
    setTheme('dark');
  }
}

function createNavLink(label, href, klass = '') {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  if (klass) a.classList.add(klass);
  return a;
}

async function getSessionUser() {
  try {
    const res = await fetch('/api/user');
    if (!res.ok) {
      throw new Error('Not signed in');
    }
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}

async function logout() {
  await fetch('/api/logout');
  window.location.href = '/';
}

function showAlert(message, type = 'error', container) {
  const wrapper = document.createElement('div');
  wrapper.className = 'alert';
  if (type === 'success') wrapper.classList.add('success');
  wrapper.textContent = message;
  if (container) {
    container.prepend(wrapper);
  } else {
    document.body.prepend(wrapper);
  }
  setTimeout(() => wrapper.remove(), 6000);
}

function buildHeader(user) {
  const header = document.querySelector('.header');
  if (!header) return;

  const nav = header.querySelector('.nav');
  if (!nav) return;

  nav.innerHTML = '';

  nav.appendChild(createNavLink('Home', '/'));

  if (user) {
    nav.appendChild(createNavLink('Courses', '/dashboard.html'));
    nav.appendChild(createNavLink('AI Tutor', '/aitutor.html'));
    const profile = document.createElement('span');
    profile.style.opacity = '0.8';
    profile.style.fontSize = '0.85rem';
    profile.textContent = `Hi, ${user.username}`;
    nav.appendChild(profile);

    const logoutBtn = document.createElement('button');
    logoutBtn.textContent = 'Logout';
    logoutBtn.onclick = logout;
    nav.appendChild(logoutBtn);
  } else {
    nav.appendChild(createNavLink('Login', '/login.html'));
    nav.appendChild(createNavLink('Sign Up', '/signup.html', 'primary'));
  }

  const themeBtn = document.createElement('button');
  themeBtn.textContent = 'Dark/Light';
  themeBtn.onclick = toggleTheme;
  nav.appendChild(themeBtn);
}

async function initPage() {
  applySavedTheme();
  const user = await getSessionUser();
  buildHeader(user);
}

window.addEventListener('DOMContentLoaded', () => {
  initPage();
});

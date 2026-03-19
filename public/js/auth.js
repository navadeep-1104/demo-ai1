async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Request failed');
  }
  return data;
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const email = form.email.value.trim();
  const password = form.password.value.trim();
  const messageTarget = document.querySelector('.message');

  try {
    await postJson('/api/login', { email, password });
    window.location.href = '/dashboard.html';
  } catch (err) {
    if (messageTarget) messageTarget.textContent = err.message;
  }
}

async function handleSignup(event) {
  event.preventDefault();
  const form = event.target;
  const username = form.username.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value.trim();
  const messageTarget = document.querySelector('.message');

  try {
    await postJson('/api/signup', { username, email, password });
    window.location.href = '/dashboard.html';
  } catch (err) {
    if (messageTarget) messageTarget.textContent = err.message;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.querySelector('#loginForm');
  const signupForm = document.querySelector('#signupForm');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }
});

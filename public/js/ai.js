function appendMessage(role, text) {
  const container = document.querySelector('.messages');
  if (!container) return;

  const message = document.createElement('div');
  message.className = `message ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;

  message.appendChild(bubble);
  container.appendChild(message);
  container.scrollTop = container.scrollHeight;
}

async function askTutor(question) {
  appendMessage('user', question);

  try {
    const res = await fetch('/api/aitutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Request failed');
    }

    appendMessage('assistant', data.reply);
  } catch (err) {
    appendMessage('assistant', 'Sorry, I could not answer that right now.');
    console.error(err);
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  const user = await fetch('/api/user').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!user) {
    window.location.href = '/login.html';
    return;
  }

  const form = document.querySelector('#tutorForm');
  const input = document.querySelector('#tutorInput');

  if (!form || !input) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    askTutor(question);
  });
});

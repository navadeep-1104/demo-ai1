async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

async function loadDashboard() {
  const user = await fetchJson('/api/user').catch(() => null);
  if (!user) {
    window.location.href = '/login.html';
    return;
  }

  const coursesData = await fetchJson('/api/courses');
  const progressData = await fetchJson('/api/progress');
  const courses = coursesData.courses || [];
  const progress = progressData.progress || {};
  const activeUserEmail = user.user.email;
  const userProgress = progress[activeUserEmail] || {};

  const grid = document.querySelector('.card-grid');
  if (!grid) return;
  grid.innerHTML = '';

  courses.forEach((course) => {
    const entry = userProgress[course.id];
    const done = entry && entry.completed;

    const card = document.createElement('div');
    card.className = 'card';

    const img = document.createElement('img');
    img.src = course.image;
    img.alt = course.name;

    const title = document.createElement('h3');
    title.textContent = course.name;

    const status = document.createElement('p');
    status.textContent = done ? '✅ Progress saved' : 'Start learning and track progress.';

    const btn = document.createElement('a');
    btn.className = 'button primary';
    btn.textContent = 'Start Learning';
    btn.href = course.path;

    card.append(img, title, status, btn);
    grid.appendChild(card);
  });
}

function filterCourses() {
  const search = document.querySelector('#courseSearch');
  const filter = (search?.value || '').toLowerCase();
  const cards = document.querySelectorAll('.card');

  cards.forEach((card) => {
    const title = card.querySelector('h3')?.textContent || '';
    card.style.display = title.toLowerCase().includes(filter) ? '' : 'none';
  });
}

window.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  const search = document.querySelector('#courseSearch');
  if (search) {
    search.addEventListener('input', filterCourses);
  }
});

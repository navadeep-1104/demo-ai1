const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: 'easyweb-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  })
);

// Prevent caching for authenticated views
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use('/courses', express.static(path.join(__dirname, 'courses')));

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json');

function readJSON(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function ensureAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
}

function getUsers() {
  const data = readJSON(USERS_FILE);
  return data && Array.isArray(data.users) ? data.users : [];
}

function saveUsers(users) {
  writeJSON(USERS_FILE, { users });
}

function getProgress() {
  const data = readJSON(PROGRESS_FILE);
  return data && typeof data.progress === 'object' ? data.progress : {};
}

function saveProgress(progress) {
  writeJSON(PROGRESS_FILE, { progress });
}

const COURSES = [
  {
    id: 'c',
    name: 'C Programming',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/c/c.png',
    path: '/courses/c.html'
  },
  {
    id: 'cpp',
    name: 'C++ Programming',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/cpp/cpp.png',
    path: '/courses/cpp.html'
  },
  {
    id: 'python',
    name: 'Python Programming',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/python/python.png',
    path: '/courses/python.html'
  },
  {
    id: 'java',
    name: 'Java Programming',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/java/java.png',
    path: '/courses/java.html'
  },
  {
    id: 'javascript',
    name: 'JavaScript Programming',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/javascript/javascript.png',
    path: '/courses/javascript.html'
  },
  {
    id: 'sql',
    name: 'SQL Database',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/sql/sql.png',
    path: '/courses/sql.html'
  },
  {
    id: 'embeddedc',
    name: 'Embedded C',
    image: 'https://raw.githubusercontent.com/github/explore/main/topics/embedded-systems/embedded-systems.png',
    path: '/courses/embeddedc.html'
  }
];

app.post('/api/signup', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const users = getUsers();
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  const newUser = {
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password: password.trim()
  };

  users.push(newUser);
  saveUsers(users);

  req.session.user = { username: newUser.username, email: newUser.email };
  return res.json({ ok: true });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const users = getUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  req.session.user = { username: user.username, email: user.email };
  return res.json({ ok: true });
});

app.get('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

app.get('/api/user', ensureAuth, (req, res) => {
  res.json({ user: req.session.user });
});

app.get('/api/courses', ensureAuth, (req, res) => {
  res.json({ courses: COURSES });
});

app.get('/api/progress', ensureAuth, (req, res) => {
  const progress = getProgress();
  const userProgress = progress[req.session.user.email] || {};
  return res.json({ progress: userProgress });
});

app.post('/api/progress', ensureAuth, (req, res) => {
  const { courseId, completed } = req.body;
  if (!courseId) {
    return res.status(400).json({ error: 'courseId is required.' });
  }

  const progress = getProgress();
  const userEmail = req.session.user.email;
  if (!progress[userEmail]) {
    progress[userEmail] = {};
  }

  progress[userEmail][courseId] = { completed: !!completed, updatedAt: new Date().toISOString() };
  saveProgress(progress);
  return res.json({ ok: true });
});

app.post('/api/aitutor', ensureAuth, (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'A question is required.' });
  }

  const normalized = message.trim().toLowerCase();

  // Simple rule-based AI tutor for demo purposes.
  // This is intentionally lightweight; improve by adding more patterns or integrating a real AI service.
  const replies = [];

  // Common problems / debugging help
  if (normalized.includes('error') || normalized.includes('bug') || normalized.includes('fix')) {
    replies.push(
      'If you are seeing an error, read the message carefully. It usually points to the line and reason. Try isolating the smallest piece of code that reproduces the issue and test it step-by-step.'
    );
  }

  // Loops
  if (normalized.match(/\b(loop|for|while)\b/)) {
    replies.push(
      'Loops let you repeat actions. A for-loop typically has a start, end, and step. A while-loop runs while a condition is true. Make sure your stop condition eventually becomes false.'
    );
  }

  // Functions / methods
  if (normalized.match(/\b(function|method|procedure)\b/)) {
    replies.push(
      'A function is a named block of code you can call multiple times. It can take inputs (parameters) and return a value. Keep functions short and focused on one task.'
    );
  }

  // Variables / types
  if (normalized.match(/\b(variable|declare|type|const|let|var)\b/)) {
    replies.push(
      'Variables store values. In many languages you declare a variable once and then use its name to read or update the value. Keep variable names meaningful.'
    );
  }

  // Arrays / lists / sequences
  if (normalized.match(/\b(array|list|vector|tuple|sequence|element|index)\b/)) {
    replies.push(
      'An array (or list) is a collection of values stored in order. You can access items by their index (often starting at 0). In JavaScript: `const arr = [1,2,3];` In Python: `arr = [1, 2, 3]`. In C: `int arr[3] = {1, 2, 3};`.'
    );
  }

  // Help with questions phrased as definitions
  if (normalized.match(/\b(what is|define|definition of|explain)\b/)) {
    replies.push(
      'When you ask “what is…”, it helps to specify the language or the context. For example: “What is an array in Python?” or “Explain functions in JavaScript.” That lets me give a more precise answer.'
    );
  }

  if (replies.length === 0) {
    replies.push(
      'Great question! For beginner-friendly help, try describing what you are trying to do and what is not working. I can then guide you step-by-step.'
    );
  }

  return res.json({ reply: replies.join('\n\n') });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`EASY WEB server running: http://localhost:${PORT}`);
});

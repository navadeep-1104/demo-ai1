async function markCourseComplete(courseId) {
  try {
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, completed: true })
    });
  } catch (e) {
    // ignore; user may not be signed in
  }
}

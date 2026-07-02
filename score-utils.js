const SCORE_KEY = "year8ScienceLeaderboard";
const DETAIL_KEY = "year8ScienceQuizScores";
const CURRENT_STUDENT_KEY = "year8ScienceCurrentStudent";

function cleanStudentName(name) {
  return name.trim().replace(/\s+/g, " ");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getLeaderboard() {
  return readJson(SCORE_KEY);
}

function saveLeaderboard(scores) {
  writeJson(SCORE_KEY, scores);
}

function getQuizScores() {
  return readJson(DETAIL_KEY);
}

function saveQuizScores(scores) {
  writeJson(DETAIL_KEY, scores);
}

function addScore(name, score, topicKey) {
  const cleanName = cleanStudentName(name);
  if (!cleanName) return 0;

  const scores = getLeaderboard();
  scores[cleanName] = (Number(scores[cleanName]) || 0) + score;
  saveLeaderboard(scores);

  if (topicKey) {
    const quizScores = getQuizScores();
    quizScores[cleanName] = quizScores[cleanName] || {};
    quizScores[cleanName][topicKey] = Math.max(Number(quizScores[cleanName][topicKey]) || 0, score);
    saveQuizScores(quizScores);
  }

  return scores[cleanName];
}

function removeStudent(name) {
  const cleanName = cleanStudentName(name);
  const scores = getLeaderboard();
  const quizScores = getQuizScores();
  delete scores[cleanName];
  delete quizScores[cleanName];
  saveLeaderboard(scores);
  saveQuizScores(quizScores);
}

function clearAllScores() {
  localStorage.removeItem(SCORE_KEY);
  localStorage.removeItem(DETAIL_KEY);
}

function getCurrentStudent() {
  return localStorage.getItem(CURRENT_STUDENT_KEY) || "";
}

function setCurrentStudent(name) {
  const cleanName = cleanStudentName(name);
  localStorage.setItem(CURRENT_STUDENT_KEY, cleanName);
  return cleanName;
}

function requireStudentName(target, onReady) {
  const savedName = getCurrentStudent();
  target.innerHTML = `
    <h2>Multiple-Choice Quiz</h2>
    <form class="student-form">
      <label for="student-name">Enter your name to start the quiz</label>
      <div class="student-form-row">
        <input id="student-name" name="student-name" type="text" autocomplete="name" required maxlength="40" value="${escapeHtml(savedName)}">
        <button class="try-again" type="submit">Start Quiz</button>
      </div>
      <p class="student-note">Use the same name each time to add to your previous total.</p>
    </form>
  `;

  const form = target.querySelector(".student-form");
  const input = target.querySelector("#student-name");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = setCurrentStudent(input.value);
    if (name) onReady(name);
  });
}

window.ScoreUtils = {
  addScore,
  clearAllScores,
  escapeHtml,
  getCurrentStudent,
  getLeaderboard,
  getQuizScores,
  removeStudent,
  requireStudentName,
  setCurrentStudent
};

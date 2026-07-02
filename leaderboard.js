const TEACHER_PASSWORD = "Act1vate!";
const TEACHER_ACCESS_KEY = "year8ScienceTeacherAccess";

function firstNameOnly(name) {
  return String(name).trim().split(/\s+/)[0] || name;
}

function topicEntries() {
  return Object.entries(window.Year8RevisionTopics || {}).map(([key, topic]) => [key, topic.title]);
}

function renderLeaderboard() {
  const target = document.querySelector("[data-leaderboard]");
  if (!target || !window.ScoreUtils) return;

  const scores = window.ScoreUtils.getLeaderboard();
  const entries = Object.entries(scores)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  target.innerHTML = `
    <div class="leaderboard-heading">
      <div>
        <h2>Leaderboard</h2>
        <p>Total correct answers by student on this device.</p>
      </div>
    </div>
    ${entries.length ? `
      <ol class="leaderboard-list">
        ${entries.map(([name, total]) => `
          <li>
            <span>${escapeLeaderboardText(firstNameOnly(name))}</span>
            <strong>${total}</strong>
          </li>
        `).join("")}
      </ol>
    ` : `<p>No quiz scores yet. Complete a quiz and your total correct answers will appear here.</p>`}
    <details class="teacher-controls">
      <summary>Teacher Controls</summary>
      <div class="teacher-control-grid">
        <label for="remove-student-name">Remove one student</label>
        <select id="remove-student-name">
          ${entries.map(([name]) => `<option value="${escapeLeaderboardText(name)}">${escapeLeaderboardText(name)}</option>`).join("")}
        </select>
        <button class="show-teacher-scores" type="button">Show Teacher Scores</button>
        <button class="remove-student" type="button">Remove Selected Student</button>
        <button class="clear-scores" type="button">Reset All Scores</button>
      </div>
      <p class="teacher-note">Password required for teacher controls.</p>
      <div data-teacher-scores></div>
    </details>
  `;

  target.querySelector(".show-teacher-scores").addEventListener("click", () => {
    if (!confirmTeacherPassword()) return;
    sessionStorage.setItem(TEACHER_ACCESS_KEY, "true");
    renderTeacherScores(target.querySelector("[data-teacher-scores]"));
  });

  target.querySelector(".remove-student").addEventListener("click", () => {
    if (!confirmTeacherPassword()) return;
    const select = target.querySelector("#remove-student-name");
    if (select.value) window.ScoreUtils.removeStudent(select.value);
    renderLeaderboard();
  });

  target.querySelector(".clear-scores").addEventListener("click", () => {
    if (!confirmTeacherPassword()) return;
    const confirmed = confirm("Reset all leaderboard and quiz scores on this device?");
    if (!confirmed) return;
    window.ScoreUtils.clearAllScores();
    renderLeaderboard();
  });

  if (sessionStorage.getItem(TEACHER_ACCESS_KEY) === "true") {
    renderTeacherScores(target.querySelector("[data-teacher-scores]"));
  }
}

function renderTeacherScores(container) {
  const scores = window.ScoreUtils.getLeaderboard();
  const quizScores = window.ScoreUtils.getQuizScores();
  const topics = topicEntries();
  const names = Array.from(new Set([...Object.keys(scores), ...Object.keys(quizScores)]))
    .sort((a, b) => a.localeCompare(b));

  if (!names.length) {
    container.innerHTML = `<p>No teacher score data yet.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="teacher-score-table-wrap">
      <table class="teacher-score-table">
        <thead>
          <tr>
            <th>Full name</th>
            <th>Total</th>
            ${topics.map(([, title]) => `<th>${escapeLeaderboardText(title)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${names.map((name) => `
            <tr>
              <td>${escapeLeaderboardText(name)}</td>
              <td>${Number(scores[name]) || 0}</td>
              ${topics.map(([key]) => {
                const value = quizScores[name]?.[key];
                return value === undefined ? `<td class="empty-score">-</td>` : `<td>${value}/10</td>`;
              }).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function confirmTeacherPassword() {
  if (sessionStorage.getItem(TEACHER_ACCESS_KEY) === "true") return true;
  const password = prompt("Enter teacher password:");
  if (password === TEACHER_PASSWORD) return true;
  alert("Incorrect password.");
  return false;
}

function escapeLeaderboardText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

renderLeaderboard();


function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderTopicInfo(topic) {
  const target = document.querySelector("[data-topic-info]");
  if (!target) return;
  target.innerHTML = `
    <h2>Cognito Lesson/Video</h2>
    <p>Use Cognito after reading the organiser, then try the quiz.</p>
    <div class="button-row">
      <a class="button primary" href="${topic.cognito}" target="_blank" rel="noopener">Open Cognito lesson</a>
      <a class="button secondary" href="${topic.bbc}" target="_blank" rel="noopener">BBC Bitesize</a>
    </div>
  `;
}

function renderKeyFacts(topic) {
  const target = document.querySelector("[data-key-facts]");
  if (!target) return;
  target.innerHTML = `<h2>Key Facts</h2><ul class="fact-list">${topic.facts.map((fact) => `<li>${fact}</li>`).join("")}</ul>`;
}

function renderVocabulary(topic) {
  const target = document.querySelector("[data-vocabulary]");
  if (!target) return;
  target.innerHTML = `
    <h2>Key Vocabulary</h2>
    <p>Hover or tap a word to reveal its definition.</p>
    <div class="vocab-grid">
      ${topic.vocabulary.map(([term, definition]) => `
        <button class="vocab-card" type="button"><strong>${term}</strong><span class="definition">${definition}</span></button>
      `).join("")}
    </div>
  `;
  target.querySelectorAll(".vocab-card").forEach((card) => card.addEventListener("click", () => card.classList.toggle("open")));
}

function renderQuiz(topic) {
  const target = document.querySelector("[data-quiz]");
  if (!target) return;
  let selected = [];
  let current = 0;
  let score = 0;
  let answered = false;
  let studentName = "";

  function start() {
    selected = shuffle(topic.questions).slice(0, 10);
    current = 0;
    score = 0;
    answered = false;
    showQuestion();
  }

  function showQuestion() {
    const item = selected[current];
    target.innerHTML = `
      <h2>Quick Quiz</h2>
      <p class="question-count">Question ${current + 1} of 10</p>
      <h3>${item.question}</h3>
      <div class="quiz-options">
        ${item.options.map((option, index) => `<button class="quiz-option" type="button" data-index="${index}">${String.fromCharCode(65 + index)}. ${option}</button>`).join("")}
      </div>
      <p class="feedback" aria-live="polite"></p>
      <button class="try-again hidden" type="button">Try Again</button>
    `;
    target.querySelectorAll(".quiz-option").forEach((button) => button.addEventListener("click", () => answerQuestion(Number(button.dataset.index))));
  }

  function answerQuestion(index) {
    if (answered) return;
    answered = true;
    const item = selected[current];
    const options = target.querySelectorAll(".quiz-option");
    const feedback = target.querySelector(".feedback");
    const correct = index === item.answer;
    if (correct) score += 1;
    options.forEach((button) => {
      const buttonIndex = Number(button.dataset.index);
      button.disabled = true;
      if (buttonIndex === item.answer) button.classList.add("correct");
      if (buttonIndex === index && !correct) button.classList.add("wrong");
    });
    feedback.textContent = correct ? "Correct." : `Not quite. Correct answer: ${item.options[item.answer]}.`;
    feedback.style.color = correct ? "var(--correct)" : "var(--wrong)";
    window.setTimeout(() => {
      current += 1;
      answered = false;
      if (current < selected.length) showQuestion();
      else showScore();
    }, 950);
  }

  function showScore() {
    const totalScore = window.ScoreUtils && studentName ? window.ScoreUtils.addScore(studentName, score, topicKey) : score;
    target.innerHTML = `
      <h2>Quick Quiz</h2>
      <div class="score-box">Final score: ${score} out of 10</div>
      <p>${studentName ? `${window.ScoreUtils ? window.ScoreUtils.escapeHtml(studentName) : studentName}'s total correct answers: ${totalScore}.` : ""}</p>
      <p>${score >= 8 ? "Excellent revision." : score >= 5 ? "Good effort. Revisit the organiser, then try again." : "Keep going. Read the organiser carefully, then try another set."}</p>
      <button class="try-again" type="button">Try Again</button>
    `;
    target.querySelector(".try-again").addEventListener("click", start);
  }

  if (window.ScoreUtils) {
    window.ScoreUtils.requireStudentName(target, (name) => {
      studentName = name;
      start();
    });
  } else {
    start();
  }
}

const topicKey = document.body.dataset.topic;
const topic = window.Year8RevisionTopics?.[topicKey];
if (topic) {
  renderTopicInfo(topic);
  renderKeyFacts(topic);
  renderVocabulary(topic);
  renderQuiz(topic);
}

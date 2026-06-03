// ===== CODLEARN MAIN JS =====

// Night/Day toggle
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = localStorage.getItem('theme') !== 'light';
  document.body.classList.toggle('light-theme', !isDark);
  btn.textContent = isDark ? '☀️ نهار' : '🌙 ليل';
  btn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    btn.textContent = isLight ? '🌙 ليل' : '☀️ نهار';
  });
}

// Stars modal
function showStarsModal(stars, msg) {
  const modal = document.getElementById('stars-modal');
  if (!modal) return;
  document.getElementById('stars-display').textContent = '⭐'.repeat(stars);
  document.getElementById('stars-msg').textContent = msg;
  modal.classList.add('show');
}
function closeStarsModal() {
  const modal = document.getElementById('stars-modal');
  if (modal) modal.classList.remove('show');
}

// Progress tracking
function getLessonsProgress(lang) {
  return JSON.parse(localStorage.getItem('progress_' + lang) || '{}');
}
function markLessonDone(lang, lessonId, stars) {
  const prog = getLessonsProgress(lang);
  prog[lessonId] = { done: true, stars: stars || 3 };
  localStorage.setItem('progress_' + lang, JSON.stringify(prog));
}

// Quiz engine
function initQuiz(questions, lang, lessonId) {
  let answered = 0;
  let correct = 0;
  const total = questions.length;

  questions.forEach((q, qi) => {
    const container = document.getElementById('quiz-q-' + qi);
    if (!container) return;
    const opts = container.querySelectorAll('.quiz-opt');
    opts.forEach((opt, oi) => {
      opt.addEventListener('click', () => {
        if (opt.classList.contains('disabled')) return;
        // Disable all in this question
        opts.forEach(o => o.classList.add('disabled'));
        if (oi === q.correct) {
          opt.classList.add('correct');
          correct++;
        } else {
          opt.classList.add('wrong');
          opts[q.correct].classList.add('correct');
        }
        answered++;
        if (answered === total) {
          setTimeout(() => finishQuiz(correct, total, lang, lessonId), 600);
        }
      });
    });
  });
}

function finishQuiz(correct, total, lang, lessonId) {
  const pct = correct / total;
  let stars = 1;
  let msg = 'محاولة جيدة، راجع الدرس وحاول مجددًا!';
  if (pct >= 0.8) { stars = 3; msg = 'ممتاز! أتقنت الدرس بجدارة 🎉'; }
  else if (pct >= 0.5) { stars = 2; msg = 'جيد! يمكنك التقدم للأمام 👍'; }

  const resultDiv = document.getElementById('quiz-result');
  if (resultDiv) {
    resultDiv.innerHTML = `
      <div class="quiz-score">${correct}/${total}</div>
      <p>${msg}</p>
      <p style="margin-top:0.5rem">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</p>
    `;
    resultDiv.style.display = 'block';
  }
  markLessonDone(lang, lessonId, stars);
  updateSidebar(lang);
  setTimeout(() => showStarsModal(stars, msg), 400);
}

// Update sidebar with done/star state
function updateSidebar(lang) {
  const prog = getLessonsProgress(lang);
  document.querySelectorAll('.sidebar-item[data-lesson]').forEach(item => {
    const id = item.dataset.lesson;
    if (prog[id]) {
      item.classList.add('done');
      const starEl = item.querySelector('.sidebar-star');
      if (starEl) starEl.textContent = '⭐'.repeat(prog[id].stars);
    }
  });
}

// Update progress bar
function updateProgressBar(lang, currentIdx, total) {
  const prog = getLessonsProgress(lang);
  const done = Object.keys(prog).length;
  const pct = Math.round((done / total) * 100);
  const bar = document.getElementById('progress-fill');
  if (bar) bar.style.width = pct + '%';
  const label = document.getElementById('progress-label');
  if (label) label.textContent = pct + '%';
}

// Init on load
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  const lang = document.body.dataset.lang;
  if (lang) updateSidebar(lang);
});

(function () {
  const quiz = createQuiz(QUESTIONS);
  const s = quiz.state;
  const $ = (id) => document.getElementById(id);

  function render(moveFocus) {
    $("quiz").hidden = s.finished;
    $("results").hidden = !s.finished;
    $("score").textContent = s.score;
    if (s.finished) {
      $("final").textContent = `You scored ${s.score} out of ${QUESTIONS.length}.`;
      if (moveFocus) $("again").focus();
      return;
    }
    const q = quiz.current();
    $("progress-text").textContent = `Question ${s.index + 1} of ${QUESTIONS.length}`;
    const bar = $("bar");
    bar.setAttribute("aria-valuemax", QUESTIONS.length);
    bar.setAttribute("aria-valuenow", s.index);
    $("bar-fill").style.width = (s.index / QUESTIONS.length) * 100 + "%";
    $("question").textContent = q.q;
    $("feedback").textContent = "";
    $("feedback").className = "";
    $("next").hidden = true;
    $("next").textContent = s.index + 1 >= QUESTIONS.length ? "See results" : "Next";
    const box = $("options");
    box.textContent = "";
    q.options.forEach((text, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.textContent = `${i + 1}. ${text}`;
      b.addEventListener("click", () => choose(i));
      box.appendChild(b);
    });
    if (moveFocus) box.firstChild.focus();
  }

  function choose(i) {
    const r = quiz.choose(i);
    if (!r) return;
    const btns = document.querySelectorAll(".option");
    btns.forEach((b, j) => {
      b.disabled = true;
      if (j === r.answer) b.classList.add("correct");
      else if (j === i) b.classList.add("wrong");
    });
    $("score").textContent = s.score;
    $("feedback").textContent = r.correct ? "✓ Correct!" : `✗ Not quite. The answer is "${quiz.current().options[r.answer]}".`;
    $("feedback").className = r.correct ? "ok" : "bad";
    $("next").hidden = false;
    $("next").focus();
  }

  $("next").addEventListener("click", () => { quiz.next(); render(true); });
  $("restart").addEventListener("click", () => { quiz.restart(); render(true); });
  $("again").addEventListener("click", () => { quiz.restart(); render(true); });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || s.finished) return;
    if (!/^[1-9]$/.test(e.key)) return;
    choose(Number(e.key) - 1);
  });
  render();
})();

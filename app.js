(function () {
  var questions = window.MINDSPRINT_QUESTIONS;
  var $ = function (id) { return document.getElementById(id); };
  var current = 0, score = 0, answered = false;

  function setProgress(done) {
    var pct = Math.round((done / questions.length) * 100);
    $("progress-bar").setAttribute("aria-valuenow", String(pct));
    $("progress-fill").style.width = pct + "%";
  }

  function render() {
    var q = questions[current];
    answered = false;
    $("score").textContent = String(score);
    $("progress-label").textContent = "Question " + (current + 1) + " of " + questions.length;
    setProgress(current);
    $("question-text").textContent = q.question;
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("next-btn").hidden = true;
    $("next-btn").textContent = current === questions.length - 1 ? "See results" : "Next question";
    var box = $("options");
    box.innerHTML = "";
    q.options.forEach(function (text, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.textContent = (i + 1) + ". " + text;
      b.addEventListener("click", function () { choose(i); });
      box.appendChild(b);
    });
  }

  function focusFirst() {
    var b = $("options").querySelector(".option");
    if (b) b.focus();
  }

  function setFeedback(glyph, text, cls) {
    var fb = $("feedback");
    fb.textContent = "";
    var g = document.createElement("span");
    g.setAttribute("aria-hidden", "true");
    g.textContent = glyph + " ";
    fb.appendChild(g);
    fb.appendChild(document.createTextNode(text));
    fb.className = cls;
  }

  function choose(i) {
    if (answered || $("quiz").hidden) return;
    var q = questions[current];
    var btns = Array.prototype.slice.call($("options").querySelectorAll(".option"));
    if (i < 0 || i >= btns.length) return;
    answered = true;
    btns.forEach(function (b) { b.disabled = true; });
    if (i === q.answer) {
      score++;
      btns[i].classList.add("is-correct");
      setFeedback("✓", "Correct! Nice work.", "feedback feedback--correct");
    } else {
      btns[i].classList.add("is-incorrect");
      btns[q.answer].classList.add("is-correct");
      setFeedback("✗", "Not quite. The correct answer is " + q.options[q.answer] + ".", "feedback feedback--incorrect");
    }
    $("score").textContent = String(score);
    $("next-btn").hidden = false;
    $("next-btn").focus();
  }

  function next() {
    if (current < questions.length - 1) { current++; render(); focusFirst(); return; }
    setProgress(questions.length);
    $("quiz").hidden = true;
    $("results").hidden = false;
    $("results-score").textContent = "You scored " + score + " out of " + questions.length;
  }

  function restart() {
    current = 0; score = 0;
    $("results").hidden = true;
    $("quiz").hidden = false;
    render();
    focusFirst();
  }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^[1-9]$/.test(e.key)) return;
    choose(Number(e.key) - 1);
  }

  $("next-btn").addEventListener("click", next);
  $("restart-btn").addEventListener("click", restart);
  // Replace any listener from a previous evaluation so it registers once.
  if (window.__msKeyHandler) document.removeEventListener("keydown", window.__msKeyHandler);
  window.__msKeyHandler = onKey;
  document.addEventListener("keydown", onKey);
  render();
})();

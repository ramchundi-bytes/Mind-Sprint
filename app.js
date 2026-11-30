(function () {
  var Q = [
    { q: "What is the capital of Australia?", o: ["Sydney", "Canberra", "Melbourne", "Perth"], a: 1 },
    { q: "Which planet is known as the Red Planet?", o: ["Venus", "Mars", "Jupiter"], a: 1 },
    { q: "How many sides does a hexagon have?", o: ["5", "6", "7", "8"], a: 1 },
    { q: "Which gas do plants absorb?", o: ["Oxygen", "Nitrogen", "Carbon dioxide"], a: 2 },
    { q: "Who wrote 'Hamlet'?", o: ["Dickens", "Shakespeare", "Austen"], a: 1 }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var i = 0, score = 0, answered = false, done = false;

  function setProgress(n) {
    var p = $("progress");
    p.setAttribute("aria-valuemin", "0");
    p.setAttribute("aria-valuemax", String(Q.length));
    p.setAttribute("aria-valuenow", String(n));
    $("progress-fill").style.width = (n / Q.length * 100) + "%";
  }
  function render(focus) {
    answered = false;
    $("question").textContent = (i + 1) + ". " + Q[i].q;
    $("feedback").textContent = "";
    var box = $("options"); box.innerHTML = "";
    Q[i].o.forEach(function (t, k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "option"; b.dataset.index = k;
      var m = document.createElement("span"); m.className = "mark"; m.setAttribute("aria-hidden", "true");
      b.appendChild(m); b.appendChild(document.createTextNode(" " + t));
      b.addEventListener("click", function () { choose(k); });
      box.appendChild(b);
    });
    var n = $("next"); n.disabled = true;
    n.textContent = i === Q.length - 1 ? "See results" : "Next";
    if (focus) box.firstChild.focus();
  }
  function choose(k) {
    if (answered || done) return;
    answered = true;
    var ok = k === Q[i].a, btns = $("options").children;
    if (ok) score++;
    btns[k].classList.add(ok ? "correct" : "incorrect");
    btns[k].firstChild.textContent = ok ? "✓" : "✗";
    if (!ok) { btns[Q[i].a].classList.add("correct"); btns[Q[i].a].firstChild.textContent = "✓"; }
    Array.prototype.forEach.call(btns, function (b) { b.setAttribute("aria-disabled", "true"); });
    $("score").textContent = score;
    $("feedback").textContent = ok ? "Correct!" : "Incorrect. The answer is " + Q[i].o[Q[i].a] + ".";
    setProgress(i + 1);
    $("next").disabled = false;
    $("next").focus();
  }
  function next() {
    if (!answered) return;
    if (i === Q.length - 1) {
      done = true;
      $("quiz").hidden = true; $("results").hidden = false;
      $("final").textContent = "You scored " + score + " out of " + Q.length + ".";
      $("play-again").focus();
    } else { i++; render(true); }
  }
  function restart() {
    i = 0; score = 0; done = false;
    $("score").textContent = 0; setProgress(0);
    $("results").hidden = true; $("quiz").hidden = false;
    render(true);
  }
  $("next").addEventListener("click", next);
  $("play-again").addEventListener("click", restart);
  document.addEventListener("keydown", function (e) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || done) return;
    if (!/^[1-9]$/.test(e.key)) return;
    var k = Number(e.key) - 1;
    if (k < Q[i].o.length) choose(k);
  });
  setProgress(0); render(false);
})();

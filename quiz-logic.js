/* Pure quiz state machine (no DOM) so it can be unit tested. */
function createQuiz(questions) {
  const s = { index: 0, score: 0, answered: false, finished: false, picked: null };
  const cur = () => questions[s.index];
  return {
    state: s,
    current: cur,
    choose(i) {
      if (s.finished || s.answered) return null;
      if (!Number.isInteger(i) || i < 0 || i >= cur().options.length) return null;
      s.answered = true; s.picked = i;
      const correct = i === cur().answer;
      if (correct) s.score++;
      return { correct, answer: cur().answer };
    },
    next() {
      if (s.finished || !s.answered) return;
      if (s.index + 1 >= questions.length) s.finished = true;
      else { s.index++; s.answered = false; s.picked = null; }
    },
    restart() { s.index = 0; s.score = 0; s.answered = false; s.finished = false; s.picked = null; }
  };
}
if (typeof module !== "undefined") module.exports = createQuiz;

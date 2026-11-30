const test = require("node:test");
const assert = require("node:assert");
const createQuiz = require("../quiz-logic.js");
const Q = require("../questions.js");

test("correct answer scores once; second choose ignored", () => {
  const q = createQuiz(Q);
  assert.equal(q.choose(Q[0].answer).correct, true);
  assert.equal(q.choose(Q[0].answer), null);
  assert.equal(q.state.score, 1);
});
test("wrong answer reports the correct one", () => {
  const q = createQuiz(Q);
  const r = q.choose((Q[0].answer + 1) % 4);
  assert.equal(r.correct, false);
  assert.equal(q.state.score, 0);
});
test("rejects negative, out-of-range, non-integer indexes", () => {
  const q = createQuiz(Q);
  for (const i of [-1, 4, 99, 1.5, NaN, "1", undefined]) assert.equal(q.choose(i), null);
  assert.equal(q.state.answered, false);
});
test("next requires an answer; finishes after last; choose ignored when finished", () => {
  const q = createQuiz(Q);
  q.next(); assert.equal(q.state.index, 0);
  Q.forEach((x) => { q.choose(x.answer); q.next(); });
  assert.equal(q.state.finished, true);
  assert.equal(q.state.score, Q.length);
  assert.equal(q.choose(0), null);
});
test("restart resets state", () => {
  const q = createQuiz(Q);
  q.choose(Q[0].answer); q.next(); q.restart();
  assert.deepEqual(q.state, { index: 0, score: 0, answered: false, finished: false, picked: null });
});

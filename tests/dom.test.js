const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const { JSDOM } = require("jsdom");
const Q = require("../questions.js");
const r = (f) => fs.readFileSync(__dirname + "/../" + f, "utf8");

function load() {
  const dom = new JSDOM(r("index.html").replace(/<script[^>]*><\/script>/g, ""), { runScripts: "outside-only" });
  dom.window.eval(r("questions.js").replace(/if \(typeof module[^\n]*/, "") + r("quiz-logic.js").replace(/if \(typeof module[^\n]*/, "") + r("app.js"));
  return dom.window;
}
const press = (w, key, init = {}) => w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true, ...init }));
const $ = (w, id) => w.document.getElementById(id);

test("number key answers, shows feedback and Next; focus moves on Next", () => {
  const w = load();
  press(w, String(Q[0].answer + 1));
  assert.equal($(w, "score").textContent, "1");
  assert.match($(w, "feedback").textContent, /Correct/);
  assert.equal($(w, "next").hidden, false);
  $(w, "next").click();
  assert.equal(w.document.activeElement.className, "option");
  assert.equal($(w, "bar").getAttribute("aria-valuenow"), "1");
});
test("key 0 and out-of-range keys ignored", () => {
  const w = load();
  for (const k of "056789") press(w, k);
  assert.equal($(w, "score").textContent, "0");
  assert.equal($(w, "next").hidden, true);
});
test("keys ignored on results; last button says See results; replay works", () => {
  const w = load();
  Q.forEach((q, i) => {
    press(w, String(q.answer + 1));
    if (i === Q.length - 1) assert.equal($(w, "next").textContent, "See results");
    $(w, "next").click();
  });
  assert.equal($(w, "results").hidden, false);
  assert.match($(w, "final").textContent, /5 out of 5/);
  press(w, "1"); assert.equal($(w, "score").textContent, "5");
  $(w, "again").click();
  assert.equal($(w, "results").hidden, true);
  assert.equal($(w, "score").textContent, "0");
  press(w, String(Q[0].answer + 1)); assert.equal($(w, "score").textContent, "1");
});
test("mid-quiz Restart resets score, feedback, progress", () => {
  const w = load();
  press(w, String(Q[0].answer + 1)); $(w, "next").click();
  $(w, "restart").click();
  assert.equal($(w, "score").textContent, "0");
  assert.equal($(w, "feedback").textContent, "");
  assert.equal($(w, "bar").getAttribute("aria-valuenow"), "0");
});
test("modifier keys ignored; no nested aria-live", () => {
  const w = load();
  press(w, "1", { ctrlKey: true });
  assert.equal($(w, "next").hidden, true);
  w.document.querySelectorAll("[aria-live]").forEach((e) => assert.equal(e.querySelector("[aria-live]"), null));
});

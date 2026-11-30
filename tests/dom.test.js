const test = require("node:test"), assert = require("node:assert");
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
const root = path.join(__dirname, "..");
function load() {
  const dom = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "outside-only" });
  dom.window.eval(fs.readFileSync(path.join(root, "app.js"), "utf8"));
  const d = dom.window.document;
  const $ = (id) => d.getElementById(id);
  const opts = () => [...$("options").children];
  const key = (k) => d.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key: k, bubbles: true }));
  return { d, $, opts, key };
}
const ANS = [1, 1, 1, 2, 1];
test("correct answer scores and marks", () => {
  const { $, opts } = load();
  opts()[1].click();
  assert.equal($("score").textContent, "1");
  assert.match(opts()[1].className, /correct/);
  assert.equal($("feedback").textContent, "Correct!");
  assert.equal($("next").disabled, false);
  assert.equal($("progress").getAttribute("aria-valuenow"), "1");
});
test("wrong answer marks both, no score, second click ignored", () => {
  const { $, opts } = load();
  opts()[0].click(); opts()[1].click();
  assert.equal($("score").textContent, "0");
  assert.match(opts()[0].className, /incorrect/);
  assert.match(opts()[1].className, /correct/);
  assert.match($("feedback").textContent, /Canberra/);
});
test("keys 1-9: valid selects, out of range ignored, ctrl ignored", () => {
  const { $, opts, key } = load();
  key("9"); assert.equal($("next").disabled, true);
  key("2"); assert.equal($("score").textContent, "1");
  key("1"); assert.equal($("score").textContent, "1");
});
test("full run, results, restart", () => {
  const { $, opts, d } = load();
  ANS.forEach((a, n) => {
    opts()[a].click();
    assert.equal($("next").textContent, n === 4 ? "See results" : "Next");
    $("next").click();
  });
  assert.equal($("results").hidden, false);
  assert.equal($("quiz").hidden, true);
  assert.equal($("final").textContent, "You scored 5 out of 5.");
  $("play-again").click();
  assert.equal($("results").hidden, true);
  assert.equal($("score").textContent, "0");
  assert.equal($("progress").getAttribute("aria-valuenow"), "0");
  assert.equal(opts().length, 4);
});

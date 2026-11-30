const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const appSrc = fs.readFileSync(path.join(root, "app.js"), "utf8");
const questionsSrc = fs.readFileSync(path.join(root, "questions.js"), "utf8");

async function loadApp() {
  document.documentElement.innerHTML = html
    .replace(/<script[^>]*><\/script>/g, "")
    .replace(/^[\s\S]*?<html[^>]*>/i, "")
    .replace(/<\/html>[\s\S]*$/i, "");
  window.eval(questionsSrc);
  window.eval(appSrc);
}

describe("initial state", () => {
  const $ = (id) => document.getElementById(id);
  beforeEach(async () => { await loadApp(); });
  test("shows first question", () => {
    const q = window.MINDSPRINT_QUESTIONS;
    expect(q.length).toBeGreaterThan(1);
    expect($("question-text").textContent).toBe(q[0].question);
    expect($("score").textContent).toBe("0");
    expect($("results").hidden).toBe(true);
    expect($("next-btn").hidden).toBe(true);
  });
  test("clicking wrong option gives feedback and reveals answer", () => {
    const q = window.MINDSPRINT_QUESTIONS[0];
    const w = (q.answer + 1) % q.options.length;
    const o = Array.from($("options").querySelectorAll(".option"));
    o[w].click();
    expect(o[w].classList.contains("is-incorrect")).toBe(true);
    expect(o[q.answer].classList.contains("is-correct")).toBe(true);
    expect($("feedback").className).toContain("feedback--incorrect");
  });
});

describe("results screen", () => {
  const $ = (id) => document.getElementById(id);
  const Qs = () => window.MINDSPRINT_QUESTIONS;
  const opts = () => Array.from($("options").querySelectorAll(".option"));
  const wrongIdx = (q) => (q.answer + 1) % q.options.length;

  function playAll(pick) {
    Qs().forEach((q, i) => {
      opts()[pick(q, i)].click();
      $("next-btn").click();
    });
  }

  beforeEach(async () => {
    await loadApp();
  });

  test("results: all correct", () => {
    playAll((q) => q.answer);
    const n = Qs().length;
    expect($("results").hidden).toBe(false);
    expect($("quiz").hidden).toBe(true);
    const text = $("results-score").textContent;
    expect(text).toContain(String(n));
    expect(text).toBe("You scored " + n + " out of " + n);
    expect($("progress-bar").getAttribute("aria-valuenow")).toBe("100");
    expect($("progress-fill").style.width).toBe("100%");
  });

  test("results: all wrong shows zero", () => {
    playAll(wrongIdx);
    expect($("results").hidden).toBe(false);
    expect($("results-score").textContent).toBe(
      "You scored 0 out of " + Qs().length
    );
  });

  test("results: mixed answers show the exact count", () => {
    playAll((q, i) => (i === 0 ? q.answer : wrongIdx(q)));
    expect($("results-score").textContent).toBe(
      "You scored 1 out of " + Qs().length
    );
  });

  test("results: last question's button reads 'See results'", () => {
    const Q = Qs();
    for (let i = 0; i < Q.length - 1; i++) {
      opts()[Q[i].answer].click();
      expect($("next-btn").textContent).toBe("Next question");
      $("next-btn").click();
    }
    expect($("next-btn").textContent).toBe("See results");
  });

  test("results: not shown before the last question is answered", () => {
    const Q = Qs();
    for (let i = 0; i < Q.length - 1; i++) {
      opts()[Q[i].answer].click();
      $("next-btn").click();
    }
    expect($("results").hidden).toBe(true);
    expect($("quiz").hidden).toBe(false);
  });
});

describe("restart", () => {
  const $ = (id) => document.getElementById(id);
  const Qs = () => window.MINDSPRINT_QUESTIONS;
  const opts = () => Array.from($("options").querySelectorAll(".option"));

  test('focus moves to Next after answering', async () => {
    await loadApp();
    document.querySelector('.option').click();
    expect(document.activeElement.id).toBe('next-btn');
  });

  test('focus goes to first option after Next and after Restart', async () => {
    await loadApp();
    const n = Qs().length;
    for (let k = 0; k < n; k++) {
      opts()[0].click();
      $("next-btn").click();
      if (k < n - 1) {
        expect($("progress-label").textContent).toBe("Question " + (k + 2) + " of " + n);
        expect(document.activeElement).toBe(opts()[0]);
      }
    }
    $("restart-btn").click();
    expect(document.activeElement).toBe(opts()[0]);
  });

  test('feedback glyph is aria-hidden', async () => {
    await loadApp();
    opts()[0].click();
    expect($("feedback").querySelector("span").getAttribute("aria-hidden")).toBe("true");
  });

  function finish(allCorrect) {
    Qs().forEach((q) => {
      const i = allCorrect ? q.answer : (q.answer + 1) % q.options.length;
      opts()[i].click();
      $("next-btn").click();
    });
  }

  beforeEach(async () => {
    await loadApp();
    finish(true);
  });

  test("restart: returns to a clean first question", () => {
    $("restart-btn").click();
    expect($("results").hidden).toBe(true);
    expect($("quiz").hidden).toBe(false);
    expect($("score").textContent).toBe("0");
    expect($("progress-label").textContent).toBe(
      "Question 1 of " + Qs().length
    );
    expect($("question-text").textContent).toBe(Qs()[0].question);
    expect($("progress-bar").getAttribute("aria-valuenow")).toBe("0");
    expect($("feedback").textContent).toBe("");
    expect($("next-btn").hidden).toBe(true);
    expect(opts().length).toBe(Qs()[0].options.length);
    expect(opts().every((b) => !b.disabled)).toBe(true);
    expect(
      opts().some((b) => b.classList.contains("is-correct") ||
                         b.classList.contains("is-incorrect"))
    ).toBe(false);
  });

  test("restart: score does not carry over into the second run", () => {
    $("restart-btn").click();
    finish(false);
    expect($("results-score").textContent).toBe(
      "You scored 0 out of " + Qs().length
    );
  });

  test("restart: second perfect run reports full score, not doubled", () => {
    $("restart-btn").click();
    finish(true);
    const n = Qs().length;
    expect($("results-score").textContent).toBe(
      "You scored " + n + " out of " + n
    );
  });

  test("restart: answering works normally after restart", () => {
    $("restart-btn").click();
    opts()[Qs()[0].answer].click();
    expect($("score").textContent).toBe("1");
    expect($("feedback").className).toContain("feedback--correct");
    expect($("next-btn").hidden).toBe(false);
  });
});

describe("keyboard shortcuts", () => {
  const $ = (id) => document.getElementById(id);
  const Qs = () => window.MINDSPRINT_QUESTIONS;
  const opts = () => Array.from($("options").querySelectorAll(".option"));
  const press = (key) =>
    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

  beforeEach(async () => {
    await loadApp();
  });

  test("keyboard: number key selects the matching option", () => {
    const q = Qs()[0];
    press(String(q.answer + 1));
    expect(opts()[q.answer].classList.contains("is-correct")).toBe(true);
    expect($("score").textContent).toBe("1");
    expect(opts().every((b) => b.disabled)).toBe(true);
    expect($("next-btn").hidden).toBe(false);
  });

  test("keyboard: wrong key marks incorrect and reveals correct answer", () => {
    const q = Qs()[0];
    const w = (q.answer + 1) % q.options.length;
    press(String(w + 1));
    expect(opts()[w].classList.contains("is-incorrect")).toBe(true);
    expect(opts()[q.answer].classList.contains("is-correct")).toBe(true);
    expect($("score").textContent).toBe("0");
  });

  test("keyboard: second press after answering is ignored", () => {
    const q = Qs()[0];
    press(String(q.answer + 1));
    press(String(q.answer + 1));
    press("1");
    expect($("score").textContent).toBe("1");
  });

  test("keyboard: out-of-range and non-numeric keys are ignored", () => {
    ["0", "9", "a", "Enter", " "].forEach((k) => press(k));
    expect(opts().every((b) => !b.disabled)).toBe(true);
    expect($("feedback").textContent).toBe("");
    expect($("next-btn").hidden).toBe(true);
    expect($("score").textContent).toBe("0");
  });

  test("keyboard: ignored while the results screen is showing", () => {
    Qs().forEach((q) => {
      opts()[q.answer].click();
      $("next-btn").click();
    });
    const before = $("results-score").textContent;
    press("1");
    press("2");
    expect($("results").hidden).toBe(false);
    expect($("quiz").hidden).toBe(true);
    expect($("results-score").textContent).toBe(before);
  });

  test("keyboard: works after restart and registers only once", () => {
    Qs().forEach((q) => {
      opts()[q.answer].click();
      $("next-btn").click();
    });
    $("restart-btn").click();
    const q = Qs()[0];
    press(String(q.answer + 1));
    expect($("score").textContent).toBe("1");
  });

  test("keyboard: re-enabled for the next question after Next", () => {
    const Q = Qs();
    press(String(Q[0].answer + 1));
    $("next-btn").click();
    press(String(Q[1].answer + 1));
    expect($("score").textContent).toBe("2");
  });
});

describe("keyboard edge cases and progress", () => {
  const $ = (id) => document.getElementById(id);
  const Qs = () => window.MINDSPRINT_QUESTIONS;
  const opts = () => Array.from($("options").querySelectorAll(".option"));
  const press = (key, init) =>
    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...init }));

  beforeEach(async () => { await loadApp(); });
  afterEach(() => jest.restoreAllMocks());

  test("keys beyond the option count (5-9) are ignored", () => {
    ["5", "6", "7", "8", "9"].forEach((k) => press(k));
    expect($("score").textContent).toBe("0");
    expect(opts().every((b) => !b.disabled)).toBe(true);
  });

  test("modifier keys are ignored", () => {
    const k = String(Qs()[0].answer + 1);
    press(k, { ctrlKey: true });
    press(k, { metaKey: true });
    press(k, { altKey: true });
    expect($("score").textContent).toBe("0");
    expect($("feedback").textContent).toBe("");
  });

  test("exactly one keydown listener is active after loading twice", async () => {
    const add = jest.spyOn(document, "addEventListener");
    const rem = jest.spyOn(document, "removeEventListener");
    await loadApp();
    await loadApp();
    const count = (spy) => spy.mock.calls.filter((c) => c[0] === "keydown").length;
    // First load here removes the handler from beforeEach's load.
    expect(count(add)).toBe(2);
    expect(count(rem)).toBe(2);
    // Net across the whole file: beforeEach's 1 + 2 adds - 2 removes = 1 active.
  });

  test("progress advances per question", () => {
    const n = Qs().length;
    expect($("progress-bar").getAttribute("aria-valuenow")).toBe("0");
    opts()[Qs()[0].answer].click();
    $("next-btn").click();
    const pct = String(Math.round(100 / n));
    expect($("progress-bar").getAttribute("aria-valuenow")).toBe(pct);
    expect($("progress-fill").style.width).toBe(pct + "%");
    expect($("progress-label").textContent).toBe("Question 2 of " + n);
  });

  test("hidden attribute wins over CSS display", () => {
    const css = require("fs").readFileSync(require("path").join(__dirname, "..", "styles.css"), "utf8");
    expect(css).toMatch(/\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  });
});

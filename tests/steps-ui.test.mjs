// A szöveges feladat (A, B, Megoldás) és a becslés felülete, mellettük 5×7-es jegyzetelő.
// Minimális DOM-tesztkeret, nem böngészőteszt. Futtatás: node tests/steps-ui.test.mjs
import assert from "node:assert/strict";
import test from "node:test";

let focused = null;
class Element extends EventTarget {
  constructor(tag) {
    super(); this.tagName = tag.toUpperCase(); this.children = []; this.attrs = {};
    const set = new Set(); this.classList = { add: c => set.add(c), remove: c => set.delete(c), has: c => set.has(c) };
    this.value = ""; this.disabled = false; this.isConnected = true; this.offsetWidth = 1;
  }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  click() { if (!this.disabled) this.dispatchEvent(new Event("click")); }
  select() {}
  focus() { focused = this; this.dispatchEvent(new Event("focus")); }
}
globalThis.document = { createElement: tag => new Element(tag) };
const { numberScratchUI, stepsUI } = await import("../js/pack/answer-ui.js");
const { PACK } = await import("../js/pack/index.js");
const { makeRng } = await import("../js/core/rng.js");

const setup = () => {
  const box = new Element("div"), submits = [];
  const ui = stepsUI(box, { answering: () => true, submit: () => submits.push(ui.read()), focus: n => n.focus() },
    [{ name: "A", label: "madár", correct: 245 }, { name: "B", label: "emlős", correct: 275 }, { name: "Megoldás", label: "", correct: 520 }]);
  const [main, note] = box.children[0].children;
  const [a, b, m] = main.children.map(r => r.children[2]), cells = note.children[0].children;
  const type = (input, v) => { input.value = v; input.dispatchEvent(new Event("input")); };
  const key = (input, k) => input.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: k }));
  return { ui, main, a, b, m, cells, type, key, submits };
};

test("mindhárom mező kell a válaszhoz; Enter a következőre lép, az utolsóból ellenőriz", () => {
  const { ui, a, b, m, type, key, submits } = setup();
  assert.equal(focused, a); assert.equal(ui.read(), null);
  type(a, "2x45"); assert.equal(a.value, "245"); assert.equal(ui.read(), null);
  key(a, "Enter"); assert.equal(focused, b); assert.equal(submits.length, 0);
  type(b, "275"); assert.equal(ui.read(), null); key(b, "Enter"); assert.equal(focused, m); assert.equal(submits.length, 0);
  type(m, "520"); key(m, "Enter"); assert.deepEqual(submits, [[245, 275, 520]]);
});

test("nincs képernyős számbillentyűzet, csak az A, a B és a Megoldás sor", () => {
  assert.equal(setup().main.children.length, 3);
});

test("jegyzetelő: 35 kocka (5 széles, 7 magas), nyilak és a háló széle; a válaszba nem számít", () => {
  const { ui, cells, type, key } = setup();
  assert.equal(cells.length, 35);
  type(cells[4], "7"); assert.equal(cells[4].value, "7");
  cells[4].focus(); key(cells[4], "ArrowRight"); assert.equal(focused, cells[4]);
  key(cells[4], "ArrowDown"); assert.equal(focused, cells[9]);
  cells[34].focus(); key(cells[34], "ArrowDown"); assert.equal(focused, cells[34]);
  type(cells[9], "-"); assert.equal(cells[9].value, "−");
  type(cells[0], "x"); assert.equal(cells[0].value, "");
  assert.equal(ui.read(), null);
});

test("jegyzetelő: beírás és törlés után a kocka marad aktív, a szomszédhoz nem nyúl", () => {
  const { cells, type } = setup();
  cells[8].focus(); type(cells[8], "1"); assert.equal(focused, cells[8]);
  cells[7].focus(); type(cells[7], "35"); assert.equal(cells[7].value, "5"); assert.equal(focused, cells[7]);
  type(cells[7], ""); assert.equal(focused, cells[7]); assert.equal(cells[8].value, "1");
});

test("markWrong csak a hibás lépést jelöli, a jegyzet megmarad", () => {
  const { ui, a, b, m, cells, type } = setup();
  type(cells[0], "9"); type(a, "245"); type(b, "275"); type(m, "500"); ui.markWrong();
  assert.deepEqual([a, b, m].map(i => i.classList.has("wrong")), [false, false, true]);
  assert.equal(focused, m); assert.equal(cells[0].value, "9");
});

test("showCorrect kitölti a három mezőt, és mindent zárol", () => {
  const { ui, a, b, m, cells } = setup();
  ui.showCorrect();
  assert.deepEqual([a.value, b.value, m.value], ["245", "275", "520"]);
  assert([a, b, m, ...cells].every(x => x.disabled));
});

test("becslés: egy számmező és jegyzetelő; a jegyzet nem válasz, a zárolás a hálóra is érvényes", () => {
  const box = new Element("div");
  const ui = numberScratchUI(box, { answering: () => true, submit() {} }, 670);
  const [main, note] = box.children[0].children, [input] = main.children, cells = note.children[0].children;
  assert.equal(main.children.length, 1); assert.equal(cells.length, 35);
  cells[0].value = "9"; assert.equal(ui.read(), null);
  input.value = "670"; assert.equal(ui.read(), 670);
  ui.showCorrect(); assert.equal(input.value, "670");
  assert([input, ...cells].every(x => x.disabled));
});

test("Mérleg-tó és Ötlet-barlang: minden altípusnál 5×7-es jegyzetelő van a számmező mellett, és nem csúszik fel a hosszú kérdéssorra", () => {
  for (const [topic, subs] of [["igaz", ["kisebb", "tagos", "kozte"]], ["ugyesen", ["koztes", "korrekcio", "eredmeny"]]]) for (const sub of subs) for (let seed = 1; seed <= 20; seed++) {
    const t = PACK.makeTask({ topic, sub }, makeRng(seed)), box = new Element("div");
    const ui = t.render(box, { answering: () => true, submit() {} });
    const wrap = box.children[0], [main, note] = wrap.children, [input] = main.children;
    assert.equal(note.children[0].children.length, 35);
    assert(!wrap.className.includes("ab-up"));
    input.value = String(t.answer.correct); assert.equal(ui.read(), t.answer.correct);
    input.value = ""; ui.showCorrect(); assert.equal(input.value, String(t.answer.correct));
  }
});

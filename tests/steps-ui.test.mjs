// A szöveges feladat (A és B lépés) és a becslés felülete, mellettük 5×5-ös jegyzetelő.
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

const setup = () => {
  const box = new Element("div"), submits = [];
  const ui = stepsUI(box, { answering: () => true, submit: () => submits.push(ui.read()), focus: n => n.focus() },
    [{ label: "emlős", correct: 275 }, { label: "együtt", correct: 520 }]);
  const [main, note] = box.children[0].children;
  const [a, b] = main.children.map(r => r.children[2]), cells = note.children[1].children;
  const type = (input, v) => { input.value = v; input.dispatchEvent(new Event("input")); };
  const key = (input, k) => input.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: k }));
  return { ui, main, a, b, cells, type, key, submits };
};

test("A és B kell a válaszhoz; Enter A-ból B-be lép, B-ből ellenőriz", () => {
  const { ui, a, b, type, key, submits } = setup();
  assert.equal(focused, a); assert.equal(ui.read(), null);
  type(a, "2x75"); assert.equal(a.value, "275"); assert.equal(ui.read(), null);
  key(a, "Enter"); assert.equal(focused, b); assert.equal(submits.length, 0);
  type(b, "520"); key(b, "Enter"); assert.deepEqual(submits, [[275, 520]]);
});

test("nincs képernyős számbillentyűzet, csak az A és a B sor", () => {
  assert.equal(setup().main.children.length, 2);
});

test("jegyzetelő: 25 kocka, nyilak és a háló széle; a válaszba nem számít", () => {
  const { ui, cells, type, key } = setup();
  assert.equal(cells.length, 25);
  type(cells[4], "7"); assert.equal(cells[4].value, "7");
  cells[4].focus(); key(cells[4], "ArrowRight"); assert.equal(focused, cells[4]);
  key(cells[4], "ArrowDown"); assert.equal(focused, cells[9]);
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
  const { ui, a, b, cells, type } = setup();
  type(cells[0], "9"); type(a, "275"); type(b, "500"); ui.markWrong();
  assert.deepEqual([a, b].map(i => i.classList.has("wrong")), [false, true]);
  assert.equal(focused, b); assert.equal(cells[0].value, "9");
});

test("showCorrect kitölti a két lépést, és mindent zárol", () => {
  const { ui, a, b, cells } = setup();
  ui.showCorrect();
  assert.deepEqual([a.value, b.value], ["275", "520"]);
  assert([a, b, ...cells].every(x => x.disabled));
});

test("becslés: egy számmező és jegyzetelő; a jegyzet nem válasz, a zárolás a hálóra is érvényes", () => {
  const box = new Element("div");
  const ui = numberScratchUI(box, { answering: () => true, submit() {} }, 670);
  const [main, note] = box.children[0].children, [input] = main.children, cells = note.children[1].children;
  assert.equal(main.children.length, 1); assert.equal(cells.length, 25);
  cells[0].value = "9"; assert.equal(ui.read(), null);
  input.value = "670"; assert.equal(ui.read(), 670);
  ui.showCorrect(); assert.equal(input.value, "670");
  assert([input, ...cells].every(x => x.disabled));
});

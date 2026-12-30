// A szöveges feladat felülete: A és B lépés, 5×5-ös jegyzetelő, közös számbillentyűzet.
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
  click() { if (!this.disabled) this.dispatchEvent(new Event("click")); }
  select() {}
  focus() { focused = this; this.dispatchEvent(new Event("focus")); }
}
globalThis.document = { createElement: tag => new Element(tag) };
const { stepsUI } = await import("../js/pack/answer-ui.js");

const setup = () => {
  const box = new Element("div"), submits = [];
  const ui = stepsUI(box, { answering: () => true, submit: () => submits.push(ui.read()), focus: n => n.focus() },
    [{ label: "emlős", correct: 275 }, { label: "együtt", correct: 520 }]);
  const [main, note] = box.children[0].children, [rows, pad] = main.children;
  const [a, b] = rows.children.map(r => r.children[2]), cells = note.children[1].children;
  const press = keys => [...keys].forEach(k => pad.children["1234567890+−=⌫".indexOf(k)].click());
  const type = (input, v) => { input.value = v; input.dispatchEvent(new Event("input")); };
  const key = (input, k) => input.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: k }));
  return { ui, a, b, cells, pad, press, type, key, submits };
};

test("A és B kell a válaszhoz; Enter A-ból B-be lép, B-ből ellenőriz", () => {
  const { ui, a, b, type, key, submits } = setup();
  assert.equal(focused, a); assert.equal(ui.read(), null);
  type(a, "2x75"); assert.equal(a.value, "275"); assert.equal(ui.read(), null);
  key(a, "Enter"); assert.equal(focused, b); assert.equal(submits.length, 0);
  type(b, "520"); key(b, "Enter"); assert.deepEqual(submits, [[275, 520]]);
});

test("a számbillentyűzet az aktív mezőbe ír; műveleti jel csak a hálóba kerül", () => {
  const { a, b, cells, press } = setup();
  press("27+5"); assert.equal(a.value, "275");
  b.focus(); press("52⌫"); assert.equal(b.value, "5");
  cells[5].focus(); press("+"); assert.equal(cells[5].value, "+");
  assert.equal(a.value, "275"); assert.equal(b.value, "5");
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
  const { cells, press, type } = setup();
  cells[7].focus(); type(cells[7], "3"); assert.equal(focused, cells[7]);
  type(cells[7], "35"); assert.equal(cells[7].value, "5");
  cells[8].focus(); press("1"); assert.equal(focused, cells[8]);
  press("2"); assert.equal(cells[8].value, "2"); assert.equal(cells[9].value, "");
  press("⌫⌫"); assert.equal(cells[8].value, ""); assert.equal(cells[7].value, "5"); assert.equal(focused, cells[8]);
});

test("markWrong csak a hibás lépést jelöli, a jegyzet megmarad", () => {
  const { ui, a, b, cells, type } = setup();
  type(cells[0], "9"); type(a, "275"); type(b, "500"); ui.markWrong();
  assert.deepEqual([a, b].map(i => i.classList.has("wrong")), [false, true]);
  assert.equal(focused, b); assert.equal(cells[0].value, "9");
});

test("showCorrect kitölti a két lépést, és mindent zárol", () => {
  const { ui, a, b, cells, pad } = setup();
  ui.showCorrect();
  assert.deepEqual([a.value, b.value], ["275", "520"]);
  assert([a, b, ...cells, ...pad.children].every(x => x.disabled));
});

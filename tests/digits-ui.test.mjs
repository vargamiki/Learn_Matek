// A számjegyenkénti válaszfelület (írásbeli összeadás): fókuszsorrend jobbról balra, törlés, jelölés.
// Minimális DOM-tesztkeret, nem böngészőteszt. Futtatás: node tests/digits-ui.test.mjs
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
const { digitsUI } = await import("../js/pack/answer-ui.js");

const setup = correct => {
  const box = new Element("div"), submits = [];
  const ui = digitsUI(box, { answering: () => true, submit: () => submits.push(ui.read()), focus: n => n.focus() }, correct);
  const [row, pad] = box.children;
  const ins = row.children.map(cell => cell.children[0]);
  const keys = pad.children;  // 1..9, 0, ⌫
  const type = (input, d) => { input.value = d; input.dispatchEvent(new Event("input")); };
  const key = (input, k) => input.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: k }));
  return { ui, ins, keys, submits, type, key };
};

test("annyi mező, ahány jegyű az eredmény, a fókusz az egyeseken kezdődik", () => {
  const { ins, ui } = setup(742);
  assert.equal(ins.length, 3);
  assert.equal(focused, ins[2]);
  assert.equal(ui.read(), null);
});

test("beíráskor a fókusz jobbról balra lép, a read a teljes szám", () => {
  const { ins, ui, type } = setup(742);
  type(ins[2], "2"); assert.equal(focused, ins[1]);
  type(ins[1], "4"); assert.equal(focused, ins[0]);
  assert.equal(ui.read(), null);
  type(ins[0], "7"); assert.equal(ui.read(), 742);
});

test("a nem szám karaktert eldobja, a második jegy az utolsóra cserél", () => {
  const { ins, type } = setup(742);
  type(ins[2], "x"); assert.equal(ins[2].value, "");
  type(ins[2], "25"); assert.equal(ins[2].value, "5");
});

test("számbillentyűzet: az aktív mezőbe ír és balra lép; a ⌫ törli az előzőt", () => {
  const { ins, keys, ui } = setup(742);
  keys[1].click();  // 2
  assert.equal(ins[2].value, "2"); assert.equal(focused, ins[1]);
  keys[3].click();  // 4
  assert.equal(ins[1].value, "4"); assert.equal(focused, ins[0]);
  keys[10].click(); // ⌫: a bal szélső üres, ezért a tőle jobbra lévőt törli
  assert.equal(ins[1].value, ""); assert.equal(focused, ins[1]);
  assert.equal(ui.read(), null);
});

test("Backspace üres mezőben a jobb szomszédot törli, Enter ellenőriz", () => {
  const { ins, type, key, submits } = setup(742);
  type(ins[2], "2"); key(ins[1], "Backspace");
  assert.equal(ins[2].value, ""); assert.equal(focused, ins[2]);
  type(ins[2], "2"); type(ins[1], "4"); type(ins[0], "7"); key(ins[0], "Enter");
  assert.deepEqual(submits, [742]);
});

test("markWrong csak a hibás jegyet jelöli, és a jobboldalibb hibásra lép", () => {
  const { ins, ui, type } = setup(742);
  type(ins[2], "9"); type(ins[1], "4"); type(ins[0], "1");
  ui.markWrong();
  assert.deepEqual(ins.map(i => i.classList.has("wrong")), [true, false, true]);
  assert.equal(focused, ins[2]);
  type(ins[2], "2"); assert.equal(ins[2].classList.has("wrong"), false);
});

test("markRight és showCorrect zárol", () => {
  const { ins, ui, type, keys } = setup(742);
  type(ins[2], "2"); type(ins[1], "4"); type(ins[0], "7");
  ui.markRight();
  assert(ins.every(i => i.disabled && i.classList.has("right"))); assert(keys.every(k => k.disabled));
  const b = setup(305); b.ui.showCorrect();
  assert.deepEqual(b.ins.map(i => i.value), ["3", "0", "5"]);
});

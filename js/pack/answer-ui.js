// ===== 3. osztályos matek: saját válaszadó felület – számjegyenkénti beírás =====
// Írásbeli összeadásnál az eredményt jegyenként, jobbról balra haladva kell kiszámolni, ezért annyi mező van,
// ahány jegyű az eredmény (egyesek, tízesek, százasok), és a fókusz az egyesektől indul, balra lép.
// A vezérlő a keret szerződése szerint: read() kötelező, a többi elhagyható. io: { submit, answering, focus? }.
import { el, btn } from "../core/dom.js";
import { numberUI } from "../core/answer-ui.js";
import { readNumber } from "../core/answer-spec.js";

const PLACES = ["egyes", "tízes", "százas", "ezres"];
const LABELS = ["Egyesek jegye", "Tízesek jegye", "Százasok jegye", "Ezresek jegye"];

export function digitsUI(box, io, correct) {
  const want = String(correct).split("");
  const n = want.length;
  let active = null;
  const live = () => io.answering();
  const row = el("div", "ans-row digits");
  // ins[0] a legnagyobb helyiérték (bal szélső), ins[n - 1] az egyesek
  const ins = want.map((_, k) => {
    const place = PLACES[n - 1 - k] || "";
    const input = el("input", "ans-in digit");
    input.type = "text"; input.inputMode = "numeric"; input.autocomplete = "off"; input.maxLength = 1;
    input.setAttribute("aria-label", LABELS[n - 1 - k] || "Jegy");
    input.addEventListener("focus", () => { active = input; input.select?.(); });
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(-1);
      input.classList.remove("wrong");
      if (input.value && k > 0) ins[k - 1].focus();
    });
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) io.submit(); }
      if (e.key === "Backspace" && !input.value && k < n - 1) { e.preventDefault(); ins[k + 1].value = ""; ins[k + 1].focus(); }
    });
    const cell = el("div", "dig");
    cell.append(input, el("small", "soft", place));
    row.append(cell);
    return input;
  });

  const pad = el("div", "numpad");
  const goto = k => { const target = ins[k]; if (target) target.focus(); };
  const put = d => {
    if (!live()) return;
    const k = Math.max(0, ins.indexOf(active));
    ins[k].value = d; ins[k].classList.remove("wrong");
    goto(k > 0 ? k - 1 : k);
  };
  const back = () => {
    if (!live()) return;
    const k = ins.indexOf(active);
    if (k >= 0 && ins[k].value) { ins[k].value = ""; ins[k].focus(); return; }
    if (k >= 0 && k < n - 1) { ins[k + 1].value = ""; goto(k + 1); }
  };
  const padButtons = [..."1234567890", "⌫"].map(d => {
    const b = btn("", d, d === "⌫" ? back : () => put(d));
    b.addEventListener("mousedown", e => e.preventDefault());
    pad.append(b);
    return b;
  });
  box.append(row, pad);
  if (io.focus) io.focus(ins[n - 1]); else setTimeout(() => { if (ins[n - 1].isConnected) ins[n - 1].focus(); }, 30);

  const lock = () => { ins.forEach(i => { i.disabled = true; }); padButtons.forEach(b => { b.disabled = true; }); };
  return {
    auto: false,
    empty: "Töltsd ki az összes mezőt, jobbról balra haladva!",
    read: () => (ins.every(i => i.value !== "") ? Number(ins.map(i => i.value).join("")) : null),
    // csak a hibás jegyeket jelöli; a fókusz a legjobboldalibb hibásra kerül (jobbról balra számolunk)
    markWrong: () => {
      let first = null;
      ins.forEach((i, k) => {
        i.classList.remove("wrong");
        if (i.value !== want[k]) { void i.offsetWidth; i.classList.add("wrong"); first = i; }
      });
      if (first) first.focus();
    },
    markRight: () => { ins.forEach(i => { i.classList.remove("wrong"); i.classList.add("right"); }); lock(); },
    lock,
    showCorrect: () => { ins.forEach((i, k) => { i.value = want[k]; i.classList.remove("wrong"); i.classList.add("right"); }); lock(); },
  };
}

// ===== Négyzethálós jegyzetelő (5 széles, 7 magas): csak segédlet, nem ellenőrizzük és nem mentjük =====
const COLS = 5, ROWS = 7;

// egy kocka egy jel; beírás után a kocka marad aktív (az összeget jobbról balra írjuk), a nyilak a szomszéd kockára visznek
function scratchPad() {
  const grid = el("div", "scratch-grid");
  const cells = Array.from({ length: COLS * ROWS }, (_, k) => {
    const input = el("input", "scratch-cell");
    input.type = "text"; input.inputMode = "numeric"; input.autocomplete = "off";
    input.setAttribute("aria-label", `Jegyzet, ${Math.floor(k / COLS) + 1}. sor, ${k % COLS + 1}. kocka`);
    input.addEventListener("focus", () => input.select?.());
    input.addEventListener("input", () => { input.value = input.value.replace(/-/g, "−").replace(/[^\d+−=]/g, "").slice(-1); });
    input.addEventListener("keydown", e => {
      const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0] }[e.key];
      if (step) { e.preventDefault(); move(k, ...step); }
    });
    grid.append(input);
    return input;
  });
  const move = (k, dr, dc) => {
    const r = Math.floor(k / COLS) + dr, c = k % COLS + dc;
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) cells[r * COLS + c].focus();
  };
  const node = el("div", "scratch");
  // a felirat a háló alatt van, hogy nyitott billentyűzetnél több sor látszódjon
  node.append(grid, el("small", "soft", "✏️ Jegyzetelő (nem kell kitölteni)"));
  return { node, lock: () => cells.forEach(c => { c.disabled = true; }) };
}

// a válaszmezők balra, a jegyzetelő melléjük
function besideScratch(box, main, pad, cls = "") {
  const wrap = el("div", `ab-wrap ${cls}`.trim());
  wrap.append(main, pad.node); box.append(wrap);
}

// ===== Egy szám a válasz, mellette jegyzetelő (becslés, Mérleg-tó, Ötlet-barlang) =====
// up: a háló felcsúszik a kérdés utolsó sora mellé; csak akkor kérd, ha az a sor biztosan rövid (becslés: a + b ≈ ?)
export function numberScratchUI(box, io, correct, { up = false } = {}) {
  const main = el("div", "ab-main"), pad = scratchPad();
  const ui = numberUI(main, io, { read: readNumber, correct });
  besideScratch(box, main, pad, up ? "ab-up" : "");
  const locking = fn => () => { fn(); pad.lock(); };
  return { ...ui, lock: locking(ui.lock), markRight: locking(ui.markRight), showCorrect: locking(ui.showCorrect) };
}

// ===== Szöveges feladat: több mező (A, B, Megoldás) és a jegyzetelő =====
// steps: [{ name, label, correct }, …]; read(): a beírt számok tömbje, vagy null, ha valamelyik mező üres
export function stepsUI(box, io, steps) {
  const main = el("div", "ab-main ab-rows"), pad = scratchPad();
  const ins = steps.map(({ name, label }, k) => {
    const input = el("input", "ans-in short");
    input.type = "text"; input.inputMode = "numeric"; input.autocomplete = "off"; input.maxLength = 4;
    input.setAttribute("aria-label", label ? `${name}: ${label}` : name);
    input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, ""); input.classList.remove("wrong"); });
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat) return;
      if (k < steps.length - 1) ins[k + 1].focus(); else io.submit();
    });
    const line = el("label", "ab-row");
    line.append(el("b", "ab-name", `${name}:`), el("span", "ab-label", label), input);
    main.append(line);
    return input;
  });
  besideScratch(box, main, pad);
  if (io.focus) io.focus(ins[0]); else setTimeout(() => { if (ins[0].isConnected) ins[0].focus(); }, 30);

  const lock = () => { ins.forEach(i => { i.disabled = true; }); pad.lock(); };
  const right = () => { ins.forEach(i => { i.classList.remove("wrong"); i.classList.add("right"); }); lock(); };
  return {
    auto: false,
    empty: "Töltsd ki mind a három mezőt!",
    read: () => (ins.every(i => i.value !== "") ? ins.map(i => Number(i.value)) : null),
    // csak a hibás lépést jelöli; a fókusz az első hibásra kerül
    markWrong: () => {
      const bad = ins.filter((i, k) => Number(i.value) !== steps[k].correct);
      ins.forEach(i => i.classList.remove("wrong"));
      bad.forEach(i => { void i.offsetWidth; i.classList.add("wrong"); });
      if (bad[0]) bad[0].focus();
    },
    markRight: right,
    lock,
    showCorrect: () => { ins.forEach((i, k) => { i.value = String(steps[k].correct); }); right(); },
  };
}

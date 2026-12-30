// ===== 3. osztályos matek: saját válaszadó felület – számjegyenkénti beírás =====
// Írásbeli összeadásnál az eredményt jegyenként, jobbról balra haladva kell kiszámolni, ezért annyi mező van,
// ahány jegyű az eredmény (egyesek, tízesek, százasok), és a fókusz az egyesektől indul, balra lép.
// A vezérlő a keret szerződése szerint: read() kötelező, a többi elhagyható. io: { submit, answering, focus? }.
import { el, btn } from "../core/dom.js";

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

// ===== Szöveges feladat: két lépés (A, B) és egy négyzethálós jegyzetelő =====
// Az A és a B mező számít a válaszba; a négyzetháló csak segédlet: nem ellenőrizzük és nem mentjük.
const GRID = 5;

// steps: [{ label, correct }, …]; read(): a beírt számok tömbje, vagy null, ha valamelyik mező üres
export function stepsUI(box, io, steps) {
  const live = () => io.answering();
  const strip = (input, re, max) => { input.value = input.value.replace(/-/g, "−").replace(re, "").slice(-max); };
  let active = null;
  const field = (cls, label) => {
    const input = el("input", cls);
    input.type = "text"; input.inputMode = "numeric"; input.autocomplete = "off";
    input.setAttribute("aria-label", label);
    input.addEventListener("focus", () => { active = input; });
    return input;
  };

  const rows = el("div", "ab-rows");
  const ins = steps.map(({ label }, k) => {
    const name = "AB"[k], input = field("ans-in short", `${name}: ${label}`);
    input.maxLength = 4;
    input.addEventListener("input", () => { strip(input, /\D/g, 4); input.classList.remove("wrong"); });
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (e.repeat) return;
      if (k < steps.length - 1) ins[k + 1].focus(); else io.submit();
    });
    const line = el("label", "ab-row");
    line.append(el("b", "ab-name", `${name}:`), el("span", "ab-label", label), input);
    rows.append(line);
    return input;
  });

  // a hálóban egy kocka egy jel; beírás után jobbra lép, a nyilak a szomszéd kockára visznek
  const grid = el("div", "scratch-grid");
  const cells = Array.from({ length: GRID * GRID }, (_, k) => {
    const r = Math.floor(k / GRID), c = k % GRID;
    const input = field("scratch-cell", `Jegyzet, ${r + 1}. sor, ${c + 1}. kocka`);
    input.addEventListener("focus", () => input.select?.());
    input.addEventListener("input", () => { strip(input, /[^\d+−=]/g, 1); if (input.value) move(k, 0, 1); });
    input.addEventListener("keydown", e => {
      const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0] }[e.key];
      if (step) { e.preventDefault(); move(k, ...step); }
      else if (e.key === "Backspace" && !input.value) { e.preventDefault(); erase(k); }
    });
    grid.append(input);
    return input;
  });
  const move = (k, dr, dc) => {
    const r = Math.floor(k / GRID) + dr, c = k % GRID + dc;
    if (r >= 0 && r < GRID && c >= 0 && c < GRID) cells[r * GRID + c].focus();
  };
  // teli kockát kiürít; üresnél a sorban eggyel balra lép, és azt üríti ki
  const erase = k => {
    if (!cells[k].value && k % GRID) k--;
    cells[k].value = ""; cells[k].focus();
  };

  const press = key => {
    if (!live()) return;
    const k = cells.indexOf(active);
    if (k >= 0) {
      if (key === "⌫") erase(k); else { cells[k].value = key; move(k, 0, 1); }
      return;
    }
    const input = active || ins[0];
    if (key === "⌫") input.value = input.value.slice(0, -1);
    else if (/\d/.test(key) && input.value.length < 4) input.value += key;
    input.classList.remove("wrong");
    input.focus();
  };
  const pad = el("div", "numpad");
  const padButtons = [..."1234567890+−=", "⌫"].map(key => {
    const b = btn("", key, () => press(key));
    b.addEventListener("mousedown", e => e.preventDefault());
    pad.append(b);
    return b;
  });

  const note = el("div", "scratch");
  note.append(el("small", "soft", "✏️ Jegyzetelő (nem kell kitölteni)"), grid);
  const main = el("div", "ab-main"), wrap = el("div", "ab-wrap");
  main.append(rows, pad); wrap.append(main, note); box.append(wrap);
  if (io.focus) io.focus(ins[0]); else setTimeout(() => { if (ins[0].isConnected) ins[0].focus(); }, 30);

  const lock = () => { [...ins, ...cells, ...padButtons].forEach(x => { x.disabled = true; }); };
  const right = () => { ins.forEach(i => { i.classList.remove("wrong"); i.classList.add("right"); }); lock(); };
  return {
    auto: false,
    empty: "Töltsd ki az A és a B mezőt is!",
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

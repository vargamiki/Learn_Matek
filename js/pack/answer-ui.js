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

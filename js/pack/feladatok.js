// ===== 3. osztályos matek: a feladatgenerátorok (1000-es számkör) =====
// Négy típus, mindegyik { id, subs, gen(sub, rng) } alakú; a gen egy feladatmezőket ad vissza (q, answer, hint, steps).
// A számokat mindig a kapott rng adja, így a teszt magozva ugyanazt kapja vissza.

import { digitsUI, numberScratchUI, stepsUI } from "./answer-ui.js";

const fmt = n => String(n);
// Írásbeli összeadás/kivonás oszlopos kirakása (monospace, jobbra zárt)
const oszlop = (a, op, b, w = 4) => `<pre class="oszlop">${(" " + fmt(a)).padStart(w)}\n${op}${fmt(b).padStart(w - 1)}\n${"─".repeat(w)}</pre>`;
const tizre = n => Math.round(n / 10) * 10;
const hasCarry = (a, b) => ((a % 10) + (b % 10) >= 10) || ((Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) >= 10) || false;

// ---------- 1. Írásbeli összeadás ----------
const IRAS = {
  id: "iras",
  subs: [
    { id: "becsles", name: "Becslés tízesekre kerekítve" },
    { id: "osszead", name: "Írásbeli összeadás" },
  ],
  gen(sub, rng) {
    if (sub === "becsles") {
      let a, b;
      do { a = rng.int(101, 899); b = rng.int(101, 899); } while (a + b > 999 || a % 10 === 0 || b % 10 === 0);
      const ra = tizre(a), rb = tizre(b), ans = ra + rb;
      return {
        q: `<b>Becsülj!</b> Kerekítsd a tagokat tízesekre, és add össze a kerekített számokat:<br>${a} + ${b} ≈ ?`,
        answer: { kind: "number", correct: ans },
        // a számmező mellé jegyzetelő is kerül
        render: (box, io) => numberScratchUI(box, io, ans),
        hint: "Előbb kerekítsd mindkét számot a legközelebbi tízesre.",
        steps: [`${a} ≈ ${ra}`, `${b} ≈ ${rb}`, `${ra} + ${rb} = ${ans}`],
      };
    }
    // osszead: a fele példában van átvitel
    const wantCarry = rng.chance(0.6);
    let a, b;
    do { a = rng.int(101, 899); b = rng.int(101, 899); } while (a + b > 999 || hasCarry(a, b) !== wantCarry);
    const s = a + b;
    return {
      q: `<b>Add össze írásban!</b> Jobbról balra számolj: előbb az egyesek jegyét írd be.${oszlop(a, "+", b)}`,
      // saját felület: egy mező egy jegynek (jobbról balra); a megoldás a szám, a keret ehhez hasonlítja a beírtat
      render: (box, io) => digitsUI(box, io, s),
      solution: s,
      hint: "Egyesek, tízesek, százasok: jobbról balra haladj, és ne felejtsd el az átvitelt!",
      steps: [`Egyesek: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}`, `Tízesek és százasok is ugyanígy, jobbról balra.`, `${a} + ${b} = ${s}`],
      why: () => `Ellenőrzés a tagok felcserélésével: ${b} + ${a} = ${s}. A két eredmény egyezik.`,
    };
  },
};

// ---------- 2. Szöveges feladat: „d-vel kevesebb/több”, összesen ----------
const SZOVEG = [
  { say: (n, d, rel) => `A tanulmányi versenyre ${n} alsó tagozatos tanuló jelentkezett, ${d} fővel ${rel}, mint felsős.`, ask: "Összesen hányan jelentkeztek a versenyre?", a: "felsős tanuló", b: "összes jelentkező" },
  { say: (n, d, rel) => `A könyvtárban ${n} mesekönyv van, ${d} darabbal ${rel}, mint ismeretterjesztő könyv.`, ask: "Hány könyv van összesen a két csoportban?", a: "ismeretterjesztő könyv", b: "összes könyv" },
  { say: (n, d, rel) => `Az állatkertben ${n} madarat számoltak meg, ${d} darabbal ${rel}, mint emlőst.`, ask: "Hány madarat és emlőst számoltak meg együtt?", a: "emlős", b: "madár és emlős együtt" },
  { say: (n, d, rel) => `A kertben ${n} piros virág nyílik, ${d} szállal ${rel}, mint sárga.`, ask: "Hány piros és sárga virág nyílik együtt a kertben?", a: "sárga virág", b: "piros és sárga együtt" },
  { say: (n, d, rel) => `A színház pénztára kedden ${n} jegyet adott el, ${d} darabbal ${rel}, mint szerdán.`, ask: "Hány jegyet adtak el összesen a két napon?", a: "szerdán eladott jegy", b: "a két napon összesen" },
];
const SZOVEGES = {
  id: "szoveges",
  subs: [
    { id: "kevesebb", name: "…-val kevesebb, mint…" },
    { id: "tobb", name: "…-val több, mint…" },
  ],
  gen(sub, rng) {
    const c = rng.pick(SZOVEG), less = sub === "kevesebb";
    let n, d;
    do { n = rng.int(120, 480); d = rng.int(11, 99); } while (less ? n + n + d > 999 : d >= n);
    const other = less ? n + d : n - d, total = n + other;
    const rel = less ? "kevesebb" : "több";
    const tail = `${c.say(n, d, rel)} ${c.ask}`;
    return {
      q: tail,
      // két ellenőrzött lépés: A = a másik csoport, B = az összes; mindkettőnek jónak kell lennie
      render: (box, io) => stepsUI(box, io, [{ label: c.a, correct: other }, { label: c.b, correct: total }]),
      solution: [other, total],
      check: v => ({ ok: Array.isArray(v) && v[0] === other && v[1] === total }),
      correctText: `A: ${other}, B: ${total}`,
      answerText: v => (Array.isArray(v) ? `A: ${v[0]}, B: ${v[1]}` : "–"),
      hint: `Előbb számold ki, mennyi a másik csoport: ${less ? "több" : "kevesebb"}, mint az első.`,
      steps: [
        `A: ${c.a}: ${n} ${less ? "+" : "−"} ${d} = ${other}`,
        `B: ${c.b}: ${n} + ${other} = ${total}`,
      ],
      why: () => `Ellenőrzés: ${other} ${less ? "−" : "+"} ${d} = ${n}, tehát a különbség stimmel.`,
    };
  },
};

// ---------- 3. Mely számok teszik igazzá? ----------
const SHAPES = ["◆", "♠", "♥", "♣", "▲"];
const sumPair = (rng, lo, hi) => { let a, b; do { a = rng.int(lo, hi); b = rng.int(lo, hi); } while (a + b < 300 || a + b > 950); return [a, b]; };
const IGAZ = {
  id: "igaz",
  subs: [
    { id: "kisebb", name: "Mi lehet a legkisebb / legnagyobb?" },
    { id: "tagos", name: "Egyenlőtlenség műveletekkel" },
    { id: "kozte", name: "Két szám között" },
  ],
  gen(sub, rng) {
    const sh = rng.pick(SHAPES);
    if (sub === "kisebb") {
      const [a, b] = sumPair(rng, 120, 700), S = a + b, upper = rng.chance(0.5);
      return upper ? {
        q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} < ${sh}<br>Mi a <b>legkisebb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S + 1 },
        hint: "Számold ki az összeget: a jel helyén ennél nagyobb szám kell.",
        steps: [`${a} + ${b} = ${S}`, `${sh} > ${S}, a legkisebb ilyen egész szám: ${S + 1}`],
      } : {
        q: `<b>Mely számok teszik igazzá?</b><br>${sh} < ${a} + ${b}<br>Mi a <b>legnagyobb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S - 1 },
        hint: "Számold ki az összeget: a jel helyén ennél kisebb szám kell.",
        steps: [`${a} + ${b} = ${S}`, `${sh} < ${S}, a legnagyobb ilyen egész szám: ${S - 1}`],
      };
    }
    if (sub === "tagos") {
      const k = rng.pick([10, 20, 30, 40, 50, 100]); let a, b; do { [a, b] = sumPair(rng, 200, 700); } while (a + b + k + 1 > 999);
      const S = a + b;
      if (rng.chance(0.5)) {
        return {
          q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} > ${sh} + ${k}<br>Mi a <b>legnagyobb</b> egész szám, amit ${sh} helyére írhatsz?`,
          answer: { kind: "number", correct: S - k - 1 },
          hint: `Az összeg ${S}. A ${sh} + ${k}-nak ennél kisebbnek kell lennie.`,
          steps: [`${a} + ${b} = ${S}`, `${sh} + ${k} < ${S}, azaz ${sh} < ${S - k}`, `A legnagyobb ilyen egész szám: ${S - k - 1}`],
        };
      }
      return {
        q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} < ${sh} − ${k}<br>Mi a <b>legkisebb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S + k + 1 },
        hint: `Az összeg ${S}. A ${sh} − ${k}-nak ennél nagyobbnak kell lennie.`,
        steps: [`${a} + ${b} = ${S}`, `${sh} − ${k} > ${S}, azaz ${sh} > ${S + k}`, `A legkisebb ilyen egész szám: ${S + k + 1}`],
      };
    }
    // kozte
    let a, b, c, d, hi, lo;
    do { [a, b] = sumPair(rng, 120, 600); [c, d] = sumPair(rng, 120, 600); hi = a + b; lo = c + d; } while (hi - lo < 5 || hi - lo > 40);
    return {
      q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} > ${sh} > ${c} + ${d}<br>Hány egész szám írható ${sh} helyére?`,
      answer: { kind: "number", correct: hi - lo - 1 },
      hint: "Számold ki mindkét összeget; a két érték között lévő egész számokat keresed.",
      steps: [`${a} + ${b} = ${hi}`, `${c} + ${d} = ${lo}`, `${lo} és ${hi} között: ${lo + 1}-től ${hi - 1}-ig, ez ${hi - lo - 1} szám`],
    };
  },
};

// ---------- 4. Számolj ügyesen! (kerek szám ± korrekció) ----------
const UGYESEN = {
  id: "ugyesen",
  subs: [
    { id: "koztes", name: "Kerek számot adok hozzá" },
    { id: "korrekcio", name: "Mennyit kell visszavenni?" },
    { id: "eredmeny", name: "Összeadás ügyesen" },
    { id: "kivonas", name: "Kivonás ügyesen" },
  ],
  gen(sub, rng) {
    const R = rng.pick([200, 300, 400, 500, 600]), d = rng.int(1, 5), x = R - d;
    if (sub === "kivonas") {
      let b; do { b = rng.int(R + 20, 999); } while (b - x < 0);
      const mid = b - R, res = b - x;
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} − ${x} = ?<br><span class="soft">Segítség: ${x} = ${R} − ${d}, ezért előbb ${R}-at vonj ki, aztán ${d}-t adj vissza.</span>`,
        answer: { kind: "number", correct: res },
        hint: `${b} − ${R} = ${mid}, és mivel ${d}-vel kevesebbet vontál ki a kelleténél, ${d}-t add hozzá.`,
        steps: [`${b} − ${R} = ${mid}`, `${mid} + ${d} = ${res}`],
      };
    }
    let b; do { b = rng.int(101, 899); } while (b + R > 999);
    const mid = b + R, res = b + x;
    if (sub === "koztes") {
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} + ${x} = ?<br>A kerek szám segít: ${x} helyett adj hozzá ${R}-at.<br><b>${b} + ${R} = ?</b>`,
        answer: { kind: "number", correct: mid },
        hint: "Kerek százasokat könnyű fejben hozzáadni.",
        steps: [`${b} + ${R} = ${mid}`, `Mivel ${d}-vel többet adtál hozzá, ${d}-t vissza kell venni: ${mid} − ${d} = ${res}`],
      };
    }
    if (sub === "korrekcio") {
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} + ${x} helyett kiszámoltad: ${b} + ${R} = ${mid}.<br>Mennyit kell ebből <b>levonnod</b>, hogy a ${b} + ${x} eredményét kapd?`,
        answer: { kind: "number", correct: d },
        hint: `Nézd meg, mennyivel van ${x} a ${R} alatt.`,
        steps: [`${R} − ${x} = ${d}`, `${mid} − ${d} = ${res}`],
      };
    }
    return {
      q: `<b>Számolj ügyesen!</b><br>${b} + ${x} = ?<br><span class="soft">Segítség: ${x} = ${R} − ${d}, ezért ${R}-at adj hozzá, és vonj le ${d}-t.</span>`,
      answer: { kind: "number", correct: res },
      hint: `${b} + ${R} = ${mid}. Ebből vonj le ${d}-t.`,
      steps: [`${b} + ${R} = ${mid}`, `${mid} − ${d} = ${res}`],
    };
  },
};

export const TYPES = [IRAS, SZOVEGES, IGAZ, UGYESEN];
export const typeById = id => TYPES.find(t => t.id === id);

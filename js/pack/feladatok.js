// ===== 3. osztályos matek: a feladatgenerátorok (1000-es számkör) =====
// Négy típus, mindegyik { id, subs, gen(sub, rng) } alakú; a gen feladatmezőket ad vissza (q, answer, hint, steps, helpSteps).
// helpSteps: a ❓ súgó lépései. Levezetnek a megoldásig (ökölszabállyal, ha van), de a végeredmény helyén „?” áll.
// off: true egy altípuson: most nem jön elő (a neve a régi naplóhoz megmarad); visszakapcsolás: az off törlése.
// Háromjegyű szám írásbeli kivonása még egyik feladatban sincs: csak kerek tízes vagy egyjegyű szám vonható ki.
// A számokat mindig a kapott rng adja, így a teszt magozva ugyanazt kapja vissza.

import { digitsUI, numberScratchUI, stepsUI } from "./answer-ui.js";

const fmt = n => String(n);
// egy számmezős feladat, a mező mellett 5×7-es jegyzetelővel
const withPad = t => ({ ...t, render: (box, io) => numberScratchUI(box, io, t.answer.correct) });
// Írásbeli összeadás/kivonás oszlopos kirakása (monospace, jobbra zárt)
const oszlop = (a, op, b, w = 4) => `<pre class="oszlop">${(" " + fmt(a)).padStart(w)}\n${op}${fmt(b).padStart(w - 1)}\n${"─".repeat(w)}</pre>`;
const tizre = n => Math.round(n / 10) * 10;
// 1–5 ragos alakja: „1-et”, „1-gyel”
const TARGY = { 1: "1-et", 2: "2-t", 3: "3-at", 4: "4-et", 5: "5-öt" };
const VAL = { 1: "1-gyel", 2: "2-vel", 3: "3-mal", 4: "4-gyel", 5: "5-tel" };
const kerekites = n => `${n}: az egyesek jegye ${n % 10}, ezért ${n % 10 < 5 ? "lefelé" : "felfelé"} kerekítünk: ${n} ≈ ${tizre(n)}`;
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
        render: (box, io) => numberScratchUI(box, io, ans, { up: true }),
        hint: "Nézd az egyesek jegyét: 0, 1, 2, 3, 4 esetén lefelé, 5, 6, 7, 8, 9 esetén felfelé kerekíts!",
        steps: [kerekites(a), kerekites(b), `${ra} + ${rb} = ${ans}`],
        helpSteps: [
          "Ökölszabály: nézd az egyesek jegyét! 0, 1, 2, 3, 4 esetén lefelé, 5, 6, 7, 8, 9 esetén felfelé kerekítünk.",
          kerekites(a), kerekites(b), `Most add össze a kerekített számokat: ${ra} + ${rb} = ?`,
        ],
      };
    }
    // osszead: a fele példában van átvitel
    const wantCarry = rng.chance(0.6);
    let a, b;
    do { a = rng.int(101, 899); b = rng.int(101, 899); } while (a + b > 999 || hasCarry(a, b) !== wantCarry);
    const s = a + b;
    // oszloponként: a két jegy, az előző oszlopból átvitt 1, és az oszlop összege
    const cols = []; let carry = 0;
    for (const [name, h] of [["Egyesek", 1], ["Tízesek", 10], ["Százasok", 100]]) {
      const x = Math.floor(a / h) % 10, y = Math.floor(b / h) % 10, sum = x + y + carry;
      cols.push({ name, sum, expr: `${x} + ${y}${carry ? " + 1 (az átvitt)" : ""}` });
      carry = sum >= 10 ? 1 : 0;
    }
    const colText = c => `${c.name}: ${c.expr} = ${c.sum}${c.sum >= 10 ? `. Leírod: ${c.sum % 10}, és 1-et átviszel a következő oszlopba.` : `. Leírod: ${c.sum}.`}`;
    return {
      q: `<b>Add össze írásban!</b> Jobbról balra számolj: előbb az egyesek jegyét írd be.${oszlop(a, "+", b)}`,
      // saját felület: egy mező egy jegynek (jobbról balra); a megoldás a szám, a keret ehhez hasonlítja a beírtat
      render: (box, io) => digitsUI(box, io, s),
      solution: s,
      hint: "Egyesek, tízesek, százasok: jobbról balra haladj, és ne felejtsd el az átvitelt!",
      steps: [...cols.map(colText), `${a} + ${b} = ${s}`],
      helpSteps: [
        "Ökölszabály: jobbról balra, oszloponként számolj! Ha egy oszlopban 10 vagy több jön ki, az egyeseit írd le, és 1-et vigyél át balra.",
        colText(cols[0]), `${cols[1].name}: ${cols[1].expr} = ?`, `${cols[2].name}: add össze a két jegyet, és ha a tízeseknél volt átvitel, azt is!`,
      ],
      why: () => `Ellenőrzés a tagok felcserélésével: ${b} + ${a} = ${s}. A két eredmény egyezik.`,
    };
  },
};

// ---------- 2. Szöveges feladat: „d-vel kevesebb/több”, összesen ----------
// a: a szövegben megadott csoport, b: a kiszámolandó csoport
const SZOVEG = [
  { say: (n, d, rel) => `A tanulmányi versenyre ${n} alsó tagozatos tanuló jelentkezett, ${d} fővel ${rel}, mint felsős.`, ask: "Összesen hányan jelentkeztek a versenyre?", a: "alsó tagozatos tanuló", b: "felsős tanuló" },
  { say: (n, d, rel) => `A könyvtárban ${n} mesekönyv van, ${d} darabbal ${rel}, mint ismeretterjesztő könyv.`, ask: "Hány könyv van összesen a két csoportban?", a: "mesekönyv", b: "ismeretterjesztő könyv" },
  { say: (n, d, rel) => `Az állatkertben ${n} madarat számoltak meg, ${d} darabbal ${rel}, mint emlőst.`, ask: "Hány madarat és emlőst számoltak meg együtt?", a: "madár", b: "emlős" },
  { say: (n, d, rel) => `A kertben ${n} piros virág nyílik, ${d} szállal ${rel}, mint sárga.`, ask: "Hány piros és sárga virág nyílik együtt a kertben?", a: "piros virág", b: "sárga virág" },
  { say: (n, d, rel) => `A színház pénztára kedden ${n} jegyet adott el, ${d} darabbal ${rel}, mint szerdán.`, ask: "Hány jegyet adtak el összesen a két napon?", a: "kedden eladott jegy", b: "szerdán eladott jegy" },
  // K-pop, Barbie, matricák
  { say: (n, d, rel) => `Rumi ${n} démont győzött le, ${d} démonnal ${rel}et, mint Mira.`, ask: "Hány démont győztek le ketten együtt?", a: "Rumi legyőzött démonjai", b: "Mira legyőzött démonjai" },
  { say: (n, d, rel) => `Zoey ${n} pólót dedikált a koncert után, ${d} darabbal ${rel}et, mint Rumi.`, ask: "Hány pólót dedikáltak ketten együtt?", a: "Zoey pólói", b: "Rumi pólói" },
  { say: (n, d, rel) => `A K-pop koncerten ${n} rózsaszín világító pálca ragyogott, ${d} darabbal ${rel}, mint lila.`, ask: "Hány rózsaszín és lila pálca ragyogott együtt?", a: "rózsaszín pálca", b: "lila pálca" },
  { say: (n, d, rel) => `A K-pop táncversenyt az első napon ${n} néző látta, ${d} fővel ${rel}, mint a második napon.`, ask: "Hány néző volt összesen a két napon?", a: "néző az első napon", b: "néző a második napon" },
  { say: (n, d, rel) => `Barbie gardróbjában ${n} ruha van, ${d} darabbal ${rel}, mint cipő.`, ask: "Hány ruha és cipő van összesen a gardróbban?", a: "ruha", b: "cipő" },
  { say: (n, d, rel) => `Barbie ${n} gyöngyöt fűzött fel, ${d} darabbal ${rel}et, mint Teresa.`, ask: "Hány gyöngyöt fűztek fel ketten együtt?", a: "Barbie gyöngyei", b: "Teresa gyöngyei" },
  { say: (n, d, rel) => `Az unikornisos albumban ${n} csillámos matrica van, ${d} darabbal ${rel}, mint sima.`, ask: "Hány matrica van összesen az albumban?", a: "csillámos matrica", b: "sima matrica" },
];
const SZOVEGES = {
  id: "szoveges",
  subs: [
    { id: "kevesebb", name: "…-val kevesebb, mint…" },
    { id: "tobb", name: "…-val több, mint…", off: true },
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
      // három ellenőrzött mező: A = a megadott csoport, B = a másik csoport, Megoldás = az összes; mindnek jónak kell lennie
      render: (box, io) => stepsUI(box, io, [{ name: "A", label: c.a, correct: n }, { name: "B", label: c.b, correct: other }, { name: "Megoldás", label: "", correct: total }]),
      solution: [n, other, total],
      check: v => ({ ok: Array.isArray(v) && v[0] === n && v[1] === other && v[2] === total }),
      correctText: `A: ${n}, B: ${other}, Megoldás: ${total}`,
      answerText: v => (Array.isArray(v) ? `A: ${v[0]}, B: ${v[1]}, Megoldás: ${v[2]}` : "–"),
      hint: `Előbb számold ki, mennyi a másik csoport: ${less ? "több" : "kevesebb"}, mint az első.`,
      steps: [
        `A: ${c.a}: ${n} (ezt a szöveg megadja)`,
        `B: ${c.b}: ${n} ${less ? "+" : "−"} ${d} = ${other}`,
        `Megoldás: ${n} + ${other} = ${total}`,
      ],
      helpSteps: [
        `A: ${c.a}: ezt nem kell kiszámolni, a szöveg megadja: ${n}.`,
        `Ökölszabály: döntsd el, melyik a több! A szöveg szerint ${n} a ${less ? "kevesebb" : "több"}, tehát a másik szám ennél ${less ? "nagyobb" : "kisebb"}.`,
        `B: ${c.b}: ezért ${less ? "hozzáadunk" : "kivonunk"}: ${n} ${less ? "+" : "−"} ${d} = ?`,
        "Megoldás: add össze az A-t és a B-t!",
      ],
      why: () => (less ? `Ellenőrzés a tagok felcserélésével: ${d} + ${n} = ${other}.` : `Ellenőrzés: ${other} + ${d} = ${n}, tehát a különbség stimmel.`),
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
  gen: (sub, rng) => withPad(IGAZ.task(sub, rng)),
  task(sub, rng) {
    const sh = rng.pick(SHAPES);
    if (sub === "kisebb") {
      const [a, b] = sumPair(rng, 120, 700), S = a + b, upper = rng.chance(0.5);
      return upper ? {
        q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} < ${sh}<br>Mi a <b>legkisebb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S + 1 },
        hint: "Számold ki az összeget: a jel helyén ennél nagyobb szám kell.",
        steps: [`${a} + ${b} = ${S}`, `${sh} > ${S}, a legkisebb ilyen egész szám: ${S + 1}`],
        helpSteps: [`Előbb számold ki az összeget: ${a} + ${b} = ${S}`, `${S} < ${sh}, tehát ${S} még nem jó, mert ${sh} nagyobb nála.`, `Melyik egész szám jön közvetlenül ${S} után?`],
      } : {
        q: `<b>Mely számok teszik igazzá?</b><br>${sh} < ${a} + ${b}<br>Mi a <b>legnagyobb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S - 1 },
        hint: "Számold ki az összeget: a jel helyén ennél kisebb szám kell.",
        steps: [`${a} + ${b} = ${S}`, `${sh} < ${S}, a legnagyobb ilyen egész szám: ${S - 1}`],
        helpSteps: [`Előbb számold ki az összeget: ${a} + ${b} = ${S}`, `${sh} < ${S}, tehát ${S} már nem jó, mert ${sh} kisebb nála.`, `Melyik egész szám áll közvetlenül ${S} előtt?`],
      };
    }
    if (sub === "tagos") {
      const k = rng.pick([10, 20, 30, 40, 50]); let a, b; do { [a, b] = sumPair(rng, 200, 700); } while (a + b + k + 1 > 999);
      const S = a + b;
      if (rng.chance(0.5)) {
        return {
          q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} > ${sh} + ${k}<br>Mi a <b>legnagyobb</b> egész szám, amit ${sh} helyére írhatsz?`,
          answer: { kind: "number", correct: S - k - 1 },
          hint: `Az összeg ${S}. A ${sh} + ${k} összegnek ennél kisebbnek kell lennie.`,
          steps: [`${a} + ${b} = ${S}`, `${sh} + ${k} < ${S}, azaz ${sh} < ${S - k}`, `A legnagyobb ilyen egész szám: ${S - k - 1}`],
          helpSteps: [`Számold ki az ismert oldalt: ${a} + ${b} = ${S}`, `${sh} + ${k} < ${S}. Vedd el a ${k}-${k === 20 || k === 30 ? "at" : "et"}: ${S} − ${k} = ${S - k}, tehát ${sh} < ${S - k}`, `Melyik egész szám áll közvetlenül ${S - k} előtt?`],
        };
      }
      return {
        q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} < ${sh} − ${k}<br>Mi a <b>legkisebb</b> egész szám, amit ${sh} helyére írhatsz?`,
        answer: { kind: "number", correct: S + k + 1 },
        hint: `Az összeg ${S}. A ${sh} − ${k} különbségnek ennél nagyobbnak kell lennie.`,
        steps: [`${a} + ${b} = ${S}`, `${sh} − ${k} > ${S}, azaz ${sh} > ${S + k}`, `A legkisebb ilyen egész szám: ${S + k + 1}`],
        helpSteps: [`Számold ki az ismert oldalt: ${a} + ${b} = ${S}`, `${sh} − ${k} > ${S}. Add vissza, amit elvettek: ${S} + ${k} = ${S + k}, tehát ${sh} > ${S + k}`, `Melyik egész szám jön közvetlenül ${S + k} után?`],
      };
    }
    // kozte
    let a, b, c, d, hi, lo;
    do { [a, b] = sumPair(rng, 120, 600); [c, d] = sumPair(rng, 120, 600); hi = a + b; lo = c + d; } while (hi - lo < 5 || hi - lo > 12); // kevés szám, hogy kivonás nélkül, számlálással is menjen
    return {
      q: `<b>Mely számok teszik igazzá?</b><br>${a} + ${b} > ${sh} > ${c} + ${d}<br>Hány egész szám írható ${sh} helyére?`,
      answer: { kind: "number", correct: hi - lo - 1 },
      hint: "Számold ki mindkét összeget; a két érték között lévő egész számokat keresed.",
      steps: [`${a} + ${b} = ${hi}`, `${c} + ${d} = ${lo}`, `${lo} és ${hi} között: ${lo + 1}-től ${hi - 1}-ig, ez ${hi - lo - 1} szám`],
      helpSteps: [`${a} + ${b} = ${hi}`, `${c} + ${d} = ${lo}`, `A két szélső szám nem jó: az első jó szám ${lo + 1}, az utolsó ${hi - 1}.`, `Számold meg egyesével: ${lo + 1}, ${lo + 2}, … ${hi - 1}. Hány számot mondtál?`],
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
    { id: "kivonas", name: "Kivonás ügyesen", off: true },
  ],
  gen: (sub, rng) => withPad(UGYESEN.task(sub, rng)),
  task(sub, rng) {
    const R = rng.pick([200, 300, 400, 500, 600]), d = rng.int(1, 5), x = R - d;
    if (sub === "kivonas") {
      let b; do { b = rng.int(R + 20, 999); } while (b - x < 0);
      const mid = b - R, res = b - x;
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} − ${x} = ?<br><span class="soft">Segítség: ${x} = ${R} − ${d}, ezért előbb ${R}-at vonj ki, aztán ${TARGY[d]} adj vissza.</span>`,
        answer: { kind: "number", correct: res },
        hint: `${b} − ${R} = ${mid}, és mivel ${VAL[d]} többet vontál ki a kelleténél, ${TARGY[d]} adj hozzá.`,
        steps: [`${b} − ${R} = ${mid}`, `${mid} + ${d} = ${res}`],
        helpSteps: [`${x} majdnem ${R}, és ${R} kerek szám: azt könnyebb kivonni.`, `${b} − ${R} = ${mid}`, `${VAL[d]} többet vontál ki, ezért ${TARGY[d]} adj vissza: ${mid} + ${d} = ?`],
      };
    }
    let b; do { b = rng.int(101, 899); } while (b + R > 999);
    const mid = b + R, res = b + x;
    if (sub === "koztes") {
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} + ${x} = ?<br>A kerek szám segít: ${x} helyett adj hozzá ${R}-at.<br><b>${b} + ${R} = ?</b>`,
        answer: { kind: "number", correct: mid },
        hint: "Kerek százasokat könnyű fejben hozzáadni.",
        steps: [`${b} + ${R} = ${mid}`, `Mivel ${VAL[d]} többet adtál hozzá, ${TARGY[d]} vissza kell venni: ${mid} − ${d} = ${res}`],
        helpSteps: [`${R} kerek százas: a tízesek és az egyesek jegye nem változik.`, `Csak a százasokat add össze: ${Math.floor(b / 100)} százas + ${R / 100} százas = ? százas, a vége marad.`],
      };
    }
    if (sub === "korrekcio") {
      return {
        q: `<b>Számolj ügyesen!</b><br>${b} + ${x} helyett kiszámoltad: ${b} + ${R} = ${mid}.<br>Mennyit kell ebből <b>levonnod</b>, hogy a ${b} + ${x} eredményét kapd?`,
        answer: { kind: "number", correct: d },
        hint: `Nézd meg, mennyivel van ${x} a ${R} alatt.`,
        steps: [`${x} + ${d} = ${R}, tehát ${VAL[d]} többet adtál hozzá`, `${mid} − ${d} = ${res}`],
        helpSteps: [`${x} helyett ${R} került az összeadásba, ez több a kelleténél.`, `Számolj fel ${x} és ${R} között: ${x} + ? = ${R}. Ennyit kell levonni.`],
      };
    }
    return {
      q: `<b>Számolj ügyesen!</b><br>${b} + ${x} = ?<br><span class="soft">Segítség: ${x} = ${R} − ${d}, ezért ${R}-at adj hozzá, és vonj le ${TARGY[d]}.</span>`,
      answer: { kind: "number", correct: res },
      hint: `${b} + ${R} = ${mid}. Ebből vonj le ${TARGY[d]}.`,
      steps: [`${b} + ${R} = ${mid}`, `${mid} − ${d} = ${res}`],
      helpSteps: [`${x} majdnem ${R}, és ${R} kerek szám: azt könnyebb hozzáadni.`, `${b} + ${R} = ${mid}`, `${VAL[d]} többet adtál hozzá, ezért ${TARGY[d]} vegyél el: ${mid} − ${d} = ?`],
    };
  },
};

export const TYPES = [IRAS, SZOVEGES, IGAZ, UGYESEN];
export const typeById = id => TYPES.find(t => t.id === id);

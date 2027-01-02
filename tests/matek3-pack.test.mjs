// A 3. osztályos matek saját tesztje: a generátor válaszát a kérdés szövegéből függetlenül újraszámoljuk.
// Futtatás: node tests/matek3-pack.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PACK, TYPES } from '../js/pack/index.js';
import { normalizePack } from '../js/core/pack-contract.js';
import { makeRng } from '../js/core/rng.js';
import { GAME } from '../js/game/config.js';

const p = normalizePack(PACK);
const plain = h => h.replace(/<br>/g, '\n').replace(/<\/?[a-z][^>]*>/g, '');
const nums = s => (s.match(/\d+/g) || []).map(Number);
const SUBS = { iras: ['becsles', 'osszead'], szoveges: ['kevesebb'], igaz: ['kisebb', 'tagos', 'kozte'], ugyesen: ['koztes', 'korrekcio', 'eredmeny'] };
// kikapcsolt altípusok: nem jönnek elő, de a generátoruk jó marad
const OFF = { szoveges: ['tobb'], ugyesen: ['kivonas'] };
const gen = (topic, sub, rng) => TYPES.find(t => t.id === topic).gen(sub, rng);

test('a téma- és altípuslista egyezik, a felhőkulcs egyedi', () => {
  assert.deepEqual(p.topics.map(t => t.id), Object.keys(SUBS));
  assert.equal(GAME.cloudApp, 'matek_3oszt');
  assert.notEqual(GAME.cloudApp, 'matek');
});

test('minden feladat: egész, nemnegatív megoldás, 1000-es számkör', () => {
  for (const [topic, subs] of Object.entries(SUBS)) for (const sub of subs) {
    const rng = makeRng(5);
    for (let i = 0; i < 400; i++) {
      const t = p.makeTask({ topic, sub, level: 1 }, rng, {});
      const a = t.answer ? t.answer.correct : t.solution, all = [].concat(a);
      assert(all.every(x => Number.isInteger(x) && x >= 0 && x <= 1000), `${topic}/${sub}: ${a}`);
      assert(t.steps.length >= 2 && t.hint);
      assert(t.check(a).ok);
      // bármelyik szám elrontása hibás válasz
      all.forEach((_, k) => { const bad = all.map((x, j) => (j === k ? x + 1 : x)); assert(!t.check(Array.isArray(a) ? bad : bad[0]).ok); });
    }
  }
});

test('írásbeli összeadás és becslés: független újraszámolás', () => {
  const rng = makeRng(1);
  for (let i = 0; i < 400; i++) {
    const o = p.makeTask({ topic: 'iras', sub: 'osszead' }, rng, {}), [a, b] = nums(plain(o.q));
    assert.equal(o.solution, a + b); assert(a + b <= 999);
    const e = p.makeTask({ topic: 'iras', sub: 'becsles' }, rng, {}), [c, d] = nums(plain(e.q));
    assert.equal(e.answer.correct, Math.round(c / 10) * 10 + Math.round(d / 10) * 10);
  }
});

test('szöveges: a szövegből újraszámolt összeg', () => {
  const rng = makeRng(2);
  for (const sub of ['kevesebb', 'tobb']) for (let i = 0; i < 400; i++) {
    const t = gen('szoveges', sub, rng), s = plain(t.q), [n, d] = nums(s);
    const less = /kevesebb/.test(s); assert.equal(less, sub === 'kevesebb');
    const other = less ? n + d : n - d;
    assert(other > 0); assert.deepEqual(t.solution, [n, other, n + other]); assert(n + other <= 999);
  }
});

test('mely számok teszik igazzá: nyers erővel keresett szélsőérték', () => {
  const rng = makeRng(3);
  for (const sub of SUBS.igaz) for (let i = 0; i < 300; i++) {
    const t = p.makeTask({ topic: 'igaz', sub }, rng, {}), s = plain(t.q).split('\n')[1];
    const good = []; for (let x = 0; x <= 2000; x++) if (check(s, x)) good.push(x);
    const want = /legkisebb/.test(plain(t.q)) ? Math.min(...good) : /legnagyobb/.test(plain(t.q)) ? Math.max(...good) : good.length;
    assert.equal(t.answer.correct, want, s);
  }
  function check(expr, x) {
    const e = expr.replace(/[◆♠♥♣▲]/g, `(${x})`).replace(/−/g, '-');
    const parts = e.split(/([<>])/);
    for (let k = 1; k < parts.length; k += 2) { const l = eval(parts[k - 1]), r = eval(parts[k + 1]); if (!(parts[k] === '<' ? l < r : l > r)) return false; }
    return true;
  }
});

test('számolj ügyesen: a kerek szám és a korrekció stimmel', () => {
  const rng = makeRng(4);
  for (let i = 0; i < 400; i++) {
    const k = p.makeTask({ topic: 'ugyesen', sub: 'korrekcio' }, rng, {}), [b, x, , R] = nums(plain(k.q));
    assert.equal(k.answer.correct, R - x);
    const e = p.makeTask({ topic: 'ugyesen', sub: 'eredmeny' }, rng, {}), [b2, x2] = nums(plain(e.q));
    assert.equal(e.answer.correct, b2 + x2);
    const s = gen('ugyesen', 'kivonas', rng), [b3, x3] = nums(plain(s.q));
    assert.equal(s.answer.correct, b3 - x3);
  }
});

test('ismert sub megmarad (ismétlő kör), ismeretlen helyett újat választ', () => {
  const t = p.makeTask({ topic: 'iras', sub: 'becsles' }, makeRng(1), {});
  assert.equal(t.sub, 'becsles');
  assert(['becsles', 'osszead'].includes(p.makeTask({ topic: 'iras', sub: 'x' }, makeRng(1), {}).sub));
});

test('súgó: minden feladatnak van levezetése, és nem írja ki a megoldást', () => {
  assert.equal(p.stepHelp, true);
  const rng = makeRng(6);
  for (const [topic, subs] of Object.entries(SUBS)) for (const sub of subs) for (let i = 0; i < 400; i++) {
    const t = p.makeTask({ topic, sub }, rng, {});
    assert(t.helpSteps.length >= 2, `${topic}/${sub}`);
    const inQ = nums(plain(t.q)), shown = t.helpSteps.flatMap(x => nums(plain(x)));
    for (const a of [].concat(t.answer ? t.answer.correct : t.solution)) {
      // a korrekció (1–5) mint magányos számjegy más szerepben is előfordulhat: ott az „= válasz” alak a tiltott
      if (a > 9) assert(inQ.includes(a) || !shown.includes(a), `${topic}/${sub}: ${a} | ${t.helpSteps.join(' | ')}`);
      assert(!t.helpSteps.some(x => new RegExp(`= ${a}(?!\\d)`).test(x)), `${topic}/${sub}: ${t.helpSteps.join(' | ')}`);
    }
  }
});

test('becslés súgója: melyik szám mire kerekül, aztán az összeadás', () => {
  const rng = makeRng(7);
  for (let i = 0; i < 200; i++) {
    const t = p.makeTask({ topic: 'iras', sub: 'becsles' }, rng, {}), [a, b] = nums(plain(t.q));
    const ra = Math.round(a / 10) * 10, rb = Math.round(b / 10) * 10, h = t.helpSteps;
    assert(h[1].endsWith(`${a} ≈ ${ra}`) && h[2].endsWith(`${b} ≈ ${rb}`) && h[3].endsWith(`${ra} + ${rb} = ?`));
    assert.equal(/felfelé/.test(h[1]), ra > a);
  }
});

test('a számok ragja helyes (1-et, 3-at, 5-öt; nem 1-t, 1-vel)', () => {
  const rng = makeRng(8);
  for (const sub of SUBS.ugyesen) for (let i = 0; i < 200; i++) {
    const t = p.makeTask({ topic: 'ugyesen', sub }, rng, {});
    assert.doesNotMatch([t.q, t.hint, ...t.steps, ...t.helpSteps].join(' '), /(?<!\d)([1345]-t(?![a-zé])|[1345]-vel)/);
  }
});

test('kivonás ügyesen: a tipp és a súgó szerint többet vontál ki, ezért visszaadsz', () => {
  const rng = makeRng(9);
  for (let i = 0; i < 200; i++) {
    const t = gen('ugyesen', 'kivonas', rng);
    assert.match(t.hint, /többet vontál ki.*adj hozzá/);
    assert.match(t.helpSteps.join(' '), /többet vontál ki.*adj vissza/);
    assert.doesNotMatch([t.q, t.hint, ...t.steps, ...t.helpSteps].join(' '), /kevesebbet/);
  }
});

test('kikapcsolt altípus nem jön elő: se kérésre, se véletlenül, se a súgóban; a neve megmarad', () => {
  const rng = makeRng(10);
  for (const [topic, subs] of Object.entries(OFF)) for (const sub of subs) {
    for (let i = 0; i < 200; i++) {
      assert(SUBS[topic].includes(p.makeTask({ topic, sub }, rng, {}).sub));
      assert(SUBS[topic].includes(p.makeTask({ topic }, rng, {}).sub));
    }
    assert.notEqual(PACK.subLabel(topic, sub), sub);
    assert(!PACK.help(topic).items.includes(PACK.subLabel(topic, sub)));
  }
});

test('nincs háromjegyű szám írásbeli kivonása: csak egyjegyű vagy kerek tízes vonható ki', () => {
  const rng = makeRng(11);
  for (const [topic, subs] of Object.entries(SUBS)) for (const sub of subs) for (let i = 0; i < 400; i++) {
    const t = p.makeTask({ topic, sub }, rng, {});
    for (const text of [t.q, t.hint, t.why(), ...t.steps, ...t.helpSteps].map(plain)) for (const [, k] of text.matchAll(/− (\d+)/g)) {
      assert(Number(k) < 10 || (Number(k) < 100 && Number(k) % 10 === 0), `${topic}/${sub}: ${text}`);
    }
  }
});

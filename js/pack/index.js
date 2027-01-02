// ===== 3. osztályos matek: a tananyag-csomag a közös vázhoz =====
// A kis PACK-szerződést használja (docs: Learn_keret/docs/tananyagcsatlakozo.md): a legtöbb feladat
// a keret number válaszfelületét használja, az írásbeli összeadás (a becslés is), a szöveges feladat és a Mérleg-tó a sajátját (answer-ui.js).
import { TYPES, typeById } from "./feladatok.js";

const TOPICS = [
  { id: "iras", name: "Írásbeli összeadás", icon: "🧮", color: "#2563eb", place: "Összeadás-tisztás", sub: "Becsülj, add össze, ellenőrizd!",
    tip: "Kerekítésnél az egyesek jegyét nézd: 0–4 lefelé, 5–9 felfelé. Írásbeli összeadásnál jobbról balra haladj, és vidd tovább az átvitelt!" },
  { id: "szoveges", name: "Szöveges feladatok", icon: "📖", color: "#db2777", place: "Mese-liget", sub: "Hány van összesen?",
    tip: "Előbb döntsd el, melyik a több, csak utána számolj!" },
  { id: "igaz", name: "Mely számok teszik igazzá?", icon: "⚖️", color: "#0d9488", place: "Mérleg-tó", sub: "Egyenlőtlenségek, ismeretlen jelek",
    tip: "Számold ki az ismert oldalt, aztán keresd a jel mellé a legközelebbi jó számot!" },
  { id: "ugyesen", name: "Számolj ügyesen!", icon: "💡", color: "#d97706", place: "Ötlet-barlang", sub: "Kerek számokkal fejben",
    tip: "Ha egy szám majdnem kerek, számolj a kerek számmal, és a végén igazítsd ki a különbséget!" },
];

// a most előkerülő altípusok (az off: true jelűek kimaradnak)
const activeSubs = T => T.subs.filter(s => !s.off);

export const PACK = {
  contractVersion: 1,
  version: "1.0.0",
  id: "matek-3-osztaly",
  topics: TOPICS,
  stepHelp: true, // ❓ / F1 feladat közben: a levezetés következő lépése (task.helpSteps), a végeredmény nélkül
  makeTask(item, rng) {
    const T = typeById(item.topic);
    const known = typeof item.sub === "string" && activeSubs(T).some(s => s.id === item.sub);
    const sub = known ? item.sub : rng.pick(activeSubs(T)).id;
    const t = T.gen(sub, rng);
    const S = T.subs.find(s => s.id === sub);
    return { sub, meta: `${TOPICS.find(x => x.id === T.id).icon} ${S.name}`, ...t };
  },
  subLabel: (topic, sub) => { const T = typeById(topic), s = T && T.subs.find(x => x.id === sub); return s ? s.name : sub; },
  help: id => {
    const T = TOPICS.find(x => x.id === id), I = typeById(id);
    return { title: `${T.icon} ${T.name}`, subtitle: T.sub, items: activeSubs(I).map(s => s.name), tip: T.tip };
  },
};
export { TYPES };

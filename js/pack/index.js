// ===== 3. osztályos matek: a tananyag-csomag a közös vázhoz =====
// A kis PACK-szerződést használja (docs: Learn_keret/docs/tananyagcsatlakozo.md): saját felület nincs,
// a keret a number válaszfelületet adja, a megoldáshoz hasonlít, a többi alapértelmezett.
import { TYPES, typeById } from "./feladatok.js";

const TOPICS = [
  { id: "iras", name: "Írásbeli összeadás", icon: "🧮", color: "#2563eb", place: "Összeadás-bolygó", sub: "Becsülj, add össze, ellenőrizd!" },
  { id: "szoveges", name: "Szöveges feladatok", icon: "📖", color: "#db2777", place: "Mese-bolygó", sub: "Hány van összesen?" },
  { id: "igaz", name: "Mely számok teszik igazzá?", icon: "⚖️", color: "#0d9488", place: "Mérleg-bolygó", sub: "Egyenlőtlenségek, ismeretlen jelek" },
  { id: "ugyesen", name: "Számolj ügyesen!", icon: "💡", color: "#d97706", place: "Ötlet-bolygó", sub: "Kerek számokkal fejben" },
];

export const PACK = {
  contractVersion: 1,
  version: "1.0.0",
  id: "matek-3-osztaly",
  topics: TOPICS,
  makeTask(item, rng) {
    const T = typeById(item.topic);
    const known = typeof item.sub === "string" && T.subs.some(s => s.id === item.sub);
    const sub = known ? item.sub : rng.pick(T.subs).id;
    const t = T.gen(sub, rng);
    const S = T.subs.find(s => s.id === sub);
    return { sub, meta: `${TOPICS.find(x => x.id === T.id).icon} ${S.name}`, ...t };
  },
  subLabel: (topic, sub) => { const T = typeById(topic), s = T && T.subs.find(x => x.id === sub); return s ? s.name : sub; },
  help: id => {
    const T = TOPICS.find(x => x.id === id), I = typeById(id);
    return { title: `${T.icon} ${T.name}`, subtitle: T.sub, items: I.subs.map(s => s.name) };
  },
};
export { TYPES };

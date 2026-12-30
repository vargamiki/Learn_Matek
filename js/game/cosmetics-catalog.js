// ===== A Matek Erdő kinyitható tárgyai =====
// Egy tárgy: { id: "fajta:érték", kind, label, show (amit a kártyán mutatunk), ... a megjelenítéshez szükséges adatok }
// A ranglétra (game/ranks.js) mondja meg, melyik rangnál nyílik. Az ünnepi (különleges) tárgyak az u.owned listából jönnek.

export const KINDS = [
  { id: "av", label: "Avatar", icon: "🦊", slot: "avatar" },
  { id: "bg", label: "Háttér", icon: "🌲", slot: "bg" },
  { id: "rocket", label: "Kabala", icon: "🦉", slot: "rocket" },
  { id: "confetti", label: "Konfetti", icon: "🎊", slot: "confetti" },
  { id: "frame", label: "Névkeret", icon: "🏷️", slot: "frame" },
];
// Alapértelmezés minden fajtából (a legelső rangnál nyílik)
export const DEFAULTS = { bg: "bg:dusk", rocket: "rocket:brown", confetti: "confetti:color", frame: "frame:none" };

const av = (e, label) => ({ id: "av:" + e, kind: "av", label, show: e, value: e });
export const ITEMS = [
  av("🐿️", "Mókus"), av("🦔", "Sün"), av("🦉", "Bagoly"), av("🐰", "Nyuszi"),
  av("🦊", "Róka"), av("🐻", "Medve"), av("🦝", "Mosómedve"),
  av("🐺", "Farkas"), av("🦌", "Szarvas"), av("🐸", "Béka"),
  av("🐗", "Vaddisznó"), av("🧚", "Erdei tündér"), av("🦄", "Egyszarvú"),
  av("🦌👑", "Erdő királya"),
  // háttér: CSS-változók (a space1/space2/glow nevek a keret CSS-éből jönnek)
  { id: "bg:dusk", kind: "bg", label: "Esti erdő", vars: { space1: "#07140d", space2: "#14532d", glow: "#15803d" } },
  { id: "bg:fog", kind: "bg", label: "Ködös erdő", vars: { space1: "#0b1a1f", space2: "#134e4a", glow: "#5eead4" } },
  { id: "bg:moss", kind: "bg", label: "Mohás liget", vars: { space1: "#03201a", space2: "#065f46", glow: "#10b981" } },
  { id: "bg:dawn", kind: "bg", label: "Hajnali erdő", vars: { space1: "#2a1a0a", space2: "#92400e", glow: "#f59e0b" } },
  { id: "bg:fireflies", kind: "bg", label: "Szentjánosbogaras éj", vars: { space1: "#020b06", space2: "#14532d", glow: "#bef264" } },
  // kabala: CSS-osztály a kabalán
  { id: "rocket:brown", kind: "rocket", label: "Barna bagoly", show: "🦉", cls: "" },
  { id: "rocket:gold", kind: "rocket", label: "Arany bagoly", show: "🦉", cls: "rk-gold" },
  { id: "rocket:rainbow", kind: "rocket", label: "Szivárvány bagoly", show: "🦉", cls: "rk-rainbow" },
  // konfetti: színek és alak
  { id: "confetti:color", kind: "confetti", label: "Színes konfetti", show: "🎊", colors: ["#7c3aed", "#ec4899", "#f59e0b", "#22c55e", "#06b6d4", "#facc15"], shape: "rect" },
  { id: "confetti:leaves", kind: "confetti", label: "Falevelek", show: "🍃", colors: ["#16a34a", "#84cc16", "#ca8a04", "#b45309", "#dc2626"], shape: "rect" },
  // névkeret a felső sávban
  { id: "frame:none", kind: "frame", label: "Nincs keret", show: "▫️", cls: "" },
  { id: "frame:silver", kind: "frame", label: "Ezüst keret", show: "🥈", cls: "fr-silver" },
  { id: "frame:gold", kind: "frame", label: "Arany keret", show: "🥇", cls: "fr-gold" },
  // ünnepi (különleges) tárgyak: nem rangból nyílnak, hanem eseményből (u.owned) – a szekrényben csak megszerzés után látszanak
  { id: "av:🎅", kind: "av", label: "Mikulás", show: "🎅", value: "🎅", special: true },
  { id: "av:⛄", kind: "av", label: "Hóember", show: "⛄", value: "⛄", special: true },
  { id: "bg:xmas", kind: "bg", label: "Karácsonyi éj", special: true, vars: { space1: "#06140c", space2: "#14532d", glow: "#dc2626" } },
  { id: "rocket:xmas", kind: "rocket", label: "Piros-arany bagoly", show: "🦉", cls: "rk-xmas", special: true },
  { id: "confetti:snow", kind: "confetti", label: "Hópelyhek", show: "❄️", colors: ["#ffffff", "#e0f2fe", "#bae6fd", "#c7d2fe"], shape: "dot", special: true },
  { id: "confetti:fireworks", kind: "confetti", label: "Tűzijáték", show: "🎆", colors: ["#f43f5e", "#facc15", "#22d3ee", "#a3e635", "#f472b6", "#ffffff"], shape: "star", special: true },
  { id: "frame:2027", kind: "frame", label: "2027-es keret", show: "🎆", cls: "fr-2027", special: true },
];
export const itemById = id => ITEMS.find(i => i.id === id);

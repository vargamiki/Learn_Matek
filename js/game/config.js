// ===== MINTA játék paraméterei a közös vázhoz =====
// Egy új játéknál ezt kell átírni: cím, téma, szavak, alapértékek, Firebase, tárgyak, ünnepek, ajándékok.
import { PACK } from "../pack/index.js";
import { settingsDefs } from "../shell/settings-defs.js";
import { FIREBASE_CONFIG } from "./firebase-config.js";
import * as ranks from "./ranks.js";
import * as catalog from "./cosmetics-catalog.js";
import * as events from "./events.js";
import * as gifts from "./gifts.js";
import { migrateFamily, migrateUser, newId } from "./migrate.js";

export const GAME = {
  id: "matek-3-osztaly",
  title: "Matek 3. osztály",
  settingsTitle: "⚙️ Szülői beállítások",
  storeKey: "matek_3oszt_v1", simKey: "matek_3oszt_sim",
  firebase: FIREBASE_CONFIG,      // üres apiKey → helyi mód
  cloudApp: "matek_3oszt",        // a játék saját ága a felhőben: families/{család}/apps/matek_3oszt – ne változtasd meg
  serviceWorker: "",              // offline működéshez: "sw.js"
  bodyClass: "",                  // pl. "theme-light" világos témához (a játék saját CSS-ében)
  logo: "🚀", mascot: "🧑‍🚀",
  pointsIcon: "⭐", pointsName: "pont",
  topicWord: { one: "téma", many: "témák", acc: "témára", tab: "📚 Témák" },
  homeWord: "főmenü",
  praise: ["Szuper!", "Helyes! ⭐", "Telitalálat! 🎯", "Így kell ezt! 💪"],
  texts: {
    welcome: "Üdv a Matek 3. osztályban! 🚀", pickAvatar: "Hogy hívnak? Válassz egy avatart is!",
    unlockHint: "🎁 Gyakorlással újabb avatarokat és hátteret nyithatsz ki!", go: "Indulás! 🚀",
    helloTodo: "Indulhat a mai küldetés?", helloDone: "A mai küldetés kész! 🌟",
    start: "🚀 Indítás", cont: "🚀 Folytatás", again: "🚀 Még egy kör", mission: "🚀 Napi küldetés", plus: "🚀 Plusz kör",
    explainTitle: "Nézzük meg együtt! 🧑‍🚀", sideIcon: "🧑‍🚀", helpTitle: "❓ Milyen témák vannak?",
    homeTip: "", playTip: "",
  },
  legendLine: "Te vagy a Legenda! 🌟",
  defaults: { goalTasks: 10, goalMin: 15, bigGoal: 30, freeTasks: 5 },
  speechLang: "hu-HU",
  ranks, catalog, events, gifts,
  migrate: { family: migrateFamily, user: migrateUser, newId },
};

export const SETTINGS = settingsDefs(GAME, PACK);

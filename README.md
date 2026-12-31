# Matek 3. osztály

Gyakorló játék 3. osztályosoknak, a tankönyv gyakorlóoldalainak mintájára. A feladatokat generátorok állítják elő, a játékos, a pontok, a felhőmentés és a jutalmak a közös keretből (`js/core`, `js/shell`) jönnek.

## Feladattípusok (`js/pack/feladatok.js`)

| Téma | Mit gyakorol |
|---|---|
| 🧮 Írásbeli összeadás | becslés tízesekre kerekítve, oszlopos összeadás, ellenőrzés a tagok felcserélésével |
| 📖 Szöveges feladatok | „…-val kevesebb / több, mint…”, majd összesen |
| ⚖️ Mely számok teszik igazzá? | egyenlőtlenségek ismeretlen jellel: legkisebb, legnagyobb, hány szám |
| 💡 Számolj ügyesen! | +/− kerek szám és korrekció (pl. 128 + 297 = 128 + 300 − 3) |

A ❓ gomb feladat közben lépésenként levezeti a megoldást (`helpSteps`), a végeredményt nem írja ki.

Új típus: egy elem a `TYPES` tömbben (`feladatok.js`) és egy téma az `index.js` `TOPICS` listájában.

## Futtatás és teszt

Statikus oldal, bármilyen helyi webszerverrel (pl. `python -m http.server`) megnyitható.
Tesztek a `Learn_keret` repóból: `node tools/tesztek.mjs ../Learn_Matek`.

A keretfájlokat (`js/core`, `js/shell`, `css/style.css`) itt nem szerkesztjük, a `Learn_keret`-ből jönnek: `node tools/keret-masolas.mjs ../Learn_Matek`.
A felhőmentésről: [FIREBASE.md](FIREBASE.md).

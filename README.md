# Pokalbų kambario (Chat Room) turinio publikavimo ir valdymo sistema

**Autorius ir atsakomybės:**
* **Lukas Gasiulis** – sistemos logikos ir vartotojo sąsajos realizavimas (`src/chatroomService.js`, `index.html`, `style.css`), *Unit* ir integracinių testų kūrimas (`tests/`), *GitHub Actions* CI/CD konfigūravimas (`.github/workflows/ci.yml`), duomenų bazės schema (`db/database.sql`) bei dokumentacija (`QUALITY_STRATEGY.md`, `README.md`).

---

## Reikalinga aplinka ir įrankiai

* **Node.js** `v20.x` (rekomenduojama `>= 18`)
* **npm** `10.x`
* **MySQL Server 8.0** ir **MySQL Workbench** (jei norima vykdyti `db/database.sql` tiesiogiai duomenų bazėje)

---

## Priklausomybių įdiegimas

```bash
npm install
```

---

## Svetainės paleidimas lokaliai

```bash
npm start
```
Atsidarykite naršyklėje: `http://localhost:8080` (arba atidarykite `index.html` tiesiogiai).

---

## Testų ir kodo padengimo (*Code Coverage*) paleidimas lokaliai

Paleisti visus testus ir sugeneruoti *Code Coverage* ataskaitą (reikalaujama >= 70 %):

```bash
npm test
```

Paleisti tik *Unit* testus:

```bash
npm run test:unit
```

Paleisti integracinius testus:

```bash
npm run test:integration
```

---

## GitHub Actions CI/CD ir vykdymo įrodymai

Kiekvieną kartą atlikus `git push` arba sukūrus *Pull Request*, automatiškai paleidžiamas workflow failas `.github/workflows/ci.yml`. Jei testai nepraeina arba *Code Coverage* nukrenta žemiau **70 %**, *GitHub Actions* pipeline pažymimas kaip nesėkmingas (*failed*).

* **CI/CD darbo eigos failas:** `.github/workflows/ci.yml`
* **Paskutinio sėkmingo vykdymo įrodymas:** įkelkite *GitHub Actions* sėkmingo *run* ekrano nuotrauką arba nuorodą į *Actions* vykdymo puslapį saugykloje.

# Kokybės ir testavimo strategija (`QUALITY_STRATEGY.md`)

**Autorius:** Lukas Gasiulis  
**Darbo formatas:** Individualus darbas (reikalaujamas *Code Coverage* slenkstis: **mažiausiai 70 %** arba bent 20 prasmingų *Unit* testų)

---

## 1. Rizika remtas testavimas (*Risk-Based Testing*)

Didžiausią riziką pokalbių kambario (*Chat Room*) turinio publikavimo ir valdymo sistemoje kelia šios **3 kritinės sistemos dalys**:

1. **Duomenų migracijos ir užklausų formavimo logika (`INSERT`, `UPDATE`, `DELETE`, `SELECT`)**
   * **Rizika:** Neteisingai suformuotos SQL operacijos, neapdorotos kabutės ar netinkamai užfiksuota migracijos kryptis (`IN` / `OUT`) gali sukelti duomenų praradimą arba netikslų atvaizdavimą.
   * **Kaip testuojama:** *Unit* ir integraciniais testais tikrinamas kiekvienos operacijos migracijos žurnalo įrašas, specialių simbolių apdorojimas bei klaidingos krypties atmetimas.

2. **Turinio publikavimas, kategorijų/žymų priskyrimas ir filtravimas**
   * **Rizika:** Nepublikuoti įrašai (`draft`) gali netyčia patekti į viešą lankytojų sąrašą, o dubliuotos kategorijos/žymos ar neteisingi filtrai gali iškreipti pokalbių kambarių atvaizdavimą.
   * **Kaip testuojama:** Testuojami sėkmingi publikavimo atvejai (*Happy Path*), juodraščių filtravimas (*Edge Cases*) bei dublikatų ir tuščių laukų atmetimas (*Negative tests*).

3. **Administratoriaus autentifikacija ir šoninių valdiklių (*Widgets*) būsenos valdymas**
   * **Rizika:** Neteisingas prisijungimo duomenų tikrinimas arba klaidingai perjungta valdiklio būsena (`enabled` / `disabled`) gali leisti neleistinus veiksmus arba paslėpti reikalingus paieškos/filtravimo įrankius.
   * **Kaip testuojama:** Tikrinamas prisijungimas su teisingais, klaidingais ir tuščiais duomenimis, atsijungimas bei valdiklių įjungimas/išjungimas ir neegzistuojančio valdiklio klaidų apdorojimas.

---

## 2. Testų piramidė

Projekte taikoma testų piramidė, kurios pagrindą sudaro greiti ir izoliuoti *Unit* testai, o viršų papildo integraciniai testai:

* **Unit testai (pagrindinis sluoksnis, 24 testai):** izoliuotai tikrina `ChatRoomService` metodus (`login`, `logout`, `addCategory`, `addTag`, `publishPost`, `deletePost`, `setWidgetEnabled`, `getEnabledWidgets`, `addComment`, `getPublishedPosts`, `recordMigration`), įskaitant *Happy Path*, *Edge Cases* ir *Negative* scenarijus.
* **Integraciniai testai (antrasis sluoksnis):** tikrina kelių modulių bendrą veikimą viename scenarijuje (administratorius prisijungia -> sukuria kategoriją ir žymą -> publikuoja kambarį -> pakeičia valdiklius -> lankytojas randa kambarį ir parašo komentarą -> patikrinamas `IN` ir `OUT` migracijos žurnalas).
* **CI/CD automatizacija:** kiekvieno `git push` ir `Pull Request` metu *GitHub Actions* automatiškai paleidžia testus ir tikrina, ar kodo padengimas siekia bent **70 %**.

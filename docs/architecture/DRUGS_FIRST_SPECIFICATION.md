# DRUGS_FIRST_SPECIFICATION

- Kategória 01 „Drogy za volantom“ je prvá v home quick-start, kalkulačke aj `DIAGNOSTIC_CATEGORIES`.
- Vlastná diagnostická vetva (`reason: 'drugs'`) oddelená od alkoholu.
- Evidence model: skríning → laboratórium → lekárske vyšetrenie → rozhodnutie; unknown ostáva unknown.
- Fail-closed: bez lab výsledku = NEEDS_MORE_INFORMATION; pozitívny skríning nikdy automaticky ≠ trestný čin.

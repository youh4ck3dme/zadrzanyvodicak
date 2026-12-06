# THREAT_MODEL (stručný)

Hrozby: neoprávnený prístup k admin CMS (mitigácia: custom claim + rules), XSS cez obsah článkov (escaped render), únik citlivých údajov (lokálne úložisko, bez logov), neoprávnená publikácia (admin-only). Zvyškové riziká: rate limiting, audit trail → v backlogu.

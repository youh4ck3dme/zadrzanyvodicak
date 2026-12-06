# SECURITY_AUDIT (dokumentačný, read-only)

- Firestore rules: default deny; blog kolekcie public-read iba published; admin write iba claim. NEZMENENÉ v produkcii.
- Auth: Firebase custom claim admin; /admin noindex.
- XSS: blog/navody obsah cez escapovaný markdown; žiadny raw innerHTML z DB.
- Data: diagnostické dáta lokálne (localStorage), nelogujú sa; žiadne zdravotné údaje v URL/analytics.
- Zostáva: rate limiting na formulároch, audit log zmien v admin CMS → NEEDS_REVIEW.

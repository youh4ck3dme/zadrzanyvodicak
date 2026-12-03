# CLI setup runbook: App Check + admin claim

Tento priečinok obsahuje skripty na dokončenie nasadenia bezpečnostných zmien z PR
(list rules, App Check, admin claim). Všetko ide cez CLI/REST API Google, jediný krok,
ktorý sa nedá urobiť z príkazového riadku, je vytvorenie kľúča reCAPTCHA v3 (krok 1).

## Prerekvizity

- gcloud CLI: https://cloud.google.com/sdk/docs/install
- Prihlásenie: `gcloud auth login` s účtom, ktorý vlastní Firebase projekt
  `cosy-app-cc1a6` (postačí Owner/Editor + Firebase Admin).
- `curl` (štandardne prítomný na Linuxe aj macOS).

## 1. Kľúč reCAPTCHA v3 (jediný krok vo webovom adminovi)

Vytvorte na https://www.google.com/recaptcha/admin/create:

- Label: `zadrzanyvodicak.sk`, typ: **reCAPTCHA v3**
- Domény: `zadrzanyvodicak.sk`, `www.zadrzanyvodicak.sk`, `localhost` (pre vývoj)

Dostanete dve hodnoty:

- **Site key** (verejný) → patrí do `firebase-applet-config.json` (`"recaptchaSiteKey"`)
- **Secret key** (tajný) → patrí len do App Check API, **nikdy do repozitára**

## 2. Registrácia App Check + monitoring

```bash
bash scripts/appcheck-setup.sh '<RECAPTCHA_SECRET_KEY>'
```

Skript: zapne App Check API, zaregistruje web app pre reCAPTCHA v3 a nastaví
enforcement pre Cloud Firestore (`firestore.googleapis.com`) a Firebase Auth
(`identitytoolkit.googleapis.com`) na `UNENFORCED` (= log only, zbierajú sa metriky,
nič sa neblokuje).

## 3. Site key do klienta

Do `firebase-applet-config.json` doplňte `"recaptchaSiteKey": "<SITE_KEY>"`,
commitnite a nasadzte. Klientská aplikácia si App Check inicializuje sama
(pozri `src/app/core/firebase.service.ts`).

## 4. Zapnutie enforcementu (po pár dňoch)

Metriky sledujte vo Firebase Console → App Check → Requests. Keď takmer 100 %
požiadaviek nesie platný App Check token:

```bash
bash scripts/appcheck-setup.sh '<RECAPTCHA_SECRET_KEY>' --enforce
```

## 5. Admin claim pre list rules

```bash
bash scripts/set-admin-claim.sh erikbabcan@gmail.com
```

Nastaví custom claim `{"admin": true}`, ktorý pravidlá `firestore.rules`
(`isBootstrappedAdmin()`) akceptujú v `allow list` queries. Používateľ sa musí
potom odhlásiť a znova prihlásiť, aby claim bol v čerstvom ID tokene.

## Poznámky

- Endpointy overené voči oficiálnym REST API (App Check v1 + Identity Toolkit v2);
  volajú sa s tokenom z `gcloud auth print-access-token`.
- Pri nasadení na doménu nezabudnite pridať `zadrzanyvodicak.sk` do
  Authentication → Settings → Authorized domains (Firebase Console),
  inak Google prihlásenie popup na produkcii odmietne.

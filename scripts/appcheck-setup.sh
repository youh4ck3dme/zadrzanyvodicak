#!/usr/bin/env bash
# App Check setup for zadrzanyvodicak.sk (Firebase project: cosy-app-cc1a6)
#
# Usage: bash scripts/appcheck-setup.sh <RECAPTCHA_V3_SECRET_KEY> [--enforce]
#
# What it does (all via public Google REST APIs, no console clicking):
#   1) enables the Firebase App Check API in the project
#   2) registers the web app for App Check with reCAPTCHA v3 (stores the secret key)
#   3) sets App Check enforcement mode for Cloud Firestore and Firebase Auth
#      - default: UNENFORCED  = "log only" mode, metrics are collected, nothing is blocked
#      - --enforce: ENFORCED  = requests without a valid App Check token are rejected
#
# Prerequisites:
#   - gcloud CLI (https://cloud.google.com/sdk/docs/install)
#   - curl
#   - run `gcloud auth login` first with an account that owns the project
#
# The reCAPTCHA v3 key pair itself is created in the reCAPTCHA admin console
# (https://www.google.com/recaptcha/admin/create) - Google does not expose that
# via CLI for classic reCAPTCHA v3. Only the SECRET key is passed to this script;
# the PUBLIC site key belongs in firebase-applet-config.json ("recaptchaSiteKey").
set -euo pipefail

readonly PROJECT_ID="cosy-app-cc1a6"
readonly APP_ID="1:475305482117:web:ce915e10638a51a6f796ec"
readonly -a SERVICES=( "firestore.googleapis.com" "identitytoolkit.googleapis.com" )

SECRET="${1:-}"
if [[ -z "$SECRET" ]]; then
  echo "Usage: bash scripts/appcheck-setup.sh <RECAPTCHA_V3_SECRET_KEY> [--enforce]" >&2
  exit 1
fi
MODE="UNENFORCED"
if [[ "${2:-}" == "--enforce" ]]; then
  MODE="ENFORCED"
fi

command -v gcloud >/dev/null 2>&1 || { echo "ERROR: gcloud CLI is not installed (https://cloud.google.com/sdk/docs/install)." >&2; exit 1; }
command -v curl  >/dev/null 2>&1 || { echo "ERROR: curl is not installed." >&2; exit 1; }

echo "==> Enabling firebaseappcheck.googleapis.com in project ${PROJECT_ID}"
gcloud services enable firebaseappcheck.googleapis.com --project="${PROJECT_ID}"

PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)' --project="${PROJECT_ID}")"
TOKEN="$(gcloud auth print-access-token)"

echo "==> Registering web app ${APP_ID} for reCAPTCHA v3 (site secret)"
STATUS1="$(curl -sS -o /tmp/appcheck-recaptcha-response.json -w '%{http_code}' -X PATCH \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"siteSecret\": \"${SECRET}\"}" \
  "https://firebaseappcheck.googleapis.com/v1/projects/${PROJECT_NUMBER}/apps/${APP_ID}/recaptchaV3Config?updateMask=siteSecret")"
echo "    HTTP ${STATUS1}"
cat /tmp/appcheck-recaptcha-response.json; echo
if [[ "${STATUS1}" != "200" && "${STATUS1}" != "201" ]]; then
  echo "ERROR: registration failed (see response above). Check that you are logged in with the project owner account." >&2
  rm -f /tmp/appcheck-recaptcha-response.json
  exit 1
fi
rm -f /tmp/appcheck-recaptcha-response.json

for SVC in "${SERVICES[@]}"; do
  echo "==> Setting App Check enforcement for ${SVC} to ${MODE}"
  STATUS2="$(curl -sS -o /tmp/appcheck-service-response.json -w '%{http_code}' -X PATCH \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "{\"enforcementMode\": \"${MODE}\"}" \
    "https://firebaseappcheck.googleapis.com/v1/projects/${PROJECT_ID}/services/${SVC}?updateMask=enforcementMode")"
  echo "    HTTP ${STATUS2}"
  cat /tmp/appcheck-service-response.json; echo
  if [[ "${STATUS2}" != "200" && "${STATUS2}" != "201" ]]; then
    echo "ERROR: setting enforcement mode for ${SVC} failed (see response above)." >&2
    rm -f /tmp/appcheck-service-response.json
    exit 1
  fi
  rm -f /tmp/appcheck-service-response.json
done

cat <<EOF

Done.
1) Put the PUBLIC reCAPTCHA v3 site key into firebase-applet-config.json
   ("recaptchaSiteKey") and redeploy - the client then initializes App Check
   automatically (see src/app/core/firebase.service.ts).
   The secret key stays out of the repo.
2) Current mode for Firestore and Auth: ${MODE}
EOF
if [[ "${MODE}" == "UNENFORCED" ]]; then
  cat <<'EOF'
   (log only - metrics collected, nothing blocked). Watch the metrics for a few
   days in Firebase console -> App Check -> Requests, then re-run this script
   with --enforce to reject requests without a valid App Check token.
EOF
fi

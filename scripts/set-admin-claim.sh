#!/usr/bin/env bash
# Grants the Firebase Auth custom claim { "admin": true } to a user.
#
# Usage: bash scripts/set-admin-claim.sh <email>
# Example: bash scripts/set-admin-claim.sh erikbabcan@gmail.com
#
# Why: Firestore "allow list" rules (see firestore.rules -> isBootstrappedAdmin())
# cannot call exists() for /admins/{uid}, so admins are recognized in list queries
# via the "admin: true" custom claim in the ID token. This script sets the claim
# via the Identity Toolkit v2 admin REST API using a gcloud access token
# (no service-account key file or Admin SDK install needed).
#
# Prerequisites:
#   - gcloud CLI + `gcloud auth login` with an account that owns the project
#   - curl
#
# Note: the user must sign out and sign back in afterwards so a fresh ID token
# containing the claim is issued.
set -euo pipefail

readonly PROJECT_ID="cosy-app-cc1a6"

EMAIL="${1:-}"
if [[ -z "$EMAIL" ]]; then
  echo "Usage: bash scripts/set-admin-claim.sh <email>" >&2
  exit 1
fi

command -v gcloud >/dev/null 2>&1 || { echo "ERROR: gcloud CLI is not installed (https://cloud.google.com/sdk/docs/install)." >&2; exit 1; }
command -v curl  >/dev/null 2>&1 || { echo "ERROR: curl is not installed." >&2; exit 1; }

PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)' --project="${PROJECT_ID}")"
TOKEN="$(gcloud auth print-access-token)"
BASE="https://identitytoolkit.googleapis.com/v2/projects/${PROJECT_NUMBER}"

echo "==> Looking up Firebase Auth user ${EMAIL}"
LOCAL_ID="$(curl -sS -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"email\": [\"${EMAIL}\"]}" \
  "${BASE}/accounts:lookup" \
  | sed -n 's/.*"localId"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)"

if [[ -z "${LOCAL_ID}" ]]; then
  echo "ERROR: user ${EMAIL} not found in Firebase Auth of project ${PROJECT_ID}." >&2
  echo "       The user must sign in to the app at least once first." >&2
  exit 1
fi

echo "==> Setting claim {\"admin\": true} for ${EMAIL} (uid: ${LOCAL_ID})"
RESP="$(curl -sS -w '\nHTTP %{http_code}' -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{\"localId\": \"${LOCAL_ID}\", \"customClaims\": \"{\\\"admin\\\": true}\"}" \
  "${BASE}/accounts:update")"
echo "${RESP}"

if ! echo "${RESP}" | tail -n 1 | grep -q 'HTTP 200'; then
  echo "ERROR: setting the custom claim failed." >&2
  exit 1
fi

cat <<EOF

Done. ${EMAIL} now has the "admin" claim.
The user must sign out and sign back in (or reopen the app) so the claim is
included in a fresh ID token; list queries in the admin section will then work.
EOF

# Mockatoo (https://mockatoo.globalunderdog.com) is a free mock OAuth provider for local development and tests.
# This registers it as a custom OIDC provider on the local Supabase stack only; `mockatoo-secret` is public, never add it to a production project.
set -eu

eval "$(supabase status -o env)"

key="${SECRET_KEY:-$SERVICE_ROLE_KEY}"
body_file="$(mktemp)"
trap 'rm -f "$body_file"' EXIT

http_code=$(curl -sS -o "$body_file" -w '%{http_code}' \
  -X POST "$API_URL/auth/v1/admin/custom-providers" \
  -H "apikey: $key" \
  -H "Authorization: Bearer $key" \
  -H 'Content-Type: application/json' \
  -d '{"identifier":"custom:mockatoo-google","name":"Mockatoo (Google)","provider_type":"oidc","client_id":"mockatoo","client_secret":"mockatoo-secret","issuer":"https://app.mockatoo.globalunderdog.com/google","scopes":["openid","email","profile"]}')

case "$http_code" in
  200|201)
    echo 'created custom:mockatoo-google'
    ;;
  400)
    if grep -q '"error_code":"conflict"' "$body_file"; then
      echo 'custom:mockatoo-google already exists'
    else
      cat "$body_file" >&2
      exit 1
    fi
    ;;
  *)
    cat "$body_file" >&2
    exit 1
    ;;
esac

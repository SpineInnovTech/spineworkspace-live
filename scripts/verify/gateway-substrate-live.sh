#!/usr/bin/env bash
# Live verification of gateway auth + substrate probes. Never prints secrets.
set -u
GW="https://gateway.spineworkspace.com"
cd "$(dirname "$0")/../.."
SECRET=$(grep '^DEMO_AUTH_SECRET=' apps/web/.env.local | cut -d= -f2-)

b64url() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
EXP=$(( $(date +%s) + 300 ))
H=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
P=$(printf '{"iss":"demo-dev-only","sub":"demo-user-001","email":"demo@spineworkspace.com","exp":%d}' "$EXP" | b64url)

echo "── 1. Forged unsigned token (was HTTP 200 before the fix)"
curl -s -o /tmp/v1.json -w "HTTP %{http_code}\n" --max-time 30 \
  -H "Authorization: Bearer $H.$P.x" "$GW/api/v1/capabilities/status"
head -c 160 /tmp/v1.json; echo

echo "── 2. Token signed with the WRONG secret"
BAD=$(printf '%s' "$H.$P" | openssl dgst -sha256 -hmac "attacker-secret-attacker-secret-0000" -binary | b64url)
curl -s -o /tmp/v2.json -w "HTTP %{http_code}\n" --max-time 30 \
  -H "Authorization: Bearer $H.$P.$BAD" "$GW/api/v1/capabilities/status"
head -c 160 /tmp/v2.json; echo

echo "── 3. No token"
curl -s -o /dev/null -w "HTTP %{http_code}\n" --max-time 30 "$GW/api/v1/capabilities/status"

echo "── 4. Correctly signed demo token → live substrate probes"
SIG=$(printf '%s' "$H.$P" | openssl dgst -sha256 -hmac "$SECRET" -binary | b64url)
curl -s -o /tmp/v4.json -w "HTTP %{http_code}\n" --max-time 60 \
  -H "Authorization: Bearer $H.$P.$SIG" "$GW/api/v1/capabilities/status"
python3 -m json.tool /tmp/v4.json 2>/dev/null || head -c 600 /tmp/v4.json

echo "── 5. Projection compose (sales/dashboard) → which substrate served the entities?"
curl -s -o /tmp/v5.json -w "HTTP %{http_code}\n" --max-time 90 \
  -H "Authorization: Bearer $H.$P.$SIG" -H "Origin: https://sales.spineworkspace.com" \
  "$GW/api/v1/projections/compose/sales?view=dashboard&projection=sales"
python3 - <<'EOF'
import json
d = json.load(open("/tmp/v5.json"))
m = d.get("metadata") or {}
wb = d.get("workbench") or {}
print("spine_read_path :", m.get("spine_read_path"))
print("entity_counts   :", m.get("entity_counts"))
print("source_tenants  :", m.get("source_tenants"))
ents = wb.get("entities") or {}
for t, lst in list(ents.items())[:4]:
    for e in (lst or [])[:2]:
        print(f"  {t:10s} {e.get('name')!s:28s} source={e.get('source_tool')}")
if not m: print(json.dumps(d)[:400])
EOF

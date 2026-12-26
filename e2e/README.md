# End-to-End-Tests gegen eine lokale Supabase

Diese Tests klicken die Kernfunktionen im Browser durch – gegen eine echte
Datenbank mit allen Migrationen, echter Anmeldung (Supabase Auth) und
PostgREST, so wie Supabase sie in der Cloud betreibt.

**Kindergeburtstag (`flow_kindergeburtstag.py`, 25 Schritte):** registrieren,
Feier anlegen (nur Geburtstage wählbar), kleines Menü, Aufgaben, Wünsche
anlegen, Gast anlegen und Link öffnen, Zusage mit Abholzeit, Notfallnummer und
Allergie (mit Einwilligung), Geschenk reservieren, Zählung auf der Übersicht,
Allergie-Hinweis, Gästeliste, Reservierung beim Gastgeber, Essen-Seite, Okti,
Aufgabe abhaken, Absage eines zweiten Gasts, Abmelden/Anmelden → „Meine Feiern“.

**Geburtstag (`flow_geburtstag.py`, 5 Schritte):** Menü mit Musik und ohne
Wunschliste, keine Abholzeit, Zusage, Songwunsch kommt beim Gastgeber an.

## Lokale Supabase aufsetzen (Linux)

Benötigt: PostgreSQL 16, Node, Python mit Playwright, sowie die Binaries von
[PostgREST v12](https://github.com/PostgREST/postgrest/releases) und
[Supabase Auth v2](https://github.com/supabase/auth/releases).

```bash
# 1. Datenbank (Port 54322) als Benutzer postgres
initdb -D pgdata -U postgres --auth=trust && pg_ctl -D pgdata -o '-p 54322 -k /tmp' start
psql -h /tmp -p 54322 -U postgres -f e2e/local/roles.sql

# 2. Supabase Auth (legt das auth-Schema an), Port 9999
(set -a; . e2e/local/auth.env; set +a; ./auth &)

# 3. App-Migrationen
for f in supabase/migrations/*.sql; do psql -h /tmp -p 54322 -U postgres -f "$f"; done

# 4. PostgREST (Port 3000) und Gateway wie bei Supabase (Port 54321)
./postgrest e2e/local/postgrest.conf &
node e2e/local/gateway.js &
node e2e/local/keys.js > keys.env   # ANON und SERVICE

# 5. App gegen die lokale Supabase starten (Port 3130)
. ./keys.env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON \
SUPABASE_SERVICE_ROLE_KEY=$SERVICE npx next build && npx next start -p 3130

# 6. Tests
python3 e2e/flow_kindergeburtstag.py
python3 e2e/flow_geburtstag.py
```

Die Schlüssel und Passwörter in `e2e/local/` sind nur für diese lokale
Testumgebung gedacht – niemals für Produktion verwenden.

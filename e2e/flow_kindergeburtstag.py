"""End-to-end run of Party Pilot's core birthday flow against a local Supabase.

Host: register -> create kids' birthday -> add wish -> add guest -> copy link
Guest: open link -> skip story -> RSVP yes with pick-up + allergy -> reserve wish
Host: dashboard counts, tasks, Okti answers, guest status.
Every step prints OK/FAIL; screenshots go to /tmp/e2e.
"""
import asyncio, os, re, sys, time
from playwright.async_api import async_playwright

B = os.environ.get("BASE", "http://localhost:3130")
OUT = "/tmp/e2e"
os.makedirs(OUT, exist_ok=True)
results = []
console_errors = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("OK   " if ok else "FAIL ") + name + (f"  -- {detail}" if detail else ""), flush=True)


async def shot(pg, name):
    await pg.screenshot(path=f"{OUT}/{name}.png", full_page=True)


async def main():
    email = f"eltern{int(time.time())}@example.com"
    async with async_playwright() as p:
        b = await p.chromium.launch()
        host = await b.new_context(viewport={"width": 390, "height": 844}, permissions=["clipboard-read", "clipboard-write"])
        pg = await host.new_page()
        pg.on("console", lambda m: console_errors.append(("host", m.text)) if m.type == "error" else None)
        pg.on("pageerror", lambda e: console_errors.append(("host", str(e))))

        # 1. Register
        await pg.goto(B + "/register")
        await pg.fill("#full_name", "Anna Huber")
        await pg.fill("#email", email)
        await pg.fill("#password", "geheim12345")
        await pg.click('button[type="submit"]')
        try:
            await pg.wait_for_url(re.compile(r"/plan"), timeout=15000)
            check("Registrieren leitet zum Assistenten", True)
        except Exception:
            await shot(pg, "01-register")
            check("Registrieren leitet zum Assistenten", False, pg.url + " | " + (await pg.inner_text("body"))[:300])
            await b.close(); return

        # 2. Wizard
        await pg.wait_for_timeout(500)
        types = await pg.locator("main button").all_inner_texts()
        check("Nur Geburtstage zur Auswahl", not any("Hochzeit" in t or "Taufe" in t for t in types), " / ".join(t.split("\n")[0] for t in types)[:120])
        await pg.locator('button:has-text("Kindergeburtstag")').first.click()
        await pg.fill("#for_whom", "Lena")
        await pg.fill("#date", "2027-01-25")
        await pg.fill("#start_time", "15:00")
        await pg.fill("#location", "Zu Hause, Wien")
        await pg.fill("#guest_count", "8")
        await pg.fill("#budget", "300")
        await pg.fill("#child_age", "7")
        await pg.fill("#motto", "Einhorn")
        await shot(pg, "02-wizard")
        await pg.locator('button:has-text("Plan erstellen")').click()
        try:
            await pg.wait_for_url(re.compile(r"/dashboard/[0-9a-f-]{36}"), timeout=30000)
            check("Plan erstellen öffnet das Dashboard", True)
        except Exception:
            await shot(pg, "02-wizard-after")
            check("Plan erstellen öffnet das Dashboard", False, pg.url + " | " + (await pg.inner_text("body"))[:400])
            await b.close(); return
        event_url = re.search(r"(/dashboard/[0-9a-f-]{36})", pg.url).group(1)
        await pg.wait_for_timeout(800)
        await shot(pg, "03-dashboard")
        body = await pg.inner_text("body")
        check("Dashboard zeigt den Titel", "Lena" in body, body[:120].replace("\n", " "))
        nav = await pg.locator("nav").all_inner_texts()
        navtext = " ".join(nav)
        check("Menü startet klein (keine Budget/Musik)", "Musik" not in navtext and "Budget" not in navtext, navtext.replace("\n", " ")[:200])

        # 3. Tasks exist
        await pg.goto(B + event_url + "/tasks")
        await pg.wait_for_timeout(800)
        tbody = await pg.inner_text("main")
        check("Aufgaben wurden angelegt", "Einladungen" in tbody or "Torte" in tbody, tbody[:200].replace("\n", " "))
        await shot(pg, "04-tasks")

        # 4. Wishlist: add a wish
        await pg.goto(B + event_url + "/wishlist")
        await pg.fill("#wish-title", "Fahrradhelm")
        await pg.fill("#wish-price", "35")
        await pg.locator('button:has-text("Hinzufügen")').click()
        await pg.wait_for_timeout(1500)
        wbody = await pg.inner_text("main")
        check("Wunsch hinzufügen", "Fahrradhelm" in wbody, wbody[:200].replace("\n", " "))
        await pg.fill("#wish-title", "Einhorn-Malset")
        await pg.fill("#wish-price", "15")
        await pg.locator('button:has-text("Hinzufügen")').click()
        await pg.wait_for_timeout(1500)
        await shot(pg, "05-wishlist")

        # 5. Guests: add + link
        await pg.goto(B + event_url + "/guests")
        await pg.fill('input[name="name"]', "Mia")
        await pg.locator('main form button[type="submit"]').first.click()
        link = None
        try:
            await pg.wait_for_selector("text=Persönlicher Gäste-Link", timeout=10000)
            txt = await pg.inner_text("body")
            m = re.search(r"https?://\S+/guest/\S+", txt)
            link = m.group(0) if m else None
        except Exception:
            pass
        await shot(pg, "06-guest-link")
        check("Gast anlegen zeigt persönlichen Link", bool(link), str(link))
        if not link:
            await b.close(); return
        link = re.sub(r"^https?://[^/]+", B, link)

        # 6. Guest flow
        gctx = await b.new_context(viewport={"width": 390, "height": 844})
        g = await gctx.new_page()
        g.on("console", lambda m: console_errors.append(("guest", m.text)) if m.type == "error" else None)
        g.on("pageerror", lambda e: console_errors.append(("guest", str(e))))
        await g.goto(link)
        await g.wait_for_timeout(1200)
        try:
            sk = g.locator('button:has-text("Überspringen")').first
            if await sk.is_visible(timeout=2000):
                await sk.click(); await g.wait_for_timeout(400)
        except Exception:
            pass
        gbody = await g.inner_text("body")
        check("Gästeseite öffnet ohne Anmeldung", "Lena" in gbody and "Mia" in gbody, gbody[:150].replace("\n", " "))
        await shot(g, "07-guest")
        await g.locator('button:has-text("Ich komme")').first.click()
        await g.wait_for_timeout(300)
        has_pickup = await g.locator("#pickup_info").count() > 0
        check("Zusage fragt Abholzeit und Notfallnummer", has_pickup)
        if has_pickup:
            await g.fill("#pickup_info", "Mama, 18:00")
            await g.fill("#emergency_contact", "0664 1234567")
        await g.fill("#allergies", "Nüsse")
        await g.locator('input[name="health_consent"]').check()
        await g.locator('form button[type="submit"]').first.click()
        await g.wait_for_timeout(2000)
        gbody = await g.inner_text("body")
        check("Zusage wird gespeichert", "Deine Zusage ist gespeichert" in gbody, gbody[:300].replace("\n", " "))
        await shot(g, "08-rsvp-done")

        # reserve wish
        btn = g.locator('button:has-text("Ich schenke das")').first
        if await btn.count():
            await btn.click()
            await g.wait_for_timeout(1500)
            gbody = await g.inner_text("body")
            check("Geschenk reservieren", "Von dir" in gbody or "reserviert" in gbody.lower(), "")
        else:
            check("Geschenk reservieren", False, "kein Knopf 'Ich schenke das' auf der Gästeseite")
        await shot(g, "09-wish-reserved")

        # reload guest page: still reserved + rsvp remembered
        await g.reload(); await g.wait_for_timeout(1200)
        try:
            sk = g.locator('button:has-text("Überspringen")').first
            if await sk.is_visible(timeout=1500):
                await sk.click(); await g.wait_for_timeout(300)
        except Exception:
            pass
        gbody = await g.inner_text("body")
        check("Nach Neuladen bleibt Reservierung", "Von dir" in gbody, "")

        # 7. Host sees results
        await pg.goto(B + event_url)
        await pg.wait_for_timeout(1000)
        dbody = await pg.inner_text("main")
        await shot(pg, "10-dashboard-after")
        check("Übersicht zeigt Allergie-Hinweis", "Allergien:" in dbody and "Nüsse" in dbody)
        check("Dashboard zählt die Zusage", re.search(r"1\s*\n\s*zugesagt", dbody) is not None, dbody[:400].replace("\n", " | "))
        await pg.goto(B + event_url + "/guests")
        await pg.wait_for_timeout(800)
        gl = await pg.inner_text("main")
        check("Gästeliste zeigt Mia als zugesagt", "Mia" in gl and "Zugesagt" in gl, "")
        await pg.goto(B + event_url + "/wishlist")
        await pg.wait_for_timeout(800)
        wl = await pg.inner_text("main")
        check("Gastgeber sieht Reservierung (wer)", "Mia" in wl, wl[:300].replace("\n", " | "))
        await pg.goto(B + event_url + "/food")
        await pg.wait_for_timeout(800)
        fl = await pg.inner_text("main")
        check("Allergie kommt beim Gastgeber an", "Nüsse" in fl, fl[:300].replace("\n", " | "))

        # 8. Okti
        await pg.goto(B + event_url)
        await pg.wait_for_timeout(800)
        inp = pg.locator('input[placeholder="Frag Okti …"]').first
        if await inp.count():
            await inp.fill("Wer hat schon zugesagt?")
            await inp.press("Enter")
            await pg.wait_for_timeout(2500)
            ob = await pg.inner_text("body")
            check("Okti beantwortet Zusagen", "Mia" in ob, "")
            await inp.fill("Gibt es Allergien?")
            await inp.press("Enter")
            await pg.wait_for_timeout(2500)
            ob = await pg.inner_text("body")
            check("Okti kennt Allergien", "Nüsse" in ob, "")
        else:
            check("Okti im Dashboard", False, "kein Eingabefeld")
        await shot(pg, "11-okti")

        # 9. Task toggle
        await pg.goto(B + event_url + "/tasks")
        await pg.wait_for_timeout(800)
        cb = pg.locator('main [role="checkbox"][aria-checked="false"]').first
        if await cb.count():
            label = await cb.get_attribute("aria-label")
            await cb.click(); await pg.wait_for_timeout(1500)
            await pg.reload(); await pg.wait_for_timeout(1000)
            done = await pg.locator('main [role="checkbox"][aria-checked="true"]').count()
            check("Aufgabe abhaken bleibt gespeichert", done >= 1, label or "")
            await shot(pg, "12-task-done")
        else:
            check("Aufgabe abhaken", False, "kein Abhak-Element gefunden")

        # 9b. Second guest declines
        await pg.goto(B + event_url + "/guests")
        await pg.fill('input[name="name"]', "Noah")
        await pg.locator('main form button[type="submit"]').first.click()
        await pg.wait_for_selector("text=Persönlicher Gäste-Link", timeout=10000)
        txt = await pg.inner_text("body")
        link2 = re.sub(r"^https?://[^/]+", B, re.search(r"https?://\S+/guest/\S+", txt).group(0))
        g2 = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page()
        await g2.goto(link2); await g2.wait_for_timeout(1200)
        await shot(g2, "14-guest2")
        try:
            sk = g2.locator('button:has-text("Überspringen")').first
            if await sk.is_visible(timeout=1500): await sk.click(); await g2.wait_for_timeout(300)
        except Exception: pass
        await g2.locator('button:has-text("Ich kann nicht")').first.click()
        await g2.locator('form button[type="submit"]').first.click()
        await g2.wait_for_timeout(1800)
        check("Absage wird gespeichert", "Deine Absage ist gespeichert" in await g2.inner_text("body"))
        await pg.goto(B + event_url + "/guests"); await pg.wait_for_timeout(800)
        check("Gästeliste zeigt Absage", "Abgesagt" in await pg.inner_text("main"))

        # 10. Logout + login
        await pg.goto(B + "/login")
        await host.clear_cookies()
        await pg.goto(B + "/login")
        await pg.fill("#email", email)
        await pg.fill("#password", "geheim12345")
        await pg.click('button[type="submit"]')
        try:
            await pg.wait_for_url(re.compile(r"/dashboard$"), timeout=15000)
            await pg.wait_for_timeout(600)
            mb = await pg.inner_text("body")
            check("Anmelden führt zu Meine Feiern mit der Feier", "Meine Feiern" in mb and "Lena" in mb, pg.url)
            await shot(pg, "13-meine-feiern")
            await pg.locator('a:has-text("Lena")').first.click()
            await pg.wait_for_url(re.compile(r"/dashboard/[0-9a-f-]{36}"), timeout=10000)
            check("Feier aus Meine Feiern öffnen", True)
        except Exception:
            check("Anmelden führt zu Meine Feiern mit der Feier", False, pg.url)
        await b.close()

    errs = [e for e in console_errors if "favicon" not in e[1]]
    print("\nConsole errors:", len(errs))
    for e in errs[:15]:
        print("  ", e[0], e[1][:200])
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} OK")


asyncio.run(main())

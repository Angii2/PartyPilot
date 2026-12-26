"""Adult birthday: create event, guest RSVPs and sends a song, host sees it."""
import asyncio, os, re, time
from playwright.async_api import async_playwright

B = os.environ.get("BASE", "http://localhost:3130")
results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("OK   " if ok else "FAIL ") + name + (f"  -- {detail}" if detail else ""), flush=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={"width": 1280, "height": 900})).new_page()
        await pg.goto(B + "/register")
        await pg.fill("#full_name", "Markus Berger")
        await pg.fill("#email", f"markus{int(time.time())}@example.com")
        await pg.fill("#password", "geheim12345")
        await pg.click('button[type="submit"]')
        await pg.wait_for_url(re.compile(r"/plan"), timeout=15000)
        await pg.locator('button:has-text("Erwachsenengeburtstag")').first.click()
        await pg.fill("#for_whom", "Markus")
        await pg.fill("#date", "2027-03-13")
        await pg.fill("#guest_count", "30")
        await pg.locator('button:has-text("Plan erstellen")').click()
        await pg.wait_for_url(re.compile(r"/dashboard/[0-9a-f-]{36}"), timeout=30000)
        ev = re.search(r"(/dashboard/[0-9a-f-]{36})", pg.url).group(1)
        nav = " ".join(await pg.locator("aside nav").all_inner_texts())
        check("Geburtstag: Menü mit Musik, ohne Wunschliste", "Musik" in nav and "Wunschliste" not in nav, nav.replace("\n", " "))
        await pg.goto(B + ev + "/guests")
        await pg.fill('input[name="name"]', "Julia")
        await pg.locator('main form button[type="submit"]').first.click()
        await pg.wait_for_selector("text=Persönlicher Gäste-Link", timeout=10000)
        link = re.sub(r"^https?://[^/]+", B, re.search(r"https?://\S+/guest/\S+", await pg.inner_text("body")).group(0))
        g = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page()
        await g.goto(link); await g.wait_for_timeout(1200)
        sk = g.locator('button:has-text("Überspringen")').first
        if await sk.count() and await sk.is_visible():
            await sk.click(); await g.wait_for_timeout(300)
        body = await g.inner_text("body")
        check("Geburtstag: keine Abholzeit-Felder", await g.locator("#pickup_info").count() == 0)
        check("Geburtstag: keine Wunschliste für Gäste", "Ich schenke das" not in body)
        await g.locator('button:has-text("Ich komme")').first.click()
        await g.locator('form button[type="submit"]').first.click()
        await g.wait_for_timeout(1500)
        check("Geburtstag: Zusage gespeichert", "Deine Zusage ist gespeichert" in await g.inner_text("body"))
        song = g.locator('input[name="song_title"]')
        if await song.count():
            await song.fill("Take on Me")
            art = g.locator('input[name="artist"]')
            if await art.count():
                await art.fill("a-ha")
            await song.locator("xpath=ancestor::form").locator('button[type="submit"]').click()
            await g.wait_for_timeout(1500)
            await pg.goto(B + ev + "/music"); await pg.wait_for_timeout(800)
            check("Songwunsch kommt beim Gastgeber an", "Take on Me" in await pg.inner_text("main"))
        else:
            check("Songwunsch-Formular auf der Gästeseite", False)
        await b.close()
    print(f"\n{sum(results)}/{len(results)} OK")


asyncio.run(main())

#!/usr/bin/env python3
"""End-to-end check with Playwright (Chromium). Run `npm run build` first, then: python3 scripts/e2e.py
Serves dist/ with `vite preview`, mocks /api/contact, checks EN/RU switch, popups, form states and horizontal scroll."""
import json, subprocess, sys, time, socket, os
from playwright.sync_api import sync_playwright, expect

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = socket.socket(); s.bind(("", 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen(["npx", "vite", "preview", "--port", str(port), "--strictPort"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
URL = f"http://localhost:{port}/"
import urllib.request
for _ in range(100):
    try: urllib.request.urlopen(f"http://localhost:{port}/", timeout=1); break
    except Exception: time.sleep(0.2)
ok = 0
def check(cond, msg):
    global ok
    if not cond: raise AssertionError(msg)
    ok += 1; print("ok  ", msg)

try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="no-preference")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(URL, wait_until="networkidle")

        # --- i18n
        check(page.evaluate("document.documentElement.lang") == "en", "default language is English")
        check("Frontend Developer" in page.title(), "EN title")
        check(page.locator("h1 .name").inner_text() == "Igor", "EN hero name")
        age = page.locator("#aboutCaption").inner_text(); check("years old" in age and age.split(",")[1].strip()[:2].isdigit(), f"age computed: {age}")
        check("+ years" in page.locator("#aboutP2").inner_text() and "Yerevan" in page.locator("#aboutP2").inner_text(), "experience + Yerevan moved into About: " + page.locator("#aboutP2").inner_text()[:60])
        check("Claude" in page.locator("#aboutP4").inner_text() and "Anthropic" in page.locator("#aboutP4").inner_text(), "About mentions Claude / Anthropic")
        check(page.locator(".chip").count() == 0, "no hero chips")
        order = page.evaluate("[...document.querySelectorAll('main > section')].map(s => s.id)")
        check(order == ["skills", "about", "lectern", "projects", "contact"], f"original section order {order}")
        check(page.evaluate("getComputedStyle(document.querySelector('footer')).borderTopWidth") == "0px", "footer has no top line")
        check(page.locator("#bg .orb").count() >= 4, "floating background shapes present")
        # --- nav at the top: nothing active, readable
        check(page.locator("#nav a.active").count() == 0 and page.locator("#nav[class~=idle]").count() == 1, "nav idle at page top")
        check(page.evaluate("getComputedStyle(document.querySelector('#nav a')).color") == page.evaluate("getComputedStyle(document.body).color"), "nav items readable at top")
        # --- scrolling page and reveal
        check(page.evaluate("document.documentElement.scrollHeight") > 3 * 900, "page is long and scrolls")
        check(page.locator(".tree li").count() == 6 and page.locator("#docList .card").count() == 3, "timeline tree (6) and 3 document cards")
        check(all(page.evaluate("[...document.querySelectorAll('#docList img')].map(i=>i.getAttribute('src'))")), "document previews have src")
        sc = page.evaluate("({waves: document.querySelectorAll('.waves .wave').length, rotors: document.querySelectorAll('.rotor.spin').length, aurora: getComputedStyle(document.querySelector('.aurora')).display, anims: document.getAnimations().filter(a => a instanceof CSSAnimation && a.playState === 'running').length, dew: document.querySelectorAll('.dew').length, wet: document.querySelectorAll('.wet').length})")
        check(sc["waves"] == 2 and sc["rotors"] == 2 and sc["aurora"] == "none" and sc["anims"] <= 8 and sc["wet"] <= 5, f"scenery within budget (light theme: aurora off, 2 spinning windmills, few animations) {sc}")
        # first screen is one screen high, nav pinned at the top
        nb = page.evaluate("(()=>{const r=document.querySelector('#navBox').getBoundingClientRect();return [r.bottom, innerHeight]})()")
        check(nb[0] < 90, f"nav pill is pinned at the top of the screen {nb}")
        nb_top = page.evaluate("document.querySelector('#navBox').getBoundingClientRect().top")
        page.evaluate("window.scrollTo(0, 2000)"); page.wait_for_timeout(300)
        nb2 = page.evaluate("document.querySelector('#navBox').getBoundingClientRect().top")
        check(abs(nb2 - nb_top) < 1, f"nav pill stays at the top while scrolling ({nb2})")
        page.evaluate("window.scrollTo(0, 0)"); page.wait_for_timeout(200)
        top1 = page.evaluate("document.querySelector('#skills').getBoundingClientRect().top")
        check(abs(top1 - 900) < 40, f"first block fills the screen (skills start at {round(top1)}px)")
        check(page.evaluate("[...document.querySelectorAll('*')].filter(e=>e.tagName!=='DIALOG' && getComputedStyle(e).backdropFilter!=='none').length") == 0, "no backdrop-filter at rest")
        check(page.locator("#bg .orb").count() <= 4 and page.locator("#bg .city").count() == 1, "4 or fewer floating shapes + skyline")
        # About: the photo does not move while scrolling through the block
        page.evaluate("window.scrollTo(0, document.querySelector('#about').offsetTop)"); page.wait_for_timeout(500)
        p0 = page.evaluate("(()=>{const r=document.querySelector('.photo').getBoundingClientRect(); const b=document.querySelector('.bio').getBoundingClientRect(); return [r.top-b.top, r.left-b.left]})()")
        page.evaluate("window.scrollBy(0, 120)"); page.wait_for_timeout(300)
        p1 = page.evaluate("(()=>{const r=document.querySelector('.photo').getBoundingClientRect(); const b=document.querySelector('.bio').getBoundingClientRect(); return [r.top-b.top, r.left-b.left]})()")
        check(p0 == p1, f"About photo is static inside its card {p0}")
        page.evaluate("window.scrollTo(0, 0)")
        y0 = page.evaluate("[...document.querySelectorAll('#bg .orb')].map(o => o.style.transform).join('|')"); page.wait_for_timeout(1500)
        y1 = page.evaluate("[...document.querySelectorAll('#bg .orb')].map(o => o.style.transform).join('|')")
        check(y0 != y1, "background shapes drift")
        page.evaluate("window.scrollTo(0, document.querySelector('#contact').offsetTop - 100)"); page.wait_for_timeout(900)
        check(page.locator("a[href='https://t.me/mea6ea6']").count() == 1 and page.locator("#copyMail").count() == 1, "Copy e-mail button and Telegram link in Contact")
        check("igor.sergeevich" not in page.evaluate("document.body.innerText") and not page.evaluate("document.querySelector('#copyMail').title") and "@" not in page.locator("#copyNote").inner_text(), "e-mail address is not shown as text anywhere")
        ctx.grant_permissions(["clipboard-read", "clipboard-write"])
        page.click("#copyMail"); page.wait_for_timeout(200)
        check(page.evaluate("navigator.clipboard.readText()") == "igor.sergeevich.814@gmail.com" and page.locator("#copyMail.done").count() == 1, "copy e-mail button copies the address and says so")
        check("igor.sergeevich" not in page.evaluate("document.body.innerText"), "copy feedback does not show the address")
        # Press effect: the primary button sinks while held and springs back
        box = page.locator("#cSend").bounding_box(); page.mouse.move(box["x"] + 20, box["y"] + 10); page.mouse.down(); page.wait_for_timeout(200)
        pressed = page.evaluate("getComputedStyle(document.querySelector('#cSend')).transform")
        page.mouse.up(); page.wait_for_timeout(700)
        rest = page.evaluate("getComputedStyle(document.querySelector('#cSend')).transform")
        check(pressed != "none" and pressed != rest, f"button sinks on press ({pressed}) and springs back ({rest})")
        check(page.locator("#nav a.active").inner_text() == "Contact" and page.locator("#nav a.active").get_attribute("aria-current") == "true", "nav follows scroll to Contact")
        check(page.locator("#contact .panel.in").count() == 1, "contact panel revealed on scroll")
        page.evaluate("window.scrollTo(0, 0)"); page.wait_for_timeout(700)
        check(page.locator("#nav a.active").count() == 0 and page.locator("#nav a[aria-current]").count() == 0, "nav clears again after scrolling back to top")
        check(str(time.localtime().tm_year) in page.locator("#footerRights").inner_text(), "footer year computed")
        page.click("#lang")
        check(page.evaluate("document.documentElement.lang") == "ru", "switch to RU sets <html lang>")
        check(page.evaluate("localStorage.getItem('lang')") == "ru", "RU choice stored")
        check(page.locator("h1 .name").inner_text() == "Игорь", "RU hero name")
        check("Игорь" in page.title(), "RU title")
        check("лет" in page.locator("#aboutCaption").inner_text() or "год" in page.locator("#aboutCaption").inner_text(), "RU plural: " + page.locator("#aboutCaption").inner_text())
        page.reload(wait_until="networkidle")
        check(page.evaluate("document.documentElement.lang") == "ru", "RU persists after reload")
        page.click("#lang")
        check(page.evaluate("document.documentElement.lang") == "en", "back to EN")

        # --- cards, filter
        total = page.locator("#cards .card").count(); check(total >= 20, f"{total} project cards")
        page.click("#filters button >> text=Course")
        n_course = page.locator("#cards .card").count()
        check(0 < n_course < total, f"filter Course shows {n_course}")
        page.click("#filters button >> text=All")
        check(page.locator("#cards .card").count() == total, "filter All restores")

        # --- project popup
        page.locator("#cards .card").first.click()
        d = page.locator("#popup"); expect(d).to_be_visible()
        check(page.locator("#popupTitle").inner_text() != "", "popup has title")
        cap1 = page.locator("#popup figcaption").inner_text()
        page.click("#popup .next"); cap2 = page.locator("#popup figcaption").inner_text()
        check(cap1 != cap2, f"gallery next: '{cap1}' -> '{cap2}'")
        check(page.locator("#popup a.button.go").get_attribute("href").startswith("https://"), "live link present")
        page.keyboard.press("Escape"); page.wait_for_timeout(600)
        check(not d.is_visible(), "Esc closes popup")
        # popup of a source-only project
        page.locator('#cards .card[data-id="react-mesto"]').click(); expect(d).to_be_visible()
        check(page.locator("#popup .hint").count() == 1, "source-only note shown")
        check(page.locator('#cards .card[data-id="express-mesto-gha"]').count() == 0, "Express Mesto API card removed")
        page.click("#popup .x"); page.wait_for_timeout(600)
        # featured Lectern
        page.locator("#docList .card").first.click(); expect(d).to_be_visible(); page.wait_for_timeout(700)
        check(page.locator("#popup .thumbs button").count() == 2 and page.locator("#popup a[download]").count() == 1, "document popup: 2 page images + download button")
        check(page.locator("#popup .about").inner_text() != "", "document popup has a description")
        gw = page.evaluate("(()=>{const p=document.querySelector('#popup .gal').getBoundingClientRect();const s=document.querySelector('#popup .stage').getBoundingClientRect();return [s.left-p.left, p.right-s.right]})()")
        ar = page.evaluate("(()=>{const s=document.querySelector('#popup .stage');const i=s.querySelector('img');const r=s.getBoundingClientRect();return [r.width/r.height, i.naturalWidth/i.naturalHeight, document.documentElement.classList.contains('modal')]})()")
        check(abs(ar[0] - ar[1]) < 0.06 and ar[2], f"viewer fits the picture ({round(ar[0],2)} vs {round(ar[1],2)}) and page is paused (html.modal)")
        mo = page.evaluate("[...document.querySelectorAll('.wave, .rotor.spin, .cloud')].map(e => getComputedStyle(e).animationPlayState)")
        check(len(mo) >= 3 and all(x == "paused" for x in mo), f"scenery animations (waves, windmills, clouds) pause while a popup is open {mo}")
        check(abs(gw[0] - gw[1]) < 2, f"gallery frame is centred in its column (left gap {round(gw[0],1)}, right gap {round(gw[1],1)}; equal)")
        page.click("#popup .x"); page.wait_for_timeout(600)
        page.click(".feature [data-open]"); expect(d).to_be_visible()
        check(page.locator("#popupTitle").inner_text() == "Lectern" and page.locator("#popup .thumbs button").count() == 6, "Lectern popup with 6 screenshots")
        check("lectern-wheat.vercel.app" in page.locator("#popup a.go").get_attribute("href"), "Lectern live link")
        page.keyboard.press("Escape"); page.wait_for_timeout(600)
        check(page.locator('.card[data-id="lectern"]').count() == 0, "Lectern is not a normal card")
        check(page.locator('.card[data-id="wishlist"]').count() == 1, "Wishlist is a normal card")

        # --- contact form with mocked API
        mode = {"v": "ok"}
        def handler(route):
            v = mode["v"]
            if v == "ok": route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True}))
            elif v == "429": route.fulfill(status=429, content_type="application/json", body=json.dumps({"ok": False, "error": "rate_limited"}))
            elif v == "503": route.fulfill(status=503, content_type="application/json", body=json.dumps({"ok": False, "error": "not_configured"}))
            elif v == "502p": route.fulfill(status=502, content_type="application/json", body=json.dumps({"ok": False, "error": "provider_rejected"}))
            elif v == "422": route.fulfill(status=422, content_type="application/json", body=json.dumps({"ok": False, "error": "invalid", "fields": ["email"]}))
            elif v == "html": route.fulfill(status=404, content_type="text/html", body="<h1>nope</h1>")
            else: route.abort()
        page.route("**/api/contact", handler)
        page.locator("#cSend").scroll_into_view_if_needed()
        page.click("#cSend")
        check(page.locator("#cNameErr").inner_text() != "" and page.locator("#cName").get_attribute("aria-invalid") == "true", "empty submit shows name error")
        check(page.evaluate("document.activeElement.id") == "cName", "focus moves to first invalid field")
        page.fill("#cName", "Ann"); page.fill("#cEmail", "bad"); page.fill("#cMessage", "short")
        page.click("#cSend")
        check(page.locator("#cEmailErr").inner_text() != "" and page.locator("#cMessageErr").inner_text() != "", "bad email + short message errors")
        check(page.locator("#cNameErr").inner_text() == "", "valid name has no error")
        page.fill("#cEmail", "ann@example.com"); page.fill("#cMessage", "Hello, nice portfolio!")
        check("22" in page.locator("#cCount").inner_text() or "/" in page.locator("#cCount").inner_text(), "message counter")
        posted = {}
        page.on("request", lambda r: posted.update(json.loads(r.post_data)) if r.url.endswith("/api/contact") and r.post_data else None)
        page.click("#cSend"); page.wait_for_selector("#cStatus[data-kind=ok]")
        check(posted.get("email") == "ann@example.com" and posted.get("website") == "", "payload posted incl. empty honeypot")
        check(page.locator("#cName").input_value() == "", "form reset after success")
        for m, kind in (("429", "fail"), ("503", "fail"), ("502p", "fail"), ("422", "fail"), ("html", "fail"), ("abort", "fail")):
            mode["v"] = m
            page.fill("#cName", "Ann"); page.fill("#cEmail", "ann@example.com"); page.fill("#cMessage", "Hello, nice portfolio!")
            page.click("#cSend"); page.wait_for_selector("#cStatus[data-kind=fail]")
            check(page.locator("#cStatus").inner_text() != "" and page.locator("#cSend").is_enabled(), f"error state for {m}: {page.locator('#cStatus').inner_text()}")
            if m == "422": check(page.locator("#cEmailErr").inner_text() != "", "server field error shown")
        page.click("#lang")
        check("Не удалось" in page.locator("#cStatus").inner_text() or "сети" in page.locator("#cStatus").inner_text(), "status message re-translated: " + page.locator("#cStatus").inner_text())
        page.click("#lang")

        # --- theme
        before = page.evaluate("document.documentElement.dataset.theme"); page.click("#theme")
        check(page.evaluate("document.documentElement.dataset.theme") != before, "theme toggles")
        page.click("#theme")
        check(not [e for e in errors if "api/contact" not in e and "Failed to load resource" not in e], f"no console errors {errors}")

        # --- popups fit common desktop screens: the action buttons are fully visible and nothing needs scrolling
        for vw, vh in ((1440, 800), (1512, 900), (1920, 1080)):
            c3 = b.new_context(viewport={"width": vw, "height": vh}); pg = c3.new_page(); pg.goto(URL, wait_until="networkidle")
            for what in ("Lectern", "regular project"):
                if what == "Lectern":
                    pg.evaluate("document.querySelector('#featured').scrollIntoView()"); pg.wait_for_timeout(400); pg.locator("#featured [data-open]").click()
                else:
                    pg.evaluate("document.querySelector('#cards').scrollIntoView()"); pg.wait_for_timeout(400); pg.locator("#cards .card").first.click()
                pg.wait_for_timeout(900)
                m = pg.evaluate("(()=>{const d=document.querySelector('#popup');const bs=[...d.querySelectorAll('.links .button')].map(x=>x.getBoundingClientRect());const dr=d.getBoundingClientRect();const th=[...d.querySelectorAll('.thumbs, .stage')].map(x=>x.getBoundingClientRect());const gal=d.querySelector('.gal').getBoundingClientRect();const hit=bs.some(b=>th.some(t=>b.left<t.right&&b.right>t.left&&b.top<t.bottom&&b.bottom>t.top));const right=bs.every(b=>b.left>=gal.right-1)&&Math.max(...bs.map(b=>b.right))>dr.right-60;return [d.scrollHeight-d.clientHeight, Math.min(...bs.map(r=>r.top)) >= dr.top, Math.max(...bs.map(r=>r.bottom)) <= Math.min(dr.bottom, innerHeight), bs.length, !hit, right]})()")
                check(m[0] <= 0 and m[1] and m[2] and m[3] > 0 and m[4] and m[5], f"{what} popup fits {vw}x{vh} without scrolling, buttons fully visible, bottom-right, not touching the gallery {m}")
                pg.keyboard.press("Escape"); pg.wait_for_timeout(600)
            c3.close()
        # phones: the popup may scroll, but the action buttons stay in view (sticky row)
        c3 = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); pg = c3.new_page(); pg.goto(URL, wait_until="networkidle")
        pg.evaluate("document.querySelector('#featured').scrollIntoView()"); pg.wait_for_timeout(400); pg.locator("#featured [data-open]").click(); pg.wait_for_timeout(900)
        m = pg.evaluate("(()=>{const d=document.querySelector('#popup');const r=d.querySelector('.links').getBoundingClientRect();return [r.top >= 0, r.bottom <= innerHeight]})()")
        check(m[0] and m[1], f"phone popup keeps the action buttons in view while it scrolls {m}")
        c3.close()
        # --- responsive: no horizontal scroll
        for w in (1440, 1024, 768, 390, 320):
            for lang in ("en", "ru"):
                c2 = b.new_context(viewport={"width": w, "height": 800}, is_mobile=w < 700, has_touch=w < 700)
                c2.add_init_script(f"localStorage.setItem('lang','{lang}')")
                pg = c2.new_page(); pg.goto(URL, wait_until="networkidle")
                over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                check(over <= 0, f"no horizontal scroll at {w}px {lang} (overflow {over})")
                nv = pg.evaluate("(()=>{const n=document.querySelector('#nav');const a=[...n.querySelectorAll('a')].pop().getBoundingClientRect();const r=n.getBoundingClientRect();return [a.right, r.right, n.scrollWidth - n.clientWidth]})()")
                check(nv[2] <= 1 and nv[0] <= nv[1] + 1, f"all five nav items fit at {w}px {lang} {nv}")
                pg.locator("#cards .card").first.click(); pg.wait_for_timeout(600)
                dw = pg.evaluate("(()=>{const r=document.querySelector('#popup').getBoundingClientRect();return [r.left,r.right,innerWidth]})()")
                check(dw[0] >= 0 and dw[1] <= dw[2] + 1, f"popup fits at {w}px")
                c2.close()
        b.close()
    print(f"\nALL PASSED ({ok} checks)")
except Exception as e:
    print("FAILED:", e); sys.exit(1)
finally:
    os.killpg(srv.pid, 15)

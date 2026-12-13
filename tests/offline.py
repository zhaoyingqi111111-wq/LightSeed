"""Optional browser regression tests. Run with Python Playwright and Chrome installed."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def check(browser, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type in ("warning", "error") else None)
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.set_default_timeout(5000)
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    assert "LightSeed" in page.title() and page.inner_text("main").strip()

    def click(selector):
        page.locator(selector).first.click()

    def check_width():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    check_width()
    click(".course")
    page.press("#slide0", "Home")
    click(".sandbox button")
    assert page.inner_text("#equation") == "3/4"
    click(".brand")
    page.locator(".course").nth(1).click()
    page.press("#slide0", "End")
    click(".sandbox button")
    assert page.inner_text("#equation") == "7 − 2 = 5 cm"
    page.fill("#question", "1/3 + 1/6")
    click(".lang")
    assert page.input_value("#question") == "1/3 + 1/6"
    page.press("#question", "Enter")
    assert "= 1/2" in page.inner_text("#messages")
    click(".brand")
    click(".hero button")
    click(".test > .link")
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement === document.querySelector('.choices button')")
    for _ in range(4):
        idx = page.evaluate("quiz.q.choices.indexOf(quiz.q.ans)")
        page.locator(".choices button").nth(idx).click()
        click(".test .primary")
    wrong = page.evaluate("quiz.q.choices.indexOf(String(quiz.q.values[1]))")
    page.locator(".choices button").nth(wrong).click()
    text = page.inner_text("#quizPrompt")
    page.reload()
    click(".hero button")
    assert text == page.inner_text("#quizPrompt")
    assert "end mark" in page.inner_text(".feedback")
    assert page.evaluate("p().log.length === 5")
    check_width()
    click("nav button:nth-child(4)")
    click(".panel .secondary")
    assert page.evaluate("sheet.length === 6 && sheet.every(row => row.spec[0] === 3)")
    click(".paperTools .actions .link")
    page.check(".paperTools input")
    click(".paperTools .secondary")
    assert page.evaluate("!focused && withAnswers") and page.is_visible("#solutions")
    click("nav button:nth-child(3)")
    page.fill("#ref", "0.08")
    assert page.inner_text("#output") == "0.2 cm"
    page.locator(".mark").nth(2).focus()
    page.keyboard.press("ArrowRight")
    assert page.evaluate("points[2][0] === 341 && points[0][0] === 86")
    click(".labgrid .row button")
    click("#saveLab")
    page.fill("#mm", "150")
    click("dialog form button")
    click("dialog .link")
    assert "15.0 cm ✓" in page.inner_text("main")
    click(".profile")
    page.fill("#nickname", "Ada")
    click("dialog form button")
    assert page.evaluate("p().name === 'Ada' && !p().log.length && !p().labs.length")
    click("footer button")
    assert "1 / 2" in page.inner_text(".classSkill")
    check_width()
    click(".profile")
    click(".profile-prefs button")
    page.check('input[value="space"]')
    page.check('input[value="6"]')
    assert page.evaluate("dialog.scrollWidth <= dialog.clientWidth")
    click("#preferences button")
    click(".brand")
    click(".hero button")
    story = page.inner_text("#quizPrompt")
    assert "star sticker" in story
    idx = page.evaluate("quiz.q.choices.indexOf(quiz.q.ans)")
    page.locator(".choices button").nth(idx).click()
    click("nav button:nth-child(4)")
    assert "Today 1 / 6" in page.inner_text(".personal")
    assert "1 / 1" in page.inner_text(".plan-skills")
    check_width()
    click(".panel .secondary")
    assert page.evaluate('sheet.every(row => row.theme === "space")')
    click(".profile")
    with page.expect_download() as result:
        click(".port button")
    download = result.value
    click("dialog .list")
    assert page.evaluate('p().name==="" && !p().goal && !p().interests.length && p().log.length===5 && p().labs.length===1')
    click(".profile")
    click(".profile-prefs button")
    page.check('input[value="sport"]')
    page.check('input[value="4"]')
    click("#preferences button")
    page.reload()
    click("footer button")
    assert "Sports" in page.inner_text("main") and "Space" in page.inner_text("main")
    click(".profile")
    page.locator("dialog .list").nth(1).click()
    assert page.evaluate('p().goal===6 && p().log.length===1 && !p().labs.length')
    click(".hero button")
    assert page.inner_text("#quizPrompt") == story
    click(".profile")
    click(".profile-prefs button")
    page.uncheck('input[value="space"]')
    page.check('input[value="nature"]')
    click("#preferences button")
    assert page.inner_text("#quizPrompt") == story
    click(".test .primary")
    assert "vine" in page.inner_text("#quizPrompt")
    click(".profile")
    page.once("dialog", lambda dialog: dialog.accept())
    page.set_input_files("#profileFile", download.path())
    page.wait_for_function('p().name === "Ada·2"')
    assert page.evaluate('p().goal===6 && p().interests.join()==="space" && p().log[0].theme==="space" && data.profiles.length===3')
    click(".hero button")
    assert page.inner_text("#quizPrompt") == story
    page.close()
    assert not errors, errors
    print(f"PASS offline walkthrough at {width} x {height}")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=os.environ.get("LIGHTSEED_BROWSER", "chrome"))
        for viewport in [(1360, 900), (390, 844), (320, 700)]:
            check(browser, *viewport)
        browser.close()

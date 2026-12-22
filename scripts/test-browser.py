"""Local-only browser coverage. Run test:db first to create synthetic fixtures."""
import json
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:3000"
fixture = json.loads(Path("scripts/test-fixtures.local.json").read_text())
artifacts = Path("artifacts")
artifacts.mkdir(exist_ok=True)
errors = []

def settle(page):
    page.wait_for_load_state("networkidle")

def sign_in(page, locale="pl"):
    page.goto(f"{BASE}/{locale}/login")
    settle(page)
    page.get_by_label("E-mail" if locale == "pl" else "Email", exact=True).fill(fixture["email"])
    page.get_by_label("Hasło" if locale == "pl" else "Password", exact=True).fill(fixture["password"])
    page.get_by_role("button", name="Zaloguj się" if locale == "pl" else "Sign in", exact=True).click()
    page.wait_for_url(f"**/{locale}/games")
    expect(page.get_by_role("heading", name="Twoje rozgrywki" if locale == "pl" else "Your games", exact=True)).to_be_visible()

def fill_scores(page, values):
    inputs = page.locator(".score-field input")
    expect(inputs).to_have_count(len(values))
    for i, value in enumerate(values):
        inputs.nth(i).fill(str(value))

def totals(page, expected):
    expect(page.locator(".big-score")).to_have_text([str(x) for x in expected])

def screenshot(page, name, width):
    page.set_viewport_size({"width": width, "height": 980})
    # Callers already check visible content. Background requests can outlive a retry.
    page.evaluate("document.fonts.ready")
    page.screenshot(path=str(artifacts / name), full_page=True)
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth"), f"Page overflow at {width}px"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width":1440,"height":1000}, reduced_motion="reduce")
    page = context.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE)
    expect(page).to_have_url(f"{BASE}/pl")
    expect(page.get_by_role("heading", name="Tysiąc", exact=True)).to_be_visible()
    expect(page.locator("form")).to_have_count(0)
    expect(page.locator(".deck-back")).to_be_visible()
    viewport = page.locator('meta[name="viewport"]')
    assert "viewport-fit=cover" in viewport.get_attribute("content")
    assert page.evaluate("""() => {
        const canvas = getComputedStyle(document.documentElement).backgroundColor;
        return canvas === getComputedStyle(document.body).backgroundColor
            && canvas !== "rgba(0, 0, 0, 0)";
    }"""), "The welcome canvas must extend behind the browser controls"
    for width in [1440, 760, 360]:
        screenshot(page, f"welcome-{width}.png", width)
        # The center card must fill the hand even at the login page's mobile breakpoint.
        assert page.locator(".deck-back").evaluate("""card => {
            const hand = card.parentElement.getBoundingClientRect();
            const back = card.getBoundingClientRect();
            return Math.abs(back.width - hand.width) < 1 && Math.abs(back.left - hand.left) < 1;
        }"""), f"Misaligned welcome card at {width}px"
    page.get_by_role("link", name="English", exact=True).click()
    expect(page).to_have_url(f"{BASE}/en")
    page.get_by_role("link", name="Sign in", exact=True).click()
    expect(page).to_have_url(f"{BASE}/en/login")
    expect(page.locator(".login-page")).to_be_visible()
    assert "viewport-fit=cover" not in viewport.get_attribute("content")
    page.get_by_role("link", name="Polski", exact=True).click()
    expect(page).to_have_url(f"{BASE}/pl/login")
    page.get_by_role("link", name="Tysiąc.", exact=True).click()
    expect(page).to_have_url(f"{BASE}/pl")
    page.get_by_role("link", name="Zaloguj się", exact=True).click()
    expect(page).to_have_url(f"{BASE}/pl/login")
    expect(page.locator("html")).to_have_attribute("lang", "pl")
    expect(page.locator("html")).to_have_attribute("data-deck", "Heritage")
    page.get_by_label("Motyw talii").select_option("Astral")
    page.reload()
    expect(page.get_by_label("Motyw talii")).to_have_value("Astral")
    screenshot(page,"login-desktop.png",1440)
    screenshot(page,"login-mobile.png",360)
    sign_in(page)
    screenshot(page,"games-desktop.png",1440)
    page.get_by_role("link", name="Nowa gra", exact=True).first.click()
    expect(page.get_by_role("heading", name="Przygotuj stolik")).to_be_visible()
    game_name = f"Browser verification {int(time.time())}"
    page.get_by_label("Nazwa rozgrywki (opcjonalnie)", exact=True).fill(game_name)
    expect(page.locator(".player-choice.chosen")).to_have_count(3)
    page.get_by_role("button", name="Rozpocznij grę", exact=True).click()
    expect(page.get_by_role("heading", name=game_name, exact=True)).to_be_visible()
    game_url = page.url
    fill_scores(page, [1000, 0, -1000])
    for width in [360, 768, 1001, 1440]:
        page.set_viewport_size({"width": width, "height": 980})
        assert page.locator(".score-field input").evaluate_all(
            "inputs => inputs.every(input => input.scrollWidth <= input.clientWidth)"
        ), f"Clipped score at {width}px"
    fill_scores(page,[67,33,100])
    page.get_by_role("button",name="Zmień znak na minus lub plus: Chris",exact=True).click()
    expect(page.locator(".score-field input").nth(2)).to_have_value("-100")
    page.get_by_role("button",name="Zapisz rozdanie",exact=True).click()
    expect(page.locator('.feedback[role="status"]')).to_have_text("Zapisano rozdanie")
    totals(page,[67,33,-100])
    expect(page.locator(".scoreboard-caption").first).to_have_text("Prowadzi")
    fill_scores(page,[41,-103,80])
    for deck in ["Botanica", "Prism", "Heritage"]:
        page.get_by_label("Motyw talii").select_option(deck)
        expect(page.locator("html")).to_have_attribute("data-deck", deck)
        expect(page.locator(".score-field input").nth(1)).to_have_value("-103")
        totals(page,[67,33,-100])
    page.get_by_role("button",name="Zapisz rozdanie",exact=True).click()
    totals(page,[108,-70,-20])
    page.reload()
    totals(page,[108,-70,-20])

    second_context = browser.new_context()
    second_page = second_context.new_page()
    sign_in(second_page)
    second_page.goto(game_url)
    totals(second_page,[108,-70,-20])
    second_context.close()

    fill_scores(page,[0,"",""])
    page.once("dialog", lambda dialog: dialog.dismiss())
    page.get_by_role("link",name="English",exact=True).click()
    expect(page).to_have_url(game_url)
    expect(page.locator(".score-field input").first).to_have_value("0")
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("link",name="English",exact=True).click()
    english_url = game_url.replace("/pl/","/en/")
    expect(page).to_have_url(english_url)
    expect(page.locator("html")).to_have_attribute("lang","en")
    expect(page.get_by_role("button",name="Save round",exact=True)).to_be_visible()
    page.get_by_role("button",name="Correct round 1",exact=True).click()
    expect(page.locator(".score-field input").first).to_have_value("67")
    page.locator(".score-field input").first.fill("66")
    page.get_by_role("button",name="Save changes",exact=True).click()
    totals(page,[107,-70,-20])
    page.once("dialog",lambda dialog:dialog.accept())
    page.get_by_role("button",name="Void round 2",exact=True).click()
    totals(page,[66,33,-100])
    expect(page.locator(".voided-row")).to_have_count(1)
    page.once("dialog",lambda dialog:dialog.accept())
    page.get_by_role("button",name="Finish game",exact=True).click()
    expect(page.get_by_role("button",name="Reopen game",exact=True)).to_be_visible()
    expect(page.locator(".scoreboard-caption").first).to_have_text("Winner")

    with page.expect_download() as downloaded:
        page.get_by_role("link",name="Download data backup",exact=True).click()
    backup_path = artifacts / "verification-backup.local.json"
    downloaded.value.save_as(backup_path)
    exported = json.loads(backup_path.read_text())
    assert exported["schemaVersion"] == 1
    assert all(key not in exported for key in ["app_admin","auth","password","keys"])
    assert any(g["name"]==game_name for g in exported["games"])
    # Local fixtures may contain several players with the same display name.
    game_id = game_url.rsplit("/", 1)[-1]
    first_player = min(
        (seat for seat in exported["game_players"] if seat["game_id"] == game_id),
        key=lambda seat: seat["seat"],
    )["player_id"]
    page.goto(f"{BASE}/en/players/{first_player}")
    expect(page.get_by_role("heading",name="Ana",exact=True)).to_be_visible()
    expect(page.locator(".stats-strip strong")).to_have_text(["1","1","0","100%"])
    screenshot(page,"player-desktop.png",1440)

    page.goto(english_url)
    page.once("dialog",lambda dialog:dialog.accept())
    page.get_by_role("button",name="Reopen game",exact=True).click()
    expect(page.get_by_role("button",name="Save round",exact=True)).to_be_visible()
    fill_scores(page,[5,6,7])
    context.set_offline(True)
    expect(page.get_by_text("You are offline.",exact=False)).to_be_visible()
    page.get_by_role("button",name="Save round",exact=True).click()
    expect(page.get_by_role("button",name="Try again",exact=True)).to_be_visible()
    expect(page.locator(".score-field input").first).to_have_value("5")
    context.set_offline(False)
    page.get_by_role("button",name="Try again",exact=True).click()
    totals(page,[71,39,-93])
    expect(page.locator(".scores-table tbody tr")).to_have_count(3)

    # Lose the HTTP response after the database commits, then retry the same request.
    cut = {"done":False}
    def lose_response(route):
        if route.request.method == "POST" and "next-action" in route.request.headers and not cut["done"]:
            cut["done"] = True
            route.fetch()
            route.abort("failed")
        else:
            route.continue_()
    page.route("**/en/games/*", lose_response)
    fill_scores(page,[1,2,3])
    page.get_by_role("button",name="Save round",exact=True).click()
    expect(page.get_by_role("button",name="Try again",exact=True)).to_be_visible()
    page.unroute("**/en/games/*", lose_response)
    page.get_by_role("button",name="Try again",exact=True).click()
    totals(page,[72,41,-90])
    expect(page.locator(".scores-table tbody tr")).to_have_count(4)
    for width in [360,768,1440]: screenshot(page,f"score-{width}.png",width)
    page.goto(f"{BASE}/en/players")
    expect(page.get_by_role("heading",name="Your regulars",exact=True)).to_be_visible()
    settle(page)
    if page.get_by_role("heading",name="Żaneta Długie nazwisko",exact=True).count() == 0:
        page.get_by_label("Player name",exact=True).fill("Żaneta Długie nazwisko")
        page.get_by_role("button",name="Add player",exact=True).click()
        expect(page.get_by_text("Player added",exact=True)).to_be_visible()
    page.goto(f"{BASE}/en/games/new")
    page.get_by_role("button",name="Żaneta Długie nazwisko",exact=False).click()
    page.get_by_label("Game name (optional)",exact=True).fill("Four-player table")
    page.get_by_role("button",name="Start game",exact=True).click()
    expect(page.get_by_role("heading",name="Four-player table",exact=True)).to_be_visible()
    fill_scores(page,[1,2,3,4])
    page.get_by_role("button",name="Save round",exact=True).click()
    totals(page,[1,2,3,4])
    screenshot(page,"four-players-mobile.png",360)
    page.goto(BASE)
    expect(page).to_have_url(f"{BASE}/en/games")
    page.get_by_role("button",name="Sign out",exact=True).click()
    expect(page).to_have_url(f"{BASE}/en/login")
    page.goto(english_url)
    expect(page).to_have_url(f"{BASE}/en/login")
    browser.close()
    assert not errors, "Browser runtime errors: " + repr(errors)
    print("Browser flow passed: Polish/English, exact scores, resume, corrections, void, completion, stats, export, offline retry, lost-response retry, four players, mobile layouts and signout.")

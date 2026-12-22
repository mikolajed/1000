"""Owner-run smoke test. Never logs sign-in credentials; archives its own records."""
import json
import re
import sys
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

stage = "provider settings"
def private_failure(kind, _error, _trace):
    print(f"Production smoke failed during {stage}: {kind.__name__}. Exception details were withheld to protect credentials.", file=sys.stderr)
sys.excepthook = private_failure

base = sys.argv[1].rstrip("/")
if urlparse(base).scheme != "https" or not urlparse(base).hostname.endswith(".vercel.app"):
    raise RuntimeError("Supply the deployment URL verified from your Vercel project")
credentials = json.loads(Path("admin-access.local.json").read_text())
config = dict(line.split("=", 1) for line in Path(".env.production.local").read_text().splitlines() if "=" in line)
api = config["NEXT_PUBLIC_SUPABASE_URL"]
key = config["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
settings = json.load(urlopen(Request(api + "/auth/v1/settings", headers={"apikey": key})))
assert settings.get("disable_signup") is True, "Public signup must be disabled"
for path in ["players", "rpc/read_book"]:
    request = Request(api + "/rest/v1/" + path, headers={"apikey": key}, method="POST" if path.startswith("rpc/") else "GET")
    try:
        response = urlopen(request)
        raise AssertionError("Anonymous access was unexpectedly allowed")
    except HTTPError as error:
        assert error.code in [401, 403]

tag = str(int(time.time()))
names = [f"Verification {letter} {tag}" for letter in "ABC"]
created = {"url": base, "players": [], "game": None, "archived": False}
Path("artifacts").mkdir(exist_ok=True)
def remember():
    Path("artifacts/production-smoke.local.json").write_text(json.dumps(created, indent=2))
def sign_in(page):
    global stage
    stage = "administrator login"
    page.goto(base + "/pl/login")
    page.wait_for_load_state("networkidle")
    page.get_by_label("E-mail", exact=True).fill(credentials["email"])
    page.get_by_label("Hasło", exact=True).fill(credentials["password"])
    page.get_by_role("button", name="Zaloguj się", exact=True).click()
    expect(page.get_by_role("heading", name="Twoje rozgrywki", exact=True)).to_be_visible(timeout=30000)

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width":1440,"height":1000}, reduced_motion="reduce")
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base)
    expect(page).to_have_url(base + "/pl/login")
    expect(page.locator("html")).to_have_attribute("lang", "pl")
    page.screenshot(path="artifacts/production-login.png", full_page=True)
    sign_in(page)
    stage = "creating synthetic players"
    page.goto(base + "/pl/players")
    expect(page.get_by_role("heading", name="Twoja ekipa", exact=True)).to_be_visible()
    for name in names:
        page.get_by_label("Imię lub pseudonim", exact=True).fill(name)
        page.get_by_role("button", name="Dodaj gracza", exact=True).click()
        link = page.get_by_role("link", name=re.compile(re.escape(name)))
        expect(link).to_be_visible()
        player_id = link.get_attribute("href").split("/")[-1]
        assert re.fullmatch(r"[a-f0-9-]{36}", player_id)
        created["players"].append(player_id)
        remember()
    page.goto(base + "/pl/games/new")
    stage = "creating a synthetic game"
    expect(page.get_by_role("heading", name="Przygotuj stolik", exact=True)).to_be_visible()
    while page.locator(".player-choice.chosen").count():
        page.locator(".player-choice.chosen").first.click()
    for name in names:
        page.get_by_role("button", name=re.compile(re.escape(name))).click()
    title = "Deployment verification " + tag
    page.get_by_label("Nazwa rozgrywki (opcjonalnie)", exact=True).fill(title)
    page.get_by_role("button", name="Rozpocznij grę", exact=True).click()
    expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
    created["game"] = page.url.split("/")[-1]
    stage = "exact score persistence"
    remember()
    for index, value in enumerate([67, 33, -100]):
        page.locator(".score-field input").nth(index).fill(str(value))
    page.get_by_role("button", name="Zapisz rozdanie", exact=True).click()
    expect(page.locator(".big-score")).to_have_text(["67", "33", "-100"])
    page.reload()
    expect(page.locator(".big-score")).to_have_text(["67", "33", "-100"])
    second = browser.new_context()
    other_page = second.new_page()
    sign_in(other_page)
    other_page.goto(base + "/pl/games/" + created["game"])
    expect(other_page.locator(".big-score")).to_have_text(["67", "33", "-100"])
    second.close()
    page.get_by_role("link", name="English", exact=True).click()
    stage = "language and mobile layout"
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.get_by_role("button", name="Save round", exact=True)).to_be_visible()
    page.set_viewport_size({"width":360,"height":900})
    assert not page.evaluate("document.documentElement.scrollWidth > innerWidth")
    page.screenshot(path="artifacts/production-score-mobile.png", full_page=True)
    page.once("dialog", lambda dialog: dialog.accept())
    stage = "completion, statistics and export"
    page.get_by_role("button", name="Finish game", exact=True).click()
    expect(page.get_by_role("button", name="Reopen game", exact=True)).to_be_visible()
    page.goto(base + "/en/players/" + created["players"][0])
    expect(page.locator(".stats-strip strong")).to_have_text(["1", "1", "0", "100%"])
    with page.expect_download() as downloaded:
        page.get_by_role("link", name="Download data backup", exact=True).click()
    export = json.loads(Path(downloaded.value.path()).read_text())
    assert export["schemaVersion"] == 1 and "app_admin" not in export and "auth" not in export
    assert any(game["id"] == created["game"] for game in export["games"])
    page.goto(base + "/en/games/" + created["game"])
    stage = "archiving synthetic records"
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Reopen game", exact=True).click()
    expect(page.get_by_role("button", name="Archive game", exact=True)).to_be_visible()
    page.once("dialog", lambda dialog: dialog.accept())
    page.get_by_role("button", name="Archive game", exact=True).click()
    expect(page.get_by_role("button", name="Restore game", exact=True)).to_be_visible()
    for player_id in created["players"]:
        page.goto(base + "/en/players/" + player_id)
        expect(page.locator(".stats-strip strong").first).to_have_text("0")
        page.once("dialog", lambda dialog: dialog.accept())
        page.get_by_role("button", name="Archive player", exact=True).click()
        expect(page.get_by_role("button", name="Restore player", exact=True)).to_be_visible()
    created["archived"] = True
    remember()
    page.get_by_role("button", name="Sign out", exact=True).click()
    expect(page).to_have_url(base + "/en/login")
    page.goto(base + "/en/games/" + created["game"])
    expect(page).to_have_url(base + "/en/login")
    browser.close()
    assert not errors, "Production browser runtime error"
print("Production smoke passed: private access, signup disabled, sole-admin login, exact scores, second-device resume, languages, mobile layout, statistics, export and signout. Synthetic records are archived and excluded from statistics.")

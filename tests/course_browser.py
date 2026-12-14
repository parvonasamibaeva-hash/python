"""Run from the repository root with Python Playwright, Chromium and Node.js.
The only permitted network GETs are the site's public CDN assets. Set COURSE_CDN
to a local copy for offline runs and CHROMIUM for a custom browser executable.
Every Apps Script call goes to Code.gs in a local Node VM with synthetic sheets.
"""

from playwright.sync_api import sync_playwright
from pathlib import Path
import json
import os
import subprocess
import urllib.parse

server = subprocess.Popen(
    [
        "node",
        "-e",
        """const {ctx,sheets}=require(process.cwd()+'/tests/apps_script_fixture').server();
require('readline').createInterface({input:process.stdin}).on('line',line=>{
const data=JSON.parse(line);
if(data.dump){console.log(JSON.stringify(sheets[data.dump]?.rows));return}
console.log(ctx.doPost({postData:{contents:line}}));
});
""",
    ],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    text=True,
)


def api(data):
    print(json.dumps(data), file=server.stdin, flush=True)
    return json.loads(server.stdout.readline())


errors = []
sent = []
drop = []


def handler(route):
    req = route.request
    u = urllib.parse.urlparse(req.url)
    if u.hostname == "localhost":
        f = Path(u.path.lstrip("/") or "index.html")
        if f.is_file() and f.resolve().parent == Path.cwd():
            return route.fulfill(path=f)
    if u.hostname in ["cdnjs.cloudflare.com", "cdn.jsdelivr.net"]:
        if os.getenv("COURSE_CDN"):
            return route.fulfill(
                path=Path(os.environ["COURSE_CDN"]) / Path(u.path).name
            )
        if req.method == "GET":
            return route.continue_()
    if u.hostname == "script.google.com" and req.method == "POST":
        payload = json.loads(req.post_data)
        sent.append(payload)
        op = payload.get("action") or payload.get("type")
        if drop and drop[0] == op + "-before":
            drop.pop(0)
            return route.abort()
        d = api(payload)
        if not d.get("success"):
            print("API ERROR", op, d)
        if drop and drop[0] == op:
            drop.pop(0)
            return route.abort()
        return route.fulfill(json=d, headers={"Access-Control-Allow-Origin": "*"})
    return route.abort()


pw = sync_playwright().start()
br = pw.chromium.launch(
    executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox", "--disable-gpu"]
)


def new(token):
    p = br.new_page(viewport={"width": 1360, "height": 920})
    p.set_default_timeout(7000)
    p.on(
        "pageerror",
        lambda e: (
            errors.append(str(e)),
            print("PAGE ERROR", str(e)[:250], e.stack[:480]),
        ),
    )
    p.on("dialog", lambda d: d.accept())
    p.route("**/*", handler)
    p.goto("http://localhost/")
    switch(p, token)
    return p


def switch(p, token):
    if p.is_visible("#sessionBar"):
        p.click("#logoutButton")
    if token == "t":
        p.click("#teacherLoginTab")
        p.fill("#teacherCode", "true")
    else:
        p.fill("#authLogin", token)
        p.fill("#authCode", "123456")
    p.click("#authSubmit")
    p.wait_for_selector("#sessionBar:visible")
    p.wait_for_function("!startingAccount")


def lesson(p, n=12):
    return p.locator("#lessonNav .lesson").filter(
        has=p.locator(".lesson-head-title strong", has_text="Занятие " + str(n) + ".")
    )


def show(p, n=12):
    l = lesson(p, n)
    if "open" not in l.get_attribute("class"):
        l.locator(".lesson-head").click()
    return l


def refresh(p):
    p.click("#refreshAccess")
    p.wait_for_function("!accessInFlight")


def tasks(p):
    return lesson(p).locator(".task-button").count()


def edit(p, code):
    p.evaluate("c=>editor.setValue(c)", code)


def finish():
    print("errors", errors)
    br.close()
    pw.stop()
    server.terminate()

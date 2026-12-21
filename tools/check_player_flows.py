"""Optional integration checks. Serve the production build on loopback only."""
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


DIST = Path(__file__).resolve().parents[1] / "dist"


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page, url):
    def search(term):
        page.keyboard.press("Control+k")
        page.locator(".palette-input").fill(term)
        return page.locator(".palette-item")

    def close_detail():
        page.keyboard.press("Escape")
        expect(page.locator(".modal")).to_have_count(0)
        expect(page).to_have_url(url + "#items")

    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.add_init_script("localStorage.setItem('manosaba.opening-seen','1')")
    page.goto(url + "#items")
    expect(page.locator(".item-card").first).to_be_visible()
    expect(page.locator(".item-card .icon-initials")).to_have_count(0)
    results = search("雨伞")
    expect(results.filter(has_text="系上蒲公英")).to_have_count(2)
    expect(page.locator(".palette")).not_to_contain_text("crafting_")
    results.filter(has_text="修补后").first.click()
    modal = page.locator(".modal")
    expect(modal).to_contain_text("缓降")
    expect(modal).not_to_contain_text("32767")
    expect(modal.locator(".item-modal-recipe").filter(has_text="特殊升级")).to_have_count(1)
    close_detail()
    search("").filter(has_text="修补后").first.click()
    modal.locator(".recipe-result-name-link").filter(has_text="系上蒲公英").click()
    expect(modal).to_contain_text("死亡保护")
    expect(modal).to_contain_text("隐身 I（10 秒）")
    expect(modal).to_contain_text("隐身 II（10 秒）")
    page.go_back()
    expect(modal.locator("h2")).to_have_text("雨伞（修补后）")
    page.go_forward()
    expect(modal.locator("h2")).to_have_text("雨伞（系上蒲公英）")
    close_detail()
    search("电棍").filter(has_text="（开）").first.click()
    expect(modal).to_contain_text("攻速 4")
    expect(modal).to_contain_text("开关冷却 1 秒")
    expect(modal).not_to_contain_text("冷却 4")
    expect(modal).not_to_contain_text("electric_baton")
    search("雨伞")
    page.keyboard.press("Escape")
    expect(page.locator(".palette")).to_have_count(0)
    expect(modal).to_contain_text("电棍（开）")
    close_detail()
    for word, destination in [
        ("终审", "abstain"), ("弃票", "abstain"), ("处刑", "execution"),
        ("结算得分", "result"), ("计分", "result"), ("魔力恢复", "mana"), ("越狱进度", "breakout"),
    ]:
        # Also exercise re-selecting a target when its hash has not changed.
        page.evaluate("window.scrollTo(0, 0)")
        search(word).first.click()
        expect(page).to_have_url(url + "#rules/" + destination)
        target = page.locator("#rule-" + destination)
        expect(target).to_be_in_viewport(ratio=0.65)
        expect(target).to_be_focused()
    expect(page.locator("#rule-limits")).to_contain_text("250 分")
    expect(page.locator("#rule-example")).to_contain_text("100 分")
    search("没有匹配条目的测试词zzzz")
    page.locator(".palette-shortcuts").get_by_text("终审与弃票").click()
    expect(page).to_have_url(url + "#rules/abstain")
    search("霜舞").first.click()
    expect(page.locator('[data-magic-id="13"] .variant-name')).to_contain_text("霜舞")
    for index in range(3):
        page.locator(".magic-tabs").evaluate_all("(tabs, i) => tabs.forEach(t => t.children[i].click())", index)
        expect(page.locator(".magic-card .icon-initials")).to_have_count(0)
    if errors:
        raise AssertionError(errors)


if __name__ == "__main__":
    if not (DIST / "index.html").exists():
        raise SystemExit("Run npm run build first.")
    handler = functools.partial(Handler, directory=str(DIST))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as playwright:
        server.request_queue_size = 100
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = playwright.chromium.launch(channel="chrome", headless=True)
            for width, height in [(1440, 940), (390, 845)]:
                tab = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
                check(tab, f"http://127.0.0.1:{server.server_port}/")
                tab.close()
                print(f"Player flows passed at {width} × {height}", flush=True)
            browser.close()
        finally:
            server.shutdown()

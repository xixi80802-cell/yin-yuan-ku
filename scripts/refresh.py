#!/usr/bin/env python3
"""每日复查 data.json 里各条 direct_url 的通断（只验链接通不通，不做整曲实测）。

跑在 GitHub Actions 里：读仓库根目录的 data.json，逐条 HEAD（失败则
GET Range 0-0 兜底），更新 link_verified / last_checked，写回 data.json。
不下载音频，不登录账号，不用任何 KEY/卡密，不含任何令牌。
"""
import datetime
import json
import os
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data.json")
TIMEOUT = 15
WORKERS = 20
UA = {"User-Agent": "yin-yuan-ku-daily-refresh/1.0"}


def probe(url):
    """HEAD, fallback to ranged GET. Returns True if the server responds."""
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers=UA)
        if method == "GET":
            req.add_header("Range", "bytes=0-0")
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                resp.read(1)
                return True
        except urllib.error.HTTPError as e:
            # Any HTTP response means the server is reachable.
            return True
        except Exception:
            continue
    return False


def main():
    with open(DATA_PATH, encoding="utf-8") as f:
        doc = json.load(f)
    entries = doc["entries"]
    today = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    urls = [(i, e["direct_url"]) for i, e in enumerate(entries) if e.get("direct_url")]

    def check(item):
        i, url = item
        return i, probe(url)

    changed = 0
    n_ok = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for i, ok in pool.map(check, urls):
            e = entries[i]
            if ok:
                n_ok += 1
            if e.get("link_verified") != ok or e.get("last_checked") != today:
                e["link_verified"] = ok
                e["last_checked"] = today
                changed += 1
    # Entries without a direct URL are not re-checked.
    doc["meta"]["last_refresh"] = today
    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"checked {len(urls)} urls, {n_ok} reachable, {changed} entries updated, last_refresh={today}")


if __name__ == "__main__":
    main()

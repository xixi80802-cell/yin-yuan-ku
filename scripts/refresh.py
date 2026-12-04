#!/usr/bin/env python3
"""每日复查 data.json 里各条 direct_url 的通断，并检测上游文件是否更新。

跑在 GitHub Actions 里，每天 01:00 UTC（见 .github/workflows/daily-refresh.yml）：
1. 通断复查：逐条 HEAD（失败则 GET Range 0-0 兜底），更新 link_verified / last_checked。
   只有 HTTP 2xx 才算通（2026-12-04 修正：之前任何 HTTP 响应都算通，404/403/522
   的死链会被误标 link_verified=true）。
2. 更新检测（新增）：对每条存有 content_hash 的 entry，重新 GET 文件
   （最多读 2MB，复用基线脚本的做法）算 sha256，与存的 content_hash 比对：
   - 变了 -> has_update=true、update_detected_at=当天日期，并把新哈希存下来
     （下次以新哈希为准）；
   - 没变 -> has_update=false、update_detected_at=null（之前标过有更新、
     现在哈希又对上了也要清掉）；
   - 取不到文件 -> has_update=false，并把原因记在 update_check_error
     （不要误标成有更新），存的旧哈希不动。
   没有 content_hash 的条目（无直链 / 基线取不到文件）不参与更新检测。

第一次跑（基线刚写入、meta 里还没有 update_check_started）：只存哈希、
不标更新——即使文件相对基线已经变了，也只把哈希更新到最新值，不标
has_update，避免基线生成与首次检测之间的时间差造成误标。

不下载音频，不登录账号，不用任何 KEY/卡密，不含任何令牌。
"""
import datetime
import hashlib
import json
import os
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data.json")
TIMEOUT = 15
WORKERS = 20
CAP = 2 * 1024 * 1024
UA = {"User-Agent": "yin-yuan-ku-daily-refresh/1.0"}


def probe(url):
    """HEAD, fallback to ranged GET. Returns True only on HTTP 2xx."""
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers=UA)
        if method == "GET":
            req.add_header("Range", "bytes=0-0")
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                resp.read(1)
                return True
        except urllib.error.HTTPError as e:
            # HEAD not allowed -> retry with ranged GET; any other HTTP
            # status (404/403/410/5xx) means the file is not retrievable.
            if method == "HEAD" and e.code == 405:
                continue
            return False
        except Exception:
            continue
    return False


def fetch_hash(url):
    """GET up to CAP bytes, return (sha256_hex_or_None, error_or_None).

    与基线脚本 gen-hash-baseline.py 同一套做法：读满 2MB 即截断，
    哈希按截断后的内容算（前后一致即可比对）。
    """
    req = urllib.request.Request(url, method="GET", headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            h = hashlib.sha256()
            total = 0
            while True:
                chunk = resp.read(256 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > CAP:
                    h.update(chunk[: CAP - (total - len(chunk))])
                    break
                h.update(chunk)
            return h.hexdigest(), None
    except urllib.error.HTTPError as e:
        return None, f"HTTP {e.code}"
    except Exception as e:
        return None, f"{type(e).__name__}: {e}"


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

    # ---- 更新检测 ----
    meta = doc.setdefault("meta", {})
    first_run = not meta.get("update_check_started")
    hash_targets = [(i, e["direct_url"]) for i, e in enumerate(entries)
                    if e.get("direct_url") and e.get("content_hash")]

    def check_hash(item):
        i, url = item
        return i, fetch_hash(url)

    n_updated = n_cleared = n_failed = n_silent = 0
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for i, (new_hash, err) in pool.map(check_hash, hash_targets):
            e = entries[i]
            if err is not None:
                # 取不到文件：不标更新，记原因，旧哈希不动。
                if e.get("has_update") is not False or e.get("update_check_error") != err:
                    e["has_update"] = False
                    e["update_detected_at"] = None
                    e["update_check_error"] = err
                n_failed += 1
                continue
            e["hash_checked_at"] = today
            e["update_check_error"] = None
            if first_run:
                # 第一次跑只存哈希、不标更新。
                if e.get("content_hash") != new_hash:
                    e["content_hash"] = new_hash
                    n_silent += 1
                if e.get("has_update") is not False:
                    e["has_update"] = False
                    e["update_detected_at"] = None
                continue
            if new_hash != e.get("content_hash"):
                e["content_hash"] = new_hash
                e["has_update"] = True
                e["update_detected_at"] = today
                n_updated += 1
            else:
                if e.get("has_update"):
                    n_cleared += 1
                e["has_update"] = False
                e["update_detected_at"] = None
    if first_run:
        meta["update_check_started"] = today
    meta["update_last_check"] = today
    meta["update_pending"] = sum(1 for e in entries if e.get("has_update"))

    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"checked {len(urls)} urls, {n_ok} reachable, {changed} entries updated, last_refresh={today}")
    print(f"update check: {len(hash_targets)} hashed, first_run={first_run}, "
          f"new_updates={n_updated}, cleared={n_cleared}, fetch_failed={n_failed}, "
          f"silent_first_run={n_silent}, pending={meta['update_pending']}")


if __name__ == "__main__":
    main()

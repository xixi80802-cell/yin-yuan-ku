/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.4（茜茜QQ音乐）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜QQ音乐 一个平台。只含 QQ音乐一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。
 * 想五个平台合在一个文件里用，导合集版 xixi-musicfree-v1.1.10.js
 * （platform 显示为“茜茜合集·五平台”）。
 * 由 build-singles.js 从合集版 v1.1.10 自动拆出，请勿手工改动；
 * 改后端请改合集版后重新跑本脚本。
 * v1.1.10 合集补齐兜底（2026-12-11）：酷我链尾加海棠镜像
 * music.haitangw.cc/music/kw.php（实测晴天整曲 10,792,943）；酷狗
 * 主域名连调失败后加海棠镜像 kg_song_kw.php（实测晴天 code 200、
 * 整曲 10,792,943）；QQ 链尾加 tang 后端 tang.api.s01s.cn（实测
 * 晴天 sq FLAC 55,397,039、hq 整曲 6,519,764）。单平台版号：
 * 酷我 v1.1.7、酷狗 v1.1.5、QQ v1.1.4。
 * v1.1.7：酷我取链跟随重定向取最终直链再验大小（念心同一地址每次落点
 * 不同，v1.1.6 三轮重试没修掉；返回的也是最终直链）。
 * v1.1.6：酷我取链加三轮重试（念心间歇返 13 秒短片，2026-12-08 复测
 * 10 次里 5 次；两条直链各跑 3 轮再认命）。
 * v1.1.5：删星海（yy/yy1 全站连不上，curl 000）；酷狗换 Thomas 海棠
 * kg_song_kw.php 主+重试（单次约 60%，双发约 84%）；网易只剩 Thomas
 * 海棠；酷我剩念心+海棠直链。
 * v1.1.4：删 GD 换 Thomas 海棠（网易取链 GD 挂：320k 无链、flac 503；
 * 海棠 wy_song_kw.php 实测整曲，320k 10,794,885 / flac 35,536,923）。
 * v1.1.3：修串歌——咪咕取链用搜索时已保存的直链（没有时重查并校验
 * 歌名/歌手）、搜索原唱优先排序、QQ/酷我取链大小校验、咪咕 320k
 * 探测失败多重试一次。
 * v1.1.1：platform 改成唯一标识（防与手机里已装的同名插件撞名，
 * 酷狗“已添加却没有”、QQ“可用版本低于当前版本”就是这么来的）；
 * 插件内部 version 写 2.0.0，高于任何 1.x 已装版本；网易
 * 搜索/取链改并行，加载更快。
 * 仅供个人学习研究，请勿商用。
 */

"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const axios = require("axios");
let zlib = null;
try { zlib = require("zlib"); } catch (e) { /* 沙箱无 zlib 时酷狗 krc 只用明文分支 */ }

// ==== @shared ====

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const TIMEOUT = 8000;

/* MusicFree 音质档位 → 本插件内部档位 */
const MF_TO_Q = { low: "128k", standard: "320k", high: "flac", super: "flac" };
/* Thomas 海棠 wy_song_kw.php 档位：flac→lossless / 320k→exhigh / 128k→standard */
const THOMAS_LEVEL = { flac: "lossless", "320k": "exhigh", "128k": "standard" };

const enc = (s) => encodeURIComponent(String(s == null ? "" : s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function toObj(d) {
  if (typeof d === "string") { try { return JSON.parse(d); } catch (e) { return {}; } }
  return d || {};
}

/* 去掉 JSONP 包裹：MusicJsonCallback({...}) / callback({...}) → {...} */
function stripJsonp(t) {
  if (typeof t !== "string") return t;
  const s = t.trim();
  const m = /^[A-Za-z_$][\w$]*\(([\s\S]*)\)\s*;?\s*$/.exec(s);
  return m ? m[1] : s;
}

function b64(s) {
  try { return Buffer.from(String(s || ""), "base64").toString("utf8"); } catch (e) { return ""; }
}

/* 解 HTML 实体（酷我返回的歌名/歌词里常见 &amp; &#...;） */
function decodeHtml(s) {
  return String(s || "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ");
}

function isUrl(u) {
  return typeof u === "string" && /^https?:\/\//i.test(u.trim()) && u.trim().length > 15;
}

/* 从任意 JSON/字符串里抠出第一个音频 URL（仿落雪 v8 的 pickUrl 思路） */
function pickUrl(body, depth) {
  depth = depth || 0;
  if (!body || depth > 6) return null;
  if (typeof body === "string") {
    const t = body.trim();
    if (isUrl(t) && !/\.php\?/.test(t)) return t;
    const m = /https?:\/\/[\w\-._~:/?#[\]@!$&'()*+,;=%]{20,800}/.exec(t);
    return m ? m[0].replace(/["'\\\\)\]}>,]+$/g, "") : null;
  }
  if (Array.isArray(body)) {
    for (const it of body) {
      const u = pickUrl(it, depth + 1);
      if (u) return u;
    }
    return null;
  }
  if (typeof body === "object") {
    for (const k of ["url", "music_url", "musicUrl", "playUrl", "play_url"]) {
      if (isUrl(body[k])) return body[k].trim();
    }
    if (body.data) {
      const u = pickUrl(body.data, depth + 1);
      if (u) return u;
    }
    for (const k of Object.keys(body)) {
      const u = pickUrl(body[k], depth + 1);
      if (u) return u;
    }
  }
  return null;
}

async function getJson(url, opts) {
  const res = await axios.get(url, Object.assign(
    { headers: { "User-Agent": UA }, timeout: TIMEOUT }, opts || {}
  ));
  return res.data;
}

/* 不抛错版：4xx/5xx 也返回 body，供歌词/歌单接口自行判断 */
async function getJsonOk(url, opts) {
  const res = await axios.get(url, Object.assign(
    { headers: { "User-Agent": UA }, timeout: TIMEOUT, validateStatus: () => true }, opts || {}
  ));
  return res.data;
}

async function postJson(url, data, headers) {
  const res = await axios.post(url, data, {
    headers: Object.assign({ "User-Agent": UA }, headers || {}),
    timeout: TIMEOUT,
  });
  return res.data;
}

/* 表单 POST（网易 cloudsearch 需要 x-www-form-urlencoded） */
async function postForm(url, params, headers) {
  const body = Object.keys(params)
    .map((k) => enc(k) + "=" + enc(params[k])).join("&");
  const res = await axios.post(url, body, {
    headers: Object.assign(
      { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" },
      headers || {}),
    timeout: TIMEOUT,
  });
  return res.data;
}

/* 宽松解析：酷狗 mobilecdn 个别接口返回体前带 <!--...--> 注释，先剥掉再解析 */
function toObjLoose(d) {
  if (typeof d === "string") {
    return toObj(d.replace(/<!--[\s\S]*?-->/g, "").trim());
  }
  return toObj(d);
}

/* 只取前 1024 字节探活：返回 { ok, size, isFlac }，失败/错误页一律 ok=false */
async function probeAudio(url, wantFlac) {
  try {
    const res = await axios.get(url, {
      headers: { "User-Agent": UA, Range: "bytes=0-1023" },
      responseType: "arraybuffer",
      timeout: 5000,
      validateStatus: () => true,
    });
    if (res.status < 200 || res.status >= 400) return { ok: false, size: 0 };
    const buf = Buffer.from(res.data || []);
    const head = buf.slice(0, 4).toString("latin1");
    if (head[0] === "<" || head[0] === "{") return { ok: false, size: 0 }; // wap 错误页/JSON
    if (wantFlac && head !== "fLaC") return { ok: false, size: 0 };
    if (!wantFlac && head.slice(0, 3) !== "ID3" && !(buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) {
      const ct = String((res.headers && res.headers["content-type"]) || "");
      if (!/audio/i.test(ct)) return { ok: false, size: 0 };
    }
    let total = 0;
    const cr = String((res.headers && res.headers["content-range"]) || "");
    const m = /\/(\d+)\s*$/.exec(cr);
    if (m) total = parseInt(m[1], 10) || 0;
    if (!total) total = parseInt((res.headers && res.headers["content-length"]) || "0", 10) || 0;
    return { ok: true, size: total, isFlac: head === "fLaC" };
  } catch (e) {
    return { ok: false, size: 0 };
  }
}

/* HEAD 探文件大小（字节）：QQ 巡回寺间歇返回 224 字节空壳用。
   拿不到大小返回 0（未知，不拦截）；只拦截明确很小的坏链。 */
async function headSize(url) {
  try {
    const res = await axios.head(url, {
      headers: { "User-Agent": UA }, timeout: 5000, validateStatus: () => true,
    });
    const h = res.headers || {};
    const len = parseInt(h["content-length"] || h["Content-Length"] || "0", 10);
    if (len > 0) return len;
  } catch (e) { /* 走 Range 兜底 */ }
  try {
    const res = await axios.get(url, {
      headers: { "User-Agent": UA, Range: "bytes=0-0" },
      timeout: 5000, validateStatus: () => true,
    });
    const h = res.headers || {};
    const cr = String(h["content-range"] || h["Content-Range"] || "");
    const m = /\/(\d+)\s*$/.exec(cr);
    if (m) return parseInt(m[1], 10) || 0;
  } catch (e) { /* 拿不到 */ }
  return 0;
}

/* ---------- 串歌防护（v1.1.3）：原唱优先排序 + 咪咕校验 ---------- */

/* 去掉标题里的 #... 后缀（咪咕返回的标题常带 #MaydayBlue20th 这类标签，
   拿它去查 oiapi 会直接空回） */
function cleanHashSuffix(s) {
  return String(s || "").replace(/[#＃].*$/, "").trim();
}

/* 供比较用的歌名底本：去 # 后缀、去括号内容、去空格、转小写 */
function baseTitle(s) {
  return cleanHashSuffix(s)
    .replace(/[（(][^）)]*[）)]/g, "")
    .replace(/[\s　·•・\-–—_]/g, "")
    .toLowerCase();
}

/* 歌手归一化：去空格和点，转小写（G.E.M.邓紫棋 → gem邓紫棋） */
function normArtist(s) {
  return String(s || "").replace(/[\s　·•・.]/g, "").toLowerCase();
}

/* 两个歌手是否同一人/同一组：完全相等、互相包含、或分词后有交集。
   一方为空时返回 false（调用方只在双方都有时才校验）。 */
function singersMatch(a, b) {
  const na = normArtist(a), nb = normArtist(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  if (na.indexOf(nb) >= 0 || nb.indexOf(na) >= 0) return true;
  const ta = na.split(/[&、\/，,、＆+]/).filter(Boolean);
  const tb = nb.split(/[&、\/，,、＆+]/).filter(Boolean);
  return ta.some((x) => tb.indexOf(x) >= 0);
}

/* 从“歌名 歌手”格式的关键词里拆出歌名和歌手；只有一段时 singer 为空 */
function parseSongSinger(keyword) {
  const parts = String(keyword || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return { song: parts.slice(0, -1).join(" "), singer: parts[parts.length - 1] };
  }
  return { song: parts[0] || "", singer: "" };
}

/* 标题里的“非原唱”标记：排序时往后排（不直接删，没有原唱可选时仍保留） */
const BAD_VERSION_RE = /dj|3d环绕|live|remix|翻唱|cover|女声版|治愈版|低频公益|伴奏|纯音乐|instrumental|karaoke|8d|环绕|piano ver|钢琴版|八音盒/i;

/* 歌手匹配程度：0=完全一致（原唱）/1=部分一致（合唱、翻唱合唱）/3=不一致。
   “G.E.M.”前缀先去掉再比（G.E.M.邓紫棋就是邓紫棋）。 */
function artistScore(itemArtist, wantSinger) {
  if (!wantSinger) return 0;
  const stripGem = (s) => normArtist(s).replace(/^gem/, "");
  const na = stripGem(itemArtist), nb = stripGem(wantSinger);
  if (!na || !nb) return 0;
  if (na === nb) return 0;
  const ta = na.split(/[&、\/，,、＆+]/).filter(Boolean);
  const tb = nb.split(/[&、\/，,、＆+]/).filter(Boolean);
  if (ta.some((x) => tb.indexOf(x) >= 0)) return 1;
  if (na.indexOf(nb) >= 0 || nb.indexOf(na) >= 0) return 1;
  return 3;
}

/* 原唱优先排序：标题完全等于歌名且歌手完全等于查询歌手的排前面；
   歌手只是部分一致（合唱、翻唱合唱，如泡沫/张新航&邓紫棋）排在原唱
   后面；标题含非原唱标记、或歌手与查询歌手不符的再往后排；
   没有原唱可选时相对顺序不变、仍保留。keyword 为“歌名 歌手”格式
   （歌手在最后一段）。 */
function sortOriginalFirst(items, keyword) {
  if (!Array.isArray(items) || items.length < 2) return items || [];
  const { song, singer } = parseSongSinger(keyword);
  const wantBase = baseTitle(song);
  const scored = items.map((it, i) => {
    const tBase = baseTitle(it.title || "");
    const titleExact = !!wantBase && tBase === wantBase;
    const titleContains = !!wantBase && !titleExact && tBase.indexOf(wantBase) >= 0;
    const aScore = artistScore(it.artist || "", singer);
    let score;
    if (titleExact) score = aScore;
    else if (titleContains) score = 3 + aScore;
    else score = 5 + aScore;
    if (BAD_VERSION_RE.test(it.title || "")) score += 2;
    return { it: it, i: i, score: score };
  });
  scored.sort((a, b) => (a.score - b.score) || (a.i - b.i));
  return scored.map((x) => x.it);
}

/* 咪咕 oiapi 记录校验：返回的歌名/歌手必须与所点结果一致。
   wantTitle/wantSinger 是所点结果的标题/歌手（标题先清 # 后缀）。 */
function mgRecordMatches(d, wantTitle, wantSinger) {
  if (!d || !d.url) return false;
  const song = d.song || d.title || d.songName || "";
  const singer = d.singer || d.artist || "";
  // 伴奏/纯音乐：除非用户点的本身就是伴奏，否则一律不要
  if (/伴奏|纯音乐|instrumental|karaoke/i.test(song) &&
      !/伴奏|纯音乐/i.test(wantTitle || "")) return false;
  if (wantTitle && baseTitle(song) !== baseTitle(wantTitle)) return false;
  if (wantSinger && !singersMatch(singer, wantSinger)) return false;
  return true;
}

// ==== @platform:tx ====
// ---------- QQ音乐 ----------
const TX_NAME = "茜茜QQ音乐";
const TX_HOST = "https://c.y.qq.com";

function txTag(s) {
  return Object.assign({}, s, { _source: "tx", _platformName: TX_NAME, platform: TX_NAME });
}

function joinArtists(singer) {
  if (!singer) return "";
  if (typeof singer === "string") return singer;
  if (Array.isArray(singer)) return singer.map((s) => s.name || s).join("、");
  return "";
}

function toArtworkFromAlbumMid(albummid) {
  if (!albummid) return undefined;
  return "https://y.gtimg.cn/music/photo_new/T002R300x300M000" + albummid + ".jpg";
}

function toTrackTx(it) {
  if (!it) return null;
  const src = it.data ? it.data : it;
  const mid = src.songmid || src.mid;
  const title = src.songname || src.title || src.name || "";
  const albummid = src.albummid || (src.album && src.album.mid) || "";
  let dur = src.interval;
  if (dur && dur < 1000) dur = dur * 1000;
  return txTag({
    id: String(mid || src.songid || ""),
    songmid: String(mid || ""),
    title: title,
    artist: joinArtists(src.singer),
    album: src.albumname || (src.album && src.album.name) || (typeof src.album === "string" ? src.album : "") || "",
    albummid: albummid,
    artwork: toArtworkFromAlbumMid(albummid),
    duration: dur || 0,
  });
}

async function searchTx(keyword, page) {
  // v1.1.2：musicu.fcg 间歇返回 code 2001 空结果，0 结果时改走老接口
  // c.y.qq.com/soso 兜底（单平台版 v1.1.1 早有此兜底，合集版漏了）。
  let list = [];
  try {
    const data = await postJson("https://u.y.qq.com/cgi-bin/musicu.fcg", {
      req_1: {
        method: "DoSearchForQQMusicDesktop",
        module: "music.search.SearchCgiService",
        param: { num_per_page: 20, page_num: page, query: keyword, search_type: 0 },
      },
    }, { referer: "https://y.qq.com", Cookie: "uin=" });
    list = (((data || {}).req_1 || {}).data || {}).body?.song?.list || [];
  } catch (e) { /* 走兜底 */ }
  if (list.length) return sortOriginalFirst(list.map(toTrackTx).filter(Boolean), keyword);
  try {
    const d2 = await getJson(
      "https://c.y.qq.com/soso/fcgi-bin/search_for_qq_cp?g_tk=5381&uin=0&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&platform=h5&needNewCode=1&w=" + enc(keyword) +
      "&zhidaqu=1&catZhida=1&t=0&flag=1&ie=utf-8&sem=1&aggr=0&perpage=20&n=20&p=" + page + "&remoteplace=txt.mqq.all",
      { headers: { Referer: "https://y.qq.com" } }
    );
    const list2 = ((d2 && d2.data && d2.data.song) || {}).list || [];
    return sortOriginalFirst(list2.map(toTrackTx).filter(Boolean), keyword);
  } catch (e) { return []; }
}

async function getMediaSourceTx(song, q) {
  const mid = song.songmid || song.id;
  const vkeysFlac = async () => {
    if (q !== "flac") return null;
    return pickUrl(await getJson(
      "https://api.vkeys.cn/music/tencent/song/link?mid=" + enc(mid)));
  };
  const xunhuisi = async () => {
    const b = await getJson(
      "https://api.xunhuisi.store/API/QQMusic/Song.php?mid=" + enc(mid) + "&type=json");
    return (b && typeof b.music_url === "string" && isUrl(b.music_url))
      ? b.music_url.trim() : pickUrl(b);
  };
  const steps = q === "flac" ? [vkeysFlac, xunhuisi] : [xunhuisi];
  steps.push(
    async () => {
      if (q !== "320k") return null;
      const b = await getJson(
        "https://api.vkeys.cn/music/tencent/song/link?mid=" + enc(mid) + "&quality=8");
      return (b && b.code === 0 && b.data && isUrl(b.data.url)) ? b.data.url : pickUrl(b);
    },
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      const b = await getJson(
        "http://175.27.166.236/kgqq1/qq.php?id=" + enc(mid) +
        "&type=json&level=" + (q === "flac" ? "lossless" : "exhigh"));
      if (!b || (b.code !== 200 && b.code !== "200")) return null;
      return b.data && b.data.url;
    },
    // v1.1.10：tang QQ 后端链尾兜底（落雪 v12 同款，2026-12-11 实测
    // 晴天 sq 真 FLAC 55,397,039、hq m4a 整曲 6,519,764、standard
    // 3,283,546，官方 CDN）。歌名/歌手对不上拒收防串歌，大小校验
    // 沿用下方通用逻辑（<整曲预期 20% 换下一条）。
    async () => {
      const b = await getJson(
        "https://tang.api.s01s.cn/music_open_api.php?mid=" + enc(mid));
      if (!b || typeof b !== "object") return null;
      const gotTitle = b.song_name || b.song_title || "";
      if (song.title && gotTitle && baseTitle(gotTitle) !== baseTitle(song.title)) return null;
      if (song.artist && b.singer_name && !singersMatch(b.singer_name, song.artist)) return null;
      const field = q === "flac" ? "song_play_url_sq"
        : q === "128k" ? "song_play_url_standard" : "song_play_url_hq";
      const u = b[field] || b.song_play_url_hq || b.song_play_url;
      return isUrl(u) ? u.trim() : null;
    },
  );
  // v1.1.3：巡回寺间歇返回 224 字节空壳、长青偶尔返回 76KB 残片，
  //   三家后端同时坏时会无链；跑两遍（第二遍重新调各后端，Vkeys/
  //   长青的结果每次调用都可能变，巡回寺的 vkey 固定不变），
  //   两遍都没可用链接才返回 null。
  for (let pass = 0; pass < 2; pass++) {
    for (const step of steps) {
      try {
        const url = await step();
        if (!isUrl(url)) continue;
        // 大小校验：<1KB（224 字节空壳）或不到整曲 320k 预期 20%
        // （76KB 残片）就换下一个后端；巡回寺 192k m4a 约 60%、
        // 128k 约 40%，都放行。
        const sz = await headSize(url.trim());
        const durS = (song.duration || 0) / 1000;
        const minOk = durS > 0 ? Math.round(durS * 8000) : 1024;
        if (sz > 0 && sz < minOk) continue;
        return { url: url.trim() };
      } catch (e) { /* 换下一条 */ }
    }
    if (pass === 0) await sleep(300);
  }
  return null;
}

/* 歌词：fcg_query_lyric_new.fcg，format=jsonp + Referer，实测通（晴天 retcode 0，
   lyric 字段是 base64；format=json 会返回 -1310，yqq.fcg 返回 -1301，都不要用） */
async function getLyricTx(musicItem) {
  const mid = musicItem.songmid || musicItem.id;
  if (!mid) return { rawLrc: "" };
  try {
    const raw = await getJsonOk(
      TX_HOST + "/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=" + enc(mid) +
      "&g_tk=5381&loginUin=0&hostUin=0&format=jsonp&inCharset=utf8&outCharset=utf-8" +
      "&notice=0&platform=yqq.json&needNewCode=0&nobase64=0&callback=MusicJsonCallback",
      { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
    );
    const d = toObj(stripJsonp(typeof raw === "string" ? raw : JSON.stringify(raw)));
    const lrc = b64(d.lyric || "");
    if (lrc) {
      const r = { rawLrc: lrc };
      const t = b64(d.trans || "");
      if (t) r.translation = t;
      return r;
    }
  } catch (e) { /* 落空，不影响播放 */ }
  return { rawLrc: "" };
}

async function getTopListsTx() {
  const d = toObj(await getJsonOk(
    TX_HOST + "/v8/fcg-bin/fcg_myqq_toplist.fcg?format=json&json=1&uin=0",
    { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
  ));
  const topList = (d.data && d.data.topList) || [];
  return topList.map((t) => ({
    id: String(t.id), title: t.topTitle || t.name || t.title || ("榜单" + t.id),
    description: t.description || t.intro || "",
    artwork: t.picUrl || t.pic || "", coverImg: t.picUrl || t.pic || "",
    playCount: t.listenCount || t.listennum || 0, _source: "tx",
  }));
}

async function getTopListDetailTx(topListItem, page) {
  const d = toObj(await getJsonOk(
    TX_HOST + "/v8/fcg-bin/fcg_v8_toplist_cp.fcg?type=1&topid=" + enc(topListItem.id) +
    "&format=json&json=1&utf8=1&platform=yqq.json&new_format=1",
    { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
  ));
  const musicList = (d.songlist || []).map(toTrackTx).filter(Boolean);
  return { isEnd: true, musicList: musicList };
}

async function getRecommendSheetTagsTx() {
  const d = toObj(await getJsonOk(
    TX_HOST + "/splcloud/fcgi-bin/fcg_get_diss_tag_conf.fcg?format=json&inCharset=utf8&outCharset=utf-8",
    { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
  ));
  const cats = (d.data && d.data.categories) || [];
  const data = cats.map((group) => ({
    title: group.categoryGroupName || group.name || "分类",
    data: (group.items || []).map((it) => ({
      id: String(it.categoryId), title: it.categoryName, _source: "tx",
    })),
  })).filter((g) => g.data.length > 0);
  return { data: data, pinned: [{ id: "10000000", title: "全部", _source: "tx" }] };
}

async function getRecommendSheetsByTagTx(tag, page) {
  const cid = (tag && tag.id !== undefined && tag.id !== null && String(tag.id) !== "")
    ? tag.id : 10000000;
  const p = Math.max(1, page || 1);
  const sin = (p - 1) * 30, ein = p * 30 - 1;
  try {
    const d = toObj(await getJsonOk(
      TX_HOST + "/splcloud/fcgi-bin/fcg_get_diss_by_tag.fcg?inCharset=utf8&outCharset=utf-8" +
      "&sortId=5&categoryId=" + enc(cid) + "&sin=" + sin + "&ein=" + ein + "&format=json",
      { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
    ));
    const list = (d.data && d.data.list) || [];
    return {
      isEnd: list.length < 30,
      data: list.map((it) => {
        const creator = it.creator || {};
        const name = typeof creator === "string" ? creator : (creator.name || "");
        return {
          id: String(it.dissid), title: it.dissname || it.diss_name || "",
          artist: name, artwork: it.imgurl || "", coverImg: it.imgurl || "",
          playCount: it.song_num || 0, _source: "tx",
        };
      }),
    };
  } catch (e) {
    return { isEnd: true, data: [] };
  }
}

async function getPlaylistRawTx(pid) {
  const d = toObj(await getJsonOk(
    TX_HOST + "/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&utf8=1&disstid=" + enc(pid) +
    "&loginUin=0&hostUin=0&format=json&inCharset=utf8&outCharset=utf-8&notice=0&platform=yqq.json&needNewCode=0",
    { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }
  ));
  if ((d.subcode && d.subcode !== 0) || !d.cdlist || !d.cdlist[0]) {
    throw new Error("QQ 歌单获取失败（可能已设为私密或需登录）");
  }
  return d.cdlist[0];
}

async function getMusicSheetInfoTx(sheet, page) {
  const pid = sheet.id;
  const cd = await getPlaylistRawTx(pid);
  const musicList = (cd.songlist || []).map(toTrackTx).filter(Boolean);
  return {
    isEnd: true,
    musicList: musicList,
    sheetItem: {
      id: String(pid), title: cd.dissname || cd.name || sheet.title,
      artwork: cd.logo || cd.pic_url || sheet.artwork || "",
      description: cd.desc || cd.description || "", _source: "tx",
    },
  };
}

function parseTxSheetId(urlLike) {
  if (!urlLike) return null;
  const s = String(urlLike).trim();
  const m = s.match(/disstid=(\d+)/) || s.match(/[?&]id=(\d+)/) ||
    s.match(/\/playlist\/(\d+)/) || s.match(/^\s*(\d{6,})\s*$/);
  return m ? m[1] : null;
}

async function importMusicSheetTx(urlLike) {
  const pid = parseTxSheetId(urlLike);
  if (!pid) return undefined;
  const cd = await getPlaylistRawTx(pid);
  const list = (cd.songlist || []).map(toTrackTx).filter(Boolean);
  if (!list.length) throw new Error("该 QQ 歌单暂无歌曲或需登录后才能访问");
  return list;
}

/* ---------- 导出：MusicFree 插件标准结构（单平台） ---------- */

async function search(keyword, page, type) {
  if (type && type !== "music") return { isEnd: true, data: [] };
  const data = await searchTx(keyword, page || 1);
  return { isEnd: data.length < 20, data: data };
}

async function getMediaSource(musicItem, quality) {
  const q = MF_TO_Q[quality] || "320k";
  return getMediaSourceTx(musicItem, q);
}

async function getLyric(musicItem) {
  try {
    return await getLyricTx(musicItem);
  } catch (e) {
    return { rawLrc: "" };
  }
}

async function getTopLists() {
  const data = await getTopListsTx();
  return [{ title: "茜茜QQ音乐·排行榜", data: data }];
}

async function getTopListDetail(topListItem, page) {
  return getTopListDetailTx(topListItem, page);
}

async function getRecommendSheetTags() {
  return getRecommendSheetTagsTx();
}

async function getRecommendSheetsByTag(tag, page) {
  return getRecommendSheetsByTagTx(tag, page);
}

async function getMusicSheetInfo(sheet, page) {
  return getMusicSheetInfoTx(sheet, page);
}

async function importMusicSheet(urlLike) {
  return importMusicSheetTx(urlLike);
}

module.exports = {
  platform: "茜茜QQ音乐",
  author: "Muse for 茜茜",
  version: "2.0.0",
  description: "茜茜合集·茜茜QQ音乐单平台版（MusicFree 专用）。只含 QQ音乐一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。",
  cacheControl: "no-cache",
  supportedSearchType: ["music"],

  search,
  getMediaSource,
  getLyric,
  getTopLists,
  getTopListDetail,
  getRecommendSheetTags,
  getRecommendSheetsByTag,
  getMusicSheetInfo,
  importMusicSheet,
};

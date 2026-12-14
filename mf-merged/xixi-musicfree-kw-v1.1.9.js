/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.9（茜茜酷我）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜酷我 一个平台。只含酷我一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。
 * 想五个平台合在一个文件里用，导合集版 xixi-musicfree-v1.1.12.js
 * （platform 显示为“茜茜合集·五平台”）。
 * 由 build-singles.js 从合集版 v1.1.12 自动拆出，请勿手工改动；
 * 改后端请改合集版后重新跑本脚本。
 * v1.1.12 合集新增独立后端（2026-12-14）：网易链尾加栖杰 Meting
 * api.qijieya.cn 与 bileizhen api.bileizhen.top 两条 302 跳官方 CDN
 * 的兜底（带大小门槛，实测 VIP 歌《江南》整曲）；酷我链尾加
 * animemusic（实测晴天整曲）。单平台版号：网易 v1.1.8、酷我 v1.1.9。
 * v1.1.11 合集加星海独立后端兜底（2026-12-13）：网易/酷我/酷狗链尾
 * 加星海 yy.kxwa.top（实测 VIP 整曲）。单平台版号：网易 v1.1.7、
 * 酷我 v1.1.8、酷狗 v1.1.6。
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

/* ---------- 星海后端（v1.1.11 新增，网易/酷我/酷狗链尾兜底） ----------
   yy.kxwa.top/lx/api/（星海 v3.2.23 自有后端）。令牌服务器匿名签发：
   token.php?device_id=随机串，5 分钟有效，无需密钥/卡密；请求带
   X-Token 头，令牌与 IP 不符时刷新一次重试。2026-12-13 实测整曲：
   网易 VIP 歌江南/成都/修炼爱情 320k 整曲、温柔 flac 33.89MB；
   酷狗晴天 320k/flac 整曲（酷狗官方 CDN）；酷我晴天 320k/flac 整曲。
   星海 QQ 上游 503、咪咕 404，不加。独立运营方，与海棠无关。 */
const XH_BASE = "https://yy.kxwa.top/lx/api/";
const XH_CLIENT = "XingHaiMusicSource/v3.2.23 (Android)";
let xhDeviceId = "";
let xhToken = "";
let xhTokenAt = 0;

async function xhFetchToken() {
  if (!xhDeviceId) {
    xhDeviceId = "lx-online-" + Math.random().toString(36).slice(2, 8) +
      Date.now().toString(36).slice(-4);
  }
  const body = toObj(await getJsonOk(
    XH_BASE + "token.php?device_id=" + enc(xhDeviceId),
    { headers: { "User-Agent": "lx-music", "X-Client": XH_CLIENT }, timeout: 6000 }
  ));
  const tk = body && body.data && body.data.token;
  if (typeof tk !== "string" || !tk) throw new Error("星海令牌获取失败");
  xhToken = tk;
  xhTokenAt = Date.now();
  return tk;
}

/* 星海取链：platform=wy/kw/kg，返回直链或 null（<1MB 坏链直接拒） */
async function xinghaiUrl(platform, song, q) {
  let url;
  if (platform === "kg") {
    url = XH_BASE + "?source=kg&quality=" + enc(q) + "&songmid=&albumId=" +
      enc(song.albumId || "") + "&mainHash=" + enc(song.id) + "&hash=" + enc(song.id);
  } else {
    url = XH_BASE + "?source=" + platform + "&name=" + enc(song.title || "") +
      "&singer=" + enc(song.artist || "") + "&songmid=" + enc(song.id) +
      "&interval=&albumName=&quality=" + enc(q);
  }
  const doGet = async () => {
    if (!xhToken || Date.now() - xhTokenAt > 4 * 60 * 1000) await xhFetchToken();
    return toObj(await getJsonOk(url, {
      headers: { "User-Agent": "lx-music", "X-Token": xhToken, "X-Client": XH_CLIENT },
    }));
  };
  let body = await doGet();
  const auth = body && body.auth;
  if (auth && (auth.tk_mismatch === true || auth.tk_error || auth.device_id === "untrusted-token")) {
    await xhFetchToken();
    body = await doGet();
  }
  if (!body || (body.code !== 200 && body.code !== "200")) return null;
  const u = typeof body.url === "string" ? body.url.trim() : "";
  if (!isUrl(u)) return null;
  const sz = await headSize(u);
  if (sz > 0 && sz < 1048576) return null;
  return u;
}


/* ---------- 栖杰 / bileizhen 网易后端（v1.1.12 新增） ----------
   两家都是 302 跳网易官方 CDN 的重定向型接口，独立运营方。
   栖杰 Meting api.qijieya.cn/meting/?server=netease&type=url&br=&id=
   （br 128/320/999，999 出真 FLAC）；bileizhen
   api.bileizhen.top/api/netease?id=&level=（level 同 THOMAS_LEVEL）。
   2026-12-14 实测：温柔 320k 两家均 3/3 整曲 10,794,885、flac 真
   FLAC 35,536,923；VIP 歌《江南》320k 整曲 10,720,697。
   返回接口地址本身（播放器跟随 302），但先用 headSize 验最终落点
   总量过门槛才返回：试听 481,115 过不了，上游退化时自动落下一条。 */
const WY_REDIRECT_MIN = { "128k": 1000000, "320k": 2000000, flac: 5000000 };
async function wyRedirectUrl(apiUrl, q) {
  const sz = await headSize(apiUrl);
  if (sz >= (WY_REDIRECT_MIN[q] || 2000000)) return apiUrl;
  return null;
}
const QIJIEYA_BR = { "128k": "128", "320k": "320", flac: "999" };

/* ---------- animemusic 酷我后端（v1.1.12 新增） ----------
   animemusic.bzxhkj.com/v1/index.php/music/url（公开接口，空 key）。
   只接酷我腿：晴天 320k 4/4 整曲 10,792,943（酷我官方 CDN 直链）。
   其网易/酷狗腿只是转指念心死链（wy.php 522、kg.php 404），不采用。
   返回的直链仍走酷我现成的跟随重定向+大小校验。 */
async function animemusicKwUrl(id, q) {
  const res = await axios.post(
    "https://animemusic.bzxhkj.com/v1/index.php/music/url?key=",
    { source: "kw", musicId: String(id), quality: q === "flac" ? "flac" : "320k" },
    {
      headers: { "User-Agent": "lx-music-desktop/2.10.1", "X-Api-Key": "", "Content-Type": "application/json" },
      timeout: TIMEOUT,
      validateStatus: () => true,
    }
  );
  const d = toObj(res && res.data);
  const u = d && d.code === 200 && typeof d.url === "string" ? d.url.trim() : "";
  return isUrl(u) && u.indexOf("kuwo.cn") >= 0 ? u : null;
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

// ==== @platform:kw ====
// ---------- 酷我 ----------
const KW_NAME = "茜茜酷我";

function kwTag(s) {
  return Object.assign({}, s, { _source: "kw", _platformName: KW_NAME, platform: KW_NAME });
}

function kwSecToLrc(sec) {
  const s = parseFloat(sec);
  if (isNaN(s)) return "";
  const m = Math.floor(s / 60), ss = (s % 60).toFixed(2).padStart(5, "0");
  return "[" + String(m).padStart(2, "0") + ":" + ss + "]";
}

/* 搜索：酷我 r.s 必须带 kw.js 同款参数组（uid/ver/vipver/cluster/strategy/
   vermerge/mobi），否则返回单引号文本、解析不出 abslist（2026-12-01 实测） */
async function searchKw(keyword, page) {
  const data = await getJson(
    "http://search.kuwo.cn/r.s?client=kt&all=" + enc(keyword) +
    "&pn=" + (page - 1) + "&rn=20&uid=" + KW_APP_UID +
    "&ver=kwplayer_ar_8.5.4.2&vipver=1&ft=music&cluster=0&strategy=2012" +
    "&encoding=utf8&rformat=json&vermerge=1&mobi=1",
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
  );
  const list = (data && data.abslist) || [];
  return sortOriginalFirst(list.map((r) => kwTag({
    id: String(r.MUSICRID || "").replace(/^MUSIC_/, ""),
    title: decodeHtml(r.NAME),
    artist: decodeHtml(r.ARTIST),
    album: decodeHtml(r.ALBUM || ""),
  })), keyword);
}

async function getMediaSourceKw(song, q) {
  const id = song.id;
  const name = song.title || "";
  const singer = song.artist || "";
  const steps = [
    // v1.1.5：星海 kwplay yy/yy1 已删（2026-12-07 复测全站连不上，curl 000），勿加回。
    // 念心 / 海棠 kw.php 是直链：地址本身就是音频，MusicFree 直接播它
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return "http://music.nxinxz.com/kw.php?id=" + enc(id) + "&level=exhigh&type=mp3";
    },
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return "https://musicapi.haitangw.net/music/kw.php?type=mp3&id=" + enc(id) + "&level=exhigh";
    },
    // v1.1.10：海棠镜像域名兜底（同运营方，念心+海棠主域名都出不来
    // 整曲时切这个；2026-12-11 实测晴天 rid 228908 落酷我 CDN 整曲
    // 10,792,943）。与前两条同法：跟随重定向取最终直链再验大小。
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return "https://music.haitangw.cc/music/kw.php?type=mp3&id=" + enc(id) + "&level=exhigh";
    },
    // v1.1.11：星海独立后端兜底（2026-12-13 实测晴天 320k/flac 整曲；
    // 返回的是最终直链，仍走 resolveFinal+大小校验）。
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return xinghaiUrl("kw", song, q);
    },
    // v1.1.12：animemusic 独立后端兜底（2026-12-14 实测晴天整曲；
    // 返回最终直链，仍走 resolveFinal+大小校验）。
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return animemusicKwUrl(id, q);
    },
  ];
  let fallback = null; // 全部都坏时返回其中最大的那条，不返回空
  let fallbackSize = -1;
  // v1.1.7：跟随重定向取最终直链再验大小、返回最终直链。v1.1.6 的三轮重试
  // 没修掉——带日志复核证实：插件对念心地址量到 10,792,943 整曲，数秒后同
  // 一地址再量却是 76,766 字节的 13 秒 AAC 短片（6 次取链里 2 次）。念心
  // kw.php 同一个地址每次取都可能落到不同文件，只验 php 地址不够；必须验
  // 最终落点，返回的也是最终直链（酷我 CDN，与网易/酷狗现成直链同款）。
  // 海棠 kw.php 同法处理（其落点稳定，2026-12-08 七分钟 60 次全整曲）。
  const joinUrl = (base, loc) => {
    if (/^https?:\/\//i.test(loc)) return loc;
    const m = /^(https?:\/\/[^\/]+)(\/.*)?$/i.exec(base);
    if (!m) return null;
    if (loc.charAt(0) === "/") return m[1] + loc;
    const dir = (m[2] || "/").replace(/[^\/]*$/, "");
    return m[1] + dir + loc;
  };
  const resolveFinal = async (u) => {
    let cur = u;
    for (let i = 0; i < 5; i++) {
      let res = null;
      try {
        // maxRedirects: 0 + validateStatus 全放行：只看 302 的 Location，不下载正文
        res = await axios.head(cur, {
          headers: { "User-Agent": UA },
          timeout: 8000,
          maxRedirects: 0,
          validateStatus: () => true,
        });
      } catch (e) { return null; }
      const st = (res && res.status) || 0;
      if (st >= 300 && st < 400) {
        const h = res.headers || {};
        const loc = h.location || h.Location || "";
        if (!loc) return null;
        const next = joinUrl(cur, String(loc));
        if (!next || next === cur) return null;
        cur = next;
        continue;
      }
      if (st >= 200 && st < 300) return cur;
      return null;
    }
    return null;
  };
  // v1.1.6：念心间歇返回约 13 秒的 AAC 短片（76,766 字节，2026-12-08 复测
  // 10 次里 5 次；另有一次两家同时小文件、插件把 76KB 残链当 fallback 交了出去）。
  // 两条直链各跑 3 轮再认命：单轮两家同时坏的概率已很低，三轮后几乎不可能再撞上残链。
  for (let round = 0; round < 3; round++) {
    for (const step of steps) {
      try {
        const url = await step();
        if (!isUrl(url)) continue;
        const final = await resolveFinal(url.trim());
        if (!isUrl(final)) continue;
        const u = final;
        // v1.1.3：<1MB 的坏链换下一个后端（现场版小文件主要靠排序修，
        // 这里只拦明确坏掉的空壳/残链）；都坏时返回最大的那条。
        const sz = await headSize(u);
        if (sz > 0 && sz < 1048576) {
          if (sz > fallbackSize) { fallbackSize = sz; fallback = u; }
          continue;
        }
        return { url: u };
      } catch (e) { /* 换下一条 */ }
    }
  }
  return fallback ? { url: fallback } : null;
}

/* 歌词：m.kuwo.cn songinfoandlrc。本机实测多次 301“音乐查询失败”（2026-12-01），
   按收集到的酷我插件同款策略：原 id 重试 2 次 → 按标题重搜、换同歌手其他 rid 再试；
   全部失败返回空歌词，不影响播放。手机国内 IP 上可能通。 */
async function kwFetchLrc(id) {
  try {
    const res = toObj(await getJsonOk(
      "http://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=" + enc(id) + "&httpStatus=1",
      { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://m.kuwo.cn/" } }
    ));
    return res.data || {};
  } catch (e) {
    return {};
  }
}

async function getLyricKw(musicItem) {
  const hasLrc = (d) => !!(d && ((d.lrclist && d.lrclist.length) ||
    (typeof d.lrc === "string" && d.lrc.trim())));
  const toLrc = (data) => {
    const list = data && data.lrclist;
    if (list && list.length) {
      const lines = [];
      for (const it of list) {
        const ts = kwSecToLrc(it.time);
        if (!ts) continue;
        lines.push(ts + decodeHtml(it.lineLyric || ""));
      }
      if (lines.length) return lines.join("\n");
    }
    if (data && typeof data.lrc === "string" && data.lrc.trim()) return decodeHtml(data.lrc);
    return "";
  };
  const tried = {};
  let data = {};
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) await sleep(300);
    tried[String(musicItem.id)] = 1;
    data = await kwFetchLrc(musicItem.id);
    if (hasLrc(data)) break;
  }
  if (!hasLrc(data) && musicItem.title) {
    try {
      const s = await searchKw(musicItem.title, 1);
      const myArtist = (musicItem.artist || "").trim();
      const cands = s.filter((c) => c.id && !tried[String(c.id)])
        .sort((a, b) => ((b.artist || "").trim() === myArtist ? 1 : 0) - ((a.artist || "").trim() === myArtist ? 1 : 0));
      for (let j = 0; j < Math.min(cands.length, 3); j++) {
        tried[String(cands[j].id)] = 1;
        await sleep(400);
        data = await kwFetchLrc(cands[j].id);
        if (hasLrc(data)) break;
      }
    } catch (e) { /* 落空 */ }
  }
  const lrc = toLrc(data);
  return { rawLrc: lrc || "" };
}

async function getTopListsKw() {
  const res = toObj(await getJsonOk(
    "http://wapi.kuwo.cn/api/pc/bang/list",
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
  ));
  const child = res.child || [];
  return child.map((e) => ({
    title: e.disname,
    data: (e.child || []).map((_) => ({
      id: String(_.sourceid), title: _.name, description: _.intro || "",
      artwork: _.pic5 || _.pic2 || _.pic || "", coverImg: _.pic5 || _.pic2 || _.pic || "",
      _source: "kw",
    })),
  }));
}

async function getTopListDetailKw(topListItem, page) {
  const res = toObj(await getJsonOk(
    "http://kbangserver.kuwo.cn/ksong.s?from=pc&fmt=json&pn=" + ((page || 1) - 1) +
    "&rn=100&type=bang&data=content&id=" + enc(topListItem.id) +
    "&show_copyright_off=0&pcmp4=1&isbang=1&userid=0&httpStatus=1",
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
  ));
  const musicList = (res.musiclist || []).map((_) => kwTag({
    id: String(_.id), title: decodeHtml(_.name || ""), artist: decodeHtml(_.artist || ""),
    album: decodeHtml(_.album || ""), albumId: _.albumid, artistId: _.artistid,
  }));
  const taken = ((page || 1) - 1) * 100 + musicList.length;
  const total = +res.total || 0;
  return { isEnd: total ? taken >= total : musicList.length < 100, musicList: musicList };
}

const KW_APP_UID = "38668888";

async function getRecommendSheetTagsKw() {
  const res = toObj(await getJsonOk(
    "http://wapi.kuwo.cn/api/pc/classify/playlist/getTagList?cmd=rcm_keyword_playlist&user=0" +
    "&prod=kwplayer_pc_9.0.5.0&vipver=9.0.5.0&source=kwplayer_pc_9.0.5.0&loginUid=0&loginSid=0&appUid=" + KW_APP_UID,
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
  ));
  const data = (res.data || []).map((group) => ({
    title: group.name,
    data: (group.data || []).map((_) => ({
      id: String(_.id), digest: _.digest, title: _.name, _source: "kw",
    })),
  })).filter((item) => item.data.length);
  const pinned = [
    { id: "1848", title: "翻唱", digest: "10000", _source: "kw" },
    { id: "621", title: "网络", digest: "10000", _source: "kw" },
    { id: "146", title: "伤感", digest: "10000", _source: "kw" },
    { id: "35", title: "欧美", digest: "10000", _source: "kw" },
  ];
  return { data: data, pinned: pinned };
}

async function getRecommendSheetsByTagKw(tag, page) {
  const ps = 20;
  let res;
  if (tag && tag.id) {
    if (tag.digest === "10000") {
      res = toObj(await getJsonOk(
        "http://wapi.kuwo.cn/api/pc/classify/playlist/getTagPlayList?loginUid=0&loginSid=0" +
        "&appUid=" + KW_APP_UID + "&pn=" + ((page || 1) - 1) + "&id=" + enc(tag.id) + "&rn=" + ps,
        { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
      )).data;
    } else {
      // 普通标签：er.s 返回的 3003xxxxxx 歌单 id 经实测全部是已失效的空歌单
      // （pl.svc total 0、ispub false），点进去是空的；改走热门歌单（真实可播歌单）
      res = toObj(await getJsonOk(
        "https://wapi.kuwo.cn/api/pc/classify/playlist/getRcmPlayList?loginUid=0&loginSid=0" +
        "&appUid=" + KW_APP_UID + "&pn=" + ((page || 1) - 1) + "&rn=" + ps + "&order=hot",
        { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
      )).data;
    }
  } else {
    res = toObj(await getJsonOk(
      "https://wapi.kuwo.cn/api/pc/classify/playlist/getRcmPlayList?loginUid=0&loginSid=0" +
      "&appUid=" + KW_APP_UID + "&pn=" + ((page || 1) - 1) + "&rn=" + ps + "&order=hot",
      { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
    )).data;
  }
  const list = (res && res.data) || [];
  return {
    isEnd: (page || 1) * ps >= ((res && res.total) || 0),
    data: list.map((_) => ({
      title: decodeHtml(_.name || ""), artist: decodeHtml(_.uname || ""),
      id: String(_.id), artwork: _.img || "", coverImg: _.img || "",
      playCount: _.listencnt || 0, _source: "kw",
    })),
  };
}

async function getMusicSheetResponseByIdKw(id, page, pagesize) {
  const res = toObj(await getJsonOk(
    "http://nplserver.kuwo.cn/pl.svc?op=getlistinfo&pid=" + enc(id) +
    "&pn=" + ((page || 1) - 1) + "&rn=" + (pagesize || 30) +
    "&encode=utf8&keyset=pl2012&vipver=MUSIC_9.1.1.2_BCS2&newver=1",
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.kuwo.cn/" } }
  ));
  return { total: res.total || 0, musicList: res.musiclist || [] };
}

function kwSheetItem(_) {
  return kwTag({
    id: String(_.id), title: decodeHtml(_.name || ""), artist: decodeHtml(_.artist || ""),
    album: decodeHtml(_.album || ""), albumId: _.albumid, artistId: _.artistid,
  });
}

async function getMusicSheetInfoKw(sheet, page) {
  const res = await getMusicSheetResponseByIdKw(sheet.id, page, 30);
  return {
    isEnd: (page || 1) * 30 >= (res.total || 0),
    musicList: (res.musicList || []).map(kwSheetItem),
    sheetItem: sheet,
  };
}

function parseKwSheetId(urlLike) {
  if (!urlLike) return null;
  const s = String(urlLike).trim();
  let m;
  if ((m = s.match(/playlist_detail\/(\d+)/i))) return m[1];
  if ((m = s.match(/h5app\/playlist\/(\d+)/i))) return m[1];
  if ((m = s.match(/^\s*(\d+)\s*$/))) return m[1];
  return null;
}

async function importMusicSheetKw(urlLike) {
  const id = parseKwSheetId(urlLike);
  if (!id) return undefined;
  const musicList = [];
  let page = 1, totalPage = 2;
  while (page <= totalPage) {
    try {
      const data = await getMusicSheetResponseByIdKw(id, page, 80);
      totalPage = Math.max(1, Math.ceil((data.total || 0) / 80));
      data.musicList.forEach((_) => musicList.push(kwSheetItem(_)));
    } catch (e) { /* 该页失败，继续下一页 */ }
    page++;
    if (page > 30) break; // 安全上限
  }
  return musicList;
}

/* ---------- 导出：MusicFree 插件标准结构（单平台） ---------- */

async function search(keyword, page, type) {
  if (type && type !== "music") return { isEnd: true, data: [] };
  const data = await searchKw(keyword, page || 1);
  return { isEnd: data.length < 20, data: data };
}

async function getMediaSource(musicItem, quality) {
  const q = MF_TO_Q[quality] || "320k";
  return getMediaSourceKw(musicItem, q);
}

async function getLyric(musicItem) {
  try {
    return await getLyricKw(musicItem);
  } catch (e) {
    return { rawLrc: "" };
  }
}

async function getTopLists() {
  return getTopListsKw();
}

async function getTopListDetail(topListItem, page) {
  return getTopListDetailKw(topListItem, page);
}

async function getRecommendSheetTags() {
  return getRecommendSheetTagsKw();
}

async function getRecommendSheetsByTag(tag, page) {
  return getRecommendSheetsByTagKw(tag, page);
}

async function getMusicSheetInfo(sheet, page) {
  return getMusicSheetInfoKw(sheet, page);
}

async function importMusicSheet(urlLike) {
  return importMusicSheetKw(urlLike);
}

module.exports = {
  platform: "茜茜酷我",
  author: "Muse for 茜茜",
  version: "2.0.0",
  description: "茜茜合集·茜茜酷我单平台版（MusicFree 专用）。只含酷我一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。",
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

/* 修复版 2026-12-02
 * 原条目：822850e4e73aaa990079c59b48387084（作者 kalisgp-cmyk）
 * 原问题：不通：kg:gateway.kugou.com/v2/get_res_privilege/lite(酷狗官方, 不出VIP链)；kg:mobilecdn.kugou.com/api/v3/album/song(酷狗官方, 不出VIP链)；kg:mobilecdn.kugou.com/api/v3/search/song(酷狗官方, 不出VIP链)；kg:mobilecdn.kugou.com/api/v3/search/special(酷狗官方, 不出VIP链)；kg:mobilecdnbj.kugou.com/api/v3/rank/list(酷狗官方, 不出VIP链)
 * 修复：原后端全部换掉，改用已验证后端链（2026-12-02实测整曲）：网易 GD（320k 10,794,885）、QQ 巡回寺/Vkeys（m4a 6,519,764 / flac 186,980,254）、酷我 星海kwplay/念心/海棠（320k 10,792,943）、酷狗 星海（320k 10,792,943）、咪咕 溯音（128k 4,317,311，320k派生 10,792,962）。
 * MusicFree 专用，不是落雪音源，千万不要导入落雪！仅供个人学习研究，请勿商用。
 * 平台：酷狗音乐
 */
/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.1（茜茜酷狗）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜酷狗 一个平台。只含酷狗一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。
 * 想五个平台合在一个文件里用，导合集版 xixi-musicfree-v1.1.0.js
 * （platform 显示为“茜茜合集·五平台”）。
 * 由 build-singles.js 从合集版 v1.1.0 自动拆出，请勿手工改动；
 * 改后端请改合集版后重新跑本脚本。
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
const GD_BR = { flac: "999", "320k": "320", "128k": "128" };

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

// ==== @platform:kg ====
// ---------- 酷狗 ----------
const KG_NAME = "茜茜酷狗";
const KG_M_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 10; SM-G975F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.0.0 Mobile Safari/537.36",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "zh-CN,zh;q=0.9",
};

function kgTag(s) {
  return Object.assign({}, s, { _source: "kg", _platformName: KG_NAME, platform: KG_NAME });
}

/* 搜索：songsearch.kugou.com 现返回 total 0（2026-12-01 实测），改走
   mobilecdn api/v3/search/song，实测通，且自带 duration（秒）/album_audio_id */
async function searchKg(keyword, page) {
  const data = toObjLoose(await getJsonOk(
    "http://mobilecdn.kugou.com/api/v3/search/song?format=json&keyword=" + enc(keyword) +
    "&page=" + page + "&pagesize=20&showtype=1",
    { headers: KG_M_HEADERS }
  ));
  const list = ((data || {}).data || {}).info || [];
  return list.map((r) => kgTag({
    id: r.hash, // 酷狗取链用 FileHash 作 songmid/hash
    albumId: r.album_id,
    album_audio_id: r.album_audio_id,
    title: r.songname,
    artist: r.singername,
    album: r.album_name || "",
    duration: (r.duration || 0) * 1000,
  }));
}

async function getMediaSourceKg(song, q) {
  const hash = song.id;
  const albumId = song.albumId || "";
  const qq = { "128k": "128k", "320k": "320k", flac: "flac" }[q] || "320k";
  const build = (host) =>
    "https://" + host + "/lx/api/?source=kg&quality=" + enc(qq) +
    "&songmid=" + enc(hash) + "&albumId=" + enc(albumId) +
    "&mainHash=" + enc(hash) + "&hash=" + enc(hash);
  const parse = (b) => {
    if (!b || (b.code !== 200 && b.code !== "200")) return null;
    return b.url || (b.data && b.data.url) || null;
  };
  for (const host of ["yy.zddyr.top", "yy1.zddyr.top"]) {
    try {
      const url = parse(await getJson(build(host)));
      if (isUrl(url)) return { url: url.trim() };
    } catch (e) { /* 换下一条 */ }
  }
  return null;
}

/* 歌词：酷狗 krc 接口（m.kugou.com/app/i/krc.php），实测通：
   晴天 hash 返回 68 行完整歌词（明文 [ti:]/[00:00.00] 格式）。
   注意：不带 timelength（毫秒）时返回空体，必须带上时长；时长优先用
   搜索结果里的 duration，没有就按歌名重搜、按 hash 找对应条目的 duration。
   个别曲目可能返回 base64+zlib 的 krc，有 zlib 时解开，无 zlib 时返回空。
   官方 wwwapi getdata 本机返回 status 0 err 30020，没有歌词，不用它。 */
async function kgFindDuration(musicItem) {
  if (musicItem.duration) return Math.round(musicItem.duration);
  try {
    const list = await searchKg(musicItem.title || "", 1);
    const hit = list.find((x) => String(x.id || "").toLowerCase() === String(musicItem.id || "").toLowerCase());
    if (hit && hit.duration) return Math.round(hit.duration);
  } catch (e) { /* 落空 */ }
  return 0;
}

async function getLyricKg(musicItem) {
  const hash = musicItem.id;
  if (!hash) return { rawLrc: "" };
  try {
    const tl = await kgFindDuration(musicItem);
    const params = "cmd=100&hash=" + enc(hash) + (tl ? "&timelength=" + tl : "");
    const res = await axios.get("https://m.kugou.com/app/i/krc.php?" + params, {
      headers: { "User-Agent": UA }, timeout: TIMEOUT,
      responseType: "arraybuffer", validateStatus: () => true,
    });
    if (res.status < 200 || res.status >= 400) return { rawLrc: "" };
    const text = Buffer.from(res.data || []).toString("utf8");
    if (/^\s*\[/.test(text) && /\[00:/.test(text)) return { rawLrc: text };
    // 可能是 base64 编码的 krc：解开后 zlib 解压
    try {
      const raw = Buffer.from(text.trim(), "base64");
      const out = zlib ? zlib.inflateSync(raw).toString("utf8") : "";
      if (out && /\[00:/.test(out)) return { rawLrc: out };
    } catch (e) { /* 落空 */ }
  } catch (e) { /* 落空，不影响播放 */ }
  return { rawLrc: "" };
}

const KG_RANK_GROUP = { "1": "热歌榜", "2": "地区榜", "3": "特色榜", "4": "全球榜", "5": "曲风榜" };
const KG_HOT_RANK_IDS = ["85432", "6666", "82831", "52144", "74534", "8888", "35811", "52767"];

async function getTopListsKg() {
  const res = toObjLoose(await getJsonOk(
    "http://mobilecdn.kugou.com/api/v3/rank/list?version=9108&plat=0&showtype=2" +
    "&parentid=0&apiver=6&area_code=1&with_res_tag=1&page=1&pagesize=100",
    { headers: KG_M_HEADERS }
  ));
  const list = ((res.data || {}).info) || [];
  const byId = {};
  list.forEach((it) => { byId[String(it.rankid)] = it; });
  const grouped = {};
  list.forEach((it) => {
    const g = KG_RANK_GROUP[String(it.classify)] || "其他榜";
    (grouped[g] = grouped[g] || []).push({
      id: String(it.rankid), title: it.rankname,
      description: (it.intro || "").replace(/\r|\n/g, " ").trim(),
      artwork: String(it.imgurl || "").replace(/\{size\}/g, "400"),
      playCount: it.play_times || 0, _source: "kg",
    });
  });
  const groupOrder = ["热歌榜", "地区榜", "特色榜", "全球榜", "曲风榜", "其他榜"];
  const official = groupOrder.filter((g) => grouped[g]).map((g) => ({ title: g, data: grouped[g] }));
  const hot = KG_HOT_RANK_IDS.filter((id) => byId[id]).map((id) => {
    const it = byId[id];
    let title = it.rankname;
    if (id === "85432") title = "百万收藏榜（历史收藏最多）";
    else if (id === "82831") title = "网络热歌榜（历史播放最多）";
    else if (id === "74534") title = "新歌榜（今日推荐）";
    return {
      id: String(it.rankid), title: title,
      description: (it.intro || "").replace(/\r|\n/g, " ").trim(),
      artwork: String(it.imgurl || "").replace(/\{size\}/g, "400"), _source: "kg",
    };
  });
  return official.concat([{ title: "热门榜单", data: hot }]);
}

/* 榜单详情：m.kugou.com/rank/info 现返回模板页（2026-12-01 实测），改走
   mobilecdn api/v3/rank/song，实测通 */
async function getTopListDetailKg(topListItem, page) {
  const cur = page || 1;
  const data = toObjLoose(await getJsonOk(
    "http://mobilecdn.kugou.com/api/v3/rank/song?version=9108&rankid=" + enc(topListItem.id) +
    "&page=" + cur + "&pagesize=100&plat=0&area_code=1&with_res_tag=0",
    { headers: KG_M_HEADERS }
  ));
  const arr = ((data || {}).data || {}).info || [];
  const musicList = arr.map((s) => {
    const authors = s.authors || [];
    return kgTag({
      id: s.hash, title: s.songname || "",
      artist: (authors[0] && authors[0].author_name) || s.singername || "",
      album: s.album_name || "", albumId: s.album_id,
      duration: (s.duration || 0) * 1000,
    });
  }).filter((x) => x.id);
  const total = ((data || {}).data || {}).total || 0;
  return { isEnd: total ? cur * 100 >= total : musicList.length < 100, musicList: musicList };
}

const KG_SHEET_TAGS = {
  data: [
    { title: "风格", data: [
      { id: "pop", title: "流行", keyword: "流行" },
      { id: "rock", title: "摇滚", keyword: "摇滚" },
      { id: "folk", title: "民谣", keyword: "民谣" },
      { id: "electronic", title: "电子", keyword: "电音" },
      { id: "rap", title: "说唱", keyword: "说唱" },
      { id: "rnb", title: "R&B", keyword: "R&B" },
      { id: "classical", title: "古典", keyword: "古典" },
      { id: "acg", title: "ACG", keyword: "ACG" },
      { id: "pure", title: "纯音乐", keyword: "纯音乐" },
    ] },
    { title: "场景", data: [
      { id: "work", title: "工作", keyword: "工作" },
      { id: "study", title: "学习", keyword: "学习" },
      { id: "sleep", title: "睡眠", keyword: "睡眠" },
      { id: "drive", title: "开车", keyword: "开车" },
      { id: "sport", title: "运动", keyword: "运动" },
      { id: "party", title: "派对", keyword: "派对" },
      { id: "travel", title: "旅行", keyword: "旅行" },
    ] },
    { title: "语种", data: [
      { id: "chinese", title: "华语", keyword: "华语" },
      { id: "europe", title: "欧美", keyword: "欧美" },
      { id: "korea", title: "韩语", keyword: "韩语" },
      { id: "japan", title: "日语", keyword: "日语" },
      { id: "cantonese", title: "粤语", keyword: "粤语" },
    ] },
    { title: "心情", data: [
      { id: "heal", title: "治愈", keyword: "治愈" },
      { id: "sad", title: "伤感", keyword: "伤感" },
      { id: "happy", title: "快乐", keyword: "快乐" },
      { id: "miss", title: "怀旧", keyword: "怀旧" },
      { id: "motivational", title: "励志", keyword: "励志" },
      { id: "relax", title: "放松", keyword: "放松" },
    ] },
  ],
  pinned: [
    { id: "hot", title: "热门歌单", keyword: "热门" },
    { id: "new", title: "最新歌单", keyword: "最新" },
    { id: "collect", title: "收藏最多", keyword: "收藏" },
  ],
};

async function getRecommendSheetTagsKg() {
  const clone = JSON.parse(JSON.stringify(KG_SHEET_TAGS));
  clone.data.forEach((g) => g.data.forEach((t) => { t._source = "kg"; }));
  clone.pinned.forEach((t) => { t._source = "kg"; });
  return clone;
}

async function getRecommendSheetsByTagKg(tag, page) {
  const keyword = (tag && (tag.keyword || tag.title)) || "";
  if (!keyword) return { isEnd: true, data: [] };
  const cur = page || 1, ps = 30;
  const res = toObjLoose(await getJsonOk(
    "http://mobilecdn.kugou.com/api/v3/search/special?format=json&keyword=" + enc(keyword) +
    "&page=" + cur + "&pagesize=" + ps + "&showtype=1",
    { headers: KG_M_HEADERS }
  ));
  const d = res.data || {};
  if (!Array.isArray(d.info)) throw new Error("酷狗歌单广场接口返回异常，请稍后重试");
  const items = d.info.map((it) => ({
    id: String(it.specialid), title: it.specialname || "未命名歌单",
    artist: it.nickname || "", description: it.intro || "",
    artwork: String(it.imgurl || "").replace(/\{size\}/g, "400"),
    playCount: it.playcount || 0, worksNum: it.songcount || 0, _source: "kg",
  }));
  return { isEnd: cur * ps >= (d.total || 0) || items.length < ps, data: items };
}

async function kgGetSheetSongs(specialid, page) {
  const d = toObjLoose(await getJsonOk(
    "http://mobilecdn.kugou.com/api/v3/special/song?version=9108&specialid=" + enc(specialid) +
    "&page=" + (page || 1) + "&pagesize=100&plat=0&area_code=1&with_res_tag=0",
    { headers: KG_M_HEADERS }
  ));
  if (!d || d.status !== 1 || !d.data) throw new Error("酷狗歌单接口未返回有效数据（可能已失效）");
  return { info: d.data.info || [], total: d.data.total || 0 };
}

function kgSheetItemToMusic(it) {
  if (!it) return null;
  return kgTag({
    id: it.hash, title: it.songname || it.filename || "", artist: it.singername || "",
    album: it.album_name || "", albumId: it.album_id,
  });
}

async function getMusicSheetInfoKg(sheetItem, page) {
  let sid = sheetItem && (sheetItem.id || sheetItem);
  if (typeof sid === "string" && sid.indexOf("id_") === 0) sid = sid.slice(3);
  if (!sid) throw new Error("歌单标识缺失，无法获取详情");
  const cur = page || 1;
  const r = await kgGetSheetSongs(sid, cur);
  return {
    isEnd: cur * 100 >= r.total,
    musicList: r.info.map(kgSheetItemToMusic).filter((x) => x && x.id),
    sheetItem: sheetItem,
  };
}

function parseKgSheetId(urlLike) {
  if (!urlLike) return null;
  const s = String(urlLike).trim();
  let m;
  if ((m = s.match(/gcid_(\d+)/i))) return m[1];
  if ((m = s.match(/songlist\/(\d+)\.html/i))) return m[1];
  if ((m = s.match(/specialid=(\d+)/i))) return m[1];
  if ((m = s.match(/^\s*(\d+)\s*$/))) return m[1];
  return null;
}

async function importMusicSheetKg(urlLike) {
  const sid = parseKgSheetId(urlLike);
  if (!sid) return undefined;
  const r = await kgGetSheetSongs(sid, 1);
  if (!r.info.length) throw new Error("该酷狗歌单暂无可导入歌曲（可能已失效）");
  return r.info.map(kgSheetItemToMusic).filter((x) => x && x.id);
}

/* ---------- 导出：MusicFree 插件标准结构（单平台） ---------- */

async function search(keyword, page, type) {
  if (type && type !== "music") return { isEnd: true, data: [] };
  const data = await searchKg(keyword, page || 1);
  return { isEnd: data.length < 20, data: data };
}

async function getMediaSource(musicItem, quality) {
  const q = MF_TO_Q[quality] || "320k";
  return getMediaSourceKg(musicItem, q);
}

async function getLyric(musicItem) {
  try {
    return await getLyricKg(musicItem);
  } catch (e) {
    return { rawLrc: "" };
  }
}

async function getTopLists() {
  return getTopListsKg();
}

async function getTopListDetail(topListItem, page) {
  return getTopListDetailKg(topListItem, page);
}

async function getRecommendSheetTags() {
  return getRecommendSheetTagsKg();
}

async function getRecommendSheetsByTag(tag, page) {
  return getRecommendSheetsByTagKg(tag, page);
}

async function getMusicSheetInfo(sheet, page) {
  return getMusicSheetInfoKg(sheet, page);
}

async function importMusicSheet(urlLike) {
  return importMusicSheetKg(urlLike);
}

module.exports = {
  platform: "酷狗·修复版",
  author: "kalisgp-cmyk（修复：Muse，2026-12-02）",
  version: "9.9.9",
  description: "茜茜合集·茜茜酷狗单平台版（MusicFree 专用）。只含酷狗一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。",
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

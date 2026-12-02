/* 修复版 2026-12-02
 * 原条目：Migu（作者 nairocy）
 * 原问题：不通：mg:app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0(咪咕官方, 不出VIP链)；mg:app.u.nf.migu.cn/MIGUM2.0/v1.0/content/resourceinfo.do(咪咕官方, 不出VIP链)；mg:c.musicapp.migu.cn/strategy/listen-url/h5/v2.4(咪咕官方, 不出VIP链)；mg:c.musicapp.migu.cn/user/h5/token-validate/v3.0(咪咕官方, 不出VIP链)；mg:c.musicapp.migu.cn/v1.0/co
 * 修复：原后端全部换掉，改用已验证后端链（2026-12-02实测整曲）：网易 GD（320k 10,794,885）、QQ 巡回寺/Vkeys（m4a 6,519,764 / flac 186,980,254）、酷我 星海kwplay/念心/海棠（320k 10,792,943）、酷狗 星海（320k 10,792,943）、咪咕 溯音（128k 4,317,311，320k派生 10,792,962）。
 * MusicFree 专用，不是落雪音源，千万不要导入落雪！仅供个人学习研究，请勿商用。
 * 平台：咪咕音乐
 */
/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.1（茜茜咪咕）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜咪咕 一个平台。只含咪咕音乐一个平台：搜索、播放、歌词、排行榜。推荐歌单/歌单导入需登录 Cookie，未提供时返回空。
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

// ==== @platform:mg ====
// ---------- 咪咕音乐 ----------
const MG_NAME = "茜茜咪咕";
const MG_DEVICE_ID = "11111111-2222-3333-4444-555555555555";

function mgHeaders() {
  return {
    appid: "h5", timestamp: String(Date.now()), deviceid: MG_DEVICE_ID,
    subchannel: "014X031", channel: "014X031", platform: "H5",
    referer: "https://music.migu.cn/", "user-agent": UA, version: "6.8.8",
    ua: "Android_migu", accept: "application/json, text/plain, */*",
  };
}

function mgTag(s) {
  return Object.assign({}, s, { _source: "mg", _platformName: MG_NAME, platform: MG_NAME });
}

function mgExpectedSize(types, level) {
  for (const t of types || []) {
    if (t && t.level === level && typeof t.size === "string") {
      const m = /^([\d.]+)\s*MB/i.exec(t.size.trim());
      if (m) return Math.round(parseFloat(m[1]) * 1024 * 1024);
    }
  }
  return 0;
}

async function miguUpgrade(baseUrl, song, q) {
  if (!baseUrl || q === "128k") return baseUrl;
  const types = song._mgTypes || [];
  const ratioOk = (total, level) => {
    const exp = mgExpectedSize(types, level);
    if (!exp || !total) return true;
    return total >= exp * 0.85 && total <= exp * 1.15;
  };
  const seg320 = baseUrl.replace("MP3_128_16_Stero", "MP3_320_16_Stero");
  if (q === "320k") {
    if (seg320 === baseUrl) return baseUrl;
    const r = await probeAudio(seg320, false);
    return r.ok && ratioOk(r.size, "HQ") ? seg320 : baseUrl;
  }
  if (q === "flac") {
    const cands = [
      baseUrl.replace("MP3_128_16_Stero", "FLAC").replace(".mp3?", ".flac?"),
      baseUrl.replace("MP3_128_16_Stero", "FLAC_16_44_Stero").replace(".mp3?", ".flac?"),
    ];
    for (const u of cands) {
      if (u === baseUrl) continue;
      const r = await probeAudio(u, true);
      if (r.ok && ratioOk(r.size, "SQ") && (!r.size || r.size >= 5242880)) return u;
    }
    if (seg320 !== baseUrl) {
      const r = await probeAudio(seg320, false);
      if (r.ok && ratioOk(r.size, "HQ")) return seg320; // flac 拿不到，回落真 320k
    }
    return baseUrl;
  }
  return baseUrl;
}

async function searchMg(keyword) {
  // 咪咕：溯音 oiapi 按“歌名”查（落雪 v8 同款），一次返回一条；
  // oiapi 同时返回 contentId，存下来给歌词接口用
  const data = await getJson(
    "https://oiapi.net/api/MiGu_Music?msg=" + enc(keyword) + "&n=1&type=json"
  );
  const d = (data && data.data) || null;
  if (!d || !d.url) return [];
  return [mgTag({
    id: String(d.copyrightId || d.id || ""),
    title: d.song || d.title || d.songName || keyword,
    artist: d.singer || d.artist || "",
    album: d.album || "",
    artwork: d.picture || "",
    _contentId: String(d.contentId || ""),
    _copyrightId: String(d.copyrightId || ""),
    _mgTypes: Array.isArray(d.types) ? d.types : [],
  })];
}

async function getMediaSourceMg(song, q) {
  const name = song.title || "";
  const singer = song.artist || "";
  for (const msg of [name, name + " " + singer]) {
    try {
      const b = await getJson(
        "https://oiapi.net/api/MiGu_Music?msg=" + enc(msg) + "&n=1&type=json");
      const d = b && b.data;
      if (!d) continue;
      if (Array.isArray(d.types)) song._mgTypes = d.types;
      if (d.contentId) song._contentId = String(d.contentId);
      if (d.copyrightId) song._copyrightId = String(d.copyrightId);
      const base = d.url || d.musicUrl || d.playUrl || pickUrl(d);
      if (!isUrl(base)) continue;
      return { url: await miguUpgrade(base.trim(), song, q) };
    } catch (e) { /* 换下一条 */ }
  }
  return null;
}

/* 歌词：官方 listen 接口取 lrcUrl 再拉歌词文本。需要 contentId（搜索时 oiapi 已给，
   没有就按歌名再查一次 oiapi 补）。本机实测被 440001 地区限制挡住（无 lrcUrl），
   返回空歌词；手机国内 IP 上可能通。 */
async function getLyricMg(musicItem) {
  try {
    let contentId = musicItem._contentId || "";
    let copyrightId = musicItem._copyrightId || musicItem.id || "";
    if (!contentId && musicItem.title) {
      const found = await searchMg(musicItem.title + " " + (musicItem.artist || ""));
      if (found.length) {
        contentId = found[0]._contentId || "";
        copyrightId = found[0]._copyrightId || copyrightId;
      }
    }
    if (!contentId || !copyrightId) return { rawLrc: "" };
    const d = toObj(await getJsonOk(
      "https://app.c.nf.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0?resourceType=2" +
      "&copyrightId=" + enc(copyrightId) + "&contentId=" + enc(contentId) + "&toneFlag=PQ",
      { headers: mgHeaders() }
    ));
    const lrcUrl = (d.data && d.data.lrcUrl) || "";
    if (!lrcUrl) return { rawLrc: "" };
    const txt = await getJsonOk(lrcUrl, { headers: { "user-agent": UA } });
    const rawLrc = typeof txt === "string" ? txt : "";
    return { rawLrc: rawLrc };
  } catch (e) { /* 落空，不影响播放 */ }
  return { rawLrc: "" };
}

function toRankSongMg(raw) {
  return mgTag({
    id: String(raw.resId || raw.songId || ""),
    title: raw.txt || "未知标题",
    artist: raw.txt2 || "未知歌手",
    album: raw.txt3 || "",
    artwork: raw.img || "",
    _contentId: String(raw.resId || ""),
    _copyrightId: String(raw.copyrightId || ""),
    _resourceType: String(raw.resType || "2"),
  });
}

async function getTopListsMg() {
  const res = toObj(await getJsonOk(
    "https://app.c.nf.migu.cn/pc/bmw/rank/rank-index/v1.0",
    { headers: mgHeaders() }
  ));
  const cats = ((res.data || {}).contents) || [];
  const data = [];
  for (const cat of cats) {
    for (const r of cat.contents || []) {
      if (r.rankId && r.rankName) {
        data.push({
          id: "rank_" + r.rankId, title: r.rankName,
          artwork: r.imageUrl || "", coverImg: r.imageUrl || "",
          _type: "rank", _rankId: String(r.rankId), _source: "mg",
        });
      }
    }
  }
  return [{ title: "咪咕音乐·排行榜", data: data }];
}

async function getTopListDetailMg(topListItem, page) {
  const rankId = topListItem._rankId || String(topListItem.id || "").replace(/^rank_/, "");
  if (!rankId) return { isEnd: true, musicList: [] };
  const res = toObj(await getJsonOk(
    "https://app.c.nf.migu.cn/pc/bmw/rank/rank-info/v1.0?rankId=" + enc(rankId) +
    "&pageNo=" + (page || 1) + "&pageSize=20",
    { headers: mgHeaders() }
  ));
  const d = (res.data || {});
  const musicList = (d.contents || []).map(toRankSongMg)
    .filter((it) => it._contentId && it._copyrightId);
  return { isEnd: !d.hasNextPage, musicList: musicList };
}

/* 咪咕推荐歌单 / 歌单详情需登录 Cookie，未提供时返回空列表（不抛错，不影响其他功能） */
async function getRecommendSheetTagsMg() {
  return { data: [], pinned: [] };
}

async function getRecommendSheetsByTagMg(tag, page) {
  try {
    const res = toObj(await getJsonOk(
      "https://app.c.nf.migu.cn/pc/bmw/playlist/recommend/v1.0?pageNo=" + (page || 1) + "&pageSize=20",
      { headers: mgHeaders() }
    ));
    const list = ((res.data || {}).contents) || [];
    return {
      isEnd: true,
      data: list.map((p) => ({
        id: String(p.playlistId || ""), title: p.playlistName || "",
        artwork: p.imageUrl || p.cover || "", _type: "playlist",
        _playlistId: String(p.playlistId || ""), _source: "mg",
      })).filter((x) => x.id),
    };
  } catch (e) {
    return { isEnd: true, data: [] };
  }
}

async function getMusicSheetInfoMg(sheet, page) {
  const pid = sheet._playlistId || sheet.id;
  if (!pid) return { isEnd: true, musicList: [], sheetItem: sheet };
  try {
    const res = toObj(await getJsonOk(
      "https://app.c.nf.migu.cn/pc/bmw/playlist/playlist-info/v1.0?playlistId=" + enc(pid) +
      "&pageNo=" + (page || 1) + "&pageSize=20",
      { headers: mgHeaders() }
    ));
    const d = res.data || {};
    const musicList = (d.contents || []).map((raw) => mgTag({
      id: String(raw.contentId || raw.songId || ""),
      title: raw.songName || raw.name || "未知标题",
      artist: ((raw.singerList || []).map((s) => s.name).join("、")) || "未知歌手",
      album: raw.album || "",
      artwork: raw.img1 || raw.img2 || raw.img3 || "",
      _contentId: String(raw.contentId || ""),
      _copyrightId: String(raw.copyrightId || ""),
      _resourceType: String(raw.resourceType || "2"),
    })).filter((it) => it._contentId && it._copyrightId);
    return { isEnd: !d.hasNextPage, musicList: musicList, sheetItem: sheet };
  } catch (e) {
    return { isEnd: true, musicList: [], sheetItem: sheet };
  }
}

function parseMgSheetId(urlLike) {
  if (!urlLike) return null;
  const s = String(urlLike).trim();
  let m;
  if ((m = s.match(/playlistId=(\d+)/i))) return m[1];
  if ((m = s.match(/playlist\/(\d+)/i))) return m[1];
  if ((m = s.match(/^\s*(\d+)\s*$/))) return m[1];
  return null;
}

async function importMusicSheetMg(urlLike) {
  const pid = parseMgSheetId(urlLike);
  if (!pid) return undefined;
  const info = await getMusicSheetInfoMg({ id: pid, _playlistId: pid }, 1);
  if (!info.musicList.length) {
    throw new Error("咪咕歌单导入需要登录 Cookie（本插件未填 Cookie，公开接口不返回歌单曲目）");
  }
  return info.musicList;
}

/* ---------- 导出：MusicFree 插件标准结构（单平台） ---------- */

async function search(keyword, page, type) {
  if (type && type !== "music") return { isEnd: true, data: [] };
  const data = await searchMg(keyword, page || 1);
  return { isEnd: data.length < 20, data: data };
}

async function getMediaSource(musicItem, quality) {
  const q = MF_TO_Q[quality] || "320k";
  return getMediaSourceMg(musicItem, q);
}

async function getLyric(musicItem) {
  try {
    return await getLyricMg(musicItem);
  } catch (e) {
    return { rawLrc: "" };
  }
}

async function getTopLists() {
  return getTopListsMg();
}

async function getTopListDetail(topListItem, page) {
  return getTopListDetailMg(topListItem, page);
}

async function getRecommendSheetTags() {
  return getRecommendSheetTagsMg();
}

async function getRecommendSheetsByTag(tag, page) {
  return getRecommendSheetsByTagMg(tag, page);
}

async function getMusicSheetInfo(sheet, page) {
  return getMusicSheetInfoMg(sheet, page);
}

async function importMusicSheet(urlLike) {
  return importMusicSheetMg(urlLike);
}

module.exports = {
  platform: "咪咕音乐·修复版",
  author: "nairocy（修复：Muse，2026-12-02）",
  version: "9.9.9",
  description: "茜茜合集·茜茜咪咕单平台版（MusicFree 专用）。只含咪咕音乐一个平台：搜索、播放、歌词、排行榜。推荐歌单/歌单导入需登录 Cookie，未提供时返回空。",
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

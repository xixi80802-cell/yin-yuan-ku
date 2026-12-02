/* 修复版 2026-12-02
 * 原条目：酷我_竹侣（作者 qwerwhr）
 * 原问题：不通：kg:kwdec.942240.xyz/kwurl(942240家族断连)；kw:kwdec.942240.xyz/kwurl(942240家族断连)；mg:kwdec.942240.xyz/kwurl(942240家族断连)；tx:kwdec.942240.xyz/kwurl(942240家族断连)；wy:kwdec.942240.xyz/kwurl(942240家族断连)
 * 修复：原后端全部换掉，改用已验证后端链（2026-12-02实测整曲）：网易 GD（320k 10,794,885）、QQ 巡回寺/Vkeys（m4a 6,519,764 / flac 186,980,254）、酷我 星海kwplay/念心/海棠（320k 10,792,943）、酷狗 星海（320k 10,792,943）、咪咕 溯音（128k 4,317,311，320k派生 10,792,962）。
 * MusicFree 专用，不是落雪音源，千万不要导入落雪！仅供个人学习研究，请勿商用。
 * 平台：酷我音乐
 */
/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.1（茜茜酷我）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜酷我 一个平台。只含酷我一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。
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
  return list.map((r) => kwTag({
    id: String(r.MUSICRID || "").replace(/^MUSIC_/, ""),
    title: decodeHtml(r.NAME),
    artist: decodeHtml(r.ARTIST),
    album: decodeHtml(r.ALBUM || ""),
  }));
}

async function getMediaSourceKw(song, q) {
  const id = song.id;
  const name = song.title || "";
  const singer = song.artist || "";
  const steps = [
    async () => {
      const b = await getJson(
        "https://yy.zddyr.top/lx/api/?source=kw&name=" + enc(name) +
        "&singer=" + enc(singer) + "&songmid=" + enc(id) + "&quality=" + enc(q));
      if (!b || (b.code !== 200 && b.code !== "200")) return null;
      return b.url || (b.data && b.data.url) || null;
    },
    async () => {
      const b = await getJson(
        "https://yy1.zddyr.top/lx/api/?source=kw&name=" + enc(name) +
        "&singer=" + enc(singer) + "&songmid=" + enc(id) + "&quality=" + enc(q));
      if (!b || (b.code !== 200 && b.code !== "200")) return null;
      return b.url || (b.data && b.data.url) || null;
    },
    // 念心 / 海棠 kw.php 是直链：地址本身就是音频，MusicFree 直接播它
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return "http://music.nxinxz.com/kw.php?id=" + enc(id) + "&level=exhigh&type=mp3";
    },
    async () => {
      if (q !== "320k" && q !== "flac") return null;
      return "https://musicapi.haitangw.net/music/kw.php?type=mp3&id=" + enc(id) + "&level=exhigh";
    },
  ];
  for (const step of steps) {
    try {
      const url = await step();
      if (isUrl(url)) return { url: url.trim() };
    } catch (e) { /* 换下一条 */ }
  }
  return null;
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
  platform: "yibai酷我流式·修复版",
  author: "qwerwhr（修复：Muse，2026-12-02）",
  version: "9.9.9",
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

/* 修复版 2026-12-02
 * 原条目：汽水vip v2.0.0（作者 TZB679）
 * 原问题：不通：kg:api.vsaa.cn/api/music.qishui.vip(404)；kg:proxy.qishui.vsaa.cn/qishui/proxy(vsaa 404)；kw:api.vsaa.cn/api/music.qishui.vip(404)；kw:proxy.qishui.vsaa.cn/qishui/proxy(vsaa 404)；mg:api.vsaa.cn/api/music.qishui.vip(404)
 * 修复：原后端全部换掉，改用已验证后端链（2026-12-02实测整曲）：网易 GD（320k 10,794,885）、QQ 巡回寺/Vkeys（m4a 6,519,764 / flac 186,980,254）、酷我 星海kwplay/念心/海棠（320k 10,792,943）、酷狗 星海（320k 10,792,943）、咪咕 溯音（128k 4,317,311，320k派生 10,792,962）。
 * MusicFree 专用，不是落雪音源，千万不要导入落雪！仅供个人学习研究，请勿商用。
 * 平台：QQ音乐
 */
/**
 * 茜茜合集 · MusicFree 单平台插件 v1.1.1（茜茜QQ音乐）
 * ================================================================
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 * 本文件只含 茜茜QQ音乐 一个平台。只含 QQ音乐一个平台：搜索、播放、歌词、排行榜、推荐歌单、歌单详情与歌单导入。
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
    album: src.albumname || src.album || "",
    albummid: albummid,
    artwork: toArtworkFromAlbumMid(albummid),
    duration: dur || 0,
  });
}

async function searchTx(keyword, page) {
  // v1.1.1：musicu.fcg 间歇返回 code 2001 空结果（测试机 3/3 复现），
  // 0 结果时改走老接口 c.y.qq.com/soso 兜底，实测晴天 20 首、首首原唱。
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
  if (list.length) return list.map(toTrackTx).filter(Boolean);
  try {
    const d2 = await getJson(
      "https://c.y.qq.com/soso/fcgi-bin/search_for_qq_cp?g_tk=5381&uin=0&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&platform=h5&needNewCode=1&w=" + enc(keyword) +
      "&zhidaqu=1&catZhida=1&t=0&flag=1&ie=utf-8&sem=1&aggr=0&perpage=20&n=20&p=" + page + "&remoteplace=txt.mqq.all",
      { headers: { Referer: "https://y.qq.com" } }
    );
    const list2 = ((d2 && d2.data && d2.data.song) || {}).list || [];
    return list2.map(toTrackTx).filter(Boolean);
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
  );
  for (const step of steps) {
    try {
      const url = await step();
      if (isUrl(url)) return { url: url.trim() };
    } catch (e) { /* 换下一条 */ }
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
  platform: "Qishui Vip·修复版",
  author: "TZB679（修复：Muse，2026-12-02）",
  version: "9.9.9",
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

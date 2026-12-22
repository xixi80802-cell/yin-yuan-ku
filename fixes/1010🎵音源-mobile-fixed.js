/*!
 * @name 1010🎵音源（手机版）（修复版）
 * @description 五大平台(wy/tx/kw/kg/mg)合并音源｜修复版：链路与茜茜合集 v21 手机版一致（2026-12-22 二修）
 * @version 9.9.9
 * @author Lingeng27（修复：Muse，2026-12-03；二修 2026-12-22）
 * @license MIT
 * @update 2026-12-22
 * @changelog
 *   2026-12-22 二修：旧修复版（2026-12-02/03 旧链）今日复测酷狗腿不通
 *     （桌面版酷我另有 76,766 字节大小异常），整文件链路换成茜茜合集
 *     v21 手机版已验证链路：网易星海+栖杰+bileizhen+xfabe（128k 链尾）、
 *     QQ Vkeys+巡回寺、酷我海棠主+镜像+星海+念心双链、酷狗海棠主+
 *     重试+镜像+星海、咪咕溯音（连续第七天系统繁忙，待恢复）。
 *     落雪 v1 格式、手机可用。
 */

const { EVENT_NAMES, request, on, send } = globalThis.lx

// ==================== 可调参数 ====================
const CFG = {
  reqTimeout: 10000,     // 单条链路超时(ms) —— v15 放宽到 10s，手机网络慢时不误杀
  concurrent: 3,         // v15 起调度改为错峰竞速（见 getUrl），此值仅保留兼容
  cacheTTL: 3 * 60 * 60 * 1000,  // 缓存有效期 3 小时
  cacheMax: 600,         // 缓存最大条目
  failThreshold: 3,      // 连续失败多少次后降权
  cooldown: 10 * 60 * 1000,      // 降权冷却时间 10 分钟
  enablePrecheck: true,  // 对取到的直链做可播放性预检
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

// ==================== 平台与音质 ====================
const PLATFORM_NAMES = { wy: '网易云音乐', tx: 'QQ音乐', kw: '酷我音乐', kg: '酷狗音乐', mg: '咪咕音乐' }

const PLATFORM_QUALITY = {
  wy: ['flac', '320k', '128k'],
  tx: ['flac', '320k', '128k'],
  kw: ['flac', '320k', '128k'],
  kg: ['flac', '320k', '128k'],
  mg: ['flac', '320k', '128k'],
}

const HIRES = new Set(['24bit', 'flac', 'flac24bit', 'hires', 'master', 'atmos'])

// ==================== HTTP 层 ====================
function httpGet(url, opts = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      method: opts.method || 'GET',
      timeout: opts.timeout || CFG.reqTimeout,
      headers: Object.assign({ 'User-Agent': UA }, opts.headers || {}),
    }
    if (opts.body) options.body = opts.body
    request(url, options, (err, res) => {
      if (err) return reject(new Error('请求失败:' + (err && err.message ? err.message : err)))
      const status = (res && res.statusCode) || 0
      if (status >= 400) return reject(new Error('HTTP ' + status))
      let body = res && res.body
      if (typeof body === 'string') {
        const t = body.trim()
        if (t.charAt(0) === '{' || t.charAt(0) === '[' || t.charAt(0) === '"') {
          try { body = JSON.parse(t) } catch (e) { /* 保持原始字符串 */ }
        }
      }
      resolve(body)
    })
  })
}

// ==================== 通用工具 ====================
const BAD_EXT = /\.(jpe?g|png|gif|webp|svg|ico|css|js|json|html?|txt|xml)(\?|$)/i

/** 从任意响应体中递归挑出第一个"像音频直链"的 URL */
function pickUrl(body, depth = 0) {
  if (!body || depth > 6) return null
  if (typeof body === 'string') {
    const t = body.trim()
    if (/^https?:\/\/\S+$/.test(t) && !BAD_EXT.test(t)) return t
    const m = /https?:\/\/[\w\-._~:/?#[\]@!$&'()*+,;=%]{20,800}/.exec(t)
    if (m) {
      const u = m[0].replace(/["'\\)\]}>,]+$/g, '')
      if (!BAD_EXT.test(u)) return u
    }
    return null
  }
  if (Array.isArray(body)) {
    for (const v of body) { const r = pickUrl(v, depth + 1); if (r) return r }
    return null
  }
  if (typeof body === 'object') {
    const preferred = ['url', 'musicUrl', 'music_url', 'playUrl', 'play_url', 'link', 'song_url', 'mp3', 'src', 'audio', 'download', 'data']
    for (const k of preferred) if (body[k] != null) { const r = pickUrl(body[k], depth + 1); if (r) return r }
    for (const k of Object.keys(body)) {
      if (preferred.indexOf(k) >= 0) continue
      const r = pickUrl(body[k], depth + 1)
      if (r) return r
    }
  }
  return null
}

function isLikelyAudio(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url) && url.length > 15 && !BAD_EXT.test(url)
}

/** 取字段：按候选名依次命中 */
function pickField(obj, names) {
  if (!obj) return ''
  for (const n of names) {
    if (obj[n] !== undefined && obj[n] !== null && String(obj[n]) !== '') return String(obj[n])
  }
  return ''
}

/** 各平台从 musicInfo 取歌曲 ID */
function getSongId(platform, mi, quality) {
  if (!mi) return ''
  if (platform === 'kg') {
    // 酷狗各音质 hash 不一样，存在 _types[音质].hash 里；顶层 hash/songmid 常常不是对应音质的
    const t = mi._types || mi.types || null
    if (t && typeof t === 'object') {
      const order = [quality, 'flac', '320k', '128k', 'flac24bit', 'hires']
      for (const q of order) {
        const h = t[q] && (t[q].hash || t[q].songmid || t[q].id)
        if (h) return String(h)
      }
    }
    return pickField(mi, ['hash', 'songmid', 'id', 'mhash'])
  }
  switch (platform) {
    case 'kg': return pickField(mi, ['hash', 'songmid', 'id', 'mhash'])
    case 'tx': return pickField(mi, ['songmid', 'mid', 'strMediaMid', 'id'])
    case 'kw': return pickField(mi, ['songmid', 'rid', 'id'])
    case 'mg': return pickField(mi, ['songmid', 'copyrightId', 'id'])
    default: return pickField(mi, ['songmid', 'id'])
  }
}

function getSongName(mi) { return pickField(mi, ['name', 'songName', 'title']) }
function getSinger(mi) {
  const s = pickField(mi, ['singer', 'artist', 'author'])
  if (s && s !== 'Unknown') return s
  const arr = mi && (mi.singers || mi.artists)
  if (Array.isArray(arr) && arr.length) {
    return arr.map(x => (typeof x === 'string' ? x : (x && (x.name || x.singer)) || '')).filter(Boolean).join('、')
  }
  return ''
}

/** 歌手粗匹配：用于 mg（按歌名搜索）防串歌 */
function singerHit(a, b) {
  if (!a || !b) return true
  const norm = s => String(s).replace(/[\s、,，·.。&/]/g, '').toLowerCase()
  const A = norm(a), B = norm(b)
  if (!A || !B) return true
  return A.indexOf(B) >= 0 || B.indexOf(A) >= 0
}

/** 音质选择：请求音质不存在时向下取最接近档位 */
function selectQuality(requested, list) {
  const q = String(requested || '128k').toLowerCase()
  if (list.indexOf(q) >= 0) return q
  const order = ['master', 'atmos_plus', 'atmos', 'hires', 'flac24bit', 'flac', '320k', '192k', '128k']
  const idx = order.indexOf(q)
  if (idx >= 0) {
    for (let i = idx; i < order.length; i++) if (list.indexOf(order[i]) >= 0) return order[i]
  }
  return list[list.length - 1]
}

// ==================== 音质参数映射 ====================
const WY_BR = { flac: '999000', '320k': '320000', '192k': '192000', '128k': '128000' }
const KW_BR = { flac: '2000kflac', '320k': '320kmp3', '192k': '192kmp3', '128k': '128kmp3' }
const HYW_Q = { flac: 'flac', '320k': '320k', '192k': '192k', '128k': '128k' }

const enc = v => encodeURIComponent(String(v === undefined || v === null ? '' : v))


// ==================== 咪咕派生升级（v7 新增，仅 mg 用） ====================
/** Range probe：只取前 1024 字节，判断派生地址是否为真音频，并尽量拿到总量。
 *  返回 { ok, size }；size 为 Content-Range/Content-Length 总量，拿不到为 0。 */
function probeAudio(url, wantFlac, hop) {
  hop = hop || 0
  return new Promise(resolve => {
    let settled = false
    const done = v => { if (!settled) { settled = true; resolve(v) } }
    // v15: 探活预算 3.5s -> 7s（栖杰 302+CDN 首字节实测 3.17–5.20s，旧预算误杀）
    const timer = setTimeout(() => done({ ok: false, size: 0 }), 7000)
    try {
      request(url, { method: 'GET', timeout: 6500, headers: { 'User-Agent': UA, Range: 'bytes=0-1023' } }, (err, res) => {
        clearTimeout(timer)
        if (err) return done({ ok: false, size: 0 })
        const code = (res && res.statusCode) || 0
        const headers = (res && res.headers) || {}
        const hget = k => {
          for (const key of Object.keys(headers)) {
            if (key.toLowerCase() === k.toLowerCase()) return String(headers[key])
          }
          return ''
        }
        // v15: 手动跟一跳 3xx，不依赖宿主 request 是否自动跟重定向；返回最终直链
        if (code >= 300 && code < 400 && hop < 2) {
          let loc = hget('location')
          if (loc && loc.charAt(0) === '/') {
            const m = /^(https?:\/\/[^/]+)/.exec(url)
            if (m) loc = m[1] + loc
          }
          if (loc && /^https?:\/\//.test(loc)) {
            return probeAudio(loc, wantFlac, hop + 1).then(r => done(r.ok ? { ok: true, size: r.size, finalUrl: r.finalUrl || loc } : r))
          }
          return done({ ok: false, size: 0 })
        }
        if (code >= 400) return done({ ok: false, size: 0 })
        const ct = hget('content-type')
        if (/text\//i.test(ct) || /json/i.test(ct) || /xml/i.test(ct) || /wml/i.test(ct)) return done({ ok: false, size: 0 })
        let total = 0
        const cr = hget('content-range')
        if (cr) { const m = /\/(\d+)\s*$/.exec(cr); if (m) total = parseInt(m[1], 10) || 0 }
        if (!total) { const cl = hget('content-length'); if (cl) total = parseInt(cl, 10) || 0 }
        const body = res && res.body
        let head = ''
        if (body) {
          if (typeof body === 'string') head = body.slice(0, 8)
          else if (body.length >= 4) head = String.fromCharCode(body[0], body[1], body[2], body[3])
        }
        // 咪咕派生失败返回 wap 错误页（<?xml / <wml），真音频不会以 < 或 { 开头
        if (/^\s*</.test(head) || head.charAt(0) === '{') return done({ ok: false, size: 0 })
        if (wantFlac) {
          if (head.slice(0, 4) !== 'fLaC') return done({ ok: false, size: 0 })
        } else if (head.slice(0, 3) !== 'ID3' && !(body && body.length >= 2 && body[0] === 0xFF && (body[1] & 0xE0) === 0xE0) && !/audio/i.test(ct)) {
          return done({ ok: false, size: 0 })
        }
        done({ ok: true, size: total, finalUrl: url })
      })
    } catch (e) { clearTimeout(timer); done({ ok: false, size: 0 }) }
  })
}

/** oiapi types 里对应档位的预期大小（字节），如 "10.29 MB"；拿不到返回 0 */
function mgExpectedSize(ctx, level) {
  try {
    const types = (ctx && ctx._mgTypes) || []
    for (const t of types) {
      if (t && t.level === level && typeof t.size === 'string') {
        const m = /^([\d.]+)\s*MB/i.exec(t.size.trim())
        if (m) return Math.round(parseFloat(m[1]) * 1024 * 1024)
      }
    }
  } catch (e) { /* 忽略 */ }
  return 0
}

/** 咪咕派生升级：基础 URL 是 oiapi 给的 128k 文件。
 *  320k：MP3_128_16_Stero -> MP3_320_16_Stero，probe 通过且大小与 types 预期
 *    在 0.85–1.15 之间才返回，否则回落 128k。
 *  flac：试 FLAC / FLAC_16_44_Stero 两条候选（.flac 后缀），须为真 FLAC 魔数，
 *    总量 ≥ 5,242,880 字节（能拿到总量时才执行该门槛）；都不命中则回落已验证
 *    的真 320k，再不行回落 128k。hires 请求已由 selectQuality 降为 flac。 */
async function miguUpgrade(baseUrl, ctx) {
  const q = ctx && ctx.q
  if (!baseUrl || q === '128k') return baseUrl
  const seg320 = baseUrl.replace('MP3_128_16_Stero', 'MP3_320_16_Stero')
  const ratioOk = (total, level) => {
    const exp = mgExpectedSize(ctx, level)
    if (!exp || !total) return true
    return total >= exp * 0.85 && total <= exp * 1.15
  }
  if (q === '320k') {
    if (seg320 === baseUrl) return baseUrl
    const r = await probeAudio(seg320, false)
    if (r.ok && ratioOk(r.size, 'HQ')) return seg320
    return baseUrl
  }
  if (q === 'flac') {
    const cands = [
      baseUrl.replace('MP3_128_16_Stero', 'FLAC').replace('.mp3?', '.flac?'),
      baseUrl.replace('MP3_128_16_Stero', 'FLAC_16_44_Stero').replace('.mp3?', '.flac?'),
    ]
    for (const u of cands) {
      if (u === baseUrl) continue
      const r = await probeAudio(u, true)
      if (r.ok && ratioOk(r.size, 'SQ') && (!r.size || r.size >= 5242880)) return u
    }
    if (seg320 !== baseUrl) {
      const r = await probeAudio(seg320, false)
      if (r.ok && ratioOk(r.size, 'HQ')) return seg320
    }
    return baseUrl
  }
  return baseUrl
}

// ==================== Thomas 海棠后端（v11 新增，椰子音源春·清明版移植） ====================
// musicapi.haitangw.net/music/wy_song_kw.php 与 kg_song_kw.php，2026-12-05 实测。
// 网易：320k exhigh 11/11 整曲（10,794,885）、128k standard 2/2、flac lossless 2/2（真 FLAC 35,536,923）。
// 酷狗：exhigh 约 60% 概率返回直链（其余 code 200 但 url=None“换源度0%”），故同一后端放两条
//   链路（主 + 重试）并行兜底；128k standard、flac lossless 均已实测整曲。
//   返回的是酷我 CDN 直链（换源），歌名/歌手/歌词已核对是原唱正曲。
const THOMAS_LEVEL = { '128k': 'standard', '192k': 'exhigh', '320k': 'exhigh', flac: 'lossless', flac24bit: 'lossless', hires: 'lossless', master: 'lossless' }

/** Thomas 海棠严格解析：只要 code===200 且 data.url 是有效直链；歌名对不上直接拒收防串歌 */
function thomasParse(body, ctx) {
  if (!body || (body.code !== 200 && body.code !== '200')) return null
  const d = body.data
  if (!d || typeof d.url !== 'string' || !/^https?:\/\//.test(d.url) || d.url === 'None') return null
  if (ctx && ctx.name && d.name) {
    const normName = s => String(s).toLowerCase().replace(/[(（].*?[)）]/g, '').replace(/[\s·.,\-_!！?？~～'"“”‘’]/g, '')
    const dn = normName(d.name), cn = normName(ctx.name)
    // v15: 放宽为包含匹配或歌手命中，避免歌名写法差异误拒整曲（防串歌仍靠歌手兜底）
    const nameOk = dn === cn || dn.indexOf(cn) >= 0 || cn.indexOf(dn) >= 0
    if (!nameOk && !singerHit(ctx.singer, d.artist)) return null
  }
  return d.url
}

// ==================== 星海后端（v13 新增，2026-12-13 实测） ====================
// yy.kxwa.top/lx/api/（星海 v3.2.23 自有后端，旧域名 yy/yy1.zddyr.top 已被
// 注册局封禁，2026-12-10 换新域名恢复）。令牌由服务器匿名签发
// （token.php?device_id=随机串，5 分钟有效，无需任何密钥/卡密），请求带
// X-Token 头。2026-12-13 实测整曲：网易 温柔 320k 10,794,885、flac
// 33.89MB，VIP 歌 江南/成都/修炼爱情 320k 均整曲（126.net 官方 CDN）；
// 酷我 晴天 320k 10.29MB、flac 52.83MB（本站代理）；酷狗 晴天 320k
// 10.29MB、flac 30.17MB（酷狗官方 CDN）。QQ 上游 503、咪咕 404，暂不加。
// 网易周杰伦《晴天》星海返 404（版权），海棠链在前不受影响。
// 独立运营方，与海棠无关：海棠整体停服时网易/酷狗还有这一条。
const XH_BASE = 'https://yy.kxwa.top/lx/api/'
const XH_CLIENT = 'XingHaiMusicSource/v3.2.23 (Android)'
let xhDeviceId = ''
let xhToken = ''
let xhTokenAt = 0

async function xhFetchToken() {
  if (!xhDeviceId) xhDeviceId = 'lx-online-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
  const body = await httpGet(XH_BASE + 'token.php?device_id=' + enc(xhDeviceId), {
    headers: { 'User-Agent': 'lx-music', 'X-Client': XH_CLIENT },
    timeout: 8000,
  })
  const tk = body && body.data && body.data.token
  if (typeof tk !== 'string' || !tk) throw new Error('星海令牌获取失败')
  xhToken = tk
  xhTokenAt = Date.now()
  return tk
}

async function xhGet(url) {
  if (!xhToken || Date.now() - xhTokenAt > 4 * 60 * 1000) await xhFetchToken()
  const doGet = () => httpGet(url, {
    headers: { 'User-Agent': 'lx-music', 'X-Token': xhToken, 'X-Client': XH_CLIENT },
    timeout: CFG.reqTimeout,
  })
  let body = await doGet()
  // v15: 已拿到直链就直接用，不再因 tk_mismatch 重取令牌重复请求（旧逻辑翻倍星海耗时）
  if (xhParse(body)) return body
  const auth = body && body.auth
  if (auth && (auth.tk_mismatch === true || auth.tk_error || auth.device_id === 'untrusted-token')) {
    await xhFetchToken()
    body = await doGet()
  }
  return body
}

function xhParse(body) {
  if (!body || (body.code !== 200 && body.code !== '200')) return null
  const u = body.url
  return (typeof u === 'string' && /^https?:\/\//.test(u.trim())) ? u.trim() : null
}

async function xinghaiRun(ctx) {
  const q = ctx.q
  let url
  if (ctx.platform === 'kg') {
    const topHash = pickField(ctx.mi, ['hash', 'songmid', 'id', 'mhash']) || ctx.id
    url = XH_BASE + '?source=kg&quality=' + enc(q) + '&songmid=&albumId=' + enc(ctx.albumId || '') +
      '&mainHash=' + enc(topHash) + '&hash=' + enc(ctx.id)
  } else {
    url = XH_BASE + '?source=' + ctx.platform + '&name=' + enc(ctx.name) + '&singer=' + enc(ctx.singer) +
      '&songmid=' + enc(ctx.id) + '&interval=&albumName=&quality=' + enc(q)
  }
  const body = await xhGet(url)
  const direct = xhParse(body)
  if (!isLikelyAudio(direct)) throw new Error('星海未取到直链')
  if (!(await precheck(direct))) throw new Error('星海直链不可播放')
  // v15: 星海返回的 126.net http 直链升 https，避开安卓明文拦截
  return direct.replace(/^http:\/\/((?:m\d+|iot\d+)\.music\.126\.net)/, 'https://$1')
}


// ==================== 栖杰 / bileizhen 网易后端（v14 新增，2026-12-14 实测） ====================
// 两家都是 302 跳网易官方 CDN 的重定向型接口，独立运营方，与海棠/星海无关。
// 栖杰 Meting api.qijieya.cn/meting/?server=netease&type=url&br=&id=
//   br：128/320/999（999 出真 FLAC 35,536,923）。
// bileizhen api.bileizhen.top/api/netease?id=&level=（level 同 Thomas 映射）。
// 2026-12-14 实测：温柔 320k 两家均 3/3 整曲 10,794,885、flac 真 FLAC
// 35,536,923；VIP 歌《江南》320k 整曲 10,720,697。周杰伦《晴天》网易版
// 两家均出不来（版权），海棠链在前不受影响。
// 带大小门槛：probeAudio 验魔数与总量，30 秒试听（481,115）过不了门槛，
// 上游退化时自动判失败落下一条，不会把试听当整曲播。
const WY_REDIRECT_MIN = { '128k': 1000000, '192k': 1500000, '320k': 2000000, flac: 5000000, flac24bit: 5000000, hires: 5000000, master: 5000000 }

async function wyRedirectRun(url, ctx, label) {
  const r = await probeAudio(url, ctx.q === 'flac' || ctx.q === 'flac24bit' || ctx.q === 'hires' || ctx.q === 'master')
  if (!r.ok) throw new Error(label + '未取到直链')
  const min = WY_REDIRECT_MIN[ctx.q] || 2000000
  if (r.size > 0 && r.size < min) throw new Error(label + '疑似试听片段')
  // v15: 返回探活解析出的最终 CDN 直链（手动跟重定向时），播放器无需再跳 302；
  // 126.net 的 http 直链升 https（CDN 支持，避开安卓明文拦截）
  return (r.finalUrl || url).replace(/^http:\/\/((?:m\d+|iot\d+)\.music\.126\.net)/, 'https://$1')
}

const QIJIEYA_BR = { '128k': '128', '192k': '320', '320k': '320', flac: '999', flac24bit: '999', hires: '999', master: '999' }
function qijieyaRun(ctx) {
  return wyRedirectRun('https://api.qijieya.cn/meting/?server=netease&type=url&br=' + (QIJIEYA_BR[ctx.q] || '320') + '&id=' + enc(ctx.id), ctx, '栖杰')
}
function bileizhenRun(ctx) {
  return wyRedirectRun('https://api.bileizhen.top/api/netease?id=' + enc(ctx.id) + '&level=' + (THOMAS_LEVEL[ctx.q] || 'exhigh'), ctx, 'bileizhen')
}

// ==================== xfabe 网易后端（v21 新增，2026-12-21 每周搜寻实测） ====================
// node.api.xfabe.com/api/wangyi/music?type=mp3&id={id}（忘欺音乐库 main2.lua 直连路子，
// AyanamiRei-lu/wangqi-lx-source 拆出；该源另一条腿带 X-Card-Key 卡密，不用）。
// 免密钥，302 落网易官方 CDN（jdyyaac AAC，约 96-100kbps 固定低码率）。
// 实测整曲（Range 总量 + mvhd 时长双验）：温柔 386538 总量 3,286,332 / 269.8s；
// VIP《江南》108914 总量 3,263,077 / 268.0s；《成都》186385 总量 3,506,430 / 287.9s。
// 《晴天》网易版 186016 出不来（版权，与星海/栖杰/bileizhen 同）。
// 只作 128k 档链尾兜底：wyRedirectRun 带大小门槛（128k 门槛 1MB），试听过不了。
function xfabeRun(ctx) {
  return wyRedirectRun('https://node.api.xfabe.com/api/wangyi/music?type=mp3&id=' + enc(ctx.id), ctx, 'xfabe')
}

// ==================== 念心酷我后端（v20 新增，2026-12-20/21 实测） ====================
// music.nxinxz.com/kw.php（公开接口，GET type=json）。animemusic 连续两天全灭后接替的独立运营方。
// 实测（晴天 rid 228908）：12-20 下午 6 次 3 次整曲，12-21 上午 8 次 2 次整曲、1 次 76,766 字节
// 短文件、5 次 522；lossless 真 FLAC 55,397,039。命中率间歇，只作链尾兜底。
// 必须带大小门槛：probeAudio 验魔数+总量，76KB 短文件过不了 1MB 门槛会被拒，链内两条错峰重试提高命中。
async function nianxinKwRun(ctx) {
  const body = await httpGet('https://music.nxinxz.com/kw.php?id=' + enc(ctx.id) + '&level=exhigh&type=json', {
    timeout: CFG.reqTimeout,
  })
  const u = body && body.code === 200 && body.data && typeof body.data.url === 'string' ? body.data.url.trim() : ''
  if (!/^https?:\/\//.test(u) || u.indexOf('kuwo.cn') < 0) throw new Error('念心未取到直链')
  const r = await probeAudio(u, false)
  if (!r.ok) throw new Error('念心直链不可播放')
  if (r.size > 0 && r.size < 1000000) throw new Error('念心疑似短片')
  return r.finalUrl || u
}

// ==================== 链路定义 ====================
// 每条链路：{ name, build(ctx) -> url, parse(body, ctx) -> url|null, headers?, direct? }
// 顺序即优先级；实测通过率高的排前面。direct=true 的见 runLink 说明。
const CHAIN = {
  wy: [
    // v20: Thomas 海棠网易双域名已删除（2026-12-21 wy_song_kw.php
    // 三轮复查均为 nginx 404：首测、约 30 分钟后复查、终查均 404，
    // 换歌/换音质/http 均 404；同站 kw/kg 路由正常，故障只在网易
    // 路由。网易现星海/栖杰/bileizhen 三家独立运营方整曲接住；
    // 《晴天》186016 版权缺口三家今日均出不来。若海棠网易日后
    // 实测恢复整曲，可再加回链首。）
    {
      // v13: 星海独立后端兜底（2026-12-13 实测 VIP 整曲，见星海模块注释）
      name: '星海网易',
      run: xinghaiRun,
    },
    {
      // v14: 栖杰 Meting 独立后端兜底（2026-12-14 实测 VIP 整曲，带大小门槛）
      name: '栖杰网易',
      run: qijieyaRun,
    },
    {
      // v14: bileizhen 独立后端兜底（2026-12-14 实测 VIP 整曲，带大小门槛）
      name: 'bileizhen网易',
      run: bileizhenRun,
    },
    {
      // v21: xfabe 独立后端兜底（2026-12-21 每周搜寻实测整曲含 VIP，
      // 固定约 96-100kbps AAC，只作 128k 档链尾，带大小门槛）
      name: 'xfabe网易',
      onlyQuality: ['128k'],
      run: xfabeRun,
    },
  ],
  tx: [
    {
      // v17: Vkeys 前置（巡回寺 522 连续三天晨间出现，Vkeys 全日稳定；
      // 2026-12-15 实测 q8 320k mp3 10,792,943 整曲）。onlyQuality 放宽
      // 到 128k：tang 删除后 128k 原只剩巡回寺一条，128k 请求回 320k
      // 整曲属升级，128k 不再单点依赖巡回寺。
      name: '落月v3-320k',
      onlyQuality: ['320k', '128k'],
      build: c => `https://api.vkeys.cn/music/tencent/song/link?mid=${enc(c.id)}&quality=8`,
      parse: b => {
        if (b && b.code === 0 && b.data && typeof b.data.url === 'string' && /^https?:\/\//.test(b.data.url)) return b.data.url
        return pickUrl(b)
      },
    },
    {
      name: 'Vkeys无损',
      build: c => `https://api.vkeys.cn/music/tencent/song/link?mid=${enc(c.id)}`,
      parse: b => pickUrl(b),
      hiresOnly: true,
    },
    {
      // v17: 巡回寺降为兜底（独立运营方保留；2026-12-15 第一遍 522
      // 0/3、11:01 恢复 3/3，C600 m4a 整曲 6,519,764）
      name: '巡回寺QQ',
      build: c => `https://api.xunhuisi.store/API/QQMusic/Song.php?mid=${enc(c.id)}&type=json`,
      parse: b => (b && typeof b === 'object' && typeof b.music_url === 'string' && /^https?:\/\//.test(b.music_url.trim())) ? b.music_url.trim() : pickUrl(b),
    },
    // v17: tangQQ 已删除（tang.api.s01s.cn 2026-12-14 9/9、12-15 5/5
    // 空回复，连续两天全灭；其 sq/hq/standard 档位由 Vkeys 无损/q8
    // 与巡回寺覆盖，见 v17 changelog）
  ],
  kw: [
    {
      name: '海棠酷我',
      direct: true,
      build: c => `https://musicapi.haitangw.net/music/kw.php?type=mp3&id=${enc(c.id)}&level=exhigh`,
    },
    {
      // v12: 海棠镜像域名兜底（2026-12-11 实测 302 落酷我 CDN 整曲）
      name: '海棠酷我·镜像',
      direct: true,
      build: c => `https://music.haitangw.cc/music/kw.php?type=mp3&id=${enc(c.id)}&level=exhigh`,
    },
    {
      // v13: 星海独立后端兜底（2026-12-13 实测晴天 320k/flac 整曲）
      name: '星海酷我',
      run: xinghaiRun,
    },
    {
      // v20: 念心独立后端兜底（animemusic 连续两天全灭已删；念心间歇命中、带大小门槛拒短文件）
      name: '念心酷我',
      run: nianxinKwRun,
    },
    {
      name: '念心酷我·重试',
      run: nianxinKwRun,
    },  ],
  kg: [
    {
      name: 'Thomas酷狗',
      build: c => `https://musicapi.haitangw.net/music/kg_song_kw.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: thomasParse,
    },
    {
      name: 'Thomas酷狗·重试',
      build: c => `https://musicapi.haitangw.net/music/kg_song_kw.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: thomasParse,
    },
    {
      // v12: 海棠镜像域名兜底（2026-12-11 实测晴天整曲 10.29MB）
      name: 'Thomas酷狗·镜像',
      build: c => `https://music.haitangw.cc/music/kg_song_kw.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: thomasParse,
    },
    {
      // v13: 星海独立后端兜底（2026-12-13 实测晴天 320k/flac 整曲，酷狗官方 CDN）
      name: '星海酷狗',
      run: xinghaiRun,
    },  ],
  mg: [
    {
      name: '溯音咪咕',
      build: c => `https://oiapi.net/api/MiGu_Music?msg=${enc(c.name)}&n=1&type=json`,
      parse: (b, c) => {
        const d = b && b.data
        if (!d) return pickUrl(b)
        if (c && Array.isArray(d.types)) c._mgTypes = d.types // v7：存各档真实大小，供派生升级比对
        const got = pickField(d, ['singer', 'singers', 'artist'])
        if (!singerHit(got, c.singer)) return null
        return pickField(d, ['url', 'musicUrl', 'playUrl']) || pickUrl(d)
      },
      upgrade: (u, c) => miguUpgrade(u, c), // v7：320k/flac 派生升级
    },
    {
      name: '溯音咪咕(歌手)',
      build: c => `https://oiapi.net/api/MiGu_Music?msg=${enc(c.name + ' ' + c.singer)}&n=1&type=json`,
      parse: (b, c) => {
        const d = b && b.data
        if (!d) return pickUrl(b)
        if (c && Array.isArray(d.types)) c._mgTypes = d.types // v7：存各档真实大小，供派生升级比对
        return pickField(d, ['url', 'musicUrl', 'playUrl']) || pickUrl(d)
      },
      upgrade: (u, c) => miguUpgrade(u, c), // v7：320k/flac 派生升级
    },
  ],
}

// ==================== 链路健康度 ====================
const health = Object.create(null)   // name -> { fail:number, until:number }
function isCooling(name) {
  const h = health[name]
  if (!h) return false
  return h.fail >= CFG.failThreshold && Date.now() < h.until
}
function markOk(name) { if (health[name]) health[name].fail = 0 }
function markFail(name) {
  const h = health[name] || (health[name] = { fail: 0, until: 0 })
  h.fail += 1
  if (h.fail >= CFG.failThreshold) h.until = Date.now() + CFG.cooldown
}

// ==================== 缓存 ====================
const cache = new Map()
function cacheGet(key) {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() - hit.t > CFG.cacheTTL) { cache.delete(key); return null }
  return hit.url
}
function cacheSet(key, url) {
  cache.set(key, { url, t: Date.now() })
  if (cache.size > CFG.cacheMax) {
    const first = cache.keys().next().value
    cache.delete(first)
  }
}

// ==================== 可播放性预检 ====================
function precheck(url, strictErr) {
  if (!CFG.enablePrecheck) return Promise.resolve(true)
  return new Promise(resolve => {
    let settled = false
    const done = v => { if (!settled) { settled = true; resolve(v) } }
    const timer = setTimeout(() => done(true), 4000) // 预检超时视为可用，不阻塞
    try {
      request(url, { method: 'GET', timeout: 3500, headers: { 'User-Agent': UA, Range: 'bytes=0-511' } }, (err, res) => {
        clearTimeout(timer)
        // v12: direct 链路（php 直出）请求出错=主机不可达，判失败走镜像兜底；
        // 解析出的 CDN 直链出错仍放行（CDN 可能拒 Range 但能播）。
        if (err) return done(!strictErr)
        const code = (res && res.statusCode) || 0
        if (code === 0) return done(!strictErr)
        // v15: 只对确凿死链判失败；403/416 等 Range 拒绝时播放器仍可能播，不误杀
        if (code === 404 || code === 410 || code >= 500) return done(false)
        const body = res && res.body
        if (typeof body === 'string' && (/^\s*<(!doctype|html)/i.test(body) || /^\s*\{/.test(body))) return done(false)
        done(true)
      })
    } catch (e) { clearTimeout(timer); done(true) }
  })
}

// ==================== 单链路执行 ====================
async function runLink(link, ctx) {
  if (link.run) return link.run(ctx)
  const url = link.build(ctx)
  if (link.direct) {
    // 直链模式：build 出的 URL 本身就是音频地址（如念心/海棠 php），
    // 不先请求解析，直接 Range 预检，通过就返回
    if (!isLikelyAudio(url)) throw new Error('直链格式不对')
    if (!(await precheck(url, true))) throw new Error('直链不可播放')
    return url
  }
  // opts 可选：{ method, body, headers } —— 供 POST form 类链路使用；
  // 未声明时 method 回退 GET，行为与旧版一致。
  const o = (typeof link.opts === 'function' ? link.opts(ctx) : link.opts) || {}
  const body = await httpGet(url, {
    method: o.method,
    body: o.body,
    headers: Object.assign({}, link.headers || {}, o.headers || {}),
    timeout: CFG.reqTimeout,
  })
  const direct = link.parse ? await link.parse(body, ctx) : pickUrl(body)
  if (!isLikelyAudio(direct)) throw new Error('未取到直链')
  let finalUrl = direct
  if (link.upgrade) { // v7：咪咕派生升级（仅 mg 链路带 upgrade）；失败则保留原直链
    try {
      const up = await link.upgrade(direct, ctx)
      if (isLikelyAudio(up)) finalUrl = up
    } catch (e) { /* 升级失败不阻塞，回落原直链 */ }
  }
  if (!link.skipPrecheck && !(await precheck(finalUrl))) throw new Error('直链不可播放')
  return finalUrl
}

// ==================== 调度：优先级错峰竞速（v15） ====================
// v15: 旧调度 allSettled 等首批链全部落定才返回已成功的结果，慢链（星海
// 令牌流程/超时链）把单曲耗时拖到 19 秒级，手机端报“调用接口失败”。
// 改为按优先级错峰启动、任一链成功立即返回；未落定的慢链不阻塞，
// 其后续成败不计入降权。全部失败才抛错（总时限 25 秒兜底）。
async function getUrl(platform, musicInfo, requestedQuality) {
  const qualitys = PLATFORM_QUALITY[platform]
  if (!qualitys) throw new Error('不支持的平台: ' + platform)
  const q = selectQuality(requestedQuality, qualitys)
  const id = getSongId(platform, musicInfo, q)
  const name = getSongName(musicInfo)
  const singer = getSinger(musicInfo)
  if (!id && platform !== 'mg') throw new Error('缺少歌曲 ID')
  if (!name && platform === 'mg') throw new Error('缺少歌曲名')

  const ctx = { id, name, singer, q, platform, mi: musicInfo, albumId: pickField(musicInfo, ['albumId', 'album_id', 'AlbumID']), hires: HIRES.has(String(requestedQuality || '').toLowerCase()) }

  const ck = platform + ':' + id + ':' + q
  const cached = cacheGet(ck)
  if (cached) return cached

  let links = (CHAIN[platform] || []).filter(l => !isCooling(l.name) && (!l.onlyQuality || l.onlyQuality.indexOf(q) >= 0))
  // 高音质请求时把 hiresOnly 链路提前
  if (ctx.hires) {
    links = links.filter(l => l.hiresOnly).concat(links.filter(l => !l.hiresOnly))
  } else {
    links = links.filter(l => !l.hiresOnly) // 非高音质不浪费请求在纯无损链路上
  }
  if (!links.length) links = (CHAIN[platform] || []).slice()

  const errors = []
  const raceLinks = (raceList, raceCtx) => new Promise(resolve => {
    let settled = false
    let remaining = raceList.length
    const finish = u => { if (!settled) { settled = true; clearTimeout(deadline); resolve(u) } }
    const deadline = setTimeout(() => finish(null), 25000)
    raceList.forEach((l, i) => {
      // v15: 前三条快启动，靠后兜底链（如 bileizhen 连接不稳）延迟启动，
      // 只在前排慢/挂时才有机会胜出，避免不稳链抢先返回
      const stagger = i < 3 ? i * 300 : 900 + (i - 2) * 1200
      setTimeout(() => {
        if (settled) return
        runLink(l, raceCtx).then(u => {
          if (settled) return
          markOk(l.name)
          finish(u)
        }).catch(e => {
          if (settled) return
          markFail(l.name)
          errors.push(l.name + ':' + ((e && e.message) || '失败'))
          remaining--
          if (!remaining) finish(null)
        })
      }, stagger)
    })
  })
  const winner = await raceLinks(links, ctx)
  if (winner) { cacheSet(ck, winner); return winner }
  // v21: 降级重试——请求档位全灭时，用只服务 128k 的链尾腿（如 xfabe
  // 固定低码率整曲）以 128k 档再试一次：整曲低码率胜过完全播不了。
  // 只在首轮全灭后触发，不影响正常档位的优先级与音质。
  if (q !== '128k') {
    const lowLinks = (CHAIN[platform] || []).filter(l => l.onlyQuality && l.onlyQuality.indexOf('128k') >= 0 && l.onlyQuality.indexOf(q) < 0)
    if (lowLinks.length) {
      const ctx128 = Object.assign({}, ctx, { q: '128k' })
      const w2 = await raceLinks(lowLinks, ctx128)
      if (w2) { cacheSet(ck, w2); return w2 }
    }
  }
  throw new Error('全部链路失败 → ' + errors.join(' | '))
}


// ==================== 网易源侧搜索 (v16) ====================
// LX-X 改版协议支持源侧 search 动作（本地源“非常刀 v5”“幻音 v3”均有实现）：
// inited 里 wy actions 声明 'search' 后，宿主网易搜索改走源侧，绕开宿主内置
// 搜索调官方接口重试耗尽报 “try max num” 的问题。
// 主链：网易官方 cloudsearch/pc POST 直连（失败重试一次）；兜底：溯音 oiapi。
function fmtInterval(ms) {
  const s = Math.round((Number(ms) || 0) / 1000)
  const m = Math.floor(s / 60), ss = s % 60
  return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss
}
function wySearchItem(id, name, singer, albumName, albumId, pic, dt) {
  id = String(id)
  return {
    name: name || '', singer: singer || '', albumName: albumName || '',
    albumId: albumId ? String(albumId) : '', id, songmid: id, source: 'wy',
    interval: fmtInterval(dt), img: pic || '',
    meta: { picture: pic || '', wy: { id, url_id: id, lyric_id: id } },
  }
}
async function wySearchOfficial(keyword, limit, page) {
  const offset = (page - 1) * limit
  const data = await httpGet('https://music.163.com/api/cloudsearch/pc', {
    method: 'POST', timeout: 10000,
    headers: { Referer: 'https://music.163.com', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 's=' + enc(keyword) + '&type=1&limit=' + limit + '&offset=' + offset,
  })
  const songs = data && data.result && data.result.songs
  if (!Array.isArray(songs) || !songs.length) throw new Error('官方搜索无结果')
  return songs.map(s => wySearchItem(s.id, s.name,
    (s.ar || []).map(a => a && a.name).filter(Boolean).join('、'),
    s.al && s.al.name, s.al && s.al.id, s.al && s.al.picUrl, s.dt))
}
async function wySearchOiapi(keyword, limit) {
  const data = await httpGet('https://oiapi.net/api/Music_163?name=' + enc(keyword), { timeout: 10000 })
  const items = data && data.data && data.data.items
  if (!Array.isArray(items) || !items.length) throw new Error('溯音搜索无结果')
  return items.slice(0, limit).map(s => wySearchItem(s.id, s.name,
    (s.singers || []).map(a => a && a.name).filter(Boolean).join('、'), '', '', s.picurl, 0))
}
async function searchWy(info) {
  const keyword = String((info && info.keyword) || '').trim()
  if (!keyword) throw new Error('需要搜索关键词')
  const limit = Math.min(Math.max(Number(info && info.limit) || 30, 1), 50)
  const page = Math.max(Number(info && info.page) || 1, 1)
  const errors = []
  try { return await wySearchOfficial(keyword, limit, page) } catch (e) { errors.push('官方:' + ((e && e.message) || e)) }
  try { return await wySearchOfficial(keyword, limit, page) } catch (e) { errors.push('官方重试:' + ((e && e.message) || e)) }
  try { return await wySearchOiapi(keyword, limit) } catch (e) { errors.push('溯音:' + ((e && e.message) || e)) }
  throw new Error('网易搜索失败 → ' + errors.join(' | '))
}

// ==================== 注册 ====================
const sourceConfig = {}
Object.keys(PLATFORM_QUALITY).forEach(p => {
  sourceConfig[p] = {
    name: PLATFORM_NAMES[p],
    type: 'music',
    actions: p === 'wy' ? ['musicUrl', 'search'] : ['musicUrl'],
    qualitys: PLATFORM_QUALITY[p],
  }
})

on(EVENT_NAMES.request, ({ action, source, info }) => {
  if (action === 'search') {
    if (source !== 'wy') return Promise.reject(new Error('该平台不支持源侧搜索'))
    return searchWy(info)
  }
  if (action !== 'musicUrl') return Promise.reject(new Error('action not support'))
  if (!sourceConfig[source]) return Promise.reject(new Error('source not support'))
  const musicInfo = info && info.musicInfo
  if (!musicInfo) return Promise.reject(new Error('请求参数不完整'))
  return getUrl(source, musicInfo, (info && info.type) || '128k')
})

send(EVENT_NAMES.inited, { openDevTools: false, sources: sourceConfig })

console.log('茜茜合集音源 v21.0.0 手机版已加载 —— 平台: wy/tx/kw/kg/mg')

/*!
 * @name netease（修复版）
 * @description 五大平台(wy/tx/kw/kg/mg)合并音源｜修复版：链路与茜茜合集 v13 手机版一致（2026-12-14 修复）
 * @version 9.9.9
 * @author Muse for 茜茜 (based on 1010 / Lincoln, MIT)（修复：Muse，2026-12-02；二修 2026-12-14）
 * @license MIT
 * @update 2026-12-14
 * @changelog
 *   2026-12-14 二修：旧修复版酷狗链只剩星海旧域名（yy/yy1.zddyr.top，
 *     已被注册局封禁），2026-12-14 实测酷狗取链全部超时；网易/酷我/QQ/咪咕
 *     当日仍整曲。整文件链路换成茜茜合集 v13 手机版已验证链路：网易 Thomas
 *     海棠主+镜像+星海 yy.kxwa.top、酷我海棠主+镜像+星海、酷狗 Thomas 海棠
 *     主+重试+镜像+星海、QQ 巡回寺→Vkeys→tang、咪咕溯音；删除 GD 与星海
 *     旧域名死链。落雪 v1 格式、手机可用，version 9.9.9 不变。
 */

const { EVENT_NAMES, request, on, send } = globalThis.lx

// ==================== 可调参数 ====================
const CFG = {
  reqTimeout: 8000,      // 单条链路超时(ms) —— v9.3 硬编码 2000 过短，易误杀慢链路
  concurrent: 3,         // 首批并发链路数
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
function probeAudio(url, wantFlac) {
  return new Promise(resolve => {
    let settled = false
    const done = v => { if (!settled) { settled = true; resolve(v) } }
    const timer = setTimeout(() => done({ ok: false, size: 0 }), 3500)
    try {
      request(url, { method: 'GET', timeout: 3000, headers: { 'User-Agent': UA, Range: 'bytes=0-1023' } }, (err, res) => {
        clearTimeout(timer)
        if (err) return done({ ok: false, size: 0 })
        const code = (res && res.statusCode) || 0
        if (code >= 400) return done({ ok: false, size: 0 })
        const headers = (res && res.headers) || {}
        const hget = k => {
          for (const key of Object.keys(headers)) {
            if (key.toLowerCase() === k.toLowerCase()) return String(headers[key])
          }
          return ''
        }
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
        done({ ok: true, size: total })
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
    if (normName(d.name) !== normName(ctx.name)) return null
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
    timeout: 6000,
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
  return direct
}

// ==================== 链路定义 ====================
// 每条链路：{ name, build(ctx) -> url, parse(body, ctx) -> url|null, headers?, direct? }
// 顺序即优先级；实测通过率高的排前面。direct=true 的见 runLink 说明。
const CHAIN = {
  wy: [
    {
      name: 'Thomas网易',
      build: c => `https://musicapi.haitangw.net/music/wy_song_kw.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: thomasParse,
    },
    {
      // v12: 海棠镜像域名兜底（同运营方，主域名挂了切这个；2026-12-11 实测整曲）
      name: 'Thomas网易·镜像',
      build: c => `https://music.haitangw.cc/music/wy_song_kw.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: thomasParse,
    },
    {
      // v13: 星海独立后端兜底（2026-12-13 实测 VIP 整曲，见星海模块注释）
      name: '星海网易',
      run: xinghaiRun,
    },
  ],
  tx: [
    {
      name: '巡回寺QQ',
      build: c => `https://api.xunhuisi.store/API/QQMusic/Song.php?mid=${enc(c.id)}&type=json`,
      parse: b => (b && typeof b === 'object' && typeof b.music_url === 'string' && /^https?:\/\//.test(b.music_url.trim())) ? b.music_url.trim() : pickUrl(b),
    },
    {
      name: '落月v3-320k',
      onlyQuality: ['320k'],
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
      // v12: tang QQ 后端（星尘源比对发现，2026-12-11 实测：sq 真 FLAC
      // 55,397,039、hq m4a 整曲 6,519,764、standard 3,283,546，官方 CDN）
      name: 'tangQQ',
      build: c => `https://tang.api.s01s.cn/music_open_api.php?mid=${enc(c.id)}`,
      parse: (b, c) => {
        if (!b || typeof b !== 'object') return null
        const field = { flac: 'song_play_url_sq', '320k': 'song_play_url_hq', '128k': 'song_play_url_standard' }[c.q] || 'song_play_url_hq'
        const u = b[field] || b.song_play_url_hq || b.song_play_url
        return (typeof u === 'string' && /^https?:\/\//.test(u.trim())) ? u.trim() : null
      },
    },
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
        if (code === 0 || code >= 400) return done(false)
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

// ==================== 调度：优先级并发 + 串行兜底 ====================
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
  const batch = links.slice(0, CFG.concurrent)
  if (batch.length) {
    const results = await Promise.allSettled(batch.map(l =>
      runLink(l, ctx).then(u => { markOk(l.name); return { link: l, url: u } })
    ))
    // 严格按数组顺序取首个成功者，尊重链路优先级
    for (let i = 0; i < results.length; i++) {
      const r = results[i]
      if (r.status === 'fulfilled') { cacheSet(ck, r.value.url); return r.value.url }
      markFail(batch[i].name)
      errors.push(batch[i].name + ':' + ((r.reason && r.reason.message) || '失败'))
    }
  }
  // 串行兜底剩余链路
  for (const l of links.slice(CFG.concurrent)) {
    try {
      const u = await runLink(l, ctx)
      markOk(l.name)
      cacheSet(ck, u)
      return u
    } catch (e) {
      markFail(l.name)
      errors.push(l.name + ':' + (e.message || '失败'))
    }
  }
  throw new Error('全部链路失败 → ' + errors.join(' | '))
}

// ==================== 注册 ====================
const sourceConfig = {}
Object.keys(PLATFORM_QUALITY).forEach(p => {
  sourceConfig[p] = {
    name: PLATFORM_NAMES[p],
    type: 'music',
    actions: ['musicUrl'],
    qualitys: PLATFORM_QUALITY[p],
  }
})

on(EVENT_NAMES.request, ({ action, source, info }) => {
  if (action !== 'musicUrl') return Promise.reject(new Error('action not support'))
  if (!sourceConfig[source]) return Promise.reject(new Error('source not support'))
  const musicInfo = info && info.musicInfo
  if (!musicInfo) return Promise.reject(new Error('请求参数不完整'))
  return getUrl(source, musicInfo, (info && info.type) || '128k')
})

send(EVENT_NAMES.inited, { openDevTools: false, sources: sourceConfig })

console.log('茜茜合集音源 v13.0.0 手机版已加载 —— 平台: wy/tx/kw/kg/mg')

/*!
 * @name 茜茜合集音源
 * @description 五大平台(wy/tx/kw/kg/mg)合并音源｜以 1010音源 v1.2.0 为骨架，2026-11-30 实测整理
 * @version 21.0.0
 * @author Muse for 茜茜 (based on 1010 / Lincoln, MIT)
 * @license MIT
 * @update 2026-12-21
 * @changelog
 *   v21.0.0 (2026-12-21) 每周新后端搜寻：网易 128k 档链尾加 xfabe
 *     独立后端（node.api.xfabe.com，忘欺音乐库 main2.lua 直连路子，
 *     AyanamiRei-lu/wangqi-lx-source 拆出）。免密钥：GET
 *     /api/wangyi/music?type=mp3&id={id}，302 落网易官方 CDN。
 *     实测整曲（Range 总量+mvhd 时长双验）：温柔 386538 总量
 *     3,286,332、时长 269.8s；VIP 歌《江南》108914 总量 3,263,077、
 *     时长 268.0s；《成都》186385 总量 3,506,430、时长 287.9s，
 *     均为整曲（约 96-100kbps AAC，固定低码率）。周杰伦《晴天》
 *     网易版 186016 出不来（版权，与星海/栖杰/bileizhen 同）。
 *     只作 128k 档链尾兜底（onlyQuality 128k），带大小门槛
 *     （wyRedirectRun，128k 门槛 1MB，试听 481,115 过不了）。
 *     网易现四家独立运营方：星海/栖杰/bileizhen（全档）+ xfabe
 *     （128k 档）。海棠网易路由 v20 已删（nginx 404），186016
 *     版权缺口仍在，海棠若恢复整曲再加回链首。
 *     本轮搜寻其余结论：pdone 新增豆包音源（ikun 需卡密、其余
 *     已知/已死）；fish 1.10.0 咪咕靠跨平台切 QQ 巡回寺兜底、
 *     酷我靠 nmobi（本机 407 地区限制）+溯音酷我（410 死链），
 *     无新后端；拾光（椰子新版）咪咕官方腿本机仍不出链；
 *     hebjiunge 咪咕插件搜索走 pd.musicapp（本机无结果，同官方
 *     直连 v2 的 IP 受限形态），无法验整曲不采用；qjqq 返回
 *     url=None、kangqi 超时、yutang 500、apibyte/ygking/
 *     xinghai-backend/qs 断连、vsaa 汽水 404、duanx 连不上；
 *     yuafeng/cyapi/317ak/nki/云萌阁/残像等需内嵌他人密钥跳过。
 *     咪咕仍只有溯音一家（连续第六天繁忙），暂时修不了。
 *     MusicFree 同步 v1.1.14（xfabe 网易 128k 步 + 删酷我
 *     animemusic 步，animemusic 连续第二天全灭；长青今日恢复
 *     2/3 整曲保留）。
 *   v20.0.0 (2026-12-21) 每日复测：酷我链尾换念心双链，海棠网易删链，咪咕仍修不了。
 *     背景一（酷我）：animemusic 2026-12-20 首日全灭（0/7，502+超时），
 *     2026-12-21 插件同款 JSON 探针连续第二天全灭（6/6 空回复、
 *     根域名亦空回复），判死链删除。链尾改念心双链（music.nxinxz.com
 *     kw.php，独立运营方）：12-20 下午 6 次 3 次整曲，12-21 上午
 *     8 次 2 次 320k 整曲 10,792,943、1 次 76,766 字节短文件（被
 *     1MB 大小门槛拒）、5 次 522；lossless 直测真 FLAC 55,397,039。
 *     念心命中率间歇，只作链尾兜底（海棠+星海在前）；两条错峰重试
 *     提高命中。酷我现海棠（主+镜像同运营方）+星海+念心三家。
 *     背景二（网易）：海棠 wy_song_kw.php 双域名 2026-12-21 三轮
 *     复查均为 nginx 404（首测约 10:58、约 30 分钟后复查、终查；
 *     温柔/江南、exhigh/standard、https/http 均 404；同站 kw/kg
 *     路由正常），与 12-13~15 晨间 JSON 404 自恢复、12-16 JSON 404
 *     全天判死均不同形态，属路由文件级故障。按三轮未恢复删链：
 *     网易现星海+栖杰+bileizhen 三家独立运营方（温柔/江南整曲
 *     已验；周杰伦《晴天》186016 版权缺口今日三家均出不来——星海
 *     502、栖杰空回、bileizhen 404，与 v18 期同，海棠网易若日后
 *     实测恢复整曲再加回链首）。海棠 kw/kg 路由正常，相关链保留。
 *     咪咕：溯音连续第六天 code -2“系统繁忙”（12-16~21）；官方
 *     直连修正版 v2 今日重跑仍 FAILED（5.0.1 搜索 code 000000
 *     结果 0、resourceinfo 三 host 无 item、未到 listenSong）；
 *     替代全灭（XCVTS 502、海棠 mg 空回、栖杰空回、星海 502/404）。
 *     官方候选未实测整曲，不发布；咪咕维持溯音链待恢复，暂时
 *     修不了，同歌切其他四平台可听。
 *     其余平台今日结论：QQ Vkeys 双链整曲（q8 10,792,943、无损
 *     186,980,254），巡回寺首测即整曲 6,519,764（连续第四天
 *     首测通）；酷狗 Thomas 主域名 5/6 整曲、镜像 0/6，星海整曲；
 *     网易源侧搜索官方+溯音兜底均返回 386538、search→musicUrl
 *     整曲。
 *   v19.0.0 (2026-12-17) 每日复测：海棠网易恢复加回链首，咪咕仍修不了。
 *     背景：2026-12-17 10:56 复测，海棠 wy_song_kw.php 双域名已恢复
 *     整曲（温柔 10,794,885、江南 VIP 10,720,697；双域名两首共
 *     12 次请求 9 次整曲，其余 3 次为连接断开、无一次 404，
 *     12-16 的路由级 404 已消失）。按预定规则把 Thomas 网易主+镜像
 *     加回网易链首，网易恢复四家运营方：海棠（主+镜像同运营方）+
 *     星海 + 栖杰 + bileizhen；调度为错峰竞速，海棠晨间若再 404
 *     会快速失败由后三家接住（封海棠模拟已验）。
 *     咪咕：溯音连续第二天 code -2“系统繁忙”；晨间备好的官方
 *     直连候选今日实测失败——官方 search_all.do 双域名带移动端
 *     请求头仍返回空结果（code 000000 但无歌曲数据，疑测试出口
 *     IP 被咪咕限制，XCVTS 同日报同因 502），listen-url 直查
 *     晴天 copyrightId 回“歌曲下线”；替代后端复测全灭（海棠 mg
 *     空回、栖杰 Meting 咪咕空回、星海咪咕上游 404、GD 不支持）。
 *     官方候选链未实测整曲，不发布；咪咕维持溯音链待恢复，
 *     暂时修不了。
 *     其余平台今日结论：QQ Vkeys 双链整曲（q8 10,792,943、无损
 *     186,980,254），巡回寺晨间 522、11:47 终查间歇恢复 1/3 整曲（保留兜底，Vkeys
 *     接住）；酷我四链整曲（海棠主链首测连接断开、复查 3/3
 *     整曲）；酷狗星海整曲，Thomas 酷狗今日命中率低（复查 6 次
 *     1 次整曲，余“换源度0%”，属已知抖动，星海接住）；网易
 *     源侧搜索官方+溯音兜底均返回 386538。
 *   v18.0.0 (2026-12-16) 每日复测修网易：删海棠网易死路由。
 *     背景：海棠 wy_song_kw.php 双域名（musicapi.haitangw.net +
 *     music.haitangw.cc）今日全天 404“歌曲不存在”：10:56 首测、
 *     约 30 分钟后复查、11:46 终查三轮均 404，换 standard/lossless
 *     音质、换歌（386001）同 404，属路由级故障非单曲问题；此前
 *     12-13/14/15 三天晨间 404 均在 11:01–11:31 自恢复，今日
 *     未恢复，按晨间故障规矩复查确认后判死链删除。海棠 kw/kg
 *     路由同日正常（kw 镜像复查整曲、kg 主链出整曲），故障只在
 *     网易路由，kw/kg 海棠链保留。网易现三家独立运营方：星海
 *     yy.kxwa.top、栖杰 api.qijieya.cn、bileizhen api.bileizhen.top，
 *     今日 320k 均整曲 10,794,885；网易源侧搜索官方 cloudsearch +
 *     溯音兜底均返回 386538，未受影响。
 *     其余平台今日结论：QQ Vkeys 双链整曲、巡回寺间歇 522 后
 *     11:46 出 200 解析成功（保留兜底）；酷我四链全整曲；酷狗
 *     星海整曲 + Thomas 主链出整曲；咪咕溯音全天 code -2“系统
 *     繁忙”，替代后端逐条实测全灭（XCVTS 502、海棠 mg 空回、
 *     GD 不支持、栖杰 Meting 咪咕空回、星海咪咕上游 404），
 *     咪咕暂时修不了，溯音链保留待其上游恢复，明日复测再看。
 *   v17.0.0 (2026-12-15) 每日复测修 QQ：删死链 tang、Vkeys 前置。
 *     背景：tang（tang.api.s01s.cn）12-14 全天空回复（9/9）、12-15
 *     复测 5/5 仍空回复且根路径同样空回复（TLS 正常、发请求后对端
 *     关闭），连续两天全灭，按 12-14 预案删链。tang 原承担的档位
 *     由在链后端覆盖：无损档 Vkeys 默认档真 FLAC 186,980,254（比
 *     tang sq 55,397,039 更大）、320k 档 Vkeys quality=8 出 320k
 *     mp3 10,792,943、128k 档原只剩巡回寺+tang 两条，tang 删除后
 *     把落月v3（Vkeys q8）放宽到 128k（128k 请求回 320k 整曲，
 *     属升级不降级），128k 不再单点依赖巡回寺。
 *     顺序调整：Vkeys 两条前置、巡回寺降为兜底（巡回寺 522 已
 *     连续三天晨间出现：12-13 间歇、12-14 晨间、12-15 第一遍
 *     0/3 后 11:01 恢复 3/3；Vkeys 全日稳定）。QQ 现两家独立
 *     运营方：Vkeys（api.vkeys.cn）+ 巡回寺（api.xunhuisi.store）。
 *     第三家候选今日复核：星海 tx 上游仍 503（code 502），审计
 *     清单其余 QQ 后端（ikunshare 空回、ChKSz 需密钥、Huibq 503、
 *     长青错文件已删）均不可用，未找到可补的第三家，留待周一
 *     新后端搜寻再找。
 *     其余四平台链路未动。12-15 复测其余结论：网易海棠 wy 路由
 *     第三天晨间 404 后自恢复（11:01 双域名三档+《晴天》186016
 *     全通，故障窗口内星海/栖杰/bileizhen 整曲接住）；酷狗 Thomas
 *     exhigh 3/8（约 38%，星海酷狗整曲兜底）；bileizhen 主机仍
 *     间歇空回复但跟随取链整曲（链尾保留）；网易源侧搜索官方+
 *     溯音兜底均返回 386538。
 *   v16.0.0 (2026-12-14) 网易加源侧搜索，修“搜索接口调用失败: try max num”。
 *     根因：v15 只声明 musicUrl，搜索走 LX-X 内置网易搜索调官方接口，
 *     其重试耗尽即报 try max num，取链还没轮到就 FAIL（其余四平台 OK）。
 *     LX-X 改版协议支持源侧 search 动作（非常刀 v5/幻音 v3 均有实现），
 *     v16 给 wy 声明 search：官方 cloudsearch/pc POST 直连+重试，溯音兜底，
 *     结果带 songmid/meta.wy.id 直接喂 v15 取链链。
 *   v16.0.0 (2026-12-14) 修手机版网易“调用接口失败”（调度与探活误杀）。
 *     根因（真定时器模拟实测）：旧调度用 allSettled 等首批三条链全部
 *     落定才返回，海棠约 4 秒已成功也要等最慢的星海链（令牌+请求+
 *     tk_mismatch 重取令牌再请求）跑完，网易单曲耗时 18.6–19.6 秒，
 *     超过手机端接口容忍时长即报失败；叠加海棠网易路由当日不稳定、
 *     栖杰 probe 实测 3.17–5.20 秒超过旧探活 3.5 秒上限被误杀、
 *     bileizhen 主机当日多为连接失败，手机上五条链全灭。
 *     修复：①调度改为按优先级错峰竞速，任一链成功立即返回，不再等
 *     慢链；②星海已拿到直链时不再因 tk_mismatch 重取令牌；③probe
 *     探活预算 3.5 秒放宽到 7 秒，并手动跟一跳 3xx 重定向、返回最终
 *     CDN 直链（不依赖宿主 request 是否自动跟重定向）；④单链超时
 *     8 秒放宽到 10 秒、令牌超时 6 秒放宽到 8 秒；⑤Thomas 歌名校验
 *     放宽为包含匹配或歌手命中，避免误拒；⑥直链预检只对 404/410/
 *     5xx 与错误页判失败，403/416 等 Range 拒绝不再误杀。
 *   v14.0.0 (2026-12-14) 每周新后端搜寻新增三个独立后端。
 *     背景：周一例行搜寻查 moxi 聚合仓（成员换 HelloWorld，其后端全是
 *     已知/已死/需密钥，不采用）、pdone/墨澜/椰子/1010（无新提交）、
 *     GitHub 近期新仓与 Telegram 两频道；从 liuyunss 的 Dialen 源与
 *     jhr123 聚合仓拆出新候选逐条实测。
 *     网易新增两条独立兜底（海棠+星海之后）：
 *       · 栖杰 Meting api.qijieya.cn（302 跳网易官方 CDN）：温柔 br320
 *         3/3 整曲 10,794,885、br128 4,317,980、br999 真 FLAC
 *         35,536,923；VIP 歌《江南》br320 整曲 10,720,697。
 *       · bileizhen api.bileizhen.top（302 跳官方 CDN）：温柔 exhigh
 *         3/3 整曲 10,794,885、lossless 真 FLAC 35,536,923；《江南》
 *         exhigh 10,720,697、lossless 31,646,511。
 *       两条都带大小门槛（probeAudio 验魔数+总量，试听 481,115 过不了），
 *       上游退化成试听时自动判失败落下一条。周杰伦《晴天》网易版两家
 *       都出不来（版权，与星海同），海棠链在前不受影响。
 *       网易独立运营方从此有海棠/星海/栖杰/bileizhen 四家。
 *     酷我链尾新增 animemusic（animemusic.bzxhkj.com，空 key 公开接口）：
 *       晴天 320k 4/4 整曲 10,792,943（酷我官方 CDN 直链），带大小门槛；
 *       其网易/酷狗腿只是转指念心死链，不采用，只接酷我腿。
 *     其余候选均已排除：suol.cc 中转/聆川/ygking/ffapi/wjhe 本机出口
 *     断连，yutang 500、kangqi/qjqq 超时、injahow 404、feimao 域名
 *     已变垃圾站、badao 域名被广告劫持；74520 需账号登录、317ak/残像/
 *     cyapi/聆澜需密钥，均不采用。QQ/酷狗/咪咕链路未动。
 *     附带修复：删掉 v13 QQ 链尾遗留的空对象占位（{}，会占并发批次
 *     槽位并在全链失败时报 link.build 错误；2026-12-14 掐断测试中
 *     巡回寺偶发 522 时暴露）。
 *   v13.0.0 (2026-12-13) 新增星海独立后端兜底（网易/酷我/酷狗）。
 *     背景：每周新后端搜寻提前预查发现聚合仓成员变化，星海 v3.2.23
 *     换新域名 yy.kxwa.top 恢复（旧域名被注册局封禁）。令牌服务器匿名
 *     签发、无需密钥。2026-12-13 实测整曲：网易 VIP 歌江南/成都/
 *     修炼爱情 320k 整曲、温柔 flac 33.89MB；酷狗晴天 320k/flac 整曲
 *     （酷狗官方 CDN）；酷我晴天 320k/flac 整曲。星海 QQ 上游 503、
 *     咪咕 404，不加。安妮 v7 新源也拆过：网易/酷狗/QQ 走海棠网关
 *     musicserver（需内嵌密钥、且同为海棠运营方），酷我直连 nmobi
 *     地区限制测不了整曲，不采用。
 *     改动：网易链尾加星海（海棠主+镜像之后）、酷我链尾加星海、酷狗
 *     链尾加星海；海棠仍排前面，日常播放不变，海棠挂了星海顶上。
 *     网易、酷狗从此有独立第二运营方，不再只有海棠一家。
 *   v13.0.0 (2026-12-11) 海棠镜像兜底 + QQ 新增 tang 后端，清理死链。
 *     背景：GD 2026-12-10 验活、12-11 又全挂（xyz 521、org 断连），星海
 *     yy/yy1 已确认死亡多日，v11 里 GD+7 条星海兜底全部失效。茜茜另发
 *     星尘音乐源 1.1.0 供比对：其后端与我们相同的有 Thomas 海棠/海棠镜像/
 *     巡回寺/Vkeys/溯音；已死的星海/GD/ikun/s0o1/芩鬼鬼/云汐/念心mcp/
 *     nanorocky；需他人密钥的 HYW/NKI/赤炎/anime/村雨/温部署/海棠
 *     musicserver（sign/ticket 鉴权）不采用；Bugpk 只返官方外链、酷我
 *     mobi 地区限制，均不采用。唯一新增可用：tang（tang.api.s01s.cn）
 *     QQ 后端，实测晴天 sq 真 FLAC 55,397,039、hq m4a 整曲 6,519,764、
 *     standard 3,283,546，官方 QQ CDN。
 *     改动：网易 Thomas 主域名 + 海棠镜像域名（music.haitangw.cc，同运营
 *     方，主域名挂了自动切镜像）；酷我海棠 + 镜像；酷狗 Thomas 主+重试+
 *     镜像；QQ 链尾新增 tangQQ 兜底；删除 GD 与全部星海死链。咪咕未动。
 *   v11.0.0 (2026-12-05) 椰子音源（春·清明版，茜茜新发）修好网易+酷狗。
 *     2026-12-05 10:56 复测 v10：网易三条全灭（GD 503、星海变 30 秒试听）、
 *     酷狗星海又 502，16 条替代后端全灭，未出 v11。今日用椰子音源重测：
 *     网易新增“Thomas网易”（musicapi.haitangw.net/music/wy_song_kw.php）：
 *     320k exhigh 11/11 整曲 10,794,885、128k 2/2、flac 2/2 真 FLAC
 *     35,536,923；酷狗新增“Thomas酷狗”（同站 kg_song_kw.php）：exhigh
 *     约 60% 概率返回直链（其余 code 200 但 url=None“换源度0%”），故同一
 *     后端放两条链路并行兜底，128k/flac 均已实测整曲（晴天 320k
 *     10,792,943、128k 4,317,292、flac 55,397,039 真 FLAC）；返回的是酷我
 *     CDN 直链（换源），歌名/歌手/歌词已核对是原唱正曲，parse 带歌名校验
 *     防串歌。椰子其余网易/酷狗路子均已排除：官方 EAPI 返回 url=null、
 *     ikun 502、酷狗v5 需验证（errcode 20028）、酷狗官方 getdata 30020。
 *     星海/GD 保留作兜底（均可能恢复）。其余三平台链路与 v10 完全相同。
 *   v10.0.0 (2026-12-04) 每日复测修掉一条错文件率升高的后端。
 *     2026-12-04 10:56 复测 v9：15/16 条次通过。QQ“长青QQ”
 *     （http://175.27.166.236/kgqq1/qq.php，v8 新增）主测与重试共 7 次
 *     请求里 3 次返回 76,766 字节 audio/x-aac 短音频错文件
 *     （lx/resource/a1/81/62/212477113.aac，与念心酷我同款错文件），
 *     仅 4 次返回 10,792,943 整曲。错文件率 12-02 为 0、12-03 为 1/5、
 *     今日 3/7，持续恶化；返回错音频比直接失败更坏（落雪会当成整曲
 *     播几秒错音频），故整条删掉。替代后端：暂无——1010 最新源与星海源
 *     今日重查均无新 QQ 后端（ikunshare 仍空回、星海源仍只有 yy/yy1/
 *     zrcdy 三域名），审计清单里其余 QQ 后端（Vkeys geturl/流云试听、
 *     星海 tx 403 认证墙、溯音下线、念心/长青 404、ChKSz 需 key、Huibq
 *     503、sayqz 断连、HYW 502、GD qq 503）均不可用。QQ 仍剩三条全曲
 *     链路，均于今日复测通过：巡回寺 6,519,764、落月v3 10,792,943、
 *     Vkeys 无损 flac 186,980,254，平台本身未断。
 *     酷狗已恢复：星海主/yy1 今日均 ✅ 10,792,943（12-03 全天 502 上游
 *     403，约 11:39 起恢复，今日确认未反复）。念心酷我今日 5 次抽查
 *     4 次 ✅、1 次同款 76,766 错文件，与昨日 4/5 相同，未恶化，暂保留、
 *     继续盯。wy/mg 其余链路今日全部一次通过。
 *   v9.0.0 (2026-12-02) 每日复测修掉一条变试听的后端。
 *     2026-12-02 10:56 复测 v8：16/17 条次通过。网易“长青wy1”
 *     （http://175.27.166.236/wy1/wy.php，v8 新增）320k 四次请求里三次
 *     返回 481,115 字节 30 秒试听文件、仅一次返回 10,794,885 整曲；
 *     flac 档（lossless）也返回 481,115 的 mp3 试听。昨天它还是全曲，
 *     今天上游已不可靠——返回试听文件比直接失败更坏（落雪会当成整曲播
 *     30 秒就断），故整条删掉，不再作 320k/flac 兜底。
 *     替代后端：暂无。zrcdy 今日仍 429（未授权每日上限已用完）；审计
 *     清单与 MusicFree 大收集里其余网易后端（溯音试听、Bugpk 超时、
 *     Lzm 401、念心/长青 404/520、ChKSz 需 key、Huibq 503、官方无链）
 *     均不可用。网易仍剩三条全曲链路，均于今日复测通过：星海GD
 *     10,794,885、星海主 10,794,885、星海yy1 10,794,885，平台本身未断。
 *     其余四平台链路与 v8 完全相同（tx 巡回寺/Vkeys/长青QQ、kw 星海×2+
 *     念心+海棠、kg 星海×2、mg 溯音 128k/320k 派生均于今日复测通过）。
 *     念心酷我仍约 20% 命中错文件（今日 5 次 HEAD 抽查 1 次 76,766 字节
 *     aac 短音频），与昨日比例相同，未恶化，暂保留、继续盯。
 *   v8.0.0 (2026-12-01) MusicFree 插件大收集后合并 —— 只合实测有效的新后端。
 *     收集：GitHub 上 23 个 MusicFree 插件仓库/合集（hebjunge 五源合一、
 *       maotoumao 官方示例、xiajiajun516 聚合、buaiwanyouxi musicfree-all、
 *       cheedonghu、qwerwhr、TZB679、ThomasBy、martin65536 等），共 500+ 个 .js
 *       文件下载到 ~/workspace/musicfree-collect/，逐文件提取上游后端并实测。
 *     实测有效、v7 里没有的新后端（只此两条）：
 *       · wy 新增“长青wy1”：http://175.27.166.236/wy1/wy.php?id={id}&level=…
 *         （元力未混淆版 yuanli/wy.js）。温柔 320k（exhigh）HEAD 10,794,885
 *         整曲，flac（lossless）HEAD 35,536,923 真 FLAC。注意：128k 档
 *         level=standard 返回的是 481,115 试听文件，故本链路只用于
 *         320k/flac 两档（onlyQuality），128k 不走它。
 *       · tx 新增“长青QQ”：http://175.27.166.236/kgqq1/qq.php?id={mid}&type=json&level=…
 *         （元力未混淆版 yuanli/qq.js）。晴天 320k（exhigh）HEAD 10,792,943
 *         整曲，flac（lossless）HEAD 55,397,039 真 FLAC（audio/x-flac）。
 *         返回的是酷我 CDN 直链（换源），歌名/歌手已核对是晴天/周杰伦。
 *         同样只用于 320k/flac 两档。
 *     两条都是 http:// 明文 IP（无 https），故手机版不含这两条（手机版
 *       0 个 http:// 链路，链路与 v7 手机版相同，仅版本号升级）。
 *     MusicFree 插件里没找到有效新后端的平台：kw、kg、mg。
 *       kw：海棠 music1/kw.php 404（两域名）、闻音 kw-api.cenguigui.cn
 *         测试机连不上、Meting kuwo 串歌（rid 228908 返回人面桃花）、
 *         Tonzhon/lmb520 均空回或 404。
 *       kg：海棠 kgqq1/kg.php 404（两域名）、简云 vsaa 404、Meting
 *         “unknown song”、ikunshare 测试机连不上。
 *       mg：海棠 musicapi1/mg.php 返回空 url、竹玥 yunzhiapi 搜/取链
 *         均空回、ikunshare 连不上、Meting 无 mg。
 *     其余已死/试听（未进 v8）：Tonzhon url 空回、lmb520 404、zrcdy 仍 429、
 *       Huibq 仍 503、lerd 429、海棠 wy（music.haitangw.cc/music/wy.php）
 *       320k 实为 481KB 试听、Meting wy 481KB 试听、Meting tx 空回、
 *       Meting kg unknown song、vsaa QQ/酷狗 404、GD .org 域名连不上、
 *       mvmp3/gequbao/qeecc 等音乐站 403/444/断连且需站内搜索+过验证，
 *       非简单 API，未合入。
 *   v2.0.0 (2026-11-30 20:10) 酷狗重做 —— 茜茜实测截图：酷狗 [FAIL] 22.4s 超时，
 *     Master 5s 超时，其余 5 档“无法获取文件大小，验证跳过”，128K 未测试。
 *     根因（v1.0.0 酷狗链路全错）：
 *       1) 念心/海棠 php 返回的是 URL 字符串/JSON，不是音频流，v1 的 direct
 *          模式直接把 php 地址当音频返回，落雪拿它测文件大小自然拿不到。
 *       2) level 传错了：v1 传 320k/flac，念心/海棠要的是 standard/exhigh/
 *          lossless 或 320kmp3/2000kflac，各后端映射各不相同。
 *       3) 星海主 zddyr 酷狗要同时传 songmid+albumId+mainHash+hash，
 *          v1 只传了 songmid，之前测 502 就是这个原因。
 *   酷狗逐条实测（2026-11-30 20:00-20:10，hash EF0DA656831F08B1FD2CB855BC38ED2C，
 *     albumId 41669581，酷狗搜索在测试机上 total=0 拿不到新 hash，用这条公开教程 hash 验证机制）：
 *     · 星海主 zddyr 全参数 —— 200，128k/320k/flac/hires 四档都出链，
 *       320k 直链 fsandroid.tx.kugou.com/...mp3，Range 206，
 *       HEAD Content-Length 9949740，落雪文件大小校验能通过。flac24bit 回落 320k，
 *       master 直接请求会超时，v2 里 master/hires 统一降到 flac。
 *     · 念心 music.nxinxz.com —— 404；念心 mcp.nianxinxz.com —— 520
 *     · 长青SVIP music.haitangw.cc/kgqq1 —— 404；海棠API —— 201 error
 *     · 星海GD kg —— 400 “source is not supported”；酷狗官方 getdata —— status 0 err 30020
 *     · ChKsZ POST —— 404；妖狐 kgvip —— 404；聆澜 —— 401 需卡密
 *     · 长青海棠 POST musicserver.haitangw.cc —— 20s 超时；聚合API lerd —— 429 限流
 *     · 星海聚合 api.xinghai.com —— 超时
 *     结论：酷狗今天只有星海主一条能用，v2 酷狗只留这一条，单点，无兜底。
 *   v3.0.0 (2026-11-30 20:30) 酷狗还是挂 —— v2 在测试机上通，茜茜手机上还是挂。
 *     排查：星海主 zddyr 在测试机上 20:23 复测仍通，有/无 albumId、只传 songmid
 *     都 200，1.4-3.6s，不是 zddyr 挂了，也不是 albumId 的问题。
 *     真正的差别：落雪给酷狗的 musicInfo 里，各音质的 hash 是不一样的，
 *     存在 musicInfo._types[音质].hash 里（只有借想那个源用了这个字段）。
 *     v2 只取顶层 hash/songmid，晴天那首歌顶层给的不是对应音质的 hash，
 *     zddyr 拿错 hash 就出不了链。v3 改成先取 _types[当前音质].hash，
 *     再取 _types[flac/320k/128k].hash，最后才回落到顶层 hash/songmid。
 *     另外 v2 单次取链约 5s，正好卡在落雪测试“音质请求超时(5秒)”的线上，
 *     v3 酷狗跳过 Range 预检（zddyr 返回的已是酷狗 CDN 直链，预检是多余的），
 *     取链应降到 2-3s。
 *     酷狗链路仍只有星海主一条，单点，无兜底，这点没变。
 *     它要是挂了，酷狗就又不行，没有第二条能顶上，先跟你说清楚。
 *   v4.0.0 (2026-11-30 21:45) 审计修复 —— 72 条后端逐条实测（relay-audit-2026-11-30.md），
 *     方法论：Range 206 ≠ 整曲，须用不带 Range 的完整 HEAD Content-Length 与“时长×码率”对照，
 *     320k 整曲约 10.8MB，128k 约 4.3MB；100–900KB 的一律记试听，不进主链。
 *     修了：
 *       1) tx 首选 Vkeys geturl 是试听（自带标注“音乐试听/0.92MB/28kbps”）——删除，
 *          首选改为巡回寺 Xunhuisi（全曲 6,519,764），次选 Vkeys 无损 link（仅 hiresOnly，
 *          flac 约 187MB hi-res，流量慎用）；流云（148KB 试听）删除。
 *       2) kw 首选溯音 oiapi 直链已 410——删除；官方 mobi/antiserver 只是 11 秒试听——删除；
 *          主链改为星海 kwplay（yy/yy1，code 200 的 url 字段），兜底念心/海棠 kw.php
 *          direct 直出音频（响应体直接是 MP3，ID3 开头，不能当 JSON 解析）。
 *       3) wy 溯音 oiapi 是试听（481KB，约 30 秒）——删除；官方（null 404）、Bugpk（超时）、
 *          Lzm（401 NEED_PASS）等已死链路全部删除，只留 GD + 星海 yy/yy1。
 *       4) mg XCVTS 502——删除；星海 migu 502——删除；只留溯音 oiapi MiGu 一条。
 *       5) kg 增加星海 yy1 备选（同模板换域名，7.8s 较慢，放第二）；顶层 hash 兜底链路删除，
 *          _types 优先取 hash 的逻辑已在 getSongId 里，顶层回落已包含。
 *     单点风险（未消除）：
 *       · kg 只有星海一家两个域名（yy/yy1），mg 只有溯音一条；任一挂掉对应平台即全灭。
 *       · 星海 tx 已 403 认证墙（“请使用卡密、星海 App…”），wy/kg/kw 暂未被墙，但同一家
 *         随时可能跟进；v4 每个平台已尽量留一条非星海链路（wy 有 GD，tx 有巡回寺/Vkeys，
 *         kw 有念心/海棠；mg、kg 没有）。
 *       · zrcdy 全平台 429（未授权每日上限 10000 次已用完，非死透）、ChKSz 401 需 key、
 *         lerd 429 未列入 v4，见审计第 7 节“待观察”。
 *   v5.0.0 (2026-11-30 22:40) 唯一改动：tx 320k 增加“落月v3”。
 *     来源：墨澜提取（molan-v1-test.js），GET
 *       https://api.vkeys.cn/music/tencent/song/link?mid={songmid}&quality=8 → data.url。
 *     实测：晴天 320k 整曲 10,792,943 字节（约 10.29MB），茜茜手机 22:35 测试 1.4s 出 320K [OK]；
 *       测试机 harness 复核见本文件验证记录。放巡回寺之后、Vkeys 无损之前：
 *       巡回寺仍是 320k 首选（v4 已验证整曲 6,519,764），落月v3 作 320k 兜底，
 *       Vkeys 无损仍只负责 flac/hires。只用于 320k 一档（onlyQuality: ['320k']，
 *       getUrl 里按 onlyQuality 过滤，见下），flac/128k 不走它。
 *     网易保持 v4 原样：ikun（POST c.wwwweb.top/music/url）测试机 >10s、茜茜手机报“接口挂了”
 *       且搜歌错配成“再也没有”，不可靠，不收录。kw/kg/mg 保持 v4 原样，未动。
 *   v6.0.0 (2026-12-01 08:30) 唯一改动：修星海 502 误返通知网址的 bug。
 *     发现：12-01 第二期歌单抽测时酷狗 5 首失败，星海 yy/yy1 间歇性返回 code 502；
 *       502 响应体 notice 字段里含一个网址，v5 星海链路 parse 在 code!==200 时回落
 *       pickUrl(b)，会把该通知网址当成音频直链返回；酷狗 skipPrecheck=true，
 *       错链不经预检就直接交给播放器，落雪里表现为播不出/文件大小不对。
 *     修法：酷我、酷狗四条星海链路（yy/yy1 各两条）parse 只认 code===200 的 url
 *       （顶层或 data.url），code!==200 直接返回 null，getUrl 走下一链路/报错，
 *       不再用 pickUrl 全文扫网址。其余链路与 v5 完全相同，未动。
 *     酷狗仍只有星海一家两个域名，单点风险仍在。
 *   v7.0.0 (2026-12-01) 唯一改动：咪咕加“派生升级”，只改 mg，其余四平台与 v6 完全相同。
 *     背景：v6 咪咕只有溯音 oiapi 一条，oiapi 只给 128k 文件（晴天 4,317,311；
 *       泪海 4,854,639），320k/flac 请求在落雪里也被 selectQuality 降回 128k。
 *     外部五源音源（five-source.js，hebjiunge/musicfree-plugins）的咪咕做法可复用：
 *       它的 deriveMiguUrl 把基础 URL 路径里的质量目录段替换（PQ 换 DL 之类），
 *       非 128k 请求用派生地址 probe，存在就返回，失败回落基础地址；flac 要求
 *       派生文件 ≥ 5,242,880 字节才放行，否则回落 128k。
 *     实测（2026-12-01，测试机 Range probe，只取前 1024 字节，不下载音频）：
 *       · oiapi 基础 URL 含质量段 MP3_128_16_Stero；换成 MP3_320_16_Stero 后，
 *         晴天 Range 总量 10,792,962（oiapi types HQ 标注 10.29MB），
 *         泪海 12,130,264（HQ 标注 11.57MB），首字节 ID3，真 MP3 整曲。
 *       · flac 派生试了 15 种段/文件名组合（FLAC、FLAC_16_44_Stero、
 *         FLAC_16_44_2_Stero、FLAC_24_48_Stero、SQ、无损/FLAC 等，.flac 后缀
 *         及 _FLAC/_SQ 文件名后缀），全部返回咪咕 wap 错误页，无一可用。
 *         结论：flac 文件不在该质量段可派生的路径下，v7 仍保留两条 flac 候选
 *         probe（命中即用），命中不了就回落已验证的真 320k，再不行回落 128k，
 *         绝不返回假链。hires 请求经 selectQuality 降为 flac，走同一条路。
 *       · 海棠 mg.php（musicapi.haitangw.net/music/mg.php）实测空回（200 但 body 为空），
 *         music.haitangw.cc/mg/mg.php 404，与 11-30 审计一致，不可用，未进 v7。
 *         咪咕仍只有溯音 oiapi 一条基础链路，单点风险仍在。
 *     修法：PLATFORM_QUALITY mg 增加 flac；oiapi parse 把响应的 types（各档真实
 *       大小）存到 ctx._mgTypes；两条 oiapi 链路加 upgrade：320k 试派生段并 probe，
 *       与 types 预期大小比对（0.85–1.15），命中返回派生地址，否则回落 128k；
 *       flac 试两条候选，须为真 FLAC 魔数且总量 ≥ 5,242,880 字节（能拿到总量时），
 *       否则回落真 320k，再不行回落 128k。probe 只发 Range bytes=0-1023。
 *   - 本文件只实现 musicUrl，搜索/歌词仍走落雪内置源，和 1010 一样。
 *   - 仅供个人学习研究，请勿商用。
 *   - v1 删掉的仍删着（笒鬼鬼/HYW/ikun/幻音/FFAPI/Huibq/星海备 410 等）。
 *   - wy/tx/kw/mg 链路与 v1 相同：网易/QQ/酷我当天实测出链，咪咕溯音出链，
 *     你截图里酷我 FLAC、QQ Master、网易 FLAC、咪咕 128K 都是 [OK]，不用动。
 *   - 本文件只实现 musicUrl，搜索/歌词仍走落雪内置源，和 1010 一样。
 *   - 仅供个人学习研究，请勿商用。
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
  wy: ['flac', '320k', '192k', '128k'],
  tx: ['flac', '320k', '128k'],
  kw: ['flac', '320k', '192k', '128k'],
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

console.log('茜茜合集音源 v21.0.0 已加载 —— 平台: wy/tx/kw/kg/mg')

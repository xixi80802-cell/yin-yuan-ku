/**
 * 茜茜合集 · MusicFree 专用插件 v1.1.15
 * v1.1.15（2026-12-21 下午复测）：网易删海棠 wy 路由两步。
 *   海棠 wy_song_kw.php 主+镜像全天 nginx 404（落雪侧 10:58/
 *   11:13/11:30 三轮、MusicFree 侧 15:45 首轮+跟进+终查均
 *   404，温柔/江南/晴天网易版各档皆然），属路由文件级故障；
 *   同站 kw.php、kg_song_kw.php 正常，酷我/酷狗海棠链保留。
 *   落雪 v20/v21 已同日删此路由。网易现星海→栖杰→bileizhen
 *   （全档）+xfabe（128k 档链尾与高档全灭降级），四家独立
 *   运营方，温柔/江南 VIP 整曲不受影响。缺口如实说：周杰伦
 *   《晴天》网易版 186016 版权歌四家都出不来，海棠网易恢复
 *   前网易版可能播不了，可切 QQ/酷我同名歌；海棠网易若恢复
 *   整曲，下轮复测加回。
 *   QQ 长青今日上午恢复（exhigh 2/3 整曲）后下午全挂起
 *   （0/13、每次 20 秒超时，根路径 403 快速返回），按单日
 *   观察规则保留，明日（12-22）若仍 0/8 全灭则删步出新版
 *   （QQ 单 v1.1.6）。Vkeys 前置不受影响，QQ 三档今日整曲。
 *   酷狗海棠今日命中偏低（主 exhigh 2/8、lossless 1/8、
 *   standard 2/8、镜像 1/8，出链均整曲），插件连调+星海兜底
 *   覆盖（standard 6.6s、super 真 FLAC 55,397,039），不删。
 *   咪咕溯音连续第六天系统繁忙、官方直连 v2 仍 FAILED，
 *   暂时修不了，链路未变。
 *   同步单平台版：网易 v1.1.10。内部 version 仍 2.0.0。
 * v1.1.14（2026-12-21）：每周新后端搜寻——网易加 xfabe、酷我删
 *   animemusic（落雪 v21 同步）。
 *   网易 128k 档链尾加 xfabe 独立后端（node.api.xfabe.com，
 *   忘欺音乐库直连路子，免密钥，302 落网易官方 CDN，固定约
 *   96-100kbps AAC）。实测整曲（Range 总量+mvhd 时长双验）：
 *   温柔 386538 总量 3,286,332/269.8s、VIP《江南》108914 总量
 *   3,263,077/268.0s、《成都》186385 总量 3,506,430/287.9s；
 *   《晴天》网易版 186016 出不来（版权，与星海/栖杰/bileizhen
 *   同）。只在 128k 档走此步，wyRedirectUrl 大小门槛 1MB 拦
 *   试听。网易现海棠主+镜像+星海+栖杰+bileizhen（全档）+
 *   xfabe（128k 档）。
 *   酷我删 animemusic 步：12-20 首日全灭（7/7 502），12-21
 *   连续第二天全灭（插件同款 JSON 探针 3/3 断连；落雪侧同日
 *   亦全灭、v20 已删），按单日观察规则删步。酷我现念心+
 *   海棠主+海棠镜像+星海三家运营方，整曲不受影响。
 *   QQ 长青今日恢复（exhigh 3 次 2 次整曲 10,792,943、1 次
 *   76,766 字节短文件被大小校验拒），保留不删。
 *   本轮搜寻其余结论：fish 1.10.0 咪咕靠跨平台切 QQ、无新
 *   后端；hebjiunge 咪咕插件搜索走 pd.musicapp 本机无结果，
 *   无法验整曲不采用；qjqq url=None、kangqi 超时、yutang
 *   500、apibyte/ygking/qs 断连、vsaa 汽水 404；需内嵌他人
 *   密钥的（yuafeng/cyapi/317ak/nki/云萌阁等）跳过。咪咕仍
 *   只有溯音一家（连续第六天繁忙），暂时修不了。汽水 vsaa/
 *   qs 候选连不上，温汽单点不变。
 *   同步单平台版：网易 v1.1.9、酷我 v1.1.10。内部 version
 *   仍 2.0.0。
 * v1.1.13（2026-12-15）：每日复测修 QQ——删死链 tang、Vkeys 前置
 *   （落雪 v17 同日同改）。tang（tang.api.s01s.cn）12-14 全天空回复、
 *   12-15 复测 6/6 仍空回复（curl 52、每次约 10.5 秒对端关闭），
 *   根路径与 http 同样空回复，连续两天全灭，按 12-14 预案删链。
 *   tang 原承担档位由在链后端覆盖：flac 由 Vkeys 无损真 FLAC
 *   186,980,254（比 tang sq 55,397,039 更大）+ 长青 lossless，
 *   320k 由 Vkeys quality=8 真 320k 10,792,943 + 长青 exhigh，
 *   128k 原只剩巡回寺+tang 两条，tang 删除后把 Vkeys q8 放宽到
 *   128k（128k 请求回 320k 整曲，属升级），128k 不再单点依赖
 *   巡回寺。顺序：Vkeys 前置（巡回寺 522 已连续多日、12-15 跟进
 *   8 次里 5 次 522 各约 11 秒，Vkeys 同期 4/4 在 1.2–3.8 秒内
 *   出真 320k）；320k 档长青（真 320k）排巡回寺（192k m4a）之前，
 *   flac 档长青 lossless 排巡回寺之前、Vkeys 320k 作最后兜底
 *   （保能播）。QQ 现三家独立运营方：Vkeys、长青、巡回寺。
 *   第三/第四家候选复核：星海 tx 上游仍 503、animemusic tx 腿
 *   500、xcvts 需 apiKey、其余试听/已死/需密钥，库存无可补新
 *   后端，留待周一搜寻。另：QQ 搜索加 Vkeys 第三兜底——12-15
 *   测试机出口实测 QQ 官方搜索两条全空（musicu.fcg code 2001
 *   空回、soso 老接口 HTTP 500 空回，合集搜索 3 次仅 1 次出 QQ
 *   结果；疑境外出口被官方搜索限流，手机国内网络未必受影响），
 *   Vkeys 搜索接口 api.vkeys.cn/music/tencent/search/song 实测
 *   晴天/周杰伦 songMID 0039MnYb0qxYhV 首位、时长/封面齐全。
 *   官方两条都空时才走 Vkeys 搜索，官方正常时行为不变；搜索
 *   结果仍走原唱优先排序，取链仍按 songmid 精确取链。其余四
 *   平台/汽水未动。同步单平台版：QQ v1.1.5。内部 version 仍 2.0.0。
 * v1.1.12（2026-12-14）：每周新后端搜寻新增三个独立后端（落雪 v14 同步）。
 *   网易链尾（海棠主+镜像+星海之后）加两条 302 跳官方 CDN 的独立兜底，
 *   都带大小门槛（headSize 验最终落点总量，30 秒试听 481,115 过不了）：
 *   栖杰 Meting api.qijieya.cn（温柔 br320 3/3 整曲 10,794,885、br999
 *   真 FLAC 35,536,923、VIP 歌《江南》整曲 10,720,697）；bileizhen
 *   api.bileizhen.top（温柔 exhigh 3/3 整曲、lossless 真 FLAC、《江南》
 *   exhigh/lossless 整曲）。网易独立运营方从此有海棠/星海/栖杰/
 *   bileizhen 四家。周杰伦《晴天》网易版两家都出不来（版权），海棠
 *   链在前不受影响。
 *   酷我链尾加 animemusic（animemusic.bzxhkj.com 空 key 公开接口，
 *   晴天 320k 4/4 整曲 10,792,943 酷我官方 CDN；其网易/酷狗腿是念心
 *   死链转指，不采用），沿用跟随重定向+大小校验。
 *   其余候选均已排除（suol 中转/聆川等本机断连、yutang 500、74520
 *   需登录、317ak/残像需密钥）。QQ/酷狗/咪咕/汽水未动。同步单平台版：
 *   网易 v1.1.8、酷我 v1.1.9。内部 version 仍 2.0.0。
 * v1.1.11（2026-12-13）：网易/酷我/酷狗链尾加星海独立后端兜底。
 *   星海 v3.2.23 换新域名 yy.kxwa.top 恢复（旧 yy/yy1.zddyr.top 被
 *   注册局封禁）；令牌服务器匿名签发、无需密钥（token.php 随机
 *   device_id，5 分钟有效）。2026-12-13 实测整曲：网易 VIP 歌
 *   江南/成都/修炼爱情 320k 整曲、温柔 flac 33.89MB（126.net 官方
 *   CDN）；酷狗晴天 320k 10.29MB/flac 30.17MB（酷狗官方 CDN）；
 *   酷我晴天 320k/flac 整曲。星海 QQ 上游 503、咪咕 404，不加。
 *   海棠链仍在前，日常播放不变；海棠整体停服时网易/酷狗有独立
 *   第二运营方顶上。星海直链带 <1MB 坏链过滤。同步单平台版：
 *   网易 v1.1.7、酷我 v1.1.8、酷狗 v1.1.6；QQ/咪咕/汽水未动。
 *   内部 version 仍 2.0.0。
 * v1.1.10（2026-12-11）：补齐兜底（接 v1.1.9 只给网易加镜像漏掉的
 *   一半；落雪 v12 同日已补，MusicFree 同步）——酷我链尾加海棠镜像
 *   music.haitangw.cc/music/kw.php（念心→海棠主域名→海棠镜像，沿用
 *   跟随重定向取最终直链+大小校验；今日实测晴天 rid 228908 落酷我
 *   CDN 整曲 10,792,943）；酷狗主域名连调失败后加海棠镜像
 *   kg_song_kw.php（沿用歌名校验+<1MB 过滤；今日实测晴天 hash
 *   code 200、歌名晴天/周杰伦、整曲 10,792,943，第一次即中）；
 *   QQ 链尾加 tang 后端 tang.api.s01s.cn/music_open_api.php
 *   （巡回寺→Vkeys→长青→tang，沿用大小校验并加歌名/歌手校验；
 *   今日实测晴天 songmid 0039MnYb0qxYhV：sq 真 FLAC 55,397,039、
 *   hq m4a 整曲 6,519,764、standard 3,283,546，官方 CDN）。
 *   注意：海棠镜像与主域名同属海棠，海棠整体停服则镜像一起没；
 *   tang 是 QQ 的独立第四后端。搜索/歌词/排行榜未动。
 *   内部 version 仍 2.0.0。
 * v1.1.9（2026-12-11）：网易加第二条兜底——原想把 GD 加回（2026-12-10
 *   落雪复测 GD 验活 5/5），今日实测 GD 两域名全挂（gdstudio.xyz 连测
 *   3 次 521、gdstudio.org 断连）；另测 9 家网易后端（念心 wy 404、
 *   长青 wy 404、sayqz 断连、chksz 断连、s0o1 风控、88lxmusic 404、
 *   yaohud 拒参、toubiec 超时、Vkeys 无网易接口）全灭。唯一活着的第二
 *   条路是海棠镜像域名 music.haitangw.cc（同运营方不同域名，今日实测
 *   温柔整曲 code 200）：主域名 musicapi.haitangw.net 挂了自动切镜像。
 *   注意：镜像与主域名同属海棠，海棠整体停服则两条一起没；独立第二
 *   后端目前无活的，每日复测继续盯，有活的再加。只动网易取链，
 *   其余平台/汽水版未动。内部 version 仍 2.0.0。
 * v1.1.8（2026-12-11）：排行榜验证版——getTopLists/getTopListDetail 五平台
 *   全量实测 54/54（脚本 toplist-test-2026-12-11.js）：榜单列表 199 条
 *   （网易 65、QQ 25、酷我 36、酷狗 64、咪咕 9）；榜单详情抽 14 榜全返真歌
 *   （网易飙升/新歌/热歌/原创各 100 首、QQ 巅峰榜 100/300 首、酷我热歌榜
 *   100 首/会员飙升榜 50 首、酷狗 TOP500/飙升榜/视频号热歌榜各 100 首、
 *   咪咕全网/抖音/免费热歌榜各 20 首）；榜内歌取链 10/10 整曲（网易/QQ/
 *   酷我/酷狗/咪咕各 2 首，320k 档）；汽水单平台版榜单亦通（4 榜、详情
 *   30 首、FLAC 整曲）；回归 5 平台+汽水锚点 6/6 全整曲。排行榜代码自
 *   v1.1.0 已有，本次为首次全量复验并定版；功能代码与 v1.1.7 完全一致，
 *   搜索/播放/歌词逻辑未动。内部 version 仍 2.0.0。
 * ================================================================
 * v1.1.7（2026-12-08）：修酷我取链（接 v1.1.6）——v1.1.6 的三轮重试没修掉：
 *   带日志复核发现，插件对念心地址量到 10,792,943 整曲、数秒后同一地址再量
 *   却是 76,766 字节短片（6 次取链里 2 次）：念心 kw.php 同一个地址每次取都
 *   可能落到不同文件，只验 php 地址不够。修法：跟随重定向取最终直链再验大小、
 *   返回的也是最终直链（酷我 CDN，与网易/酷狗现成直链同款）；海棠 kw.php
 *   同法处理（其落点稳定，7 分钟 60 次全整曲）。只动合集版与酷我单平台版，
 *   其余平台/汽水版未动。内部 version 仍 2.0.0。
 * v1.1.6（2026-12-08）：修酷我取链——当日 15:38 复测发现念心 kw.php
 *   间歇返回约 13 秒的 AAC 短片（76,766 字节；连测 10 次里 5 次），属变相试听；
 *   另有一次两家同时出小文件、插件把 76KB 残链当 fallback 交了出去（单平台版
 *   冒烟 1 次、跟进确认 5 次里 1 次）。修法：两条直链（念心+海棠）各跑 3 轮
 *   再认命，单轮两家同时坏的概率已很低，三轮后几乎不可能再撞上残链；<1MB
 *   坏链过滤与“都坏才返回最大那条”兜底不变。海棠 kw.php 同日连测 10/10 整曲。
 *   酷狗 Thomas 海棠 standard 档同日亦抖动（5 次里 2 次整曲、3 次接口自报
 *   “未能获取文件大小”且给出的链 HEAD 不通），但插件已有 3 次重试+320k 兜底，
 *   合集 kg low 档连调 3/3 均出真 128k 整曲，不用改。只动合集版与酷我单平台版，
 *   其余平台/汽水版未动。内部 version 仍 2.0.0。
 * v1.1.5（2026-12-07）：删星海、酷狗换 Thomas 海棠——当日 15:38 复测
 *   星海 yy/yy1 全站连不上（curl 000、harness 两次重试均无链；同日上午
 *   10:56 落雪复测时星海还通，15:38 起挂；合集酷狗冒烟亦无链）。
 *   网易：只剩 Thomas 海棠（2026-12-05 实测 320k 11/11、今日 3/3 整曲）。
 *   酷我：剩念心 kw.php + 海棠 kw.php 直链（今日均整曲 10,792,943）。
 *   酷狗：换 Thomas 海棠 kg_song_kw.php，同一后端连调 3 次兜底（单次出链
 *   约 60%，三发约 94%）；128k 三次不中再取 320k 档兜底（只影响音质，
 *   不影响能播）；今日实测晴天 exhigh 10,792,943（2/3）、
 *   lossless 55,397,039 真 FLAC（3/3）、standard 4,317,292（1/3），
 *   歌名/歌手已核对（晴天/周杰伦），带歌名校验防串歌 + <1MB 坏链过滤。
 *   其余 tx/mg/汽水未动。内部 version 仍 2.0.0。
 * v1.1.4（2026-12-06）：删 GD、网易取链换 Thomas 海棠——当日复测
 *   GD 320k 两次 HTTP 200 无链、flac 两次 503（2026-12-05 落雪复测 GD 亦 503）；
 *   海棠 wy_song_kw.php 实测整曲（温柔 386538：320k 10,794,885 /
 *   flac 35,536,923 / 128k 4,317,980，与 GD/星海同一文件大小一致）。
 *   星海 yy/yy1 保留作后备；其余四平台未动。内部 version 仍 2.0.0。
 * v1.1.3（2026-12-03）：修串歌（37 首 × 五平台全查结论，见
 *   ~/workspace/musicfree-collect/mismatch-check-2026-12-03.md）：
 *   1. 咪咕取链改用搜索时已保存的直链（_mgUrl，搜到的就是哪条就播
 *      哪条）；没有已存直链时按“歌名+歌手”重查 oiapi（n=1..3 并行），
 *      校验返回的歌名/歌手与所点结果一致，不一致就换下一条、绝不把
 *      错的硬放出来（oiapi 没有 id 查询接口，msg 传 contentId 会返回
 *      别的歌，实测确认；咪咕官方 listen 接口本机被 440001 地区限制，
 *      不作取链用）。
 *   2. 咪咕搜索标题清洗：查询前去掉歌名里的 # 后缀（温柔
 *      #MaydayBlue20th 会导致 oiapi 空回、无链）；搜索结果里歌手与
 *      查询歌手不符（消愁/七月的柿子、像我这样的人/姜育恒、青花/晚风
 *      携来曲调）、歌名与查询歌名不符（七里香/我的地盘、曹操/波间带）、
 *      标题含伴奏（红豆伴奏）的直接过滤掉，不再显示。
 *   3. 搜索排序原唱优先（五平台通用）：标题完全等于歌名且歌手完全
 *      等于查询歌手的排前面；歌手只是部分一致（合唱、翻唱合唱，如
 *      泡沫/张新航&邓紫棋、光年之外/邓紫棋&艾热）排在原唱后面；标题含
 *      DJ/3D环绕/Live/Remix/翻唱/Cover/女声版/治愈版/低频公益版/伴奏/
 *      钢琴版/八音盒、或歌手与查询歌手不符的再往后排（没有原唱可选时
 *      仍保留，只降序）。注意：七里香的周杰伦原唱目前不在网易
 *      cloudsearch 返回的 20 条里（全是翻唱/钢琴版/伴奏版，web 搜索
 *      接口已加密不可用），排序变不出原唱，这一项未通过、如实记录。
 *   4. QQ 取链加大小校验：拿到链接后先 HEAD 探大小，<1KB（巡回寺
 *      间歇返回的 224 字节空壳）就换下一个后端；再加一道时长校验，
 *      大小不到整曲 320k 预期 20% 的也换（长青/Kuwo 边缘偶尔返回
 *      76KB 左右的残片，2026-12-03 实测；巡回寺 192k m4a 约 60%、
 *      128k 约 40%，都放行）。三家同时坏时跑第二遍重调（Vkeys/
 *      长青每次调用结果都可能变），两遍都没可用链接才返回 null。
 *   5. 酷我取链加大小校验：<1MB 的坏链换下一个后端；都坏时返回其中
 *      最大的那条，不返回空。
 *   6. 咪咕 320k 探测失败时多重试一次再回落 128k。
 *   她的睫毛不用单独修（本是周杰伦的歌）。
 *   内部 version 仍 2.0.0。
 * v1.1.2（2026-12-03）：修搜索结果显示——网易云搜索切到 cloudsearch 后
 *   formatSongWy 没跟上新字段，歌手/专辑全空（20/20）；改读 ar/al/dt。
 *   QQ 专辑字段是对象，之前直接拼出 [object Object]；改取 album.name。
 *   合集版 QQ 搜索加上 soso 兜底（musicu.fcg 间歇返回 code 2001 空结果，
 *   单平台版早有此兜底，合集版漏了）。取链后端未动。内部 version 仍 2.0.0。
 * v1.1.1（2026-12-03）：删长青 wy1——当日复测 320k/flac 间歇返回
 *   0.46MB（481,115 字节）试听，5 次探针 3 次试听；网易只剩 GD +
 *   星海 yy/yy1 三条，均实测整曲（320k 10,794,885 / flac 35,536,923）。
 *   无可用替代后端（海棠 wy 各档皆试听、Meting 空回、Vkeys 无网易
 *   端点、念心无 wy.php）；其余四平台未动。内部 version 按约定写 2.0.0。
 * ⚠️ MusicFree 专用，不是落雪（LX Music）音源，千万不要导入落雪！
 *    落雪音源在 ~/workspace/lx-music-crawler/merged/，
 *    文件名是 xixi-merged-vX.js；本文件只能导入 MusicFree App。
 *
 * 这到底是哪个平台的？
 *   不是某一个平台，是网易云音乐 + QQ音乐 + 酷我 + 酷狗 + 咪咕
 *   五个平台合在一个插件里。搜到的每首歌都标了平台：
 *   歌曲自带 _source（wy/tx/kw/kg/mg，给插件分发取链用）和
 *   platform（"网易云音乐"/"QQ音乐"/"酷我"/"酷狗"/"咪咕音乐"，给人看的）。
 *   想只用某一个平台，就导 single/ 下的五个单平台版
 *   （single/ 目录，网易单平台版最新 v1.1.8，酷我单平台版最新 v1.1.9，酷狗最新 v1.1.6，QQ 最新 v1.1.5，咪咕最新 v1.1.3），每个文件只含一个平台。
 *
 * v1.1.0 新增（v1.0.0 只有搜索+播放）：
 *   - 歌词 getLyric：五平台都有。网易/QQ/酷狗 2026-12-01 实测通；
 *     酷我歌词接口本机实测 301“音乐查询失败”（重试+换 rid 兜底仍不通，
 *     手机上可能通，不通时返回空歌词，不影响播放）；
 *     咪咕歌词走官方 listen 接口取 lrcUrl，本机被 440001 地区限制挡住，
 *     手机国内 IP 上可能通，不通返回空歌词。
 *   - 歌单：getTopLists（五平台排行榜都通）、getTopListDetail、
 *     getRecommendSheetTags / getRecommendSheetsByTag（网易/QQ/酷我/酷狗通，
 *     咪咕推荐歌单需登录 Cookie，未提供时返回空列表）、
 *     getMusicSheetInfo（网易/QQ/酷我/酷狗通，咪咕需登录）、
 *     importMusicSheet（支持网易/QQ/酷我/酷狗分享链接或纯数字 ID 导入，
 *     咪咕歌单导入需登录 Cookie，未提供时会明确报错）。
 *
 * 取链后端（v1.0.0 同款，全部 2026-12-01 实测通整曲，不要换）：
 *   wy：Thomas 海棠（星海 yy/yy1 已删，v1.1.5 见文件头；GD 已删，v1.1.4；长青wy1 已删，v1.1.1）
 *   tx：Vkeys（无损 flac 优先；quality=8 真 320k，128k 请求亦走此条回
 *     320k 整曲）、长青QQ、巡回寺（v1.1.13 起 Vkeys 前置、巡回寺降兜底；
 *     tang 已删，2026-12-14/15 连续两天空回复全灭）
 *   kw：念心 kw.php 直链、海棠 kw.php 直链、海棠镜像 kw.php 直链（v1.1.10 新增；
 *     星海kwplay 已删，v1.1.5 见文件头；念心间歇返 13 秒短片且同一地址每次
 *     落点不同，v1.1.7 起跟随重定向取最终直链再验大小）
 *   kg：Thomas 海棠 kg_song_kw.php 主域名连调 3 次 + 海棠镜像兜底（v1.1.10 新增；
 *     星海主/yy1 已删，v1.1.5 见文件头）
 *   mg：溯音 oiapi（128k；320k 派生；flac 回落真 320k，绝不返回假链）
 * 没有放进来的（实测无效/试听/串歌，勿再加）：
 *   Meting 网易/酷我、海棠旧 wy.php（各档皆试听；新 wy_song_kw.php 已进 v1.1.4）、
 *   Tonzhon、lmb520、yunzhiapi、
 *   ikunshare / cenguigui、zrcdy、海棠旧 kgqq/kg.php（404/201；新 kg_song_kw.php 已进 v1.1.5）、简云 vsaa、Huibq、lerd。
 *
 * 实测锚点（2026-12-01，完整 HEAD 验 Content-Length）：
 *   wy 温柔 320k 10,794,885 / flac 35,536,923；tx 晴天 320k 6,519,764 /
 *   flac 186,980,254；kw 晴天 320k 10,792,943；kg 晴天 320k 10,792,943；
 *   mg 晴天 128k 4,317,311 / 320k 派生 10,792,962，泪海 320k 12,130,264。
 * 歌词实测：网易 温柔 lrc 正常；QQ 晴天 JSONP+base64 正常；
 *   酷狗 晴天 krc 接口 68 行完整歌词；酷我 301 不通；咪咕 440001 地区限制。
 * 本文件尚未在 MusicFree App 里实机导入验证，导入后请按上面锚点抽测。
 * 仅供个人学习研究，请勿商用。
 *
 * 文件结构（供 build-singles.js 拆单平台版用，请勿删改分节标记）：
 *   ==== @shared ==== / @platform:wy|tx|kw|kg|mg ==== / ==== @aggregate ====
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
    const st = (res && res.status) || 0;
    const len = parseInt(h["content-length"] || h["Content-Length"] || "0", 10);
    // v1.1.14：3xx 的 content-length 是重定向页自身大小（如 xfabe
    // Express 302 带 308 字节），不能当音频大小；非 2xx 一律走
    // 下面的 Range 兜底（GET 跟随重定向后读 content-range 总量）。
    if (st >= 200 && st < 300 && len > 0) return len;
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

/* ---------- animemusic 酷我后端（v1.1.12 新增，v1.1.14 删除） ----------
   animemusic.bzxhkj.com 2026-12-20 首日全灭、12-21 连续第二天
   全灭（插件同款 JSON 探针 3/3 断连），函数与取链步一并删除。
   若日后复测整曲恢复，可按 git 历史加回。 */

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

// ==== @platform:wy ====
// ---------- 网易云音乐 ----------
// 平台显示名（人看的）/ _source（插件内部分发用）
const WY_NAME = "网易云音乐";

function wyTag(s) {
  return Object.assign({}, s, { _source: "wy", _platformName: WY_NAME, platform: WY_NAME });
}

function formatSongWy(s) {
  // cloudsearch/pc 返回 ar/al/dt；旧 web 搜索返回 artists/album/duration，两套都认
  const artists = s.artists || s.ar || [];
  const album = s.album || s.al || {};
  return wyTag({
    id: String(s.id),
    title: s.name || "",
    artist: (artists.map((a) => a.name).join("、")) || "",
    album: album.name || "",
    artwork: album.picUrl || "",
    duration: s.duration || s.dt || 0,
  });
}

/* 搜索：/api/search/get/web 现返回加密 result（2026-12-01 实测），改走
   POST /api/cloudsearch/pc，实测通 */
async function searchWy(keyword, page) {
  const offset = (page - 1) * 20;
  const data = await postForm(
    "https://music.163.com/api/cloudsearch/pc",
    { s: keyword, type: 1, offset: offset, limit: 20 },
    { Referer: "https://music.163.com/" }
  );
  const songs = (data && data.result && data.result.songs) || [];
  return sortOriginalFirst(songs.map(formatSongWy), keyword);
}

async function getMediaSourceWy(song, q) {
  const id = song.id;
  const steps = [
    // v1.1.15：海棠 wy_song_kw.php 主+镜像两步已删（2026-12-21
    // 全天 nginx 404，路由文件级故障；落雪 v20/v21 同日已删）。
    // 海棠 kw/kg 路由正常、相关链保留。勿加回，除非复测整曲恢复。
    // v1.1.11：星海独立后端兜底（2026-12-13 实测 VIP 整曲，见星海模块注释）。
    async () => xinghaiUrl("wy", song, q),
    // v1.1.12：栖杰 Meting 独立后端兜底（2026-12-14 实测 VIP 整曲，带大小门槛）。
    async () => wyRedirectUrl(
      "https://api.qijieya.cn/meting/?server=netease&type=url&br=" +
      (QIJIEYA_BR[q] || "320") + "&id=" + enc(id), q),
    // v1.1.12：bileizhen 独立后端兜底（2026-12-14 实测 VIP 整曲，带大小门槛）。
    async () => wyRedirectUrl(
      "https://api.bileizhen.top/api/netease?id=" + enc(id) +
      "&level=" + (THOMAS_LEVEL[q] || "exhigh"), q),
    // v1.1.14：xfabe 独立后端兜底（2026-12-21 每周搜寻实测整曲含
    // VIP，固定约 96-100kbps AAC，只作 128k 档链尾，带大小门槛）。
    async () => {
      if (q !== "128k") return null;
      return wyRedirectUrl(
        "https://node.api.xfabe.com/api/wangyi/music?type=mp3&id=" + enc(id), q);
    },
    // v1.1.5：星海 yy/yy1 已删（2026-12-07 复测全站连不上，curl 000），勿加回。
    // v1.1.4：GD 已删（2026-12-06 复测：320k 无链、flac 503；2026-12-10
    //   曾验活 5/5，2026-12-11 又全挂：xyz 521、org 断连），勿加回。
    // v1.1.1：长青wy1 已删（2026-12-03 间歇返回 0.46MB 试听），勿加回。
  ];
  for (const step of steps) {
    try {
      const url = await step();
      if (isUrl(url)) return { url: url.trim() };
    } catch (e) { /* 换下一条 */ }
  }
  // v1.1.14：降级重试——请求档位全灭时用 xfabe 128k 整曲兜底
  // （整曲低码率胜过播不了；只在全灭后触发，不影响正常档位）。
  if (q !== "128k") {
    try {
      const u = await wyRedirectUrl(
        "https://node.api.xfabe.com/api/wangyi/music?type=mp3&id=" + enc(id), "128k");
      if (isUrl(u)) return { url: u.trim() };
    } catch (e) { /* 认命 */ }
  }
  return null;
}

/* 歌词：官方 /api/song/lyric，实测通（温柔 386538 出完整 lrc） */
async function getLyricWy(musicItem) {
  try {
    const data = await getJson(
      "https://music.163.com/api/song/lyric?id=" + enc(musicItem.id) + "&lv=-1&kv=-1&tv=-1",
      { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
    );
    const lrc = (data && data.lrc && data.lrc.lyric) || "";
    if (lrc) {
      const r = { rawLrc: lrc };
      const t = (data.tlyric && data.tlyric.lyric) || "";
      if (t) r.translation = t;
      return r;
    }
  } catch (e) { /* 落空，不影响播放 */ }
  return { rawLrc: "" };
}

/* 歌单曲目全量：playlist/detail（limit 传大值，否则只回前 ~10 首）+ song/detail 分批补全 */
async function getPlaylistSongsWy(id) {
  const detail = toObj(await getJsonOk(
    "https://music.163.com/api/playlist/detail?id=" + enc(id) + "&limit=1000&offset=0",
    { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
  ));
  const result = detail.result || detail;
  const trackIds = (result.trackIds || []).map((t) => t.id);
  const tracks = result.tracks || [];
  if (trackIds.length === 0 || tracks.length >= trackIds.length) {
    return tracks.map(formatSongWy);
  }
  const raw = [];
  for (let i = 0; i < trackIds.length; i += 200) {
    const batch = trackIds.slice(i, i + 200);
    const sd = toObj(await getJsonOk(
      "https://music.163.com/api/song/detail?ids=" + enc(JSON.stringify(batch)),
      { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
    ));
    (sd.songs || []).forEach((s) => raw.push(s));
    if (i + 200 < trackIds.length) await sleep(200);
  }
  return raw.map(formatSongWy);
}

async function getTopListsWy() {
  const res = toObj(await getJsonOk(
    "https://music.163.com/api/toplist/detail",
    { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
  ));
  const list = res.list || [];
  return list.map((x) => ({
    id: String(x.id), title: x.name || ("榜单" + x.id),
    artwork: x.coverImgUrl || "", coverImg: x.coverImgUrl || "",
    description: x.description || "", _source: "wy",
  }));
}

async function getTopListDetailWy(topListItem, page) {
  const songs = await getPlaylistSongsWy(topListItem.id);
  const start = (page - 1) * 100;
  const slice = songs.slice(start, start + 100);
  return { isEnd: start + 100 >= songs.length, musicList: slice };
}

async function getRecommendSheetTagsWy() {
  const res = toObj(await getJsonOk(
    "https://music.163.com/api/playlist/highquality/tags",
    { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
  ));
  const tags = res.tags || [];
  return {
    data: [{
      title: "歌单分类",
      data: tags.map((t) => ({ id: String(t.id), title: t.name, _source: "wy" })),
    }],
    pinned: [{ id: "", title: "全部", _source: "wy" }],
  };
}

async function getRecommendSheetsByTagWy(tag, page) {
  const cat = (tag && tag.id) ? tag.title : "全部";
  const res = toObj(await getJsonOk(
    "https://music.163.com/api/playlist/highquality/list?cat=" + enc(cat) +
    "&limit=20&offset=" + ((page - 1) * 20),
    { headers: { "User-Agent": UA, Referer: "https://music.163.com/" } }
  ));
  const list = (res.playlists || []).map((p) => ({
    id: String(p.id), title: p.name || "", artist: (p.creator || {}).nickname || "",
    artwork: p.coverImgUrl || "", coverImg: p.coverImgUrl || "",
    description: p.description || "", playCount: p.playCount || 0, _source: "wy",
  }));
  return { isEnd: res.more !== true, data: list };
}

async function getMusicSheetInfoWy(sheet, page) {
  const songs = await getPlaylistSongsWy(sheet.id);
  const start = (page - 1) * 30;
  const slice = songs.slice(start, start + 30);
  return { isEnd: start + 30 >= songs.length, musicList: slice, sheetItem: sheet };
}

function parseWySheetId(urlLike) {
  if (!urlLike) return null;
  const s = String(urlLike).trim();
  let m;
  if ((m = s.match(/playlist\?id=(\d+)/i))) return m[1];
  if ((m = s.match(/playlist\/(\d+)/i))) return m[1];
  if ((m = s.match(/^\s*(\d+)\s*$/))) return m[1];
  return null;
}

async function importMusicSheetWy(urlLike) {
  const id = parseWySheetId(urlLike);
  if (!id) return undefined;
  return getPlaylistSongsWy(id);
}

// ==== @platform:tx ====
// ---------- QQ音乐 ----------
const TX_NAME = "QQ音乐";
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
    if (list2.length) return sortOriginalFirst(list2.map(toTrackTx).filter(Boolean), keyword);
  } catch (e) { /* 走 Vkeys 搜索兜底 */ }
  // v1.1.13：Vkeys 搜索第三兜底（官方两条都空时才走）。2026-12-15
  // 测试机出口实测 musicu code 2001 空回、soso HTTP 500 空回，Vkeys
  // search/song 实测晴天/周杰伦 songMID 0039MnYb0qxYhV 首位整曲
  // 可取链；官方正常时不触发，行为不变。
  try {
    const d3 = await getJson(
      "https://api.vkeys.cn/music/tencent/search/song?keyword=" + enc(keyword) + "&page=" + page);
    const list3 = (d3 && d3.code === 0 && d3.data && d3.data.list) || [];
    return sortOriginalFirst(list3.map((it) => toTrackTx({
      songmid: it.songMID,
      songname: it.title,
      singer: (it.singerList && it.singerList.length) ? it.singerList : it.singer,
      albumname: it.album,
      interval: it.interval,
      albummid: (String(it.cover || "").match(/M000([A-Za-z0-9]+)\.jpg/) || [])[1] || "",
    })).filter((t) => t && t.songmid), keyword);
  } catch (e) { return []; }
}

async function getMediaSourceTx(song, q) {
  const mid = song.songmid || song.id;
  const vkeysFlac = async () => {
    if (q !== "flac") return null;
    return pickUrl(await getJson(
      "https://api.vkeys.cn/music/tencent/song/link?mid=" + enc(mid)));
  };
  // v1.1.13：Vkeys q8 前置且放宽到 128k（巡回寺 522 连续多日、单次
  // 失败约 11 秒，Vkeys 同期 1.2–3.8 秒出真 320k；tang 删除后 128k
  // 原只剩巡回寺一条，128k 请求回 320k 整曲属升级）。返回带 songMID
  // 时须与所点 mid 一致，防串歌。
  const vkeys320 = async () => {
    const b = await getJson(
      "https://api.vkeys.cn/music/tencent/song/link?mid=" + enc(mid) + "&quality=8");
    if (b && b.code === 0 && b.data && isUrl(b.data.url)) {
      if (b.data.songMID && String(b.data.songMID) !== String(mid)) return null;
      return b.data.url;
    }
    return pickUrl(b);
  };
  const xunhuisi = async () => {
    const b = await getJson(
      "https://api.xunhuisi.store/API/QQMusic/Song.php?mid=" + enc(mid) + "&type=json");
    return (b && typeof b.music_url === "string" && isUrl(b.music_url))
      ? b.music_url.trim() : pickUrl(b);
  };
  const changqing = async () => {
    const b = await getJson(
      "http://175.27.166.236/kgqq1/qq.php?id=" + enc(mid) +
      "&type=json&level=" + (q === "flac" ? "lossless" : "exhigh"));
    if (!b || (b.code !== 200 && b.code !== "200")) return null;
    return b.data && b.data.url;
  };
  // v1.1.13 顺序（按档位质量排，真 320k/无损在前、192k m4a 兜底）：
  // flac：Vkeys 无损 → 长青 lossless → 巡回寺 → Vkeys 320k（最后兜底保能播）
  // 320k：Vkeys q8 → 长青 exhigh → 巡回寺
  // 128k：Vkeys q8（回 320k 整曲）→ 巡回寺 → 长青 exhigh
  // tang 已删除（tang.api.s01s.cn 2026-12-14/15 连续两天空回复全灭，
  // 其 sq/hq/standard 档位由上述三家覆盖，见 v1.1.13 changelog）。
  const steps = q === "flac" ? [vkeysFlac, changqing, xunhuisi, vkeys320]
    : q === "128k" ? [vkeys320, xunhuisi, changqing]
    : [vkeys320, changqing, xunhuisi];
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

// ==== @platform:kw ====
// ---------- 酷我 ----------
const KW_NAME = "酷我";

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
    // v1.1.14：animemusic 步已删（12-20 首日全灭 7/7 502、12-21
    // 连续第二天全灭 3/3 断连；落雪 v20 同步删链）。勿加回，
    // 除非复测整曲恢复。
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

// ==== @platform:kg ====
// ---------- 酷狗 ----------
const KG_NAME = "酷狗";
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
  return sortOriginalFirst(list.map((r) => kgTag({
    id: r.hash, // 酷狗取链用 FileHash 作 songmid/hash
    albumId: r.album_id,
    album_audio_id: r.album_audio_id,
    title: r.songname,
    artist: r.singername,
    album: r.album_name || "",
    duration: (r.duration || 0) * 1000,
  })), keyword);
}

async function getMediaSourceKg(song, q) {
  const hash = song.id;
  const title = song.title || "";
  const level = THOMAS_LEVEL[q] || "exhigh";
  // v1.1.5：星海主/yy1 已删（2026-12-07 复测全站连不上，curl 000），勿加回。
  // 换 Thomas 海棠 kg_song_kw.php：exhigh 单次出链约 60%（其余 code 200 但
  // url=None“换源度0%”），故同一后端连调 3 次兜底（三发约 94%）；lossless
  // 3/3、standard 1/3（2026-12-07 实测晴天：320k 10,792,943 / flac
  // 55,397,039 / 128k 4,317,292，歌名/歌手已核对）。返回酷我 CDN 直链（换源）。
  // 128k（standard）三次不中再取 320k（exhigh）兜底：只影响音质，不影响能播
  // （咪咕 flac 回落真 320k 也是同款做法）。
  const norm = (t) => String(t || "").toLowerCase().replace(/[(（].*?[)）]/g, "").replace(/[\s·.,\-_!！?？~～'"“”‘’]/g, "");
  const parse = (b) => {
    if (!b || (b.code !== 200 && b.code !== "200")) return null;
    const d = b.data || {};
    if (typeof d.url !== "string" || !/^https?:\/\//.test(d.url) || d.url === "None") return null;
    if (title && d.name && norm(d.name) !== norm(title)) return null; // 歌名对不上拒收，防串歌
    return d.url;
  };
  // v1.1.10：主域名连调失败后切海棠镜像域名 kg_song_kw.php 兜底
  // （同运营方不同域名；2026-12-11 实测晴天 code 200、歌名晴天/
  // 周杰伦、整曲 10,792,943）。镜像单次成功率与主域名同为约 60%，
  // 故镜像也调 2 次；standard 档主/镜像都拿不到再取 exhigh 兜底。
  const MAIN = "https://musicapi.haitangw.net/music/kg_song_kw.php?id=";
  const MIRROR = "https://music.haitangw.cc/music/kg_song_kw.php?id=";
  const attempts = [
    [MAIN, level], [MAIN, level], [MAIN, level],
    [MIRROR, level], [MIRROR, level],
  ];
  if (level === "standard") attempts.push([MAIN, "exhigh"], [MIRROR, "exhigh"]);
  for (const att of attempts) {
    try {
      const url = parse(await getJson(
        att[0] + enc(hash) + "&type=json&level=" + att[1]));
      if (!isUrl(url)) continue;
      const u = url.trim();
      // <1MB 的坏链（试听/残片）换下一次；都坏时返回 null，不返回试听
      const sz = await headSize(u);
      if (sz > 0 && sz < 1048576) continue;
      return { url: u };
    } catch (e) { /* 换下一次 */ }
  }
  // v1.1.11：星海独立后端兜底（海棠主+镜像连调都拿不到时走星海；
  // 2026-12-13 实测晴天 320k 10.29MB/flac 30.17MB，酷狗官方 CDN）。
  try {
    const u = await xinghaiUrl("kg", song, q);
    if (isUrl(u)) return { url: u };
  } catch (e) { /* 星海也失败就返回 null */ }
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

// ==== @platform:mg ====
// ---------- 咪咕音乐 ----------
const MG_NAME = "咪咕音乐";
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
    let r = await probeAudio(seg320, false);
    if (!r.ok) { await sleep(300); r = await probeAudio(seg320, false); } // v1.1.3：320k 探测失败多重试一次再回落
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
  // 咪咕：溯音 oiapi 按“歌名 歌手”查（落雪 v8 同款），一次返回一条。
  // v1.1.3：查询前去掉歌名里的 # 后缀；返回的歌名/歌手与查询不符
  // （错歌/错歌手/翻唱/伴奏）时直接过滤掉，不再把错的显示出来；
  // oiapi 同时返回 contentId 和直链，存下来给播放（_mgUrl）和歌词用。
  const { song, singer } = parseSongSinger(keyword);
  const cleanSong = cleanHashSuffix(song);
  const q = (cleanSong + (singer ? " " + singer : "")).trim();
  if (!q) return [];
  const data = await getJson(
    "https://oiapi.net/api/MiGu_Music?msg=" + enc(q) + "&n=1&type=json"
  );
  const d = (data && data.data) || null;
  if (!d || !d.url) return [];
  const retSong = d.song || d.title || d.songName || "";
  const retSinger = d.singer || d.artist || "";
  // 伴奏直接不要（除非用户点的本身就是伴奏）
  if (/伴奏|纯音乐|instrumental|karaoke/i.test(retSong) &&
      !/伴奏|纯音乐/i.test(song)) return [];
  // 歌名对不上（七里香→我的地盘、曹操→波间带、她的睫毛→黄昏）不要；
  // 单段关键词且返回的歌手就是该词时，是按歌手搜的，放行。
  if (song && baseTitle(retSong) !== baseTitle(song)) {
    if (singer || !singersMatch(retSinger, song)) return [];
  }
  // 歌手对不上（消愁→七月的柿子、像我这样的人→姜育恒、青花→晚风携来曲调）不要
  if (singer && !singersMatch(retSinger, singer)) return [];
  return [mgTag({
    id: String(d.copyrightId || d.id || ""),
    title: cleanHashSuffix(retSong) || keyword,
    artist: retSinger,
    album: d.album || "",
    artwork: d.picture || "",
    _contentId: String(d.contentId || ""),
    _copyrightId: String(d.copyrightId || ""),
    _mgUrl: String(d.url || ""),
    _mgTypes: Array.isArray(d.types) ? d.types : [],
  })];
}

async function getMediaSourceMg(song, q) {
  // v1.1.3：不再拿标题去 oiapi 盲查。优先用搜索时已保存的直链
  // （_mgUrl，搜到的就是哪条就播哪条）；直链带签名可能过期，先探一下，
  // 探不通再走重查。重查先“歌名+歌手”再只“歌名”，n=1..3 并行取，
  // 校验返回的歌名/歌手与所点结果一致，不一致就换下一条，
  // 全都不一致就不放链接（宁可播不出，也不播错歌）。
  const name = cleanHashSuffix(song.title || "");
  const singer = song.artist || "";
  const saved = song._mgUrl || "";
  if (isUrl(saved)) {
    const p = await probeAudio(saved, false);
    if (p.ok) return { url: await miguUpgrade(saved.trim(), song, q) };
  }
  const queries = [];
  if (name && singer) queries.push(name + " " + singer);
  if (name) queries.push(name);
  for (const msg of queries) {
    const cands = await Promise.allSettled([1, 2, 3].map(async (n) => {
      try {
        const b = await getJson(
          "https://oiapi.net/api/MiGu_Music?msg=" + enc(msg) + "&n=" + n + "&type=json");
        return (b && b.data) || null;
      } catch (e) { return null; }
    }));
    for (const r of cands) {
      if (r.status !== "fulfilled" || !r.value) continue;
      const d = r.value;
      if (!mgRecordMatches(d, name, singer)) continue;
      if (Array.isArray(d.types)) song._mgTypes = d.types;
      if (d.contentId) song._contentId = String(d.contentId);
      if (d.copyrightId) song._copyrightId = String(d.copyrightId);
      const base = d.url || d.musicUrl || d.playUrl || pickUrl(d);
      if (!isUrl(base)) continue;
      return { url: await miguUpgrade(base.trim(), song, q) };
    }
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

// ==== @aggregate ====
// ---------- 合集分发：搜索 / 取链 / 歌词 / 歌单 ----------

async function search(keyword, page, type) {
  if (type && type !== "music") return { isEnd: true, data: [] };
  const p = page || 1;
  const jobs = [
    searchWy(keyword, p), searchTx(keyword, p), searchKw(keyword, p),
    searchKg(keyword, p), searchMg(keyword),
  ];
  const results = await Promise.allSettled(jobs);
  const data = [];
  for (const r of results) {
    if (r.status === "fulfilled" && Array.isArray(r.value)) data.push(...r.value);
  }
  return { isEnd: data.length < 20, data };
}

async function getMediaSource(musicItem, quality) {
  const q = MF_TO_Q[quality] || "320k";
  const src = musicItem._source || musicItem.source || "";
  if (src === "wy") return getMediaSourceWy(musicItem, q);
  if (src === "tx") return getMediaSourceTx(musicItem, q);
  if (src === "kw") return getMediaSourceKw(musicItem, q);
  if (src === "kg") return getMediaSourceKg(musicItem, q);
  if (src === "mg") return getMediaSourceMg(musicItem, q);
  throw new Error("未知平台 _source=" + src + "：本插件的搜索结果自带 _source，请用本插件搜索后再播放");
}

/* 歌词：按 _source 分发；任一平台失败都只返回空歌词，绝不让播放失败 */
async function getLyric(musicItem) {
  try {
    const src = musicItem._source || musicItem.source || "";
    if (src === "wy") return await getLyricWy(musicItem);
    if (src === "tx") return await getLyricTx(musicItem);
    if (src === "kw") return await getLyricKw(musicItem);
    if (src === "kg") return await getLyricKg(musicItem);
    if (src === "mg") return await getLyricMg(musicItem);
  } catch (e) { /* 落空 */ }
  return { rawLrc: "" };
}

/* 排行榜：五平台各一组，组名带平台名；某平台失败就跳过该组，不拖垮全部 */
async function getTopLists() {
  const jobs = [
    getTopListsWy().then((d) => ({ title: "网易云音乐·排行榜", data: d })),
    getTopListsTx().then((d) => ({ title: "QQ音乐·排行榜", data: d })),
    getTopListsKw(),
    getTopListsKg(),
    getTopListsMg(),
  ];
  const results = await Promise.allSettled(jobs);
  const out = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    const v = r.value;
    if (Array.isArray(v)) out.push(...v);
    else if (v && v.title && Array.isArray(v.data)) out.push(v);
  }
  return out;
}

async function getTopListDetail(topListItem, page) {
  const src = topListItem._source || "";
  if (src === "wy") return getTopListDetailWy(topListItem, page);
  if (src === "tx") return getTopListDetailTx(topListItem, page);
  if (src === "kw") return getTopListDetailKw(topListItem, page);
  if (src === "kg") return getTopListDetailKg(topListItem, page);
  if (src === "mg") return getTopListDetailMg(topListItem, page);
  return { isEnd: true, musicList: [] };
}

/* 推荐歌单标签：网易+QQ+酷我+酷狗；咪咕需登录，没有标签 */
async function getRecommendSheetTags() {
  const jobs = [getRecommendSheetTagsWy(), getRecommendSheetTagsTx(), getRecommendSheetTagsKw(), getRecommendSheetTagsKg()];
  const results = await Promise.allSettled(jobs);
  const data = [];
  const pinned = [];
  const titles = ["网易云音乐", "QQ音乐", "酷我", "酷狗"];
  results.forEach((r, i) => {
    if (r.status !== "fulfilled" || !r.value) return;
    (r.value.data || []).forEach((g) => {
      data.push({ title: titles[i] + "·" + g.title, data: g.data || [] });
    });
    (r.value.pinned || []).forEach((t) => pinned.push(t));
  });
  return { data: data, pinned: pinned };
}

async function getRecommendSheetsByTag(tag, page) {
  const src = (tag && tag._source) || "";
  try {
    if (src === "wy") return await getRecommendSheetsByTagWy(tag, page);
    if (src === "tx") return await getRecommendSheetsByTagTx(tag, page);
    if (src === "kw") return await getRecommendSheetsByTagKw(tag, page);
    if (src === "kg") return await getRecommendSheetsByTagKg(tag, page);
    if (src === "mg") return await getRecommendSheetsByTagMg(tag, page);
  } catch (e) { /* 落空 */ }
  return { isEnd: true, data: [] };
}

async function getMusicSheetInfo(sheet, page) {
  const src = sheet._source || "";
  if (src === "wy") return getMusicSheetInfoWy(sheet, page);
  if (src === "tx") return getMusicSheetInfoTx(sheet, page);
  if (src === "kw") return getMusicSheetInfoKw(sheet, page);
  if (src === "kg") return getMusicSheetInfoKg(sheet, page);
  if (src === "mg") return getMusicSheetInfoMg(sheet, page);
  return { isEnd: true, musicList: [], sheetItem: sheet };
}

/* 歌单导入：按链接域名识别平台；认不出来就返回 undefined（MusicFree 会提示） */
async function importMusicSheet(urlLike) {
  const s = String(urlLike || "");
  if (/music\.163\.com\/playlist|playlist\?id=\d+/.test(s) || /^\s*\d+\s*$/.test(s)) {
    return importMusicSheetWy(urlLike);
  }
  if (/disstid=|y\.qq\.com|qq\.com\/.*playlist/i.test(s)) {
    return importMusicSheetTx(urlLike);
  }
  if (/kuwo\.cn/i.test(s)) {
    return importMusicSheetKw(urlLike);
  }
  if (/kugou\.com\/songlist|gcid_/i.test(s)) {
    return importMusicSheetKg(urlLike);
  }
  if (/migu\.cn/i.test(s) || /playlistId=\d+/.test(s)) {
    return importMusicSheetMg(urlLike);
  }
  return undefined;
}

/* ---------- 导出：MusicFree 插件标准结构 ---------- */

module.exports = {
  platform: "茜茜合集·五平台",
  author: "Muse for 茜茜",
  version: "2.0.0",
  description: "茜茜合集·五平台：网易云音乐+QQ音乐+酷我+酷狗+咪咕五个平台合在一个插件里，" +
    "搜到的每首歌都标了是哪个平台（platform 字段）。支持搜索、播放、歌词、排行榜、" +
    "推荐歌单、歌单详情与歌单导入。咪咕推荐歌单/歌单导入需登录 Cookie，未提供时返回空。",
  cacheControl: "no-cache",
  supportedSearchType: ["music"],
  hints: {
    importMusicSheet: [
      "网易云：歌单-分享-复制链接（music.163.com/playlist?id=数字）或直接输入纯数字歌单ID",
      "QQ音乐：分享链接（含 disstid）或直接输入歌单 ID",
      "酷我：歌单详情页链接（playlist_detail/数字）或直接输入纯数字歌单ID",
      "酷狗：歌单链接（含 gcid_数字 或 /songlist/数字.html）",
      "咪咕：歌单导入需要登录 Cookie，未提供时无法导入",
    ],
  },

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

/*!
 * @name 清音集音源
 * @description 七大平台(wy/tx/kw/kg/mg/qs/bili)合并音源｜以 1010音源 v1.2.0 为骨架，2026-11-30 实测整理
 * @version 16.33.0
 * @author Muse for 茜茜 (based on 1010 / Lincoln, MIT)
 * @license MIT
 * @update 2027-01-01
 * v7.07 起音源名固定为「清音集音源」, 以后修复只升版本号不再改名, 免得宿主去重失效新旧并存。
 * @changelog
 *   v16.33.0 (2027-01-02) 茜茜截图: 酷狗超时40s/哔哩解析失败/
 *     QQ 20.8s降档。实测根源与修法: ①酷狗星海502上游403、Thomas
 *     单次换源度0%或挂死, 改.net无损/exhigh/standard多路错峰重试
 *     (单路5.5s封顶, 按档取hash, probe验总量), 镜像/星海兜底。
 *     ②哔哩搜索无buvid cookie被412风控, 改先取spi buvid3/4缓存
 *     带Cookie请求; 探活先akamaized免Referer镜像组。③QQ巡回寺
 *     间歇挂死, 错峰2.8s->900ms启动长青, 巡回寺5s封顶。④总时限
 *     与宿主10s/档对齐, probe/星海超时收紧。未在用户手机实测。
 *   v16.32.0 (2027-01-02) 茜茜发来 21 个落雪音源逐个五平台实测,
 *     只并实测整曲且现有音源没有的新上游: 新增溯音 oiapi 酷我链
 *     (oiapi.net/api/Kuwo br=2, 《成都》整曲328s/7.05MB实测,
 *     歌名歌手严格复核+验大小, br=4 兜底), 排海棠双域之后、
 *     星海之前。此前海棠酷我回6秒片段+星海限流时酷我全灭。
 *     其余新音源的上游或要内嵌密钥(HYW/K×H/妖狐等, 不提取他人
 *     密钥)、或403来源限制、或522/连接重置、或只回试听片段,
 *     均不并。删除 injahow 网易链(实测两首都是30秒试听片段)。
 *     未在用户手机实测。
 *   v16.31.0 (2027-01-02) 查"登录状态已过期"根源, 逐条实测
 *     每条链(晴天/温柔/残荷听雨, 320k, 咪咕128k)后删坏链:
 *     ①栖杰网易+栖杰QQ: 接口回 PHP Deprecated HTML、无重定向,
 *       免费歌《温柔》也一样, 已坏, 删(此前排网易第一, 每首
 *       先浪费约2秒)。②GDStudio网易: 521 源站宕机, 删。
 *     ③海棠QQ: 20秒无响应挂死, 降到 QQ 链尾+3秒封顶;
 *       QQ 活链排前: 巡回寺(2.4s整曲6.5MB)第一、长青第二
 *       (6s整曲但55MB FLAC)。④酷我海棠.cc(1.5s)排到
 *       .net(5.2s)前面。⑤酷狗加回 Thomas 主域名 .net
 *       (5.6s整曲, .cc 当日挂死/断连)排星海后、.cc 链尾4s。
 *     ⑥咪咕星海排第一, 官方/PC(境外地区限制, 国内待测)
 *       其后, 溯音/XCVTS(当日系统繁忙/502)链尾。
 *     ⑦假成功根源: direct/重定向/mobi 链此前大小未知(size=0)
 *       也放行, 上游回的6秒登录提示片段只要拿不到总量就被
 *       当整曲; 现大小未知一律拒收落下一条同平台链。非
 *       direct 的 JSON 链(巡回寺/海棠/Thomas)此前只做连通性
 *       预检, 现同样 probe 验音频头+总量门槛。
 *     ⑧星海限流根源: xhGet 见 tk_mismatch 就换令牌重试,
 *       而失败响应几乎都带 tk_mismatch, 等于每次失败请求
 *       翻倍, 实测连打触发网关 429 后所有星海链一起死;
 *       现不再重试, 429 后冷却60秒不再发星海请求。
 *     ⑨全部链失败的报错清洗上游登录话术, 不原样上抛。
 *     未在用户手机实测。
 *   v16.30.0 (2027-01-01) 修音源导入不进去/加载超时初始化失败
 *     (用户截图)。根源: v16.28 做 QQ 链重排时把新链写进了
 *     PLATFORM_QUALITY.tx(音质表)而不是 CHAIN.tx, 音质表里塞了
 *     带函数的链路对象, inited 上报 qualitys 带函数, 宿主
 *     postMessage 结构化克隆直接抛错, ready 永远发不出去,
 *     重试3次都超时; 同时真正的 CHAIN.tx 还是旧链、QQ 音质
 *     被 selectQuality 过滤后永远降到 128k。现: 音质表恢复
 *     flac/320k/128k, QQ 新链(长青第一统一 lossless 验真、
 *     巡回寺6s、海棠4s、栖杰尾链, 删落月/Vkeys/巡回寺重试)
 *     真正写进 CHAIN.tx; 注册时 qualitys 只报字符串, 防再犯。
 *     音源名固定「清音集音源」不再改名。未在用户手机实测。
 *   v16.29.0 (2027-01-01) 修酷狗测试解析失败(用户截图 6/7, 酷狗
 *     6.9s 无返回)。实测根源: 海棠酷狗镜像间歇挂起(多次 8s 无
 *     响应、偶通)、主域名 musicapi.haitangw.net 空回挂死, 两条
 *     排前面占满错峰窗口, 星海排第三 5.6s 才启动被 10s 总时限
 *     卡掉。星海单独实测: 320k 2.5s(含令牌)/128k 0.43s 出整曲
 *     (酷狗官方 CDN, 晴天 320k 总量 10,792,943)。改: 酷狗链
 *     星海排第一、海棠镜像兜底、删海棠主域名; 星海返回的酷狗
 *     http 直链升 https(实测同对象 206 整曲, 避安卓明文拦截)。
 *     未在用户手机实测。
 *   v16.28.0 (2027-01-01) 修 QQ 超时24.5s/酷我超时33s(用户截图)。
 *     实测根源: ①QQ 长青 exhigh/standard 返回76KB占位短片(标称
 *     10.29MB假成功)、只有 lossless 是真整曲(晴天55MB FLAC/
 *     稻香26MB/Shape of You 27MB), 且未缓存时要5-10s, 旧版排尾
 *     +5s封顶根本等不到; 巡回寺未命中挂起>8s、Vkeys空回、海棠
 *     QQ会员假成功/挂起。改: 长青排第一、统一走 lossless 并
 *     probe验真实大小(占位短片拒收, 温柔即此类)、超时12s;
 *     删 Vkeys 两条与巡回寺重试(挂死占请求池); QQ总时限15s。
 *     ②调度改错峰启动: 此前全部链路并行启动, 挂死链占满宿主
 *     12线程请求池, 活链和下一平台(酷我)全堵在队列里超时。
 *     现第一条先跑, 失败或2.8s未回才启动下一条(咪咕1.5s),
 *     快链成功时不再白发一堆请求。③酷我官方mobi 4路并行改2路,
 *     直链探活放宽到8s; 酷我总时限14s。未在用户手机实测。
 *   v16.27.0 (2027-01-01) 单独音源交付, 只修 QQ 超时(用户截图
 *     QQ 16.5s 超时、其他平台正常)。实测: 巡回寺缓存命中 0.6s
 *     整曲、未命中挂起>10s 或 522 间歇; Vkeys 连接重置/空回;
 *     海棠QQ 会员歌假成功(已拒收); 长青QQ 挂起; 星海QQ 403
 *     卡密墙; GD tencent 503; XCVTS/oiapi QQ 已下架。改: 巡回寺
 *     排第一 5s 封顶 + 3s 后自动重试一条; Vkeys/海棠 4s 快速
 *     跳过; 新增长青QQ(320k/flac 尾链)与栖杰 Meting tencent
 *     尾链(免费歌); QQ 总时限 9s。其他平台链路不动。导入后请
 *     停用/删除旧的合集音源, 只留这一条启用。未在用户
 *     手机实测。
 *   v16.26.0 (2027-01-01) 修多平台超时(用户截图: QQ/酷我/酷狗/
 *     咪咕超时、哔哩解析失败, 只有汽水可用)。2027-01-01 实测:
 *     酷我海棠双域302整曲、酷狗海棠镜像整曲、咪咕星海128k整曲
 *     其实都通, 坏在先撞flac(酷我海棠只出mp3、星海flac回落128k
 *     被探活拒)又并发堵请求池; QQ三链全挂(巡回寺522、Vkeys
 *     空回、tang断连)。改: QQ删tang死链、Vkeys排第一且扩到
 *     128k、巡回寺6s超时、新增海棠QQ尾链(严格拒假成功: 会员歌
 *     返回"无法解析"+size 0直接拒收); 酷我删animemusic死链;
 *     单链超时8s->6.5s、总时限12s->10s, 失败更快降档; 哔哩
 *     探活并发8条->4条少占请求池。软件v6.93同步改测试逐个
 *     平台测、先测320k、超时继续降档。未在用户手机实测。
 *   v16.25.0 (2026-12-30) 咪咕延迟修复(用户反馈测试很久才出、
 *     播放一秒自动暂停): 实测官方3.56s/PC 3.41s才回、星海断开、
 *     溯音系统繁忙、XCVTS 502。咪咕7条链改近乎同时启动(原错峰
 *     最长3s)、单链超时收紧(官方/PC 4.5s、星海5s、溯音3s、
 *     XCVTS 3.5s)、官方/PC/星海跳过Range预检(最长省3.5s且不
 *     误杀拒Range的官方CDN, 软件v5.9播放守卫兜底换通道)、
 *     咪咕总时限12s->9s失败更快切其他平台。未在用户手机实测。
 *   v16.23.0 (2026-12-30) 修哔哩在清音集里解析失败(手机截图
 *     0.9s 无返回): 根源是请求头——音源在沙箱里把 Referer/UA 剥掉,
 *     安卓原生层又自动补 Referer=<域名根>/, 哔哩 akamaized 直链
 *     带这种 Referer 实测 403(不带/带 www.bilibili.com 实测 206),
 *     api 搜索带 api 域名 Referer 实测回风控页。现宿主有原生通道
 *     (window.__qyNativeHost)时不剥头, 哔哩探活带 www.bilibili.com
 *     Referer; 软件 v5.7 同步去掉原生层自动补 Referer。未在用户
 *     手机实测。
 *   v16.22.0 (2026-12-30) 修 v16.20 写错位置的大 bug：网易新链路表
 *     被误写进 PLATFORM_QUALITY.wy（音质表），selectQuality 拿到
 *     链路对象当音质，网易各链 level/br 全对不上、onlyQuality 链
 *     被过滤，旧的海棠死链还留在 CHAIN.wy 最前面——这就是手机上
 *     网易超时的一大原因。现音质表恢复 flac/320k/128k，新链序
 *     栖杰/bileizhen/星海/GDStudio/injahow 真正写进 CHAIN.wy 并删
 *     海棠两条死链；selectQuality 只认字符串音质、兜底 128k。
 *     未在用户手机实测。
 *   v16.21.0 (2026-12-30) 继续深测：哔哩音轨实际约 64-184kbps，
 *     声明音质改只报 128k 不虚标 320k；哔哩内部请求超时收紧
 *     （分P/取链 4.5s、探活 3s）防多候选叠加超总时限；酷狗删
 *     与主链完全相同的“重试”链（同 URL 并行跑两遍白占请求池）。
 *     未在用户手机实测。
 *   v16.20.0 (2026-12-30) 深查手机截图（网易超时/哔哩解析失败/
 *     酷我128k·php）：①哔哩此前只试一条镜像直链就判死——实测
 *     BV1WD2MzPE8k 不带 Referer 全部镜像 403、带上 206。现按
 *     候选视频逐个试、每条视频全部音轨全部镜像并行验（不带
 *     Referer 验，和播放器一致），一条不行换下一条视频；
 *     ②网易海棠 wy 接口现 404、injahow 变 30 秒试听且慢，
 *     链序改栖杰/bileizhen/星海/GDStudio/injahow，删海棠死链；
 *     ③调度总时限 25s->12s 与宿主 13-15s 调用超时对齐，超时
 *     未落定的慢链记失败冷却，不再每首歌重堵；错峰间隔压缩；
 *     ④直链缓存 3 小时->20 分钟（签名 CDN 链接会过期）；
 *     ⑤probeAudio 用宿主回传的最终地址（酷我 php->CDN mp3）、
 *     认 m4a/Ogg/WAV 头；precheck 对 401/403 也判死；
 *     ⑥酷我 direct 只接 320k/128k 且 level 按音质走（128k 不再
 *     拿 exhigh 文件冒充标注）。未在用户手机实测。
 *   v16.19.0 (2026-12-30) 一次性大排查：修无 ID 时缓存键只有
 *     平台+音质、不同歌共用一条缓存直链的串歌问题（缓存键带
 *     歌名/歌手/专辑）；海棠/XCVTS 歌名包含匹配收紧（《晴天娃娃》
 *     不再冒充《晴天》、歌名对不上歌手对上也不放行）；歌手粗匹配
 *     不再子串乱命中；酷狗 hash 按请求音质向下找、不拿高音质
 *     hash 冒充低音质；直链大小门槛按原歌时长缩放，短歌/间奏
 *     不再被当短片段拒收。未在用户手机实测。
 *   v16.18.0 (2026-12-30) 复查对版：汽水/哔哩补电影版/主题曲/
 *     片尾曲/插曲/纪念版/混音/串烧/组曲等版本词；哔哩标题去掉
 *     歌手和MV/官方后必须就是歌名, 《晴天娃娃》不再冒充《晴天》；
 *     汽水/哔哩都按原歌时长验候选(循环版/现场长版/45秒片段拒收),
 *     汽水多一个歌手(合唱版)拒收。未在用户手机实测。
 *   v16.17.0 (2026-12-30) 一次性大排查：汽水/哔哩版本拒收表补
 *     国语/普通话/闽南语/方言/女生版/男生版/合唱/对唱/器乐/
 *     萨克斯/小提琴/二胡/古筝/慢版/快版/变速/阿卡贝拉等；
 *     哔哩按版本词出现次数比，歌名本身带Live时再多一个Live
 *     也是错版。未在用户手机实测。
 *   v16.16.0 (2026-12-30) 连续排查十遍后补漏：哔哩/汽水版本词
 *     拒收表补吉他版/英文/日韩/童声/升降调/重录/男版女版，
 *     此前哔哩标题带吉他版等可能被当原版。未在用户手机实测。
 *   v16.15.0 (2026-12-30) 版本匹配再排查：汽水原唱/官方/高清版
 *     此前配不上、歌手带 feat./多歌手配不上，现放行原版别名与
 *     feat. 写法；DJ/现场/不插电/独唱/合唱/粤语/重制/新版等
 *     版本词补进拒收表，是什么版本配什么版本；汽水短片段
 *     (<=33秒)拒收。哔哩搜索改为标题必须含歌名+歌手(UP主
 *     不是歌手不算)、版本词拒收、短片段拒收、标题最短优先，
 *     不再拿翻唱/其他歌手版本凑数。未在用户手机实测。
 *   v16.13.0 (2026-12-30) 汽水搜索超时修复：星海 qs.php 单点不稳
 *     （本机实测空回复/504），改火山引擎 v2/search/type 直连搜歌
 *     为主（无密钥，2026-12-30 本机实测返回汽水 track 列表）、
 *     星海 qs.php 双域（yy.kxwa.top / zrcdy.dpdns.org）备搜，
 *     三线竞速谁先回用谁；汽水没传歌曲 ID 时音源自己按歌名+歌手
 *     搜 ID，不再直接报缺少 ID；取链改 Luna 官方直连在前、
 *     星海在后竞速。清音集自 v3.4 起音源取消内置、改外置导入
 *     一次自动保存，本文件即外置音源。未在用户手机实测。
 *   v16.12.0 (2026-12-30) 修酷我“登录状态已过期/6秒片段”：根源是海棠
 *     酷我两条 direct 直出链此前只查连通性，上游回登录过期提示或
 *     试听短片段也会被当成功、后面的星海/animemusic/官方mobi 根本
 *     没机会。现 direct 链改 probeAudio 验音频头+总量，大小门槛
 *     128k≥1MB、320k≥2MB、flac≥5MB 且须真 FLAC 头，短片段直接
 *     拒并自动落下一条酷我链（不切平台、不让用户登录）；星海链
 *     同样加已知大小门槛。2026-12-30 实测海棠《借漫天的雪》
 *     rid=688041413 整曲 11,280,496 字节通过门槛；animemusic
 *     当日请求超时（仍保留兜底）。咪咕未动，今早复查溯音/XCVTS
 *     仍未恢复，真能取链仍星海一条 128k。未在用户手机实测。
 *   v16.11.0 (2026-12-25) 网易新增 injahow Meting 链尾（独立运营方，
 *     无卡密）：api.injahow.cn/meting/?server=netease&type=url&id=
 *     302 跳网易官方 CDN，接口带 ACAO:* 网页版可直连；实测
 *     id=591321 整曲 6,843,080、MP3 帧头 320kbps、Range 206。
 *     br 参数被忽略、固定出 320k mp3，故只接 128k/192k/320k，
 *     flac 请求不冒充、不走此链；带大小门槛拒试听片段。
 *     其 tencent 腿实测返回空、kugou/kuwo 参数被忽略回落网易，
 *     均不采用。咪咕链未动，真能取链仍星海一条 128k。
 *   v16.9.0 (2026-12-24) 拆用户提供的蓝克音乐-1.1.3.js：无咪咕音频上游（只有咪咕MV+星海旧域名）；
 *     QQ迟言cyapi/chksz需apikey（文件内为作者的，未挪用）、酷狗走内嵌独家音源v9作者服务器（未抄）、
 *     汽水moro为作者配置服且其酷我通道已被风控、网易enhance/outer实测null/404无ACAO，均不采用。
 *     唯一新免卡密公开链：酷我官方 mobi convert_url_with_sign 游客身份轮询（蓝克称国内可给整曲），
 *     已按公开接口自行实现加为酷我链尾，带bitrate门槛（试听片段bt<96直接拒）+大小门槛；
 *     本机境外实测 code407 地区限制、ACAO:*，国内手机待实测，未宣称修好，失败自动落回原有链。
 *   v16.8.0 (2026-12-24) 按用户要求拆用户提供的拾光/lxgateway 两文件：
 *     免卡密公开接口可整合的只有拾光咪咕PC官方链
 *     app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0
 *     (contentId+copyrightId+toneFlag=PQ, Channel头, 无卡密),
 *     已按公开接口自行实现加为咪咕第二链(官方直连之后、星海之前);
 *     Muse境外实测 cannotCode 440001 当前地区无法提供、无直链,
 *     国内手机可能走通, 需手机实测, 不宣称已修好; 只回PQ档,
 *     320k/flac请求不冒充、落回星海等后续链。拾光其余免卡密候选
 *     实测超时/连不上/521或已有, 未硬塞; 残像/云萌阁/温咪咕/HYW等
 *     带作者token/卡密及lxgateway作者网关访问路径未抄入、未使用。
 *   v16.7.0 (2026-12-24) 汽水新增第二上游 Luna 官方直连兜底
 *     （星海 qs 之后）：beta-luna seo_track 取 vid + volcengine
 *     票据取链，无卡密；2026-12-24 实测《残荷听雨》全曲
 *     206 audio/mp4（该曲仅约65kbps m4a，定位兜底不虚标音质，
 *     票据接口无 ACAO、网页版可能被跨域拦，App 不受限）。
 *   v16.6.0 (2026-12-24) 咪咕新增星海新域名链（排官方直连之后、
 *     溯音/XCVTS 之前）：星海旧域名 zddyr 系列被封后统一改
 *     yy.kxwa.top，2026-12-24 实测 source=migu&songmid=songId
 *     （晴天 600930000002751847）无卡密 code 200 返回咪咕官方
 *     CDN 直链、Range 206 真可播、接口带 ACAO:* 网页版可直连；
 *     注意传 copyrightId 会 502，必须传 songId。限制：请求
 *     128k/320k/flac 实测全部只回 128k mp3，本链定位 128k
 *     兜底、不虚标高音质；无鉴权调用有 QPS/额度限制，限流时
 *     自动落回溯音/XCVTS。同轮其他平台不一样的上游逐个实测
 *     16 个（云汐/晴亮/ikun/nanorocky/chksz/妖狐/聆澜/lerd/
 *     溯音酷我/汽水VIP/ffapi 等）均未测通（关闭/超时/404/
 *     需卡密/链接 410），未硬塞，维持原链。需手机实测咪咕。
 *   v16.5.0 (2026-12-24) 新增哔哩哔哩(bili)平台：听歌软件里有
 *     QQ/网易/酷狗/酷我/咪咕/汽水/哔哩哔哩七个平台，此前音源只有
 *     前六个、哔哩歌没源可播，本版补齐。哔哩链走官方公开接口
 *     （无卡密无密钥）：pagelist 取 cid、playurl(fnval=4048) 取
 *     DASH 音频轨；有 bvid 直接用，没有就按歌名+歌手官方搜索。
 *     音质：320k 取最高码率轨（实测约 184-263kbps AAC，个别视频
 *     有更高档），128k 取约 128kbps 轨；哔哩没有 flac 档、不虚标。
 *     直链优先选 akamaized 镜像：2026-12-24 实测《晴天》
 *     BV1BZbSzZEGT、《起风了》BV1ft4y1G7so 该镜像不用 Referer
 *     即可 Range 206 播放且带跨域头，bilivideo 镜像无 Referer
 *     会 403、只作兜底。注意：api.bilibili.com 未开放跨域，网页版
 *     听歌软件里哔哩取链可能被浏览器拦截（拦截时自动切其他平台
 *     同曲）；落雪等原生 App 不受跨域限制。需手机实测。
 *   v16.4.0 (2026-12-24) 咪咕新增官方直连链（排第一，失败自动落回
 *     溯音/XCVTS，原链不变）：据 moxi 云更新音源 2026-12-24 13:00
 *     构建（成员宇宙音源称咪咕当轮真实取链成功）中公开的咪咕官方
 *     接口 app.c.nf.migu.cn/MIGUM2.0/strategy/listen-url/v2.4
 *     （songId=歌曲ID，toneFlag PQ/HQ/SQ 对应 128k/320k/flac，
 *     channel 头，无卡密无密钥），按公开接口自行实现，未挪用任何
 *     他人卡密/密钥。注意：Muse 服务器在境外，2026-12-24 实测该
 *     接口返回 code 200000“歌曲下线暂不支持播放”（疑地区限制），
 *     未能在境外验证取链成功；国内手机网络/落雪 App 环境可能走通，
 *     需手机实测。网页版该接口无 ACAO 跨域头、浏览器可能拦截，
 *     拦截时自动落回溯音/XCVTS，不影响其他平台。
 *   v16.3.0 (2026-12-23) 新增汽水音乐(qs)平台：据 Jun Music 音源监测台
 *     候选逐个实测，星海汽水后端 yy.kxwa.top/lx/api/?source=qs 无需卡密
 *     即可取链（2026-12-23 用真实汽水歌曲《残荷听雨》小小虾
 *     track_id 7655688045702989870 实测：128k/320k/flac 三档均 code 200
 *     返回抖音 CDN 直链，接口带跨域头 ACAO:*，网页版可直连）；星澜的
 *     yy.zddyr.top 主线路连不上、zrcdy 备用线路未授权额度已用完需密钥，
 *     三音源融合内嵌解析超时，HYW 虽测通但走作者代理不采用。qs 链走
 *     星海匿名令牌流程、失败回落无令牌直连，返回 data.url/source_url
 *     并按星海汽水协议拼接 key。注意：qs 取链需要汽水歌曲 ID
 *     (songmid/track_id)，无 ID 时如实报错。
 *   v16.2.0 (2026-12-23) 咪咕多后端兜底：据茜茜音源库 v25（2026-12-22）与
 *     当日实测，咪咕原唯一后端溯音 oiapi 连续多日 code -2 系统繁忙；
 *     库内其余咪咕后端逐一复测：GD migu source 已不支持、海棠 mg 522、
 *     hhlqilongzhu 空回、鱼 ceseet 返回 HTML、HYW 走作者代理+内置卡密
 *     （按音源库规则不挪用他人卡密）。新增独立后端 XCVTS
 *     (api.xcvts.cn/api/music/migu?gm=歌名 歌手&n=1&num=1&type=json，
 *     响应 code=200/music_url/title/artist，带歌名歌手防串歌校验)两条
 *     兜底链排在溯音之后；2026-12-23 实测 XCVTS 上游咪咕搜索被限
 *     返回 502、溯音仍 -2，两家任一恢复即自动可用，无需再换版；
 *     两家同时故障时咪咕仍取不到链，播放请切 QQ/酷狗同曲。
 *   v16.1.0 (2026-12-23) 网页兼容修复：浏览器环境下不再发送浏览器禁止伪造的
 *     User-Agent/Referer/Cookie/Host/Origin/Content-Length/Connection 请求头
 *     （此前在网页版听歌软件里这类头会触发跨域预检/被拦截，导致能用的链路
 *     被误判失败）；落雪等原生 App 环境保持 v16.0.0 原样发送，不影响原有可用性。
 *     X-Token 等业务头保留，由宿主决定直连或降级；直链 Range 探活保留，
 *     配合新版听歌软件的探活兼容（跨域读不到文件头不再误杀能播的直链）。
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
 *   v11.0.0 (2026-12-05) 与桌面版 v11 同步：椰子音源修好网易+酷狗。
 *     网易新增“Thomas网易”（musicapi.haitangw.net/music/wy_song_kw.php）：
 *     320k 11/11 整曲 10,794,885、128k 2/2、flac 2/2 真 FLAC 35,536,923；
 *     酷狗新增“Thomas酷狗”（同站 kg_song_kw.php）主+重试两条链路并行兜底
 *     （单次约 60% 概率返回直链，其余 url=None），晴天 320k 10,792,943、
 *     128k 4,317,292、flac 55,397,039 均已实测整曲。星海/GD 保留作兜底。
 *   v10.0.0 (2026-12-04) 桌面版删掉错文件率升高的 QQ“长青QQ”链路
 *     （http://175.27.166.236/kgqq1/qq.php，12-03 错文件 1/5、今日 3/7，
 *     持续恶化）；手机版不含 http 明文链路，本来就没有这条，仅版本号
 *     同步升到 10.0.0，链路与 v9 手机版完全相同。酷狗星海主/yy1 今日
 *     已恢复（均 ✅ 10,792,943）。
 *   v9.0.0 (2026-12-02) 与桌面版 v9 同步升级版本号，链路与 v8 手机版完全相同。
 *     桌面版 v9 删掉的网易“长青wy1”是明文 http 链路，手机版本来就没有，
 *     故手机版无链路变化。2026-12-02 复测：wy 星海GD/主/yy1、tx、kw、kg、
 *     mg 全部链路均通全曲（见桌面版 v9 changelog 与复测日志）。
 *   v8.0.0 (2026-12-01) 手机版：链路与 v7 手机版完全相同，仅版本号升级。
 *     MusicFree 大收集实测有效的两条新后端（网易长青wy1、QQ长青QQ）都是
 *     明文 http 的 IP 地址，无 https，手机版按惯例不含明文 http 链路，故未合入
 *     手机版；要用这两条新后端请用桌面版 v8。kw/kg/mg 在 MusicFree 插件
 *     里也没找到有效新后端（见桌面版 v8 changelog）。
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

// v16.1.0: 网页环境识别。落雪原生 App 的音源沙箱里没有 window/document，
// 行为与 v16.0.0 完全一致；网页版听歌软件里则剥离浏览器禁止伪造的请求头。
const IS_BROWSER = typeof window !== 'undefined' && typeof document !== 'undefined'
const BROWSER_FORBIDDEN_HEADERS = new Set(['user-agent', 'referer', 'cookie', 'host', 'origin', 'content-length', 'connection'])
function sanitizeHeaders(headers) {
  const out = {}
  // v16.23: 清音集安卓版宿主有原生网络通道(__qyNativeHost), 能带
  // Referer/UA, 不剥; 只有纯网页版才剥浏览器禁改头。剥掉 Referer
  // 会让哔哩搜索被风控、直链探活被原生层补错 Referer 弄成 403。
  const nativeHost = typeof window !== 'undefined' && !!window.__qyNativeHost
  Object.keys(headers || {}).forEach(k => {
    if (IS_BROWSER && !nativeHost && BROWSER_FORBIDDEN_HEADERS.has(k.toLowerCase())) return
    out[k] = headers[k]
  })
  return out
}

// ==================== 可调参数 ====================
const CFG = {
  reqTimeout: 6500,     // 单条链路超时(ms) —— v15 放宽到 10s，手机网络慢时不误杀
  concurrent: 3,         // v15 起调度改为错峰竞速（见 getUrl），此值仅保留兼容
  cacheTTL: 20 * 60 * 1000,  // 缓存有效期 20 分钟（签名直链会过期）
  cacheMax: 600,         // 缓存最大条目
  failThreshold: 3,      // 连续失败多少次后降权
  cooldown: 10 * 60 * 1000,      // 降权冷却时间 10 分钟
  enablePrecheck: true,  // 对取到的直链做可播放性预检
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

// ==================== 平台与音质 ====================
const PLATFORM_NAMES = { wy: '网易云音乐', tx: 'QQ音乐', kw: '酷我音乐', kg: '酷狗音乐', mg: '咪咕音乐', qs: '汽水音乐', bili: '哔哩哔哩' }

const PLATFORM_QUALITY = {
  wy: ['flac', '320k', '128k'],
  tx: ['flac', '320k', '128k'],
  kw: ['flac', '320k', '128k'],
  kg: ['flac', '320k', '128k'],
  mg: ['flac', '320k', '128k'],
  qs: ['flac', '320k', '128k'],
  bili: ['128k'],
}

const HIRES = new Set(['24bit', 'flac', 'flac24bit', 'hires', 'master', 'atmos'])

// ==================== HTTP 层 ====================
function httpGet(url, opts = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      method: opts.method || 'GET',
      timeout: opts.timeout || CFG.reqTimeout,
      headers: sanitizeHeaders(Object.assign({ 'User-Agent': UA }, opts.headers || {})),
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
      const allQ = ['flac24bit', 'flac', '320k', '192k', '128k']
      const qi = allQ.indexOf(quality)
      const order = qi >= 0 ? allQ.slice(qi).concat(allQ.slice(0, qi).reverse()) : allQ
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
    case 'qs': return pickField(mi, ['songmid', 'track_id', 'trackId', 'id'])
    case 'bili': return pickField(mi, ['bvid', 'songmid', 'id'])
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
  const parts = s => String(s).split(/[\/、,&]|\s*(?:feat\.?|ft\.?|with)\s*/i)
    .map(x => x.replace(/[\s·。.]/g, '').replace(/原唱$/, '').toLowerCase()).filter(Boolean)
  const A = parts(a), B = parts(b)
  if (!A.length || !B.length) return true
  const eq = (x, y) => x === y || x === y + '乐队' || x === y + '组合' ||
    y === x + '乐队' || y === x + '组合'
  return A.some(x => B.some(y => eq(x, y)))
}

/** 音质选择：请求音质不存在时向下取最接近档位 */
function selectQuality(requested, list) {
  list = (Array.isArray(list) ? list : []).filter(x => typeof x === 'string')
  if (!list.length) return '128k'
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
function probeAudio(url, wantFlac, hop, ms) {
  hop = hop || 0
  return new Promise(resolve => {
    let settled = false
    const done = v => { if (!settled) { settled = true; resolve(v) } }
    // v15: 探活预算 3.5s -> 7s（栖杰 302+CDN 首字节实测 3.17–5.20s，旧预算误杀）
    const timer = setTimeout(() => done({ ok: false, size: 0 }), ms || 6000)
    try {
      request(url, { method: 'GET', timeout: (ms || 6000) - 500, headers: sanitizeHeaders({ 'User-Agent': UA, Range: 'bytes=0-1023' }) }, (err, res) => {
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
        const b0 = body && body.length ? (typeof body === 'string' ? body.charCodeAt(0) : body[0]) : 0
        const b1 = body && body.length > 1 ? (typeof body === 'string' ? body.charCodeAt(1) : body[1]) : 0
        const isMp3 = head.slice(0, 3) === 'ID3' || (b0 === 0xFF && (b1 & 0xE0) === 0xE0)
        const isM4a = head.slice(4, 8) === 'ftyp'
        const isOggWav = head.slice(0, 4) === 'OggS' || head.slice(0, 4) === 'RIFF'
        if (wantFlac) {
          if (head.slice(0, 4) !== 'fLaC') return done({ ok: false, size: 0 })
        } else if (!isMp3 && !isM4a && !isOggWav && !/audio/i.test(ct)) {
          return done({ ok: false, size: 0 })
        }
        // 宿主跟重定向后回传最终地址（如酷我 kw.php -> 酷我 CDN mp3），
        // 播放器直接播 CDN，不再每次经 php 接口跳转
        const finalUrl = (res && (res.finalUrl || res.url)) || url
        done({ ok: true, size: total, finalUrl: /^https?:\/\//.test(finalUrl) ? finalUrl : url })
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
    const normName = s => String(s).toLowerCase().replace(/[\s·.,\-_!！?？~～'"“”‘’()（）\[\]【】]/g, '')
    const dn = normName(d.name), cn = normName(ctx.name)
    let nameOk = dn === cn
    if (!nameOk && dn.indexOf(cn) === 0) {
      nameOk = /^(版|ver|version|完整版|原版|原唱版?|官方版?|高清版?|无损版?|hires版?|mv版?|正式版|单曲版|专辑版)$/.test(dn.slice(cn.length))
    }
    if (!nameOk) return null
    if (ctx.singer && d.artist && !singerHit(ctx.singer, d.artist)) return null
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
    timeout: 5000,
  })
  const tk = body && body.data && body.data.token
  if (typeof tk !== 'string' || !tk) throw new Error('星海令牌获取失败')
  xhToken = tk
  xhTokenAt = Date.now()
  return tk
}

let xhCooldownUntil = 0
async function xhGet(url) {
  // v16.31: 429 冷却期内直接落下一条链, 不再连打星海网关
  if (Date.now() < xhCooldownUntil) throw new Error('星海限流冷却中')
  if (!xhToken || Date.now() - xhTokenAt > 4 * 60 * 1000) await xhFetchToken()
  try {
    return await httpGet(url, {
      headers: { 'User-Agent': 'lx-music', 'X-Token': xhToken, 'X-Client': XH_CLIENT },
      timeout: 5500,
    })
  } catch (e) {
    if (/HTTP 429/.test(String((e && e.message) || e)))
      xhCooldownUntil = Date.now() + 60000
    throw e
  }
  // v16.31: 不再因 tk_mismatch 换令牌重试——实测失败响应几乎都带
  // tk_mismatch(上游404/403也带), 重试等于请求翻倍, 连打触发
  // 网关 429 后网易/酷我/酷狗/咪咕/汽水星海链一起死。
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
  // v16.12: 星海也验总量，已知大小过小=试听/提示片段，拒收落下一条
  const xr = await probeAudio(direct, q === 'flac' || q === 'flac24bit', 0, 5000)
  if (!xr.ok) throw new Error('星海直链不可播放')
  const xmin = ({ '128k': 1000000, '192k': 1500000, '320k': 2000000, flac: 5000000, flac24bit: 5000000 })[q] || 1000000
  if (xr.size > 0 && xr.size < xmin) throw new Error('星海返回短片段，已拒收')
  // v15: 星海返回的 126.net http 直链升 https，避开安卓明文拦截
  return direct
    .replace(/^http:\/\/((?:m\d+|iot\d+)\.music\.126\.net)/, 'https://$1')
    .replace(/^http:\/\/(fsandroid\.tx\.kugou\.com)/, 'https://$1') /* v16.29 */
}


// ==================== 星海汽水后端（v16.3 新增，2026-12-23 实测） ====================
// yy.kxwa.top/lx/api/?source=qs&name=&singer=&songmid=<汽水track_id>&quality=
// 无需卡密：匿名令牌流程与无令牌直连均可，2026-12-23 真实歌曲实测三档
// code 200 返回抖音 CDN 直链，接口 ACAO:* 网页版可直连。响应在 data 里
// （url/source_url/stream_url + key，需按协议把 key 拼到链接上）。
function qsParse(body) {
  if (!body || (body.code !== 200 && body.code !== '200')) return null
  const d = body.data || {}
  let u = d.url || d.source_url || d.stream_url || ''
  if (typeof u !== 'string' || !/^https?:\/\//.test(u.trim())) return null
  u = u.trim()
  if (d.key && !/[?&]key=/.test(u)) u += (u.indexOf('?') >= 0 ? '&' : '?') + 'key=' + enc(d.key)
  return u
}

// v16.13: 汽水搜 ID 三线竞速。火山引擎直连为主，星海 qs.php 双域备搜。
function qsFirstOk(promises) {
  return new Promise((resolve, reject) => {
    let pending = promises.length
    const errors = []
    promises.forEach((p, i) => {
      Promise.resolve(p).then(v => { if (v) resolve(v); else if (--pending === 0) reject(new Error(errors.filter(Boolean).join(' | ') || '无结果')) },
        e => { errors[i] = String((e && e.message) || e); if (--pending === 0) reject(new Error(errors.filter(Boolean).join(' | '))) })
    })
  })
}
function qsNormName(s) {
  return String(s || '').replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|]/g, '').toLowerCase()
}
function qsPickHit(list, ctx) {
  // v16.14: 歌名歌手严格对上才算命中（玫瑰≠玫瑰少年、加速/抖音版≠原版），
  // 对不上宁可报错让播放器切其他平台，不播错歌。
  const wantName = qsNormName(ctx.name), wantSinger = qsNormName(ctx.singer)
  const badVer = /(国语|普通话|闽南语|方言|女生版|男生版|合唱|对唱|instrumental|karaoke|demo|器乐|萨克斯|小提琴|二胡|古筝|慢版|快版|变速|阿卡贝拉|伴奏|ktv|翻唱|cover|live|演唱会|现场|不插电|acoustic|片段|纯音乐|钢琴版|吉他版|弹唱|清唱|dj|remix|加速|抖音|8d|环绕|慢速|降调|升调|女声|男声|男版|女版|童声|独唱|合唱版|粤语|英文版|英语版|日文版|日语版|韩文版|韩语版|重制|重录|新版|铃声|试听|剪辑|sped|slowed|nightcore|电影版|电视剧版|主题曲|片头曲|片尾曲|插曲|推广曲|纪念版|特别版|混音|改编版|串烧|组曲)/
  const nameOk = n => {
    if (!wantName || !n) return false
    if (n === wantName) return true
    const longer = n.length > wantName.length ? n : wantName
    const shorter = n.length > wantName.length ? wantName : n
    if (longer.indexOf(shorter) < 0) return false
    const extra = longer.replace(shorter, '')
    const featM = /^(?:feat|ft|with)(.+)$/.exec(extra)
    const featOk = !!(featM && wantParts.some(w => w === featM[1]))
    return (/^(live|live版|完整版|原版|原唱版?|官方版?|高清版?|无损版?|hires版?|mv版?|正式版|单曲版|专辑版)$/.test(extra) || featOk) &&
      badVer.test(n) === badVer.test(wantName)
  }
  const wantParts = String(ctx.singer || '').split(/[\/、,&]|\s*(?:feat\.?|ft\.?|with)\s*/i).map(qsNormName).filter(Boolean)
  const singerOk = raw => {
    if (!wantParts.length) return true
    const parts = String(raw || '').split(/[\/、,&]|\s*(?:feat\.?|ft\.?|with)\s*/i)
      .map(x => qsNormName(x).replace(/原唱$/, '')).filter(Boolean)
    if (!wantParts.some(w => parts.some(a => a === w || a === w + '乐队' || a === w + '组合'))) return false
    // 多一个歌手=合唱/对唱版, 不是原版
    return !parts.some(a => !wantParts.some(w => a === w || a === w + '乐队' || a === w + '组合'))
  }
  const expM = /^(\d+):(\d{1,2})$/.exec(String(ctx.interval || '').trim())
  const expSec = expM ? parseInt(expM[1], 10) * 60 + parseInt(expM[2], 10) : 0
  const durOk = it => {
    const d = Number(it.duration) || 0
    if (!d) return true
    const sec = d > 1000 ? d / 1000 : d
    if (sec <= 33 && !(expSec && expSec <= 40)) return false
    if (sec < 60 && !(expSec && expSec <= 75)) return false
    if (expSec > 60 && sec > 60 && Math.abs(sec - expSec) > 60 && Math.abs(sec - expSec) > expSec * 0.25) return false
    return true
  }
  const matched = (list || []).filter(it => it && it.id && nameOk(qsNormName(it.name)) && singerOk(it.artist) && durOk(it))
  // 完整版/原版优先于带版本后缀的
  matched.sort((x, y) => (qsNormName(x.name) === wantName ? 0 : 1) - (qsNormName(y.name) === wantName ? 0 : 1))
  return matched[0] || null
}
async function qsSearchId(ctx) {
  const kw = ((ctx.name || '') + ' ' + (ctx.singer || '')).trim()
  if (!kw) throw new Error('汽水搜索缺少歌名')
  const volc = httpGet('https://api-vehicle.volcengine.com/v2/search/type?keyword=' + enc(kw) +
    '&search_type=music&limit=10&real_offset=0&search_source=qishui', { timeout: 9000 }).then(body => {
    const list = ((body && body.data && body.data.list) || []).map(it => ({
      id: it.item_id, name: it.title || '',
      artist: (it.author_info && it.author_info.name) || '',
      duration: (Number(it.duration) || 0) * 1000,
    }))
    const hit = qsPickHit(list, ctx)
    if (!hit) throw new Error('汽水直连搜索未命中')
    return String(hit.id)
  })
  const xh = host => httpGet('https://' + host + '/lx/api/qs.php?action=search&keywords=' + enc(ctx.name || kw) + '&page=1',
    { timeout: 9000 }).then(body => {
    const hit = qsPickHit((body && body.list) || [], ctx)
    if (!hit) throw new Error('星海汽水搜索未命中(' + host + ')')
    return String(hit.id)
  })
  return qsFirstOk([volc, xh('yy.kxwa.top'), xh('zrcdy.dpdns.org')])
}
async function qsEnsureId(ctx) {
  if (ctx.id) return ctx.id
  ctx.id = await qsSearchId(ctx)
  return ctx.id
}
async function qsRun(ctx) {
  await qsEnsureId(ctx)
  const url = XH_BASE + '?source=qs&name=' + enc(ctx.name) + '&singer=' + enc(ctx.singer) +
    '&songmid=' + enc(ctx.id) + '&interval=&albumName=&quality=' + enc(ctx.q)
  let direct = null
  try { direct = qsParse(await xhGet(url)) } catch (e) { /* 落直连 */ }
  if (!direct) {
    const body = await httpGet(url, { headers: { 'X-Client': XH_CLIENT }, timeout: CFG.reqTimeout })
    direct = qsParse(body)
  }
  if (!isLikelyAudio(direct)) throw new Error('星海汽水未取到直链')
  if (!(await precheck(direct))) throw new Error('星海汽水直链不可播放')
  return direct
}


// 汽水第二上游：Luna 官方直连（v16.7 新增，2026-12-24 实测）
// beta-luna.douyin.com seo_track(track_id) 取 vid，再经
// api-vehicle.volcengine.com 票据取音频档位；无卡密。实测
// 《残荷听雨》7655688045702989870 全曲 206 audio/mp4，但该曲
// 仅约 65kbps，定位星海失败时的兜底，不虚标音质。票据接口
// 未开放跨域，网页版可能被拦，落雪等 App 不受限。
async function qsLunaRun(ctx) {
  await qsEnsureId(ctx)
  const page = await httpGet('https://beta-luna.douyin.com/luna/h5/seo_track?track_id=' + enc(ctx.id) + '&device_platform=web', { timeout: CFG.reqTimeout })
  const track = page && page.seo_track && page.seo_track.track
  if (!track || !track.vid) throw new Error('汽水 Luna 无资源编号')
  const ticket = await httpGet('https://api-vehicle.volcengine.com/v1/video/url?video_id=' + enc(track.vid) + '&codec_type=3&format_type=0', {
    headers: { 'User-Agent': 'okhttp/3.12.13', Accept: 'application/json' }, timeout: CFG.reqTimeout,
  })
  const data = ticket && ticket.data
  if (!data || !data.video_model) throw new Error('汽水 Luna 票据失败')
  const model = typeof data.video_model === 'string' ? JSON.parse(data.video_model) : data.video_model
  const tracks = Array.isArray(model.video_list) ? model.video_list : Object.values(model.video_list || {})
  const urls = Array.isArray(data.video_list) ? data.video_list : Object.values(data.video_list || {})
  const usable = tracks.map((tr, i) => ({ tr, url: urls[i] && (urls[i].main_url || urls[i].backup_url_1) }))
    .filter(x => x.url && !x.tr.encryption_method && (!x.tr.size || x.tr.size > 128000))
    .sort((a, b) => (Number(b.tr.bitrate) || 0) - (Number(a.tr.bitrate) || 0))
  if (!usable.length) throw new Error('汽水 Luna 无可用音频档位')
  const direct = usable[0].url
  if (!(await precheck(direct))) throw new Error('汽水 Luna 直链不可播放')
  return direct
}



// ==================== 哔哩哔哩官方后端（v16.5 新增，2026-12-24 实测） ====================
// 官方公开接口，无卡密无密钥：
//   搜索 x/web-interface/search/type?search_type=video（无 bvid 时按歌名+歌手）
//   分P  x/player/pagelist?bvid= 取 cid
//   取链 x/player/playurl?bvid=&cid=&fnval=4048&fourk=1 取 DASH 音频轨
// 2026-12-24 实测《晴天》BV1BZbSzZEGT、《起风了》BV1ft4y1G7so：
// 音频轨 30216/30232/30280（约 64/128/192-263kbps AAC）；
// akamaized 镜像直链不用 Referer 即可 206 播放且 ACAO:*，
// bilivideo 镜像无 Referer 403，故优先 akamaized、其余兜底。
// 注意 api.bilibili.com 未开放跨域：网页版可能被浏览器拦截，
// 落雪等原生 App 不受限制；拦截时由播放器自动切其他平台同曲。
const BILI_HEADERS = { Referer: 'https://www.bilibili.com/', 'User-Agent': UA }
// v16.33: 哔哩搜索/取链无 buvid cookie 会被 412 风控(2027-01-02 实测:
// 无 cookie 搜索 412, 带 spi 签发的 buvid3/4 后 200)。先取 spi 并
// 缓存 30 分钟; 取不到就裸请求, 不阻塞。纯浏览器环境 Cookie 头会被
// sanitizeHeaders 剥掉(浏览器禁改), 原生宿主可带。
let biliCookie = ''
let biliCookieAt = 0
async function biliHeaders() {
  if (!biliCookie || Date.now() - biliCookieAt > 30 * 60 * 1000) {
    try {
      const b = await httpGet('https://api.bilibili.com/x/frontend/finger/spi',
        { headers: BILI_HEADERS, timeout: 3500 })
      const d = b && b.data
      if (d && d.b_3) {
        biliCookie = 'buvid3=' + d.b_3 + (d.b_4 ? '; buvid4=' + d.b_4 : '')
        biliCookieAt = Date.now()
      }
    } catch (e) { /* 裸请求兜底 */ }
  }
  return biliCookie ? Object.assign({}, BILI_HEADERS, { Cookie: biliCookie }) : BILI_HEADERS
}
async function biliSearchCandidates(ctx) {
  const kw = (ctx.name + ' ' + ctx.singer).trim()
  const body = await httpGet('https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=' + enc(kw) + '&page=1',
    { headers: await biliHeaders(), timeout: 4500 })
  const list = (body && body.data && body.data.result) || []
  const strip = t => String(t || '').replace(/<[^>]+>/g, '')
  let best = null, bestScore = -1
  const cands = []
  const badVer = /(国语|普通话|闽南语|方言|女生版|男生版|合唱|对唱|instrumental|karaoke|demo|器乐|萨克斯|小提琴|二胡|古筝|慢版|快版|变速|阿卡贝拉|伴奏|ktv|翻唱|cover|live|演唱会|现场|不插电|acoustic|片段|纯音乐|钢琴|吉他|弹唱|清唱|dj|remix|加速|抖音|8d|环绕|慢速|降调|升调|女声|男声|男版|女版|童声|独唱|合唱版|粤语|英文|英语|日文|日语|韩文|韩语|重制|重录|新版|铃声|试听|剪辑|sped|slowed|nightcore|电影版|电视剧版|主题曲|片头曲|片尾曲|插曲|纪念版|特别版|混音|串烧|组曲|循环|解说|教学)/i
  for (const it of list.slice(0, 10)) {
    if (!it || !it.bvid) continue
    const title = strip(it.title)
    // v16.14: 标题必须含歌名；带翻唱/伴奏/加速等版本词而原歌名没有的直接排除，不播错版
    if (!ctx.name || title.indexOf(ctx.name) < 0) continue
    const _bvG = new RegExp(badVer.source, 'gi')
    if ((title.match(_bvG) || []).length > (String(ctx.name).match(_bvG) || []).length) continue
    // v16.15: 歌手必须出现在标题里(UP主名不算歌手)，防其他歌手翻唱凑数；
    // 短片段拒收；标题越短越贴原版
    const singerParts = String(ctx.singer || '').split(/[\/、,&]/).map(x => x.trim()).filter(Boolean)
    if (singerParts.length && !singerParts.some(sp => title.indexOf(sp) >= 0)) continue
    // 去掉歌手名和 MV/官方等无害词后必须就是歌名, 《晴天娃娃》含《晴天》不算《晴天》
    const normT = t => String(t || '').replace(/[\s()\[\]（）【】·\-_.,!！，。、'"“”‘’~～:：;；/\\|《》]/g, '').toLowerCase()
    let rest = normT(title)
    singerParts.forEach(sp => { rest = rest.split(normT(sp)).join('') })
    rest = rest.replace(/mv|官方|高清|完整版|原版|原唱|歌词版|纯享版|音频版|无损|hires|4k|1080p/g, '')
    const wantT = normT(ctx.name)
    if (rest !== wantT) {
      const extra = rest.replace(wantT, '')
      if (rest.indexOf(wantT) < 0 || !/^(版|ver|version|\d+|feat.+|with.+)?$/.test(extra)) continue
    }
    const dm = /^(\d+):(\d{1,2})$/.exec(String(it.duration || '').trim())
    const durSec = dm ? parseInt(dm[1], 10) * 60 + parseInt(dm[2], 10) : 0
    const expM = /^(\d+):(\d{1,2})$/.exec(String(ctx.interval || '').trim())
    const expSec = expM ? parseInt(expM[1], 10) * 60 + parseInt(expM[2], 10) : 0
    if (durSec && durSec <= 33 && !(expSec && expSec <= 40)) continue
    if (expSec > 60 && durSec > 60 && Math.abs(durSec - expSec) > 60 && Math.abs(durSec - expSec) > expSec * 0.25) continue
    const score = 1000 - title.length - (expSec > 60 && durSec ? Math.abs(durSec - expSec) : 0)
    cands.push({ bvid: it.bvid, score })
    if (score > bestScore) { bestScore = score; best = it }
  }
  if (!best) throw new Error('哔哩哔哩搜索无匹配结果（歌名对不上或只有翻唱/伴奏版）')
  cands.sort((a, b) => b.score - a.score)
  return cands.map(c => c.bvid)
}
async function biliSearchBvid(ctx) {
  const list = await biliSearchCandidates(ctx)
  return list[0]
}
async function biliProbeUrl(u) {
  // v16.23: 带 www.bilibili.com Referer 验。实测 akamaized 镜像
  // 不带 Referer 或带 www.bilibili.com 都 206, 带 CDN 域名 Referer
  // 403; 播放器 <audio> 不带 Referer 能播 akamaized, 故探活通过
  // 的 akamaized 链播放器也能播, 不算误判。
  return new Promise(resolve => {
    let settled = false
    const done = v => { if (!settled) { settled = true; resolve(v) } }
    const timer = setTimeout(() => done(null), 3000)
    try {
      request(u, { method: 'GET', timeout: 3500, headers: sanitizeHeaders({ 'User-Agent': UA, Referer: 'https://www.bilibili.com/', Range: 'bytes=0-511' }) }, (err, res) => {
        clearTimeout(timer)
        if (err) return done(null)
        const code = (res && res.statusCode) || 0
        if (code !== 200 && code !== 206) return done(null)
        const body = res && res.body
        if (typeof body === 'string' && /^\s*</.test(body)) return done(null)
        done(u)
      })
    } catch (e) { clearTimeout(timer); done(null) }
  })
}
async function biliTryBvid(bvid, ctx) {
  const pages = await httpGet('https://api.bilibili.com/x/player/pagelist?bvid=' + enc(bvid),
    { headers: await biliHeaders(), timeout: 4500 })
  const cid = pages && Array.isArray(pages.data) && pages.data[0] && pages.data[0].cid
  if (!cid) throw new Error('哔哩哔哩未取到 cid')
  const body = await httpGet('https://api.bilibili.com/x/player/playurl?bvid=' + enc(bvid) + '&cid=' + enc(cid) + '&fnval=4048&fourk=1',
    { headers: await biliHeaders(), timeout: 4500 })
  const d = (body && body.data) || {}
  const audios = ((d.dash && d.dash.audio) || []).filter(a => a && (a.baseUrl || a.base_url))
  const urls = []
  const pushUrl = u => { if (u && isLikelyAudio(u) && urls.indexOf(u) < 0) urls.push(u) }
  if (audios.length) {
    // 音轨按与目标音质的接近程度排，全部音轨全部镜像都试，
    // 不再只挑一条镜像、失败就判整个平台死（2026-12-30 截图根源）
    const target = ctx.q === '128k' ? 128000 : 320000
    const sorted = audios.slice().sort((a, b) =>
      Math.abs((a.bandwidth || 0) - target) - Math.abs((b.bandwidth || 0) - target))
    const all = []
    sorted.forEach(a => {
      ;[a.baseUrl || a.base_url].concat(a.backupUrl || a.backup_url || []).forEach(u => { if (u) all.push(u) })
    })
    all.filter(u => u.indexOf('akamaized') >= 0).forEach(pushUrl)
    all.forEach(pushUrl)
  }
  const durl = (d.durl && d.durl[0] && d.durl[0].url) || ''
  pushUrl(durl)
  if (!urls.length) throw new Error('哔哩哔哩未取到直链')
  // v16.33: 先探 akamaized 组(免 Referer, 播放器能直接播), 全灭才
  // 探 bilivideo 等镜像。此前全部镜像竞速, bilivideo 先回就被挑中,
  // 探活带 Referer 通过、播放器不带 Referer 却 403 播不了。
  const probeGroup = group => {
    if (!group.length) return Promise.resolve(null)
    const probes = group.slice(0, 4).map(u => biliProbeUrl(u))
    return new Promise(resolve => {
      let pending = probes.length
      probes.forEach(p => p.then(u => {
        if (u) resolve(u)
        else if (--pending === 0) resolve(null)
      }))
    })
  }
  const hit = (await probeGroup(urls.filter(u => u.indexOf('akamaized') >= 0))) ||
    (await probeGroup(urls.filter(u => u.indexOf('akamaized') < 0)))
  if (!hit) throw new Error('哔哩哔哩直链不可播放（' + urls.length + ' 条镜像均未通过）')
  return hit
}
async function biliRun(ctx) {
  let bvid = String(ctx.id || '').trim()
  const m = /(BV[0-9A-Za-z]+)/.exec(bvid)
  if (m) bvid = m[1]
  else if (/^\d+$/.test(bvid)) bvid = '' // 纯数字是 aid/其他平台ID，不能当 bvid，改按歌名搜
  const candidates = []
  if (bvid) candidates.push(bvid)
  let lastErr = null
  for (let i = 0; i < candidates.length && i < 4; i++) {
    try { return await biliTryBvid(candidates[i], ctx) }
    catch (e) { lastErr = e }
  }
  // 指定视频的直链全被 403 时，换其他同名同歌手视频再试
  if (ctx.name) {
    try {
      const more = await biliSearchCandidates(ctx)
      for (const bv of more) {
        if (candidates.indexOf(bv) >= 0) continue
        candidates.push(bv)
        if (candidates.length > 4) break
        try { return await biliTryBvid(bv, ctx) }
        catch (e) { lastErr = e }
      }
    } catch (e) { if (!lastErr) lastErr = e }
  }
  if (!candidates.length) throw new Error('哔哩哔哩缺少 bvid 和歌曲名')
  throw lastErr || new Error('哔哩哔哩未取到直链')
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
  if (!r.size || r.size < min) throw new Error(label + '疑似试听片段/大小未知已拒收') /* v16.31 */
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

// v16.11: injahow Meting 网易链尾（2026-12-25 实测整曲 320k mp3、
// ACAO:*；br 参数被忽略，只接 128k/192k/320k，见 changelog）
function injahowRun(ctx) {
  return wyRedirectRun('https://api.injahow.cn/meting/?server=netease&type=url&id=' + enc(ctx.id), ctx, 'injahow')
}

// ==================== animemusic 酷我后端（v14 新增，2026-12-14 实测） ====================
// animemusic.bzxhkj.com/v1/index.php/music/url（公开接口，空 key 即可）。
// 只接酷我腿：晴天 320k 4/4 整曲 10,792,943（酷我官方 CDN 直链）。
// 其网易/酷狗腿只是转指念心死链（wy.php 522、kg.php 404），不采用。
// 返回直链后带大小门槛验真，76KB 短片过不了。
const ANIME_KW_Q = { '128k': '128k', '192k': '320k', '320k': '320k', flac: 'flac', flac24bit: 'flac' }
async function animemusicKwRun(ctx) {
  const body = await httpGet('https://animemusic.bzxhkj.com/v1/index.php/music/url?key=', {
    method: 'POST',
    body: JSON.stringify({ source: 'kw', musicId: String(ctx.id), quality: ANIME_KW_Q[ctx.q] || '320k' }),
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'lx-music-desktop/2.10.1', 'X-Api-Key': '' },
    timeout: CFG.reqTimeout,
  })
  const u = body && body.code === 200 && typeof body.url === 'string' ? body.url.trim() : ''
  if (!/^https?:\/\//.test(u) || u.indexOf('kuwo.cn') < 0) throw new Error('animemusic未取到直链')
  const r = await probeAudio(u, ctx.q === 'flac' || ctx.q === 'flac24bit')
  if (!r.ok) throw new Error('animemusic直链不可播放')
  if (r.size > 0 && r.size < 1000000) throw new Error('animemusic疑似短片')
  return u
}


// ==================== 酷我官方 mobi 游客轮询（v16.9 新增，拆蓝克音乐-1.1.3） ====================
// nmobi/mobi.kuwo.cn convert_url_with_sign 公开接口，无卡密；每次换随机游客
// user/loginUid 并发试 4 个身份，只收完整文件（bitrate 门槛拒试听片段）。
// 本机境外实测 code407 地区限制，国内手机待实测；失败抛错落回其他链。
const KW_MOBI_BR = { '128k': '128kmp3', '192k': '320kmp3', '320k': '320kmp3', flac: '2000kflac', flac24bit: '2000kflac' }
// v16.28: 长青QQ 只有 lossless 是真整曲, exhigh/standard 多为
// 76KB 占位短片(标称大小假成功); 统一走 lossless 并 probe 验
// 真实总量, 占位短片直接拒收落下一条。未缓存时服务端要 5-10s。
async function changqingQqRun(ctx) {
  const body = await httpGet(
    'http://175.27.166.236/kgqq1/qq.php?id=' + enc(ctx.id) + '&type=json&level=lossless',
    { timeout: 12000 })
  const d = body && body.data
  if (!body || (body.code !== 200 && body.code !== '200') || !d ||
      typeof d.url !== 'string' || !/^https?:\/\//.test(d.url.trim()))
    throw new Error('长青QQ未取到直链')
  if (/获取音频失败|会员|无法解析|没有这个音质/.test(d.url))
    throw new Error('长青QQ假成功已拒收')
  if (ctx.name && d.name && d.name !== ctx.name &&
      d.name.indexOf(ctx.name) < 0 && ctx.name.indexOf(d.name) < 0)
    throw new Error('长青QQ歌名对不上已拒收')
  const url = d.url.trim()
  const r = await probeAudio(url, ctx.q === 'flac' || ctx.q === 'flac24bit', 0, 5000)
  const min = (ctx.q === 'flac' || ctx.q === 'flac24bit') ? 5000000 : 2000000
  if (!r.ok || !r.size || r.size < min)
    throw new Error('长青QQ占位短片/大小未知已拒收')
  return r.finalUrl || url
}

async function kwMobiRun(ctx) {
  const br = KW_MOBI_BR[ctx.q] || '320kmp3'
  const wantFlac = br.indexOf('flac') >= 0
  const hosts = ['https://nmobi.kuwo.cn/mobi.s', 'https://mobi.kuwo.cn/mobi.s']
  const apps = ['kwplayercar_ar_6.0.0.9_B_jiakong_vh.apk', 'kwplayer_ar_8.5.5.0_apk_keluze.apk']
  const attempt = i => {
    const uid = String(1000000000 + Math.floor(Math.random() * 8999999999))
    const url = hosts[i % hosts.length] + '?f=web&source=' + enc(apps[i % apps.length]) +
      '&type=convert_url_with_sign&rid=' + enc(ctx.id) + '&br=' + br + '&user=' + uid + '&loginUid=' + uid
    return httpGet(url, { timeout: 8000 }).then(body => {
      const d = body && body.data
      if (!body || body.code !== 200 || !d || typeof d.url !== 'string' || !/^https?:\/\//.test(d.url)) return null
      const bt = Number(d.bitrate || 0)
      if (wantFlac ? bt < 1000 : bt < 96) return null // 试听片段不收
      return d.url
    }).catch(() => null)
  }
  const hits = await Promise.all([0, 1].map(attempt)) /* v16.28: 2路够了, 4路占请求池 */
  const u = hits.find(Boolean)
  if (!u) throw new Error('酷我官方mobi未取到整曲直链')
  const r = await probeAudio(u, wantFlac)
  if (!r.ok) throw new Error('酷我官方mobi直链不可播放')
  if (!r.size || r.size < 1000000) throw new Error('酷我官方mobi疑似短片/大小未知已拒收') /* v16.31 */
  return u
}

// ==================== 溯音 oiapi 酷我（v16.32 新增） ====================
// oiapi.net/api/Kuwo?msg=歌名 歌手&n=1&br=2 公开接口无卡密。
// 2027-01-02 实测: br=2《成都》整曲 328s/7,051,409 字节、《温柔》
// 整曲 269s; br=1/3/5/6/7 回的直链验活 410, br=4 整曲低码率兜底。
// 返回歌名/歌手严格复核(防串歌) + probe 验大小, 片段拒收落下一条。
async function oiapiKwRun(ctx) {
  if (!ctx.name) throw new Error('溯音酷我缺少歌名')
  let lastErr = null
  for (const br of ['2', '4']) {
    try {
      const body = await httpGet('https://oiapi.net/api/Kuwo?msg=' +
        enc(ctx.name + ' ' + (ctx.singer || '')) + '&n=1&br=' + br,
        { timeout: 6000 })
      const d = body && body.data
      if (!d || typeof d.url !== 'string' || !/^https?:\/\//.test(d.url))
        throw new Error('溯音酷我未取到直链')
      const gotName = String(d.song || d.name || '').replace(/[\s·.,\-_()（）]/g, '')
      const wantName = String(ctx.name || '').replace(/[\s·.,\-_()（）]/g, '')
      if (gotName && wantName && gotName !== wantName &&
        !(gotName.indexOf(wantName) === 0 &&
          /^(版|完整版|原版|原唱版?|官方版?|高清版?|无损版?)$/.test(gotName.slice(wantName.length))))
        throw new Error('溯音酷我歌名不匹配,疑似串歌已拒收')
      if (d.singer && ctx.singer && !singerHit(d.singer, ctx.singer))
        throw new Error('溯音酷我歌手不匹配,疑似串歌已拒收')
      const r = await probeAudio(d.url, false)
      if (!r.ok) throw new Error('溯音酷我直链不可播放')
      if (!r.size || r.size < 1000000)
        throw new Error('溯音酷我疑似短片/大小未知已拒收')
      return d.url
    } catch (e) { lastErr = e }
  }
  throw lastErr || new Error('溯音酷我未取到整曲直链')
}

// ==================== Thomas 酷狗多路重试（v16.33） ====================
// 2027-01-02 实测: kg_song_kw.php 单次请求概率换源——exhigh/standard/
// lossless 都可能回换源度0%(url=None)或挂死>12s, .cc 镜像挂死更多;
// .net 多路错峰重试 3-5s 能出整曲。按 level 取对应音质 hash
// (standard 用 128k hash, exhigh/lossless 用 320k hash; flac hash
// 实测换源度0%)。单路 5.5s 封顶, probe 验总量防短片。
function thomasKgRun(host, level) {
  return async ctx => {
    const t = ctx.mi && (ctx.mi._types || ctx.mi.types)
    const hashFor = q => {
      const v = t && t[q]
      return (v && (v.hash || v.songmid || v.id)) || ''
    }
    let id = ctx.id
    if (level === 'standard') id = hashFor('128k') || ctx.id
    else id = hashFor('320k') || ctx.id
    const body = await httpGet('https://' + host + '/music/kg_song_kw.php?id=' +
      enc(id) + '&type=json&level=' + level, { timeout: 5500 })
    const u = thomasParse(body, ctx)
    if (!isLikelyAudio(u)) throw new Error('Thomas酷狗未取到直链(换源度0%)')
    const r = await probeAudio(u, level === 'lossless', 0, 4500)
    const min = level === 'lossless' ? 5000000 : level === 'standard' ? 1000000 : 2000000
    if (!r.ok || !r.size || r.size < min)
      throw new Error('Thomas酷狗短片/大小未知已拒收')
    return r.finalUrl || u
  }
}

// ==================== 链路定义 ====================
// 每条链路：{ name, build(ctx) -> url, parse(body, ctx) -> url|null, headers?, direct? }
// 顺序即优先级；实测通过率高的排前面。direct=true 的见 runLink 说明。
const CHAIN = {
  wy: [
    {
      // v16.31: bileizhen 排第一(2027-01-02 温柔 302 整曲);
      // 栖杰接口回 PHP Deprecated HTML 已坏、GDStudio 521
      // 源站宕机, 两条都删, 不再排前面浪费时间
      name: 'bileizhen网易',
      run: bileizhenRun,
    },
    {
      name: '星海网易',
      run: xinghaiRun,
    },
  ],
  tx: [
    {
      // v16.31: 巡回寺排第一(2027-01-02 实测 2.4s 整曲 6.5MB);
      // 长青虽整曲但要 6s 且回 55MB FLAC, 排第二竞速兜底;
      // 海棠QQ 当日 20s 无响应挂死, 降链尾 3s 封顶;
      // 栖杰QQ 接口回 PHP HTML 已坏, 删
      name: '巡回寺QQ',
      timeout: 5000,
      build: c => `https://api.xunhuisi.store/API/QQMusic/Song.php?mid=${enc(c.id)}&type=json`,
      parse: b => (b && typeof b === 'object' && typeof b.music_url === 'string' && /^https?:\/\//.test(b.music_url.trim())) ? b.music_url.trim() : pickUrl(b),
    },
    {
      name: '长青QQ',
      run: changqingQqRun,
    },
    {
      // 海棠QQ: 会员歌假成功严格拒收, 非会员歌可出链; 4s 封顶
      name: '海棠QQ',
      timeout: 3000,
      build: c => `https://music.haitangw.cc/music/qq.php?id=${enc(c.id)}&type=json&level=${THOMAS_LEVEL[c.q] || 'exhigh'}`,
      parse: (b, c) => {
        const d = b && b.data
        if (!d || typeof d.url !== 'string') return null
        if (/获取音频失败|会员|无法解析|没有这个音质/.test(d.url)) return null
        if (String(d.size || '').trim().indexOf('0 ') === 0) return null
        if (c && c.name && d.name && d.name !== c.name) return null
        return /^https?:\/\//.test(d.url.trim()) ? d.url.trim() : null
      },
    },
  ],
  kw: [
    {
      // v16.31: 海棠.cc 排第一(2027-01-02 实测 1.5s 302 整曲
      // 10.8MB), .net 同日 5.2s 排第二; 两条同运营方,
      // 海棠整体停服时靠星海/mobi 独立链
      name: '海棠酷我·镜像',
      direct: true,
      onlyQuality: ['320k', '128k'],
      build: c => `https://music.haitangw.cc/music/kw.php?type=mp3&id=${enc(c.id)}&level=${c.q === '128k' ? 'standard' : 'exhigh'}`,
    },
    {
      name: '海棠酷我',
      direct: true,
      onlyQuality: ['320k', '128k'],
      build: c => `https://musicapi.haitangw.net/music/kw.php?type=mp3&id=${enc(c.id)}&level=${c.q === '128k' ? 'standard' : 'exhigh'}`,
    },
    {
      // v16.32: 溯音 oiapi 酷我独立链(实测整曲), 海棠回片段时顶上
      name: '溯音酷我',
      run: oiapiKwRun,
    },
    {
      name: '星海酷我',
      run: xinghaiRun,
    },
    {
      name: '酷我官方mobi',
      run: kwMobiRun,
    },
  ],
  kg: [
    // v16.33: Thomas .net 三档多路错峰重试(单次换源概率成功,
    // 见 thomasKgRun), 镜像与星海兜底, 最后再重试一路无损。
    // 星海酷狗 2027-01-02 实测 502 上游 403, 不再排第一浪费时间。
    { name: 'Thomas酷狗·无损', run: thomasKgRun('musicapi.haitangw.net', 'lossless') },
    { name: 'Thomas酷狗', run: thomasKgRun('musicapi.haitangw.net', 'exhigh') },
    { name: 'Thomas酷狗·标准', run: thomasKgRun('musicapi.haitangw.net', 'standard') },
    { name: 'Thomas酷狗·镜像', run: thomasKgRun('music.haitangw.cc', 'exhigh') },
    { name: '星海酷狗', run: xinghaiRun },
    { name: 'Thomas酷狗·无损重试', run: thomasKgRun('musicapi.haitangw.net', 'lossless') },
  ],
  mg: [
    {
      // v16.6: 星海咪咕新域名（2026-12-24 实测 songId 取链成功、128k、ACAO:*、无卡密；copyrightId 会502）
      name: '星海咪咕128k',
      timeout: 5000, skipPrecheck: true,
      build: c => {
        // 星海咪咕只认 songId（18位），copyrightId 会502；优先取 songId/contentId 字段
        const sid = pickField(c.mi, ['songId', 'contentId']) || (c.mi && c.mi.meta && pickField(c.mi.meta, ['songId', 'contentId'])) || c.id
        if (!sid) throw new Error('星海咪咕缺少歌曲ID')
        return `https://yy.kxwa.top/lx/api/?source=migu&songmid=${enc(sid)}&quality=${enc(c.q || '128k')}`
      },
      parse: b => {
        if (!b || Number(b.code) !== 200 || !b.url) return null
        return b.url
      },
    },
    {
      // v16.4: 咪咕官方直连（公开接口，无卡密；境外实测报下线，国内待手机实测，失败落回下条）
      name: '咪咕官方直连',
      timeout: 4500, skipPrecheck: true, // v16.24
      build: c => {
        if (!c.id) throw new Error('咪咕官方直连缺少歌曲ID')
        const tone = { '128k': 'PQ', '320k': 'HQ', flac: 'SQ' }[c.q] || 'PQ'
        return `https://app.c.nf.migu.cn/MIGUM2.0/strategy/listen-url/v2.4?netType=01&resourceType=2&songId=${enc(c.id)}&toneFlag=${tone}`
      },
      headers: { 'User-Agent': 'okhttp/3.12.12', channel: '014000D' },
      parse: (b, c) => {
        const d = b && b.data
        if (!d) return null
        const tone = { '128k': 'PQ', '320k': 'HQ', flac: 'SQ' }[c.q] || 'PQ'
        if (d.audioFormatType && d.audioFormatType !== tone) return null // 档位对不上不冒充
        return pickField(d, ['url', 'playUrl', 'musicUrl']) || pickUrl(d)
      },
    },
    {
      // v16.8: 咪咕PC官方链（拾光公开接口，无卡密；境外440001地区限制，国内待手机实测）
      name: '咪咕PC官方',
      timeout: 4500, skipPrecheck: true,
      build: c => {
        if ((c.q || '128k') !== '128k') throw new Error('咪咕PC官方只有PQ档，不冒充高音质')
        const contentId = pickField(c.mi, ['contentId', 'songId']) || (c.mi && c.mi.meta && pickField(c.mi.meta, ['contentId', 'songId'])) || c.id
        const copyrightId = pickField(c.mi, ['copyrightId']) || (c.mi && c.mi.meta && pickField(c.mi.meta, ['copyrightId'])) || ''
        if (!contentId) throw new Error('咪咕PC官方缺少contentId')
        return `https://app.c.vip.migu.cn/MIGUM3.0/strategy/pc/listen/v1.0?contentId=${enc(contentId)}&copyrightId=${enc(copyrightId)}&resourceType=2&toneFlag=PQ`
      },
      headers: { Channel: '014X031', 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' },
      parse: b => {
        if (!b || String(b.code) !== '000000' || !b.data || b.data.cannotCode) return null
        return b.data.url || null
      },
    },
    {
      name: '溯音咪咕',
      timeout: 3000,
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
      timeout: 3000,
      build: c => `https://oiapi.net/api/MiGu_Music?msg=${enc(c.name + ' ' + c.singer)}&n=1&type=json`,
      parse: (b, c) => {
        const d = b && b.data
        if (!d) return pickUrl(b)
        if (c && Array.isArray(d.types)) c._mgTypes = d.types // v7：存各档真实大小，供派生升级比对
        return pickField(d, ['url', 'musicUrl', 'playUrl']) || pickUrl(d)
      },
      upgrade: (u, c) => miguUpgrade(u, c), // v7：320k/flac 派生升级
    },
    {
      // v16.2: XCVTS 独立后端兜底（溯音 oiapi 繁忙时顶上；格式见音源库溯音音源条目）
      name: 'XCVTS咪咕(歌手)',
      timeout: 3500,
      build: c => `https://api.xcvts.cn/api/music/migu?gm=${enc(c.name + ' ' + c.singer)}&n=1&num=1&type=json`,
      parse: (b, c) => {
        if (!b || Number(b.code) !== 200 || !b.music_url) return null
        const t = String(b.title || '').replace(/[\s·.,\-_()（）]/g, '')
        const cn = String(c.name || '').replace(/[\s·.,\-_()（）]/g, '')
        if (t && cn && t !== cn &&
          !(t.indexOf(cn) === 0 && /^(版|完整版|原版|原唱版?|官方版?|高清版?|无损版?)$/.test(t.slice(cn.length)))) return null // 防串歌
        if (b.artist && !singerHit(b.artist, c.singer)) return null
        return b.music_url
      },
    },
    {
      name: 'XCVTS咪咕',
      timeout: 3500,
      build: c => `https://api.xcvts.cn/api/music/migu?gm=${enc(c.name)}&n=1&num=1&type=json`,
      parse: (b, c) => {
        if (!b || Number(b.code) !== 200 || !b.music_url) return null
        const t = String(b.title || '').replace(/[\s·.,\-_()（）]/g, '')
        const cn = String(c.name || '').replace(/[\s·.,\-_()（）]/g, '')
        if (t && cn && t !== cn &&
          !(t.indexOf(cn) === 0 && /^(版|完整版|原版|原唱版?|官方版?|高清版?|无损版?)$/.test(t.slice(cn.length)))) return null
        if (b.artist && !singerHit(b.artist, c.singer)) return null
        return b.music_url
      },
    },
  ],
  qs: [
    {
      // v16.13: Luna 官方直连在前（星海近期不稳），星海在后竞速兜底
      name: 'Luna汽水直连',
      run: qsLunaRun,
    },
    {
      name: '星海汽水(兜底)',
      run: qsRun,
    },
  ],
  bili: [
    {
      // v16.5: 哔哩哔哩官方（2026-12-24 实测取链+akamaized镜像免Referer播放）
      name: '哔哩官方',
      run: biliRun,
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
  cache.delete(key); cache.set(key, hit)
  return hit.url
}
function cacheSet(key, url) {
  cache.delete(key)
  cache.set(key, { url, t: Date.now() })
  while (cache.size > CFG.cacheMax) {
    cache.delete(cache.keys().next().value)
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
      request(url, { method: 'GET', timeout: 3500, headers: sanitizeHeaders({ 'User-Agent': UA, Range: 'bytes=0-511' }) }, (err, res) => {
        clearTimeout(timer)
        // v12: direct 链路（php 直出）请求出错=主机不可达，判失败走镜像兜底；
        // 解析出的 CDN 直链出错仍放行（CDN 可能拒 Range 但能播）。
        if (err) return done(!strictErr)
        const code = (res && res.statusCode) || 0
        if (code === 0) return done(!strictErr)
        // v15: 只对确凿死链判失败；403/416 等 Range 拒绝时播放器仍可能播，不误杀
        if (code === 401 || code === 403 || code === 404 || code === 410 || code >= 500) return done(false)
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
    // 直链模式：build 出的 URL 本身就是音频地址（如海棠酷我 php）。
    // v16.12: 不能只查连通性——上游登录过期时会回提示/试听短片段，
    // 旧版把 6 秒片段当成功。改 probeAudio 验音频头+总量，大小不过
    // 门槛直接抛错，调度自动落下一条同平台链；flac 须真 FLAC 头，
    // 海棠 exhigh 只出 mp3 时不再冒充 flac。
    if (!isLikelyAudio(url)) throw new Error('直链格式不对')
    const wantFlac = ctx.q === 'flac' || ctx.q === 'flac24bit'
    const r = await probeAudio(url, wantFlac, 0, 5000) /* v16.33 */
    if (!r.ok) throw new Error('直链不可播放')
    let min = ({ '128k': 1000000, '192k': 1500000, '320k': 2000000, flac: 5000000, flac24bit: 5000000 })[ctx.q] || 1000000
    const iv = String(ctx.interval || '').split(':')
    const expSec = iv.length === 2 ? (parseInt(iv[0], 10) || 0) * 60 + (parseInt(iv[1], 10) || 0) : 0
    if (expSec > 0 && expSec < 90) min = Math.min(min, Math.max(120000, expSec * 8000))
    if (!r.size || r.size < min) throw new Error('上游返回短片段/登录提示/大小未知，已拒收落下一条同平台链') /* v16.31: 大小未知不再放行 */
    return r.finalUrl || url
  }
  // opts 可选：{ method, body, headers } —— 供 POST form 类链路使用；
  // 未声明时 method 回退 GET，行为与旧版一致。
  const o = (typeof link.opts === 'function' ? link.opts(ctx) : link.opts) || {}
  const body = await httpGet(url, {
    method: o.method,
    body: o.body,
    headers: Object.assign({}, link.headers || {}, o.headers || {}),
    timeout: link.timeout || CFG.reqTimeout, // v16.24: 咪咕等慢链单独收紧超时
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
  if (!link.skipPrecheck) {
    // v16.31: JSON 链也验音频头+总量, 6秒登录提示片段/假成功
    // 链接大小过不了门槛直接拒收落下一条同平台链; 大小未知
    // 同样拒收(此前只查连通性, 片段能当整曲放行)
    const pr = await probeAudio(finalUrl, ctx.q === 'flac' || ctx.q === 'flac24bit', 0, 5000)
    if (!pr.ok) throw new Error('直链不可播放')
    let pmin = ({ '128k': 1000000, '192k': 1500000, '320k': 2000000, flac: 5000000, flac24bit: 5000000 })[ctx.q] || 1000000
    const piv = String(ctx.interval || '').split(':')
    const pexp = piv.length === 2 ? (parseInt(piv[0], 10) || 0) * 60 + (parseInt(piv[1], 10) || 0) : 0
    if (pexp > 0 && pexp < 90) pmin = Math.min(pmin, Math.max(120000, pexp * 8000))
    if (!pr.size || pr.size < pmin) throw new Error('上游返回短片段/大小未知，已拒收落下一条同平台链')
    if (pr.finalUrl) finalUrl = pr.finalUrl
  }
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
  if (!id && platform !== 'mg' && platform !== 'bili' && platform !== 'qs') throw new Error('缺少歌曲 ID')
  if (platform === 'qs' && !id && !name) throw new Error('缺少歌曲 ID 和歌名')
  if (!name && platform === 'mg') throw new Error('缺少歌曲名')

  const ctx = { id, name, singer, q, platform, mi: musicInfo, interval: pickField(musicInfo, ['interval']), albumId: pickField(musicInfo, ['albumId', 'album_id', 'AlbumID']), hires: HIRES.has(String(requestedQuality || '').toLowerCase()) }

  const ck = platform + ':' + id + ':' + q + ':' + name + '|' + singer + '|' +
    pickField(musicInfo, ['albumName', 'album'])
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
  const winner = await new Promise(resolve => {
    let settled = false
    let nextIdx = 0
    let active = 0
    const startedFlags = links.map(() => false)
    const settledFlags = links.map(() => false)
    const finish = u => { if (!settled) { settled = true; clearTimeout(deadline); resolve(u) } }
    const totalMs = platform === 'mg' ? 9000 : 9500 /* v16.33: 与宿主10s/档对齐, 失败尽快返回降档 */
    const deadline = setTimeout(() => {
      links.forEach((l, i) => { if (startedFlags[i] && !settledFlags[i]) markFail(l.name) })
      finish(null)
    }, totalMs)
    // v16.28: 错峰启动。此前全部链路并行启动, 挂死的死链占满宿主
    // 12 线程请求池, 活链与下一平台全堵在队列里超时(手机截图
    // QQ 24.5s/酷我 33s)。现第一条先跑, 失败立刻启动下一条,
    // 2.8s 未回也启动下一条竞速(咪咕链多且慢, 1.5s)。
    const hedgeMs = platform === 'tx' ? 900 : platform === 'kg' ? 1000 : platform === 'mg' ? 1200 : platform === 'kw' || platform === 'qs' ? 1500 : 1800 /* v16.33 */
    function startNext() {
      if (settled || nextIdx >= links.length) return
      const i = nextIdx++
      const l = links[i]
      startedFlags[i] = true
      active++
      const hedge = setTimeout(startNext, hedgeMs)
      runLink(l, ctx).then(u => {
        settledFlags[i] = true
        clearTimeout(hedge)
        if (settled) return
        markOk(l.name)
        finish(u)
      }).catch(e => {
        settledFlags[i] = true
        clearTimeout(hedge)
        active--
        if (settled) return
        markFail(l.name)
        errors.push(l.name + ':' + ((e && e.message) || '失败'))
        if (nextIdx < links.length) startNext()
        else if (active === 0) finish(null)
      })
    }
    if (!links.length) finish(null)
    else startNext()
  })
  if (winner) { cacheSet(ck, winner); return winner }
  throw new Error('全部链路失败 → ' + errors.join(' | ')
    .replace(/登录状态已过期|请重新登录|登录已过期|登录过期|登陆过期/g, '上游通道失效')) /* v16.31 不原样上抛上游话术 */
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
    qualitys: (PLATFORM_QUALITY[p] || []).filter(q => typeof q === 'string'), /* v16.30 防音质表再被写坏 */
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

console.log('清音集音源 v16.33.0 网页兼容修复版已加载 —— 平台: wy/tx/kw/kg/mg/qs/bili')

# Plotloom 中文版发布记录

## 2026-11-28 起：生产机禁止安装和构建

目标站为 **jubencn.onesay.top**；用户曾临时记成juben，已澄清。只管理Plotloom的api/worker/web服务。

内核证实本轮生产npm ci因global OOM退出137；磁盘仍15GiB可用。今后发布器必须传入经过验证的Linux预构建包，不再在生产机执行npm安装、lint或Next构建。不要通过重试原脚本、停止其他项目或修改全局swap来绕过资源不足。

1. 从明确Git提交导出源码ZIP，在本机WSL/独立Linux构建机使用Node24运行 `tools/build_plotloom_linux.sh <源码ZIP> <完整提交号> <输出tar.gz>`。输入只含Git源码，不含.env/密钥/运行数据。脚本会安装锁定依赖、lint、前端回归、构建8766代理，并输出产物SHA。
2. `tools/deploy_plotloom.ps1 -PrebuiltArchive <tar.gz>` 校验并上传源码与构建包；网络缓慢时可以按完整文件SHA清单复用服务器相同文件重建ZIP，整包SHA必须一致。
3. 发布器逐项核对提交、Linux/x64/Node24、代理地址、源码与产物SHA，并要求现有package/lock与新版本完全一致，才能复用旧release的node_modules。依赖有变时拒绝发布，应在独立构建环境准备完整对应依赖，而不是在生产机安装。
4. 新版node_modules链接旧版已验证依赖，因此旧release及该依赖目录必须保留，不可清理。数据库备份/空闲队列/原子切换/旧数据与公开边界验证继续执行，失败保留数据并尝试回退程序。

本方式已用于2026-11-28的70e93807正式上线，详情见文末。

## 2026-11-03 历史发布目录清理完成

- 用户明确批准清理盘点出的53份目录；原56个release现仅保留3份：`20261103T070754Z-inspiration-f994b077`（current）、`20261103T050110Z-inspiration-6e54a59d`（首选回滚）、`20261103T034335Z-inspiration-fcd483ad`（第二回滚）。没有发布最新Git中的台湾功能，也没有改动current。
- 完整删除清单与核验：`/opt/plotloom-cn/backups/history-cleanup-20261103.json`，status=complete、53/53；清理前额外SQLite备份`backups/studio-before-history-cleanup-20261103.sqlite3`为0600；原有备份全部保留。部署锁、运行进程／配置引用及data链接检查通过，仅删除明确批准的release本身，不跟随共享链接。
- 实际释放30,678,044,672字节，约28.57GiB；可用空间约287MiB→28.85GiB，df为59G总量／28G已用／29G可用／49%。原八表与清理前备份全行一致21/15/48/0/18/34/2/0，SQLite正常，私有配置与恢复码指纹不变，四服务PID保持，主要页面及日文站HTTPS200；未停服、重启、发模型或邮件。
- **历史回滚记录的适用性更新**：下文历史章节的旧release路径多数已删除，其previous文本仍作为审计记录保留，不能据旧记录直接回滚。现在只可直接切换上述3个保留版本并保持shared/data；任何回滚仍须先重新确认current和数据兼容性，禁止旧SQLite覆盖新稿。

## 2026-11-03 一键生成加载与阶段动画上线

- 运行源码`f994b077f22b8df3db5093df9ad3b56567f7406e`，release`/opt/plotloom-cn/releases/20261103T070754Z-inspiration-f994b077`；previous`20261103T050110Z-inspiration-6e54a59d`，SQLite备份`backups/studio-20261103T070754Z-inspiration.sqlite3`（0600），日志`/tmp/plotloom-motion-publish.log`。
- 包SHA256`50293b29633f309a23f67ce68095263a77fe2a7feb9e881e72840575c7065f4f`，runner`a9f01195fd51d785ec0cc021fae9d610a4cca9cf0a266ce6984ae774aa22c2d0`，双核验后148后端／80前端、lint／类型／webpack通过，空闲队列／备份／原子切换及正式检查DEPLOYMENT_OK，无回滚。发布连接断开后重连读取原日志确认，没有重复发布。
- `backups/motion-live-report.json`为ok：五语言15页和24份资源逐份匹配，所有原记录保留21/15/48/0/18/34/2/0，账号／头像／世界等全行一致。备份后一份原作品的章节及关联旧任务更新，任务最终completed、已采纳结果9→15、采纳版本10→16；不声称作品与任务逐字未变，不输出用户正文。SQLite正常，正式5/10不变，中文三服务active，旧站PID1948834保持、日文200。
- 仅清理非当前版本构建缓存与专用下载缓存，保留运行文件、源码、依赖、回滚、数据和备份，结束约338MB。部署核验零主动模型／邮件请求，未改配置、Nginx／systemd或用户资料。未启动浏览器，HTTP资源匹配不代替实际动画／黑屏／移动端验收。
- 回滚仅切回上述6e54a59d并保留shared/data；不能恢复旧SQLite覆盖新任务及稿件。

## 2026-11-03 小说一键输出预算修复正式上线

- 运行源码 `6e54a59d2f51a62fd0849baeefb4162f60bee0dd`，release `/opt/plotloom-cn/releases/20261103T050110Z-inspiration-6e54a59d`；previous `20261103T034335Z-inspiration-fcd483ad`，SQLite备份 `backups/studio-20261103T050110Z-inspiration.sqlite3`（0600），日志 `/tmp/plotloom-novel-budget-publish.log`。
- 源码包SHA256 `32324aa9ea96ce825c80b1b3350b346eb8c90971b9aa96cc5bad1e6ba903c597`，runner `a9f01195fd51d785ec0cc021fae9d610a4cca9cf0a266ce6984ae774aa22c2d0`。服务器148后端／77前端、lint／类型／webpack通过；空闲队列、备份、原子切换和正式核验DEPLOYMENT_OK。发布后71项小说／MVP离线补验通过，无真实模型请求。
- `backups/novel-budget-live-report.json`为ok：六表及账号全行保持21/15/48/0/18/34/2，头像补核保持；SQLite、私有配置指纹及正式5路并发保持，正文策略关闭额外思考且2000字预算12000／240秒。三服务active PID1480902/1480903/1480904，旧站1948834未变、日文及公网检查正常。用户第7章失败任务没有重发，刷新后可主动继续；真实长篇与文学质量尚未验收。
- 磁盘初余980MB，为构建清理6份非当前版本构建缓存及专用npm下载缓存，清单 `backups/novel-budget-cache-cleanup.json`，保留源码、依赖、回滚、数据与备份；结束约761MB。没有改Nginx／systemd或启动本机服务／浏览器。回滚只切previous兼容程序并保留shared/data，不覆盖数据库。

## 2026-11-03 繁體中文正式上线

- 用户明确部署。常规start／HTTP1.1重试连接重置后，通过既有内存凭据只读核对GitHub官方ref与本地fcd483ad相同，再继续；未覆盖远端。运行源码 `fcd483ad874746a3408551743c5924206a0b8196`，release `/opt/plotloom-cn/releases/20261103T034335Z-inspiration-fcd483ad`，previous `20261102T153618Z-inspiration-09c6eda5`。SQLite备份 `backups/studio-20261103T034335Z-inspiration.sqlite3`（0600），日志 `/tmp/plotloom-traditional-publish.log`。
- 已提交Git归档生成完整清单，复用已验证基包并传差异后，在服务器逐文件核对、重建同一完整固定元数据ZIP；整包SHA256 `5d7162da72290ec8bc771ef345c7091ae2bdb0f301337c3e142fca3a85235d8c`，runner SHA256 `a9f01195fd51d785ec0cc021fae9d610a4cca9cf0a266ce6984ae774aa22c2d0`。本机298后端／112前端／lint／类型通过，服务器145后端／77前端／lint／类型／webpack通过。空闲队列、备份、原子切换及发布器检查成功，DEPLOYMENT_OK，无回滚。
- `backups/traditional-20261103-live-report.json`为ok：五语言各9页共45页lang／dir／地区／缓存头正常，繁体9页可见UI转换检查通过；十份完整TXT与原始简体文档的一次转换逐字符一致，旧阅读URL及zh-TW稳定URL均通过。港／澳／台三组可信回环IP默认繁体通过，保留手动优先、其他地区及登录限制。仅HTTP／资源／数据库验证，不是实际跨国浏览器或点击验收。
- SQLite正常，六表／账号／头像与备份全行保持20/15/47/0/18/34/2/0，配置／恢复码指纹及正式并发5/10保持。三服务active PID1423718/1423719/1423720，旧站1948834未变，日文200。未发模型／邮件请求、改用户作品、Nginx或systemd。为安全构建仅移除20261023T173554Z与20261024T013307Z两份无账号旧版的可重装node_modules，保留源码、数据、备份及可用账号回滚版本；清单backups/traditional-dependency-cleanup.json。结束剩余约995MB。
- 回滚须先确认current及数据情况，保留shared/data。上一版09c6eda5尚不识别zh-TW，若已有繁体作品、任务或灵感记录，不能直接回退至该程序，应使用仍支持繁体的兼容修复版本；禁止恢复旧SQLite覆盖新记录。无繁体记录时可按既有流程切回previous并重启Plotloom三服务，界面将恢复四种语言。

## 2026-11-02 一键正文JSON／灵感回填及登录闪屏修复上线

- 用户明确要求检查、修复并部署。运行源码 `09c6eda5b2838da0718f16ef5fee827ce1024079`，包含f76188f登录闪屏及c4b5781／6e5d981格式修复。release `/opt/plotloom-cn/releases/20261102T153618Z-inspiration-09c6eda5`，previous `20261102T065430Z-inspiration-5e57d91c`，SQLite备份 `backups/studio-20261102T153618Z-inspiration.sqlite3`（0600）。日志 `/tmp/plotloom-generation-fix-publish.log`。
- 最终Git已提交源码经PrepareOnly检查后，从Git归档生成固定元数据完整ZIP；复用已上传基包、仅传变更文件，在服务器逐文件核对完整提交清单并重建同一完整包，最终字节SHA256一致 `eebca332d57b42035fd4e723aeebc0c691adbece8541bb11acc56e9822877a6e`；runner SHA256 `a9f01195fd51d785ec0cc021fae9d610a4cca9cf0a266ce6984ae774aa22c2d0`。完整包仍仅含已提交文件，不含临时数据或配置。
- 本机285后端／108前端／lint／类型／生产构建通过，服务器132后端／73前端／lint／类型／webpack通过；空闲队列、备份、原子切换及源码／数据／页面／样例／权限检查通过，DEPLOYMENT_OK，无回滚。正式并发5/10保持。
- 隔离原创实测共5次请求，无自动重试：小说858字符、短剧523字符、灵感三方案通过；首次解析世界字段错误、修正后单独复验解析仍因对象错层失败。保存后者原创响应，最终适配器对同一响应重放通过WorkInput及前端applyInspiration／creationPayload，没有第6次模型请求。详细边界和格式修复见PLOTLOOM_GENERATION_FORMATS.md；不把离线重放说成最终提示词新请求成功，不重发用户失败任务。私有报告 `/tmp/plotloom-generation-check-vypfu1g1`。
- 公网／回环 `backups/generation-fix-20261102-live-report.json`为ok：四语36页、地区路由／RTL、样例下载／回填、登录限制及初始中性加载正常；生产数据与本次备份全行一致20作品／15世界／47任务／0候选／17灵感会话／32灵感任务／2账号／0头像，SQLite正常。模型／登录配置／恢复码指纹保持。中文三服务active PID914130/914131/914132，旧站1948834未变、日文200，无本轮Nginx／systemd变更。未进行真实浏览器视觉或点击验收。
- 构建前仅移除20261023T165735Z与20261023T172132Z两份无账号旧版的可重装node_modules，保留源码、用户数据、备份和当前可用回滚版本；清单backups/generation-fix-cache-cleanup.json。结束剩余空间约769MB，未继续扩大清理。回滚先核对current，只切回上述账号兼容5e57d91c并重启Plotloom三服务，保留shared/data，不能用旧SQLite覆盖新作品；回滚会恢复本次修复前的行为。

## 2026-11-02 小说／剧本登录门槛上线

- 用户明确授权部署，start成功同步5e57d91。运行源码 `5e57d91ce565da89c6e543cc8b6970354aa8251f`；release `/opt/plotloom-cn/releases/20261102T065430Z-inspiration-5e57d91c`，previous `20261102T043631Z-inspiration-c1f9dc12`；SQLite备份 `backups/studio-20261102T065430Z-inspiration.sqlite3`（0600）。包SHA256 `87e49c893da6d2dfac8851521698b4e3c5b428af2f083f7af83636762c4358e8`，runner SHA256 `64e4cb53bd4f60032cc106aa3e2c95a123a6089eb9a0f8d1bf8a8c5a113c05eb`，上传后双核验。日志 `/tmp/plotloom-creation-login-publish.log`。
- 本机274后端／105前端／lint／类型通过，服务器132后端／71前端／lint／类型／webpack通过；空闲队列、SQLite备份、原子切换及发布器检查返回DEPLOYMENT_OK，无回滚。测试进程并发3，正式5/10保持。
- `backups/creation-login-20261102-live-report.json`为ok：公网和回环中，带有效访客空间及伪造账号Cookie的小说／剧本创建、作品写入、灵感及任务请求401；新建／已有编辑地址先显示登录提示，无创作表单。四语36页、地区路由／RTL、样例／下载／受保护回填地址通过。登录后创建与退出失效由服务器临时库真实账号会话回归验证，弹窗及返回原链接由前端模拟DOM测试验证；没有操作真实邮箱／Google授权或进行浏览器点击验收。
- SQLite正常，与本次备份全行一致19作品／15世界／45任务／0候选／16灵感会话／30灵感任务／2账号／0头像。模型、登录配置及恢复码指纹保持；三服务active PID547346/547347/547348，旧站1948834未变、日文200。无真实模型／邮件调用、用户作品写入或Nginx／systemd变更。本轮未清理历史文件；结束剩余空间约480MB，后续发布前需复核容量。
- 需回滚时先确认current仍为本版，只切回上述c1f9dc12并重启Plotloom三服务，保留shared/data，不恢复旧数据库；回滚会重新允许访客创作。

## 2026-11-02 移除回填前恢复功能上线

- 用户明确授权部署，start成功，运行源码c1f9dc12d79c1ab0371b967a34a4836800819659。release `/opt/plotloom-cn/releases/20261102T043631Z-inspiration-c1f9dc12`，previous `20261102T031220Z-inspiration-06cf01a9`，SQLite备份 `backups/studio-20261102T043631Z-inspiration.sqlite3`。包SHA256 b6077e0293cecc6a736a877231fefb9796b33578c51d4c19ee1401866a988fdc，runner SHA256 9374cbdde7419a7e2f5fd5ee02c0980aabdc835f308677043af88842281b101d，上传后双校验。日志 `/tmp/plotloom-remove-restore-publish.log`。
- 本机257后端／101前端／lint／类型检查，服务器115后端／67前端／lint／类型及webpack构建通过。空闲队列、备份、原子切换及发布器检查通过，DEPLOYMENT_OK，无回滚。仅隔离测试进程设并发3，正式5/10保持。
- `backups/remove-restore-20261102-live-report.json`为ok：发布源文件不再含专用备份读写／状态，生产JS中中英文恢复按钮文案消失；四语言36个公网页面、RTL、地区路由及6份外语样例／下载／回填通过。SQLite正常，六表及账号／头像全行保留18/15/44/0/15/28/2/0，私有配置／恢复码指纹保持。三服务active PID448841/448842/448843，旧站1948834未变、日文200。本轮未修改Nginx／systemd、调用模型／邮件或启动浏览器；HTTP与资源验证不等于实际点击验收。
- 回滚仅在确认current仍为本版后切回上述06cf01a9并重启Plotloom三服务，保留shared/data，不恢复旧数据库；回滚将恢复旧按钮。本轮未清理历史文件。

## 2026-11-02 四语言与地区创作风格上线

- 用户明确授权部署，运行源码 `06cf01a9259065da7291ca04269cdb69eaa0c99f` 已同步GitHub，包含四语言实现及发布器中文样例显式Cookie偏好修正。常规Git链路超时后以本次进程HTTP/1.1恢复正常同步，没有更改全局设置或使用强推。
- release：`/opt/plotloom-cn/releases/20261102T031220Z-inspiration-06cf01a9`；previous：`20261030T142259Z-inspiration-7819ce9b`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261102T031220Z-inspiration.sqlite3`（0600）。源码包 `plotloom-20261101T144630Z-06cf01a92590.zip`，SHA256 `0d172fb301a6fb536f225e6ca82ba779d474281f1d05963ba9649e1c98756094`；runner SHA256 `9374cbdde7419a7e2f5fd5ee02c0980aabdc835f308677043af88842281b101d`。上传后双校验再执行，日志 `/tmp/plotloom-localization-publish.log`。
- 本机257项后端、101项前端、lint及类型通过；Linux115项后端、67项前端、lint／类型／webpack构建通过。隔离测试进程显式并发3，正式5执行／10排队保持。空闲队列、数据库备份、原子切换及源码／页面／中文样例／访问边界检查通过，输出DEPLOYMENT_OK，无回滚。
- 实核Next只监听127.0.0.1:3001，DNS直达本机，本站Nginx覆盖X-Real-IP为remote_addr，无额外real-IP／CDN配置。公网补验发现Next运行时覆盖Proxy的Vary，已仅在本站location加入 `add_header Vary Cookie always;`，nginx -t及reload通过；原配置备份 `backups/nginx-localization-before-20261102.conf`（0600）。页面保持private/no-store，公网Vary包含Cookie。其他虚拟主机／systemd配置未改。
- 只读报告 `backups/localization-20261101-live-report.json` 为ok：四语言各9个公网页面共36页的lang／dir／地区／缓存头通过，英语和阿拉伯语界面可见文字无中日文残留；阿拉伯语RTL，中国／阿拉伯图片原文件哈希正确，standalone内IPv4／IPv6库齐全。6份外语样例阅读／第三单元／下载／回填入口通过。7组可信回环IP请求覆盖中国、日本、阿拉伯、英语及IPv6／无效地址；独立界面与地区Cookie优先，公网伪造内部／真实IP头不能绕过Nginx。自动地区验证为可信回环模拟地址，并非实际跨国浏览器访问。
- SQLite正常，六表及账号／头像记录与备份全行一致：18作品／15世界／44任务／0候选／15灵感会话／28灵感任务／2账号／0头像；模型、登录及恢复码指纹保持。中文api／worker／web active，PID387665／387666／387667；旧站PID1948834不变、日文站200。无真实模型／邮件请求或用户作品修改，未启动本机服务／浏览器；实际视觉／点击、多语长篇质量仍未人工验收。磁盘剩余约2.2GB，本轮未删除缓存或历史文件。
- 回滚先核实current仍为本次release，只切回上述账号兼容7819ce9b并重启Plotloom三服务，保留shared/data，不恢复旧SQLite覆盖新数据；旧程序将恢复中文单语。Vary新增头可保留；如需撤销，核对备份及本站差异后恢复上述单个站点配置，nginx -t通过后reload。

## 2026-10-30 作品、语料与我的空间顶部精简上线

- 运行源码`7819ce9b7c0360c507e30d0a2442a4532c93b92c`已同步GitHub。三页内容区顶部重复大标题、附近小字及多余留白移除，作品导入移入筛选工具栏，侧栏和原功能保持。
- release：`/opt/plotloom-cn/releases/20261030T142259Z-inspiration-7819ce9b`；previous：`20261030T131801Z-inspiration-0857f883`；数据库备份：`/opt/plotloom-cn/backups/studio-20261030T142259Z-inspiration.sqlite3`（0600）。源码包SHA256 `cb719f64b91cab1791d296e4ccec302f5feb26947f4b0a96fc232bc71c21587b`，runner SHA256 `c0433e2b8a0fdf18fd5cbc34d16d618a84e35d8c36cad072ece5c43180ed1f52`。
- 首次连接执行前断开，经只读确认无发布进程／日志后重连。npm安装因磁盘满在停服前停止，current未变；仅清理40个非当前release构建缓存、本次失败node_modules及专用下载缓存，释放约4GB，保留运行版本、历史发布文件、shared/data和备份。最终64项后端、56项前端、lint／类型与webpack构建通过，空闲队列、SQLite备份、原子切换与发布检查输出DEPLOYMENT_OK，无回滚。日志`/tmp/plotloom-headings-publish-final.log`。
- 只读补验`backups/headings-live-report.json`为ok：公网和回环三页无顶部h1／多余说明，JS/CSS逐份匹配release；六表及账号逐行与备份一致18/15/44/0/15/28/2，SQLite正常，并发5/10保持。中文服务active，旧站PID1948834不变，日文200。零模型／邮件调用，未改用户数据、配置、Nginx或systemd，未启动浏览器或本机应用；人工视觉仍由用户验收。
- 回滚仅切回上述0857f883并保留shared/data，不恢复旧库；回滚将恢复三页顶部标题。

## 2026-10-30 我的空间完整账号设置页上线

- 运行源码`0857f883dee9a480410fc632072f4a2e79b4d08c`已同步GitHub；完整/account页面、昵称／头像保存、登录后隐藏页头账号按钮及会员积分未开放预留已上线。
- release：`/opt/plotloom-cn/releases/20261030T131801Z-inspiration-0857f883`；previous：`20261030T122020Z-inspiration-2c054109`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261030T131801Z-inspiration.sqlite3`（0600）。包SHA256 `6fe242f14cc9bbad894c53681b1a737c27cb9ced78489b3e77acb564cf831da4`；runner SHA256 `c0433e2b8a0fdf18fd5cbc34d16d618a84e35d8c36cad072ece5c43180ed1f52`，上传后双核验。
- 专用Python安装Pillow12.3.0；首轮因包文件权限导致服务用户无法读取，在停服前退出，线上未改。修正仅新增依赖目录的标准读取权限并验证WebP后重跑，64项后端、56项前端、lint／类型及webpack构建通过，空闲队列、SQLite备份、原子切换和常规发布检查通过，DEPLOYMENT_OK无回滚。日志`/tmp/plotloom-account-publish-retry.log`；安装前清单`backups/python-before-account-avatar.txt`。
- 只读补验`backups/account-page-live-report.json`为ok：/account与脚本资源匹配当前release，匿名头像与作品401，数据库正常，六表及账号全行保持18/15/44/0/15/28/2，正式并发5/10不变。中文三服务active、旧站PID1948834不变，日文200。隔离发布测试显式并发3，未写正式配置。
- 零模型／邮件请求，未修改用户资料／作品、Nginx或systemd，未启动本机应用／浏览器；HTTP资源核验不等于实际视觉与账号交互验收。回滚只切回上述账号兼容2c054109并保留shared/data，不能恢复旧库覆盖用户新数据；回滚会隐藏头像和新个人中心但保留新增头像表。

## 2026-10-30 切换创作页签保持页面位置修复发布

- 用户明确要求修复并部署；运行源码`2c054109897c94807429b40647a0a32d4acfb5ef`已同步GitHub。正式ProjectToolbar切换五页签不再调用revealWritingStage，键盘focus使用preventScroll，避免将顶部小说/剧本名称滚到页头后面。两类新建/已有作品共用；底部继续/保存下一步的定位功能保持。
- release：`/opt/plotloom-cn/releases/20261030T122020Z-inspiration-2c054109`；previous：`20261030T115911Z-inspiration-04b953cf`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261030T122020Z-inspiration.sqlite3`（0600）。源码包SHA-256 `7471a8c7041c5cf195ddc78f303a4e8a2d7084536b75c08d9085a07fd55e3ea2`；原runner SHA-256 `74c1646bc49f3ba7eec4629b57f94431acd0105077128d774c086ab03af09dc9`，上传后双核验。
- 本机82项前端、lint/类型通过；服务器49项后端、43项前端（含鼠标/键盘不滚动回归）、lint/类型/webpack构建通过。沿用仅给隔离发布进程设置PLOTLOOM_MAX_CONCURRENT=3以运行旧固定3路测试，正式服务5执行/10排队配置未改。队列空闲、SQLite备份、原子切换及源码/数据/样例/下载/公开页/管理边界全部通过，输出DEPLOYMENT_OK，无回滚；日志`/tmp/plotloom-tabs-publish.log`。
- 额外只读报告服务器`/tmp/plotloom-tabs-live-report.json`为ok：公网两类新建页14份JS/CSS全部匹配release哈希，正式源码无页签revealWritingStage且有preventScroll。SQLite正常，六表原数据及账号全行与备份一致（18/15/44/0/15/28/2），模型/登录私有配置/恢复码指纹保持。中文api/web/worker active PID1940482/1940484/1940483，旧站1948834不变，日文200。
- 未改Nginx/systemd、用户原稿或其他服务，零模型/邮件请求，未启动本机服务/浏览器。离线交互与公网资源核验不代表浏览器实际视觉/点击已验收。需要回滚时仅切回上述账号兼容04b953cf并保留shared/data，不恢复旧SQLite覆盖新增数据。

## 2026-10-30 正文并发提高至5路并完成真实测试

- 用户明确授权调高并测试，仅改私有并发配置3→5→10→5，当前公网5执行/10排队。5路两轮10/10通过，10路9/10完成、一条输出未正常结束，无失败重试；共20次真实2000字目标正文生成，19次完成。详情见 `PLOTLOOM_LONG_CONCURRENCY.md`。
- 空闲后只重启中文API/worker；本任务不切换release。同期导航修复由独立发布完成，最终运行源码04b953cfcfcce69448c00b0e6fe188d54bcc0fb3，已在该版本完成5路复测。最终中文API/worker/web PID1926198/1926197/1924780 active，旧站1948834保持，中日站200。
- 私有配置备份login-env-long-concurrency-20261030T115636Z、SQLite备份studio-long-concurrency-20261030T115636Z.sqlite3位于 `/opt/plotloom-cn/backups`，均0600。最终long-concurrency-final-report.json为ok：原六表data逐条一致（18/15/44/0/15/28）、SQLite正常、QA作品/任务清理、其他登录配置及模型保持。回退仅降低当前并发项，不恢复旧库或覆盖其他设置。


## 2026-10-30 创作导航顶部间隙修复发布

- 用户明确授权部署，start成功同步，运行源码`04b953cfcfcce69448c00b0e6fe188d54bcc0fb3`；相对线上5336738仅导航两份局部CSS及文档变更。移除导航顶部留白，页签及操作顶部对齐，桌面吸顶贴合80px页头，手机仍68px。
- release：`/opt/plotloom-cn/releases/20261030T115911Z-inspiration-04b953cf`；previous：`20261030T071357Z-inspiration-5336738e`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261030T115911Z-inspiration.sqlite3`（0600）。源码包SHA-256 `68b01852ea9ca227d853b58601a4d66a53452505bd149b0b74af296ac8617c50`；原runner SHA-256 `74c1646bc49f3ba7eec4629b57f94431acd0105077128d774c086ab03af09dc9`，上传后双核验。
- 本机82项前端、lint及类型检查通过；服务器49项账号/隔离/调度/传输、43项前端、lint/类型及webpack构建通过。首轮因生成队列忙在停服前停止；任务自然完成后重跑，另一任务同期把私有并发配置调整到5、10，固定3路的旧测试失败，线上仍未切换。最终仅给发布隔离进程显式PLOTLOOM_MAX_CONCURRENT=3完成原测试，正式systemd服务读取原私有配置，不覆盖配置、不重发生成任务。
- 最终队列空闲、SQLite备份、原子切换及源码/数据/页面/样例/下载/管理边界检查通过，输出DEPLOYMENT_OK，无回滚。日志`/tmp/plotloom-nav-publish-final.log`；首轮与中间失败日志分别为`/tmp/plotloom-nav-publish.log`、`/tmp/plotloom-nav-publish-retry.log`。
- 额外只读报告服务器`/tmp/plotloom-nav-live-report.json`为ok：两类公网新建页加载80px偏移、零顶部外边距/内边距及顶部对齐样式；SQLite正常，六表原data及账号全行与备份完全一致（作品18/世界15/任务44/候选0/灵感会话15/灵感任务28/账号2）。模型及恢复码指纹保持；登录私有文件被同期并发任务调整，本轮未写入，不声称其指纹未变。
- 中文api/web/worker active（1924778/1924780/1924779），旧站PID1948834不变，日文站200；零模型调用、未改Nginx/systemd或用户原稿，未启动本机服务/浏览器。HTTP资源核验不代表人工视觉验收。回滚仅切回上述账号兼容5336738e并保留shared/data及现有私有配置，不恢复旧数据库。

## 2026-10-30 可配置调度、限流冷却与HTTP连接池发布

- **运行源码：`5336738e027af774ee6bbaffcf69fcaef3a13c52`**，已推送GitHub。并发/队列/空间排队份额可配置，工作/灵感共用事务内分钟预算，429识别与上游Retry-After/周期额度冷却，普通/SSE共用工作者连接池。保留公平逐步调度、章节顺序、失败主动继续，模型参数与供应商入口保持。**生产仍3执行/10排队/每空间10排队，分钟预算未额外启用；未按短请求50路测试扩量。**
- **release：`/opt/plotloom-cn/releases/20261030T071357Z-inspiration-5336738e`**；previous：`/opt/plotloom-cn/releases/20261030T061743Z-inspiration-35d89432`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261030T071357Z-inspiration.sqlite3`（0600）；回滚指针`backups/previous-20261030T071357Z-inspiration.txt`。沿用用户此前自动部署要求，未启动本机服务/浏览器。
- 源码包`plotloom-login-20261030T071306Z-5336738e027a.zip`，SHA-256 `141763927d5c032c1566abaf62069a44d087473c8ebb5769dbb0ca8d24dc6a6c`；runner SHA-256 `74c1646bc49f3ba7eec4629b57f94431acd0105077128d774c086ab03af09dc9`，上传后双校验。只含已提交源码，无本机私有配置/运行数据。服务器先49项账号/隔离/调度/传输及43项相关前端，再lint/类型/webpack构建，队列空闲后备份、原子切换和常规源码/数据/页面/样例/管理边界核验均通过，输出DEPLOYMENT_OK，无回滚；日志`/tmp/plotloom-routing-5336738e-publish.log`。
- 本机203项完整后端/市场、82项前端及lint/类型/构建通过。额外公网报告`/opt/plotloom-cn/backups/routing-final-audit-5336738e.json`为ok，本机忽略副本`data/deployment-bundles/routing-live-report.json`：实际队列状态3/10/10/无冷却，邮箱和Google配置有效，模型/私有登录配置指纹均保持，账号原记录保留，六表原data逐条一致（18作品/15世界/44任务/0候选/15灵感会话/28灵感任务）。中文三服务active，旧站PID1948834与所有PM2进程PID/状态保持，中日HTTPS200。
- 当前通道仍`/api/coding/v3`。官方个人版使用范围、未查到统一固定并发承诺及主流路由研究详见`PLOTLOOM_ROUTING_AND_LIMITS.md`；此次上线通用控制能力，不代表供应商已授权Coding Plan用于多人网站后端。没有更换计费通道、购买套餐、伪装工具或新增真实LLM调用，未验收真实长篇负载/浏览器视觉。
- 可回滚到上述35d89432账号兼容版并保留shared/data，不覆盖数据库。若后续启用私有调度配置，回滚旧版会忽略这些新环境项，需维护者重新核对有效策略；附加的调度状态表可保留，旧版不依赖这些表。不得回滚至无账号的更早程序。

## 2026-10-30 补齐 Google Web Client 配置

- 用户按配置步骤提供 Google Web Client ID，沿用“完成后自动部署”的授权，只更新私有`PLOTLOOM_GOOGLE_CLIENT_ID`。本机`.env`和线上`shared/login.env`均0600，SMTP及其他字段逐项保持。不改业务源码，不重新构建前端，不切换release，运行源码仍为`35d89432ccb5596c086c0bfbeea9cd52120799d0`。
- 变更前队列空闲，备份私有配置`/opt/plotloom-cn/backups/login-env-google-20261030T063655Z`及SQLite`/opt/plotloom-cn/backups/studio-google-config-20261030T063655Z.sqlite3`，均0600；仅重启`plotloom-cn-api`（PID1681329→1693314），worker1681330/web1681331/旧站1948834与全部PM2进程PID及状态保持。模型指纹保持，六表原data逐条一致（18作品/15世界/44任务/0候选/15灵感会话/28灵感任务），SQLite quick_check正常。
- 回环及公网配置接口返回用户给定的Client ID，email_enabled仍true，首页200，配置接口no-store。报告`/opt/plotloom-cn/backups/google-login-config-20261030T063655Z.json`为ok。Google登录按钮现可加载真实网页Client，**未操作实际Google账号授权弹窗，未验证控制台来源白名单或宣称完整登录已人工验收**；用户需刷新网页点击Google登录确认。没有发邮件/模型请求或启动本机服务/浏览器。
- 配置回滚只恢复上述私有配置备份并重启中文版API；保持现有账号兼容程序和shared/data，不回退无账号release或覆盖SQLite。

## 2026-10-30 首页账号登录与 ChatChat SMTP 复用上线

- **运行源码：`35d89432ccb5596c086c0bfbeea9cd52120799d0`**，已推送GitHub，包含c1e9ec7首页登录、5be5ac6私有配置加载及35d8943发布检查目录修正。首页右上角提供邮箱验证码/Google入口、账号信息与退出；邮箱验证码实际启用，首次验证自动建号并领取当前访客空间，同账号跨浏览器访问原作品。访客功能继续保留。**Google Web Client 尚未配置，入口明确显示暂未配置，未宣称 Google 真实授权已通过。**
- **release：`/opt/plotloom-cn/releases/20261030T061743Z-inspiration-35d89432`**；previous：`/opt/plotloom-cn/releases/20261029T155425Z-inspiration-58dbd41f`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261030T061743Z-inspiration.sqlite3`（0600）；回滚指针：`backups/previous-20261030T061743Z-inspiration.txt`。用户明确授权配置后自动部署，未再次询问部署许可。
- 源码包`plotloom-login-20261030T061705Z-35d89432ccb5.zip`，SHA-256 `8fa0b18274813706a1d32de34d9d2dab786b7356833849ebfb2d487981100d7c`；runner SHA-256 `ea7db92ec2ad32652c14bd5935c638b9e32fb21abe58c6ee03aa64a7ac268486`。只含已提交跟踪文件；SCP完成后双哈希核对，私有配置和本机作品不入包。首次Git同步/上传短暂断连后正常重试，使用本任务临时SSH连接复用，不修改全局SSH配置。
- 用户明确要求SMTP复用原ChatChat。仅在内存读取现有chatchat-api邮件配置，验证SMTP TLS和账号认证成功，**没有发送邮件**。本地忽略`.env`及服务器`/opt/plotloom-cn/shared/login.env`均0600，发件显示名Plotloom；新release的`.env`指向该私有文件。没有改变ChatChat配置、SMTP账号或其他PM2进程。专属Python环境安装Google校验及测试依赖，安装前清单留在backups；未改全局或其他服务环境。
- 本机176项后端/市场、82项前端、lint/类型及Bash检查通过。服务器隔离21项账号/空间、43项相关前端、lint/类型和webpack生产构建通过。首次5be5ac6在停服前因pytest退出返回`/home/ubuntu`权限不足停止，21项断言虽通过但不计作完整发布成功；修正先进入release目录后，以新源码正常重跑。首轮current/服务未变，第二轮队列空闲、数据库备份、原子切换及全部常规检查成功，输出DEPLOYMENT_OK，无回滚。
- 公网登录会话补验使用**明确注入的本轮QA验证码 fixture**，零真实邮件：创建QA访客作品、首次领取空间/旧访客凭证失效、安全Cookie/无缓存/一次性验证码、第二浏览器同账号访问、外部空间404、跨站403、旧标签409、退出仅撤销本设备会话通过；精确删除本轮QA作品、账号、会话/验证码和空空间。该补验不是SMTP发信/收件箱送达或Google真实授权验收。报告`/opt/plotloom-cn/backups/login-live-check-35d89432.json`，ok=true/qa_cleaned=true，报告无凭据。
- 最终只读核验`login-final-audit-35d89432.json`为ok：current/RELEASE_COMMIT一致，SQLite quick_check正常，六表原data逐条完全一致（作品18、世界15、任务44、候选0、灵感会话15、灵感任务28）；QA账号清理后账号数0。模型配置指纹保持，中文三服务active，旧duanju-agent PID1948834未变，所有PM2进程PID/状态与发布前一致，中日HTTPS200。SMTP配置与来源在内存比较一致，私有文件0600，公网email_enabled=true、google_configured=false。未改Nginx/systemd/恢复码/用户原稿，零模型调用，未启动本机服务、浏览器、模拟器或设备。
- **账号回滚边界已变化**：出现账号后只能切换支持本账号表/Cookie的兼容程序，不能直接回滚到上述58dbd41f或更早无账号版本；runner会拒绝不兼容自动回滚并保留数据供修复。始终保留shared/data，不能用旧SQLite覆盖新账号/作品。此前各节只按浏览器隔离判断的回滚指引不适用于已产生账号的数据库。当前本轮QA已清理，但后续真实账号可能随时建立，操作前须重查。

## 2026-10-29 大纲阶段导航移除与新建世界入口合并发布

- **运行源码：`58dbd41f00a5cd315108345c12ea44e0b2486196`**，已推送GitHub。大纲右侧起、承、转、合四块及专用响应式样式移除，粗纲和全部集／章纲使用完整宽度；旧阶段字段和原稿保留。包含已合并的新建“AI完善世界”及一键全部生成意图，沿用先保存、版本校验与失败不重试；保留5a0b84fa小说正文JSON约束。本次相对上版仅前端及文档变化，后端、依赖、数据库结构、模型配置和预算均未改变。
- **release：`/opt/plotloom-cn/releases/20261029T155425Z-inspiration-58dbd41f`**；previous：`/opt/plotloom-cn/releases/20261029T125728Z-inspiration-5a0b84fa`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261029T155425Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261029T155425Z-inspiration.txt`。
- 主工作区原有另一任务未提交的交接草稿保持；在Git忽略目录中创建58dbd41干净worktree，运行原发布入口PrepareOnly并从已提交Git树打包。源码包`plotloom-20261029T154842Z-58dbd41f00a5.zip` SHA-256 `1d3625351b956f29bb3d42685c284b41ca99a34c41f6183a287ef7c9ed018e42`；原runner SHA-256 `310f568de16a92d1d183e541d9e5b7d0b065e5f30d4aa5e4e2f11dcc9b553af8`。SCP退出成功后才做服务器双哈希校验，启动前再次核对原线上5a0b84fa，不含本机作品或凭据。
- 发布前156项后端／市场检查、80项前端、lint／类型通过；服务器隔离接口、lint、43项样例／工作流／大纲／项目检查及webpack生产构建通过。队列空闲后备份SQLite、原子切换，正常runner输出DEPLOYMENT_OK，无回滚。原始日志：`/tmp/plotloom-outline-phases-58dbd41-publish.log`。
- 发布器源码哈希、主要页面、十份样例阅读／下载／回填、匿名及管理边界、日文站检查通过。额外只读报告`data/deployment-bundles/outline-phase-58dbd41-live-report.json`为ok：公网两类新建页及14份JS／CSS逐份匹配本release，编辑器样式已加载且无phaseRail／selectedPhase；current／RELEASE_COMMIT匹配，模型配置指纹及0600权限保持。
- SQLite quick_check通过，六表原记录逐条data与本次备份一致：作品18、世界15、持久任务44、候选0、灵感会话15、灵感任务28，无用户内容修改。中文三服务active，旧站PID1948834不变。未改Nginx、systemd、恢复码或其他服务；全轮零模型调用，没有启动浏览器或本机应用，不将HTTP／组件检查当作人工视觉验收。
- 需要回滚时先核对current仍为本release，仅切回上述兼容私人空间的5a0b84fa并重启中文版三服务，保留shared/data，不恢复旧SQLite覆盖作品；回滚会恢复大纲阶段块并撤销新建世界AI入口合并。

## 2026-10-29 小说正文JSON交付修复及一键生成入口发布

- **运行源码：`5a0b84fac2c6d28acdfc2d6bc8dffb96f487a25b`**，已推送GitHub，包含e3791aa一键生成入口。持久小说正文调用开启JSON格式约束，系统提示明确text／summary及转义；格式、非对象、正文／摘要缺失、空响应与截断分别提示。模型、默认思考、12000 Token预算及一次请求保持，无数据库迁移，不自动重跑旧失败任务。新建／已有两类作品的五页工具栏左侧统一“一键生成全部”，替换撤销／重做图标。
- **release：`/opt/plotloom-cn/releases/20261029T125728Z-inspiration-5a0b84fa`**；previous：`/opt/plotloom-cn/releases/20261029T122700Z-inspiration-84a22fb5`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261029T125728Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261029T125728Z-inspiration.txt`。
- 源码包`plotloom-20261029T125608Z-5a0b84fac2c6.zip`，SHA-256 `eacd5e5e4309bc028286c0cafb88ecaa0162a483e354892e449828757d3f374d`；runner SHA-256 `310f568de16a92d1d183e541d9e5b7d0b065e5f30d4aa5e4e2f11dcc9b553af8`。只包含Git跟踪文件，无密钥或本机运行数据。首次哈希检查时上传尚未完成，门槛在发布器执行前拒绝，线上未改；确认传输退出成功后双哈希一致，正式发布器只执行一次。
- 162项完整后端／市场、79项前端通过；服务器隔离接口、lint、42项样例／流程／大纲／项目测试及webpack生产构建通过。队列空闲后备份、原子切换，输出DEPLOYMENT_OK，无回滚。日志`/tmp/plotloom-novel-json-5a0b84fa-publish.log`；源码哈希、页面、十份样例／下载／回填、匿名与管理边界通过。正式代理8766，current／RELEASE_COMMIT及策略哈希一致。
- 补验SQLite quick_check及所有旧记录逐条data与本次备份一致：作品16、世界15、持久任务42、候选0、灵感会话14、灵感任务27，之后另建一份QA作品／任务。正文原失败响应未保留，不能追溯具体语法字符；已确认的缺口是只在提示词要求JSON而未开启传输约束，历史原创实验也曾出现裸正文。自动审批拒绝重传用户冻结输入后，未重试该动作，全部真实测试使用独立原创旧书店素材。
- **发布后平台真实正文验收通过**：公网API新建独立空间，目标2000字，只提交一次正文任务`d6b4c6d7-8a2f-4ae7-bd17-19b3e7083512`，48.26秒完成，正文2084字符、摘要210字符。采纳后重新读取逐字一致，梗概／人物／大纲保留；仅将本轮QA作品`eb046869-2de7-4082-82a8-08902f9b6068`归档，不操作用户作品。报告`/tmp/plotloom-novel-json-live-9fphjamm/report.json`；本机副本`data/deployment-bundles/novel-json-live-smoke-report.json`，凭据不进入报告或Git。本轮加上发布前普通／JSON对照共3次真实模型请求，均为原创输入、零重试；不是重跑用户任务或整部长篇验收。
- 公网两类新建页200，均有唯一关联真实表单的“一键生成全部”，位于灵感前且无原撤销／重做图标。此为HTML与组件／模拟接口验证，未启动浏览器或宣称人工点击／视觉、真实整部生成完成。初次补验以普通用户运行受限venv被拒绝，改用既有sudo只读权限；另一次健康检查连接断开后仅重读，无重复生成。
- 中文三服务active，旧站PID1948834不变、日文站200，模型配置指纹与0600权限保持；未改Nginx、systemd、用户原稿或恢复码。需要重试旧失败章节时由用户主动点击继续，沿用原版本保护；不会自动产生费用。回滚前核对current仍为本release，仅切回上述支持私人空间的84a22fb5并重启中文版服务，保留shared/data，不用旧SQLite覆盖新作品；回滚会撤销本次正文JSON约束和工具栏按钮调整。

## 2026-10-29 小说独立写作策略与分段改进发布

- **运行源码：`84a22fb563997b65daf68ac25f0a06b74f8ba68f`**，已同步GitHub。包含28a1c39小说独立策略／连续性、84a22fb自然分段／视角／判断依据／数量与物件状态规则，以及e04f199已完成的导入弹窗、世界工具栏、标题精简及模型信息并入我的空间。旧稿、空间隔离、短剧行为及原五页／流式大纲保留；无数据库结构、依赖、模型配置或预算变更，不默认关闭思考、不增加付费审稿。
- **release：`/opt/plotloom-cn/releases/20261029T122700Z-inspiration-84a22fb5`**；previous：`/opt/plotloom-cn/releases/20261029T094122Z-inspiration-6e921db9`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261029T122700Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261029T122700Z-inspiration.txt`。
- 源码包`plotloom-20261029T122621Z-84a22fb56399.zip`，SHA-256 `1baac5a94a72e38bbe81d46e80efea73f211d55e7103a5d27fb373bb52d920a5`；runner SHA-256 `310f568de16a92d1d183e541d9e5b7d0b065e5f30d4aa5e4e2f11dcc9b553af8`。仅含已提交跟踪文件，上传后双核验，不传本机数据或凭据。
- start同步成功；发布前150项后端／市场回归、77项前端及lint／类型通过。服务器隔离接口、lint、40项流程／项目／大纲／样例及webpack生产构建通过，队列空闲后备份并原子切换，输出DEPLOYMENT_OK，无回滚。发布日志`/tmp/plotloom-novel-84a22fb5-publish.log`；单独监控连接曾中断，原发布连接成功退出，没有重新发布。
- 源码哈希、主要页面、十份样例／下载／回填及匿名／管理权限检查通过。上线补验两条小说路径均加载新版分段、判断依据及生活常识规则；策略哈希与实测候选一致，正式Next代理8766，current／RELEASE_COMMIT匹配。SQLite quick_check通过；作品15、世界15、持久任务38、候选0、灵感会话13、灵感任务25条与本次备份逐条data一致。补验使用release内独立临时数据库，未写生产作品。
- 中文api／worker／web均active；旧duanju-agent PID1948834不变、日文站200，模型配置SHA-256及0600权限保持。未改Nginx、systemd、恢复码或用户原稿。发布及补验零模型调用、未启动浏览器／本机应用；此前24次真实研究样本另见小说质量研究，不冒充上线后文学或长篇验收。本机忽略目录报告：`data/deployment-bundles/novel-84a22fb-live-report.json`。
- 后续生成使用新规则，已有正文不自动重排或重写。本次前端变化仅有静态／构建／HTTP检查，人工视觉与点击待用户验收。回滚前先核对current仍为本次release，仅切回上述支持私人空间的6e921db9并重启中文三服务，保留shared/data，禁止用旧SQLite覆盖新增作品；回滚后小说策略恢复为旧版。

## 2026-10-29 参数与世界独立页签、粗纲流式预览

- **运行源码：`6e921db939ec58ab7a3fd192456fe15055eb7fa5`**，包含2002aaec五页编辑器及6e921db大纲完整生成／流式预览。顺序为故事梗概、参数与世界、人物、大纲、正文；世界观概述统一放第二页，专属参数与世界采用两张深色卡片，保留复制、六类设定、另存、导出及已有作品AI完善。原四类写作动作不增加参数阶段；旧链接、草稿、下一步、键盘及手机导航兼容，原页头与侧栏保持。
- **release：`/opt/plotloom-cn/releases/20261029T094122Z-inspiration-6e921db9`**；previous：`/opt/plotloom-cn/releases/20261028T163132Z-inspiration-b1321bb3`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261029T094122Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261029T094122Z-inspiration.txt`。
- 源码包`plotloom-20261029T051533Z-6e921db939ec.zip`，SHA-256 `f35895ef93e93781890cee741eb12e62b579954678e4424810f3b1bebf344c96`；runner SHA-256 `310f568de16a92d1d183e541d9e5b7d0b065e5f30d4aa5e4e2f11dcc9b553af8`，上传后双核验。包从独立干净checkout生成，只含该提交跟踪文件，不上传本机数据／配置。
- 本轮遇到并行工作区修改，完整保留其他任务，只暂存本次文件；共用project-shell仅暂存自己的ResizeObserver区块，未纳入并行标题修改。源码6e921db推送两次遇Git HTTPS连接故障；官方API只读确认远端e04f199b直接以6e921db为父提交，说明本次源码已随并行快进同步。未强推、覆盖远端或丢弃工作区。后续界面精简及小说后台等提交保留Git，但**不包含在本次实际发布包**，不能把当前Git HEAD冒充线上版本。
- 对本次明确源码，独立checkout的77项前端、123项后端、lint／类型通过；最终review与正式Linux40项及webpack构建通过。最初2002aaec候选为39项，浏览器发现手机辅助文字溢出并修复；首轮脚本严格标签匹配及一次转发过期导致检查中断，修正匹配／重开转发后复验，不重试付费生成，不将这些环境问题视为数据丢失。
- AI大纲改为一次调用同时输出粗纲和全部集／章纲，校验后转为既有可逆大纲文本。仅中文大纲新增非重试SSE接收；模型正文content可预览，推理不显示。粗纲由`partial_outline`在原粗纲框临时显示，仍通过任务详情轮询同步；未完成部分不写作品、不算成功结果。新任务JSON标记`outline_format=combined-v1`，旧任务兼容，无SQL迁移。原稿版本、手写、停止／恢复和限流预算保持，截断或断流失败不自动重发付费请求。
- 最终review`20261029T092329Z-inspiration-6e921db9`使用独立SQLite、API／工作者锁及回环Web。正式浏览器真实短剧大纲仅调用一次，生成457字符粗纲、两集分纲，完整可逆文本1316字符；观察到后端临时粗纲及UI生成期间预览，完成后两区回填，原梗概／人物／两集自定义标题和正文保留，刷新保持。`combined-outline-real-report.json`为ok、modelsCalled=1、uiStreamSeen=true；仅此QA作品，结束删除。小说格式及错误路径以离线测试覆盖，未额外付费调用。
- 候选和公网四份明确标注的浏览器报告均ok、errors为空：`parameters-report.json`两类新建／已有参数、草稿恢复、独立世界复制、撤销重做、导出、世界回填及冲突只读；`inspiration-split-report.json`两类灵感跨页回填／恢复及缩窗选中页签可见；`all-steps-fixture-report.json`原四类一键逐步回填、停止继续、丢响应重读、手写保护、刷新；`navigation-report.json`1920／1440／1024／768／390两类五页及主要功能切换、十份样例，无横向溢出。任务fixture、灵感fixture不冒充真实模型，公网新增模型调用为零。报告／截图保存在Git忽略的data/editor-handoff-qa。
- 正常runner输出DEPLOYMENT_OK，备份、队列空闲、原子切换、源码哈希、数据库完整性／旧记录保留、页面／样例／下载及匿名／管理边界通过，无回滚。current／RELEASE_COMMIT匹配，正式构建代理8766，最终review8767。中文三服务及旧站active、旧PID1948834不变、日文200，模型配置指纹保持；未改Nginx、systemd、其他服务或用户原稿。候选API／Web／工作者及SSH转发已关闭，3002／8767无监听。只清理本轮QA作品，QA世界库原件归档，未清空空间或用户数据。
- 日志`/tmp/plotloom-parameters-6e921db9-publish.log`。没有已知阻断问题；未验收200单元真实长篇模型负载与文学质量。需要回滚时先重核current，仅切回上述兼容私人空间的b1321bb3并重启中文三服务，保留shared/data，不能恢复旧SQLite覆盖新增作品；回滚后五页和粗纲流式功能不再可用。

## 2026-10-29 四步生成直接回填新版编辑器

- **运行源码：`b1321bb341c3b8a1f3fa2bed8e450944bda9a89e`**，已推送GitHub。包含23e7520四步统一回填、后台增量采纳和b1321bb多段大纲解析。梗概、人物、大纲、正文及作品世界在版本校验后直接进入对应新版编辑区；一键全部生成逐步显示已完成部分。移除旧“生成任务与候选稿”面板、绿色进度条及常规提交蓝条。生成期间手写／外部修改保留原稿，可在同一编辑器只读预览生成稿及导出。正文保留自定义标题、其他单元和撤销／重做／刷新恢复。
- **release：`/opt/plotloom-cn/releases/20261028T163132Z-inspiration-b1321bb3`**；previous：`/opt/plotloom-cn/releases/20261028T141851Z-inspiration-6d757d63`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261028T163132Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261028T163132Z-inspiration.txt`。日期标题为北京时间，release时间戳为UTC。
- 源码包`plotloom-20261028T161341Z-b1321bb341c3.zip`，SHA-256 `b628967f60c6424de6a39db3da38ab46d83d772a81816f01116d1b7c34488c59`；runner SHA-256 `310f568de16a92d1d183e541d9e5b7d0b065e5f30d4aa5e4e2f11dcc9b553af8`，上传后双核验。只打包已提交源码，不含本机作品或配置。
- 73项前端、117项后端、lint／类型检查通过；最终review及正式Linux36项检查、webpack构建通过。正式runner输出DEPLOYMENT_OK：队列空闲、SQLite backup、原子切换、源码哈希、数据库完整性、旧记录保留、主要页面、十份样例／下载／回填、匿名和管理接口边界通过，无回滚。日志`/tmp/plotloom-unified-b1321bb3-publish.log`。
- 真实模型调用全轮共6次，没有自动付费重试或整部长篇生成：初次候选小说梗概／大纲／正文3次因构建代理仍指旧8766接口，回填成功但章名被旧接口替换；这3份真实输出随后在本机临时库通过新版执行／采纳重放，章名及其他章保留通过，零新增模型调用。纠正候选构建后，独立8767 API／工作者真实生成短剧梗概和大纲2次，暴露多段大纲仅在粗纲显示的问题，已修复。最终b132候选复用前述真实梗概／大纲，另真实生成短剧正文1次，新版接口、章名、其他集保留及撤销／重做／刷新通过。
- 最终候选`20261028T161926Z-inspiration-b1321bb3`用独立SQLite、API／工作者锁及回环Web，不处理生产任务。新增仅review可用的`PLOTLOOM_REVIEW_BACKEND_URL=http://127.0.0.1:8767`；Next代理在构建时写入，必须核验产物，不能只改启动环境。候选产物核实8767，正式产物核实8766。
- 候选和公网Chrome均通过两类一键任务逐批回填、停止／继续、提交响应丢失后重读、手写冲突保护及同编辑器只读预览、正文自定义标题和其他章、刷新恢复；此部分为明确标注的任务fixture，真实作品接口保存，使用缓存真实大纲，零新增模型调用。`all-steps-fixture-report.json`公网ok，`errors=[]`。真实最终正文报告`last-chapter-report.json`为候选ok；小说新版后端重放报告`novel-replay-report.json`为ok，不冒充新模型调用。
- 公网`navigation-report.json`为ok：1920／1440／1024／768／390下两种类型四步、滚动顶部流程、侧栏可点、无横向溢出；我的作品、官方样例（十份）、世界模型、语料、两种创作入口及模型／空间弹窗通过。原站页头、侧栏和其他页面源码保留。截图／报告仅在Git忽略目录`data/editor-handoff-qa/`。
- current／RELEASE_COMMIT匹配，中文三服务及旧站active、旧PID1948834不变，日文站200，模型配置指纹保持。未改Nginx／systemd／其他服务或用户原稿；仅清理本轮明确ID的QA作品。最终候选三进程及SSH转发已关闭，3002／8767无监听。没有已知阻断问题；真实长篇全量生成与文学质量不在本次小规模验收范围。
- 回滚前重核current，仅切回上述兼容私人空间的6d757d63并重启中文三服务；保留shared/data，不用旧SQLite覆盖新增作品。回滚将恢复仅人物直接回填、其他步骤人工采纳的行为。无数据库结构变更。

## 2026-10-28 人物生成直接进入角色卡片

- **运行源码：`6d757d6360dfe26764c1ffbd1d6306275eea9614`**。包含47fcdb28人物自动回填、5454d4b只读候选人物切换及6d757d6前言解析修复。人物页的单独生成完成后，经原服务器版本校验接口直接填入作品及角色卡片，可编辑、撤销重做和刷新恢复；隐藏人物页旧任务候选表单及底部候选说明。手动或外部修改会阻止自动覆盖，保留生成稿的卡片预览和导出。其他步骤和整部生成维持审阅，原站页头、左侧导航及其他页面源码不变。
- **release：`/opt/plotloom-cn/releases/20261028T141851Z-inspiration-6d757d63`**；previous：`/opt/plotloom-cn/releases/20261028T121608Z-inspiration-0e52caa7`；数据库备份：`/opt/plotloom-cn/backups/studio-20261028T141851Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261028T141851Z-inspiration.txt`。
- 包`plotloom-20261028T132936Z-6d757d6360df.zip`，SHA-256 `ca541769759d900447562679d128e655cc62f72c3bf2c0931add01ce2af09394`；runner SHA-256 `af9046b41adf6136dda03fa9adaa868e4e64af0ce83db128c6883a83012c76fa`；上传后双哈希验证。只发布已提交源码，不传本机数据或配置；Git HTTPS临时重置后，通过官方Git数据库API严格校验相同tree／commit并非强制快进到同一SHA，已同步GitHub。
- 71项前端、115项后端、lint／类型通过。最终review候选`20261028T135903Z-inspiration-6d757d63`及正式Linux34项检查、webpack构建通过；正常runner输出DEPLOYMENT_OK，队列空闲、SQLite备份、原子切换、源文件哈希、数据库及旧记录保留、主要页面／样例／下载／管理边界通过，无回滚。完整日志在服务器`/tmp/plotloom-characters-6d757d63-publish.log`。
- 真实模型验收仅在首个候选47fcdb28、独立QA空间内，小说与剧本人物各生成一次：直接卡片、自动采纳一次、撤销重做、编辑刷新、桌面和窄屏通过。实际短剧结果的说明前言被识别成额外人物，随后在最终源码修正；最终前言／数字年龄／冲突保护用明确标注的前端任务fixture复验，不增加付费调用、不冒充模型结果。
- 最终候选与公网fixture通过两类自动回填、真实后端保存／刷新、年龄加减、不把前言变成角色、保留前言及原大纲正文；冲突fixture通过手写不覆盖、候选只读、多角色切换和刷新保护。公网navigation复验1920／1440／1024／768／390两类四步与主要功能切换通过；三个公网报告均ok、无页面错误。人物页没有旧“生成任务与候选稿”表单。测试只操作新建QA空间和作品，结束清理本轮作品；报告与截图留在忽略目录`data/editor-handoff-qa/`。
- current和RELEASE_COMMIT匹配；中文api／worker／web及旧站active，旧PID1948834保持、日文站200，模型配置指纹与发布前一致。无用户数据、Nginx、systemd或日本站改动；两个候选Web及专用转发已关闭，无已知本次阻断问题。
- 回滚前重新核实current；仅切回上述支持私人空间的0e52caa7版本并重启中文三服务，保留shared/data，不用旧SQLite覆盖新增作品。回滚会恢复人物需要人工采纳的旧行为。

## 2026-10-28 创作页侧栏恢复与编辑区域收窄

- 运行源码：`0e52caa7f40e128f89ed2a977c3d4dc28d16e550`，GitHub已正常同步。修复正式创作页漏用原页头／StudioNav导致进入编辑器后无法看到其他功能入口的问题，新编辑器仅占右侧，局部容器查询适配剩余宽度，顶部流程避开固定页头；其他页面、全局样式与后端源码没有修改。
- release：`/opt/plotloom-cn/releases/20261028T121608Z-inspiration-0e52caa7`；previous：`/opt/plotloom-cn/releases/20261028T084205Z-inspiration-6fbbedee`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261028T121608Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261028T121608Z-inspiration.txt`。
- 源码包`plotloom-20261028T105647Z-0e52caa7f40e.zip`，SHA-256 `5f52c41469177119ab4bd728e90bdfc6b9cd980f952ede32d4f5d4e05553ff1f`；runner SHA-256 `af9046b41adf6136dda03fa9adaa868e4e64af0ce83db128c6883a83012c76fa`，上传后双核验。未上传本机配置、作品、密钥或其他运行数据。
- 115项后端、68项前端、lint／类型通过；服务器候选及正式31项检查、webpack构建通过。候选Chrome两类新建／已有作品四步、人物及大纲编辑、撤销重做、灵感fixture回填与恢复、创建保存刷新、世界副本、TXT／JSON／Word下载回归通过。只用独立QA空间，清理本轮测试作品；没有调用付费模型。候选构建尾端SSH曾断开，远程构建已完成且锁释放，之后实际启动候选完成验收；正式runner使用持久日志执行，输出DEPLOYMENT_OK。
- 公网Chrome验证1920／1440／1024／768／390宽度下，两类新建页全部四步不横向溢出，桌面侧栏与编辑器不重叠，滚动时侧栏可点、流程栏避开页头。我的作品、官方样例（仍10份）、世界模型、语料参考、小说／剧本入口、模型信息／我的空间弹窗实际切换通过。公网navigation-report.json和候选manual-report.json均ok，无页面脚本错误；截图与报告留在本机Git忽略目录。
- 发布器验证源码哈希、原数据保留、数据库完整性、样例／下载／回填、公开页面及管理边界通过。current与RELEASE_COMMIT匹配，中文三服务active，旧站PID1948834不变、日文站200，模型配置指纹保持；未改Nginx、systemd、日本站或用户作品。候选Web和SSH专用转发均已关闭，无已知本次布局阻断问题。
- 若需程序回滚，先重新核实current仍指向本次release，仅切回上述6fbbedee兼容版本并重启中文三服务；保留shared/data，不用旧SQLite覆盖新增作品。发布日志：服务器`/tmp/plotloom-sidebar-release-0e52caa7.log`。

## 2026-10-27 三请求并发与浏览器隔离

- 运行源码：`3be631ec36f4a8187924c8439bba757b5d7c7f12`，继续使用原服务器模型Key。`llm_config.json`的发布前后文件指纹一致，额外测试凭据没有写入或启用。首次GitHub同步因连接重置／超时失败；从明确的本地已提交版本打包部署，远端同步后续重试，不能据发布成功推断GitHub当时已更新。
- 源码包SHA-256：`de6da918389673fe7e34a353aed2b1fd2801638c998528915c84a7aab711c108`；release：`/opt/plotloom-cn/releases/20261027T041838Z-inspiration-3be631ec`；上版：`/opt/plotloom-cn/releases/20261026T073609Z-inspiration-b9640296`；数据库备份：`/opt/plotloom-cn/backups/studio-20261027T041838Z-inspiration.sqlite3`（0600）；旧目标记录：`backups/previous-20261027T041838Z-inspiration.txt`。
- 本机115项后端／市场、27项前端及lint／类型通过，本地生产构建通过。新release隔离接口检查、Linux样例测试、lint／类型／生产构建、队列空闲、SQLite备份与原子切换通过，输出DEPLOYMENT_OK。源码哈希、数据库quick_check与原作品／世界／候选／任务保留、样例／下载／回填、其他主要入口和管理边界均通过。
- 公网补充验收：两个独立Cookie会话，安全Cookie属性及身份持久；匿名私有读取401，新空间作品／世界／历史为空；跨空间读取、备份、导出、候选、任务列表、删除、归档和任务创建404；外站Origin写入403、正式站点同源归档200；响应禁止缓存，状态接口报告最多3个模型请求。一份明确标记的临时记录在测试空间创建后删除，原用户数据不变，无真实模型调用。
- 原共享记录仍保留待领取，不自动分配给新访客。一次性恢复码位于`/opt/plotloom-cn/shared/data/studio/legacy-claim-code.txt`（0600），日志只记录路径；数据库仅保存摘要，本次没有使用恢复码。私下提供给原用户后，在其常用浏览器“我的空间 → 恢复以前的共享作品”领取。不要把恢复码写入Git、公开文档或聊天。
- 三个中文版服务active，旧duanju-agent MainPID仍1948834，日文站200；未改Nginx、systemd或其他项目。没有回滚，没有恢复旧数据库覆盖作品。
- **回滚边界改变**：本次上一版没有浏览器隔离，私有记录出现后不得直接回到该程序，否则会重新公开数据。发布器会拒绝这种不安全的自动回退并保留数据；应发布修复后的隔离版本。旧release及SQLite备份保留供维护，不能用旧SQLite覆盖新增作品。细节见`PLOTLOOM_CONCURRENCY_AND_SPACES.md`。
- 未运行浏览器预览；接口及模拟调度通过，不等于长期多人／长篇真实模型负载和完整人工交互验收。

## 2026-10-24 第一阶段（北京时间）

- 基线：task/creative-studio-cn / 2b3cf2e，加本次安全与展示清理。
- 发布目录：`/opt/plotloom-cn/releases/20261023T165735Z`，`current` 为符号链接。
- 数据：`/opt/plotloom-cn/shared/data`；独立服务用户 plotloom-cn，模型配置权限 0600。不覆盖旧版作品。
- 服务：plotloom-cn-api（8766）、plotloom-cn-web（3001）；原 duanju-agent（8765）仍运行。
- 备份：`/opt/plotloom-cn/backups/legacy-20261023T165735Z.tar.gz` 和 `nginx-20261023T165735Z.conf`。准备失败重试留下另两组完整备份，未删除。
- 专用 Node 24.22.1 位于 runtime，不替换全局 Node 20。
- Nginx 只修改中文域名 upstream 8765 → 3001；保留 HTTPS。日文站不改。
- 验证：生产构建、静态检查、6 项前端与 11 项后端测试；真实模型候选 2290 字符；旧管理/模型配置路径不可用；上线后中文和日文 HTTPS 200，三个服务 active。
- 浏览器工具首次超时，尚不宣称视觉通过。当前只是基础版本，上线不等于完整 MVP。

## 第一阶段入口回滚

以 root 执行：先将备份 `nginx-20261023T165735Z.conf` 复制到 `/etc/nginx/sites-available/jubencn.onesay.top`，执行 `nginx -t` 成功后 `systemctl reload nginx`。中文即回到保留的 8765 旧服务。新目录和 shared/data 原样保留，不用旧备份覆盖新作品。核查中日 HTTPS 及服务状态。此回滚不需要恢复数据库，也不重启日文站。

## 后续发布要求

新版本使用新 release 目录，继续链接 shared/data。切换前备份数据库（SQLite backup API）及 current 目标；完成静态、离线、真实模型与页面验收再切换。工作者必须独立运行，停止工作者后再切换版本，保留所有任务和生成结果。

## 2026-10-24 完整创作闭环发布（北京时间）

- 第一批 MVP：`/opt/plotloom-cn/releases/20261023T172132Z`，上版 `20261023T165735Z`；SQLite备份 `backups/studio-20261023T172132Z.sqlite3`。
- 窄屏导航修正：`/opt/plotloom-cn/releases/20261023T173554Z`，上版 `20261023T172132Z`；SQLite备份 `backups/studio-20261023T173554Z.sqlite3`。
- 增加 `plotloom-cn-worker` 独立服务，使用 shared/data 同一SQLite和文件锁。API服务通过受保护的systemd配置读取共享目录下只读历史快照位置。原站 writer_tasks 仅复制为 legacy-history，原件未改动。
- 发布脚本 `tools/plotloom_release.sh` 支持完整源码包与小型覆盖包，构建成功后才切换；每次保留上一release路径和数据库备份。实际启动初期短暂连接拒绝被就绪轮询捕获，最后均就绪后成功退出，没有将连接拒绝当作验收成功。
- 真实验收：`tools/plotloom_mvp_smoke.py` 两类作品各先分步采纳，再生成全部2单元（每类5步骤）；重复请求同ID，原稿保持至采纳，逐项/整稿采纳、TXT、JSON备份导入均通过。剧本347/521字符；小说297/440字符。验收作品及导入副本归档保留，原始响应证据位于服务器 `/tmp/plotloom-mvp-acceptance.json`（不含密钥）。
- 离线：Windows 52项后端/市场测试，前端6项适配；Linux17项新增测试。lint/类型及服务器webpack构建通过。
- 浏览器：剧本与小说真实创建/分步生成/采纳通过，小说自动保存后刷新保持v3与原编辑；剧本世界副本已保存。1440桌面截图已查看；390宽度检测无横向溢出，导航修正后DOM显示展开按钮。TXT下载事件等待超时，未确认按钮下载结果；接口级导出已通过。完整逐按钮和最终窄屏截图验收仍有缺口，不能宣称全部人工体验验收完成。

### MVP 程序回滚（保留数据）

停止中文版 worker/web/api，仅将 current 原子切换到 `backups/previous-<timestamp>.txt` 记录的旧release，再启动对应版本服务。回到第一阶段时不启动worker；回到MVP版本时工作者会把中断调用标记为interrupted，用户主动继续。shared/data保持原样，不直接恢复旧SQLite覆盖新作品。结构迁移仅增量，不删除旧字段或正文。只有发生确认的数据损坏才评估恢复数据库，并先完整备份当前状态。中文版入口也仍可按第一阶段Nginx备份切回保留的8765旧平台，不影响日文域名。

- 补充真实世界辅助生成：任务 a8f736d0-2eea-4cf7-b18c-18eed9732f75 返回可解析世界候选1105字符，原作品世界未自动修改，结果保留待审阅。

### 最终兼容发布

- 最终目录：`/opt/plotloom-cn/releases/20261024T013307Z`（北京时间2026-10-24 09:33启动发布），上版 `20261023T173554Z`。
- 数据库备份：`/opt/plotloom-cn/backups/studio-20261024T013307Z.sqlite3`；旧程序目标记录：`backups/previous-20261024T013307Z.txt`。
- 新增旧候选入口及迁移世界一致性校验，52项回归和前端检查通过，最终Linux生产构建通过。本次20份运行源码与线上release逐文件SHA-256完全一致（0差异）；核对不含密钥配置与线上数据。
- Nginx仍仅中文代理3001；api/web/worker三服务及原duanju-agent均active，中日HTTPS200。所有发布备份和验收数据保留。

## 2026-10-24 原创动漫海报与动画发布（北京时间）

- 运行源码基线：`09513792bcb4`。新目录 `/opt/plotloom-cn/releases/20261024T125736Z-art`，上一目录 `/opt/plotloom-cn/releases/20261024T013307Z`；本次没有部署其他分支的未提交文件。
- 发布前逐文件核对全部 agent Python、studio_main.py、main.py 及 requirements.txt 与上一版一致。仅构建并切换新版前端，重启 `plotloom-cn-web`；api、worker、原 duanju-agent 的 MainPID 部署前后分别保持 3799840／3799842／1948834，未中断生成工作者。没有修改 Nginx 或日文站。
- 只读 SQLite 在线备份：`/opt/plotloom-cn/backups/studio-20261024T125736Z-art.sqlite3`，权限 0600；旧目录记录：`backups/previous-20261024T125736Z-art.txt`。新 release 继续链接 shared/data，没有上传或覆盖本机作品及模型配置。
- 服务器 Node 24 生产构建通过；切换后回环及公网首页、原创概念页、剧本／小说新建、作品列表、世界页与状态接口正常。公网 10 张 WebP 的 SHA-256 均与本次源码素材一致，Next 图片优化接口 200；CSS 包包含新入场／淡入动画，不含旧滚动进度变量。模型就绪，旧 `/lapian` 保留 307 到 `/corpus`，旧模型配置代理 404；日文站 HTTPS 200，四个应用服务 active。
- 本轮没有创建测试作品、调用生成模型或做浏览器逐帧动画验收。
- 本次前端回滚：确认 current 仍为上述 art 版本后，将符号链接原子切回 `20261024T013307Z` 并仅重启 `plotloom-cn-web`；保留 shared/data 和备份，不恢复旧 SQLite 覆盖新作品。后端代码与上一版一致，因此本次前端回滚无需重启 api／worker。

## 2026-10-25 灵感功能：待执行发布

本次用户已授权部署，但工具环境无法读取本机 SSH 配置，直连服务器22端口也被权限拒绝，尚未检查或修改服务器，不能视为已上线。新增 `tools/deploy_plotloom.ps1` 和 `tools/plotloom_deploy_release.sh`，供用户在具有正常网络及 SSH 凭据的本机 PowerShell 执行。

在实际仓库根目录运行：

```powershell
powershell -NoProfile -File .\tools\deploy_plotloom.ps1
```

仅打包和运行本地检查、不连接服务器时，加 `-PrepareOnly`。脚本无需复制私钥或模型配置，也不修改系统代理、防火墙或证书验证设置。运行前需已安装项目 Python 虚拟环境与前端依赖，SSH 别名 `duanju-server` 及远端免交互 sudo 可用。

- 正常发布先检查 SSH、通过协作工具同步当前分支，再运行69项后端回归、12项前端适配及 lint／类型检查。只打包已提交的 Git 跟踪文件，排除本机作品、密钥、依赖和缓存；包与发布脚本上传后均校验 SHA-256。
- 远端先核对 current 实际目标、三个中文版服务的实际工作目录与用户、回环端口、专用 Node 24 和旧站进程。与预期隔离目录不符时停止，不猜测或替换其他服务配置。
- 新目录内先执行隔离数据库的接口检查与 Linux 前端构建。构建通过后等待生成队列空闲，暂时停止中文版入口，确认任务完成后停止工作者，用 SQLite backup API 备份数据库，再原子切换 current 并启动中文版 api／web／worker。
- 检查新源码哈希、原作品记录数量、数据库完整性、回环与公网主要页面、灵感接口代理、管理路径边界以及日文站。仅全部通过才输出 `DEPLOYMENT_OK`；不会调用付费模型生成验收作品，不宣称浏览器交互已验收。
- 切换期间出现错误会尝试恢复原程序目录并启动原中文版服务，保留 shared/data，不用旧数据库覆盖新作品。部署前队列忙时退出，待任务结束后重跑。新 release 和备份保留供排查。

实际发布目录、备份和上线检查结果须在脚本执行成功后补记。本节只记录准备工作。

## 2026-10-26 灵感功能发布成功

- 用户调整会话权限后，GitHub拉取、免密SSH与sudo验证通过；发布前重新确认current为`/opt/plotloom-cn/releases/20261024T125736Z-art`，三个中文版服务及旧站均active，实际监听3001／8766，专用Node24.22.1及Python3.10.12可用。
- 后续GitHub同步出现TCP超时，因此使用已核验的干净本地提交`3c88ac2848f93798c71aaf89eda1692b5900bbe7`源码包，经SCP传输并核对SHA-256。源码包`87a70907c6368e4782062cfd52bb5b281f7e35c6ad1dde413adb0d6f0d32afe5`不含本机作品或密钥。
- 首次发布在运行隔离检查前发现runner的PATH遗漏`/usr/sbin`，无法找到runuser；旧程序未切换或停止。补齐标准系统路径后重新执行，隔离后端检查、Linux lint／生产构建、队列空闲检查及SQLite备份通过。发布调用固定从`/tmp`执行，避免继承不可访问的用户目录。
- 实际目录：`/opt/plotloom-cn/releases/20261026T051419Z-inspiration-3c88ac28`；上版：`/opt/plotloom-cn/releases/20261024T125736Z-art`。数据库备份：`/opt/plotloom-cn/backups/studio-20261026T051419Z-inspiration.sqlite3`；旧目标记录：`backups/previous-20261026T051419Z-inspiration.txt`。
- 发布输出`DEPLOYMENT_OK`：源码包全部非data文件哈希一致；数据库quick_check及旧作品／世界／候选／任务数量检查通过；回环与公网首页、原创概念、作品库、世界库、剧本及小说新建页正常；灵感代理422参数校验和管理路径限制正常。中文版api／web／worker均active，旧duanju-agent PID保持1948834，日文站200。没有修改Nginx、服务配置或模型密钥；未执行回滚。
- 上述发布验收不调用付费模型，也不代表浏览器及文学质量验收；用户随后提出的类型下拉框移除、表单差异化及小说格式排查在此发布之后另行处理。

## 2026-10-26 小说／剧本区分修复及真实灵感验收

- 先完成上一轮灵感功能上线，再完成用户提出的三项修复：新建页删除创作类型下拉框，路由固定类型；小说与短剧采用不同的创作参数、题材及字数范围；规范旧mode与content_type冲突，并对两条生成路径共用类型专属提示与明显格式错误检查。设计依据及排查限制见`docs/PLOTLOOM_WRITING_MODES.md`。
- 类型修复提交`25d861119361c8a7f7847f0879c48a1e84f46060`首次发布到`/opt/plotloom-cn/releases/20261026T054059Z-inspiration-25d86111`，备份`studio-20261026T054059Z-inspiration.sqlite3`。86项后端及17项前端适配、lint／类型／本地和Linux生产构建通过，源码、数据库保留及公开页面检查通过。
- 随后的真实模型验收发现两种实际兼容问题：方案附带空story_note导致严格Plan拒收；世界规则、地点及highlights以列表／对象返回导致文本表单验证失败。模型方案现在只投影title、summary、story，附言及模型id不会存储；世界章节和亮点的结构化资料转换成可编辑文本，仍由WorkInput验证类型、长度、必填内容和世界字段白名单。人工编辑接口保持严格，未放宽作品创建字段。
- 备注兼容提交`b33a3f607a7feeddda6de3a97a8816ef854df0cc`发布到`20261026T055658Z-inspiration-b33a3f60`，备份`studio-20261026T055658Z-inspiration.sqlite3`。此版真实验证三个方案和单独AI修改通过，分析失败后保留全部方案。
- **最终线上源码：`5041031569185c901f9e2023ce5de07ac5713567`**；目录`/opt/plotloom-cn/releases/20261026T060802Z-inspiration-50410315`；上版`/opt/plotloom-cn/releases/20261026T055658Z-inspiration-b33a3f60`；SQLite备份`/opt/plotloom-cn/backups/studio-20261026T060802Z-inspiration.sqlite3`，旧目标记录`backups/previous-20261026T060802Z-inspiration.txt`。源码包SHA-256：`6f3076ce37a43342902b7beeda03da38884baa571e991a6740de4fb158aa065b`。
- 最终包来自独立已提交的修复分支，未混入同期835d699页面切换／作品库改动。修复已合并回task/creative-studio-cn，工作区同期功能也完整保留；因此主分支最终HEAD与实际运行源码不同，不能仅凭Git HEAD推断服务器版本。后续部署应重新打包希望发布的明确提交。
- 最终隔离源码93项后端／市场回归通过；合并同期主线后101项回归通过。前端未再变更，沿用类型修复17项适配通过记录；最终Linux lint、TypeScript及webpack生产构建再次通过。每次上线均校验归档源码哈希、SQLite完整性和历史记录数量、回环／公网入口、灵感代理和管理边界，均输出DEPLOYMENT_OK，未执行回滚。
- 真实验收使用同一会话`f48df5bf-1b64-4634-8f7f-919f791c6667`：生成恰好三个方案，修改第二个而另两个保持不变；修复后显式恢复失败的解析任务，成功回填题材、核心、亮点、世界规则及地点。没有自动重新付费生成前三步。最终结果位于服务器`/tmp/plotloom-writing-acceptance-5041031.json`，ok=true。
- 新建标记的小说验收作品`cc84bbe9-e965-4d19-b616-4e017d2c7cdc`，刻意提交旧mode“新建剧本”，服务端返回“小说创作”；真实正文433字符，为第一人称连续叙事。短剧验收作品`087e1947-bb25-4962-9f84-81bf1ed88ea4`，正文673字符，以“场1 修表铺 日 内”开篇并带人物动作／对白。两类任务重复提交返回相同ID，采纳前原正文为空，显式采纳后正文一致；两份验收作品均已归档。没有改写用户既有正文。
- 最终只读核查：current及RELEASE_COMMIT匹配5041031，中文版api／web／worker与旧站均active，旧duanju-agent MainPID仍1948834；小说和剧本公网入口200，日文站200。shared/data、模型配置、Nginx及systemd配置保持原样。检查未启动本机应用或浏览器；真实正文与接口通过不等于完整浏览器交互或长篇文学质量验收。

## 2026-10-26 页面切换优化与统一作品库发布

- 用户明确授权“部署吧”，随后要求继续。成功执行start，同步当前干净分支；发布前重新核对线上current实际为`20261026T060802Z-inspiration-50410315`，api／web／worker工作目录、服务用户及8766／3001端口均符合独立中文版配置。
- 本次运行源码为`488bc25ff5429c19769a9ddcd2d9fb8729304202`，包含`835d699`页面切换／统一作品库优化及已上线的灵感兼容修复。源码包SHA-256：`1ed72b87cbeb14cd85d0bd97cdacc9d59c5122e0f1bb1fd0a2d5e700d0c4c161`。包仅来自已提交Git文件，不含本机作品、运行配置或密钥。
- 实际release：`/opt/plotloom-cn/releases/20261026T062937Z-inspiration-488bc25f`；上版：`/opt/plotloom-cn/releases/20261026T060802Z-inspiration-50410315`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261026T062937Z-inspiration.sqlite3`，权限0600；旧目标记录：`backups/previous-20261026T062937Z-inspiration.txt`。
- 本机发布前93项既有后端回归及8项作品库测试通过，17项既有前端适配及3项作品库适配通过，lint／类型检查通过。Linux隔离接口检查、依赖安装、lint／类型及webpack生产构建成功；队列空闲后停中文版服务、备份SQLite、原子切current并启动新版，输出DEPLOYMENT_OK，未执行回滚。
- 源码包全部非data文件哈希、数据库quick_check及历史记录保留检查通过，回环和公网主要页面200，模型就绪，灵感代理与管理路径限制正常，日文站200。三个中文版服务active，旧duanju-agent PID仍为1948834。未改Nginx、systemd或模型配置。
- 上线后补充只读验证回环和公网`/workspace`：统一筛选／排序布局存在，顶部无新建小说／剧本按钮；已发布JS包含删除确认及摘要请求，不含编辑器代码。当前1份作品的摘要响应247字节，完整响应22353字节，进度与归档标记一致。新归档PATCH与删除DELETE对不存在的测试ID正确返回记录不存在404；没有删除或修改真实作品，也没有调用付费模型。
- 本次保留shared/data、数据库备份与旧release。程序回滚按上述MVP回滚方式，仅在确认current仍为本次release后切回`20261026T060802Z-inspiration-50410315`并重启中文版api／web／worker；不恢复旧SQLite覆盖新作品。尚未运行浏览器预览，实际浏览器切换耗时、视觉与逐按钮交互仍需另外验收。

## 2026-10-26 官方小说／剧本样例库发布

- 用户要求在网站合适位置放置官方生成的小说／剧本文档供新用户参考；本轮实现并发布独立`/samples`，提供首页导航、创作侧栏与新建页入口。包含两篇原创小说、两部原创短剧，各有完整3章／集及设定、人物、大纲、世界、阅读提示；完整清单及维护说明见`PLOTLOOM_OFFICIAL_SAMPLES.md`。
- 运行源码`b9640296702af912c5a9d6f7cb18ff13eb74ce9d`；源码包SHA-256为`d494943de012be80b8e198af3e2855bf84edc10d57f8fb4249e57d62763e9259`。包仅来自已提交Git文件，不含本机数据或密钥。首批内容由本轮AI原创整理，未调用站内付费模型，未复制用户作品。
- 实际release：`/opt/plotloom-cn/releases/20261026T073609Z-inspiration-b9640296`；上版：`/opt/plotloom-cn/releases/20261026T062937Z-inspiration-488bc25f`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261026T073609Z-inspiration.sqlite3`，权限0600；旧目标记录：`backups/previous-20261026T073609Z-inspiration.txt`。
- 发布前101项后端／市场回归、24项前端适配、lint／类型及本地webpack生产构建通过；4份样例与独立回填参数通过Python WorkInput校验，12个正文单元通过小说／剧本格式检查。Linux另行复验4项样例测试、lint／类型与生产构建；队列空闲后备份并原子切换，输出DEPLOYMENT_OK，未执行回滚。
- 回环与公网样例列表、两种筛选、4份完整阅读页、4份TXT与4个回填入口均通过；第三章／集和阅读提示存在，创建页有“我的版本”和回填提示。未知下载slug明确404，错误类型的新建入口被notFound拒绝，兼容Next流式错误的HTTP200语义。阅读／下载／带入设定没有创建作品或发起生成任务。
- 从本机再次下载4个公网TXT并逐字符对比已校验源码文档，全部一致：last-light 7411字节，receipt 7257字节，platform-seven 7689字节，rain-check 7165字节。响应带UTF-8 BOM和中文下载文件名，完整正文、设定与提示未遗漏；比对报告保存在Git忽略的`data/official-samples-live-report.json`。
- 所有归档非data源码哈希、历史记录数量、SQLite quick_check、原主要页面、灵感代理与管理边界检查通过；中文版api／web／worker均active，旧站PID1948834保持不变、日文站200。保留shared/data和旧release，未改Nginx、systemd或模型配置，未操作用户作品。没有启动本机应用或浏览器，未宣称浏览器视觉与点击交互已人工验收。
- 如需回滚程序，先确认current仍为本次release，再按上述保留数据的MVP回滚流程切回`20261026T062937Z-inspiration-488bc25f`并重启中文版服务；不使用旧SQLite覆盖此后新作品。

## 2026-10-27 热榜题材十份样例与列表精简发布

- 用户明确要求去掉官方样例顶部介绍，参考红果近期热门前十重写内容并自动部署。沿用红果来源，核实公开总榜当日更新与前十名次；未使用10月21日缓存或首页分区推算heat冒充当日总榜。样例五篇小说、五部短剧，合计30章／集，保留来源日期与题材方向，具体人物与故事独立创作。
- 主工作区初始有另一项未提交工作，独立副本成功start后开发；发布前发现三并发／浏览器空间已上线，因此合入8622c16远端与3be631ec源码。身份隔离、队列调度、旧稿恢复及回滚保护均保留，本轮未触碰用户作品和配置。
- **实际运行源码：`f06eb051e29a7f7b5110fb969fe46ff1512b7f89`**；release：`/opt/plotloom-cn/releases/20261027T043848Z-inspiration-f06eb051`；上版：`/opt/plotloom-cn/releases/20261027T041838Z-inspiration-3be631ec`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261027T043848Z-inspiration.sqlite3`，权限0600；旧目录记录：`backups/previous-20261027T043848Z-inspiration.txt`。
- 发布前GitHub拉取多次连接重置／超时，使用已提交、已核对基线的源码执行PrepareOnly；源码包SHA-256：`4ff44e7ef85ca90615007b5e51007737fb511d4562e9ccd9e16c78579963fe16`，runner：`0a7ba76cafb60000e275788581646dfb11f06ca5fa9a7d4ea0e56edd7c43dd26`。经SCP上传并核对双哈希，发布前额外确认线上仍为3be631ec后执行。随后常规GitHub HTTPS正常推送f06eb05成功，不需更改系统代理或TLS验证。
- 115项后端／市场回归、28项前端适配、lint／类型及本地生产构建通过；10份作品与回填参数通过WorkInput，30个正文单元通过类型格式检查。Linux再验5项样例测试、lint／类型与webpack构建；队列空闲、SQLite备份、原子切换与上线检查通过，输出DEPLOYMENT_OK，无回滚。
- 回环与公网列表确认移除顶部介绍、仅显示10张卡片，小说／剧本各5张；十份阅读页有第三章／集与阅读提示，十个TXT包含2026-10-27来源，十个新建回填入口正常；未知下载与错误类型拒收。旧四份不在列表，但原URL仍兼容。私有接口匿名401、空测试空间、无缓存头、管理边界、源文件哈希、数据库完整性与历史记录保留检查均通过。
- 本机对十份公网TXT与源码生成文档逐字符比较，全部一致；大小依次为8398、8036、6942、8013、6924、6754、8067、6630、6691、8265字节。一次本机逐连接复核遇TLS连接中断，后以连接池完成全部复核，没有关闭证书校验。报告在独立副本Git忽略的`data/hot-samples-live-report.json`。
- 中文版api／web／worker active，原duanju-agent PID1948834未变、日文站200；shared/data、模型凭据、恢复码和服务配置保持。没有站内付费模型调用，没有启动本机应用或浏览器，不将接口／格式检查宣称为文学质量或人工视觉交互验收。回滚只可回到仍支持私人空间的3be631ec版本，并按现有回滚保护流程保留数据。

## 2026-10-27 教程入口与创作页面精简发布

- 发布目标为 https://jubencn.onesay.top ，包含用户指定的 /studio/novels/new；源码 5263a4dc10a856678a9a52cd7b636a79a82770f0。发布前完成 GitHub 同步，核对线上 current 为 f06eb051；相对该版本的后端、测试和发布 runner 无变化。
- 源码包 SHA-256：6064baece616d49971e1ccd8c10e1b673cdfccbf993585a60283f79f82454aae；runner SHA-256：0a7ba76cafb60000e275788581646dfb11f06ca5fa9a7d4ea0e56edd7c43dd26。包取自已提交源码，不含本机运行数据和凭据。
- release：/opt/plotloom-cn/releases/20261027T052209Z-inspiration-5263a4dc；上一版：/opt/plotloom-cn/releases/20261027T043848Z-inspiration-f06eb051；数据库备份：/opt/plotloom-cn/backups/studio-20261027T052209Z-inspiration.sqlite3。发布器通过队列空闲、隔离接口、服务器 lint、5项样例测试、类型和生产构建、数据库与源码校验并输出 DEPLOYMENT_OK；中文版三个服务 active，旧站进程未变，日文站检查通过。
- 公网核实首页有教程入口、教程页200，小说和剧本新建页及作品库200且导航仅含白底返回首页。客户端没有 Python 项目虚拟环境，本次未重跑本机后端测试；此前本机28项前端适配、lint、类型和构建通过。未调用付费模型，也未启动浏览器，视觉和实际点击仍待用户验收。
- 回滚须先核对 current 仍为本次 release，再仅切回仍支持私人空间的上一版并按现有流程重启中文版服务；保留 shared/data，不使用旧数据库覆盖新作品。

## 2026-10-27 灵感解析与标签修复及前序页面调整发布

- 发布至 https://jubencn.onesay.top ，源码 c00860fa1cebd8a8cb98c65045a3f6072dc09f24，包含用户此前要求的草稿提示、作品库标题和灵感卡片修改。源码包 SHA-256：efdcf288ee92b926cbf41262e7578559452c34ab2c1bea4c38252549619beac7；runner SHA-256：0a7ba76cafb60000e275788581646dfb11f06ca5fa9a7d4ea0e56edd7c43dd26。
- release /opt/plotloom-cn/releases/20261027T055012Z-inspiration-c00860fa；上一版 /opt/plotloom-cn/releases/20261027T052209Z-inspiration-5263a4dc；SQLite 备份 /opt/plotloom-cn/backups/studio-20261027T055012Z-inspiration.sqlite3。服务端隔离检查、lint、5项样例测试及 webpack 构建通过，空闲队列后备份并切换，发布器输出 DEPLOYMENT_OK。数据库完整性与记录保留、源码哈希、公开页面与安全边界检查通过；中文三服务 active，旧站进程不变，日文站200。
- 本地42项前端测试、lint、类型和构建通过；发布后以线上代码复验20项灵感状态／标签测试通过。公网小说、剧本新建页及作品库200，发布脚本包含新进度／结果入口与逐行标签提示，旧草稿提示和作品库多余标题文案不存在。未启动浏览器或调用付费模型，不将上述检查视为真实点击／视觉验收。
- 旧版已回填且含逗号的草稿如果仍提示标签超限，应在同一浏览器打开原灵感解析结果并重新确认回填；旧版已拼接文本无法可靠推断项目边界，回填前表单保留备份。回滚须先核对 current，仅切回保留私人空间能力的上一版并保留 shared/data，不用旧 SQLite 覆盖新作品。

## 2026-10-28 常驻四步流程与人物卡片发布

- 用户明确授权部署到 https://jubencn.onesay.top 。运行源码为 `bacd11ef3be8362c423910fcc02f7934503d5290`，包含新建与编辑页常驻四步导航、四阶段预填／先保存再生成、人物卡片与关系编辑、旧文本兼容及教程更新。成功start同步并重新检查线上c00860fa及实际服务后，使用现有发布器执行。
- 源码包 `plotloom-20261027T234700Z-bacd11ef3be8.zip`，SHA-256 `4a67f702cd7add778b0bd0c4ec102fb53b1ee1873060bf2179fe8afedc996514`；runner SHA-256 `f35833b65875371282ce2deec73437c35fd922033bb32d6af36dac1f2847439d`。只打包Git已提交文件，SCP上传后校验双哈希，未上传本机作品或配置。
- release：`/opt/plotloom-cn/releases/20261027T234740Z-inspiration-bacd11ef`（北京时间10月28日07:47）；上版：`/opt/plotloom-cn/releases/20261027T055012Z-inspiration-c00860fa`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261027T234740Z-inspiration.sqlite3`，权限0600；旧目标记录：`backups/previous-20261027T234740Z-inspiration.txt`。
- 本机115项后端与53项前端检查、lint／类型通过；服务器隔离接口、16项样例／创作流程检查、lint／类型及webpack生产构建通过。队列空闲后备份并原子切换，发布器返回DEPLOYMENT_OK；源文件哈希、SQLite完整性及旧记录保留、主要页面、十份样例阅读／下载／回填、匿名401及管理边界检查通过，无回滚。
- 公网补验小说和剧本新建页均有四个流程页签、唯一当前步骤和新创建按钮；CSS有桌面80px／窄屏68px的sticky定位，已发布脚本含人物关系、角色新增／删除及年龄编辑；教程文案更新。报告 `data/workflow-deployment-live-report.json`仅在本机忽略目录。未启动浏览器，不将HTML和资源检查当作实际滚动、触屏或视觉验收。
- 部署后current与RELEASE_COMMIT匹配bacd11ef，中文api／worker／web及旧站均active，旧站PID1948834未变。没有付费模型调用或用户作品操作；shared/data、模型配置、恢复码、Nginx与systemd保持。回滚前须确认current仍为本次release，仅按既有流程切回c00860fa并重启中文版服务，保留共享数据，不恢复旧SQLite覆盖新作品。

## 2026-10-28 创作页顶部与四步导航精简发布

- 用户明确授权“部署一下”，发布目标为 https://jubencn.onesay.top 。成功 start 同步；实际运行源码 `8141b6ef6f5d0f63c3e82c75170c300afaad6917`，相对服务器原版本 `bacd11ef3be8362c423910fcc02f7934503d5290` 仅改变前端及文档，后端代码不变。Mac 使用本机既有 `onesay-server` SSH 别名，上传已提交 Git 源码包并调用包内原版发布 runner，不上传本机数据或配置。
- 源码包 SHA-256：`67ae8525923457386cdb5a029096f7ba843de8ad9b967b445103fbc34ab31b7d`；runner SHA-256：`f35833b65875371282ce2deec73437c35fd922033bb32d6af36dac1f2847439d`；上传后双校验通过。
- release：`/opt/plotloom-cn/releases/20261028T025705Z-inspiration-8141b6ef`；上一版：`/opt/plotloom-cn/releases/20261027T234740Z-inspiration-bacd11ef`；SQLite 备份：`/opt/plotloom-cn/backups/studio-20261028T025705Z-inspiration.sqlite3`（0600）；回滚目标记录：`/opt/plotloom-cn/backups/previous-20261028T025705Z-inspiration.txt`。
- 服务器隔离 API 检查、ESLint、16 项样例／四步流程测试、TypeScript 与 webpack 生产构建通过；队列空闲后备份并原子切换，发布器输出 `DEPLOYMENT_OK`。源码哈希、数据库完整性及原记录保留、样例／下载／设定回填、回环和公网主要入口、灵感与管理边界检查通过；中文 api／worker／web 均 active，旧站进程未变且日文站 200。没有重新运行本机后端测试；本次代码在实现阶段的 53 项前端适配与构建结果仍适用。
- 上线后直接读取公网剧本与小说新建页，均 200、四个页签存在、设定页仅一个灵感按钮、没有 AI 生成设定按钮，顶部标题及旧介绍已移除，紧凑样式已加载。首次额外检查读取共享样式时发生一次 TLS EOF，缓存样式后完整复核两页通过；未关闭证书校验。
- 未调用付费模型、修改模型配置或用户作品，未启动本机应用或浏览器。以上为构建和 HTTP／页面结构检查，实际视觉与点击仍待用户验收。需要回滚时先确认 current 仍为本次 release，仅切回上述支持私人空间的上一版，保留 shared/data，不用旧 SQLite 覆盖新增作品。

## 2026-10-28 截图风格正式编辑器验收及发布

- **运行源码：`6fbbedee7148bcde8ea386a17d8c440fdd30506a`**，包含e326477正式接入、原先未推送的发布记录以及页签滚动定位／标签Escape修复。GitHub Git链路临时不可达时通过官方Git数据库API发布同一tree与commit，非强制快进并读取ref核对；没有改提交身份、关闭证书校验或把凭据写文件／传服务器。
- **release：`/opt/plotloom-cn/releases/20261028T084205Z-inspiration-6fbbedee`**；previous：`/opt/plotloom-cn/releases/20261028T025705Z-inspiration-8141b6ef`；SQLite备份：`/opt/plotloom-cn/backups/studio-20261028T084205Z-inspiration.sqlite3`（0600）；回滚指针：`/opt/plotloom-cn/backups/previous-20261028T084205Z-inspiration.txt`。
- 包：`plotloom-20261028T082336Z-6fbbedee7148.zip`，SHA-256 `dcd7edd208950f05593705b03b2d1160594226cd8f2a7ce19671a113696e8299`；runner SHA-256 `af9046b41adf6136dda03fa9adaa868e4e64af0ce83db128c6883a83012c76fa`。包只含Git跟踪源码，上传后双哈希一致，不含本机运行数据、模型配置或密钥。
- 发布前68项前端、115项后端／市场／并发／隔离检查、lint／类型通过。先使用REVIEW_ONLY模式构建服务器候选，不动current；修复版候选`20261028T083522Z-inspiration-6fbbedee`完成31项Linux流程／项目／大纲／样例检查及webpack构建。通过回环专用预览和独立浏览器空间完成验收后，结束候选进程，再正常完整发布，同一源码重新构建后执行队列空闲、SQLite备份、原子切换与健康检查，输出DEPLOYMENT_OK，无回滚。
- Chrome实测两类新建及已有作品1440px桌面／390px窄屏的四步、键盘、标签上限／内部标点、人物新增删除／撤销、起承转合大纲、多个正文标题与目录、草稿及保存刷新、世界副本不改库原件、灵感回填前备份、TXT／完整JSON／Word下载。补充审计确认旧自由文本仅打开不改revision或内容、越界数字不保存、已有作品撤销重做不回退revision、窄屏灵感弹窗和控制台正常。
- 候选正式路由的小规模真实模型验收：小说正文423字符、短剧381字符，均验证保存后入队、请求键幂等、停止／继续、候选不覆盖原文、逐项采纳、第二单元保留、刷新类型与内容及空间隔离。另做一次小说灵感generate与一次analyze，真实三个方向、关闭恢复、解析回填及原草稿恢复通过；未生成整部作品、未静默重试付费请求。发布runner自身没有模型调用。报告real-report.json／inspiration-real-report.json和截图在本机Git忽略的`data/editor-handoff-qa/`。
- 发布后直接公网HTTPS复跑两类完整手动流程和补充审计，`manual-report.json`及`audit-report.json`均ok，无页面脚本／控制台错误、无横向溢出；使用本轮创建的独立QA作品，未操作他人内容。源文件SHA、数据库quick_check与原记录保留、十份样例全文／下载／回填、匿名401和管理边界通过；current及RELEASE_COMMIT一致，中文三服务和旧站active、旧PID1948834未变、日文站200。模型配置指纹与发布前一致，Nginx／systemd／恢复码保持。
- 临时API、候选Web及SSH转发已关闭，验收资料留在忽略目录。无已知阻断问题；Word仍为兼容HTML `.doc`，不是原生`.docx`。若需程序回滚，先确认current仍为本次release，只切回上述8141b6ef兼容版本并重启中文版三服务；保持shared/data，禁止用旧SQLite覆盖新增作品。

### 2026-11-04 台湾独立创作系统
- 已部署源码1cda21e56c40deb11b6332ba7f09ccf552b259b1至 /opt/plotloom-cn/releases/20261103T155926Z-inspiration-1cda21e5；前版 /opt/plotloom-cn/releases/20261103T070754Z-inspiration-f994b077；数据库备份 /opt/plotloom-cn/backups/studio-20261103T155926Z-inspiration.sqlite3。服务器178后端、88前端及构建通过，五语台湾首页／样例／下载和数据保留检查通过，DEPLOYMENT_OK。未调用模型；实际浏览器交互及文学质量未验收。
- 若已产生台湾市场作品，旧版不支持该市场，应使用兼容修复版本并保留shared/data，不以旧数据库覆盖新作品。

### 2026-11-04 会员制度与 Google Pay 占位发布

- 用户明确要求部署；最终源码 `172d36f158b5c02d8d4b1ca6846cc087eb0ab666`，release `/opt/plotloom-cn/releases/20261104T100036Z-inspiration-172d36f1`，previous `/opt/plotloom-cn/releases/20261103T155926Z-inspiration-1cda21e5`；SQLite备份 `/opt/plotloom-cn/backups/studio-20261104T100036Z-inspiration.sqlite3`（0600）。源码包 SHA256 `9ace2c1529abb7a2357ad6bd71a936259eabcb7e0da87665babe603450afa79f`，runner SHA256 `931d09c55171f88ac06b95e0d48d9f65848fbd79ddad0be095fef009acc37000`；上传后哈希核验。日志 `/tmp/plotloom-20261104-gpay-retry.log`。
- 首次源码3581611发布在会员迁移后核验阶段因服务账号不能读取 root:0600 备份失败；自动回滚至1cda21e，数据库未用备份覆盖，迁移已写2个永久会员。首次备份 `studio-20261104T093508Z-inspiration.sqlite3`；比对原有八表全部记录一致。修复 runner 为服务账号负责迁移、root 只读核对备份，GitHub连接偶发断开，经短时SSH复用正常同步172d36f后重试。
- 最终服务器185项后端、90项前端、lint／类型／webpack构建通过，空闲队列、备份、原子切换及源码／公开页／样例／管理边界通过，`DEPLOYMENT_OK`。独立核验数据库 quick_check 正常、八表记录与最终备份逐行一致、备份中2个账号均有永久 VIP，当前永久记录共2；三个专用服务及旧站 active。未调用模型、支付或邮件，没有通过本机应用／浏览器做视觉交互验收。
- 公网 Google Pay 标识200且与发布源码一致；其SVG内容与Google官方原文件除CRLF→LF行尾外一致。访客会话200，支付选项返回 google_pay、available=false、月年价格及币种均空，访客 checkout 401；登录后 checkout 保持503由隔离回归验证。该标识不是付款按钮，支付商户、价格及真实扣款均未接入；新账号试用到期后暂无法购买。
- 会员迁移已写入 shared/data；回滚仅在确认 current 和兼容性后切换程序并保留现有数据库，不能用旧备份覆盖新账号、作品或永久权益。旧1cda21e不执行会员限制，回滚会暂停会员制度，应优先使用兼容修复版本。


### 2026-11-28 免登录体验与新模型正式部署

- 目标 https://jubencn.onesay.top 。运行提交70e93807e595d5661596eb3af0c45d3ee5ffa18b，release `/opt/plotloom-cn/releases/20261128T113311Z-inspiration-70e93807`，previous `/opt/plotloom-cn/releases/20261104T100036Z-inspiration-172d36f1`；SQLite备份 `/opt/plotloom-cn/backups/studio-20261128T113311Z-inspiration.sqlite3`（0600），日志 `/tmp/plotloom-guest-20261128-prebuilt-final-publish.log`。
- 完整源码ZIP SHA256 `19fe0a097eb4fc5760b47cdf8020e8c31bc66f80f8666543e6d39c248394809f`，Linux预构建 `b2e4263af9f528e32b38d33a340cd5f5ff0c3ac15642189af1bec3b203bae5df`，runner `6efb6f3690d1c97644500b9748cb4dfb196535f4f6fd1640c5518fdb6e606dd0`。本机Linux构建基于353092a；至70e93807仅改发布检查/记录，前端完整Git树与产物源文件SHA相同，元信息保留原构建提交。差异重建后源码及产物整包哈希一致。
- 本机127前端/lint/webpack、11项产物安全/4项VIP截止回归通过；服务器188后端、公网页面/样例/下载/私有空间和管理边界、源文件与备份/账号/原永久权益检查通过，DEPLOYMENT_OK，最终发布28.797秒。所有安装与构建移到本机，生产使用MemoryMax512MiB/MemoryHigh384MiB的临时发布单元，仅导入预构建并复用相同锁文件的旧依赖。
- **不得清理previous的node_modules或previous目录**：新release的node_modules链接该已验证依赖；旧源码同时是回滚基础。将来依赖升级须在独立Linux构建环境准备完整运行依赖，不在生产重新npm ci。
- 最终私有审计 `/opt/plotloom-cn/backups/guest-20261128-live-audit.json` ok：原十表与备份全行相同22/15/50/0/18/34/3/0/2/2，SQLite正常、模型/登录配置哈希保持且密钥0600；其他33个原服务MainPID全部保持，旧站1948834未变。新API/worker/web PID2505868/2505869/2505870均active。
- 公网两访客无需登录的独立空间、跨空间404/跨站403/旧空间409/无Cookie401通过；仅一次原创小说生成476字符、采纳/读回/备份完成，精确删除本轮QA作品和任务，访客空空间保留。朋友审稿未合入，无浏览器视觉或长篇质量验收。
- 首次原流程在生产npm ci触发global OOM退出137，恢复后实核仍15GiB可用，非磁盘满；旧版未切换。轻量首轮因过时的“所有现有账号永久VIP”断言回滚，未覆盖数据；修正为尊重首次迁移截止及保留原权益后最终成功。没有重启整机、修改Nginx/systemd永久配置或其他项目。
- 如需回滚，先确认current与备份情况，仅切回上述172d36f1并重启Plotloom三服务，保留shared/data，不能用旧数据库覆盖新作品。回滚会恢复原登录/会员限制，访客稿件仍留原独立空间，后续用兼容修复版本恢复访问。


### 2026-11-28 首页精简与新版官方教程

- 已发布运行提交2b5e6d0d4a175251f33fce69a8117ebe05a68667至 `/opt/plotloom-cn/releases/20261128T120835Z-inspiration-2b5e6d0d`，previous `/opt/plotloom-cn/releases/20261128T113311Z-inspiration-70e93807`；备份 `/opt/plotloom-cn/backups/studio-20261128T120835Z-inspiration.sqlite3`（0600），日志 `/tmp/plotloom-tutorial-20261128-publish.log`。
- 首页移除说明文字和页头创作空间标签；/tutorial分别覆盖小说、剧本的五页流程与共通的生成/保存/停止继续/备份恢复，五种界面语言齐全。后端源码树与上一版完全一致，没有改模型或隔离策略。
- 本机Linux127前端/lint/类型/webpack及五语React SSR通过；服务器188后端、源码/预构建哈希、备份/空闲队列/切换、页面/样例/下载/私有边界/账号原权益验证通过，DEPLOYMENT_OK，29.078秒。生产继续只导入预构建，发布单元MemoryMax512MiB/MemoryHigh384MiB，不安装或编译。
- 源码ZIP SHA256 `1863011f4418fa26559adb34b74f72d9960078ad13f3eea543a701d1416e7d98`；Linux预构建 `c2d4da53c13d6e50d434293207131af4f72a6ba649ca37c787c285f3d3851c60`；runner `6efb6f3690d1c97644500b9748cb4dfb196535f4f6fd1640c5518fdb6e606dd0`。为慢速传输仅发送源码差异和约3MB产物，完整源码与产物SHA校验保持。
- 公网五语首页/教程10页200、删除文字无可见残留、两类各五步和目录/创作链接正确，英/阿无中文残留。backups/tutorial-20261128-live-audit.json为ok：十表原记录全行保持22/15/50/0/18/34/3/0/2/2，私有配置SHA/0600保持，其他33服务PID均不变，旧站1948834保持，专用三服务active。没有模型调用、用户作品修改或浏览器人工视觉验收。
- 必须保留previous70e93807及其依赖来源172d36f1：新node_modules通过链接复用原依赖。回滚仅切程序回70e93807并重启本项目三服务，保留shared/data，不恢复旧数据库覆盖新作品。

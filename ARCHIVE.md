# 掼蛋小程序 · 第一期交付归档

任务 GCI-2。本仓库只做**交付物归档**，源码以原始压缩包整包保存、逐字节未改动；
运行/测试请解压对应 zip 后按包内 README/RULES.md 操作。

## 范围
第一期：浏览器可玩的**人机 + 复盘 + 规则点评**；不含联机、小程序壳、支付、公开上架、大模型讲解。

## 交付包（原始产物，整包）

| 文件 | 大小 | SHA-256 | 内容 |
| --- | --- | --- | --- |
| `packages/guandan-engine.zip` | 20135 | `1e813b6729df0b5043ac35903f9773b1eb4dd059c92ce012694a214b5e5e8909` | 阶段0/1 基线：规则引擎 + 24 条牌例 |
| `packages/guandan-stage2-3.zip` | 39067 | `726704c6c3276e4bb8944cc3e7f7c225cd6550e406e260d4090f775b336777b0` | 阶段2/3：三档人机 + 浏览器牌桌，37 条测试 |
| `packages/guandan-replay.zip` | 47193 | `7007c770e012580cf7cd362701c09947cfc4375c8c10e1a09d84784b6ff88f5b` | 阶段4/5：逐步复盘 + 规则点评，42 条测试 |
| `packages/guandan-gci9.zip` | 113085 | `82b20a68043ff33166d2a2645e920be51f205bac3f733c90844811ba69728b5f` | 第一期收口：终局下载复盘文件 + 上传文件复盘（47 条测试） |
| `packages/guandan-gci9-n01.zip` | 115978 | `abc91d8408e0cd6c58e33c655fcc77ec0e8ef0b05020bf0ab0b761dc001d1fa0` | N-01 修复补丁包：完整性字段必填 + E-02（51 条测试） |
| `packages/guandan-gci9-d01.zip` | 117766 | `b31770e7e19e0e9882ccb2481c1ba82e1b8fd687a72318ebfa623a0eb83d5146` | D-01 根路径修复补丁包：/ → 302 /web/index.html，52 条测试 |
| `packages/guandan-gci10.zip` | 121178 | `98f46869f9efc777ef1f929febed7d75fa7d5692c914f1cc8a24517f3121dc38` | GCI-10 修复补丁包（当前最终版）：新的一局换新种子，57 条测试 |

## 文档

| 文件 | 大小 | SHA-256 | 内容 |
| --- | --- | --- | --- |
| `docs/可行性分析.md` | 9325 | `7e7832c6aa44f869129b5be3b9d297a7fcf71732b999224c53b2da1c1de32572` | 可行性分析与分期范围 |
| `docs/RULES.md` | 6615 | `173f859ffc15a9fe44f1d63c5d6d64610dd7934b3396392eea3276d7d26e24fe` | 6 条锁定口径（引擎唯一口径来源） |
| `docs/GCI-7-验收用例设计.md` | 13448 | `66f4b14dd3362817cda049fa2d59b7412ac7275b45f3c3ba8a1114f16e7bafe2` | 43 条验收用例设计 |
| `docs/GCI-8-合规复核.md` | 19613 | `67d415345bdbd78c0dc11c1dd5cf1093d13fd14fad5edd0621c1a2c5b4f2af74` | 规则原文复核 + 合规清单 |
| `docs/REVIEW_SAMPLE.md` | 24942 | `8bf74d8eec6796ded1dc53aa23927f14da689e8488f775fe4f8e8d33c1170422` | 复盘/点评可读样例 |
| `docs/stage2-3-验证结果.txt` | 2992 | `696df219d358cda9499a0f38d8bcc1855304141cd1d9ad416e9d67c133eb2943` | npm test 与三档整场冒烟输出 |
| `docs/GCI-7-验收报告-最终收口.md` | 14319 | `cdcef59f486074155108607ae75f8812d371dbb17280c590b5cd4f77f85c72ea` | GCI-7 验收报告最终收口版 |
| `docs/verify-ui08.mjs` | 21556 | `92d94ecf9c70a73570accec3ad6422395dd7858ce8a03868b93f138b00bfc4e8` | QA 独立 UI-08 复验脚本（22 项，未改一字） |
| `docs/n01-results.txt` | 20197 | `67ead3e7e2a39c592b43f99445ac232b1111e03a2403fe182089f03a32bb8300` | N-01 修复完整测试输出与复现命令 |
| `docs/n01-changes.diff` | 5065 | `ec4f915ff7e25f2aeccbe28323fd796147f902e66cb1e5820ec934bce0ba7d97` | N-01 修复两处改动精确 diff |
| `docs/gci9-results.txt` | 13432 | `d9d28e8aa39cab6308de859c795a3738a6fc0206c2562ec0b33d481d536fb1ee` | GCI-9 完整测试输出与复现命令 |
| `docs/d01-results.txt` | 17021 | `4761bdd4100088146f94bf67b1213b7da7dc6f3693b1c75c759e0b94953775d8` | D-01 修复完整测试输出与复现命令 |
| `docs/d01-changes.diff` | 1308 | `c233857185f0f3e73570e090246a3188366d67a4fb62ebe5146ae69d466e6d97` | D-01 修复 serve.js 精确 diff |
| `docs/gci10-results.txt` | 25498 | `14627b19e6e56b208ca0716a6d5ee56eeaeded64bc4a07428d8e59bee8434eb5` | GCI-10 完整测试输出（57/57、42/42、22/22）与复现命令 |
| `docs/gci10-changes.diff` | 9967 | `bc5a7aac064331c17bc13321d6ba7d5a981dbf547bc663f8de41b74a40babef7` | GCI-10 改动精确 diff（web/app.js + 新增测试） |

## 演进关系（口径零回退）
- `guandan-engine.zip`：阶段0/1 基线，24 条牌例测试全绿。
- `guandan-stage2-3.zip`：在基线上追加三档人机与浏览器牌桌，37 条测试；normal 档逐值复刻基线（8副/758决策/987事件），规则引擎 4 个文件与 RULES.md 逐字节未改。
- `guandan-replay.zip`：消费 `GuandanMatch.events` 做逐步复盘与规则点评，42 条测试；引擎 5 个文件与 24 条基线保持字节不变。
- `guandan-gci9.zip`：客户裁决后补「终局下载复盘文件 → 上传文件复盘」两入口，47 条测试；仅新增/改动 web 层与测试，规则代码与 24 条基线仍字节不变。
- `guandan-gci9-n01.zip`：修 N-01（完整性字段改为必填并先校验存在性）与 E-02（失败时清空陈旧面板），相对 GCI-9 仅 3 个文件变化、其余 41 个逐字节不变；51 条测试。
- `guandan-gci9-d01.zip`：修 D-01 根路径（`/`、`/web`、`/web/` 一律 302 跳 `/web/index.html`，不再内部改写），相对 N-01 仅 `serve.js` 与新增 `test/serve-root.test.js` 变化、其余 43 个逐字节不变；52 条测试。
- `guandan-gci10.zip`：**当前最终版**，修 GCI-10「新的一局重复手牌」：按钮路径生成新种子（`crypto.getRandomValues`，兜底 `Math.random`，1..2147483646 且必与当前局不同）并写回种子输入框与复盘文件 `seed`；手动改输入框则下一次严格按该种子发牌（标记一次性）；初始化仍读输入框当前值，seed=1 断言不受影响。相对 D-01 仅 `web/app.js` 改动与新增 `test/gci10-newgame.test.js`（5 条）、其余 44 个逐字节不变；57 条测试。确定性基座（`makeRng` → `shuffle`）未动。

## 待裁决（不阻塞归档，影响文档标注与上线前对齐）
GCI-8 复核发现 6 条口径中 2 条与 2022《竞技掼蛋竞赛规则（试行）》原文有出入：
口径3「过 A 必须双上游」、口径5「首副持红心级牌者先出」。两条均不改开发基线、无需返工，
但需客户裁决文档标注；若口径变更，须同步更新牌例基线与 GCI-7 用例。详见 `docs/GCI-8-合规复核.md`。

## 验收（第一期内部验收已收口）
- GCI-7 第一轮 43 条用例：39 PASS · 3 PASS\* · 1 PARTIAL · 0 FAIL；三包回归 24/24、37/37、42/42，独立跨包 E2E 14/14，出口判定「通过」。
- 客户裁决：不做单页一键闭环，改为「终局下载复盘文件 → 上传文件复盘」；GCI-9 实现两入口，UI-08 由 P0 硬性条件改列口径变更 / 非阻断登记。
- QA 独立复验 UI-08：修复前 21/22（N-01 P1），按项目经理裁定 (a) 修复后 `verify-ui08.mjs` **22/22 PASS, 0 FAIL**；C-15/C-16 绕过被拒、14 类篡改仍 14/14 被拒且面板隐藏、REG 门禁 11/11 与 18/18、EXIT-06 范围未扩。
- 项目经理复核：解压实跑 `npm test` 51/51、`replay` 42/42，并逐字复跑 QA 的 `verify-ui08.mjs` 22/22；补丁包相对 GCI-9 仅 `test/n01.test.js` 新增、`web/app.js` 与 `web/replay-file.js` 改动，其余 41 文件字节不变。
- **GCI-7 出口判定：通过（第一期内部验收）**；UI-08 转「通过」，D-02 / N-01 / E-02 均已收口。
- D-01 真机渲染：客户实测发现根地址 `/` 只内部改写导致 `/styles.css`、`/app.js` 404（页面无样式、控件失效）；已修为 302 跳转，`/web/index.html`、`/web/styles.css`、`/web/app.js` 等全部 200 且 MIME 正确。项目经理独立实跑 `npm test` 52/52、`replay` 42/42、独立端口 302 与资源核验，并逐字复跑 QA 的 `verify-ui08.mjs` 22/22（REG 基线仅推进 `serve.js`、脚本未改一字）。
- **REG 门禁口径**：`serve.js` 保留在 `verify-ui08.mjs` 的禁止改动清单内，不削弱门禁；本轮授权改动通过把 REG 基线推进到本归档包解决。后续复验须以 `main` 当前归档包为基线，否则 REG-01 会误报。
- **GCI-7 出口判定仍为「通过（第一期内部验收）」**；D-01 代码层已收口，浏览器实际交互手感仍待客户点一遍确认。
- GCI-10（客户试玩反馈 2026-12-14：点「新的一局」手牌与上一局完全一样）：项目经理独立核收通过——zip SHA-256 与会话产物一致；相对 D-01 逐字节比对仅 `web/app.js` 改动 + 新增 `test/gci10-newgame.test.js`、其余 44 文件不变；解压实跑 `npm test` **57/57**、`replay` **42/42**、逐字复跑 `verify-ui08.mjs` **22/22 PASS, 0 FAIL**（REG 基线按既定口径推进到 D-01 归档包，脚本未改一字；用旧 stage2-3 基线时 REG-01 对 `serve.js` 误报 1 项，属基线未刷新，非产品缺陷）。禁改清单全部未动，确定性基座保持。
- 仍挂起（不阻塞关期）：D-03 `chooseCombo` 的 `rng = Math.random` 默认值、口径 3/5 裁决、合规边界、第二期单页一键闭环；GCI-11 复盘「牌局 + 文字」同屏、GCI-12 牌桌交互打磨已登记待排。

来源：HiFox 任务 GCI-2 会话产物；归档分支 `hifox-agent/xiang-mu-jing-li/GCI-2`。

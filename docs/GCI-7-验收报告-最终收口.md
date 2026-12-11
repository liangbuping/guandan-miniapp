# GCI-7 第一期回归测试与整局验收报告（最终收口版）

- 任务：[GCI-7 回归测试与整局验收](mention://task/d8ec0568-3e4c-406a-96c2-8af9a2548b91)｜执行：软件测试（工程1队）
- 版本：**最终收口版，2026-12-11**，取代 2026-12-10 首版（首版全文结论保留，本版增补 GCI-9 / UI-08 补验）
- 客户裁决口径：第一期不做单页一键闭环，改为「打完手动下载复盘文件 → 上传文件复盘」；GCI-9 实现两个入口
- **GCI-7 出口判定：维持「通过（第一期内部验收）」**（按项目经理既定口径，不因本轮改判）
- **UI-08 补验结论：有条件通过**（主流程全绿，1 项 P1 非阻断加固缺口，见第四节）

## 一、最终收口结论

| 轮次 | 范围 | 结果 |
| --- | --- | --- |
| 第一轮（12-10） | 43 条全量验收用例 | 39 PASS · 3 PASS\* · 1 PARTIAL · **0 FAIL**；出口判定「通过」 |
| 第二轮（12-11，本轮） | **仅 UI-08 补验**（客户裁决后的下载/上传口径），不重跑 43 条 | 独立脚本 **21/22 PASS，1 FAIL**（FAIL 为新增发现的校验缺口）；REG 门禁、范围、47/47、42/42 全绿 |

两轮合计：规则口径零回退、三档整局、事件契约、逐步回放与终局摊牌、点评四要素/两视角/可复现、确定性基座、下载→上传闭环均已验证。**挂起项不变、不扩范围、不改规则代码。**

## 二、第一轮全量回归（结论摘要，详见 12-10 首版）

- 三包回归：engine **24/24**、stage2-3 **37/37**、replay **42/42**，0 fail / 0 skipped。
- REG 门禁：规则代码 + RULES.md + 24 条牌例三包逐字节一致（SHA-256 已列首版）；37/42 为新增测试、非口径变更。
- 独立跨包 E2E **14/14 PASS**；三档 3×4 seed = **12/12** 打完整场、6384 手出牌非法压制 0；确定性 6/6 组合两次一致；点评 519 条四要素/两视角/可复现、43/43 可按 seq 跳帧。
- 43 条用例中 UI-08 原列 P0「界面一键进入复盘/点评」因客户裁决改为**口径变更 / 非阻断登记**（D-02），本轮由 GCI-9 以「下载文件 + 上传复盘」实现并补验。

## 三、本轮 GCI-9 / UI-08 独立复验（不复用开发方断言）

**取用**：`hifox attachment download` 三个会话附件 —— `01a26316-215a-7980-b24a-79ebcfc91b61`（`guandan-gci9.zip`，43 文件，SHA-256 `82b20a68043ff33166d2a2645e920be51f205bac3f733c90844811ba69728b5f`）、`01a26316-21e0-760f-8281-83139d74c33f`（`gci9-results.txt`）、`01a26316-229f-7cec-b8e5-f32729e3b4d2`（样例 `guandan-replay-20261210-normal.json`，直接作为上传对象）。
**归档基线**：`main@4afa4a4`。本 run `hifox repo checkout` 再次返回 `repo_outside_run_scope: no repositories are authorized for this run`；按指示直接用附件、不绕过 CLI，并用干净重下的 replay 包作逐字节比对基准。

### 3.1 下载侧（样例文件独立校验）

| 检查 | 结果 |
| --- | --- |
| 顶层字段 | `format=guandan-replay-file`、`formatVersion=1`、`eventCount=987`、`eventsChecksum=29e3f3eb`、`checksumAlgorithm=fnv1a32-json`、`source` 含 `guandan-stage2-3@0.3.0` / `guandan-replay@0.1.0`、`seed=20261210`、`difficulty=normal`、`roundCount=8`、`finalLevels=[14,2]`、`dealerTeam=0`，全部符合 |
| 校验和独立重算 | 自实现 FNV-1a 32 作用于 `JSON.stringify(events)`（92432 字符）= **29e3f3eb**，与声明一致 |
| events 完整性 | 987 条、seq 0..986 连续、11 种事件类型全部在白名单内 |
| 分副收口 | 8/8 副各以唯一 `deal` 开头 + 唯一 `roundEnd` 结尾；每副 `deal.order` 108 张不重不漏；末事件为第 8 副 `roundEnd`、`passedA=true`、名次 `0>2>3>1` |
| 与原始动作日志一致 | 样例 / 归档 engine 基线 `playMatch` / 归档 stage2-3 基线 `playMatch` / GCI-9 `TableController` 独立驾驶，**四方 events 逐字节一致** |
| 下载入口本身 | `buildReplayFile` 产出可回环解析，events 原样引用、校验和 `29e3f3eb`、下载→上传回环一致 |

### 3.2 上传侧（合法文件回放与可复现）

| 检查 | 结果 |
| --- | --- |
| 上传校验 | `parseReplayFile` 通过，`eventCount=987`、`checksum=29e3f3eb`、deal 8 / roundEnd 8 / play 351 |
| 逐步回放 | 8 副；第 1 副 127 帧 = 127 事件、15 圈；`next/prev/jumpToTrick/atSeq` 均可用 |
| 终局摊牌 | 用 `deal.order` 按 `i % 4` 还原四家起手各 27 张、逢人配 2 张、未出炸弹标注齐备，与 `roundEnd.hands` 明确区分（**未误用**） |
| 点评可复现 | `generateReview` 全场 182 条，两次生成逐字节一致；`renderReviewMarkdown` 两次一致；第 1/2 副 Markdown 不同，两视角与差别六项结构齐备 |
| UI 接线与导航 | 下载 / 终局下载 / 上传并复盘三个入口已绑定；初始面板隐藏；合法载入后面板打开、逐步帧与点评渲染；上一步 / 下一步 / 跳圈 / 摊开四家 / 切副 / 切点评副 / 关闭全部生效 |

### 3.3 上传侧（篡改 / 非法拒绝）

自写 14 类显式用例（非法 JSON、format、formatVersion、来源包、eventCount 不符、校验和篡改、算法字段不符、events 内容被改、seq 断裂、未知事件类型、deal.order 不足 108、roundEnd 名次残缺、缺 events、顶层为数组）：**14/14 被拒，14/14 复盘面板保持隐藏**。

**但发现 1 项绕过（见第四节 N-01）**：删除 `eventsChecksum` 字段后篡改 events，文件被接受且面板打开。

### 3.4 回归门禁与范围

| 检查 | 结果 |
| --- | --- |
| 禁止改动文件 | `engine/*`(5)、`RULES.md`、24 条牌例基线 `test/combos.test.js`/`test/match.test.js`、`web/controller.js`、`serve.js`、`demo.js` —— **11/11 逐字节不变** |
| `replay/` 副本 | 对干净基线 **18/18 逐字节不变**（首轮比较曾显示 1 处 DIFF，经复核系我上一轮 `node demo.js 99` 改写了本地 REVIEW_SAMPLE.md，非 GCI-9 缺陷） |
| 测试不回退 | `npm test` **47/47**、`(cd replay && npm test)` **42/42**，0 fail / 0 skipped |
| 三档冒烟 | `node demo.js` 未改动，普通档仍 8 副 / 758 决策 / 987 事件 |
| 静态服务 | 前台单进程冒烟：`/web/index.html`、`/web/app.js`、`/web/replay-file.js`、`/replay/src/*.js`、`/replay/engine/game.js`、`/sample/*.json` 共 8 个资源 200；`.js`→`text/javascript`、`.json`→`application/json`、`.html`→`text/html`；404 与路径穿越拦截正常 |
| 范围未扩 | 新增/改动文件无联机、小程序壳、支付、大模型讲解痕迹；EXIT-06 通过 |

独立脚本：`verify-ui08.mjs`（22 项检查，本轮 RESULT **21/22 PASS, 1 FAIL**）。

## 四、UI-08 复验结论与缺陷清单

### 结论：**有条件通过**

客户裁决后的 UI-08 口径（「终局下载复盘文件 → 上传文件复盘」）**已完整实现且主流程全部验证通过**：下载文件合法性与原始日志一致、上传可逐步回放/跳圈/摊牌、点评可复现、篡改与非法文件被拒且不打开面板（14/14）、REG 门禁与范围全绿。唯一未通过项是独立发现的校验加固缺口 N-01，**P1 非阻断**，不影响客户实际使用路径（下载入口产出的文件始终带校验和，客户是「自己下载→自己上传」），不涉及规则代码、不扩范围、无服务端/鉴权边界。

**条件（二选一，由项目经理裁定）**：
- (a) 收口前补一行修复（把完整性字段改为必填），复验 UI-08 后转「通过」；或
- (b) 书面接受为「第一期非阻断加固项」，随第二期处理，**出口判定维持「通过」、可归档关期**。

两者都不改判 GCI-7 出口判定。

### 缺陷清单

| ID | 等级 | 状态 | 内容 | 建议 |
| --- | --- | --- | --- | --- |
| **N-01** | **P1 非阻断** | **新增·待裁定** | `web/replay-file.js` 的 `parseReplayFile` 用 `data.eventsChecksum !== undefined` / `data.eventCount !== undefined` 保护校验，**字段缺失即跳过完整性校验**；`validateEvents` 只做结构校验（seq 连续、类型白名单、deal 108 张、play 结构、roundEnd 名次长度 4），不校验名次取值合法性、出牌与实际手牌守恒。因此「删除 `eventsChecksum` + 篡改 events」的文件被接受并打开复盘面板（2/2 复现），可显示伪造名次。违反「篡改/非法文件被拒且不打开复盘面板」口径。 | 把 `formatVersion=1` 的 `eventCount` / `eventsChecksum` / `checksumAlgorithm` 改为**必填并先校验存在性**（缺失即拒绝）；可选再校验 `roundEnd.ranking` 为 0..3 的排列、`play.cards` 在当副起手牌内。纯校验层改动，不碰 `engine/`。 |
| E-02 | P2 观察 | 记录 | 面板已打开时上传被篡改文件：文件被拒（状态栏显示「校验失败」），但先前合法载入的陈旧面板未关闭。 | UX 提示可更清晰（失败时清空或明确标注陈旧会话）；不记为缺陷。 |
| D-02 | — | **已收口** | 原「界面无一键进入复盘/点评入口」：客户裁决改为下载/上传口径，GCI-9 已实现并本轮补验通过。 | 关闭该登记。 |
| D-01 | P1 | **仍挂起** | 真机浏览器渲染未执行（无头 Edge 转交已运行实例）。静态服务、MIME、模拟 DOM 全通过。 | 按此前清单挂起，人工 `node serve.js` 打开 `http://localhost:8080` 确认；不在本轮范围。 |
| D-03 | P2 | **仍挂起** | `chooseCombo` 保留 `rng = Math.random` 默认参数（当前所有调用点均注入 `m.rng`，确定性成立）。 | 建议改为必填；残留风险，不阻断。 |

**N-01 精确复现**（包根目录）：
```
# 删除 eventsChecksum 后改一条事件 → 被接受、面板打开
node --input-type=module -e "
import { readFileSync } from 'node:fs';
import { parseReplayFile, buildReplaySession } from './web/replay-file.js';
const t = readFileSync('./sample/guandan-replay-20261210-normal.json','utf8');
const d = JSON.parse(t); delete d.eventsChecksum; d.events[10].left = 99;
const p = parseReplayFile(JSON.stringify(d)); buildReplaySession(p.events);
console.log('BUG: 删校验字段 + 篡改 → 被接受');"
```
更强变体：删除 `eventsChecksum`/`eventCount`/`checksumAlgorithm` 三个字段并反转某副 `roundEnd.ranking`，复盘面板会显示被伪造的名次。

## 五、出口判定（最终）

**GCI-7：通过（第一期内部验收）** —— 按项目经理既定口径维持不变。

- 第一轮 43 条用例 0 FAIL；第二轮 UI-08 补验主流程 21/22 通过，唯一 FAIL 为 P1 非阻断校验加固缺口 N-01。
- REG 门禁（规则代码 / RULES.md / 24 条基线 / controller.js / serve.js / demo.js / replay 副本）全绿；47/47、42/42 不回退；范围未扩。
- UI-08 按客户裁决记为「口径变更 / 非阻断登记」，本轮已补验；N-01 按第四节二选一裁定后即可归档关期。
- 无 P0 缺陷；挂起项按此前清单不阻塞。

## 六、挂起项（仍挂起，不在本轮范围）

1. 口径 3（过 A）/ 口径 5（首副先出）偏差待客户裁决 —— 按 ENTRY-03 不阻塞第一期内部验收；裁决改动口径才同步更新 24 条基线与用例。
2. 阶段 0/1 准入结论（GCI-8 建议「有条件通过」；测试侧实测 24/24 全绿、结论「可准入」）。
3. 合规边界（微信类目 / 资质 / 软著 / 版号）公司侧办理，不进开发工期。
4. D-01 真机渲染、D-03 `Math.random` 默认值。
5. 第二期范围（好友房 / 重连托管 / 小程序壳 / 大模型讲解 / **单页一键闭环**）未出现，EXIT-06 通过。

## 七、seed 清单

| 用途 | seed | 难度 | 结果 |
| --- | --- | --- | --- |
| 归档基线 / normal 复刻 | 20261210 | normal | 8 副 / 758 决策 / 987 事件（样例复盘文件来源） |
| 换种子整场 | 99 | normal | 13 副 / 1199 决策 / 1575 事件 |
| 第一轮三档整场 | 1, 7, 99, 20261210 | easy/normal/hard | 12/12 打完 |
| 第一轮确定性 | 7, 99 | 三档 | 6/6 两次一致 |
| 第一轮跨包 E2E | 99 | hard | 16 副 / 1997 事件 / 519 条点评 |
| 本轮样例上传 | 20261210 | normal | 987 事件 / 8 副 / 182 条点评 / 第 1 副 127 帧 15 圈 |
| 本轮下载入口冒烟 | 1 | normal | 合法文件产出、校验和一致 |
| 可选复现 | 99 | hard | `node demo-replay-file.js 99 hard` |

## 八、复现命令

```bash
# 取用（本 run 用附件；已授权 run 可 checkout）
hifox attachment download 01a26316-215a-7980-b24a-79ebcfc91b61 -o ./artifacts
hifox attachment download 01a26316-21e0-760f-8281-83139d74c33f -o ./artifacts
hifox attachment download 01a26316-229f-7cec-b8e5-f32729e3b4d2  -o ./artifacts
unzip artifacts/guandan-gci9-*.zip -d pkg

# 回归门禁
(cd pkg && npm test)                 # 47/47
(cd pkg/replay && npm test)         # 42/42
(cd pkg && node demo.js)            # 三档整场，normal 仍 8/758/987
(cd pkg && node demo-replay-file.js)      # 下载→上传→复盘→点评
(cd pkg && node demo-replay-file.js 99 hard)

# REG 逐字节比对（对归档基线 main@4afa4a4 的附件包）
#   engine/* RULES.md test/combos.test.js test/match.test.js web/controller.js serve.js demo.js → 11/11
#   replay/ 18 文件 → 18/18（须用干净重下的 replay 附件包，勿用被 demo.js 改写过的本地副本）

# UI-08 独立复验（本轮自写脚本，22 项）
node verify-ui08.mjs                 # 期望 21/22 PASS, 1 FAIL（FAIL = N-01）

# 真机渲染（人工，D-01 挂起）
(cd pkg && node serve.js)           # 打开 http://localhost:8080
#   终局点「下载本局复盘文件」→ 工具条「上传并复盘」载入该 JSON
#   或直接载入 sample/guandan-replay-20261210-normal.json
```

## 九、归档路径

- 仓库 `https://github.com/liangbuping/guandan-miniapp.git`，分支 `main`，提交 `4afa4a4`（基于 `cb4ebdd`），工作分支 `hifox-agent/xiang-mu-jing-li/GCI-2`。
- GCI-9 包并入 `main` 后：`packages/` 下新增 GCI-9 交付包、`docs/` 含 `GCI-7-验收用例设计.md`（43 条）与本报告、`ARCHIVE.md` 记录每文件 SHA-256 与演进关系。
- 本报告（最终收口版）与 `verify-ui08.mjs` 作为 GCI-7 交付物挂会话产物区与任务附件；GCI-9 台账同步记录 UI-08 补验结论。

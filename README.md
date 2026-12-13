# LightSeed · 微光学堂

第二版离线小学数学原型，适合网络不稳定、多人轮流使用一台电脑的场景。默认使用中文，右上角的语言按钮可切换英文。

**Quick start** — Open `index.html` in a modern browser and click 中文 to switch to English. No installation, GPU, account or API key is required. Try the six-question quiz, then open Measure. The sample notebook is 15 cm wide. Enter 150 for the millimeter exercise. Progress stays in the current browser. Teacher view is shared with everyone using that browser. The offline tutor uses a small lesson library and arithmetic rules. Model access is optional.

## 多人共用一台设备

1. 从 GitHub 的 **Code → Download ZIP** 下载并解压，用浏览器打开 `index.html`。也可以单独下载这一个 HTML 文件。更新时先导出档案，尽量保留文件路径、浏览器和浏览器用户。
2. 点击右上角头像，输入新学生昵称，点「添加」。再点头像，进入「兴趣与目标」，选择运动、太空、自然、美术中的一个或多个主题。可以不选，也可设置每天 4、6 或 10 题。
3. 开始学情小测。选了太空的学生会用星星贴纸学分数，选了运动的学生会数标志桶。兴趣影响新题和练习单的情境，难度根据个人答题记录调整。更改兴趣不会改写已生成的题目。
4. 在「学习报告 → 我的学习计划」查看今天的答题进度和六类题目的累计答对数。每天按设备当地零点重新计数，答错也计一次，纸笔练习不计入。
5. 再点头像切换学生。在页脚「教师视图」对比大家的学情、兴趣、目标和建议复习的单元。使用「切换查看」打开个人报告。

**Shared device** — Select a nickname in the profile menu, then open **Interests & goals**. Choose Sports, Space, Nature or Art to change the context of new exercises. Progress shows attempts by skill and today's goal. Teacher view lists all profiles on this browser. The screenshot uses fictional learners.

![教师视图中的三份虚拟学生档案](gallery/06-learners.png)

## 本机试用

直接用浏览器打开 index.html 即可离线使用。也可以在本目录执行 `python3 server.py --open`，或在装有 Python 3.9+ 的 Mac 上运行 `bash 启动学堂.command`。本地服务默认地址为 http://127.0.0.1:8173/ ，在终端按 Ctrl+C 停止。端口冲突可用 `LIGHTSEED_PORT=8174 python3 server.py --open`。

1. 在首页做 6 道小测，故意答错两道同一单元的题，查看解释和下一课建议。每课配 4 道练习。想检验针对具体选项的讲解，可以在小测第 5 题故意选择终点刻度，观察系统如何解释读数和长度的区别。
2. 在「微光老师」输入「2米等于多少厘米？」或「1/4 + 1/4」。离线模式可检索课程、分步演示分数加减与比较、米和厘米混合换算、长方形面积与周长，无法回答任意问题。
3. 在「测量实验室」用样例的 8 cm 参照物测量笔记本，读数应为 15.0 cm。保存并输入 150 完成毫米换算。也可选自己的照片，先标 A、B，再标 C、D。拖动端点或选中字母后用方向键微调。四点齐全后，点击空白处不会移动端点。
4. 到「学习报告」检查结果。点击头像新建昵称，再从页脚打开「教师视图」对比两份记录。

## 第二版导览

- **互动教具**　打开课程，拖动分数圆盘、直尺或方格图下方或旁边的滑块。试试用两种不同长宽组合得到 24 cm²。
- **断点续答**　每个昵称可以保留一组未完成的练习。刷新后从首页继续，切换语言也会还原相同的题目、选项、提示和已选答案。开始其他练习时会提醒确认。
- **错题本**　在学习报告查看最近 20 道错题和 6 类题型中仍待巩固的项目。答错后再独立答对两道同类题即可完成巩固。期间再次答错会重新计数。使用提示后答对不会增加独立答对次数。旧版档案保留原有分数，因缺少题面数据，不能还原旧版错题。
- **教师视图**　按需要复习每类知识点的档案数量排列共同难点。切换到某位学生的学习报告，点「生成练习单」准备 6 道纸笔题。有待巩固题型时默认生成专项卷，可切换到覆盖全部 6 类的综合卷。换题会保留当前卷型与答案页选择。每个题型有 3 种通用情境和 4 种兴趣情境。可勾选「附上答案页」后打印或保存 PDF。纸笔作答不写入报告。
- **离线转移**　点头像，导出当前档案的 JSON 文件，在另一设备的头像菜单导入为新档案。重名自动加后缀，原档案保留。导入保存失败时可取消或选择仅在本页面暂时使用，务必保留原始文件。备份含昵称、兴趣、每日目标、时间、学习记录、题目参数与测量值，无照片、聊天内容或密钥。文件是明文，避免公开分享。导入上限 5 MB。如果其他标签页已先保存更新，本页停止写入并提示先备份再刷新。
- **本地辅导**　输入「1/3 + 1/6」「2米5厘米等于多少厘米？」「长5厘米，宽3厘米，面积是多少？」可看分步讲解。也可试「1/3 和 2/5 哪个大」「长5厘米，宽3厘米，周长是多少？」。只识别部分写法，复杂表述会匹配到章节讲解。打开云端服务会按下节说明发送问题。对话仅在当前页面临时保留最近 20 轮，切换语言或档案时清空。
- **测量挑战**　换算答对后在报告里标记 ✓。结果四舍五入到 0.1 cm，挑战按显示值换算。同一次测量不调整点位或已知长度，重复打开挑战只计一次。重置示例或更换档案会开始新的测量。

**Offline classroom workflow** — Use the lesson sliders, then try a quiz. The home button resumes the current practice after a reload. In Progress, two correct answers without hints clear a previously missed question type. Worksheet creates six printable problems, with an optional separate answer page. The profile menu exports one plain-text JSON backup and imports it as a new learner. Keep backups private.

## 数据与限制

- 昵称、兴趣、目标、作答与测量记录用浏览器 localStorage 保存。同一浏览器内的档案没有密码隔离，请用昵称。清除浏览器数据可能丢失记录。文件版与本机服务版使用不同存储，建议固定一种入口。浏览器限制本地存储时只能临时使用。
- 照片只用于当前页面中的人工标注，不会由应用上传或写入学习记录。选用物品照片，避开人脸和个人信息。估算长度 = CD 像素距离 ÷ AB 像素距离 × 已知长度。需将物品放在同一平面并垂直俯拍，没有透视校正。
- 报告展示三个单元的贝叶斯知识追踪估计。难度按六类题型单独估计。每类题从最近一次答错后起算，独立答对至少两次且该题型的估计超过 65% 才会加难。看提示后答对只更新学习机会，独立答对才同时计入正确作答证据。初始掌握概率 0.32，猜对率 0.25，失误率 0.10，学习率 0.10。估计上限 95%，仅靠提示最高升到 60%，已有较高估计时使用提示答对不会扣分。参数和阈值均是演示设定，未在真实课堂验证。估计用于推荐和练习难度。重新计算历史记录后，显示值可能与早期版本不同，已生成的题目保持不变。
- 本地服务仅供个人试用。教师视图不含账号鉴权或跨设备同步。

## 可选模型 / Optional model

1. 在项目目录执行 `cp .env.example .env`。填写 MODEL_URL（完整的 Chat Completions 地址）、MODEL（模型名称）以及 MODEL_KEY（云端密钥）。本机模型可使用回环 HTTP 地址和空密钥，需自行运行兼容服务。云端使用可信 HTTPS 地址。环境变量优先。不要把 .env 提交到仓库或放入分享包。
2. 启动或重启 `python3 server.py --open`。在齿轮设置中勾选「开启已配置的 AI 服务」并保存。双击 HTML 无法接入模型。
3. 开启后，每次提问会把当前问题、课程片段和语言要求发送至所配服务，可能产生费用。不要输入学生个人信息。模型可能出错，需复核。请求失败时自动使用离线辅导。

For optional model access, copy .env.example to .env, set MODEL_URL to a full chat completions endpoint, set MODEL and, for cloud services, MODEL_KEY. Start `python3 server.py --open`, then opt in under Settings. Questions and lesson excerpts will go to the provider. Keep the key private. Provider fees may apply.

## 开发与测试

修改 src/ 后运行 `python3 build.py` 重新生成独立的 index.html。使用 Node.js 运行 `node tests/check.cjs` 可执行 1,920 组随机题检查和 12,000 组中英文题面与答案核对，另含 192 组兴趣题面、跨日计数、测量舍入、教具重置、选项反馈、复习队列、旧档案兼容、导入一致性和离线辅导检查。无需 npm 安装。gallery 目录内是英文演示截图，Devpost.md 为参赛文案草稿。

可选浏览器回归测试需要 Python Playwright 和 Google Chrome。执行 `python3 tests/offline.py`，脚本会打开独立的临时浏览器环境，在断网状态下分别以 1360、390、320 像素宽度检查教具重置、双语辅导、续答、针对错误选项的讲解、专项练习单、测量、学生切换、兴趣变更与档案导入导出。已安装 Playwright 自带 Chromium 的环境可用 `LIGHTSEED_BROWSER=chromium python3 tests/offline.py`。这些依赖仅用于开发测试，学生仍可直接打开 HTML。

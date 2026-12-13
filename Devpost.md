# LightSeed · Devpost 填写草稿

英文项目名建议用 **LightSeed — Offline Math for Shared Classrooms**。以下内容可按你们的实际经历修改后填写。

**Elevator pitch**

A child can turn a notebook into a math lesson. LightSeed brings practice, feedback and hands-on measurement to a shared computer, even when the internet goes down.

---

下方从 Inspiration 到 What's next 的 Markdown 可复制到「关于本项目」。

## Inspiration

Imagine two students sharing a laptop after school. One is still figuring out fractions. The other knows how to measure a notebook in centimeters but gets stuck converting the result to millimeters. What could each student do in ten minutes if the internet went down?

We built LightSeed around that question. Our goal is to make a short, useful math lesson available wherever a teacher can share a single file.

## What it does

Students choose a nickname and take a six-question quiz covering fractions, length and rectangle area. Each learner can choose a daily goal and interests. A fractions question might count star stickers for one child and sports cones for another. A student who misreads a ruler can slide the pencil to a new starting mark and watch the calculation change. If a learner picks the end mark as the length, LightSeed explains why the part before the pencil must be left out. It draws a matching ruler and offers fresh problems on the same skill. Two correct answers without hints clear it from the review list.

On a shared computer, each student can pause and resume a quiz under their nickname. Teachers can see which skills several students find difficult and print six practice questions with a separate answer key. A child can keep practicing on paper while the next student takes a turn.

In the measurement lab, students place a known reference beside an everyday object and mark two line segments on a photo. In our example, an 8 cm reference helps a student estimate a notebook's width at 15 cm. The next question asks them to express that result in millimeters. The photo stays on the device.

## How we built it

We bundled the Chinese and English interface, SVG illustrations, lessons and practice engine into one HTML file. We track six exercise types across three topics. Each answer updates the Bayesian mastery estimate for its topic. The mistake notebook separately tracks which exercise types need more practice. Difficulty is tracked separately for each exercise type. A student needs at least two independent successes since the last mistake to see harder problems of that type. All thresholds are provisional. A correct answer with a hint counts as a learning opportunity. An independent correct answer also provides evidence of mastery.

We store the numeric seed for each question and the index of the chosen answer. This lets us reconstruct the same question in either language, with the same answer order, even after a restart. A learner can carry a profile between computers using a local JSON file.

The offline tutor retrieves short explanations from a local lesson library and works through selected arithmetic problems using rules. An optional Python service can connect to a compatible language model. A teacher can configure the provider and turn it on, and the lesson remains usable if the provider is unreachable.

## Challenges we ran into

Randomly generated fraction problems sometimes produced equivalent answer choices. We added checks that compare the numerical values of the options. In the measurement lab, camera angle can distort a result, so we show the reference, let students adjust all four points, and ask them to photograph both objects on the same flat surface.

## Accomplishments and what we learned

The core learning loop runs without an account, GPU or API key. We tested it in desktop and mobile browser layouts, checked 1,920 random exercises and 12,000 bilingual question pairs, and simulated a model outage. We also verified that the student worksheet prints on its own page and that the optional answer key starts on a separate page. One lesson was that the measurement formula itself can be a teaching tool. Students can move a point, watch the estimate change, and reason about why the reference matters.

## What's next

We want to try the prototype with teachers, check whether the suggested exercises match their judgment, and learn which lessons students need most. We have not yet measured classroom learning outcomes.

## How to check it offline

Open the downloaded `index.html` with the network off. Switch to English and take the quiz. On the ruler question, choose the end mark as your answer. Read the feedback, reload the page and select Resume. The same choice and a diagram of the two marks should still be visible. In Progress, find Reading a ruler and open Worksheet to print fresh examples. In Measure, use the 8 cm reference, then convert the 15 cm notebook width to 150 mm. Check the result in Progress.

---

**Built with** 可逐项添加

HTML5, CSS3, JavaScript, SVG, Python, localStorage, Bayesian Knowledge Tracing, Playwright, Node.js

**Try it out** [Download LightSeed from GitHub](https://github.com/zhaoyingqi111111-wq/LightSeed) and open `index.html` offline.

**Gallery** 可按顺序上传 gallery 中的 6 张 PNG。截图取自实际界面，学生档案均为虚拟演示数据。

**Video** 建议用约两分钟实录。先断网打开文件，在小测的第 5 题选终点读数，展示针对这个选项的解释。刷新并续答，打开报告打印专项卷。再做 8 cm → 15 cm → 150 mm 的实物挑战，最后切换学生，展示不同档案及教师视图。若已有答题历史，先新建一个昵称。视频和演示链接需使用真实录制及发布地址。

**提交前核对** 这份原型在 2026 年 12 月 13 日已经存在。请核对目标赛事的开发时间窗、既有代码和 AI 工具披露条款。仅在规则允许时使用，按实际开发记录声明赛前成果、比赛期间新增内容和每人贡献。不要把离线课程检索描述为本地大模型，也不要把模拟测试当作课堂效果。代码与文案使用了 Codex 辅助，静态审查与兴趣题面生成模块使用了 Antigravity 的 Gemini 4 Neon XHigh，修复与回归测试由 Codex 完成。

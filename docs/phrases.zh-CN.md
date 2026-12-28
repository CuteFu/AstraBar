# AstraBar 彩蛋手册 · 44 个口令

在提示词框输入英文，或从输入框右上角的「全部彩蛋」菜单点选。点选会写进草稿，选中文字时会替换选区。界面跟随 Codex 的语言设置，按钮只插入英文口令。所有动画都在本地绘制，发送后模型会按收到的文字理解你的要求。

英文忽略大小写，直引号和弯引号通用。自定义口令可紧挨中文，例如“试试Sol”。三个原生口令需要独立词边界，点选时会自动补空格。原生效果以 Codex 内为准，独立试打页提供近似预览。英文单词和标识符内的片段会跳过。带感叹号的口令以感叹号收尾。

直播间里的中文是梗意改写。直播时间来自社区索引，口令按好记、好打的原则做过缩写和大小写调整。星系取模型名的字面联想，动画均为本项目的设计。[社区索引及证据说明](https://github.com/thijnperd/ZERG-IT/blob/main/docs/xqc-prompting-research.md)

## 开工 · Build

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `megacook` | 火力全开 | 字面变热，向上冒出蒸汽。 | Codex 桌面版内置 |
| `MEGA COOKING!` | 灶台拉满 | 催促加码的直播用语。橙红火苗从下沿蹿起，热气卷过字顶。 | [直播索引 · 3:32](https://www.youtube.com/watch?v=hchAxhGURCY&t=212s) |
| `Let Claude cook` | 先别掀锅 | 把催进度反过来。小锅上的盖子轻跳，蒸汽慢悠悠散开。 | [直播索引 · 5:30](https://www.youtube.com/watch?v=uaCyO5FRyyo&t=330s) |
| `vibe coding` | 凭感觉编程 | Karpathy 给这种写法起的名字。彩色波形从左往右扫，像边听歌边写代码。 | [Karpathy 发言摘录](https://feeds.simonwillison.net/2025/Feb/6/andrej-karpathy/) |
| `Slop prompt` | 我负责乱提需求 | 把一本正经的提示工程说成随便一糊。几滴彩墨落下，溅成小点。 | [PJFP 转述](https://pjfp.com/streamers-vibe-coding-games-xqc-asmongold/) |
| `Ralph loop` | 再跑一轮 | 从反复启动新一轮任务的做法取意。两支箭头首尾相接，绕词一圈。 | [Geoffrey Huntley](https://github.com/ghuntley/how-to-ralph-wiggum) |
| `LOOP FOREVER` | 实验跑到天亮 | 借 autoresearch 的循环实验指令。发光小球沿 ∞ 轨迹跑过，身后留下一截光尾。 | [实验指令](https://github.com/karpathy/autoresearch/blob/master/program.md) |

## 协作 · Teamwork

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `swarm it` | 召集光标群 | 让一群小光标同时指向短语。 | Codex 桌面版内置 |
| `zerg it` | 出动虫群 | 让虫群从上下两侧聚到字母旁。 | Codex 桌面版内置 |
| `Mass swarming` | 全体摇人 | 像即时战略游戏里一口气框选整队。三路光标会合，再向两侧散开。 | [直播索引 · 3:32](https://www.youtube.com/watch?v=hchAxhGURCY&t=212s) |
| `LLM Council` | 模型开圆桌会 | Karpathy 的多模型评议项目。三张选票从两侧滑向主持席，叠成一张。 | [LLM Council](https://github.com/karpathy/llm-council/blob/master/README.md) |
| `Grill me` | 往死里追问 | 借 Matt Pocock 的追问式设计审查。问号一个接一个弹起，最后落在同一点。 | [Matt Pocock](https://github.com/mattpocock/skills/blob/main/skills/engineering/ask-matt/SKILL.md) |
| `Melt the tokens` | 额度融化了 | 把消耗额度画成能看见的东西。金色筹码变成液滴，从词底落下。 | [社区整理](https://github.com/thijnperd/ZERG-IT/blob/main/docs/xqc-prompting-research.md) |

## 反馈 · Feedback

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `Still yapping` | 怎么还在叭叭 | 吐槽回复太长。对话泡泡越冒越多，最后被省略号收走。 | 社区改编 |
| `Don't overcook` | 要炒糊了 | 直播里提醒收住范围的说法。火色退成冷蓝，烟气只留最后一缕。 | [直播索引 · 7:57](https://www.youtube.com/watch?v=0uW7fX9J38Y&t=477s) |
| `Absolute cinema` | 这就是电影 | 沿用社区看神作时的感叹。场记板合拢，星光从镜头两侧闪起。 | [社区整理](https://github.com/thijnperd/ZERG-IT/blob/main/docs/xqc-prompting-research.md) |
| `ALL FIRED!` | 全员开除 | 扮演老板的直播梗。红色 FIRED 章斜着砸下，边角弹出两粒印泥。 | 社区改编 |
| `Works on my machine` | 在我电脑上能跑 | 环境差异的老梗。小终端里亮起绿勾，移出边框后变成红叉。 | [Docker 开发者博客](https://www.docker.com/blog/blog-red-hat-universal-base-image-hub-pulls-grow/) |

## 排错 · Debug

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `Rubber duck debugging` | 跟鸭子讲一遍 | 给橡皮鸭解释代码时自己发现答案。小黄鸭浮在水纹上，头顶亮起一点灵光。 | [Stack Overflow](https://stackoverflow.blog/2022/02/28/debugging-best-practices-for-rest-api-consumers/) |
| `git blame` | 谁写的这行 | 追查最后修改者，结果往往是自己。指示箭头绕回来指向 ME。 | [Git 手册](https://git-scm.com/docs/git-blame) |
| `git bisect bad` | 二分抓虫 | 用二分查找定位引入问题的提交。提交链逐次减半，最后锁住一个红点。 | [Git 手册](https://git-scm.com/docs/git-bisect) |
| `off-by-one` | 偏偏差一位 | 把计数笑话做成刻度尺。亮点越过终点一格，顿一下再弹回来。 | [Martin Fowler](https://martinfowler.com/bliki/TwoHardThings.html) |
| `error[E0502]` | 借用检查器拦住了 | Rust 的借用冲突报错。两支箭头尝试同时通过，中央落下一把锁。 | [Rust 诊断手册](https://doc.rust-lang.org/stable/error_codes/E0502.html) |
| `CUDA out of memory` | 显存又炸了 | 模型刚要跑起来就撞上显存上限。显存格填满变红，最后一格弹出。 | [NVIDIA 开发者论坛](https://forums.developer.nvidia.com/t/torch-outofmemoryerror-cuda-out-of-memory-when-training-model/318937) |
| `Dying ReLU` | 神经元躺平 | 借失活单元输出为零的现象。波形跳两下，落成水平零线。 | [论文原文](https://arxiv.org/abs/1903.06733) |
| `Exploding gradients` | 梯度爆炸 | 把梯度过大的问题具象化。向外的箭头逐级加速变长。 | [论文原文](https://arxiv.org/abs/1211.5063) |
| `Vanishing gradients` | 梯度消失 | 和上一句配成一对。反向传播的光点越来越小，最后消失在词首。 | [论文原文](https://arxiv.org/abs/1211.5063) |

## 实验 · Research

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `overfit one batch` | 先把一批背下来 | 训练排错时故意让模型记住一小批样本。拟合线一段段折向每个样本点。 | [Karpathy 训练手记](https://karpathy.github.io/2019/04/25/recipe/) |
| `Needle in a haystack` | 长上下文捞针 | 长文本检索测试的形象叫法。密集短线里只有一根亮针被抽出来。 | [检索评测项目](https://github.com/gkamradt/needle-in-a-haystack) |
| `Lost in the Middle` | 中间那段丢了 | 借长上下文位置效应。两头先亮，中间的字渐淡，再被一道光找回来。 | [论文原文](https://arxiv.org/abs/2307.03172) |
| `Grokking` | 突然开窍 | 训练很久后泛化才突然变好。曲线在低处拖了一长段，最后猛地抬头。 | [论文原文](https://arxiv.org/abs/2201.02177) |
| `Double descent` | 再降一次 | 把测试误差的降、升、再降画成一条双谷曲线。 | [论文原文](https://arxiv.org/abs/1912.02292) |
| `Lottery Ticket Hypothesis` | 抽中子网络 | 论文把合适的稀疏子网络比作中奖彩票。票面逐格亮起，只留金色中奖格。 | [论文原文](https://arxiv.org/abs/1803.03635) |
| `Model collapse` | 越喂越像 | 借递归训练中多样性丢失的问题。分散的彩点逐轮聚成一个单色点。 | [论文原文](https://arxiv.org/abs/2305.17493) |

## 模型 · Models

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `Astra` | 星环巡游 | 保留第一版。蓝紫光扫过字母，三颗行星围住词，最亮的一颗带星环。 | [OpenAI 模型命名](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) |
| `Sol` | 日冕爆发 | 取太阳的意象。金色亮边扫过字面，小太阳升起，两道弧形日珥从边缘喷出。 | [OpenAI 模型命名](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) |
| `Terra` | 万物生长 | 取大地的意象。青绿色沿字根漫开，长出嫩芽，蓝绿小地球从末尾升起。 | [OpenAI 模型命名](https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt) |
| `Luna` | 弦月与星光 | 银蓝色月光从左扫到右，弯月在字母上方升起，几颗星星在上下交替闪烁。 | Codex 模型选择器中的 Luna |
| `Attention Is All You Need` | 标题祖师爷 | Transformer 论文标题。几个词之间拉起弧线，注意力沿弧线转移。 | [论文原文](https://arxiv.org/abs/1706.03762) |
| `Mixture of Experts` | 专家分诊 | 把路由过程做成分岔轨道。一个亮点滑向被选中的专家，其余支线淡下去。 | [论文原文](https://arxiv.org/abs/2101.03961) |

## 趣味 · Fun

| 输入 | 梗意 | 为什么选它，触发后会看到什么 | 出处 |
| --- | --- | --- | --- |
| `import antigravity` | Python 反重力 | Python 自带的漫画彩蛋。向上的小箭头带着星点失重漂走。 | [CPython 源码](https://github.com/python/cpython/blob/main/Lib/antigravity.py) |
| `import this` | 召唤 Python 之禅 | Python 之禅的入口。两圈墨色涟漪向外扩散。 | [PEP 20](https://peps.python.org/pep-0020/) |
| `I'm a teapot` | 418 拒绝煮咖啡 | HTTP 愚人节典故。小茶壶向一侧倾斜，壶嘴冒出 418。 | [MDN · 418](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/418) |
| `My code's compiling` | 正在编译，稍等 | 借 xkcd 的编译空档梗。进度条停在 99%，上面弹起两把交叉的小剑。 | [xkcd 303](https://xkcd.com/303/) |

# Kaz 模式

Kaz 为 DeepSeek Harness（DSH）当前选用的预设叠加工作规则，并附带四个按需加载的技能。启用后，你仍使用原来的标准、PTC 或自定义预设；Kaz 不另建预设，也不添加工具。

当前版本 9.7.0，npm 包名为 `dsh-kazmode`。适配目标从 DSH v0.2.1-rc.3 起；包清单没有声明 DSH 版本约束，仓库测试也不代表已经验证每个后续版本。升级 DSH 后仍需检查插件能否正常加载。

## 安装前：它会影响什么

Kaz 安装在当前 profile，供其中的会话使用。[宿主插件](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/index.js)把工作规则注册在原生 persona 之后、规划策略之前，并注册随包技能；[客户端插件](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/client.js)只在已有界面位置显示启用标记。

原生 persona、模式菜单和预设的工具组合不由 Kaz 改写。Kaz 不指定模型或默认回复语言，不补装预设缺少的技能加载工具。若预设采用完整系统提示词（`complete`），其装配仍由 DSH 决定，Kaz 不强制把自己的规则插进去。同名技能也由 DSH 按作用域选择，不保证选中 Kaz 提供的版本。

这些规则是给模型的工作要求，不是对每次输出的保证。模型、预设、权限与可用工具都会影响实际执行。

## 安装、更新与停用

1. 打开 DSH 插件页，添加 `dsh-kazmode` 并启用。需要固定到本版时，填写 `dsh-kazmode@9.7.0`。
2. 新建会话，选择平时使用的预设，直接提出任务。模式菜单里不需要出现一个单独的 Kaz 选项。
3. 检查界面标记：已绑定会话的新会话界面显示「Kaz 已启用」，已有会话顶部显示「· Kaz」。未绑定会话的空白首页可能没有标记。

更新后按插件管理器返回的提示操作，并在新会话中核验；不能仅凭安装成功就认定已有会话采用了新版。停用时，Kaz 注册的提示词、技能和界面标记会撤销，其他来源的同名技能不会因此被删除。

## 日常使用

无须专用命令。照常描述目标、提供材料，并说明允许改动的范围。Kaz 的[工作规则](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/prompt.md)保留了几项明确要求：

- **行动之前先比较方向**。提出多个可行方案，比较优劣，自行选择合适方案并继续实施。
- **权限不足时主动申请**。如果更广权限能明显简化或加快任务，先向你申请，再考虑受限条件下更复杂的绕行办法。
- **沿用项目的组织方式**。先沿现有导航查找；索引或摘要与实际不符时及时更正。开发中只补必要的导航，按职责放置文件，保留用户内容和无关文件；任务确实需要移动文件时，先查引用，再更新受影响的路径。

如会话关联了 Goal，结束相关回合前仍应核对并更新 Goal 状态，避免回复结束后目标继续运行。

## 随包技能

插件启用时注册技能目录，相关任务需要时才加载正文，不必再往本地技能目录复制一份。

| 技能 | 用在什么地方 |
| --- | --- |
| [icon-craft](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/icon-craft/SKILL.md) | 规定应用、插件与界面图标怎么构成：身份图标自有底板，主图形、线宽与配色在小尺寸下仍然成立；界面线形图标与真实品牌、文件类型标志只解析不手绘。附带单进程 SVG 解析脚本、预量测索引和深浅底色适配样式。 |
| [ui-taste](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/ui-taste/SKILL.md) | 按产品与受众确定视觉语言和布局，优先使用真实素材，并检查交互可访问性、窄屏适配与浏览器效果。 |
| [windows-command-reliability](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/windows-command-reliability/SKILL.md) | 编写或排查 Windows 命令，处理 shell 边界、路径引用、编码和文件锁。 |
| [write-like-a-person](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/write-like-a-person/SKILL.md) | 写作时根据读者和用途取舍内容、组织思路、选择语气，再从读者角度修订。以自己的身份写作时可以形成或修正判断，代笔时忠实表达对方的立场。 |

技能是否加载由技能描述和当前任务决定；系统提示词不再单独规定技能的触发时机。

## 没有生效时查哪里

「Kaz 已启用」或「· Kaz」只能说明界面插件已启用，不能证明这次会话加载了全部规则和技能。可按现象检查：

- **没有标记**：先确认当前 profile 中插件是否启用，以及页面是否已有绑定会话；不要只用空白首页判断。
- **有标记，但规则似乎没加载**：检查会话实际系统提示词，确认 Kaz 正文只出现一份；再核对预设是否使用 `complete`。标记和提示词来自不同入口。
- **技能无法加载**：确认预设提供技能加载工具，并检查同名技能的作用域选择。Kaz 注册技能，不改变工具组合。
- **切换预设或更新后行为不同**：在新会话核验提示词和技能，同时确认切换前后的工具组合仍与各自预设一致。

核对注册逻辑可读[宿主入口](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/index.js)，核对文字要求可读[提示词](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/prompt.md)。报告问题时请附 DSH 与 Kaz 版本、所用预设、复现步骤和实际报错，提交到 [Issues](https://github.com/Kaczev/dsh-KazMode/issues)。

## 维护仓库

[项目导航](https://github.com/Kaczev/dsh-KazMode/blob/main/INDEX.md)列出实现、测试和维护入口。npm 发布内容来自 [kaz 目录](https://github.com/Kaczev/dsh-KazMode/tree/main/kaz/)，版本及资源范围由[包清单](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/package.json)定义。

安装维护依赖后，在仓库根目录运行：

```sh
npm ci
node scripts/sync-readme.mjs
npm run check
npm pack ./kaz --dry-run
```

只编辑根 README；[同步脚本](https://github.com/Kaczev/dsh-KazMode/blob/main/scripts/sync-readme.mjs)负责生成包内 README，并将相对链接转换为 GitHub 仓库链接。`npm run check` 检查版本、README 同步状态，并运行提示词、技能、客户端标记及发布资源测试。测试采用模拟宿主，不代替真实 DSH 重载或模型行为验证；`npm pack` 的 `--dry-run` 用于检查打包范围，不会发布。

写作技能直接改随包正文 [write-like-a-person](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/write-like-a-person/SKILL.md)。UI 技能只同步上游 Taste Skill 2.6.0 的界面制作相关规则，不携带其整套工具包。图标技能保留 Kaz 的身份图标规范、索引和样式；解析器只合入上游 2.6.0 的 SVG 描述节点清理修正。上游提交与改编范围记录在[图标来源记录](https://github.com/Kaczev/dsh-KazMode/blob/main/kaz/skills/icon-craft/SOURCE.json)。

## 许可

本项目采用 [MIT 许可](https://github.com/Kaczev/dsh-KazMode/blob/main/LICENSE.md)。

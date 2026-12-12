# 项目导航

本仓库维护 Kaz 全局叠加插件、随包提示词与发布检查。这里只列本次已检查的入口，不覆盖本地资料和备份。

## 插件与规则

- [使用说明](README.md)：安装、生效范围与维护命令。
- [包清单](kaz/package.json)：npm 版本、发布资源和运行时入口。
- [宿主入口](kaz/index.js)：注册 Kaz 提示词和四个随包技能。
- [系统提示词](kaz/prompt.md)：目标与决策、授权与澄清、项目导航与文件管理，以及视觉、写作与 Goal 的条件规则。

## 技能

- [技能目录](kaz/skills/INDEX.md)：图标构成与 SVG 解析、UI 审美与 HTML 方案、Windows 专项操作与写作。
- [技能回归](tests/skills.test.mjs)：随包技能注册与卸载、frontmatter、图标解析器及技能边界。

## 测试与维护

- [根包清单](package.json)：`npm test` 与 `npm run check`。
- [叠加插件测试](tests/overlay.test.mjs)：提示词快照与规则、注册、卸载和技能资源。
- [资源与客户端测试](tests/presets.test.mjs)：装配补丁、发布清单、浏览器标记及清理。
- [文档与导航测试](tests/readme.test.mjs)：导航链接目标、npm README 内容和链接转换。
- [版本检查](check-version.mjs)：README 版本与 npm 包清单一致性、必需发布资源。
- [文档同步脚本](scripts/sync-readme.mjs)：将根 README 同步到 npm 包并转换相对链接。

- [9.6.5 发布说明](docs/release-v9.6.5.md)：重整提示词，移除自动化恢复技能，更新 UI、写作和 Windows 技能。
- [9.6.4 发布说明](docs/release-v9.6.4.md)：写作技能直接改随包正文，本仓库不再保留同步脚本和来源记录。
- [9.6.3 发布说明](docs/release-v9.6.3.md)：收紧提示词和五个随包技能里重复或过宽的句子。
- [9.6.2 发布说明](docs/release-v9.6.2.md)：澄清规则改为先自行消解，结果会分叉时问一个开放问题，并在用户要参与决定时先给出可改方案。
- [9.6.1 发布说明](docs/release-v9.6.1.md)：图标技能覆盖应用与插件身份图标，并在绘制这类图标时加载。
- [9.6.0 发布说明](docs/release-v9.6.0.md)：新增 `ui-taste` 与 `icon-craft` 随包技能、视觉条件协议与验证边界。
- [9.5.2 发布说明](docs/release-v9.5.2.md)：英文写作步骤、README 重写与验证边界。
- [9.5.1 发布说明](docs/release-v9.5.1.md)：当前状态使用说明重写与文档补丁验收。

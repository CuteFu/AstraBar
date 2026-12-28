![AstraBar · 在输入框依次打出 Astra、Sol、Terra 和 Luna，右上角可打开全部彩蛋](docs/preview.gif)

# AstraBar

打出 `Astra`，蓝紫色的光从左扫到右，三颗行星浮现在字母周围。点一下 `Sol`，太阳升起。再试试 `Terra`，看看字母下面冒出的小芽。

AstraBar 给 Windows 版 Codex 的输入框右上角加了一个「全部彩蛋」菜单。添加图片后，菜单仍在整个输入框的右上角，缩略图会为它留出空间。44 个彩蛋可以手打，也可以点选。菜单跟随客户端的中英文和明暗设置。

An unofficial Windows launcher for Codex with 44 animated phrases, one-click insertion and a bilingual menu that stays in the top-right corner of the composer when you attach images.

**[下载 Windows x64 安装包](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-Setup-0.3.5-x64.exe)** · [30 秒宣传片](docs/AstraBar-30s-v2-1080p.mp4) · [Releases](https://github.com/CuteFu/AstraBar/releases) · [English](#english) · [彩蛋手册](docs/phrases.zh-CN.md) · [GNU General Public License v3.0](LICENSE)

[![从菜单插入小黄鸭调试短语，再切换 Sol、Terra、Luna 和 Astra](docs/film-v2.jpg)](docs/AstraBar-30s-v2-1080p.mp4)

[下载宣传片 V2 · 1080p，含音乐与音效](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-30s-v2-1080p.mp4)

## 安装

1. 下载 `AstraBar-Setup-0.3.5-x64.exe`。安装包未签名，可用 [SHA-256 校验文件](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-Setup-0.3.5-x64.exe.sha256) 核对下载内容。
2. 保存工作，在 ChatGPT 主窗口按 **Ctrl + Q**，如有提示请确认退出。双击安装包，选择启动方式后安装。重新安装可切换模式。
3. 打开 Codex 对话，输入 `Astra`，或点击输入框右上角的「全部彩蛋」。点击短语会插入光标处或替换选区，发送前可以继续修改。

**兼容范围**　Windows x64、.NET Framework 4.8 或更高版本、Microsoft Store 安装的 Codex。已在 `OpenAI.Codex 26.1218.6710.0` 上测试。该版本在 Windows 中显示为 ChatGPT，请切换到 Codex 模式。应用执行别名为 `chatgpt-desktop.exe`。

**使用前请注意**　AstraBar 会在本机打开调试端口。其他本地程序可能通过它控制会话，直到你完全退出客户端。请仅在可信设备上使用。[了解工作方式](#工作方式)

## 两种启动方式

| 启动方式 | 安装时的行为 |
| --- | --- |
| 独立启动（默认） | 创建桌面和开始菜单的 AstraBar 快捷方式。切回此模式时还原已接管的入口。 |
| 集成启动 | 另行备份并接管当前用户桌面和开始菜单「程序」根目录中可识别的 `ChatGPT.lnk` 和 `Codex.lnk`。保留原名称、图标和组合键。若原图标引用的旧商店包已被清理，则改用当前 ChatGPT 程序的图标。 |

集成模式识别商店版主程序、应用执行别名和部分 AppsFolder 链接。它会跳过带自定义参数的启动项。仅在集成模式检测到 DragonCodexBoot 时显示额外选项，默认不勾选。勾选会跳过其开场动画。商店原生应用列表、搜索结果、任务栏和开始菜单固定项、应用内快捷键、协议链接、公共桌面均保持不变。直接从普通入口启动的进程无法加载彩蛋，需要先从托盘退出。

**可选热键**　选择 Ctrl + Alt + 字母后会启动托盘助手，并为当前用户添加名为 `AstraBar Hotkey` 的登录启动项。助手仅注册指定的组合键。已占用的按键会跳过。可从托盘菜单退出助手，或重新安装时选「不设置」永久关闭。此设置默认关闭。原快捷方式已保存的按键仍由 Windows 处理。

**还原**　请使用系统卸载功能，保留安装目录中的 `links.json` 直到卸载完成。该文件包含原始快捷方式的本机备份。卸载会停止助手、移除其登录项、还原仍在管理的入口，并保留后来改指其他程序的快捷方式。还原的是原文件，失效的旧路径也会原样恢复。若手动修改的快捷方式仍指向 AstraBar，卸载会停止并保留备份。先将修改版另存，再还原其设置或移走冲突文件后重试。

**试用**　下载源码后用新版 Edge 或 Chrome 打开 [src/demo.html](src/demo.html)，可以独立切换语言和主题。输入框右上角的「全部彩蛋」菜单可浏览 44 条短语。完整词表和出处见 [彩蛋手册](docs/phrases.zh-CN.md)。

**模型切换**　在输入框模型选择菜单中切换到 Astra、Sol、Terra 或 Luna，模型名上会分别出现行星、太阳、地球与新芽或弯月与星光，约 1.5 秒后淡出。重复选择同一模型或只改推理强度时不会播放。试打页的下拉菜单可以预览全部四种效果，不影响真实会话。客户端中可选的模型以你的账号为准。

| 中文 · 暗色 | English · Light |
| --- | --- |
| ![协作菜单](docs/dark.png) | ![Build menu](docs/light.png) |

## 工作方式

AstraBar 是社区制作的桌面增强工具。启动器在 `127.0.0.1` 上使用随机本地调试端口，核对应用包身份、监听地址、所属进程和主窗口地址，然后加载内嵌的 [AstraBar.js](src/AstraBar.js) 并退出。动画脚本在页面内匹配光标前的短语，使用 CSS 高亮和 Canvas 渲染。匹配过程在本机完成，草稿只在内存中处理。

**本机访问范围**　Codex 运行期间，本机其他程序也可能通过调试端口读取页面或控制会话。只在可信设备上启用。完全退出 Codex 才会关闭该端口。需要普通模式时，请完全退出，再通过商店注册的应用入口启动，或切回独立模式后使用原快捷方式。

## 常见问题

- **关闭了窗口，仍提示普通模式在运行**　请保存工作后按 **Ctrl + Q**，等 `ChatGPT.exe` 退出再启动 AstraBar。也可先双击源码中的 [一次性等待工具](tools/AstraBar-Wait-And-Launch.cmd)，再退出 ChatGPT。该工具会轮询进程列表，退出后自动打开已安装的 AstraBar，不会强制结束任何进程。

- **新窗口没有「全部彩蛋」**　打开目标对话，再运行一次 AstraBar 即可重新加载。启动器只处理运行当时已打开的主窗口。
- **提示找不到客户端**　在 Windows 设置的「应用执行别名」中启用 `chatgpt-desktop.exe`。托盘中仍有普通模式的 Codex 时，先完全退出。
- **更新后失效**　工具依赖客户端的窗口地址与输入框结构。反馈时请注明 Windows 版本、Codex 版本和复现步骤，截图里请遮住私密内容。
- **卸载**　完全退出 Codex，然后到 Windows「设置 → 应用 → 已安装的应用」卸载 AstraBar。

## English

[Watch the 30-second film](docs/AstraBar-30s-v2-1080p.mp4) · [Download the Windows x64 installer](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-Setup-0.3.5-x64.exe)

**Model switching**　Switch to Astra, Sol, Terra or Luna in the composer to see orbiting planets, a sun, a globe with seedlings or a crescent moon on the model name for about 1.5 seconds. Reselecting a model or changing only the reasoning effort skips the animation. Try all four in the [demo picker](src/demo.html) without affecting your chat. Model availability in Codex depends on your account.

**Launch options**　Standalone mode is the default. Integration also redirects recognized ChatGPT.lnk and Codex.lnk files directly on your personal desktop and in your Start menu Programs folder, keeping the original names, icons and shortcut keys. Stale Store icon paths fall back to the current ChatGPT executable. The DragonCodexBoot option appears only when detected in integrated mode and requires separate opt-in. Store registrations, pinned apps, in-app hotkeys and custom arguments are untouched. An optional Ctrl + Alt + letter runs a tray helper now and at sign-in. Select None to disable it. Reinstall in standalone mode or uninstall to restore managed links and remove the helper's startup entry. Keep the local links.json backups until then. A later replacement pointing elsewhere is left alone.

**Installation**

Use Windows x64 with .NET Framework 4.8 or later and the Microsoft Store build of Codex. Tested with `OpenAI.Codex 26.1218.6710.0`. The desktop app may be named ChatGPT. Open a Codex chat after launch.

1. Download `AstraBar-Setup-0.3.5-x64.exe` from **Releases**. The installer is unsigned. A SHA-256 checksum and source code accompany the release.
2. Save your work and press **Ctrl + Q** to quit the Windows client. Run setup, choose a launch mode and select **Install**. Setup adds per-user shortcuts to the desktop and Start menu and launches Codex.
3. Type `Astra`, `Sol`, `Terra` or `Luna`, or select **All Easter eggs**. Clicking inserts the phrase at the caret or replaces the selection. You decide when to send.

Use the **AstraBar** shortcut to launch the official client with the Easter egg menu enabled. Both modes leave the original app files unchanged. If the standard session is still open, run the [optional wait tool](tools/AstraBar-Wait-And-Launch.cmd) before quitting. It waits for ChatGPT.exe to exit, then opens AstraBar. Rerun AstraBar to attach to a newly opened or reloaded window in an enhanced session. If the app cannot be found, enable the `chatgpt-desktop.exe` execution alias in Windows Settings. Client updates may change the layout or window address.

**Local debugging**　AstraBar checks the Store package and listener owner, loads its embedded script into Codex main windows over a loopback debugging port, then exits. The script matches phrases locally. Other programs on the same machine may use this port to read or control the session until Codex fully exits. Use it on trusted machines. Fully quit and launch the original Store app for a standard session. To uninstall, quit Codex and remove AstraBar in Windows Settings → Apps.

## Build

Run `node tests/Menu.cjs` and `node tests/Models.cjs` with Edge and `playwright-core` installed to check picker interactions, delayed label updates, both themes and reduced motion.

Use Windows x64, the .NET Framework 4.8 compiler and [NSIS](https://nsis.sourceforge.io/Download). Version 3.11 was used for this build. Run from the repository root in PowerShell.

```powershell
.\build.ps1
```

For a portable NSIS compiler, pass the full path with `-MakeNSIS`.

```powershell
.\build.ps1 -MakeNSIS 'C:\Tools\nsis-3.11\makensis.exe'
```

The build embeds `src/AstraBar.js` in `dist/AstraBar.exe`, then creates the installer and its SHA-256 checksum in `dist`. Run `powershell.exe -NoProfile -File tests\Shortcuts.ps1` for isolated shortcut tests. To test the 44 phrases, install the optional test dependency `playwright-core` and run `node tests/Animations.cjs` with Microsoft Edge installed. Publish the **Setup** executable, its matching `.sha256` file and the corresponding source archive together. Compare the checksum of a downloaded installer with the published file using PowerShell.

```powershell
Get-FileHash .\AstraBar-Setup-0.3.5-x64.exe -Algorithm SHA256
```

## Feedback

[Report a bug or suggest a phrase](https://github.com/CuteFu/AstraBar/issues). For a new Easter egg, include the exact trigger, its meaning and a short animation idea.

## License

Copyright © 2026 CuteFu

自 v0.3.5 起，AstraBar 采用 [GNU General Public License v3.0](LICENSE)（仅第 3 版，`GPL-3.0-only`）。[下载 v0.3.5 对应源码](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-0.3.5-source.zip)，或查看[构建说明](#build)。旧版本的许可条款见各自版本中的 `LICENSE`。

Starting with v0.3.5, AstraBar is licensed under the [GNU General Public License, version 3 only](LICENSE) (`GPL-3.0-only`). The [corresponding source](https://github.com/CuteFu/AstraBar/releases/download/v0.3.5/AstraBar-0.3.5-source.zip) includes build instructions. For earlier versions, see the license shipped with each release.

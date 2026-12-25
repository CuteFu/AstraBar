![AstraBar · 输入 Astra 唤出三颗行星，点选 Sol 和 Terra 观看日升与萌芽](docs/preview.gif)

# AstraBar

打出 `Astra`，蓝紫色的光从左扫到右，三颗行星浮现在字母周围。点一下 `Sol`，太阳升起。再试试 `Terra`，看看字母下面冒出的小芽。

AstraBar 给 Windows 版 Codex 的输入框加了一排快捷短语。43 个彩蛋可以手打，也可以点选。菜单跟随客户端的中英文和明暗设置。

An unofficial Windows launcher for Codex with 43 animated phrases, one-click insertion and a bilingual shortcut bar.

**[下载 Windows x64 安装包](https://github.com/CuteFu/AstraBar/releases/download/v0.1.0/AstraBar-Setup-0.1.0-x64.exe)** · [Releases](https://github.com/CuteFu/AstraBar/releases) · [English](#english) · [彩蛋手册](docs/phrases.zh-CN.md) · [MIT](LICENSE)

## 安装

1. 下载 `AstraBar-Setup-0.1.0-x64.exe`。可以对照[校验文件](https://github.com/CuteFu/AstraBar/releases/download/v0.1.0/AstraBar-Setup-0.1.0-x64.exe.sha256)检查安装包。
2. 从系统托盘完全退出普通模式下的 Codex。双击安装包，点 **安装并启动**。
3. 打开 Codex 对话。点输入框下的星球，或打开 **全部彩蛋** 按用途选词。选中的短语会插入光标处，已有选区会被替换。按发送键才会提交草稿。

以后从桌面或开始菜单打开 **AstraBar**，它会启动官方客户端并加载快捷栏。安装器仅为当前用户安装启动器，保留客户端原文件、快捷方式和快捷键。完全退出后，直接打开原版 Codex 会进入普通模式。首次发布的安装包未签名，校验文件和源码随版本提供。

**兼容范围**　Windows x64、.NET Framework 4.8 或更高版本、Microsoft Store 安装的 Codex。已在 `OpenAI.Codex 26.1218.6710.0` 上测试。该版本在 Windows 中显示为 ChatGPT，请切换到 Codex 模式。应用执行别名为 `chatgpt-desktop.exe`。

**试用**　下载源码后用新版 Edge 或 Chrome 打开 [src/demo.html](src/demo.html)，可以独立切换语言和主题。三个原生彩蛋在试打页使用近似动画。完整词表和出处见 [彩蛋手册](docs/phrases.zh-CN.md)。

| 中文 · 暗色 | English · Light |
| --- | --- |
| ![协作菜单](docs/dark.png) | ![Build menu](docs/light.png) |

## 工作方式

AstraBar 是社区制作的桌面增强工具。启动器在 `127.0.0.1` 上使用随机本地调试端口，核对应用包身份、监听地址、所属进程和主窗口地址，然后加载内嵌的 [AstraBar.js](src/AstraBar.js) 并退出。动画脚本在页面内匹配光标前的短语，使用 CSS 高亮和 Canvas 渲染。匹配过程在本机完成，草稿只在内存中处理。

**本机访问范围**　Codex 运行期间，本机其他程序也可能通过调试端口读取页面或控制会话。只在可信设备上启用。完全退出 Codex 才会关闭该端口。需要普通模式时，从托盘退出后用原来的 Codex 快捷方式启动。

## 常见问题

- **新窗口没有快捷栏**　打开目标对话，再运行一次 AstraBar 即可重新加载。启动器只处理运行当时已打开的主窗口。
- **提示找不到客户端**　在 Windows 设置的「应用执行别名」中启用 `chatgpt-desktop.exe`。托盘中仍有普通模式的 Codex 时，先完全退出。
- **更新后失效**　工具依赖客户端的窗口地址与输入框结构。反馈时请注明 Windows 版本、Codex 版本和复现步骤，截图里请遮住私密内容。
- **卸载**　完全退出 Codex，然后到 Windows「设置 → 应用 → 已安装的应用」卸载 AstraBar。

## English

Use Windows x64 with .NET Framework 4.8 or later and the Microsoft Store build of Codex. Tested with `OpenAI.Codex 26.1218.6710.0`. The desktop app may be named ChatGPT. Open a Codex chat after launch.

1. Download `AstraBar-Setup-0.1.0-x64.exe` from **Releases**. The installer is unsigned. A SHA-256 checksum and source code accompany the release.
2. Quit Codex from the system tray. Run setup and select **Install**. Setup adds per-user shortcuts to the desktop and Start menu and launches Codex.
3. Type `Astra`, `Sol` or `Terra`, or select **All Easter eggs**. Clicking inserts the phrase at the caret or replaces the selection. You decide when to send.

Use the **AstraBar** shortcut to launch the official client with the bar enabled. Setup leaves the original app files, shortcuts and hotkeys unchanged. After a full quit, launching Codex directly starts a standard session. Rerun AstraBar to attach to a newly opened or reloaded window in an enhanced session. If the app cannot be found, enable the `chatgpt-desktop.exe` execution alias in Windows Settings. Client updates may change the layout or window address.

**Local debugging**　AstraBar checks the Store package and listener owner, loads its embedded script into Codex main windows over a loopback debugging port, then exits. The script matches phrases locally. Other programs on the same machine may use this port to read or control the session until Codex fully exits. Use it on trusted machines. Quit Codex from the tray and use its original shortcut for a standard session. To uninstall, quit Codex and remove AstraBar in Windows Settings → Apps.

## Build

Use Windows x64, the .NET Framework 4.8 compiler and [NSIS](https://nsis.sourceforge.io/Download). Version 3.11 was used for this build. Run from the repository root in PowerShell.

```powershell
.\build.ps1
```

For a portable NSIS compiler, pass the full path with `-MakeNSIS`.

```powershell
.\build.ps1 -MakeNSIS 'C:\Tools\nsis-3.11\makensis.exe'
```

The build embeds `src/AstraBar.js` in `dist/AstraBar.exe`, then creates the installer and its SHA-256 checksum in `dist`. Release the **Setup** executable and the matching `.sha256` file together. Compare the checksum of a downloaded installer with the published file using PowerShell.

```powershell
Get-FileHash .\AstraBar-Setup-0.1.0-x64.exe -Algorithm SHA256
```

## Feedback

[Report a bug or suggest a phrase](https://github.com/CuteFu/AstraBar/issues). For a new Easter egg, include the exact trigger, its meaning and a short animation idea.

## License

[MIT](LICENSE) © 2026 CuteFu

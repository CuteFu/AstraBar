@rem SPDX-FileCopyrightText: 2026 CuteFu
@rem SPDX-License-Identifier: GPL-3.0-only
@echo off
setlocal
chcp 65001 >nul
title AstraBar
set "launcher=%LOCALAPPDATA%\Programs\AstraBar\AstraBar.exe"
if not exist "%launcher%" goto missing
echo 正在检查 ChatGPT.exe ...
if /i "%~1"=="--check" goto check
set /a remaining=90
echo 如果 ChatGPT 已打开，请保存工作，切回它的主窗口并按 Ctrl+Q，按提示确认退出。
echo 请保留此窗口。检测到退出后会自动启动 AstraBar。关闭本窗口即可取消。
:wait
call :check >nul
if errorlevel 2 goto failed
if errorlevel 1 goto ready
if %remaining% LEQ 0 goto expired
set /a remaining-=1
"%SystemRoot%\System32\timeout.exe" /t 2 /nobreak >nul
if errorlevel 1 goto failed
goto wait
:check
"%SystemRoot%\System32\tasklist.exe" /FI "IMAGENAME eq ChatGPT.exe" /FO CSV /NH | "%SystemRoot%\System32\findstr.exe" /I /L /C:"ChatGPT.exe"
if errorlevel 2 exit /b 2
if errorlevel 1 exit /b 1
exit /b 0
:ready
echo 正在打开 AstraBar ...
start "" "%launcher%"
exit /b 0
:missing
echo 找不到已安装的 AstraBar。
goto done
:failed
echo 无法检查进程，请在 Windows 桌面上双击此文件。
goto done
:expired
echo ChatGPT.exe 仍在运行，已停止等待。没有结束任何进程。
:done
pause
exit /b 1

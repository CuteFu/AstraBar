; SPDX-FileCopyrightText: 2026 CuteFu
; SPDX-License-Identifier: GPL-3.0-only
Unicode True
RequestExecutionLevel user
SetCompressor /SOLID zlib
ManifestDPIAware true
Name "AstraBar"
OutFile "..\dist\AstraBar-Setup-${VERSION}-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\AstraBar"
AutoCloseWindow true
ShowInstDetails nevershow
BrandingText "AstraBar ${VERSION}  |  GPLv3"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "AstraBar"
VIAddVersionKey "FileDescription" "AstraBar Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 CuteFu"
VIAddVersionKey "CompanyName" "CuteFu"
VIAddVersionKey "ProductVersion" "${VERSION}"

!include "MUI2.nsh"
!include "x64.nsh"
!define APPKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AstraBar"
!define MUI_ICON "AstraBar.ico"
!define MUI_UNICON "AstraBar.ico"
!define MUI_WELCOMEPAGE_TITLE "$(TitleText)"
!define MUI_WELCOMEPAGE_TEXT "$(Intro)"
!include "nsDialogs.nsh"
Var Mode
Var KeyIndex
Var Boot
Var RadioSolo
Var RadioLinks
Var BoxBoot
Var HasBoot
Var KeyList

!insertmacro MUI_PAGE_WELCOME
Page custom ModePage ModeLeave
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"

LangString TitleText ${LANG_ENGLISH} "AstraBar"
LangString TitleText ${LANG_SIMPCHINESE} "AstraBar"
LangString Intro ${LANG_ENGLISH} "Add 44 Easter eggs to the Microsoft Store version of Codex.$\r$\n$\r$\nQuit Codex from the tray first. Choose shortcuts on the next page. Setup launches Codex when finished.$\r$\n$\r$\nAstraBar opens a debugging port on 127.0.0.1. Local programs may control the session until you fully quit Codex."
LangString Intro ${LANG_SIMPCHINESE} "在 Microsoft Store 版 Codex 的输入框右上角添加含 44 个彩蛋的菜单。$\r$\n$\r$\n请先从系统托盘退出 Codex。下一步选择启动方式，安装后会自动启动。$\r$\n$\r$\nAstraBar 会在本机 127.0.0.1 开启调试端口。完全退出 Codex 前，本机其他程序也可能通过该端口控制会话。"
LangString ModeTitle ${LANG_ENGLISH} "Launch options"
LangString ModeTitle ${LANG_SIMPCHINESE} "选择启动方式"
LangString ModeHint ${LANG_ENGLISH} "Both modes add AstraBar to your desktop and Start menu. Run setup again to switch."
LangString ModeHint ${LANG_SIMPCHINESE} "两种模式都会创建 AstraBar 桌面和开始菜单快捷方式。重新运行安装包即可切换。"
LangString Solo ${LANG_ENGLISH} "Standalone (recommended)"
LangString Solo ${LANG_SIMPCHINESE} "独立启动（推荐）"
LangString SoloHint ${LANG_ENGLISH} "Keep original shortcuts. Switch back here to restore integrated shortcuts."
LangString SoloHint ${LANG_SIMPCHINESE} "保留原入口。从集成模式切回时会还原原快捷方式。"
LangString Integrated ${LANG_ENGLISH} "Integrate existing shortcuts"
LangString Integrated ${LANG_SIMPCHINESE} "集成启动"
LangString LinksHint ${LANG_ENGLISH} "Launch through AstraBar from matching ChatGPT and Codex shortcuts. Keep names, icons and hotkeys. Uninstall restores the original links."
LangString LinksHint ${LANG_SIMPCHINESE} "通过 AstraBar 打开桌面和开始菜单中的 ChatGPT、Codex 快捷方式。保留原名称、图标及快捷键，卸载时还原。"
LangString Dragon ${LANG_ENGLISH} "Use AstraBar for DragonCodexBoot shortcuts too (skip intro)"
LangString Dragon ${LANG_SIMPCHINESE} "检测到 DragonCodexBoot，也接管它的入口（跳过开场动画）"
LangString KeyLabel ${LANG_ENGLISH} "Extra shortcut key"
LangString KeyLabel ${LANG_SIMPCHINESE} "额外唤起快捷键"
LangString None ${LANG_ENGLISH} "None"
LangString None ${LANG_SIMPCHINESE} "不设置"
LangString Limit ${LANG_ENGLISH} "Selecting a key enables the tray helper now and at sign-in. Store entries, pins and in-app hotkeys stay unchanged."
LangString Limit ${LANG_SIMPCHINESE} "选择组合键会启用托盘热键助手，登录时自动运行。商店入口、固定项和应用内热键不变。"
LangString KeyFailed ${LANG_ENGLISH} "The hotkey helper could not be enabled. Check your startup settings."
LangString KeyFailed ${LANG_SIMPCHINESE} "无法启用热键助手，请检查启动项设置。"
LangString NoLinks ${LANG_ENGLISH} "No matching shortcuts found. Use the new AstraBar shortcuts."
LangString NoLinks ${LANG_SIMPCHINESE} "未找到可接管的原快捷方式，请使用新建的 AstraBar 入口。"
LangString Busy ${LANG_ENGLISH} "That key combination is in use. No extra key was assigned. Run setup again to choose another."
LangString Busy ${LANG_SIMPCHINESE} "组合键已被占用，本次未设置额外快捷键。可以重新安装并选择其他组合。"
LangString RestoreFailed ${LANG_ENGLISH} "Could not restore shortcuts. AstraBar and any backups were kept. Check permissions and any manually edited links to AstraBar, then try again."
LangString RestoreFailed ${LANG_SIMPCHINESE} "无法还原快捷方式。已保留 AstraBar 和已有备份。请检查权限及手动编辑过的 AstraBar 快捷方式，再重试。"
LangString Unsupported ${LANG_ENGLISH} "AstraBar requires 64-bit Windows with .NET Framework 4.8 or later."
LangString Unsupported ${LANG_SIMPCHINESE} "需要 64 位 Windows 和 .NET Framework 4.8 或更高版本。"
LangString Failed ${LANG_ENGLISH} "Setup could not finish. Check shortcut permissions, name conflicts and available disk space, then retry."
LangString Failed ${LANG_SIMPCHINESE} "安装未完成。请检查快捷方式权限、同名文件冲突及磁盘空间后重试。"

Function ToggleOptions
  ${NSD_GetState} $RadioLinks $0
  EnableWindow $KeyList $0
  ${If} $HasBoot == 1
    ShowWindow $BoxBoot $0
  ${Else}
    ShowWindow $BoxBoot 0
  ${EndIf}
FunctionEnd

Function ModePage
  !insertmacro MUI_HEADER_TEXT "$(ModeTitle)" "$(ModeHint)"
  nsDialogs::Create 1018
  Pop $0
  StrCmp $0 error 0 +2
    Abort
  ${NSD_CreateRadioButton} 0 0 100% 12u "$(Solo)"
  Pop $RadioSolo
  ${NSD_CreateLabel} 12u 14u 96% 19u "$(SoloHint)"
  Pop $0
  ${NSD_CreateRadioButton} 0 35u 100% 12u "$(Integrated)"
  Pop $RadioLinks
  ${NSD_CreateLabel} 12u 49u 96% 29u "$(LinksHint)"
  Pop $0
  ${NSD_CreateCheckbox} 12u 80u 96% 13u "$(Dragon)"
  Pop $BoxBoot
  StrCpy $HasBoot 0
  ${If} ${FileExists} "$LOCALAPPDATA\Programs\DragonCodexBoot\DragonCodexBoot.exe"
    StrCpy $HasBoot 1
  ${Else}
    InitPluginsDir
    File /oname=$PLUGINSDIR\CheckAstraBar.exe "..\dist\AstraBar.exe"
    ExecWait '"$PLUGINSDIR\CheckAstraBar.exe" --detect-boot' $0
    ${IfNot} ${Errors}
    ${AndIf} $0 == 0
      StrCpy $HasBoot 1
    ${EndIf}
  ${EndIf}
  ${NSD_CreateLabel} 12u 101u 95u 12u "$(KeyLabel)"
  Pop $0
  ${NSD_CreateDropList} 108u 98u 119u 90u ""
  Pop $KeyList
  ${NSD_CB_AddString} $KeyList "$(None)"
  StrCpy $1 65
  ${DoWhile} $1 < 91
    IntFmt $2 "%c" $1
    ${NSD_CB_AddString} $KeyList "Ctrl + Alt + $2"
    IntOp $1 $1 + 1
  ${Loop}
  ${NSD_CB_SetSelectionIndex} $KeyList $KeyIndex
  ${NSD_CreateLabel} 0 122u 100% 26u "$(Limit)"
  Pop $0
  ${If} $Mode == "integrated"
    ${NSD_Check} $RadioLinks
  ${Else}
    ${NSD_Check} $RadioSolo
  ${EndIf}
  ${NSD_SetState} $BoxBoot $Boot
  ${NSD_OnClick} $RadioSolo ToggleOptions
  ${NSD_OnClick} $RadioLinks ToggleOptions
  Call ToggleOptions
  nsDialogs::Show
FunctionEnd

Function ModeLeave
  ${NSD_GetState} $RadioLinks $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $Mode "integrated"
    ${NSD_CB_GetSelectionIndex} $KeyList $KeyIndex
    ${NSD_GetState} $BoxBoot $Boot
  ${Else}
    StrCpy $Mode "standalone"
    StrCpy $KeyIndex 0
    StrCpy $Boot 0
  ${EndIf}
FunctionEnd


Function .onInit
  StrCpy $Mode "standalone"
  StrCpy $KeyIndex 0
  StrCpy $Boot 0
  SetShellVarContext current
  ${If} ${Silent}
  ${AndIf} ${FileExists} "$INSTDIR\links.json"
    StrCpy $Mode "refresh"
  ${EndIf}
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP|MB_OK "$(Unsupported)" /SD IDOK
    Abort
  ${EndIf}
  SetRegView 64
  ReadRegDWORD $0 HKLM "SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" "Release"
  ${If} $0 < 528040
    MessageBox MB_ICONSTOP|MB_OK "$(Unsupported)" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section "AstraBar"
  SetShellVarContext current
  SetRegView 64
  SetOutPath "$INSTDIR"
  ClearErrors
  IfFileExists "$INSTDIR\links.json" 0 skip_stop
  IfFileExists "$INSTDIR\AstraBar.exe" 0 skip_stop
  ExecWait '"$INSTDIR\AstraBar.exe" --stop-hotkey' $0
  IfErrors error
  IntCmp $0 0 +2
    Goto error
  Sleep 250
  skip_stop:
  File "..\dist\AstraBar.exe"
  File "/oname=LICENSE.txt" "..\LICENSE"
  File "..\NOTICE.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  IfErrors error
  WriteRegStr HKCU "${APPKEY}" "DisplayName" "AstraBar"
  WriteRegStr HKCU "${APPKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${APPKEY}" "Publisher" "CuteFu"
  WriteRegStr HKCU "${APPKEY}" "URLInfoAbout" "https://github.com/CuteFu/AstraBar"
  WriteRegStr HKCU "${APPKEY}" "HelpLink" "https://github.com/CuteFu/AstraBar/issues"
  WriteRegStr HKCU "${APPKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${APPKEY}" "DisplayIcon" "$INSTDIR\AstraBar.exe"
  WriteRegStr HKCU "${APPKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${APPKEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${APPKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${APPKEY}" "NoRepair" 1
  IfErrors error
  ExecWait '"$INSTDIR\AstraBar.exe" --links $Mode $KeyIndex $Boot' $0
  IfErrors error
  IntOp $1 $0 & 8
  IntCmp $1 0 +2
    MessageBox MB_ICONINFORMATION|MB_OK "$(KeyFailed)" /SD IDOK
  IntOp $1 $0 & 1
  IntCmp $1 0 +2
    Goto error
  IntOp $1 $0 & 2
  IntCmp $1 0 +2
    MessageBox MB_ICONINFORMATION|MB_OK "$(Busy)" /SD IDOK
  IntOp $1 $0 & 4
  IntCmp $1 0 +2
    MessageBox MB_ICONINFORMATION|MB_OK "$(NoLinks)" /SD IDOK
  IfSilent finished
  Exec '"$INSTDIR\AstraBar.exe"'
  IfErrors error finished
  error:
    SetErrorLevel 1
    MessageBox MB_ICONSTOP|MB_OK "$(Failed)" /SD IDOK
    Abort
  finished:
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  SetRegView 64
  ClearErrors
  ExecWait '"$INSTDIR\AstraBar.exe" --stop-hotkey' $0
  IfErrors restore_error
  IntCmp $0 0 +2
    Goto restore_error
  Sleep 250
  ExecWait '"$INSTDIR\AstraBar.exe" --links restore 0 0' $0
  IfErrors restore_error
  IntCmp $0 0 +2
    Goto restore_error
  Delete "$INSTDIR\AstraBar.exe"
  IfErrors restore_error
  DeleteRegKey HKCU "${APPKEY}"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\NOTICE.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Goto done
  restore_error:
    SetErrorLevel 1
    MessageBox MB_ICONSTOP|MB_OK "$(RestoreFailed)" /SD IDOK
    Abort
  done:
SectionEnd

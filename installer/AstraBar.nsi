Unicode True
RequestExecutionLevel user
SetCompressor /SOLID zlib
ManifestDPIAware true
Name "AstraBar"
OutFile "..\dist\AstraBar-Setup-${VERSION}-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\AstraBar"
AutoCloseWindow true
ShowInstDetails nevershow
BrandingText "AstraBar ${VERSION}"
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
!define MUI_PAGE_CUSTOMFUNCTION_SHOW WelcomeReady
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"

LangString TitleText ${LANG_ENGLISH} "AstraBar"
LangString TitleText ${LANG_SIMPCHINESE} "AstraBar"
LangString Intro ${LANG_ENGLISH} "Add 43 Easter eggs to the Microsoft Store version of Codex.$\r$\n$\r$\nQuit Codex from the tray first. Setup installs desktop and Start menu shortcuts for this user and launches Codex.$\r$\n$\r$\nAstraBar opens a debugging port on 127.0.0.1. Local programs may control the session until you fully quit Codex."
LangString Intro ${LANG_SIMPCHINESE} "在 Microsoft Store 版 Codex 的输入框下添加 43 个彩蛋。$\r$\n$\r$\n请先从系统托盘退出 Codex。安装程序会为当前用户创建桌面和开始菜单快捷方式。$\r$\n$\r$\nAstraBar 会在本机 127.0.0.1 开启调试端口。完全退出 Codex 前，本机其他程序也可能通过该端口控制会话。下次从原快捷方式启动即可使用普通模式。"
LangString InstallText ${LANG_ENGLISH} "Install"
LangString InstallText ${LANG_SIMPCHINESE} "安装并启动"
LangString Unsupported ${LANG_ENGLISH} "AstraBar requires 64-bit Windows with .NET Framework 4.8 or later."
LangString Unsupported ${LANG_SIMPCHINESE} "需要 64 位 Windows 和 .NET Framework 4.8 或更高版本。"
LangString Failed ${LANG_ENGLISH} "Setup could not finish. Close AstraBar, then run setup again."
LangString Failed ${LANG_SIMPCHINESE} "未能完成安装。请关闭 AstraBar 后重新运行安装程序。"

Function WelcomeReady
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:$(InstallText)"
FunctionEnd

Function .onInit
  SetShellVarContext current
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
  File "..\dist\AstraBar.exe"
  File "/oname=LICENSE.txt" "..\LICENSE"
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
  CreateShortcut "$SMPROGRAMS\AstraBar.lnk" "$INSTDIR\AstraBar.exe"
  CreateShortcut "$DESKTOP\AstraBar.lnk" "$INSTDIR\AstraBar.exe"
  IfErrors error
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
  Delete "$INSTDIR\AstraBar.exe"
  IfErrors 0 +3
    SetErrorLevel 1
    Abort
  Delete "$DESKTOP\AstraBar.lnk"
  Delete "$SMPROGRAMS\AstraBar.lnk"
  DeleteRegKey HKCU "${APPKEY}"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd

# SPDX-FileCopyrightText: 2026 CuteFu
# SPDX-License-Identifier: GPL-3.0-only
param([string]$Binary = "$PSScriptRoot\..\dist\AstraBar.exe")
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:TEMP ("astrabar-qa-" + [Guid]::NewGuid().ToString('N'))
$desk = Join-Path $root 'Desktop'
$start = Join-Path $root 'Programs'
$exe = Join-Path $root 'AstraBar.exe'
$dragon = Join-Path $root 'DragonCodexBoot.exe'
$w = New-Object -ComObject WScript.Shell
function New-TestLink($path, $target, $key = '', $argsText = '') {
    $link = $w.CreateShortcut($path)
    $link.TargetPath = $target
    if ($key) { $link.Hotkey = $key }
    $link.Description = 'Test fixture'
    $link.Arguments = $argsText
    $link.Save()
}
function Assert-Check([bool]$ok,[string]$title) {
    if (!$ok) { throw "FAILED: $title" }
    Write-Output "PASS: $title"
}
function Test-Mode([string]$mode,[int]$key=0,[bool]$boot=$false) {
    $apply.Invoke($manager, @($mode,$key,$boot))
}
function Get-LinkHash($file) { (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash }
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class QAHK {
[DllImport("user32.dll")] public static extern bool RegisterHotKey(IntPtr hwnd, int id, uint modifiers, uint key);
[DllImport("user32.dll")] public static extern bool UnregisterHotKey(IntPtr hwnd, int id);
}
'@
try {
    New-Item -ItemType Directory -Path $desk,$start | Out-Null
    Copy-Item -LiteralPath $Binary -Destination $exe
    $assembly = [Reflection.Assembly]::Load([IO.File]::ReadAllBytes($exe))
    $links = $assembly.GetType('AstraBar.Links')
    $manager = $links.GetConstructors([Reflection.BindingFlags]'NonPublic,Instance')[0].Invoke([string[]]@($exe,$desk,$start,$dragon))
    $apply = $links.GetMethod('Apply',[Reflection.BindingFlags]'NonPublic,Instance')
    $a = Join-Path $desk 'ChatGPT.lnk'
    $b = Join-Path $start 'Codex.lnk'
    $c = Join-Path $desk 'Codex.lnk'
    $d = Join-Path $start 'ChatGPT.lnk'
    $extra = Join-Path $start 'AstraBar.lnk'
    $store = 'C:\Program Files\WindowsApps\OpenAI.Codex_26.1215.5372.0_x64__2p2nqsd0c76g0\app\ChatGPT.exe'
    New-TestLink $a $dragon
    $customIcon = $w.CreateShortcut($a)
    $customIcon.IconLocation = "$env:WINDIR\System32\shell32.dll,42"
    $customIcon.Save()
    New-TestLink $b $store 'CTRL+SHIFT+F7'
    New-TestLink $c "$env:WINDIR\notepad.exe"
    New-TestLink $d $store '' '--custom'
    $hashes = @($a,$b,$c,$d | ForEach-Object { Get-LinkHash $_ })
    Assert-Check ((Test-Mode standalone) -eq 0 -and (Get-LinkHash $b) -eq $hashes[1]) 'standalone preserves existing links'
    $key = 10
    while ($key -lt 26 -and ![QAHK]::RegisterHotKey([IntPtr]::Zero,3210,6,(64+$key))) { $key++ }
    [void][QAHK]::UnregisterHotKey([IntPtr]::Zero,3210)
    Assert-Check ((Test-Mode integrated $key) -eq 0) 'integrated mode'
    Assert-Check ($w.CreateShortcut($b).TargetPath -eq $exe -and $w.CreateShortcut($b).Hotkey -match 'F7') 'original target redirected and F7 chord preserved'
    Assert-Check ((Get-LinkHash $a) -eq $hashes[0]) 'third-party entry left alone by default'
    $selection = $links.GetProperty('SelectedKey',[Reflection.BindingFlags]'NonPublic,Instance')
    Assert-Check ($selection.GetValue($manager,$null) -eq $key -and !$w.CreateShortcut($extra).Hotkey) 'extra chord delegated to hotkey helper only'
    Assert-Check ((Test-Mode integrated $key $true) -eq 0 -and $w.CreateShortcut($a).TargetPath -eq $exe) 'explicit third-party opt-in'
    Assert-Check ($w.CreateShortcut($a).IconLocation -eq $customIcon.IconLocation) 'original custom icon and index preserved'
    $client = $links.GetMethod('CurrentClient',[Reflection.BindingFlags]'NonPublic,Static').Invoke($null,$null)
    if ($client) {
        Assert-Check ($w.CreateShortcut($b).IconLocation -eq "$client,0") 'broken Store icon path uses current ChatGPT'
    }
    Assert-Check ((Test-Mode refresh) -eq 0 -and $w.CreateShortcut($a).IconLocation -eq $customIcon.IconLocation -and $w.CreateShortcut($extra).IconLocation -eq "$exe,0") 'upgrade keeps both icon identities'
    Assert-Check ((Test-Mode integrated $key $true) -eq 0) 'repeat install'
    Assert-Check ((Get-LinkHash $c) -eq $hashes[2] -and (Get-LinkHash $d) -eq $hashes[3]) 'unrelated and argument-bearing shortcuts excluded'
    Assert-Check ((Test-Mode standalone) -eq 0 -and (Get-LinkHash $a) -eq $hashes[0] -and (Get-LinkHash $b) -eq $hashes[1]) 'switch back restores both files byte-for-byte'
    Assert-Check ($selection.GetValue($manager,$null) -eq 0) 'hotkey cleared on switch'
    if ([QAHK]::RegisterHotKey([IntPtr]::Zero,3210,6,(64+$key))) {
        try {
            Assert-Check ((Test-Mode integrated $key $true) -eq 2 -and $selection.GetValue($manager,$null) -eq 0) 'busy hotkey is skipped'
        } finally { [void][QAHK]::UnregisterHotKey([IntPtr]::Zero,3210) }
    }
    Assert-Check ((Test-Mode restore) -eq 0 -and !(Test-Path $extra) -and !(Test-Path "$root\links.json") -and (Get-LinkHash $a) -eq $hashes[0] -and (Get-LinkHash $b) -eq $hashes[1]) 'uninstall restored original hashes and removed managed files'
    $held = [IO.File]::Open($b,'Open','Read','Read')
    try {
        $failed = $false
        try { [void](Test-Mode integrated 0 $true) } catch { $failed=$true }
        Assert-Check ($failed -and !(Test-Path $extra) -and (Get-LinkHash $a) -eq $hashes[0]) 'locked link triggers rollback'
    } finally { $held.Dispose() }
    [void](Test-Mode integrated 0 $true)
    Remove-Item -LiteralPath $a
    New-TestLink $b "$env:WINDIR\explorer.exe"
    $custom = Get-LinkHash $b
    Assert-Check ((Test-Mode refresh) -eq 0 -and !(Test-Path $a) -and (Get-LinkHash $b) -eq $custom) 'upgrade leaves deleted and changed entries alone'
    Assert-Check ((Test-Mode restore) -eq 0 -and (Get-LinkHash $b) -eq $custom) 'later user replacement survives removal'
    Assert-Check ((Get-LinkHash $a) -eq $hashes[0]) 'missing managed link restored from backup'
    Assert-Check ((Test-Mode integrated) -eq 4) 'no recognized shortcuts reported'
    [void](Test-Mode restore)
} finally {
    if ([IO.Path]::GetDirectoryName($root) -eq $env:TEMP.TrimEnd('\') -and [IO.Path]::GetFileName($root) -match '^astrabar-qa-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $root -Force -Recurse
    }
}

# SPDX-FileCopyrightText: 2026 CuteFu
# SPDX-License-Identifier: GPL-3.0-only
param(
    [string]$MakeNSIS = "${env:ProgramFiles(x86)}\NSIS\makensis.exe"
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $compiler)) { throw 'Install .NET Framework 4.8 on Windows x64.' }
if (-not (Test-Path -LiteralPath $MakeNSIS)) {
    $MakeNSIS = (Get-Command makensis.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
}
$MakeNSIS = (Resolve-Path -LiteralPath $MakeNSIS).Path

Push-Location $PSScriptRoot
try {
    New-Item -ItemType Directory -Path dist -Force | Out-Null
    & $compiler /nologo /utf8output /codepage:65001 /optimize+ /target:winexe /platform:x64 `
        /r:System.Windows.Forms.dll /r:System.Net.Http.dll /r:System.Management.dll /r:System.Web.Extensions.dll `
        /win32icon:installer\AstraBar.ico /resource:src\AstraBar.js,AstraBar.js /out:dist\AstraBar.exe `
        src\Launcher.cs src\Composer.cs src\Links.cs src\Hotkey.cs
    if ($LASTEXITCODE -ne 0) { throw 'C# compilation failed.' }
    $version = [Diagnostics.FileVersionInfo]::GetVersionInfo((Resolve-Path dist\AstraBar.exe).Path).FileVersion
    $version = ([version]$version).ToString(3)
    & $MakeNSIS /V2 "/DVERSION=$version" installer\AstraBar.nsi
    if ($LASTEXITCODE -ne 0) { throw 'NSIS build failed.' }
    $setup = "AstraBar-Setup-$version-x64.exe"
    $hash = (Get-FileHash -LiteralPath "dist\$setup" -Algorithm SHA256).Hash.ToLowerInvariant()
    Set-Content -LiteralPath "dist\$setup.sha256" -Encoding Ascii -Value "$hash  $setup"
    Write-Output "Built dist\$setup"
} finally {
    Pop-Location
}

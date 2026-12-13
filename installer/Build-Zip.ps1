#requires -Version 7.3
# Only include files reviewed for public release. Never package a user's installation.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$base = (Resolve-Path -LiteralPath "$PSScriptRoot\..").Path
$dist = Join-Path $base 'obj\dist'
$build = Join-Path $base 'obj\public-app'
$zip = Join-Path $dist 'VOOT_Live_win-x64.zip'
[void][IO.Directory]::CreateDirectory($dist)

dotnet publish "$base\VootLive.csproj" -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -p:DebugType=None -p:DebugSymbols=false -o $build
if ($LASTEXITCODE) { throw "dotnet publish failed ($LASTEXITCODE)" }

# Use the license texts for the resolved NuGet packages and the matching offline copies.
$assets = Get-Content -Raw -LiteralPath "$base\obj\project.assets.json" -Encoding utf8 | ConvertFrom-Json -AsHashtable
$refs = @{}
foreach ($id in $assets.libraries.Keys) {
    $name, $version = $id.Split('/')
    $refs[$name] = $version
}
foreach ($fx in $assets.project.frameworks.Values) {
    foreach ($dep in $fx.downloadDependencies) {
        $refs[$dep.name] = $dep.version.TrimStart('[').Split(',')[0]
    }
}
function Read-NoticeText([string]$package, [string]$filename) {
    $version = $refs[$package]
    if (!$version) {throw "Package not found: $package"}
    if ($filename.StartsWith('licenses/')) {
        $file = Join-Path $PSScriptRoot $filename
    } else {
        $file = Join-Path $assets.project.restore.packagesPath "$package/$version/$filename"
    }
    "$package $version - $filename"
    [IO.File]::ReadAllText($file).Trim()
}
$notices = @(
    'VOOT LIVE - Third-party software notices'
    Read-NoticeText 'Microsoft.NETCore.App.Runtime.win-x64' 'LICENSE.TXT'
    Read-NoticeText 'Microsoft.NETCore.App.Runtime.win-x64' 'THIRD-PARTY-NOTICES.TXT'
    Read-NoticeText 'Microsoft.WindowsDesktop.App.Runtime.win-x64' 'LICENSE'
    Read-NoticeText 'Microsoft.Web.WebView2' 'LICENSE.txt'
    Read-NoticeText 'Microsoft.Web.WebView2' 'NOTICE.txt'
    Read-NoticeText 'System.Numerics.Tensors' 'LICENSE.TXT'
    Read-NoticeText 'System.Numerics.Tensors' 'THIRD-PARTY-NOTICES.TXT'
    Read-NoticeText 'Microsoft.Extensions.AI.Abstractions' 'licenses/dotnet-extensions.txt'
    'NAudio.Core and NAudio.Wasapi'
    Read-NoticeText 'NAudio.Wasapi' 'licenses/NAudio.txt'
    'Whisper.net and Whisper.net.Runtime'
    Read-NoticeText 'Whisper.net' 'LICENSE'
    'whisper.cpp and ggml'
    Read-NoticeText 'Whisper.net.Runtime' 'licenses/whisper.cpp.txt'
)
$notices | Set-Content -Encoding utf8 -LiteralPath "$build\THIRD-PARTY-NOTICES.txt"

$files = Get-Content -Encoding utf8 -LiteralPath "$PSScriptRoot\files.txt"
foreach ($file in $files) {
    if ($file -notmatch '^[\p{L}\p{Nd}_.-]+(/[\p{L}\p{Nd}_.-]+)*$' -or $file.Contains('..') -or
        !(Test-Path -LiteralPath "$build\$file" -PathType Leaf)) {throw "Invalid or missing file: $file"}
}
$tmp = Join-Path $dist ([guid]::NewGuid().ToString() + '.zip')
$archive = [IO.Compression.ZipFile]::Open($tmp, 'Create')
try {
    foreach ($file in $files) {
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, "$build\$file", "VOOT_Live/$file", 'Optimal')
    }
} finally {
    $archive.Dispose()
}
[IO.File]::Move($tmp, $zip, $true)
$hash = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash
"$hash  $([IO.Path]::GetFileName($zip))" | Set-Content -Encoding ascii -LiteralPath "$zip.sha256"
Get-Item -LiteralPath $zip | Select-Object FullName, Length

# PowerShell 7. Build only from the reviewed ZIP, never a live installation.
param(
 [string]$SourceZip = "$PSScriptRoot\..\obj\dist\VOOT_Live_win-x64.zip",
 [string]$Version,
 [switch]$TestBuild
)
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
$base=(Resolve-Path -LiteralPath "$PSScriptRoot\..").Path
if (!$Version) {
 $project=[xml](Get-Content -LiteralPath "$base\VootLive.csproj" -Raw -Encoding utf8)
 $Version=$project.SelectSingleNode('/Project/PropertyGroup/Version').InnerText
}
if ($Version -notmatch '^\d+\.\d+\.\d+$') {throw 'Use major.minor.build'}
$wix=Join-Path $base 'obj\msi-tools\wix.exe'
$extension=Join-Path $base '.wix\extensions\WixToolset.UI.wixext\5.0.2\wixext5\WixToolset.UI.wixext.dll'
if (!(Test-Path -LiteralPath $wix) -or !(Test-Path -LiteralPath $extension)){throw 'See installer/README.md for WiX 5.0.2 and WixToolset.UI.wixext.'}
$brand='VOOT LIVE'
$upgrade='107DA4F5-38B8-4E24-ABAD-0F09F61467F0'
$tag='release'
if($TestBuild){$tag='check';$brand='VOOT LIVE InstallerCheck';$upgrade='874F2AF6-E681-4629-A912-A00D0C86065D'}
$build=Join-Path $base "obj\msi\$tag-$Version"
$source=Join-Path $build 'content'
New-Item -ItemType Directory -Force -Path $source|Out-Null
$package=Join-Path $build "VOOT_Live_Setup_${Version}_win-x64.msi"

$paths=Get-Content -Encoding utf8 -LiteralPath "$PSScriptRoot\files.txt"
$zip=[IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $SourceZip).Path)
try{
 if ($zip.Entries.Count -ne $paths.Count){throw 'The ZIP contents changed. Review files.txt first.'}
 foreach($name in $paths){
  if($name -notmatch '^[\p{L}\p{Nd}_. ()#/-]+$' -or $name.Contains('..') -or $name.StartsWith('/')){throw "Unexpected path $name"}
  $entry=$zip.GetEntry("VOOT_Live/$name")
  if(!$entry){throw "Missing $name"}
  $target=Join-Path $source $name
  [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target))|Out-Null
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$target,$true)
 }
}finally{$zip.Dispose()}
$dirs=@{'.'='AppFolder';web='WebAssets';'runtimes/win-x64'='Win64';'match-data'='Matches'}
$groups=@{}
$components=foreach($name in $paths){
 $folder=if($name.Contains('/')){$name.Substring(0,$name.LastIndexOf('/'))}else{'.'}
 $dir=$dirs[$folder]
 if(!$dir){throw "Unknown directory $folder"}
 $key='f'+[Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($name))).Substring(0,20)
 # Generate a stable component ID for each file, separate for the test product.
 $id=[Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes("$upgrade/$name"))
 $id[7]=($id[7] -band 15) -bor 128
 $id[8]=($id[8] -band 63) -bor 128
 $guid=[guid]::new([byte[]]$id[0..15])
 $property=@{'攻撃.csv'='EXISTINGMOVES';'機体相性.csv'='EXISTINGMATCHUPS';'機体評価.csv'='EXISTINGRANGES';'状況評価.csv'='EXISTINGSITUATIONS'}[$name]
 $csv=$null -ne $property
 $extra=if($csv){'Permanent="yes" Condition="NOT '+$property+'"'}else{''}
 $cleanup=if(!$groups[$dir] -and !$csv){$groups[$dir]=$true;'<RemoveFolder Id="Clean'+$dir+'" On="uninstall"/>'}else{''}
 $path=$name.Replace('/','\')
 @"
    <Component Id="c$key" Directory="$dir" Guid="$guid" $extra>
      <File Id="$key" Source="payload\$path" />
      <RegistryValue Root="HKCU" Key="Software\TypeNora\$brand\Setup" Name="$key" Type="integer" Value="1" KeyPath="yes"/>
      $cleanup
    </Component>
"@
}
$manifest=Join-Path $build 'Files.wxs'
@"
<Wix xmlns="http://wixtoolset.org/schemas/v4/wxs">
  <Fragment><ComponentGroup Id="AppFiles">
$($components -join [Environment]::NewLine)
  </ComponentGroup></Fragment>
</Wix>
"@.Replace('Source="payload\', 'Source="$(var.SourceRoot)\') |Set-Content -LiteralPath $manifest -Encoding utf8
& $wix build "$PSScriptRoot\VOOTLive.wxs" $manifest -arch x64 -culture ja-JP -ext $extension -d "Version=$Version" -d "Upgrade=$upgrade" -d "Brand=$brand" -d "SourceRoot=$source" -cc "$base\obj\msi\cabinets" -pdbtype none -o $package
if($LASTEXITCODE){throw "WiX build failure $LASTEXITCODE"}
# Per-user only. ICE91 assumes the package may also be installed for every user.
& $wix msi validate -sice ICE91 $package
if($LASTEXITCODE){throw "MSI validation error $LASTEXITCODE"}
$hash=(Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash
"$hash  $([IO.Path]::GetFileName($package))"|Set-Content -Encoding ascii -LiteralPath "$package.sha256"
Get-Item -LiteralPath $package |Select-Object FullName,Length

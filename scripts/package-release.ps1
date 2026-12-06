$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent
$manifest = Get-Content -LiteralPath (Join-Path $repoRoot 'manifest.json') -Raw | ConvertFrom-Json
$outDir = Join-Path $repoRoot 'release-assets'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$files = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::Ordinal)
foreach ($name in @('manifest.json','icon.png','LICENSE','README.md','results.html',$manifest.background.service_worker)) { [void]$files.Add($name) }
foreach ($content in $manifest.content_scripts) { foreach ($name in @($content.js) + @($content.css)) { [void]$files.Add($name) } }
$html = Get-Content -LiteralPath (Join-Path $repoRoot 'results.html') -Raw
foreach ($match in [regex]::Matches($html,'(?:src|href)="([^"\s]+\.(?:js|css))"')) { [void]$files.Add($match.Groups[1].Value) }
# Retain referenced source maps when they are shipped with existing runtime libraries.
foreach ($name in @($files)) { if (Test-Path -LiteralPath (Join-Path $repoRoot ($name + '.map'))) { [void]$files.Add($name + '.map') } }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zipPath = Join-Path $outDir ('ipsc-ontario-chrome-v' + $manifest.version + '.zip')
$stream = [System.IO.File]::Open($zipPath,[System.IO.FileMode]::Create)
$archive = [System.IO.Compression.ZipArchive]::new($stream,[System.IO.Compression.ZipArchiveMode]::Create)
try {
 foreach ($name in ($files | Sort-Object)) {
  if ($name -match '(^|/)(\.\.|node_modules|tracker|fixtures)(/|$)|\.env$|\.test\.') { throw "Unexpected package entry: $name" }
  $source = Join-Path $repoRoot $name
  if (-not (Test-Path -LiteralPath $source -PathType Leaf)) { throw "Missing runtime file: $name" }
  [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$source,$name,[System.IO.Compression.CompressionLevel]::Optimal)
 }
} finally { $archive.Dispose(); $stream.Dispose() }
Copy-Item -LiteralPath (Join-Path $repoRoot 'userscript/dist/ipsc-ontario.user.js') -Destination (Join-Path $outDir 'ipsc-ontario.user.js') -Force
$lines = foreach ($name in @([System.IO.Path]::GetFileName($zipPath),'ipsc-ontario.user.js')) { $hash=Get-FileHash -LiteralPath (Join-Path $outDir $name) -Algorithm SHA256; $hash.Hash.ToLowerInvariant() + '  ' + $name }
Set-Content -LiteralPath (Join-Path $outDir 'SHA256SUMS.txt') -Value $lines -Encoding ascii
Write-Output ('Packaged ' + $files.Count + ' runtime files: ' + $zipPath)

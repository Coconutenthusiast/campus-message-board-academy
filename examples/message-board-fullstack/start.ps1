$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$version = $null
try {
  $version = (& node -p "process.versions.node" 2>$null)
} catch {
  $version = $null
}
if ($version) { $version = "$version".Trim() }

if (-not $version) {
  Write-Host "Node.js was not found. Install Node.js 24 (or >= 22.5) first." -ForegroundColor Red
  exit 1
}

$parts = $version.Split('.')
$major = [int]$parts[0]
$minor = [int]$parts[1]
if ($major -lt 22 -or ($major -eq 22 -and $minor -lt 5)) {
  Write-Host "Current Node.js version is $version. node:sqlite requires >= 22.5; Node.js 24 is recommended." -ForegroundColor Red
  exit 1
}

Write-Host "Node.js $version detected. Starting the campus message board..." -ForegroundColor Green
Write-Host "Open http://localhost:3000 in your browser." -ForegroundColor Cyan
Write-Host ""
node .\server.js

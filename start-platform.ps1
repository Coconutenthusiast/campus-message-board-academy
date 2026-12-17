$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host '================================================' -ForegroundColor Cyan
Write-Host '  Campus Message Board - Learning Platform' -ForegroundColor Cyan
Write-Host '================================================' -ForegroundColor Cyan
Write-Host ''

$nodeVersion = $null
try {
  $nodeVersion = node -p "process.versions.node" 2>$null
} catch {
  $nodeVersion = $null
}

if (-not $nodeVersion) {
  Write-Host 'Node.js not found. Install Node.js 18+ first: https://nodejs.org/' -ForegroundColor Red
  exit 1
}

$major = [int]($nodeVersion.Split('.')[0])
if ($major -lt 18) {
  Write-Host "Node.js $nodeVersion is too old. Install Node.js 18 or newer." -ForegroundColor Red
  exit 1
}
Write-Host "Node.js $nodeVersion detected." -ForegroundColor Green

if (-not (Test-Path '.\node_modules')) {
  Write-Host ''
  Write-Host 'First run: installing dependencies. This can take a few minutes...' -ForegroundColor Yellow
  npm install
  if ($LASTEXITCODE -ne 0) {
    Write-Host 'npm install failed. Check your network, then run this script again.' -ForegroundColor Red
    exit 1
  }
}

Write-Host ''
Write-Host 'Starting the learning platform (seven lessons + practice)...' -ForegroundColor Green
Write-Host 'Learning platform: http://localhost:5173' -ForegroundColor Cyan
Write-Host 'If port 5173 is busy, use the Local address printed by Vite below.' -ForegroundColor DarkGray
Write-Host ''
Write-Host 'IMPORTANT: http://localhost:3000 is the lesson 7 demo board,' -ForegroundColor Yellow
Write-Host 'not the learning platform. Start this script to take the lessons.' -ForegroundColor Yellow
Write-Host ''

npm run dev -- --open

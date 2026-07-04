# Build admin + frontend for production (Windows)
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot

Write-Host "==> Building admin (admin.lakta.com)"
Push-Location (Join-Path $Root "admin")
npm ci
npm run build
Pop-Location

Write-Host "==> Building storefront (lakta.com)"
Push-Location (Join-Path $Root "frontend")
npm ci
npm run build
Pop-Location

Write-Host "==> Done"
Write-Host "    Admin:    $Root\admin\dist"
Write-Host "    Frontend: $Root\frontend\dist"

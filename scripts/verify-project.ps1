param(
    [switch]$Fix,
    [switch]$SkipTests
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $ProjectRoot) { $ProjectRoot = Get-Location }
Set-Location $ProjectRoot

function Write-Section($Title) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host " $Title" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
}

Write-Section "1. ENVIRONMENT & SQLITE DATABASE CHECK"
Write-Host "Project Root : $ProjectRoot"
Write-Host "Node Version : $(node -v)"

if ($env:DATABASE_PATH) {
    Write-Host "DATABASE_PATH: $env:DATABASE_PATH" -ForegroundColor Yellow
} else {
    Write-Host "DATABASE_PATH: (default -> ./data/casino.db)"
}

$DbFile = Join-Path $ProjectRoot "data\casino.db"
if (Test-Path $DbFile) {
    $DbCheck = node -e "const Database = require('better-sqlite3'); const db = new Database('./data/casino.db'); console.log(db.pragma('quick_check', { simple: true })); db.close();"
    if ($DbCheck.Trim() -eq "ok") {
        Write-Host "SQLite Check : OK ($DbFile)" -ForegroundColor Green
    } else {
        Write-Host "SQLite Check : FAILED ($DbCheck)" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "SQLite Check : data\casino.db not created yet (will initialize on start)" -ForegroundColor Yellow
}

if ($Fix) {
    Write-Section "2. SAFE AUTO-FIXES (-Fix enabled)"

    # Ensure code-audit-report.json is ignored by git if .gitignore exists
    $GitIgnore = Join-Path $ProjectRoot ".gitignore"
    if (Test-Path $GitIgnore) {
        $IgnoreContent = Get-Content $GitIgnore -Raw
        if ($IgnoreContent -notmatch "code-audit-report\.json") {
            Add-Content -Path $GitIgnore -Value "`ncode-audit-report.json"
            Write-Host "Added code-audit-report.json to .gitignore" -ForegroundColor Green
        }
    }

    # Format code/config files with Prettier if installed locally
    $PrettierBin = Join-Path $ProjectRoot "node_modules\.bin\prettier.cmd"
    if (Test-Path $PrettierBin) {
        Write-Host "Running Prettier formatting on src, client, public, tests..."
        & $PrettierBin --write "src/**/*.js" "client/**/*.{js,css,html}" "public/**/*.{js,css,html}" "tests/**/*.js" "server.js" 2>$null
        Write-Host "Prettier formatting complete." -ForegroundColor Green
    } else {
        Write-Host "Local Prettier not installed; skipping auto-format." -ForegroundColor DarkGray
    }
}

Write-Section "3. SYNTAX VALIDATION (node --check)"
$JsFiles = Get-ChildItem -Path $ProjectRoot -Recurse -Include *.js,*.mjs,*.cjs |
    Where-Object { $_.FullName -notmatch "\\(node_modules|\.git|data|dist|build)\\" }

$SyntaxErrors = 0
foreach ($File in $JsFiles) {
    $Rel = $File.FullName.Substring($ProjectRoot.Length).TrimStart('\')
    node --check $File.FullName 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[FAIL] $Rel" -ForegroundColor Red
        $SyntaxErrors++
    }
}

if ($SyntaxErrors -gt 0) {
    Write-Host "Syntax check failed on $SyntaxErrors file(s)." -ForegroundColor Red
    exit 1
}
Write-Host "Syntax OK across $($JsFiles.Count) JS/MJS/CJS files." -ForegroundColor Green

Write-Section "4. CODE QUALITY & SECURITY AUDIT"
if (Test-Path (Join-Path $ProjectRoot "code-audit.mjs")) {
    node code-audit.mjs
    if ($LASTEXITCODE -ne 0) {
        Write-Host "code-audit.mjs reported critical/high issues." -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "code-audit.mjs not found in project root; skipping static audit." -ForegroundColor Yellow
}

Write-Section "5. DEPENDENCY SECURITY CHECK (npm audit)"
npm audit --audit-level=high
if ($LASTEXITCODE -ne 0) {
    Write-Host "High/Critical npm vulnerabilities detected." -ForegroundColor Yellow
} else {
    Write-Host "npm audit clean (no high/critical vulnerabilities)." -ForegroundColor Green
}

if (-not $SkipTests) {
    Write-Section "6. AUTOMATED TEST SUITE (npm test)"
    npm test
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Tests failed." -ForegroundColor Red
        exit 1
    }
    Write-Host "All tests passed." -ForegroundColor Green
}

Write-Section "ALL CHECKS COMPLETE"

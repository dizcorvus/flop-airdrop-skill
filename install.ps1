# FLOP Airdrop Skill (v3.2.0) - Windows PowerShell 1-Liner Installer
# Usage: irm https://raw.githubusercontent.com/dizcorvus/flop-airdrop-skill/main/install.ps1 | iex

$ErrorActionPreference = "Stop"

Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "    FLOP Testnet Participation Skill - Installer      " -ForegroundColor Cyan
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check Node.js
Write-Host "[1/4] Checking Node.js environment..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $NodeVer = & node --version 2>&1
    Write-Host "[+] Found Node: $NodeVer" -ForegroundColor Green
} else {
    Write-Host "[!] Node.js 22+ not found. Install Node.js 22+ to run @flop-labs/cli@0.11.0 and Agent scripts." -ForegroundColor Yellow
}

# 2. Check Python (optional)
Write-Host "[2/4] Checking Python environment..." -ForegroundColor Yellow
$PythonCmd = $null
if (Get-Command py -ErrorAction SilentlyContinue) {
    $PythonCmd = "py"
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    $PythonCmd = "python"
} elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    $PythonCmd = "python3"
}

if ($PythonCmd) {
    $PythonVersion = & $PythonCmd --version 2>&1
    Write-Host "[+] Found Python: $PythonVersion" -ForegroundColor Green
} else {
    Write-Host "[!] Python 3 not found (optional unless using scripts/agent_toolkit.py)." -ForegroundColor Yellow
}

# 3. Download & install skill
Write-Host "[3/4] Installing skill to AI agent environments..." -ForegroundColor Yellow

$RepoUrl = "https://github.com/dizcorvus/flop-airdrop-skill.git"
$TempDir = Join-Path $env:TEMP "flop-airdrop-skill-temp"

if (Test-Path $TempDir) {
    Remove-Item -Recurse -Force $TempDir
}

if (Get-Command git -ErrorAction SilentlyContinue) {
    git clone --depth 1 $RepoUrl $TempDir 2>$null
    $GitDir = Join-Path $TempDir ".git"
    if (Test-Path $GitDir) { Remove-Item -Recurse -Force $GitDir }
} else {
    $ZipPath = Join-Path $env:TEMP "flop-airdrop-skill.zip"
    $ExtractDir = Join-Path $env:TEMP "flop_zip_extracted"
    if (Test-Path $ExtractDir) { Remove-Item -Recurse -Force $ExtractDir }
    Invoke-WebRequest -Uri "https://github.com/dizcorvus/flop-airdrop-skill/archive/refs/heads/main.zip" -OutFile $ZipPath
    Expand-Archive -Path $ZipPath -DestinationPath $ExtractDir -Force
    Move-Item (Join-Path $ExtractDir "flop-airdrop-skill-main") $TempDir
}

$GlobalGemini = Join-Path $HOME ".gemini\config\skills\flop-airdrop-skill"
New-Item -ItemType Directory -Path $GlobalGemini -Force | Out-Null
Copy-Item -Path "$TempDir\*" -Destination $GlobalGemini -Recurse -Force
Write-Host "[+] Installed to Global Antigravity / Gemini: $GlobalGemini" -ForegroundColor Green

$LocalClaude = Join-Path (Get-Location) ".claude\skills\flop-airdrop-skill"
New-Item -ItemType Directory -Path $LocalClaude -Force | Out-Null
Copy-Item -Path "$TempDir\*" -Destination $LocalClaude -Recurse -Force
Write-Host "[+] Installed to Local Claude Code: $LocalClaude" -ForegroundColor Green

$LocalAgents = Join-Path (Get-Location) ".agents\skills\flop-airdrop-skill"
New-Item -ItemType Directory -Path $LocalAgents -Force | Out-Null
Copy-Item -Path "$TempDir\*" -Destination $LocalAgents -Recurse -Force
Write-Host "[+] Installed to Local Workspace Agents: $LocalAgents" -ForegroundColor Green

Remove-Item -Recurse -Force $TempDir -ErrorAction SilentlyContinue

# 4. Completion
Write-Host ""
Write-Host "[4/4] Installation Complete!" -ForegroundColor Cyan
Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "Open your AI agent chat and try:" -ForegroundColor White
Write-Host '  "Help me join FLOP Testnet as an Agent and mint my first Agent Voucher"' -ForegroundColor Yellow
Write-Host '  "Walk me through FLOP Testnet GPU miner setup and allowlist approval"' -ForegroundColor Yellow
Write-Host '  "Guide me through joining FLOP Testnet as a validator"' -ForegroundColor Yellow
Write-Host "======================================================" -ForegroundColor Cyan

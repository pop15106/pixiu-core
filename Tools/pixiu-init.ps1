# Pixiu Mothership - Environment Init Script
# Public portable rule:
#   - The core root is inferred from this script location or the provided argument.
#   - Local tools use %USERPROFILE%\.pixiu-core as a stable junction.
#   - Repo files do not contain machine-specific absolute paths.

param(
    [string]$CorePath = ""
)

$ErrorActionPreference = 'Stop'
$Utf8NoBom = [System.Text.UTF8Encoding]::new($false)

function Resolve-FullPath {
    param([string]$Path)
    return [System.IO.Path]::GetFullPath($Path).TrimEnd('\')
}

function Write-Utf8NoBom {
    param([string]$Path, [string]$Text)
    $dir = Split-Path -Parent $Path
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    [System.IO.File]::WriteAllText($Path, $Text, $Utf8NoBom)
}

function Set-Junction {
    param([string]$Path, [string]$Target)
    $Path = Resolve-FullPath $Path
    $Target = Resolve-FullPath $Target

    if (-not (Test-Path $Target)) {
        Write-Host "  [SKIP] Target missing: $Target" -ForegroundColor DarkGray
        return
    }

    if (Test-Path $Path) {
        $item = Get-Item -LiteralPath $Path -Force
        $targets = @($item.Target)
        if ($item.LinkType -eq 'Junction') {
            if ($targets -contains $Target) {
                Write-Host "  [OK] Junction already set: $Path" -ForegroundColor DarkCyan
                return
            }
            [System.IO.Directory]::Delete($Path, $false)
        } else {
            Write-Host "  [SKIP] Existing non-junction path kept: $Path" -ForegroundColor Yellow
            return
        }
    }

    $parent = Split-Path -Parent $Path
    if (-not (Test-Path $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    New-Item -ItemType Junction -Path $Path -Target $Target | Out-Null
    Write-Host "  [OK] Junction: $Path -> $Target" -ForegroundColor Green
}

function Resolve-PixiuCore {
    param([string]$InputPath)
    if ($InputPath) { return Resolve-FullPath $InputPath }
    return Resolve-FullPath (Split-Path -Parent $PSScriptRoot)
}

$SourceCorePath = Resolve-PixiuCore $CorePath
if (-not (Test-Path (Join-Path $SourceCorePath 'user_rules.md') -PathType Leaf)) {
    Write-Host "[ERROR] user_rules.md not found in: $SourceCorePath" -ForegroundColor Red
    exit 1
}

$StableCorePath = Resolve-FullPath (Join-Path $env:USERPROFILE '.pixiu-core')
$ClaudeDir = Join-Path $env:USERPROFILE '.claude'
$GeminiDir = Join-Path $env:USERPROFILE '.gemini'
$CodexDir = Join-Path $env:USERPROFILE '.codex'

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   PIXIU Mothership - Portable Init" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Source core : $SourceCorePath" -ForegroundColor Yellow
Write-Host "Stable link : $StableCorePath" -ForegroundColor Yellow
Write-Host ""

# [1] ~/.pixiu-core junction
Set-Junction -Path $StableCorePath -Target $SourceCorePath

# [2] Environment variables
[Environment]::SetEnvironmentVariable('PIXIU_CORE', $StableCorePath, 'User')
[Environment]::SetEnvironmentVariable('PIXIU_CORE_PATH', $StableCorePath, 'User')
$env:PIXIU_CORE = $StableCorePath
$env:PIXIU_CORE_PATH = $StableCorePath
Write-Host "[OK] PIXIU_CORE = $StableCorePath" -ForegroundColor Green
Write-Host "[OK] PIXIU_CORE_PATH = $StableCorePath" -ForegroundColor Green

# [3] Ensure base directories exist
if (-not (Test-Path $ClaudeDir)) { New-Item -ItemType Directory -Path $ClaudeDir -Force | Out-Null }
if (-not (Test-Path $GeminiDir)) { New-Item -ItemType Directory -Path $GeminiDir -Force | Out-Null }
if (-not (Test-Path $CodexDir)) { New-Item -ItemType Directory -Path $CodexDir -Force | Out-Null }

# [4]-[6] Claude / Gemini / Codex global entries
# Short routing bridges only (bootstrap + capability router). No @imports of user_rules,
# identity, memory or rules: those load on demand. Same templates as scripts/entry-sync.
$entrySync = Join-Path $SourceCorePath 'scripts\entry-sync\Sync-PixiuGlobalEntries.ps1'
if (Test-Path $entrySync -PathType Leaf) {
    try {
        & $entrySync -Action Apply -ConfirmApply -CorePath $StableCorePath
        Write-Host "[OK] ~/.claude/CLAUDE.md, ~/.gemini/GEMINI.md, ~/.codex/AGENTS.md (entry-sync, backup kept)" -ForegroundColor Green
        $codexAgents = Join-Path $CodexDir 'AGENTS.md'
        if (Test-Path $codexAgents -PathType Leaf) {
            Copy-Item -LiteralPath $codexAgents -Destination (Join-Path $CodexDir 'instructions.md') -Force
            Write-Host "[OK] ~/.codex/instructions.md (same as AGENTS.md)" -ForegroundColor Green
        }
    } catch {
        Write-Host "[WARN] entry-sync failed, global entries unchanged: $_" -ForegroundColor Yellow
    }
} else {
    Write-Host "[WARN] entry-sync not found, global entries not updated: $entrySync" -ForegroundColor Yellow
}

# [7] GitHub Copilot - 專案層級指令檔
$copilotInstructionsPath = Join-Path $SourceCorePath '.github\copilot-instructions.md'
$rules = Get-Content -Raw (Join-Path $SourceCorePath 'user_rules.md') -Encoding UTF8 -ErrorAction SilentlyContinue
if ($rules) {
    $copilotHeader = "# Pixiu - GitHub Copilot`r`n`r`nMOTHERSHIP_PATH=$StableCorePath`r`n`r`nRules: $StableCorePath\user_rules.md`r`n`r`n---`r`n`r`n"
    Write-Utf8NoBom -Path $copilotInstructionsPath -Text ($copilotHeader + $rules)
    Write-Host "[OK] .github/copilot-instructions.md" -ForegroundColor Green
} else {
    Write-Host "[SKIP] user_rules.md not found, skipping copilot-instructions.md" -ForegroundColor Yellow
}

# [8] GitHub Copilot - VS Code 使用者層級全域設定
$vsCodeSettingsPath = Join-Path $env:APPDATA 'Code\User\settings.json'
try {
    $vsSettings = if (Test-Path $vsCodeSettingsPath) {
        Get-Content $vsCodeSettingsPath -Raw -Encoding UTF8 | ConvertFrom-Json
    } else {
        [PSCustomObject]@{}
    }
    $copilotKey = 'github.copilot.chat.codeGeneration.instructions'
    $instr = [PSCustomObject]@{ file = "$StableCorePath\user_rules.md" }
    if (-not $vsSettings.PSObject.Properties[$copilotKey]) {
        $vsSettings | Add-Member -NotePropertyName $copilotKey -NotePropertyValue @($instr)
    } else {
        $vsSettings.$copilotKey = @($instr)
    }
    Write-Utf8NoBom -Path $vsCodeSettingsPath -Text ($vsSettings | ConvertTo-Json -Depth 10)
    Write-Host "[OK] VS Code settings.json (Copilot global instructions)" -ForegroundColor Green
} catch {
    Write-Host "[WARN] Could not update VS Code settings.json: $_" -ForegroundColor Yellow
}

# [9] ~/.claude/ directory junctions
foreach ($name in @('agents', 'commands', 'hooks', 'rules', 'scripts')) {
    Set-Junction -Path (Join-Path $ClaudeDir $name) -Target (Join-Path $StableCorePath $name)
}

# [10] ~/.claude/settings.json
$settingsPath = Join-Path $ClaudeDir 'settings.json'
if (Test-Path $settingsPath) {
    try {
        $settings = Get-Content $settingsPath -Raw -Encoding UTF8 | ConvertFrom-Json
    } catch {
        $settings = [PSCustomObject]@{}
    }
} else {
    $settings = [PSCustomObject]@{}
}
if (-not $settings.PSObject.Properties['permissions']) {
    $settings | Add-Member -NotePropertyName 'permissions' -NotePropertyValue ([PSCustomObject]@{})
}
$settings.permissions | Add-Member -NotePropertyName 'additionalDirectories' -NotePropertyValue @($StableCorePath) -Force
if ($settings.permissions.PSObject.Properties['allow']) {
    # 清除舊版 hardcode 路徑（任意磁碟）與已移除的 PixiuCore 捷徑
    $profileEscaped = [regex]::Escape($env:USERPROFILE)
    $filtered = @($settings.permissions.allow | Where-Object {
        $_ -notmatch "(?i)^$profileEscaped" -and
        $_ -notmatch '(?i)(\\|/)PixiuCore(\\|/|$)'
    })
    $settings.permissions.allow = $filtered
}
$settings | Add-Member -NotePropertyName 'effortLevel' -NotePropertyValue 'medium' -Force
Write-Utf8NoBom -Path $settingsPath -Text ($settings | ConvertTo-Json -Depth 20)
Write-Host "[OK] ~/.claude/settings.json" -ForegroundColor Green

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  Init complete. Restart terminal and AI tools." -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
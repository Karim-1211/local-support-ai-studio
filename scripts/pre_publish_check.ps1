param(
    [string]$ProjectRoot = "."
)

$ErrorActionPreference = "Stop"
Set-Location $ProjectRoot

Write-Host ""
Write-Host "LocalSupport AI GitHub pre-publish check" -ForegroundColor Cyan
Write-Host ""

$failed = $false

$forbiddenDirectories = @(
    ".venv",
    "node_modules",
    "dist",
    "_phase_backups"
)

foreach ($directory in $forbiddenDirectories) {
    $tracked = git ls-files | Select-String -SimpleMatch $directory

    if ($tracked) {
        Write-Host "[FAIL] Tracked generated directory: $directory" -ForegroundColor Red
        $failed = $true
    }
    else {
        Write-Host "[PASS] Not tracked: $directory" -ForegroundColor Green
    }
}

$secretPatterns = @(
    '^\.env$',
    '/\.env$',
    '\\\.env$'
)

$trackedFiles = @(git ls-files)

foreach ($file in $trackedFiles) {
    foreach ($pattern in $secretPatterns) {
        if ($file -match $pattern -and $file -notmatch '\.env\.example$') {
            Write-Host "[FAIL] Tracked environment file: $file" -ForegroundColor Red
            $failed = $true
        }
    }
}

$required = @(
    "README.md",
    ".env.example",
    ".gitignore",
    "LICENSE",
    "backend\app\main.py",
    "frontend\package.json",
    "knowledge_base\core_manual"
)

foreach ($item in $required) {
    if (Test-Path $item) {
        Write-Host "[PASS] Present: $item" -ForegroundColor Green
    }
    else {
        Write-Host "[FAIL] Missing: $item" -ForegroundColor Red
        $failed = $true
    }
}

$largeFiles = Get-ChildItem -Recurse -File |
Where-Object {
    $_.FullName -notmatch '\\node_modules\\' -and
    $_.FullName -notmatch '\\.venv\\' -and
    $_.Length -gt 95MB
}

if ($largeFiles) {
    foreach ($file in $largeFiles) {
        Write-Host "[FAIL] File near GitHub limit: $($file.FullName)" -ForegroundColor Red
    }

    $failed = $true
}
else {
    Write-Host "[PASS] No files above 95 MB" -ForegroundColor Green
}

Write-Host ""

if ($failed) {
    Write-Host "Pre-publish validation failed." -ForegroundColor Red
    exit 1
}

Write-Host "Repository is ready for final review and push." -ForegroundColor Green

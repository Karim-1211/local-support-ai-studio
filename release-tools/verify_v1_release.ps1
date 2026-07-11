param(
    [string]$ProjectRoot = "C:\Users\islam\Desktop\My Project\Ai Engineering Mid Term Exam\local-support-ai-starter"
)

$ErrorActionPreference = "SilentlyContinue"

Write-Host ""
Write-Host "LocalSupport AI Studio v1.0 - Release Verification" -ForegroundColor Cyan
Write-Host ""

$checks = @()

function Add-Check {
    param(
        [string]$Name,
        [bool]$Passed,
        [string]$Details
    )

    $script:checks += [PSCustomObject]@{
        Check = $Name
        Status = $(if ($Passed) { "PASS" } else { "FAIL" })
        Details = $Details
    }
}

$frontendMain = Join-Path $ProjectRoot "frontend\src\main.jsx"
$productionCss = Join-Path $ProjectRoot "frontend\src\styles\production-ui.css"
$backendMain = Join-Path $ProjectRoot "backend\app\main.py"

Add-Check "Frontend main.jsx" (Test-Path $frontendMain) $frontendMain
Add-Check "Production UI stylesheet" (Test-Path $productionCss) $productionCss
Add-Check "Backend application" (Test-Path $backendMain) $backendMain

if (Test-Path $frontendMain) {
    $mainText = Get-Content $frontendMain -Raw

    Add-Check `
        "Production UI import" `
        ($mainText -match [regex]::Escape('import "./styles/production-ui.css";')) `
        "main.jsx imports production-ui.css"

    $cssImports = (
        [regex]::Matches(
            $mainText,
            'import\s+["'']\.\/styles\/.*\.css["''];'
        )
    ).Count

    Add-Check `
        "Consolidated CSS imports" `
        ($cssImports -eq 2) `
        "Expected 2 stylesheet imports; found $cssImports"
}

try {
    $health = Invoke-RestMethod `
        -Uri "http://127.0.0.1:8000/api/health" `
        -TimeoutSec 5

    Add-Check "Backend health API" $true "Backend responded successfully"
}
catch {
    Add-Check `
        "Backend health API" `
        $false `
        "Backend is not running. Use start_local_support_ai.ps1"
}

try {
    $frontend = Invoke-WebRequest `
        -Uri "http://localhost:5173" `
        -UseBasicParsing `
        -TimeoutSec 5

    Add-Check `
        "Frontend development server" `
        ($frontend.StatusCode -eq 200) `
        "HTTP $($frontend.StatusCode)"
}
catch {
    Add-Check `
        "Frontend development server" `
        $false `
        "Frontend is not running. Use start_local_support_ai.ps1"
}

$checks | Format-Table -AutoSize

$failed = @($checks | Where-Object { $_.Status -eq "FAIL" }).Count

Write-Host ""

if ($failed -eq 0) {
    Write-Host "Release verification passed." -ForegroundColor Green
}
else {
    Write-Host "$failed check(s) require attention." -ForegroundColor Yellow
}

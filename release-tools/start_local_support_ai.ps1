param(
    [string]$ProjectRoot = "C:\Users\islam\Desktop\My Project\Ai Engineering Mid Term Exam\local-support-ai-starter"
)

$ErrorActionPreference = "Stop"

$BackendRoot = Join-Path $ProjectRoot "backend"
$FrontendRoot = Join-Path $ProjectRoot "frontend"
$VenvActivate = Join-Path $BackendRoot ".venv\Scripts\Activate.ps1"

$required = @(
    (Join-Path $BackendRoot "app\main.py"),
    (Join-Path $FrontendRoot "package.json"),
    $VenvActivate
)

foreach ($item in $required) {
    if (-not (Test-Path $item)) {
        throw "Required project file not found: $item"
    }
}

Write-Host ""
Write-Host "Starting LocalSupport AI Studio v1.0..." -ForegroundColor Cyan

$backendCommand = @"
Set-Location '$BackendRoot'
& '$VenvActivate'
uvicorn app.main:app --reload
"@

$frontendCommand = @"
Set-Location '$FrontendRoot'
npm run dev -- --force
"@

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", $backendCommand
)

Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-ExecutionPolicy", "Bypass",
    "-Command", $frontendCommand
)

Write-Host "Backend terminal opened." -ForegroundColor Green
Write-Host "Frontend terminal opened." -ForegroundColor Green
Write-Host ""
Write-Host "Wait a few seconds, then open:" -ForegroundColor Yellow
Write-Host "http://localhost:5173"
Write-Host ""
Write-Host "Backend API documentation:" -ForegroundColor Yellow
Write-Host "http://127.0.0.1:8000/docs"

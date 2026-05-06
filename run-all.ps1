$root    = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontend = $root
$backend  = Join-Path $root 'springboot-backend'
$mvn      = "D:\maven apche\apache-maven-3.9.15\bin\mvn.cmd"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   EventHub - Starting All Services     " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start Spring Boot backend
Write-Host "[1/2] Starting Spring Boot backend on port 5000..." -ForegroundColor Yellow
Start-Process -FilePath powershell.exe -ArgumentList '-NoExit', '-Command', `
    "Set-Location -LiteralPath '$backend'; Write-Host 'Backend starting... wait for Started EventHubApplication' -ForegroundColor Green; & '$mvn' spring-boot:run"

Write-Host "      Waiting 30 seconds for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 30

# Start React frontend
Write-Host "[2/2] Starting React frontend on port 3000..." -ForegroundColor Yellow
Start-Process -FilePath powershell.exe -ArgumentList '-NoExit', '-Command', `
    "Set-Location -LiteralPath '$frontend'; Write-Host 'Frontend starting...' -ForegroundColor Green; npm start"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Both services launched!                " -ForegroundColor Green
Write-Host " Backend  -> http://localhost:5000      " -ForegroundColor White
Write-Host " Frontend -> http://localhost:3000      " -ForegroundColor White
Write-Host "                                        " -ForegroundColor White
Write-Host " To stop everything run: .\stop-all.ps1 " -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

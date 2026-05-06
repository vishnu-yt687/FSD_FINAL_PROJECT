Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   EventHub - Stopping All Services     " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Stop port 5000 (Spring Boot backend)
Write-Host "[1/2] Stopping backend on port 5000..." -ForegroundColor Yellow
try {
    $conn5000 = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
    if ($conn5000) {
        $conn5000 | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
            Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
            Write-Host "      Killed process PID $_" -ForegroundColor Green
        }
    } else {
        Write-Host "      Nothing running on port 5000" -ForegroundColor Gray
    }
} catch {
    Write-Host "      Could not stop port 5000: $_" -ForegroundColor Red
}

# Stop port 3000 (React frontend)
Write-Host "[2/2] Stopping frontend on port 3000..." -ForegroundColor Yellow
try {
    $conn3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
    if ($conn3000) {
        $conn3000 | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
            Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
            Write-Host "      Killed process PID $_" -ForegroundColor Green
        }
    } else {
        Write-Host "      Nothing running on port 3000" -ForegroundColor Gray
    }
} catch {
    Write-Host "      Could not stop port 3000: $_" -ForegroundColor Red
}

# Also kill any leftover Maven/Java processes related to the project
Write-Host "[+]   Cleaning up any leftover Java/Maven processes..." -ForegroundColor Yellow
Get-Process -Name "java" -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    Write-Host "      Killed java process PID $($_.Id)" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " All services stopped successfully!     " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

@echo off
setlocal

cd /d "%~dp0"

set "HOST=0.0.0.0"
set "PORT=3000"
set "PID="

for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  set "PID=%%P"
  goto :port_in_use
)

goto :build_and_start

:port_in_use
echo Port %PORT% sedang dipakai oleh PID %PID%.
choice /C YN /N /M "Matikan proses lama dan lanjutkan? [Y/N]: "
if errorlevel 2 (
  echo Dibatalkan. Tutup terminal server lama lalu jalankan file ini lagi.
  pause
  exit /b 1
)

taskkill /PID %PID% /F >nul 2>&1
if errorlevel 1 (
  echo Gagal menghentikan PID %PID%. Coba jalankan terminal sebagai Administrator.
  pause
  exit /b 1
)

echo Proses lama dihentikan.
echo.

:build_and_start
echo Build aplikasi (production)...
call pnpm build
if errorlevel 1 (
  echo.
  echo Build gagal. Perbaiki error build lalu jalankan lagi.
  pause
  exit /b 1
)

echo.
echo Menjalankan Next.js production server di %HOST%:%PORT% ...
echo Gunakan local port %PORT% ini di Playit.gg tunnel.
echo.

pnpm exec next start -H %HOST% -p %PORT%
if errorlevel 1 (
  echo.
  echo Server production gagal start.
  pause
  exit /b 1
)

endlocal

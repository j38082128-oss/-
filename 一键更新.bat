@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo 正在查找下载目录里最新的网站更新包...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$zip = Get-ChildItem -Path \"$env:USERPROFILE\Downloads\" -Filter 'our-two-website*.zip' | Sort-Object LastWriteTime -Descending | Select-Object -First 1; " ^
  "if (-not $zip) { Write-Host '没在 Downloads 里找到 our-two-website*.zip' -ForegroundColor Red; exit 1 }; " ^
  "Write-Host ('找到更新包: ' + $zip.Name) -ForegroundColor Cyan; " ^
  "$tmp = Join-Path $env:TEMP ('couple_upd_' + [guid]::NewGuid().ToString('N')); " ^
  "Expand-Archive -Path $zip.FullName -DestinationPath $tmp -Force; " ^
  "Remove-Item -Path (Join-Path $tmp 'config.js') -ErrorAction SilentlyContinue; " ^
  "Copy-Item -Path (Join-Path $tmp '*') -Destination (Get-Location).Path -Recurse -Force; " ^
  "Remove-Item -Path $tmp -Recurse -Force; " ^
  "Write-Host '文件已安全覆盖（已跳过 config.js）' -ForegroundColor Green"

if errorlevel 1 (
  pause
  exit /b 1
)

echo.
echo 正在提交并推送到 GitHub...
git add -A
git commit -m "chore: update site from latest zip"
git push

echo.
echo 全部完成！稍等几十秒刷新 mrche.bond 就能看到新版本。
pause
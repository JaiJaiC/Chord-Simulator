@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: =================配置区域=================
:: 请在此处填入你的 GitHub 仓库 HTTPS 或 SSH 地址
set REPO_URL=https://github.com/JaiJaiC/Chord-Simulator.git
:: 设置默认分支名 (通常为 main 或 master)
set BRANCH=main
:: ==========================================

echo [1/5] 检查 Git 初始化状态...
if not exist ".git" (
    echo 正在初始化 Git 仓库...
    git init
)

echo [2/5] 添加远程仓库...
:: 尝试移除已存在的 origin 防止冲突，然后再添加
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%

echo [3/5] 暂存文件并创建提交...
git add .
set /p msg="请输入提交信息 (直接回车则默认为 'Auto sync'): "
if "%msg%"=="" set msg=Auto sync
git commit -m "%msg%"

echo [4/5] 正在推送到远程仓库 (%BRANCH%)...
:: -u 建立追踪关系，--force 强制覆盖远程（请谨慎使用）
git push -u origin %BRANCH% --force

if %errorlevel% equ 0 (
    echo.
    echo ==========================================
    echo [成功] 代码已强制推送到 GitHub！
    echo ==========================================
) else (
    echo.
    echo [错误] 推送失败，请检查网络或 GitHub 权限。
)

pause
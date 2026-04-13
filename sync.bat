@echo off
:: 强制使用 UTF-8 编码显示
chcp 65001 >nul
setlocal enabledelayedexpansion

:: =================配置区域=================
set REPO_URL=https://github.com/JaiJaiC/Chord-Simulator.git
set BRANCH=main
:: ==========================================

echo [1/5] 检查 Git 初始化状态...
if not exist ".git" (
    echo 正在初始化 Git 仓库...
    git init
)

echo [2/5] 检查远程仓库配置...
git remote remove origin >nul 2>&1
git remote add origin %REPO_URL%

echo [3/5] 正在暂存文件...
git add .

:: 交互式输入提交信息
set /p msg="请输入提交信息 (直接回车则默认为 'Auto sync'): "
if "%msg%"=="" set msg=Auto sync

git commit -m "%msg%"

:: 【关键修复】：将当前本地分支强制重命名为我们要推送的名称 (main)
git branch -M %BRANCH%

echo [4/5] 正在推送到远程仓库 (%BRANCH%)...
git push -u origin %BRANCH% --force

if %errorlevel% equ 0 (
    echo.
    echo ==========================================
    echo [成功] 代码已成功强制推送到 GitHub！
    echo ==========================================
) else (
    echo.
    echo [错误] 推送失败，请检查网络连接或代理设置。
)

pause
@echo off
title NEETBOT
echo Starting NEETBOT local web app...
cd /d "%~dp0"
start "" "%cd%\dist\index.html"
exit

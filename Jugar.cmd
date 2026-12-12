@echo off
rem Lanza Era de las Guerras en el navegador (Node portable de este equipo).
set "PATH=%LOCALAPPDATA%\nodejs-portable\node-v26.13.1-win-x64;%PATH%"
cd /d "%~dp0"
if not exist node_modules call npm install
call npx vite --port 5200 --open

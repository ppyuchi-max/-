@echo off
:: Node.js 경로를 임시로 추가하여 PATH 미반영 상태에서도 동작하게 만듭니다.
set "PATH=C:\Program Files\nodejs;%PATH%"
cd /d "%~dp0"
echo 고려대학교 서어서문학과 독서/학술 자료 관리 시스템을 시작합니다...
npm start

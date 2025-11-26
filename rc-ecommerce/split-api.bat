@echo off
echo Creating API folder structure...

mkdir src\api 2>nul

echo Splitting api.js into separate files...
echo Done! Now manually move the code or run the Node script.
echo.
echo Next steps:
echo 1. Run: node split-api-script.js
echo 2. Update imports in components
pause

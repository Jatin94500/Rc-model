@echo off
echo Creating complete mobile app structure...

cd rc-ecommerce\src

mkdir mobile 2>nul
mkdir mobile\pages 2>nul
mkdir mobile\components 2>nul
mkdir mobile\styles 2>nul
mkdir mobile\layouts 2>nul

echo. > mobile\styles\mobile.css
echo. > mobile\components\MobileBottomNav.js
echo. > mobile\components\MobileHeader.js
echo. > mobile\components\MobileProductCard.js
echo. > mobile\layouts\MobileLayout.js
echo. > mobile\pages\MobileHomePage.js
echo. > mobile\pages\MobileProductsPage.js
echo. > mobile\pages\MobileCartPage.js
echo. > mobile\pages\MobileProfilePage.js

echo Mobile structure created successfully!
echo.
echo Files created:
echo - mobile/styles/mobile.css
echo - mobile/components/MobileBottomNav.js
echo - mobile/components/MobileHeader.js
echo - mobile/components/MobileProductCard.js
echo - mobile/layouts/MobileLayout.js
echo - mobile/pages/MobileHomePage.js
echo - mobile/pages/MobileProductsPage.js
echo - mobile/pages/MobileCartPage.js
echo - mobile/pages/MobileProfilePage.js
echo.
echo Run this batch file, then I'll populate the files!
pause

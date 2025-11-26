@echo off
echo Creating functions folder structure...

mkdir functions\src 2>nul
mkdir functions\src\routes 2>nul
mkdir functions\src\middleware 2>nul
mkdir functions\src\controllers 2>nul
mkdir functions\src\config 2>nul
mkdir functions\src\services 2>nul

echo Creating files...

type nul > functions\src\config\firebase.js
type nul > functions\src\config\database.js
type nul > functions\src\middleware\auth.js
type nul > functions\src\middleware\errorHandler.js
type nul > functions\src\routes\auth.js
type nul > functions\src\routes\products.js
type nul > functions\src\routes\categories.js
type nul > functions\src\routes\banners.js
type nul > functions\src\routes\orders.js
type nul > functions\src\routes\cart.js
type nul > functions\src\routes\wishlist.js
type nul > functions\src\routes\reviews.js
type nul > functions\src\routes\qna.js
type nul > functions\src\routes\users.js
type nul > functions\src\routes\coupons.js
type nul > functions\src\routes\upload.js
type nul > functions\src\routes\payment.js
type nul > functions\src\routes\analytics.js
type nul > functions\src\routes\notifications.js
type nul > functions\src\routes\inventory.js
type nul > functions\src\routes\featured.js
type nul > functions\src\routes\trending.js
type nul > functions\src\routes\deals.js
type nul > functions\src\routes\settings.js
type nul > functions\src\routes\homepage.js
type nul > functions\src\routes\paymentMethods.js
type nul > functions\src\routes\search.js
type nul > functions\src\routes\realtime.js
type nul > functions\src\controllers\authController.js
type nul > functions\src\controllers\productController.js
type nul > functions\src\controllers\orderController.js
type nul > functions\src\controllers\cartController.js
type nul > functions\src\controllers\wishlistController.js
type nul > functions\src\controllers\reviewController.js
type nul > functions\src\controllers\userController.js
type nul > functions\src\controllers\paymentController.js
type nul > functions\src\controllers\uploadController.js
type nul > functions\src\services\emailService.js
type nul > functions\src\services\paymentService.js
type nul > functions\src\services\notificationService.js
type nul > functions\index.js
type nul > functions\package.json
type nul > functions\.env

echo Done! Functions folder structure created.
pause

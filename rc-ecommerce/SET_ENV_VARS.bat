@echo off
echo Setting Firebase Functions Environment Variables...

firebase functions:config:set ^
  database.url="https://winghobbieslko-default-rtdb.firebaseio.com" ^
  storage.bucket="winghobbieslko.firebasestorage.app" ^
  razorpay.key_id="rzp_test_Rn2zVHuPW7GyVr" ^
  razorpay.key_secret="ekBp5bVfPpAZlHt5uy2wrNK4" ^
  email.user="winghobbieslko@gmail.com" ^
  email.pass="esih jalv gyal qyww"

echo.
echo Environment variables set! Now deploy with:
echo firebase deploy --only functions
pause

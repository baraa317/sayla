# متجر الملابس

## التشغيل على جهازك (localhost)
1. افتح الطرفية (Terminal / CMD) داخل هذا المجلد.
2. شغّل:  python -m http.server 8000   (أو: npx serve .)
3. افتح بالمتصفح:  http://localhost:8000
لوحة التحكم: http://localhost:8000/#admin  

## الملفات
- js/data.js   المنتجات والتصنيفات والإعدادات (المنشورة)
- js/app.js    واجهة المتجر
- js/admin.js  لوحة التحكم
- js/db.js     طبقة البيانات (بتتبدّل لما نربط Firebase)
- js/art.js    رسومات القطع
- css/style.css

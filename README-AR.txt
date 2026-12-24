CYBERVORTX ACADEMY — نسخة HTML / CSS / JavaScript + Supabase

محتويات المشروع:
- index.html: واجهة تسجيل الدخول ولوحة الأكاديمية.
- style.css: تصميم داكن بطابع Cyber مع ألوان سماوية وزرقاء.
- script.js: تسجيل الدخول وعرض الكورسات والدروس وإدارتها.
- supabase-setup.sql: إعداد قاعدة البيانات والصلاحيات.
- vercel.json: إعدادات نشر الموقع كواجهة Static على Vercel.

مهم قبل التشغيل:
1) افتح Supabase ثم Project Settings > API.
2) انسخ Project URL وضعه في SUPABASE_URL داخل script.js.
3) انسخ Publishable key (أو anon public key القديم) وضعه في SUPABASE_ANON_KEY.
4) لا تضع service_role أو Secret key في script.js أو GitHub إطلاقًا.
5) افتح SQL Editor وشغّل supabase-setup.sql.
6) أنشئ حساب Owner من Authentication > Users.
7) نفّذ استعلام تعيين Owner في آخر ملف SQL بعد وضع بريد حسابك بدل YOUR_OWNER_EMAIL.
8) سجّل الدخول من الموقع ببريد وكلمة مرور حساب Supabase.

إنشاء Admin:
1) أنشئ حساب المستخدم من Authentication > Users أولًا.
2) سجّل الدخول بحساب Owner في الموقع.
3) من SQL Editor شغّل:
   select public.set_academy_role('admin-email@example.com','admin');
   واستبدل البريد ببريد حساب الأدمن.
   لإعادته لطالب استخدم role = 'student'.

نشر Vercel:
1) ارفع ملفات هذا المجلد إلى GitHub repository جديد.
2) تأكد من عدم رفع أي ملف .env أو مفاتيح سرية.
3) في Vercel اختر Add New > Project ثم استورد المستودع.
4) Framework Preset: Other. لا تحتاج Build Command ولا Output Directory مخصص.
5) اضغط Deploy.

حدود هذه النسخة:
- تسجيل الدخول بالبريد وكلمة المرور عبر Supabase Auth.
- Owner/Admin يستطيعان إضافة وحذف الكورسات والدروس.
- الطالب يرى المحتوى المنشور فقط.
- روابط الفيديو وPDF تُضاف كرابط خارجي. هذه النسخة لا ترفع الملفات بنفسها.
- حسابات الطلاب تُنشأ من Supabase Auth. لا يوجد في هذه النسخة نظام أكواد طلاب.
- لا يوجد في هذه النسخة استنساخ كامل لكل خصائص السيرفر القديم؛ إنها بداية واجهة ثابتة مرتبطة بقاعدة البيانات.

أمان:
- لا تشارك كلمات المرور أو مفاتيح Supabase السرية.
- المفتاح المسموح داخل الواجهة هو Publishable/anon فقط مع تفعيل RLS كما في ملف SQL.
- فعّل تأكيد البريد وإعدادات الحماية المناسبة في Supabase قبل فتح التسجيل للعامة.

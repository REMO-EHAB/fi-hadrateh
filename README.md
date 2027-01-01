# في حضرته — مسابقة القراءة

موقع المسابقة: أسبوع ← ٧ أيام ← كل يوم ٣ محطات (الإنجيل، التوراة، المزامير).
كل محطة فيها إشارة القراية، تفسير قصير، وعلامة «خلصته». وآخر الأسبوع سؤالين.

نص الكتاب مش على الموقع — الطلبة معاهم النسخة الورقية.

## التشغيل

```bash
npm install
cp .env.example .env      # وحط مفاتيح سوبابيز
npm run dev
```

## Supabase (مرة واحدة)

1. اعمل مشروع جديد.
2. Authentication → Providers → Email: اقفل **Confirm email** (الدخول بالموبايل والباسورد، ومفيش إيميل حقيقي ورا الحساب).
3. SQL Editor → شغّل `supabase/schema.sql`.
4. بعد ما تعمل حسابك من الموقع، خلّي حسابك مشرف:
   `update public.profiles set role = 'admin' where phone = '201281649807';`

## متغيرات البيئة

| المتغير | فين |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | نفس المكان (anon public) |
| `SUPABASE_URL` | نفس المكان (للفنكشن) |
| `SUPABASE_SERVICE_ROLE_KEY` | نفس المكان (service_role — سري، على السيرفر بس) |

## النشر

Vercel → مشروع جديد من الريبو → حط المتغيرات الأربعة → Deploy.
`vercel.json` فيه rewrite للـ SPA، و`/api/admin` فنكشن بتشتغل بمفتاح السيرفر.

## البنية

```
src/
  data/days.ts        خطة القراية (٧ أيام × ٣ محطات)
  data/commentary.ts  التفسير القصير لكل جزء (٢١ جزء)
  lib/supabase.ts     العميل + تحويل الموبايل لإيميل داخلي
  lib/session.tsx     الدخول، البروفايل، والتقدم
  pages/Auth.tsx      تسجيل / دخول
  App.tsx             الأسبوع، اليوم، الأسئلة، لوحة المشرف
api/admin.ts          قراءة الطلبة وتغيير الباسورد (service role)
supabase/schema.sql   الجداول والسياسات
```

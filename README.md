# Lawaty 2027 (نظام ٢٠٢٧) 🚀

تطبيق ويب تقدمي (PWA) شخصي ليوسف اللواتي (لواتي) لتتبع وتنفيذ والاحتفال بـ ٢١ هدف أسطوري لعام ٢٠٢٧، مع مزامنة لحظية (Real-Time Sync) والعمل بدون إنترنت (Offline-First).

---

## المميزات الأساسية
- **تصميم عربي مصري (RTL)** داكن بالكامل (`#08080A`) مع إمكانية التبديل للوضع الفاتح وخط `Cairo`.
- **تطبيق PWA قابل للتثبيت** على الموبايل والكمبيوتر عبر `app/manifest.ts` و `public/sw.js` بدون إضافات Webpack هشة.
- **مزامنة لحظية + أوفلاين** باستخدام Firebase Auth + Cloud Firestore (`persistentLocalCache`).
- **تحفيز وألعاب (Gamification)**: نظام XP، رتب، أوسمة، مؤشر الوتيرة، عد تنازلي لنهاية ٢٠٢٧، مولد الحماس، بطاقة إنجاز 9:16 للستوري، واحتفالات عند إكمال الأهداف والأقسام والـ ١٠٠٪.
- **وضع حفظ محلي تلقائي** لو مفاتيح Firebase مش موجودة (بدون أي أعطال في البناء أو التشغيل).

---

## إعداد Firebase (خطة Spark المجانية)

1. أنشئ مشروع جديد في [Firebase Console](https://console.firebase.google.com/).
2. فعّل **Authentication** ← **Sign-in method** ← **Google**.
3. أنشئ قاعدة بيانات **Cloud Firestore** في وضع Production.
4. أضف قواعد الأمان التالية في تبويب **Firestore Database → Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

5. انسخ ملف `.env.example` إلى `.env.local` وضع قيم تطبيق الويب من إعدادات مشروع Firebase:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_OWNER_EMAIL=your-email@gmail.com
```

---

## النشر على Vercel

1. ارفع المشروع على GitHub أو اربطه مباشرة بـ Vercel.
2. في **Project Settings → Environment Variables** على Vercel، أضف المتغيرات السبعة المذكورة أعلاه.
3. تأكد من إضافة دومين Vercel الخاص بك (مثل `lawaty-2027.vercel.app`) داخل Firebase Console تحت **Authentication → Settings → Authorized domains**.
4. اضغط **Deploy**!

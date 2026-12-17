# بناء زاد لأندرويد وآيفون

توجد مشاريع أندرويد وآيفون فعلية هنا باستخدام Capacitor 9.2.0، مع بقاء نسخة الويب في المشروع الرئيسي.

## Automatic APK builds with GitHub Actions

The workflow in `.github/workflows/build-apk.yml` builds a debug-signed Android APK on every push to the connected GitHub repository. You can also open **Actions → Build Android APK → Run workflow** to start it manually on a branch containing the workflow.

After a successful run, download **zad-android-debug-<run number>** from the run's **Artifacts** section, extract the ZIP, and install `app-debug.apk` on an Android device. Artifacts remain available for 14 days. GitHub Actions must be enabled for the repository; manual runs require the workflow to exist on its default branch.

The workflow uses Java 21, Bun 1.4.5, the committed mobile lockfile, the existing Gradle wrapper, and the Android platform specified in `android/variables.gradle`. It synchronizes only Android and does not change financial features or build the hosted web server into the APK. No release keystore or private credentials are required. Debug signing is for testing; production APK/AAB distribution still needs your own signing key. Updating the hosted app still requires publishing it separately.

This workflow has been validated locally, but a successful APK compilation must be confirmed by running it in GitHub with its Android toolchain.

## طبيعة نسخة الهاتف وحدودها

- تفتح النسخة التطبيق المنشور عبر HTTPS: `https://zaad1.lovable.app`؛ انشر آخر التعديلات قبل تجربة الهاتف.
- هذه نسخة تغليف للتطبيق المستضاف، وليست خادمًا داخل الهاتف؛ تحتاج إلى الإنترنت للفتح. حفظ بيانات الزائر محليًا لا يضمن فتح التطبيق دون إنترنت.
- المزامنة وخادم MCP يظلان مستضافين ولا تُنسخ الأسرار إلى الهاتف.
- Google قد يمنع تسجيل الدخول في النوافذ المضمّنة؛ استخدم البريد وكلمة المرور حاليًا. دعم Google الأصلي يحتاج متصفح النظام وربط عودة آمن واختبارًا على الأجهزة قبل الإصدار.
- التنبيهات الحالية تعمل أثناء فتح التطبيق فقط؛ لا توجد تنبيهات هاتف أصلية في الخلفية في هذه النسخة.
- قابلية البناء لا تضمن قبول المتاجر؛ قد تتطلب آبل وظائف أصلية إضافية وسياسة خصوصية وحذف الحساب.

## تجهيز الملفات

بعد تنزيل المصدر وتثبيت Bun، من جذر المشروع:

```sh
bun install --frozen-lockfile
bun run mobile:install
bun run mobile:sync
```

لا تستخدم `dist/client` كمجلد مستقل للهاتف: تطبيق TanStack Start يحتاج إلى الخادم المستضاف ولا ينتج صفحة HTML مستقلة من ملفات العميل وحدها.

## أندرويد: APK وAAB

المتطلبات: Android Studio المتوافق مع Capacitor 9، وJDK 21، وAndroid SDK 37. الحد الأدنى للأجهزة Android 8 (API 26). إعدادات الأدوات الدقيقة في `android/variables.gradle` وملفات Gradle.

```sh
bun run mobile:android
```

ثبّت أدوات SDK التي يطلبها Android Studio، ثم نفّذ Gradle Sync واختبر على محاكي وهاتف. لإنتاج APK تجريبي بعد إعداد الأدوات:

```sh
bun run mobile:apk
```

الناتج: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`؛ ليس إصدار متجر.

للإصدار الموقّع: Android Studio → Build → Generate Signed App Bundle or APK، واختر APK للتثبيت أو AAB لـ Google Play. أنشئ مفتاح التوقيع واحفظه وكلمات مروره خارج المستودع. لا يجهز `bun run --cwd mobile aab:release` توقيع المتجر بمفرده.

## آيفون: Xcode وIPA

المتطلبات: Mac وXcode الموافق لمتطلبات Capacitor 9، وiOS 16 فأحدث. يستخدم المشروع Swift Package Manager.

```sh
bun run mobile:ios
```

اختر فريق التوقيع في Xcode وعدّل معرف `com.zad.app` إن كان غير متاح. اختبر على محاكي وهاتف، ثم Product → Archive → Distribute App للتصدير أو TestFlight. التوزيع المعتاد يحتاج عضوية Apple Developer وتوقيعًا مناسبًا.

## الأيقونات والتحقق قبل الإصدار

أيقونات زاد للويب في `public/icons` في المشروع الرئيسي. مشاريع الهاتف تحتوي حاليًا أيقونات القالب؛ استبدلها من Android Studio وXcode قبل إصدار المتجر.

تم توليد المنصتين وتشغيل `cap sync` بنجاح. لم يُنتج APK أو IPA هنا لعدم توفر Android SDK/JDK أو macOS/Xcode. اختبار المتصفح لا يعوض اختبار الهاتف.

افحص قبل الإصدار: دخول البريد، المزامنة بين جهازين، إضافة مصروف ودفع قسط والتراجع، رفع صورة، تصدير واستيراد نسخة، زر الرجوع والمساحات الآمنة.

## تثبيت نسخة الويب

ملف البيان وأيقونات الشاشة الرئيسية جاهزة. بعد النشر يمكن إضافة زاد إلى الشاشة الرئيسية من المتصفح (في Safari عبر المشاركة). لم تتم إضافة تخزين صفحات دون اتصال أو ضمان تثبيت تلقائي في كل متصفح.
## وصول التحديثات إلى التطبيق المثبت

تعديلات الواجهات والميزات المستضافة تصل بعد نشر التحديث في Lovable وفتح التطبيق مجددًا أو إعادة تحميله؛ التعديل في المعاينة وحده لا يحدّث النسخة المثبتة. لا تُستبدل شاشة مفتوحة أثناء إدخال مصروف تلقائيًا حتى لا تُفقد البيانات غير المحفوظة.

تغييرات الأيقونة الأصلية والأذونات وإضافات الهاتف وإصدار Capacitor تحتاج إلى بناء APK جديد وتثبيته، أو إصدار آيفون جديد. البناء الحالي لا يحتوي نظام تنزيل أو تثبيت تحديثات APK داخليًا؛ لا يستطيع تجاوز إذن أندرويد أو قواعد آبل.

مسح الفواتير يتطلب تسجيل الدخول والإنترنت وموافقة المستخدم قبل إرسال الصورة إلى OpenAI عبر Lovable AI. الصور لا تُحفظ في زاد، والنتائج تحتاج مراجعة قبل تسجيل المصروف. تُختبر الكاميرا ورفع الصور على هاتف فعلي قبل إصدار المتجر.

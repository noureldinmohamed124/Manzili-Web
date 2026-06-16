# Requirements Document

## Introduction

منزلي (Manzili) هو سوق خدمات منزلية مبني بـ React + Vite + TypeScript مع Tailwind CSS وZustand وAxios. يدعم التطبيق أربعة أدوار: مشتري (Buyer)، بائع/مزود خدمة (Seller/Provider)، مدير (Admin)، ومندوب توصيل (DeliveryAgent).

هذا المستند يغطي متطلبات إصلاح الأخطاء الحرجة (6 bugs) وإعادة التصميم الشاملة (6 design requirements) لضمان تطبيق يعمل بدون أخطاء وبتصميم عالمي وأنيق.

---

## Glossary

- **App**: تطبيق منزلي (React + Vite + TypeScript)
- **Router**: نظام التوجيه المبني على React Router v7
- **AuthStore**: مخزن Zustand المسؤول عن حالة المصادقة وبيانات المستخدم
- **CartStore**: مخزن Zustand المسؤول عن سلة التسوق
- **NotificationStore**: مخزن Zustand المسؤول عن الإشعارات
- **RoleGuard**: مكوّن React يحمي المسارات بناءً على دور المستخدم
- **API**: خادم الـ backend على `https://manzili-app.runasp.net/api/`
- **AccessToken**: رمز JWT قصير الأمد مخزّن في AuthStore (memory)
- **RefreshToken**: رمز JWT طويل الأمد مخزّن في localStorage عبر Zustand persist
- **Buyer**: مستخدم بدور "Buyer" (role=1 في الـ backend)
- **Seller**: مستخدم بدور "Provider" في الـ API، يُعرض كـ "Seller" في الواجهة (role=2)
- **Admin**: مستخدم بدور "Admin" (role=3 في الـ backend)
- **DeliveryAgent**: مستخدم بدور "DeliveryAgent"
- **Service**: خدمة منزلية معروضة في السوق
- **Order**: طلب شراء خدمة من المستخدم
- **Cart**: سلة التسوق التي تحتوي على الخدمات المختارة
- **DashboardStats**: بيانات إحصائية للوحة تحكم الأدمن من endpoint `/admin/dashboard`
- **ThemeProvider**: مزوّد React للتحكم في الوضع المظلم/المضيء
- **LanguageProvider**: مزوّد React للتحكم في اللغة (عربي/إنجليزي)
- **AnimationSystem**: منظومة الـ animations المبنية على framer-motion
- **EGP**: الجنيه المصري عملة التطبيق
- **CTA**: زر الدعوة للعمل بلون `#DD643C` الأساسي

---

## Requirements

### Requirement 1: إصلاح خطأ تحديث صفحة تسجيل الدخول

**User Story:** كمستخدم، أريد أن أرى رسالة خطأ واضحة عند إدخال بيانات غلط في تسجيل الدخول، بدون أن تُحدَّث الصفحة أو تُمسح البيانات التي كتبتها.

#### Acceptance Criteria

1. WHEN يُدخل المستخدم بيانات تسجيل دخول غير صحيحة، THE SignInPage SHALL تعرض رسالة خطأ inline داخل الصفحة بدون full page refresh
2. WHEN يحدث خطأ في تسجيل الدخول، THE SignInPage SHALL تحتفظ بقيم حقلي البريد الإلكتروني وكلمة المرور كما هي
3. WHEN يُرسل نموذج تسجيل الدخول، THE SignInPage SHALL تمنع السلوك الافتراضي للنموذج (preventDefault) وتعالج الطلب عبر JavaScript
4. IF أعاد الـ API استجابة بـ status 400 أو 401، THEN THE SignInPage SHALL تعرض رسالة الخطأ من `response.data.message` أو رسالة افتراضية بالعربية
5. WHEN يبدأ طلب تسجيل الدخول، THE SignInPage SHALL تُظهر مؤشر تحميل (loading spinner) وتُعطّل زر الإرسال
6. WHEN ينتهي طلب تسجيل الدخول (نجاح أو فشل)، THE SignInPage SHALL تُعيد تفعيل زر الإرسال وتُخفي مؤشر التحميل

### Requirement 2: إصلاح لوحة تحكم الأدمن الفارغة

**User Story:** كمدير نظام، أريد أن أرى إحصائيات المنصة الحقيقية في لوحة التحكم عند تسجيل الدخول، بدلاً من لوحة فارغة.

#### Acceptance Criteria

1. WHEN يفتح الأدمن صفحة `/admin/hub`، THE AdminHubPage SHALL تستدعي `GET /admin/dashboard` وتعرض البيانات المُستلمة
2. WHEN تنجح استجابة الـ API، THE AdminHubPage SHALL تعرض: إجمالي المستخدمين، البائعين النشطين، طلبات اليوم، إيرادات اليوم، المدفوعات المعلقة، والشكاوى المفتوحة
3. IF أعادت الـ API بيانات بقيمة null أو undefined، THEN THE AdminHubPage SHALL تعرض القيمة `0` كقيمة افتراضية لكل إحصائية
4. WHEN يفشل طلب الـ API، THE AdminHubPage SHALL تعرض رسالة خطأ مع زر "إعادة المحاولة"
5. WHILE يتم تحميل البيانات، THE AdminHubPage SHALL تعرض skeleton loading cards بدلاً من شاشة فارغة
6. THE AdminHubPage SHALL تعرض بطاقات الإحصائيات (StatCards) والروابط السريعة (QuickLinks) بعد اكتمال التحميل

### Requirement 3: إصلاح تجمّد الصفحات (Page Freeze)

**User Story:** كمستخدم، أريد أن تعمل جميع صفحات التطبيق بسلاسة بدون تجمّد أو توقف عند التنقل بين الصفحات.

#### Acceptance Criteria

1. WHEN يتنقل المستخدم بين الصفحات، THE Router SHALL يُلغي جميع طلبات الـ API الجارية (in-flight requests) للصفحة السابقة باستخدام AbortController
2. WHEN يُفكّك (unmount) أي مكوّن يحتوي على useEffect مع طلبات API، THE Component SHALL يُنظّف (cleanup) الطلبات الجارية لمنع تحديث state على مكوّن غير مُركَّب
3. IF حدث خطأ في طلب API بسبب إلغاء الطلب (AbortError)، THEN THE Component SHALL يتجاهل الخطأ ولا يُحدّث الـ state
4. WHEN تُحمَّل صفحة الخدمات، THE ServicesPage SHALL تُكمل التحميل خلال 30 ثانية كحد أقصى أو تعرض رسالة خطأ
5. THE App SHALL لا تُسبّب memory leaks من خلال event listeners أو subscriptions غير مُنظَّفة في useEffect hooks

### Requirement 4: إصلاح وظيفة إيقاف/حظر المستخدمين

**User Story:** كمدير نظام، أريد أن أتمكن من إيقاف أو حظر المستخدمين بنجاح من خلال لوحة التحكم.

#### Acceptance Criteria

1. WHEN يضغط الأدمن على زر "إيقاف" ويُدخل السبب ويؤكد، THE AdminUsersPage SHALL ترسل `PATCH /admin/users/{id}/status` مع `{ status: "Suspended", reason: "..." }`
2. WHEN يضغط الأدمن على زر "حظر" ويُدخل السبب ويؤكد، THE AdminUsersPage SHALL ترسل `PATCH /admin/users/{id}/status` مع `{ status: "Banned", reason: "..." }`
3. WHEN تنجح عملية تغيير الحالة، THE AdminUsersPage SHALL تُحدّث قائمة المستخدمين فوراً وتعرض رسالة نجاح
4. IF أعاد الـ API خطأ عند تغيير حالة المستخدم، THEN THE AdminUsersPage SHALL تعرض رسالة الخطأ من الـ API بدلاً من رسالة عامة
5. WHEN يكون حقل "سبب الإجراء" فارغاً، THE AdminUsersPage SHALL تُعطّل زر التأكيد وتمنع إرسال الطلب
6. THE AdminUsersPage SHALL تعرض حالة المستخدم المحدّثة (نشط/موقوف/محظور) فور نجاح العملية بدون الحاجة لإعادة تحميل الصفحة

### Requirement 5: إصلاح وظيفة البحث

**User Story:** كمستخدم، أريد أن يعمل البحث في جميع صفحات التطبيق بشكل صحيح وأن تظهر نتائج ذات صلة.

#### Acceptance Criteria

1. WHEN يكتب المستخدم في حقل البحث في صفحة الخدمات، THE ServicesPage SHALL تنتظر 450ms (debounce) ثم ترسل `GET /services/search?query={term}`
2. WHEN يكتب الأدمن في حقل البحث في صفحة المستخدمين، THE AdminUsersPage SHALL تنتظر 450ms ثم ترسل `GET /admin/users?search={term}`
3. WHEN يكتب الأدمن في حقل البحث في صفحة الخدمات الإدارية، THE AdminServicesPage SHALL تنتظر 450ms ثم ترسل `GET /admin/services?search={term}`
4. WHEN تُعاد نتائج البحث، THE SearchResults SHALL تعرض النتائج في نفس تخطيط الشبكة (grid) المستخدم للعرض العادي
5. WHEN لا توجد نتائج للبحث، THE SearchResults SHALL تعرض رسالة "لا توجد نتائج" مع اقتراح مسح البحث
6. WHEN يمسح المستخدم نص البحث، THE Page SHALL تعود لعرض القائمة الكاملة تلقائياً
7. THE useDebounce hook SHALL يُلغي الـ timeout السابق عند كل تغيير في قيمة البحث لمنع طلبات API زائدة

### Requirement 6: إصلاح وظيفة الفلترة

**User Story:** كمستخدم، أريد أن تعمل فلاتر الفئات والحالة والدور في جميع الصفحات بشكل صحيح.

#### Acceptance Criteria

1. WHEN يختار المستخدم فئة من قائمة الفئات في صفحة الخدمات، THE ServicesPage SHALL ترسل `GET /services?categoryId={id}` وتعرض الخدمات المفلترة
2. WHEN يختار الأدمن دوراً من فلتر الأدوار في صفحة المستخدمين، THE AdminUsersPage SHALL ترسل `GET /admin/users?role={role}` وتعرض المستخدمين المفلترين
3. WHEN يختار الأدمن حالة من فلتر الحالة في صفحة المستخدمين، THE AdminUsersPage SHALL ترسل `GET /admin/users?status={status}` وتعرض المستخدمين المفلترين
4. WHEN يُطبَّق أي فلتر، THE Page SHALL تُعيد تعيين رقم الصفحة إلى 1 تلقائياً
5. WHEN يضغط المستخدم على "مسح الفلاتر"، THE Page SHALL تُعيد تعيين جميع قيم الفلاتر إلى القيم الافتراضية وتُعيد جلب البيانات
6. WHEN تُطبَّق فلاتر متعددة في نفس الوقت، THE API Request SHALL تُرسل جميع معاملات الفلترة في نفس الطلب

### Requirement 7: نظام الـ Animations

**User Story:** كمستخدم، أريد أن أرى animations سلسة وجميلة في جميع أنحاء التطبيق تجعل التجربة ممتعة وغير تقليدية.

#### Acceptance Criteria

1. WHEN تُحمَّل أي صفحة، THE AnimationSystem SHALL تُطبّق fade-in + slide-up animation على المحتوى الرئيسي بـ staggered delay بين العناصر
2. WHEN يمرّر المستخدم فوق بطاقة خدمة، THE ServiceCard SHALL تُطبّق hover animation: رفع البطاقة 4px مع تكبير الصورة 105% وإضافة shadow أعمق
3. WHEN تُحمَّل قائمة من العناصر (خدمات، مستخدمين، طلبات)، THE List SHALL تُطبّق staggered animation بـ delay 40ms بين كل عنصر
4. WHEN يُفتح أي modal أو dialog، THE Modal SHALL يظهر بـ scale animation من 0.8 إلى 1 مع fade-in
5. WHEN يُغلق أي modal، THE Modal SHALL يختفي بـ scale animation من 1 إلى 0.8 مع fade-out
6. WHEN يضغط المستخدم على أي زر CTA، THE Button SHALL تُطبّق whileTap scale 0.97 animation
7. WHEN تُحمَّل صفحة تسجيل الدخول، THE AuthLayout SHALL تعرض animated background مع floating shapes أو gradient animation
8. THE AnimationSystem SHALL تستخدم framer-motion حصرياً وتحترم `prefers-reduced-motion` لإمكانية الوصول

### Requirement 8: نظام الوضع المظلم والمضيء

**User Story:** كمستخدم، أريد أن أتمكن من التبديل بين الوضع المظلم والمضيء في أي وقت، وأن يتذكر التطبيق اختياري.

#### Acceptance Criteria

1. THE ThemeProvider SHALL تدعم ثلاثة أوضاع: `light`، `dark`، و`system` (يتبع إعداد نظام التشغيل)
2. WHEN يضغط المستخدم على زر تبديل الثيم، THE ThemeProvider SHALL تُبدّل بين light وdark وتحفظ الاختيار في localStorage
3. WHEN يُحمَّل التطبيق، THE ThemeProvider SHALL تقرأ الثيم المحفوظ من localStorage وتُطبّقه فوراً
4. WHEN يكون الوضع المظلم نشطاً، THE App SHALL تُطبّق class `dark` على `<html>` element وتستخدم ألوان dark mode في جميع المكوّنات
5. THE ThemeToggle component SHALL تعرض أيقونة شمس في الوضع المظلم وأيقونة قمر في الوضع المضيء مع smooth transition animation
6. WHILE الوضع المظلم نشط، THE AdminLayout SHALL تعرض sidebar وheader بألوان dark: خلفية `#1a1a2e` أو ما يعادلها
7. WHILE الوضع المظلم نشط، THE AuthLayout SHALL تعرض خلفية وبطاقات بألوان dark مناسبة مع الحفاظ على قابلية القراءة

### Requirement 9: نظام تبديل اللغة

**User Story:** كمستخدم، أريد أن أتمكن من التبديل بين العربية والإنجليزية في أي وقت، وأن يتغير اتجاه الصفحة (RTL/LTR) تلقائياً.

#### Acceptance Criteria

1. THE LanguageProvider SHALL تدعم لغتين: `ar` (عربي، RTL) و`en` (إنجليزي، LTR)
2. WHEN يضغط المستخدم على زر تبديل اللغة، THE LanguageProvider SHALL تُبدّل اللغة وتُحدّث `document.documentElement.dir` و`document.documentElement.lang` فوراً
3. WHEN تتغير اللغة، THE LanguageProvider SHALL تحفظ الاختيار في localStorage وتُطبّقه عند إعادة تحميل التطبيق
4. THE LanguageToggle component SHALL تعرض "EN" عند اللغة العربية و"عر" عند اللغة الإنجليزية مع smooth transition
5. WHEN تكون اللغة إنجليزية، THE App SHALL تعرض جميع النصوص الثابتة (labels، placeholders، messages) باللغة الإنجليزية
6. WHEN تكون اللغة عربية، THE App SHALL تعرض جميع النصوص الثابتة باللغة العربية
7. THE LanguageProvider SHALL توفر دالة `t(key)` لترجمة المفاتيح المعرّفة في قاموس الترجمة

### Requirement 10: إعادة تصميم صفحات المصادقة

**User Story:** كمستخدم جديد أو عائد، أريد أن أرى صفحات تسجيل الدخول والتسجيل بتصميم مبهر وإبداعي يعكس هوية التطبيق.

#### Acceptance Criteria

1. THE AuthLayout SHALL تعرض تصميماً مقسوماً (split layout) على الشاشات الكبيرة: جانب أيسر بـ animated gradient background مع branding، وجانب أيمن بالنموذج
2. THE AuthLayout SHALL تعرض animated floating shapes أو particles في الخلفية تتحرك بشكل سلس
3. THE SignInPage SHALL تعرض floating label animation: تتحرك الـ label للأعلى عند التركيز على الحقل أو وجود قيمة
4. THE SignUpPage SHALL تعرض progress indicator يُظهر خطوات التسجيل (معلومات أساسية، اختيار الدور)
5. WHEN يُرسل النموذج بنجاح، THE AuthPage SHALL تعرض success animation قبل التوجيه للصفحة الرئيسية
6. THE AuthLayout SHALL تكون متجاوبة (responsive) وتعرض تصميماً مناسباً على الشاشات الصغيرة (mobile-first)
7. THE AuthLayout SHALL تدعم الوضع المظلم والمضيء مع ألوان مناسبة لكل وضع
8. THE AuthLayout SHALL تعرض زر تبديل اللغة وزر تبديل الثيم في الزاوية العلوية

### Requirement 11: التصميم الإبداعي الشامل

**User Story:** كمستخدم، أريد أن يكون التطبيق بأكمله بتصميم عالمي وأنيق وإبداعي في جميع الصفحات.

#### Acceptance Criteria

1. THE App SHALL تستخدم نظام ألوان متسق: `#DD643C` (primary)، `#ED8E3C` (warm)، `#769E66` (nature)، `#6B7B8C` (heading)
2. THE BuyerLayout SHALL تعرض bottom navigation bar على الموبايل مع animated active indicator
3. THE AdminLayout SHALL تعرض sidebar مع animated hover effects وactive state indicators
4. WHEN تُحمَّل الصفحة الرئيسية للمشتري، THE HomePage SHALL تعرض hero section مع gradient background وanimated text
5. THE ServiceCard SHALL تعرض تصميماً بـ rounded corners (2xl)، subtle shadow، وhover lift effect
6. THE App SHALL تستخدم glassmorphism effects في الـ modals والـ dropdowns في الوضع المظلم
7. THE App SHALL تعرض skeleton loading states بدلاً من spinners للمحتوى الرئيسي (بطاقات، جداول)
8. THE App SHALL تكون متجاوبة بالكامل على جميع أحجام الشاشات (mobile، tablet، desktop)

### Requirement 12: ضمان عمل التطبيق بدون أخطاء للنشر

**User Story:** كمطوّر، أريد أن يُبنى التطبيق ويعمل بدون أي TypeScript errors أو runtime errors لضمان نجاح النشر.

#### Acceptance Criteria

1. THE App SHALL تُبنى بنجاح باستخدام `tsc -b && vite build` بدون أي TypeScript compilation errors
2. THE App SHALL لا تعرض أي console errors أو warnings في بيئة الإنتاج
3. WHEN يُحمَّل التطبيق لأول مرة، THE App SHALL تعرض الصفحة الصحيحة خلال 3 ثوانٍ على اتصال إنترنت عادي
4. IF فشل أي طلب API، THEN THE App SHALL تعرض رسالة خطأ مناسبة بدلاً من crash أو شاشة بيضاء
5. THE App SHALL تتعامل مع جميع حالات null/undefined في بيانات الـ API بقيم افتراضية مناسبة
6. THE Router SHALL يُوجّه المستخدمين غير المصادق عليهم إلى `/signin` عند محاولة الوصول لأي صفحة محمية
7. THE App SHALL تُطبّق lazy loading للصفحات باستخدام `React.lazy` و`Suspense` لتحسين وقت التحميل الأولي

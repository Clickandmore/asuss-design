# نقل شاشات CVHub إلى تصميم أسس

نُقلت شاشات منصة CVHub إلى نظام تصميم لوحة أسس بنفس المنطق: الحالات والإجراءات والصلاحيات والمدد. البيانات كلها عينة وهمية من `kit/records-mock.js`.

## أين كل شاشة

| الشاشة | في الكيت | Blade المقترح في asuss |
|---|---|---|
| السير الذاتية (10 حالات، لوحة، وسائط، سجل السيرة، إجراءات الحالة) | `records.html#maids` | `records/index.blade.php` + JSON `MaidsController@index` |
| الحجوزات | `records.html#reservations` | + `ReservationsController@index` |
| جلسات الإرسال | `records.html#send-sessions` | + `SendSessionsController@index` |
| طلبات فك الربط | `records.html#unlink-requests` | + `UnlinkRequestsController@index` |
| الإلغاءات والإيقافات | `records.html#cancellations` | + `CvActionsController@index` |
| التنزيلات | `records.html#downloads` | + `DownloadsController@index` |
| المكاتب الخارجية / مكتب جديد | `records.html#agencies` / `agency-create.html` | + `RecruitmentOfficesController@index` / `ingaz/recruitment-offices/create.blade.php` |
| العملاء (الحجوزات، العقود، التنزيلات، الإشراف، المكرر) / طلبات الإشراف | `records.html#clients` / `#supervision` | + `ClientsController` / `SupervisionController` |
| عقود الاستقدام: «بانتظار ربط مساند» و«فشل الربط» و«أُلغي من المكتب الخارجي» | `records.html#recruitment/linkwait` | نفس قائمة العقود (لا قائمة ثانية) |
| تقرير «المكاتب الخارجية» / مؤشرات الرئيسية | `reports.html` / `dashboard.html` | `reports/index.blade.php` / `dashboard-new.blade.php` |
| إعدادات «السير الذاتية والمكاتب» | `settings.html` (القديمة: `settings-legacy.html`) | `ingaz/settings/index.blade.php` + `settings/partials/cvhub.blade.php` |
| القوائم المرجعية، قوالب السير، أسباب الإلغاء والإيقاف | `records.html#lookups` `#templates` `#reasons` | + `LookupsController` `CvTemplatesController` `ReasonsController` |
| صلاحيات «السير والحجوزات» | `role-edit.html` (مقترح CVHub؛ صلاحيات أسس كلها في `role-perms.html`) | `auth/roles/edit.blade.php` |
| بوابة المكتب الخارجي | `portal.html` `portal-maid-create.html` `portal-account.html` | `resources/views/agency/...` بحارس `agency` منفصل |
| سجل الربط (مرحلة انتقالية) | `records.html#integration` | + `CvHubLinksController` (من `cvhub_record_links` و`cvhub_inbox/outbox`) |

## ما لم يُنقل ولماذا

1. **محتوى الموقع في الإعدادات:** تبويب «الموقع والمحتوى» يفتح الشاشة القديمة `settings-legacy.html`. لم يكن ضمن المطلوب.
2. **شاشة جلسة الإرسال من الداخل:** اختيار السير وإرسال الدفعات واختيار القناة. القائمة واللوحة الجانبية موجودتان، لكن شاشة العمل نفسها تحتاج معرفة واجهة CVHub الفعلية، وهي غير موثقة عندنا.
3. **محرر قوالب السير:** القائمة والمعاينة موجودتان، ومحرر التخطيط والحقول لم يُنقل. شكل القالب يحدده CVHub، وفي الربط «template بيانات مصدر وليست قالبًا محليًا».
4. **مصفوفة الأسباب كتعديل مباشر:** تظهر كجدول بعلامة ✓ لكل إجراء، والتعديل زر «تعديل الإجراءات». لا توجد خانات اختيار داخل الجدول.
5. **الدمج والربط باختيار حر:** «دمج مع عنصر آخر» و«ربط بسجل موجود» تعرض مرشحين ثابتين في العينة. في asuss تحتاج بحثًا عن السجل، أي مسار JSON للمرشحين.
6. **استبدال العاملة في الحجز:** الزر موجود ويعرض رسالة فقط. اختيار العاملة البديلة يحتاج منتقي سير لم يُصمَّم بعد.
7. **إغلاق إضافة المكاتب والقوائم بعد الربط:** تقرير الربط يقول إنها تُقفل في أسس بعد الربط، وتبقى حقولها المالية فقط. صفحة «مكتب خارجي جديد» و«عنصر جديد» موجودتان للمرحلة الانتقالية وللمكاتب التي في أسس فقط. القفل يُطبّق بالصلاحية في asuss.
8. **ملفات العاملة الكاملة:** المعرض والفيديو يظهران كخانات حالة (موجود / ناقص). عارض الصور وتشغيل الفيديو لم يُصمَّما، ولا توجد واجهة معرض في asuss بعد.
9. **الدخول الموحد (SSO) وزر «العودة إلى أسس»:** منطق خادم بلا شاشة جديدة. الزر يبقى في القائمة كما هو.
10. **أوامر التشغيل** (`cvhub:sync`، `cvhub:review`، `cvhub:deliveries`…): أوامر سطر أوامر. «سجل الربط» يغطي المراجعة وإعادة المحاولة والتجاهل منها، والباقي يبقى للمسؤول التقني.

## ما تغيّر في الملفات المشتركة

- `asuss-records.js`: `sorts` و`board` و`group`، والإجراء ذو `reasons` (اختيار السبب داخل اللوحة)، و`href` في الإجراء، و`more` كدالة، و«المزيد» أسفل اللوحة.
- `kit-overrides.css`: كتل `CVHub: records` و`CVHub: forms` و`CVHub: reports` في آخر الملف.
- `build.py`: روابط القائمة الجديدة، والبوابة بقائمة مختصرة وحساب المكتب، و`<!-- include:records -->` لإعادة استخدام شاشة السجلات.

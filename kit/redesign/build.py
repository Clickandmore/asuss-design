#!/usr/bin/env python3
"""Build the redesigned screens (screens/dashboard.html, reports.html, records.html).

The sidebar and topbar are defined once here and written into each page as
static HTML, so every screen stays a plain file that maps to one Blade view.
Page content lives in kit/redesign/pages/<slug>.html.

    python3 kit/redesign/build.py
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGES = Path(__file__).resolve().parent / 'pages'

# Departments on the rail → sections in the panel → links.
# link: (label, href, key, count)   count: int, or ('alert', n)
# href '#' = screen not in the kit yet.
DEPTS = [
    ('home', 'الرئيسية', 'fa-house', [
        (None, [
            ('لوحة المعلومات', 'dashboard.html', 'dashboard', None),
            ('التقارير', 'reports.html', 'reports', None),
            ('المهام', 'records.html#tasks', None, 6),
            ('التعاميم', 'records.html#circulars', None, None),
            ('تعاميمي', 'records.html#my-circulars', None, ('alert', 2)),
            ('تصنيفات التعاميم', 'circular-terms.html', 'circular-terms', None),
        ]),
        ('اختصارات', [
            ('عقد استقدام جديد', 'recruitment-contract-create.html', None, None),
            ('عميل جديد', 'client-create.html', 'client-create', None),
            ('سيرة ذاتية جديدة', 'maid-create.html', None, None),
        ]),
    ]),
    ('rec', 'الاستقدام', 'fa-file-signature', [
        ('العملاء والطلبات', [
            ('العملاء', 'records.html#clients', None, None),
            ('طلبات الإشراف', 'records.html#supervision/pending', None, ('alert', 3)),
            ('الطلبات', 'records.html#orders', None, 12),
            ('طلبات الاسترجاع', 'records.html#orders/refund', None, None),
        ]),
        ('العقود حسب المرحلة', [
            ('العقود النشطة', 'records.html#recruitment', None, 42),
            ('جميع العقود', 'records.html#recruitment/all', None, 231),
            ('بانتظار الاعتماد', 'records.html#recruitment/approval', None, ('alert', 4)),
            ('بانتظار ربط مساند', 'records.html#recruitment/linkwait', None, 8),
            ('بانتظار اختيار العاملة', 'records.html#recruitment/nomaid', None, None),
            ('مساند', 'records.html#recruitment/msaned', None, 9),
            ('التفويض', 'records.html#recruitment/tafwed', None, 7),
            ('التفييز', 'records.html#recruitment/taffez', None, 5),
            ('التذكرة', 'records.html#recruitment/tazker', None, 4),
            ('الوصول', 'records.html#recruitment/arrival', None, 3),
            ('إعادة جدولة الرحلات', '#', None, None),
            ('تحت الضمان', 'records.html#recruitment/warranty', None, 89),
            ('بلاغات الهروب', '#', None, None),
            ('المرتجعة والملغية', 'records.html#recruitment/backcancel', None, 17),
            ('المحذوفة', 'recruitment-deleted.html', 'recruitment-deleted', None),
        ]),
        ('السير الذاتية', [
            ('جميع السير', 'records.html#maids', None, 820),
            ('إضافة سيرة', 'maid-create.html', 'maid-create', None),
            ('المحجوزة', 'records.html#maids/reserved', None, 23),
            ('باك اوت', 'records.html#maids/backout', None, 24),
            ('الحجوزات', 'records.html#reservations', None, 23),
            ('جلسات الإرسال', 'records.html#send-sessions', None, 6),
            ('طلبات فك الربط', 'records.html#unlink-requests/pending', None, ('alert', 4)),
            ('الإلغاءات والإيقافات', 'records.html#cancellations', None, None),
            ('التنزيلات', 'records.html#downloads', None, None),
            ('المعينات', '#', None, None),
        ]),
        ('المكاتب الخارجية', [
            ('المكاتب الخارجية', 'records.html#agencies', None, 42),
            ('مكتب خارجي جديد', 'agency-create.html', 'agency-create', None),
            ('يحتاج تسعير', 'records.html#agencies/pricing', None, ('alert', 2)),
        ]),
    ]),
    ('rent', 'التأجير', 'fa-handshake', [
        ('عقود التأجير', [
            ('جميع عقود التأجير', 'records.html#rent', None, 22),
            ('العقود المجمدة', 'records.html#rent/frozen', None, 2),
            ('تمديد بانتظار السداد', 'records.html#rent/awaiting_payment', None, ('alert', 3)),
            ('طلبات الإيجار', '#', None, None),
            ('سير الإيجار', '#', None, None),
            ('رواتب العاملات', '#', None, None),
            ('موارد بشرية التأجير', '#', None, None),
        ]),
        ('نقل الكفالة', [
            ('طلبات النقل', '#', None, None),
            ('فترة التجربة', '#', None, 5),
            ('تم النقل', '#', None, None),
            ('الطلبات المجمدة', '#', None, None),
            ('عقود الإجراءات', '#', None, None),
        ]),
        ('التأجير بالساعة', [
            ('لوحة الطلبات', '#', None, None),
            ('الزيارات', 'records.html#visits', None, ('alert', 26)),
            ('جدول الموظفين', 'hourly-schedule.html', 'hourly-schedule', None),
            ('التجديدات', '#', None, None),
            ('بلاغات تعذر التنفيذ', '#', None, None),
            ('الفرق والخدمات', '#', None, None),
        ]),
    ]),
    ('ops', 'التشغيل', 'fa-truck-fast', [
        ('الإيواء', [
            ('داخل الإيواء', 'records.html#shelter/in', None, 14),
            ('غادرت الإيواء', 'records.html#shelter/out', None, None),
            ('مرحلة الترحيل', 'records.html#shelter/deport', None, 3),
            ('أرشيف الإيواء', '#', None, None),
            ('مقرات الإيواء', '#', None, None),
        ]),
        ('اللوجستيك والسفر', [
            ('لوحة اللوجستيك', '#', None, None),
            ('طلبات الرحلات', '#', None, None),
            ('مسودة الحجوزات', '#', None, None),
            ('حجوزات الطيران', '#', None, None),
            ('اعتماد التذاكر', '#', None, None),
            ('توصيل العاملات', '#', None, None),
            ('الخدمات الطبية', '#', None, None),
        ]),
        ('النقل الداخلي', [
            ('طلبات النقل الداخلي', '#', None, None),
            ('سائقو النقل الداخلي', '#', None, None),
            ('تسعير النقل', '#', None, None),
            ('النقل الخاص بالشركة', '#', None, None),
        ]),
        ('سجلات', [
            ('تأشيرات الشركة', '#', None, None),
            ('الأرشيف الإلكتروني', '#', None, None),
        ]),
    ]),
    ('care', 'العملاء', 'fa-headset', [
        ('خدمة ما بعد البيع', [
            ('الشكاوى', 'records.html#complaints', None, ('alert', 5)),
            ('شكاوى الخارجية', '#', None, None),
            ('تحويلات العملاء', '#', None, None),
            ('طلبات إرجاع العقود', '#', None, None),
        ]),
        ('التواصل', [
            ('التقييمات', '#', None, None),
            ('سجل الرسائل', '#', None, None),
            ('تواصل معنا', '#', None, None),
        ]),
    ]),
    ('fin', 'المالية', 'fa-wallet', [
        ('التعميدات', [
            ('كل التعميدات', 'records.html#claims', None, 60),
            ('بانتظار الاعتماد', 'records.html#claims/pending', None, ('alert', 9)),
            ('الرسوم الحكومية', 'records.html#claims/gov', None, None),
        ]),
        ('الحسابات', [
            ('مالية العقود', '#', None, None),
            ('مالية التأجير', '#', None, None),
            ('مالية النقل', '#', None, None),
            ('مالية الخارجية', '#', None, None),
            ('مالية النقل الداخلي', '#', None, None),
            ('مالية الترحيل', '#', None, None),
            ('حوالات مساند', '#', None, None),
            ('بوابات الدفع', '#', None, None),
            ('العهد والأصول', '#', None, None),
        ]),
        ('الفيز', [
            ('سجل المصروفات', '#', None, None),
            ('مطابقة الفيز', '#', None, None),
            ('إدارة الفيز', '#', None, None),
        ]),
    ]),
    ('admin', 'الإدارة', 'fa-sliders', [
        ('فريق العمل', [
            ('الموظفون', 'records.html#employees', None, 39),
            ('المستخدمون', 'records.html#users', None, 24),
            ('أنواع الموظفين', 'employee-types.html', 'employee-types', None),
            ('الأدوار والصلاحيات', 'roles.html', 'roles', None),
            ('سجل النشاط', '#', None, None),
        ]),
        ('الإعدادات', [
            ('إعدادات النظام', 'settings-site.html', 'settings-site', None),
            ('محتوى الموقع', 'site-content.html', 'site-content', None),
            ('خدمات التطبيق', 'app-services.html', 'app-services', None),
            ('التخزين والمساحة', 'storage-settings.html', 'storage-settings', None),
            ('الرسائل النصية', 'sms-settings.html', 'sms-settings', None),
            ('إشعارات التطبيق', 'app-notifications.html', 'app-notifications', None),
            ('الترجمة والنصوص', '#', None, None),
        ]),
        ('البيانات الأساسية', [
            ('القوائم المرجعية', 'records.html#lookups', None, None),
            ('قالب السيرة الذاتية', 'cv-template.html', 'cv-template', None),
            ('أسباب الإلغاء', 'cancel-reasons.html', 'cancel-reasons', None),
            ('سجل الربط', 'records.html#integration', None, ('alert', 31)),
        ]),
    ]),
]

# بوابة المكتب الخارجي: same shell, a short menu, no Asuss client or finance data.
PORTAL = [
    ('portal', 'بوابة المكتب', 'fa-building-flag', [
        (None, [
            ('سير المكتب', 'portal.html#portal-maids', None, 64),
            ('إضافة سيرة', 'portal-maid-create.html', 'portal-maid-create', None),
            ('طلبات فك الربط', 'portal.html#portal-unlink', None, 2),
            ('الإلغاءات', 'portal.html#portal-cancellations', None, None),
            ('الحساب', 'portal-account.html', 'portal-account', None),
        ]),
    ]),
]

e = html.escape


def count_html(c):
    if c is None:
        return ''
    alert = isinstance(c, tuple)
    n = c[1] if alert else c
    cls = 'as-nav__count as-nav__count--alert' if alert else 'as-nav__count'
    return f'<span class="{cls} as-num">{n:,}</span>'


def dept_of(active, depts=None):
    for dept, _, _, sections in depts or DEPTS:
        for _, links in sections:
            if any(k == active for _, _, k, _ in links if k):
                return dept
    return 'home'


def sidebar(active, dept=None, nav=None, depts=None):
    """Rail (departments) + panel (pages of each department, one shown at a time)."""
    depts = depts or DEPTS
    cur = dept or dept_of(active, depts)
    rail, panes = [], []
    for dept, name, icon, sections in depts:
        on = dept == cur
        alerts = sum(c[1] for _, links in sections for _, _, _, c in links if isinstance(c, tuple))
        dot = f'<span class="as-rail__dot as-num">{alerts}</span>' if alerts else ''
        rail.append(f'<li><button class="as-rail__btn{" is-active" if on else ""}" type="button" data-dept="{dept}" '
                    f'aria-pressed="{"true" if on else "false"}" title="{e(name)}"><i class="fa-solid {icon}" aria-hidden="true"></i>'
                    f'<span>{e(name)}</span>{dot}</button></li>')
        out = [f'<section class="as-pane" data-dept="{dept}"{"" if on else " hidden"} aria-label="{e(name)}">',
               f'<p class="as-pane__title"><i class="fa-solid {icon}" aria-hidden="true"></i><span>{e(name)}</span></p>']
        for title, links in sections:
            out.append('<div class="as-nav__group">')
            if title:
                out.append(f'<p class="as-nav__label">{e(title)}</p>')
            out.append('<ul>')
            for label, href, key, count in links:
                is_cur = (key == active and key) or (nav and href == nav)
                cls = 'as-nav__link is-active' if is_cur else 'as-nav__link'
                aria = ' aria-current="page"' if is_cur else ''
                out.append(f'<li class="as-nav__item"><a class="{cls}" href="{href}"{aria}>'
                           f'<span class="as-nav__text">{e(label)}</span>{count_html(count)}</a></li>')
            out.append('</ul></div>')
        out.append('</section>')
        panes.append('\n'.join(out))
    cur_name = [n for d, n, _, _ in depts if d == cur][0]
    return '\n'.join(rail), '\n'.join(panes), cur_name


SHELL = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | أسس الإنجاز للاستقدام</title>
<link rel="icon" href="../assets/admin/assets/img/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
<link rel="stylesheet" href="../assets/admin/custom/kit-overrides.css">
{head}
</head>
<body class="as-app">
<a class="as-sr" href="#as-content">تخطَّ إلى المحتوى</a>
<div class="as-layout">

<aside class="as-sidebar" aria-label="القائمة الرئيسية">
  <div class="as-rail">
    <a class="as-rail__logo" href="dashboard.html" aria-label="أسس الإنجاز — لوحة المعلومات"><img src="../assets/web/assets/images/logo-mark-white.svg" alt=""></a>
    <ul class="as-rail__list">
{rail}
    </ul>
    <div class="as-rail__foot">
      <button class="as-rail__btn as-rail__toggle" type="button" data-as-toggle-panel aria-label="إخفاء أو إظهار القائمة" title="إخفاء أو إظهار القائمة"><i class="fa-solid fa-table-columns" aria-hidden="true"></i></button>
    </div>
  </div>
  <div class="as-panel">
    <div class="as-panel__head">
      <p class="as-panel__title">{cur_name}</p>
      <button class="as-iconbtn as-sidebar__close" type="button" data-as-close-nav aria-label="إغلاق القائمة"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="as-sidebar__search">
      <label class="as-flt">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <span class="as-sr">فلترة القائمة</span>
        <input id="as-nav-search" type="search" placeholder="فلترة القائمة" autocomplete="off">
        <button class="as-flt__x" type="button" data-as-nav-clear aria-label="مسح"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </label>
      <p class="as-panel__meta" aria-live="polite"></p>
    </div>
    <nav class="as-nav" data-current="{cur_dept}">
{panes}
      <div class="as-nav__empty"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><b></b><p>جرّب كلمة أخرى، مثل «رحلات» أو «طيران».</p><button class="as-lnk" type="button" data-as-nav-to-records><span></span><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button></div>
    </nav>
    <div class="as-panel__hint"><span><kbd>Enter</kbd>يفتح الأول</span><span><kbd>Esc</kbd>يمسح</span></div>
    <div class="as-me as-dd">
      <span class="as-avatar">{me_initial}</span>
      <div class="as-me__who"><b>{me_name}</b><small>{me_role}</small></div>
      <button class="as-iconbtn" type="button" data-as-dd aria-expanded="false" aria-haspopup="true" aria-label="حسابي"><i class="fa-solid fa-ellipsis"></i></button>
      <div class="as-dd__menu">
{me_menu}
      </div>
    </div>
  </div>
</aside>
<div class="as-overlay" aria-hidden="true"></div>

<div class="as-main">
  <header class="as-topbar">
    <button class="as-iconbtn as-topbar__menu" type="button" data-as-open-nav aria-label="فتح القائمة"><i class="fa-solid fa-bars"></i></button>
    <div class="as-topbar__title">
      <ol class="as-crumbs">{crumbs}</ol>
      <h1>{title}</h1>
    </div>
{search}
    <div class="as-topbar__actions">
      <div class="as-dd">
        <button class="as-btn as-btn--secondary as-topbar__new" type="button" data-as-dd aria-expanded="false" aria-haspopup="true" aria-label="إضافة جديد"><i class="fa-solid fa-plus" aria-hidden="true"></i><span>جديد</span></button>
        <div class="as-dd__menu">
          <p class="as-dd__head">إضافة جديد</p>
{new_menu}
        </div>
      </div>
      <span class="as-topbar__sep" aria-hidden="true"></span>
{tasks}
      <div class="as-dd">
        <button class="as-iconbtn" type="button" data-as-dd aria-expanded="false" aria-haspopup="true" aria-label="الإشعارات، 3 جديدة" title="الإشعارات"><i class="fa-regular fa-bell" aria-hidden="true"></i><span class="as-iconbtn__n as-num">3</span></button>
        <div class="as-dd__menu as-notes">
          <p class="as-dd__head">الإشعارات<a class="as-lnk" href="#" data-route="/admin/messages">عرض الكل</a></p>
{notes}
        </div>
      </div>
      <a class="as-iconbtn as-topbar__lang" href="#" data-route="/lang/en" hreflang="en" lang="en" title="English" aria-label="Switch to English">EN</a>
      <button class="as-iconbtn as-topbar__full" type="button" data-as-fullscreen aria-pressed="false" aria-label="ملء الشاشة" title="ملء الشاشة"><i class="fa-solid fa-expand" aria-hidden="true"></i></button>
      <div class="as-dd as-topbar__me">
        <button type="button" data-as-dd aria-expanded="false" aria-haspopup="true" aria-label="حسابي" title="{me_name}"><span class="as-avatar">{me_initial}</span></button>
        <div class="as-dd__menu">
{me_menu}
        </div>
      </div>
    </div>
  </header>

  <main class="as-content" id="as-content">
{body}
  </main>
</div>
</div>
<script src="../assets/admin/custom/asuss-ui.js"></script>
{search_js}{scripts}
<script src="../kit/kit.js"></script>
</body>
</html>
'''

# The search box of asuss itself (admin/layout/inc/quick_search.blade.php + quick-search.js/.css, copied unchanged):
# pages + records as you type, «آخر ما فتحته» when empty, «/» or Ctrl K. kit/quick-search-mock.js answers its requests.
QUICK_SEARCH = '''    <div class="as-topbar__search">
      <div class="ck-qs" data-ck-quick-search data-pages-url="kit:pages" data-records-url="kit:records" data-sidebar="#kit-qs-pages" data-version="kit" data-scope="kit" data-locale="ar" data-min-chars="2"
           data-i18n="%s">
        <div class="ck-qs-box">
          <i class="fa fa-search ck-qs-search-icon" aria-hidden="true"></i>
          <input type="search" class="ck-qs-input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ck-qs-panel" aria-label="بحث سريع"
                 placeholder="ابحث عن صفحة، عميل، عقد، رقم جواز..." autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="100">
          <span class="ck-qs-spinner" hidden aria-hidden="true"></span>
          <kbd class="ck-qs-kbd" aria-hidden="true">Ctrl K</kbd>
          <button type="button" class="ck-qs-close" data-ck-qs-close aria-label="إغلاق"><i class="fa fa-times" aria-hidden="true"></i></button>
        </div>
        <div class="ck-qs-panel" id="ck-qs-panel" role="listbox" hidden></div>
      </div>
    </div>''' % e(json.dumps({   # resources/lang/ar/quick_search.php
    'pages': 'الصفحات والوظائف', 'recent': 'آخر ما فتحته', 'searching': 'جارٍ البحث في البيانات...', 'no_results': 'لا توجد نتائج مطابقة',
    'min_chars': 'اكتب حرفين على الأقل للبحث في البيانات', 'error': 'تعذّر البحث في البيانات، حاول مرة أخرى',
    'hint_navigate': 'للتنقل', 'hint_open': 'للفتح', 'hint_new_tab': 'في تبويب جديد', 'hint_close': 'للإغلاق'}, ensure_ascii=False))

# the agency portal keeps a plain box: it searches the open list only
PLAIN_SEARCH = '''    <label class="as-search as-topbar__search">
      <span class="as-sr">بحث في السجلات</span>
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input id="as-records-search" type="search" placeholder="%s" autocomplete="off">
      <kbd aria-hidden="true">/</kbd>
    </label>'''

ADMIN_ID = {
    'me_initial': 'م', 'me_name': 'مشرف', 'me_role': 'مدير النظام',
    'search': QUICK_SEARCH,
    'head': '<link rel="stylesheet" href="../assets/admin/custom/quick-search.css">',
    'search_js': '<script src="../kit/quick-search-mock.js"></script>\n<script src="../assets/admin/custom/quick-search.js"></script>\n',
    'tasks': '      <a class="as-iconbtn as-topbar__tasks" href="records.html#tasks" aria-label="مهامي، 6 مفتوحة" title="مهامي"><i class="fa-solid fa-list-check" aria-hidden="true"></i><span class="as-iconbtn__n as-iconbtn__n--calm as-num">6</span></a>',
    'new_menu': '''          <a href="recruitment-contract-create.html"><i class="fa-solid fa-file-signature"></i>عقد استقدام</a>
          <a href="#" data-route="/admin/RentContract/create"><i class="fa-solid fa-handshake"></i>عقد تأجير</a>
          <a href="#" data-route="/admin/orders/create"><i class="fa-solid fa-inbox"></i>طلب</a>
          <a href="client-create.html"><i class="fa-solid fa-user-plus"></i>عميل</a>
          <a href="maid-create.html"><i class="fa-solid fa-id-card"></i>سيرة ذاتية</a>
          <div class="as-dd__sep"></div>
          <a href="#" data-route="/admin/complaints/create"><i class="fa-solid fa-triangle-exclamation"></i>شكوى</a>
          <a href="#" data-route="/admin/tasks/create"><i class="fa-solid fa-list-check"></i>مهمة</a>''',
    'me_menu': '''        <a href="#" data-route="/admin/profile"><i class="fa-regular fa-user"></i>ملفي الشخصي</a>
        <a href="settings.html"><i class="fa-solid fa-gear"></i>الإعدادات</a>
        <a href="#" data-route="/"><i class="fa-solid fa-globe"></i>موقع الشركة</a>
        <a href="#" data-route="/lang/en"><i class="fa-solid fa-language"></i>English</a>
        <div class="as-dd__sep"></div>
        <a href="login.html"><i class="fa-solid fa-arrow-right-from-bracket fa-flip-horizontal"></i>تسجيل الخروج</a>''',
    'notes': '''          <a href="records.html#recruitment/approval"><i class="fa-solid fa-file-signature" aria-hidden="true"></i><span class="as-note">4 عقود بانتظار اعتمادك<small>منذ 10 دقائق</small></span></a>
          <a href="records.html#unlink-requests/pending"><i class="fa-solid fa-link-slash" aria-hidden="true"></i><span class="as-note">4 طلبات فك ربط من المكاتب الخارجية<small>منذ ساعة</small></span></a>
          <a href="records.html#complaints/pending"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i><span class="as-note">شكوى جديدة على عقد #241<small>منذ ساعتين</small></span></a>''',
}
PORTAL_ID = {
    'me_initial': 'G', 'me_name': 'Golden Hands Agency', 'me_role': 'مستخدم البوابة',
    'search': PLAIN_SEARCH % 'ابحث باسم العاملة أو رقم المرجع أو الجواز',
    'head': '', 'search_js': '', 'tasks': '',
    'new_menu': '          <a href="portal-maid-create.html"><i class="fa-solid fa-id-card"></i>سيرة ذاتية</a>',
    'me_menu': '''        <a href="portal-account.html"><i class="fa-regular fa-user"></i>الحساب</a>
        <a href="#" data-route="/lang/en"><i class="fa-solid fa-language"></i>English</a>
        <div class="as-dd__sep"></div>
        <a href="login.html"><i class="fa-solid fa-arrow-right-from-bracket fa-flip-horizontal"></i>تسجيل الخروج</a>''',
    'notes': '''          <a href="portal.html#portal-unlink/clarify"><i class="fa-solid fa-circle-question" aria-hidden="true"></i><span class="as-note">طلب فك ربط يحتاج توضيحًا<small>منذ 20 دقيقة</small></span></a>
          <a href="portal.html#portal-maids/incomplete"><i class="fa-solid fa-image" aria-hidden="true"></i><span class="as-note">5 سير بصور ناقصة<small>اليوم</small></span></a>
          <a href="portal.html#portal-cancellations"><i class="fa-solid fa-ban" aria-hidden="true"></i><span class="as-note">إيقاف سيرة بسبب انتهاء الجواز<small>أمس</small></span></a>''',
}

SCREENS = {
    'dashboard': {'title': 'لوحة المعلومات', 'crumbs': ['الرئيسية', 'لوحة المعلومات']},
    'reports': {'title': 'التقارير', 'crumbs': ['الرئيسية', 'التقارير']},
    'patterns': {'title': 'قاعدة التصميم', 'crumbs': ['Design kit', 'قاعدة التصميم'], 'dept': 'home'},
    # one screen for every list; the tab (and the sidebar link) comes from the URL hash
    'records': {'title': 'عقود الاستقدام', 'crumbs': ['الاستقدام', 'عقود الاستقدام'], 'dept': 'rec'},
    # add / edit forms (DESIGN.md → «نموذج الإضافة والتعديل»)
    'recruitment-contract-create': {'title': 'عقد استقدام جديد', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'عقد استقدام جديد'], 'dept': 'rec', 'nav': 'records.html#recruitment'},
    # one record with many sections (DESIGN.md → «صفحة السجل»)
    'recruitment-contract': {'title': 'عقد استقدام #1048', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'عقد #1048'], 'dept': 'rec', 'nav': 'records.html#recruitment'},
    'maid-create': {'title': 'سيرة ذاتية جديدة', 'crumbs': ['الاستقدام', 'السير الذاتية', 'سيرة ذاتية جديدة'], 'dept': 'rec'},
    'client-create': {'title': 'عميل جديد', 'crumbs': ['الاستقدام', 'العملاء', 'عميل جديد'], 'dept': 'rec', 'nav': 'records.html#clients'},
    'agency-create': {'title': 'مكتب خارجي جديد', 'crumbs': ['الاستقدام', 'المكاتب الخارجية', 'مكتب خارجي جديد'], 'dept': 'rec'},
    # التعاميم: صفحة التعميم، نموذجه، صفحة الموظف للرد، والتصنيفات
    'circular': {'title': 'تعميم CIR-00118', 'crumbs': ['الرئيسية', 'التعاميم', 'CIR-00118'], 'dept': 'home', 'nav': 'records.html#circulars'},
    'circular-create': {'title': 'تعميم جديد', 'crumbs': ['الرئيسية', 'التعاميم', 'تعميم جديد'], 'dept': 'home', 'nav': 'records.html#circulars'},
    'my-circular': {'title': 'تعميم CIR-00118', 'crumbs': ['الرئيسية', 'تعاميمي', 'CIR-00118'], 'dept': 'home', 'nav': 'records.html#my-circulars'},
    'circular-terms': {'title': 'تصنيفات التعاميم', 'crumbs': ['الرئيسية', 'تصنيفات التعاميم'], 'dept': 'home'},
    'settings-site': {'title': 'إعدادات النظام', 'crumbs': ['الإدارة', 'إعدادات النظام'], 'dept': 'admin'},
    'settings-extra': {'title': 'إعدادات إضافية', 'crumbs': ['الإدارة', 'إعدادات النظام', 'إعدادات إضافية'], 'dept': 'admin', 'nav': 'settings-site.html'},
    'settings': {'title': 'السير الذاتية والمكاتب', 'crumbs': ['الإدارة', 'إعدادات النظام', 'السير الذاتية والمكاتب'], 'dept': 'admin', 'nav': 'settings-site.html'},
    'site-content': {'title': 'الإحصاءات', 'crumbs': ['الإدارة', 'محتوى الموقع', 'الإحصاءات'], 'dept': 'admin'},
    'offer-form': {'title': 'إضافة عرض', 'crumbs': ['الإدارة', 'العروض', 'إضافة عرض'], 'dept': 'admin', 'nav': 'site-content.html'},
    'page-form': {'title': 'تعديل الصفحة', 'crumbs': ['الإدارة', 'صفحات التطبيق', 'تعديل الصفحة'], 'dept': 'admin', 'nav': 'site-content.html'},
    'cancel-reasons': {'title': 'أسباب الإلغاء', 'crumbs': ['الإدارة', 'البيانات الأساسية', 'أسباب الإلغاء'], 'dept': 'admin'},
    'employee-types': {'title': 'أنواع الموظفين', 'crumbs': ['الإدارة', 'فريق العمل', 'أنواع الموظفين'], 'dept': 'admin'},
    'app-services': {'title': 'خدمات التطبيق', 'crumbs': ['الإدارة', 'الإعدادات', 'خدمات التطبيق'], 'dept': 'admin'},
    'storage-settings': {'title': 'التخزين والمساحة', 'crumbs': ['الإدارة', 'الإعدادات', 'التخزين والمساحة'], 'dept': 'admin'},
    'sms-settings': {'title': 'الرسائل النصية', 'crumbs': ['الإدارة', 'الإعدادات', 'الرسائل النصية'], 'dept': 'admin'},
    'app-notifications': {'title': 'إشعارات التطبيق', 'crumbs': ['الإدارة', 'الإعدادات', 'إشعارات التطبيق'], 'dept': 'admin'},
    'app-notifications-logs': {'title': 'إشعارات التطبيق', 'crumbs': ['الإدارة', 'الإعدادات', 'إشعارات التطبيق'], 'dept': 'admin', 'nav': 'app-notifications.html'},
    'app-notifications-send': {'title': 'إشعارات التطبيق', 'crumbs': ['الإدارة', 'الإعدادات', 'إشعارات التطبيق'], 'dept': 'admin', 'nav': 'app-notifications.html'},
    'recruitment-deleted': {'title': 'العقود المحذوفة', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'المحذوفة'], 'dept': 'rec'},
    'select-maid': {'title': 'اختيار عاملة', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'اختيار عاملة'], 'dept': 'rec', 'nav': 'records.html#recruitment/nomaid'},
    'select-maid-short': {'title': 'اختيار عاملة', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'اختيار عاملة'], 'dept': 'rec', 'nav': 'records.html#recruitment/nomaid'},
    'travel-form': {'title': 'إضافة رحلة', 'crumbs': ['الاستقدام', 'الرحلات', 'إضافة رحلة'], 'dept': 'rec', 'nav': 'records.html#recruitment/tazker'},
    'cv-template': {'title': 'قالب السيرة الذاتية', 'crumbs': ['الإدارة', 'البيانات الأساسية', 'قالب السيرة الذاتية'], 'dept': 'admin'},
    'employee-create': {'title': 'إضافة موظف', 'crumbs': ['الإدارة', 'الموظفون', 'إضافة موظف'], 'dept': 'admin', 'nav': 'records.html#employees'},
    'user-create': {'title': 'تعديل مستخدم', 'crumbs': ['الإدارة', 'المستخدمون', 'تعديل مستخدم'], 'dept': 'admin', 'nav': 'records.html#users'},
    'roles': {'title': 'الأدوار والصلاحيات', 'crumbs': ['الإدارة', 'الأدوار والصلاحيات'], 'dept': 'admin'},
    'role-perms': {'title': 'صلاحيات: خدمة عملاء', 'crumbs': ['الإدارة', 'الأدوار والصلاحيات', 'خدمة عملاء'], 'dept': 'admin', 'nav': 'roles.html'},
    'role-edit': {'title': 'صلاحيات السير والحجوزات', 'crumbs': ['الإدارة', 'الأدوار والصلاحيات', 'السير والحجوزات'], 'dept': 'admin', 'nav': 'roles.html'},
    # بوابة المكتب الخارجي (portal: True → short menu, agency account)
    'portal': {'title': 'سير المكتب', 'crumbs': ['بوابة المكتب', 'سير المكتب'], 'dept': 'portal', 'portal': True},
    'portal-maid-create': {'title': 'سيرة ذاتية جديدة', 'crumbs': ['بوابة المكتب', 'سير المكتب', 'سيرة ذاتية جديدة'], 'dept': 'portal', 'portal': True},
    'portal-account': {'title': 'الحساب', 'crumbs': ['بوابة المكتب', 'الحساب'], 'dept': 'portal', 'portal': True},
}


def build():
    for slug, meta in SCREENS.items():
        if not (PAGES / f'{slug}.html').exists():
            print('skip %s (no page yet)' % slug)
            continue
        src = (PAGES / f'{slug}.html').read_text(encoding='utf-8')
        # <!-- include:records --> pulls in the list markup of records.html (the portal reuses the same screen)
        if '<!-- include:records -->' in src:
            shell = (PAGES / 'records.html').read_text(encoding='utf-8').partition('<!-- scripts -->')[0]
            src = src.replace('<!-- include:records -->', shell.strip())
        body, _, scripts = src.partition('<!-- scripts -->')
        crumbs = ''.join(f'<li>{e(c)}</li>' for c in meta['crumbs'])
        depts = PORTAL if meta.get('portal') else DEPTS
        rail, panes, cur_name = sidebar(slug, meta.get('dept'), meta.get('nav'), depts)
        page = SHELL.format(title=e(meta['title']), crumbs=crumbs, rail=rail, panes=panes, cur_dept=meta.get('dept') or dept_of(slug), cur_name=e(cur_name),
                            body=body.strip(), scripts=scripts.strip(), **(PORTAL_ID if meta.get('portal') else ADMIN_ID))
        (ROOT / 'screens' / f'{slug}.html').write_text(page, encoding='utf-8')
        print('wrote screens/%s.html' % slug)


if __name__ == '__main__':
    build()

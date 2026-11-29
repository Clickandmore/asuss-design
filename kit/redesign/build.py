#!/usr/bin/env python3
"""Build the redesigned screens (screens/dashboard.html, reports.html, records.html).

The sidebar and topbar are defined once here and written into each page as
static HTML, so every screen stays a plain file that maps to one Blade view.
Page content lives in kit/redesign/pages/<slug>.html.

    python3 kit/redesign/build.py
"""
import html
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
            ('التعاميم', '#', None, None),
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
        ]),
        ('العقود حسب المرحلة', [
            ('العقود النشطة', 'records.html#recruitment', None, 42),
            ('جميع العقود', 'records.html#recruitment/all', None, 231),
            ('بانتظار الاعتماد', 'records.html#recruitment/approval', None, ('alert', 4)),
            ('بانتظار ربط مساند', 'records.html#recruitment/linkwait', None, 8),
            ('مساند', 'records.html#recruitment/msaned', None, 9),
            ('التفويض', 'records.html#recruitment/tafwed', None, 7),
            ('التفييز', 'records.html#recruitment/taffez', None, 5),
            ('التذكرة', 'records.html#recruitment/tazker', None, 4),
            ('الوصول', 'records.html#recruitment/arrival', None, 3),
            ('تحت الضمان', 'records.html#recruitment/warranty', None, 89),
            ('المرتجعة والملغية', 'records.html#recruitment/backcancel', None, 17),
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
            ('طلبات الإيجار', '#', None, None),
            ('سير الإيجار', '#', None, None),
            ('رواتب العاملات', '#', None, None),
        ]),
        ('نقل الكفالة', [
            ('طلبات النقل', '#', None, None),
            ('فترة التجربة', '#', None, 5),
            ('تم النقل', '#', None, None),
        ]),
        ('التأجير بالساعة', [
            ('لوحة الطلبات', '#', None, None),
            ('الزيارات', 'records.html#visits', None, ('alert', 26)),
            ('جدول الموظفين', 'hourly-schedule.html', 'hourly-schedule', None),
            ('الفرق والخدمات', '#', None, None),
        ]),
    ]),
    ('ops', 'التشغيل', 'fa-truck-fast', [
        ('الإيواء', [
            ('داخل الإيواء', 'records.html#shelter/in', None, 14),
            ('غادرت الإيواء', 'records.html#shelter/out', None, None),
            ('الترحيل والخطابات', 'records.html#shelter/deport', None, 3),
            ('مقرات الإيواء', '#', None, None),
        ]),
        ('اللوجستيك والسفر', [
            ('طلبات الرحلات', '#', None, None),
            ('حجوزات الطيران', '#', None, None),
            ('توصيل العاملات', '#', None, None),
            ('الخدمات الطبية', '#', None, None),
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
            ('طلبات الاسترجاع', '#', None, None),
        ]),
        ('التواصل', [
            ('التقييمات', '#', None, None),
            ('الرسائل', '#', None, None),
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
            ('مالية النقل والخارجية', '#', None, None),
            ('مدفوعات البوابات', '#', None, None),
            ('العهد والأصول', '#', None, None),
        ]),
    ]),
    ('admin', 'الإدارة', 'fa-sliders', [
        ('فريق العمل', [
            ('الموظفون', 'records.html#employees', None, 39),
            ('المستخدمون والصلاحيات', 'records.html#users', None, 24),
            ('صلاحيات الأدوار', 'role-edit.html', 'role-edit', None),
            ('سجل النشاط', '#', None, None),
        ]),
        ('الإعدادات', [
            ('إعدادات النظام', 'settings.html', 'settings', None),
            ('محتوى الموقع', 'settings-legacy.html', None, None),
            ('الترجمة والنصوص', '#', None, None),
        ]),
        ('البيانات الأساسية', [
            ('القوائم المرجعية', 'records.html#lookups', None, None),
            ('قوالب السير الذاتية', 'records.html#templates', None, None),
            ('أسباب الإلغاء والإيقاف', 'records.html#reasons', None, None),
            ('سجل الربط', 'records.html#integration/pending', None, ('alert', 17)),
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
                           f'<span class="as-nav__text">{e(label)}</span>{count_html(count)}<kbd class="as-nav__ent" aria-hidden="true">Enter ↵</kbd></a></li>')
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
    <label class="as-search as-topbar__search">
      <span class="as-sr">بحث في السجلات</span>
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input id="as-records-search" type="search" placeholder="{search_hint}" autocomplete="off">
      <kbd aria-hidden="true">/</kbd>
    </label>
    <div class="as-topbar__actions">
      <div class="as-dd">
        <button class="as-iconbtn" type="button" data-as-dd aria-expanded="false" aria-label="الإشعارات، 3 جديدة"><i class="fa-regular fa-bell"></i><span class="as-dot"></span></button>
        <div class="as-dd__menu" style="min-width:300px">
          <p class="as-dd__head">الإشعارات</p>
{notes}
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
{scripts}
<script src="../kit/kit.js"></script>
</body>
</html>
'''

ADMIN_ID = {
    'me_initial': 'م', 'me_name': 'مشرف', 'me_role': 'مدير النظام',
    'search_hint': 'ابحث برقم العقد أو الجوال أو الاسم',
    'me_menu': '''        <a href="#" data-route="/admin/profile"><i class="fa-regular fa-user"></i>ملفي الشخصي</a>
        <a href="settings.html"><i class="fa-solid fa-gear"></i>الإعدادات</a>
        <a href="#" data-route="/lang/en"><i class="fa-solid fa-language"></i>English</a>
        <div class="as-dd__sep"></div>
        <a href="login.html"><i class="fa-solid fa-arrow-right-from-bracket fa-flip-horizontal"></i>تسجيل الخروج</a>''',
    'notes': '''          <a href="records.html#recruitment/approval"><i class="fa-solid fa-file-signature"></i>4 عقود بانتظار اعتمادك</a>
          <a href="records.html#unlink-requests/pending"><i class="fa-solid fa-link-slash"></i>4 طلبات فك ربط من المكاتب الخارجية</a>
          <a href="records.html#complaints/pending"><i class="fa-solid fa-triangle-exclamation"></i>شكوى جديدة على عقد #241</a>''',
}
PORTAL_ID = {
    'me_initial': 'G', 'me_name': 'Golden Hands Agency', 'me_role': 'مستخدم البوابة',
    'search_hint': 'ابحث باسم العاملة أو رقم المرجع أو الجواز',
    'me_menu': '''        <a href="portal-account.html"><i class="fa-regular fa-user"></i>الحساب</a>
        <a href="#" data-route="/lang/en"><i class="fa-solid fa-language"></i>English</a>
        <div class="as-dd__sep"></div>
        <a href="login.html"><i class="fa-solid fa-arrow-right-from-bracket fa-flip-horizontal"></i>تسجيل الخروج</a>''',
    'notes': '''          <a href="portal.html#portal-unlink/clarify"><i class="fa-solid fa-circle-question"></i>طلب فك ربط يحتاج توضيحًا</a>
          <a href="portal.html#portal-maids/incomplete"><i class="fa-solid fa-image"></i>5 سير بصور ناقصة</a>
          <a href="portal.html#portal-cancellations"><i class="fa-solid fa-ban"></i>إيقاف سيرة بسبب انتهاء الجواز</a>''',
}

SCREENS = {
    'dashboard': {'title': 'لوحة المعلومات', 'crumbs': ['الرئيسية', 'لوحة المعلومات']},
    'reports': {'title': 'التقارير', 'crumbs': ['الرئيسية', 'التقارير']},
    'patterns': {'title': 'قاعدة التصميم', 'crumbs': ['Design kit', 'قاعدة التصميم'], 'dept': 'home'},
    # one screen for every list; the tab (and the sidebar link) comes from the URL hash
    'records': {'title': 'عقود الاستقدام', 'crumbs': ['الاستقدام', 'عقود الاستقدام'], 'dept': 'rec'},
    # add / edit forms (DESIGN.md → «نموذج الإضافة والتعديل»)
    'recruitment-contract-create': {'title': 'عقد استقدام جديد', 'crumbs': ['الاستقدام', 'عقود الاستقدام', 'عقد استقدام جديد'], 'dept': 'rec', 'nav': 'records.html#recruitment'},
    'maid-create': {'title': 'سيرة ذاتية جديدة', 'crumbs': ['الاستقدام', 'السير الذاتية', 'سيرة ذاتية جديدة'], 'dept': 'rec'},
    'client-create': {'title': 'عميل جديد', 'crumbs': ['الاستقدام', 'العملاء', 'عميل جديد'], 'dept': 'rec', 'nav': 'records.html#clients'},
    'agency-create': {'title': 'مكتب خارجي جديد', 'crumbs': ['الاستقدام', 'المكاتب الخارجية', 'مكتب خارجي جديد'], 'dept': 'rec'},
    'settings': {'title': 'إعدادات النظام', 'crumbs': ['الإدارة', 'إعدادات النظام'], 'dept': 'admin'},
    'role-edit': {'title': 'صلاحيات الأدوار', 'crumbs': ['الإدارة', 'المستخدمون والصلاحيات', 'صلاحيات الأدوار'], 'dept': 'admin'},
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

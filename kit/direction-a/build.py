#!/usr/bin/env python3
"""Direction A as working HTML: the core screens every other screen copies.

The sidebar is the code's sidebar (kit/redesign/build.py → DEPTS: 7 departments on the
rail, their sections and links in the panel, same order and counts) drawn in direction A.
Shell defined once here; every page is a plain file.

    python3 kit/direction-a/build.py      → kit/direction-a/*.html
"""
import html, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
import importlib.util


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


DEPTS = _load('redesign_build', ROOT / 'kit/redesign/build.py').DEPTS      # the code's navigation, single source
_A = _load('direction_a', ROOT / 'kit/figma/build_direction_a.py')         # icons + sample rows of direction A
P, ROWS = _A.P, _A.ROWS

e = html.escape
P = dict(P)
P.update({
    'truck': '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    'panel': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'logout': '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    'eye': '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'lock': '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    'chev': '<path d="m15 6-6 6 6 6"/>',
    'edit': '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    'list': '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
})
DEPT_ICON = {'home': 'home', 'rec': 'file', 'rent': 'hand', 'ops': 'truck', 'care': 'headset', 'fin': 'wallet', 'admin': 'sliders'}


def ic(name, size=18, sw=1.7):
    return (f'<svg class="i" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{P[name]}</svg>')


# links of the code → pages of this folder (the rest stay '#': not drawn yet)
HREF = {'dashboard.html': 'dashboard.html', 'records.html#recruitment': 'list.html',
        'recruitment-contract-create.html': 'create.html'}


# ───────── sidebar ─────────
def sidebar(dept, active):
    rail, panes = [], []
    for did, name, _, sections in DEPTS:
        alerts = sum(c[1] for _, links in sections for *_, c in links if isinstance(c, tuple))
        dot = f'<span class="rail__dot n">{alerts}</span>' if alerts else ''
        on = did == dept
        rail.append(f'<li><button class="rail__btn{" on" if on else ""}" type="button" data-dept="{did}" aria-pressed="{str(on).lower()}">'
                    f'{ic(DEPT_ICON[did], 20)}<span class="rail__name">{e(name)}</span>{dot}</button></li>')
        out = [f'<section class="pane" data-dept="{did}"{"" if on else " hidden"} aria-label="{e(name)}">',
               f'<p class="pane__h">{ic(DEPT_ICON[did], 15)}<span>{e(name)}</span></p>']
        for title, links in sections:
            out.append('<div class="grp">' + (f'<p class="grp__l">{e(title)}</p>' if title else '') + '<ul>')
            for label, href, _, c in links:
                h = HREF.get(href, '#')
                cur = label == active
                cnt = ''
                if c is not None:
                    alert = isinstance(c, tuple)
                    cnt = f'<span class="lk__c{" r" if alert else ""} n">{(c[1] if alert else c):,}</span>'
                cls = 'lk' + (' on' if cur else '') + ''
                out.append(f'<li class="lk-i"><a class="{cls}" href="{h}"{" aria-current=page" if cur else ""}>'
                           f'<span class="lk__t">{e(label)}</span>{cnt}<kbd class="lk__ent">Enter ↵</kbd></a></li>')
            out.append('</ul></div>')
        out.append('</section>')
        panes.append(''.join(out))
    title = [n for d, n, *_ in DEPTS if d == dept][0]
    return f'''<aside class="sb" data-dept="{dept}" aria-label="القائمة الرئيسية">
<nav class="rail" aria-label="الإدارات">
  <a class="rail__logo" href="dashboard.html" aria-label="أسس الإنجاز — لوحة المعلومات"><img src="../../assets/web/assets/images/logo-mark-white.svg" alt=""></a>
  <ul class="rail__list">{''.join(rail)}</ul>
  <div class="rail__foot"><button class="rail__btn" type="button" data-toggle-panel title="إخفاء أو إظهار القائمة" aria-label="إخفاء أو إظهار القائمة">{ic('panel', 20)}</button></div>
</nav>
<div class="panel">
  <div class="panel__head">
    <p class="panel__title">{e(title)}</p>
    <label class="flt">{ic('search', 16)}<span class="sr">فلترة القائمة</span><input type="search" placeholder="فلترة القائمة" autocomplete="off"><button class="flt__x" type="button" aria-label="مسح">{ic('x', 16)}</button></label>
    <p class="panel__meta" aria-live="polite"></p>
  </div>
  <div class="nav">{''.join(panes)}
    <div class="nav__empty">{ic('search', 28)}<b></b><p>جرّب كلمة أخرى، مثل «رحلات» أو «طيران».</p><button class="lnk" type="button"><span></span>{ic('left', 15)}</button></div>
  </div>
  <div class="panel__hint"><span><kbd>Enter</kbd>يفتح الأول</span><span><kbd>Esc</kbd>يمسح</span></div>
  <div class="me"><span class="av av--navy">م</span><div><b>مشرف</b><small>مدير النظام</small></div><a href="login.html" title="تسجيل الخروج" aria-label="تسجيل الخروج">{ic('logout', 18)}</a></div>
</div>
</aside><div class="scrim"></div>'''


def topbar(crumbs):
    c = ''.join(f'<li>{e(x)}</li>' for x in crumbs)
    return f'''<header class="tb">
  <button class="ib tb__menu" type="button" data-open-nav aria-label="فتح القائمة">{ic('menu')}</button>
  <ol class="crumb">{c}</ol>
  <label class="srch">{ic('search', 16)}<span class="sr">بحث في السجلات</span><input id="q-records" type="search" placeholder="ابحث برقم العقد أو الجوال أو الاسم"><kbd>/</kbd></label>
  <button class="ib" type="button" aria-label="الإشعارات، 3 جديدة">{ic('bell')}<span class="ib__dot"></span></button>
</header>'''


HEAD = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | أسس الإنجاز للاستقدام</title>
<link rel="icon" href="../../assets/admin/assets/img/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="a.css">
</head>
'''


def page(title, crumbs, dept, active, body, main_cls=''):
    return (HEAD.format(title=e(title)) + '<body><div class="app">' + sidebar(dept, active) +
            f'<div class="main">{topbar(crumbs)}<main class="ct {main_cls}" id="content">{body}</main></div></div>'
            '<script src="a.js"></script></body></html>\n')


# ───────── charts (static SVG; time runs right → left in RTL, like AsUI.columns) ─────────
def spark(vals, w=96, h=32):
    lo, hi = min(vals), max(vals)
    pts = [(w - i * w / (len(vals) - 1), h - 3 - (v - lo) / ((hi - lo) or 1) * (h - 6)) for i, v in enumerate(vals)]
    line = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    x, y = pts[-1]
    return (f'<svg class="spark" width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true"><polyline points="{line}" fill="none" '
            f'stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="currentColor"/></svg>')


MONTHS = ['ديس', 'ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف']
C1, C2 = '#1d70b7', '#9cc3e6'


def columns(series, label):
    W, H, top, bot, axis = 640, 220, 10, 26, 34
    hi = max(max(s[2]) for s in series)
    step = 10 ** (len(str(int(hi))) - 1)
    hi = ((hi // step) + 1) * step
    plotW, plotH = W - axis, H - top - bot
    out = [f'<svg class="chart" viewBox="0 0 {W} {H}" role="img" aria-label="{e(label)}">']
    for k in range(4):
        v = hi * k / 3
        y = top + plotH - plotH * k / 3
        out.append(f'<line x1="0" x2="{plotW}" y1="{y:.1f}" y2="{y:.1f}" stroke="#f2f4f7"/>'
                   f'<text x="{plotW + 8}" y="{y + 4:.1f}">{int(v):,}</text>')
    n, gw = 12, plotW / 12
    bw = min(16, gw * .55 / len(series))
    for i in range(n):
        cx = plotW - gw * (i + .5)
        for si, (_, color, vals) in enumerate(series):
            bh = vals[i] / hi * plotH
            bx = cx + (len(series) / 2 - si - 1) * bw - (si * 2) + (len(series) - 1)
            out.append(f'<rect x="{bx:.1f}" y="{top + plotH - bh:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="3" fill="{color}"><title>{MONTHS[i]}: {vals[i]:,}</title></rect>')
        out.append(f'<text x="{cx:.1f}" y="{H - 6}" text-anchor="middle">{MONTHS[i]}</text>')
    out.append('</svg>')
    rows = ''.join(f'<tr><td>{m}</td>' + ''.join(f'<td class="num n">{s[2][i]:,}</td>' for s in series) + '</tr>' for i, m in enumerate(MONTHS))
    tbl = (f'<div class="tbl-mini" hidden><table class="tbl"><thead><tr><th>الشهر</th>' + ''.join(f'<th class="num">{e(s[0])}</th>' for s in series) +
           f'</tr></thead><tbody>{rows}</tbody></table></div>')
    return ''.join(out) + tbl


# ───────── 1. login ─────────
def login():
    return HEAD.format(title='تسجيل الدخول') + f'''<body>
<main class="login">
  <img class="login__mark" src="../../assets/web/assets/images/logo-mark-white.svg" alt="">
  <div>
  <div class="lg">
    <img class="lg__logo" src="../../assets/web/assets/images/logoh.svg" alt="شركة أسس الإنجاز للاستقدام">
    <h1>تسجيل الدخول</h1>
    <p class="sub">لوحة تحكم الموظفين.</p>
    <form data-login novalidate>
      <div class="f"><label for="email">البريد الإلكتروني</label><div class="in">{ic('user', 18)}<input id="email" type="email" dir="ltr" inputmode="email" autocomplete="username" value="admin@example.com"></div></div>
      <div class="f"><label for="password">كلمة المرور</label><div class="in">{ic('lock', 18)}<input id="password" type="password" dir="ltr" autocomplete="current-password" value="password"><button class="pw" type="button" data-pw aria-label="إظهار كلمة المرور">{ic('eye', 18)}</button></div></div>
      <div class="lg__row"><label class="cb"><input type="checkbox" checked>تذكرني</label><a class="lnk" href="#">نسيت كلمة المرور؟</a></div>
      <button class="btn btn--p btn--lg btn--block" type="submit">تسجيل الدخول</button>
    </form>
    <p class="lg__help">لا تستطيع الدخول؟ تواصل مع مدير النظام في فرعك.</p>
  </div>
  <div class="lg__foot"><span>© 2026 شركة أسس الإنجاز للاستقدام</span><a href="#" lang="en">English</a></div>
  </div>
</main>
<script src="a.js"></script></body></html>
'''


# ───────── 2. dashboard (الإحصائيات) ─────────
KPIS = [('عقود جديدة', '20', None, [14, 18, 22, 19, 25, 17, 21, 23, 16, 19, 16, 20], '<span class="up">▲ 25%</span> عن الشهر الماضي (<span class="n">16</span>)'),
        ('التحصيل', '250,000', 'ر.س', [168, 182, 205, 190, 231, 176, 198, 214, 187, 202, 217, 250], '<span class="up">▲ 15%</span> عن الشهر الماضي'),
        ('عقود جارية', '34', None, [28, 30, 33, 31, 36, 35, 32, 34, 30, 33, 31, 34], '<span class="dn"><span class="n">4</span> متأخرة</span> · متوسط المدة <span class="n">47</span> يومًا'),
        ('سير ذاتية متاحة', '578', None, [512, 530, 548, 541, 560, 555, 566, 571, 560, 569, 574, 578], '<span class="n">200</span> محجوزة من <span class="n">820</span>')]
TODO = [('3', 'r', 'عقود متأخرة في التفويض', 'تجاوزت 7 أيام بلا تحديث'),
        ('4', 'w', 'عقود بانتظار اعتمادك', 'أقدمها منذ يومين'),
        ('5', 'w', 'شكاوى مفتوحة', 'اثنتان منها بلا مسؤول'),
        ('2', '', 'وصول خلال 10 أيام بلا تذكرة', 'احجز التذكرة قبل موعد الوصول'),
        ('3', '', 'ضمان ينتهي هذا الأسبوع', 'تواصل مع العميل قبل انتهاء الضمان'),
        ('6', '', 'مهام مسندة إليك', 'واحدة منها مستحقة اليوم')]
STAGES = [('جديد', 6, 0), ('مساند', 9, 1), ('التفويض', 7, 3), ('التفييز', 5, 0), ('التذكرة', 4, 0), ('الوصول', 3, 0)]
DSTATS = [
    ('rec', 'الاستقدام', [('عقود جديدة', '230'), ('عقود مكتملة', '130'), ('نسبة الإنجاز', '57%'), ('متوسط المدة', '47 يومًا')],
     'العقود الشهرية', [('جديدة', C1, [14, 18, 22, 19, 25, 17, 21, 23, 16, 19, 16, 20]), ('مكتملة', C2, [9, 12, 15, 14, 11, 13, 10, 12, 9, 11, 8, 6])],
     'السير الذاتية حسب الجنسية', [('إثيوبيا', 530), ('كينيا', 112), ('الفلبين', 70), ('أوغندا', 64), ('بنجلاديش', 19)]),
    ('rent', 'التأجير', [('عقود نشطة', '22'), ('جديدة هذا الشهر', '4'), ('نقل كفالة في التجربة', '5'), ('القيمة المفعّلة', '127,148 ر.س')],
     'عقود التأجير الجديدة', [('عقود جديدة', C1, [3, 2, 4, 5, 3, 2, 4, 3, 5, 2, 3, 4])],
     'عقود التأجير حسب الحالة', [('مكتملة', 41), ('نشطة', 22), ('تم النقل', 6), ('جديدة', 4), ('ملغية', 3)]),
    ('ops', 'التشغيل', [('داخل الإيواء', '14'), ('جاهزات للترحيل', '3'), ('وصول هذا الشهر', '9'), ('رحلات السنة', '153')],
     'وصول العاملات شهريًا', [('وصول', C1, [8, 11, 14, 12, 10, 13, 9, 12, 11, 10, 7, 9])],
     'الإيواء الآن', [('داخل الإيواء', 14), ('بانتظار النقل', 5), ('مرحلة الترحيل', 3), ('خارج الإيواء', 2)]),
    ('care', 'العملاء', [('شكاوى مفتوحة', '5'), ('أُغلقت هذا الشهر', '18'), ('متوسط الإغلاق', '2.4 يوم'), ('عملاء جدد', '450')],
     'الشكاوى الواردة شهريًا', [('شكاوى', C1, [21, 18, 24, 19, 22, 17, 20, 23, 18, 16, 19, 23])],
     'الشكاوى حسب النوع', [('تأخر الوصول', 9), ('سلوك العاملة', 6), ('طلب استبدال', 4), ('مالية', 3), ('أخرى', 1)]),
    ('fin', 'المالية', [('التحصيل هذا الشهر', '250,000 ر.س'), ('مستحقات متأخرة', '38,600 ر.س'), ('تعميدات بانتظار الاعتماد', '9'), ('تعميدات الشهر', '64')],
     'التحصيل الشهري (ألف ر.س)', [('التحصيل', C1, [168, 182, 205, 190, 231, 176, 198, 214, 187, 202, 217, 250])],
     'التعميدات حسب النوع (ر.س)', [('رسوم حكومية', 158000), ('خارجية', 96400), ('حجوزات الطيران', 71200), ('المستشفيات', 38500), ('عملاء', 29700)]),
    ('admin', 'الإدارة', [('موظفون نشطون', '39'), ('مهام منجزة', '146'), ('مهام متأخرة', '7'), ('مستخدمون', '52')],
     'المهام المنجزة شهريًا', [('مهام منجزة', C1, [118, 124, 131, 127, 140, 122, 133, 138, 129, 141, 137, 146])],
     'العقود لكل موظف هذا الشهر', [('موظف 1', 6), ('موظف 2', 5), ('موظف 3', 4), ('موظف 4', 3), ('موظف 5', 2)]),
]
LATEST = [('#248', 'عميل تجريبي 1', 'الفلبين', 'التذكرة', '', 'منذ ساعتين', '16,500'),
          ('#247', 'عميل تجريبي 2', 'كينيا', 'التفويض · متأخر 9 أيام', 'late', 'منذ 9 أيام', '13,800'),
          ('#246', 'عميل تجريبي 3', 'إثيوبيا', 'بانتظار الاعتماد', 'wait', 'أمس', '11,900'),
          ('#245', 'عميل تجريبي 4', 'أوغندا', 'مساند', '', 'منذ 3 أيام', '12,400'),
          ('#244', 'عميل تجريبي 5', 'بنجلاديش', 'مكتمل', 'ok', 'منذ أسبوع', '14,200')]


def late_b(n):
    return f'<span class="bdg bdg--late">{n} متأخر</span>' if n else ''


def dashboard():
    kp = ''.join(f'<a class="card kpi" href="#"><div class="kpi__top"><span class="kpi__l">{l}</span>{spark(s)}</div>'
                 f'<span class="kpi__v"><span class="n">{v}</span>{f"<small>{u}</small>" if u else ""}</span><span class="kpi__m">{m}</span></a>'
                 for l, v, u, s, m in KPIS)
    td = ''.join(f'<li><a href="list.html"><span class="todo__n {t} n">{n}</span><span><b>{a}</b><small>{b}</small></span>{ic("chev", 16)}</a></li>'
                 for n, t, a, b in TODO)
    mx = max(s[1] for s in STAGES)
    sg = ''.join(f'<li><a href="list.html"><span class="stg__i n">{i + 1}</span><span class="stg__name">{l}'
                 f'{late_b(late)}</span>'
                 f'<span class="stg__bar"><i style="width:{n / mx * 100:.0f}%"></i></span><span class="stg__n n">{n}</span></a></li>'
                 for i, (l, n, late) in enumerate(STAGES))
    tabs = ''.join(f'<button type="button" role="tab" data-tab="{d[0]}" aria-selected="{str(i == 0).lower()}">{ic(DEPT_ICON[d[0]], 16)}{d[1]}</button>'
                   for i, d in enumerate(DSTATS))
    panels = []
    for i, (did, _, stats, ct, series, st, items) in enumerate(DSTATS):
        tot = sum(v for _, v in items)
        leg = ('<span class="leg">' + ''.join(f'<span><i style="background:{c}"></i>{e(n)}</span>' for n, c, _ in series) + '</span>') if len(series) > 1 else ''
        mt = ''.join(f'<li><div><span>{l}</span><b class="n">{v:,}</b></div><i><u style="width:{v / tot * 100:.0f}%"></u></i></li>' for l, v in items)
        panels.append(f'<div data-panel="{did}"{"" if i == 0 else " hidden"}>'
                      '<div class="dstats">' + ''.join(f'<div><span>{a}</span><strong class="n">{b}</strong></div>' for a, b in stats) + '</div>'
                      f'<div class="dbody"><div class="dchart"><h4><span>{ct}</span><span style="display:flex;gap:12px;align-items:center">{leg}'
                      f'<span class="seg" role="group" aria-label="طريقة العرض"><button type="button" data-view="chart" aria-pressed="true">رسم</button><button type="button" data-view="table" aria-pressed="false">جدول</button></span></span></h4>'
                      f'{columns(series, ct)}</div><div class="dside"><h4>{st}</h4><ul class="mtr">{mt}</ul></div></div></div>')
    lt = ''.join(f'<tr{" class=late" if t == "late" else ""}><td><b class="n" style="text-align:right">{a}</b></td><td><b>{b}</b></td><td>{c}</td>'
                 f'<td><span class="st{" st--" + t if t else ""}">{s}</span></td><td>{u}</td><td class="num"><span class="n">{m}</span></td></tr>'
                 for a, b, c, s, t, u, m in LATEST)
    body = f'''
<div class="hd"><div><h1>صباح الخير، مشرف</h1><p class="sub">الأربعاء <span class="n">25</span> نوفمبر <span class="n">2026</span> · لديك <b style="color:var(--ink)"><span class="n">23</span> بندًا</b> يحتاج إجراء اليوم.</p></div>
<div class="acts"><a class="btn" href="#">{ic('user', 16)}عميل جديد</a><a class="btn btn--p" href="create.html">{ic('plus', 16)}عقد استقدام جديد</a></div></div>
<p class="eyebrow">هذا الشهر</p>
<div class="kpis">{kp}</div>
<div class="split">
  <section class="card"><div class="card__h"><div><h3>يحتاج إجراء اليوم</h3><p>مرتبة حسب الأولوية</p></div><a class="btn btn--ghost btn--sm" href="#">مهامي</a></div><ul class="todo">{td}</ul></section>
  <section class="card"><div class="card__h"><div><h3>أين تقف العقود</h3><p><span class="n">34</span> عقدًا جاريًا، من التعاقد حتى الوصول</p></div><a class="btn btn--ghost btn--sm" href="list.html">العقود النشطة</a></div><ol class="stg">{sg}</ol></section>
</div>
<section class="card" style="margin-top:16px"><div class="card__h"><div><h3>الأداء حسب الإدارة</h3><p>آخر <span class="n">12</span> شهرًا · نفس أقسام القائمة الجانبية</p></div><a class="btn btn--ghost btn--sm" href="#">التقرير الكامل</a></div>
<div class="dtabs" role="tablist" data-tabs>{tabs}</div>{''.join(panels)}</section>
<section class="card" style="margin-top:16px"><div class="card__h"><div><h3>آخر العقود</h3><p>آخر ما تحرّك في عقود الاستقدام</p></div><a class="btn btn--ghost btn--sm" href="list.html">عرض الكل</a></div>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th>العقد</th><th>العميل</th><th>الجنسية</th><th>المرحلة</th><th>آخر تحديث</th><th class="num">المبلغ (ر.س)</th></tr></thead><tbody>{lt}</tbody></table></div></section>'''
    return page('لوحة المعلومات', ['الرئيسية', 'لوحة المعلومات'], 'home', 'لوحة المعلومات', body)


# ───────── 3. list ─────────
def list_page():
    rows = ''.join(
        f'<tr{" class=late" if r[9] else ""} onclick="location.href=\'show.html\'"><td style="width:36px"><span class="ck"></span></td>'
        f'<td><b class="n" style="text-align:right">{r[0]}</b><small class="n" style="text-align:right">{r[1]}</small></td>'
        f'<td><div class="who"><span class="av" style="background:{r[4]};color:{r[5]}">{r[2][0]}</span><div><b>{r[2]}</b><small class="n" style="text-align:right">{r[3]}</small></div></div></td>'
        f'<td><b>{r[6]}</b><small>{r[7]}</small></td><td><span class="st{" st--late" if r[9] else ""}">{r[8]}</span></td><td>{r[10]}</td>'
        f'<td class="end"><a class="lnk" href="show.html">نقل إلى التفييز {ic("left", 15)}</a></td><td class="more" style="width:36px">{ic("more")}</td></tr>'
        for r in ROWS)
    pipe = [('جديد', 6, ''), ('مساند', 9, '1 متأخر'), ('التفويض', 7, '3 متأخرة'), ('التفييز', 5, ''), ('التذكرة', 4, ''), ('الوصول', 3, '')]
    pp = ''.join(f'<a href="#"{" class=on" if l == "التفويض" else ""}><span>{l}</span><strong class="n">{n}</strong>{f"<small>{s}</small>" if s else ""}</a>' for l, n, s in pipe)
    body = f'''
<div class="hd"><div><h1>عقود الاستقدام</h1><p class="sub"><span class="n">34</span> عقدًا نشطًا · <span class="r"><span class="n">4</span> متأخرة عن مدة المرحلة</span></p></div>
<div class="acts"><button class="btn" type="button">{ic('export', 16)}تصدير</button><a class="btn btn--p" href="create.html">{ic('plus', 16)}عقد استقدام جديد</a></div></div>
<nav class="views"><a class="on" href="#">النشطة <em class="n">34</em></a><a href="#">تحت الضمان <em class="n">89</em></a><a href="#">المنتهية <em class="n">95</em></a><a href="#">الكل <em class="n">218</em></a></nav>
<div class="pipe">{pp}</div>
<div class="bar"><label class="fi fi--s">{ic('search', 16)}<input type="search" placeholder="رقم العقد، مساند، العميل أو العاملة"></label>
<button class="fi" type="button">{ic('cal', 16)}تاريخ العقد: كل الوقت{ic('down', 14)}</button><button class="fi on" type="button">مدة المرحلة: تجاوزت المدة {ic('x', 14)}</button>
<button class="fi" type="button">الجنسية{ic('down', 14)}</button><button class="fi" type="button">المسوّق{ic('down', 14)}</button><span class="sp"></span><button class="fi" type="button">{ic('sliders', 16)}فلاتر أخرى</button></div>
<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>العقد</th><th>العميل</th><th>العاملة</th><th>المرحلة</th><th>المسوّق</th><th class="end">الإجراء التالي</th><th></th></tr></thead><tbody>{rows}</tbody></table></div>
<div class="pg"><span>عرض <span class="n">1–7</span> من <span class="n">7</span></span><div class="pg__ps"><span class="on n">1</span></div></div>'''
    return page('عقود الاستقدام', ['الاستقدام', 'عقود الاستقدام'], 'rec', 'العقود النشطة', body)


# ───────── 4. show (عرض) ─────────
def show():
    steps = [('جديد', '8 نوفمبر', 'd'), ('مساند', '10 نوفمبر', 'd'), ('التفويض', 'متأخر 7 أيام', 'x'), ('التفييز', '', ''), ('التذكرة', '', ''), ('الوصول', '', ''), ('تحت الضمان', '', '')]
    st = ''.join(f'<div class="{c}"><i>{"✓" if c == "d" else i + 1}</i><b>{l}</b><small>{d}</small></div>' for i, (l, d, c) in enumerate(steps))
    tl = [('نُقل العقد إلى مرحلة التفويض', 'سلطان الزهراني · 11 نوفمبر، 10:24 ص'), ('أُدخل رقم عقد مساند', 'سلطان الزهراني · 10 نوفمبر، 2:10 م'),
          ('سُجّل سند قبض بمبلغ 6,300 ر.س', 'المالية · 8 نوفمبر، 11:02 ص'), ('أُنشئ العقد', 'سلطان الزهراني · 8 نوفمبر، 10:47 ص')]
    tlh = ''.join(f'<div><i></i><div><b>{a}</b><small>{b}</small></div></div>' for a, b in tl)
    body = f'''
<a class="back" href="list.html">{ic('right', 15)}عقود الاستقدام</a>
<div class="hd"><div><h1>عقد <span class="n">#335</span> <span class="bdg bdg--late" style="vertical-align:4px">التفويض · متأخر</span></h1><p class="sub">العنود الحربي · FATIMA MENDOZA · أُنشئ <span class="n">2026-11-08</span></p></div>
<div class="acts"><button class="btn" type="button">{ic('print', 16)}طباعة العقد</button><button class="btn btn--icon" type="button" aria-label="المزيد">{ic('more', 16)}</button><button class="btn btn--p" type="button">نقل إلى التفييز{ic('left', 16)}</button></div></div>
<div class="alert">{ic('alert', 18)}<span>تجاوز العقد مدة مرحلة التفويض (<span class="n">7</span> أيام) بـ <span class="n">7</span> أيام.</span><button class="lnk" type="button">سجّل سبب التأخير</button></div>
<div class="steps">{st}</div>
<div class="cols"><div>
<section class="card"><div class="card__h"><h3>الأطراف</h3></div><div class="ppl">
<div class="pp"><span class="av av--lg" style="background:#ecfdf3;color:#067647">ع</span><div><b>العنود الحربي</b><small>العميل · <span class="n">056 ••• 1139</span> · الرياض</small></div></div>
<div class="pp"><span class="av av--lg" style="background:#eef4ff;color:#3538cd">FM</span><div><b>FATIMA MENDOZA</b><small>العاملة · إندونيسيا · <span class="n">L6124802</span></small></div></div></div></section>
<section class="card"><div class="card__h"><h3>بيانات العقد</h3><button class="lnk" type="button">{ic('edit', 15)}تعديل</button></div><div class="dl">
<div><span>رقم مساند</span><b class="n" style="display:block;text-align:right">84613792</b></div><div><span>رقم التأشيرة</span><b class="n" style="display:block;text-align:right">5057409892</b></div><div><span>نوع التأشيرة</span><b>عاملة منزلية</b></div>
<div><span>المكتب الخارجي</span><b>Golden Hands Agency</b></div><div><span>المسوّق</span><b>سلطان الزهراني</b></div><div><span>مدة العقد</span><b>سنتان</b></div></div></section>
<section class="card"><div class="card__h"><h3>المالية</h3><button class="lnk" type="button">{ic('plus', 15)}سند قبض</button></div><div class="money"><div><span>قيمة العقد</span><b class="n">21,000<em>ر.س</em></b></div><div><span>المدفوع</span><b class="n">6,300<em>ر.س</em></b></div><div><span>المتبقي</span><b class="n" style="color:var(--danger)">14,700<em>ر.س</em></b></div></div><div class="pb"><i style="width:30%"></i></div></section>
</div><div>
<section class="card"><div class="card__h"><h3>سجل النشاط</h3></div><div class="tl">{tlh}</div></section>
<section class="card"><div class="card__h"><h3>المرفقات</h3><button class="lnk" type="button">{ic('upload', 15)}رفع</button></div><div class="files">
<a href="#"><span class="ext">PDF</span><span><b>عقد مساند.pdf</b><small><span class="n">2.1</span> ميجابايت</small></span></a><a href="#"><span class="ext">JPG</span><span><b>جواز العاملة.jpg</b><small><span class="n">640</span> كيلوبايت</small></span></a></div></section>
</div></div>'''
    return page('عقد #335', ['الاستقدام', 'عقود الاستقدام', 'عقد #335'], 'rec', 'العقود النشطة', body)


# ───────── 5. create (إضافة) ─────────
def fld(label, value='', req=False, ph='', unit=None, hint=None, err=None, full=False, ltr=False, sel=None):
    u = f'<span class="in__u">{unit}</span>' if unit else ''
    d = ' dir="ltr"' if ltr else ''
    ctl = (f'<select><option value="">اختر</option>' + ''.join(f'<option>{o}</option>' for o in sel) + f'</select>{ic("down", 16)}') if sel else \
          f'<input value="{e(value)}" placeholder="{e(ph)}"{d}{" required" if req else ""}>'
    return (f'<div class="f{" full" if full else ""}"><label>{label}{" <span class=req>*</span>" if req else ""}</label>'
            f'<div class="in{" err" if err else ""}">{ctl}{u}</div>' + (f'<p class="e">{err}</p>' if err else (f'<p class="h">{hint}</p>' if hint else '')) + '</div>')


def create():
    def sec(n, t, d, b): return f'<section class="fs" id="s{n}"><div class="fs__t"><div><h3>{t}</h3><p class="d">{d}</p></div><div>{b}</div></div></section>'
    ch = lambda b, s, on=False: f'<button class="ch{" on" if on else ""}" type="button" role="radio" aria-checked="{str(on).lower()}"><span class="ch__o"></span><span><b>{b}</b><small>{s}</small></span></button>'
    s1 = f'<div class="chs" role="radiogroup">{ch("عميل مسجّل", "ابحث بالاسم أو الجوال أو الهوية", True)}{ch("عميل جديد", "يُنشأ ملفه مع العقد")}</div><div class="g" style="margin-top:14px">' + fld('العميل', 'العنود الحربي — \u2066056 ••• 1139\u2069', True, full=True) + '</div>'
    s2 = f'<div class="chs chs--3" role="radiogroup">{ch("من السير المتاحة", "578 سيرة", True)}{ch("بالمواصفات", "يختار المكتب لاحقًا")}{ch("برقم الجواز", "عاملة يعرفها العميل")}</div><div class="g" style="margin-top:14px">' + fld('السيرة الذاتية', 'FATIMA MENDOZA · إندونيسيا · 29 سنة', True, full=True, hint='تُحجز السيرة لهذا العميل عند حفظ العقد.') + '</div>'
    s3 = '<div class="g">' + fld('رقم عقد مساند', '84613792', True, ltr=True) + fld('تاريخ العقد', '2026-11-25', True, ltr=True) + fld('رقم التأشيرة', '', True, ph='10 أرقام', ltr=True, err='رقم التأشيرة 10 أرقام يبدأ بـ 5') + fld('نوع التأشيرة', req=True, sel=['عاملة منزلية', 'سائق خاص', 'ممرضة منزلية']) + '</div>'
    s4 = '<div class="g">' + fld('قيمة العقد', '21,000', True, unit='ر.س', hint='شاملة الضريبة.', ltr=True) + fld('المدفوع الآن', '6,300', unit='ر.س', hint='يُسجَّل به سند قبض.', ltr=True) + fld('المسوّق', req=True, sel=['سلطان الزهراني', 'ريم العتيبي', 'نورة الحربي']) + fld('مدة العقد', req=True, sel=['سنة', 'سنتان']) + '</div>'
    body = f'''
<a class="back" href="list.html">{ic('right', 15)}عقود الاستقدام</a>
<div class="hd"><div><h1>عقد استقدام جديد</h1><p class="sub">يبدأ العقد في مرحلة «جديد»، ويتنقل بين المراحل من قائمة العقود.</p></div></div>
<form class="fw" novalidate><div>{sec(1, "العميل", "صاحب التأشيرة.", s1)}{sec(2, "العاملة", "اختر طريقة تحديد العاملة.", s2)}{sec(3, "مساند والتأشيرة", "من منصة مساند.", s3)}{sec(4, "المالية والمسوّق", "قيمة العقد وما دُفع منها.", s4)}</div>
<aside class="idx"><p>أقسام النموذج</p><a class="dn" href="#s1"><i>✓</i>العميل</a><a class="dn" href="#s2"><i>✓</i>العاملة</a><a class="on" href="#s3"><i>3</i>مساند والتأشيرة<small>حقلان ناقصان</small></a><a href="#s4"><i>4</i>المالية والمسوّق</a>
<div class="sum"><h4>ملخص العقد</h4><div><span>العميل</span><b>العنود الحربي</b></div><div><span>العاملة</span><b>FATIMA MENDOZA</b></div><div class="tot"><span>القيمة</span><b class="n">21,000 ر.س</b></div><div><span>المدفوع</span><b class="n">6,300 ر.س</b></div><div><span>المتبقي</span><b class="n">14,700 ر.س</b></div></div></aside></form>
<div class="fbar"><span class="fbar__w">{ic('alert', 18)}حقلان مطلوبان لم يُعبّآ</span><span class="sp"></span><a class="btn btn--ghost" href="list.html">إلغاء</a><button class="btn" type="button">حفظ وإضافة آخر</button><button class="btn btn--p" type="button">{ic('check', 16)}إنشاء العقد</button></div>'''
    return page('عقد استقدام جديد', ['الاستقدام', 'عقود الاستقدام', 'عقد استقدام جديد'], 'rec', 'العقود النشطة', body, 'ct--form')


# ───────── 0. principles (مبادئ التصميم) ─────────
def principles():
    PR = [('هدوء قبل الزينة', 'خلفية بيضاء، حدود رمادية خفيفة، ولون واحد للفعل (الكحلي). اللون الأحمر للتأخير والخطر فقط.', 'لا تدرّجات ولا ظلال ثقيلة ولا بطاقات ملوّنة للزينة.'),
          ('القائمة = هيكل الشركة', 'سبع إدارات على الشريط بنفس ترتيب الكود: الرئيسية، الاستقدام، التأجير، التشغيل، العملاء، المالية، الإدارة. اللوحة تعرض صفحات الإدارة المختارة فقط.', 'لا قوائم متداخلة ولا أكثر من مستوى عناوين واحد داخل الإدارة.'),
          ('الرقم يقود للعمل', 'كل عدد في القائمة أو اللوحة أو الشرائح رابط يفتح نفس السجلات بالضبط. الأحمر = ينتظر إجراءً.', 'لا رقم بلا رابط، ولا رسم بلا عرض جدول.'),
          ('عنوان واحد، فعل واحد', 'كل صفحة لها عنوان واحد (24) وسطر يشرح الحالة، وزر أساسي واحد في كل منطقة.', 'لا زرين أساسيين متجاورين، ولا أزرار ملونة داخل الصفوف.'),
          ('ترتيب ثابت لكل نوع', 'أربعة أنواع فقط: جدول، عرض، إضافة، لوحة. كل نوع له نفس الترتيب في كل الأقسام (انظر «تشريح الشاشات»).', 'لا تخطيط خاص لشاشة واحدة.'),
          ('عربي أولًا، والأرقام مستقيمة', 'RTL هو الأصل. الأرقام والجوال والتواريخ LTR بعرض ثابت. الزمن في الرسوم من اليمين لليسار.', 'لا كلمات إنجليزية في الواجهة العربية (PENDING، Submit).')]
    pr = ''.join(f'<div class="card"><i class="n">0{i + 1}</i><b>{t}</b><p>{d}</p><p class="no">✕ {n}</p></div>' for i, (t, d, n) in enumerate(PR))
    COL = [('--navy', '#191936', 'كحلي', 'الشريط، الزر الأساسي، المختار'), ('--brand', '#1a5f9e', 'أزرق الروابط', 'الروابط فقط'), ('--blue', '#1d70b7', 'أزرق البيانات', 'الرسوم والتقدّم'),
           ('--ink', '#101828', 'حبر', 'العناوين والقيم'), ('--muted', '#667085', 'باهت', 'الوصف والسطر الثاني'), ('--line', '#eaecf0', 'خط', 'الحدود'),
           ('--subtle', '#f9fafb', 'خلفية خفيفة', 'رأس الجدول، التحويم'), ('--danger', '#b42318', 'خطر', 'متأخر، مرفوض'), ('--warn', '#b54708', 'تنبيه', 'بانتظار، قريب'),
           ('--ok', '#067647', 'تم', 'ساري، مكتمل، متاحة'), ('--info', '#175cd3', 'جارٍ', 'مرحلة جارية')]
    sw = ''.join(f'<div><i style="background:{h}"></i><p><b>{n}</b><span class="n">{h}</span> · {u}</p></div>' for _, h, n, u in COL)
    TS = [('24 / 700', '<span style="font-size:24px;font-weight:700;color:var(--ink)">عنوان الصفحة</span>'), ('18 / 700', '<span style="font-size:18px;font-weight:700;color:var(--ink)">عنوان لوحة</span>'),
          ('15 / 700', '<span style="font-size:15px;font-weight:700;color:var(--ink)">عنوان بطاقة أو قسم</span>'), ('14 / 400', 'المتن والقيم في الجدول'),
          ('13.5 / 600', '<span style="font-size:13.5px;font-weight:600">تسمية حقل وزر</span>'), ('12.5 / 400', '<span style="font-size:12.5px;color:var(--muted)">سطر ثانٍ، تلميح، تاريخ</span>'),
          ('12 / 600', '<span style="font-size:12px;font-weight:600;color:var(--faint)">عنوان مجموعة في القائمة</span>'), ('أرقام', '<span class="n" style="font-size:22px;font-weight:700;color:var(--ink)">21,000</span> <span style="color:var(--muted)">ر.س</span> · <span class="n">056 ••• 1139</span> · <span class="n">2026-11-25</span>')]
    ts = ''.join(f'<div><span class="n">{a}</span><div>{b}</div></div>' for a, b in TS)
    SC = [('login.html', 'تسجيل الدخول', 'بطاقة بيضاء على خلفية كحلية.'), ('dashboard.html', 'لوحة المعلومات', 'أرقام الشهر، ما ينتظر اليوم، المراحل، الأداء حسب الإدارة.'),
          ('list.html', 'جدول: عقود الاستقدام', 'تبويبات، شرائح المراحل، البحث والفلاتر، الجدول.'), ('show.html', 'عرض: عقد', 'تنبيه، المراحل، الأطراف، البيانات، المالية، النشاط.'),
          ('create.html', 'إضافة: عقد استقدام', 'أقسام مرقّمة، فهرس وملخص، شريط حفظ ثابت.')]
    sc = ''.join(f'<a class="card" href="{h}"><b>{t}</b><span>{d}</span><em>افتح ←</em></a>' for h, t, d in SC)
    AN = [('جدول', ['العنوان + سطر الحالة + «تصدير» و«جديد»', 'تبويبات المجموعات بأعدادها', 'شرائح المراحل (الأحمر = متأخر)', 'بحث واحد + الفترة + 2–4 فلاتر + «فلاتر أخرى»', 'الجدول: المعرّف ← الأطراف ← البيانات ← الحالة ← الإجراء التالي ← ⋮', 'الترقيم']),
          ('عرض', ['رجوع للقائمة', 'العنوان + شارة الحالة + الإجراء التالي', 'تنبيه إن وُجد', 'المراحل أفقيًا', 'الأطراف ← البيانات ← المالية', 'جانبًا: النشاط والمرفقات']),
          ('إضافة', ['رجوع للقائمة', '«<الشيء> جديد» + سطر', 'القرار الذي يغيّر النموذج أولًا (بطاقات)', 'أقسام مرقّمة: عنوان + لماذا + حقول في عمودين', 'جانبًا: فهرس بالناقص + ملخص حي', 'شريط حفظ: الحالة ← إلغاء ← حفظ']),
          ('لوحة', ['تحية + ما ينتظر اليوم + «جديد»', 'أربعة أرقام للشهر بخط اتجاه', 'يحتاج إجراء ↔ أين تقف العقود', 'الأداء حسب الإدارة (نفس أقسام القائمة)', 'كل رسم له «جدول»', 'آخر ما تحرّك'])]
    an = ''.join(f'<div class="card card__b"><h3>{t}</h3><ol>' + ''.join(f'<li>{e(x)}</li>' for x in items) + '</ol></div>' for t, items in AN)
    return HEAD.format(title='مبادئ التصميم — الاتجاه أ') + f'''<body>
<header class="doc__top"><img src="../../assets/web/assets/images/logoh.svg" alt="أسس الإنجاز"><nav>
<a class="on" href="index.html">المبادئ</a>{''.join(f'<a href="{h}">{t.split(":")[0]}</a>' for h, t, _ in SC)}</nav></header>
<main class="doc">
<section><h1>مبادئ التصميم — الاتجاه «أ»</h1><p class="lead" style="margin-top:6px">هادئ ومؤسسي، بخط Cairo. القائمة الجانبية هي قائمة الكود نفسها (الإدارات السبع وصفحاتها وأعدادها بنفس الترتيب) مرسومة بهذا الاتجاه. هذه الصفحة والشاشات الخمس هي نقطة البداية: كل شاشة جديدة تنسخ واحدة منها.</p>
<div class="prin">{pr}</div></section>
<section><h2>الشاشات الأساسية</h2><p class="lead">كل شاشة في النظام واحدة من هذه الأنواع.</p><div class="screens">{sc}</div></section>
<section><h2>تشريح الشاشات</h2><p class="lead">الترتيب من الأعلى للأسفل، ثابت في كل الأقسام.</p><div class="anat">{an}</div></section>
<section><h2>الألوان</h2><p class="lead">لون واحد للفعل، وأربع نغمات للحالة بنفس المعنى في الشرائح والجدول والعرض.</p><div class="sw">{sw}</div></section>
<section><h2>النصوص</h2><p class="lead">Cairo فقط، بالأوزان 400 و500 و600 و700.</p><div class="ts">{ts}</div></section>
<section><h2>المكوّنات</h2><p class="lead">الأزرار والحالات والحقول كما تظهر في الشاشات.</p>
<div class="demo"><button class="btn btn--p">{ic('check', 16)}حفظ العميل</button><button class="btn">{ic('export', 16)}تصدير</button><button class="btn btn--ghost">إلغاء</button><button class="btn btn--danger">إلغاء العقد</button><a class="lnk" href="#">نقل إلى التفييز {ic('left', 15)}</a></div>
<div class="demo"><span class="st">التفويض · منذ 5 أيام</span><span class="st st--late">التفويض · متأخر 7 أيام</span><span class="st st--wait">بانتظار الاعتماد</span><span class="st st--ok">مكتمل</span><span class="st st--off">ملغى</span></div>
<div class="demo"><span class="bdg bdg--info">مساند</span><span class="bdg bdg--late">3 متأخرة</span><span class="bdg bdg--wait">بانتظار</span><span class="bdg bdg--ok">متاحة</span><span class="bdg">منتهٍ</span></div>
<div class="g" style="max-width:640px;margin-top:18px">{fld('رقم الجوال', '', True, ph='5XXXXXXXX', hint='9 أرقام يبدأ بـ 5.', ltr=True)}{fld('رقم الهوية', '10234', True, err='رقم الهوية 10 أرقام يبدأ بـ 1 أو 2', ltr=True)}{fld('الراتب', '1,500', unit='ر.س', ltr=True)}{fld('الجنسية', sel=['إثيوبيا', 'كينيا', 'الفلبين'])}</div>
</section>
<section><h2>القائمة الجانبية</h2><p class="lead">الشريط الكحلي يحمل الإدارات السبع، والشارة الحمراء = عدد ما ينتظر فيها. اللوحة تعرض صفحات الإدارة المختارة بعناوين صغيرة وأعداد. «فلترة القائمة» تبحث في كل الروابط، حتى في الإدارات غير المفتوحة، وتتجاهل الهمزات والتشكيل؛ Enter يفتح الأول وEsc يمسح. اختصار «/» لبحث السجلات في الشريط العلوي. زر أسفل الشريط يخفي اللوحة، وعلى الجوال تصبح القائمة درجًا.</p></section>
</main><script src="a.js"></script></body></html>
'''


def build():
    out = {'index.html': principles(), 'login.html': login(), 'dashboard.html': dashboard(),
           'list.html': list_page(), 'show.html': show(), 'create.html': create()}
    for name, doc in out.items():
        (HERE / name).write_text(doc, encoding='utf-8')
        print('wrote kit/direction-a/' + name)


if __name__ == '__main__':
    build()

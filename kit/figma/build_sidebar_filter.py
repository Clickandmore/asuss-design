"""Direction A — sidebar filter («فلترة القائمة»): one screen in context + a board of its states.
Writes kit/figma/sidebar-filter.html; freeze it with freeze.js before sending to Figma (see README.md)."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build_direction_a import ROOT, CSS, ic, logo, sidebar, list_screen

ZWJ = '‍'  # keeps Arabic letters joined across the <mark> edge once each piece is pinned on its own

EXTRA = '''
.sb .flt{height:36px;flex:none;border:1px solid #eaecf0;background:#fff;border-radius:8px;display:flex;align-items:center;gap:8px;padding:0 10px;margin:0 0 4px;color:#98a2b3;font-size:13.5px}
.sb .flt.on{border-color:#191936;box-shadow:0 0 0 3px rgba(25,25,54,.08);color:#101828;font-weight:500}
.sb .flt .x{margin-right:auto;color:#98a2b3;display:flex}
.sb .meta{font-size:12px;color:#667085;margin:6px 10px 2px}
.sb .dep{display:flex;gap:8px;align-items:center;margin:14px 10px 2px;font-size:12px;font-weight:600;color:#667085}
.sb .dep svg{color:#98a2b3}
.sb a.res{padding-right:36px}
.sb a.fo{background:#f2f4f7;color:#101828}
.sb a .ent{margin-right:auto;font-size:11px;color:#667085;border:1px solid #d0d5dd;border-radius:4px;padding:0 5px;background:#fff;line-height:18px}
mark{background:#fdeec2;color:#101828;border-radius:3px;font-weight:700}
.sb .hint{margin-top:auto;font-size:12px;color:#667085;padding:10px;border-top:1px solid #eaecf0;display:flex;gap:12px}
.sb .hint kbd{font-family:inherit;font-size:11px;border:1px solid #d0d5dd;border-radius:4px;padding:0 5px;background:#fff;color:#475467;margin-left:4px}
.sb .empty{margin:24px 10px 0;text-align:center}
.sb .empty b{display:block;color:#101828;font-size:14px;margin:10px 0 4px}
.sb .empty p{font-size:13px;color:#667085}
.sb .empty .lnk{margin-top:14px;justify-content:center}
.board{width:1440px;height:900px;background:#f9fafb;direction:rtl;font-family:"Cairo",sans-serif;color:#344054;font-size:14px;line-height:1.5;padding:36px 40px;overflow:hidden}
.board h1{margin-bottom:4px}
.states{display:flex;gap:28px;margin-top:24px;align-items:flex-start}
.state{display:flex;flex-direction:column;gap:10px}
.state>p{font-weight:600;color:#101828;display:flex;gap:8px;align-items:center}
.state>p i{font-style:normal;width:22px;height:22px;border-radius:50%;background:#191936;color:#fff;font-size:12px;display:grid;place-items:center}
.state .sb{height:700px;border:1px solid #eaecf0;border-radius:12px;box-shadow:0 1px 3px rgba(16,24,40,.06)}
.notes{flex:1;padding-top:32px}
.notes h3{font-size:15px;font-weight:700;color:#101828;margin-bottom:10px}
.notes li{list-style:none;padding:9px 0;border-bottom:1px solid #eaecf0;font-size:13.5px;color:#475467}
.notes li b{color:#101828;font-weight:600}
'''

# full navigation tree (labels as in screens/dashboard.html)
DEPTS = [('الرئيسية','home'),('الاستقدام','file'),('التأجير','hand'),('التشغيل','house'),('العملاء','headset'),('المالية','wallet'),('الإدارة','cog')]

def hl(label, q):
    i = label.find(q)
    a, m, b = label[:i], label[i:i+len(q)], label[i+len(q):]
    if a and not a.endswith(' '): a, m = a + ZWJ, ZWJ + m
    if b and not b.startswith(' '): m, b = m + ZWJ, ZWJ + b
    NB = '\u00a0'  # a pinned piece drops edge spaces
    a = a[:-1] + NB if a.endswith(' ') else a
    b = NB + b[1:] if b.startswith(' ') else b
    return f'{a}<mark>{m}</mark>{b}'

def filtered(q, results, count_line):
    out = [f'<aside class="sb"><img src="{logo}" alt="أسس الإنجاز">',
           f'<div class="flt on">{ic("search",16,"#667085")}<span>{q}</span><span class="x">{ic("x",16)}</span></div>',
           f'<div class="meta">{count_line}</div>']
    first = True
    for dept, items in results:
        icon = dict(DEPTS)[dept]
        out.append(f'<div class="dep">{ic(icon,15)}<span>{dept}</span></div>')
        for label, c in items:
            cls = 'res fo' if first else 'res'
            tail = '<span class="ent">Enter ↵</span>' if first else (f'<span class="c n">{c}</span>' if c else '')
            out.append(f'<a class="{cls}"><span>{hl(label, q)}</span>{tail}</a>')
            first = False
    out.append('<div class="hint"><span><kbd>Enter</kbd>يفتح الأول</span><span><kbd>Esc</kbd>يمسح البحث</span></div></aside>')
    return ''.join(out)

Q = 'عقود'
RESULTS = [('الاستقدام', [('العقود النشطة','34'), ('جميع العقود','412')]),
           ('التأجير', [('جميع عقود التأجير','22')]),
           ('المالية', [('مالية العقود',None)])]
SB_TYPING = filtered(Q, RESULTS, '4 روابط في 3 أقسام')

def idle():
    s = sidebar('عقود الاستقدام')
    box = f'<div class="flt">{ic("search",16)}<span>فلترة القائمة</span></div>'
    return s.replace('alt="أسس الإنجاز">', 'alt="أسس الإنجاز">' + box, 1)

def empty():
    return (f'<aside class="sb"><img src="{logo}" alt="أسس الإنجاز">'
            f'<div class="flt on">{ic("search",16,"#667085")}<span>سفر</span><span class="x">{ic("x",16)}</span></div>'
            f'<div class="empty">{ic("search",28,"#98a2b3")}<b>لا يوجد قسم باسم «سفر»</b><p>جرّب «رحلات» أو «طيران».</p>'
            f'<span class="lnk">ابحث عن «سفر» في السجلات {ic("left",15)}</span></div>'
            '<div class="hint"><span><kbd>Esc</kbd>يمسح البحث</span></div></aside>')

def context_screen():
    s = list_screen().replace(sidebar('عقود الاستقدام'), SB_TYPING, 1)
    return s.replace('data-name="1 — قائمة عقود الاستقدام"', 'data-name="4 — فلترة القائمة الجانبية"', 1)

def board():
    notes = ['<b>تبحث في كل الروابط</b>، حتى اللي جوه أقسام مقفولة (66 رابط في 7 أقسام).',
             '<b>النتائج متجمعة تحت القسم</b> بأيقونته، والجزء المطابق متعلّم.',
             '<b>تتجاهل الهمزات والتشكيل</b>: «إعتماد» تلاقي «الاعتماد»، و«ة» زي «ه».',
             '<b>Enter</b> يفتح أول نتيجة. <b>Esc</b> يمسح ويرجّع القائمة زي ما كانت.',
             '<b>لو مفيش نتيجة</b>، تقدر تنقل نفس الكلمة لبحث السجلات فوق بضغطة.',
             '<b>اختصار «/» يفضل لبحث السجلات</b> فوق (رقم العقد، الجوال، الاسم)، لأنه أكتر استخدامًا.']
    li = ''.join(f'<li>\u200f{n}</li>'.replace('</b> ', '</b>\u00a0').replace('. <b>', '.\u00a0<b>') for n in notes)
    st = lambda n, t, sb: f'<div class="state"><p><i>{n}</i>{t}</p>{sb}</div>'
    return (f'<div class="board screen" data-name="5 — فلترة القائمة: الحالات" style="display:block">'
            f'<h1>فلترة القائمة الجانبية</h1><p class="sub">خانة فوق القائمة تختصر الأقسام لحد ما توصل للصفحة اللي عايزها.</p>'
            f'<div class="states">{st(1,"الوضع العادي",idle())}{st(2,"أثناء الكتابة",SB_TYPING)}{st(3,"مفيش نتيجة",empty())}'
            f'<div class="notes"><h3>السلوك</h3><ul>{li}</ul></div></div></div>')

html = f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>أسس — فلترة القائمة (الاتجاه أ)</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap">
<style>{CSS}{EXTRA}</style></head><body>{context_screen()}{board()}</body></html>'''
out = ROOT/'kit/figma/sidebar-filter.html'
out.write_text(html, encoding='utf-8')
print(out, len(html))

/*
 * صلاحيات دور (role-perms): بحث، عدّادات، اختيار مجموعة، تحديد/إلغاء الكل، فتح/طي الأقسام.
 * نفس الملف في asuss-design وفي asuss (public/admin/custom). لا يغيّر أسماء الحقول: perms[] كما هي.
 *   form[data-perm-form]  ← الحاوية
 *   [data-perm-q]          بحث (يطابق نص البطاقة + title + value + data-search إن وُجد)
 *   [data-perm-n], [data-perm-n2], [data-perm-total], [data-perm-pbar], [data-perm-empty]
 *   details.as-perm__sec > [data-sec-n] ; [data-grp] > [data-grp-n], [data-grp-toggle]
 *   [data-perm-open], [data-perm-close], [data-perm-all], [data-perm-none]
 */
(function () {
    'use strict';
    function init() {
        var form = document.querySelector('[data-perm-form]');
        if (!form) return;
        var boxes = Array.prototype.slice.call(form.querySelectorAll('input[name="perms[]"]'));
        var secs = Array.prototype.slice.call(form.querySelectorAll('.as-perm__sec'));
        var grps = Array.prototype.slice.call(form.querySelectorAll('[data-grp]'));
        var fmt = new Intl.NumberFormat('en-US');
        function q(sel) { return form.querySelector(sel); }
        function all(sel, fn) { form.querySelectorAll(sel).forEach(fn); }
        function on(b) { return b.checked; }

        function refresh() {
            var n = boxes.filter(on).length;
            all('[data-perm-n], [data-perm-n2]', function (el) { el.textContent = fmt.format(n); });
            all('[data-perm-total]', function (el) { el.textContent = fmt.format(boxes.length); });
            var bar = q('[data-perm-pbar]');
            if (bar) bar.style.width = (boxes.length ? Math.round(n * 100 / boxes.length) : 0) + '%';
            grps.forEach(function (g) {
                var b = g.querySelectorAll('input[name="perms[]"]'), k = Array.prototype.filter.call(b, on).length;
                var c = g.querySelector('[data-grp-n]'); if (c) c.textContent = fmt.format(k);
                var t = g.querySelector('[data-grp-toggle]'); if (t) t.textContent = b.length && k === b.length ? 'إلغاء المجموعة' : 'اختيار المجموعة';
            });
            secs.forEach(function (s) {
                var k = Array.prototype.filter.call(s.querySelectorAll('input[name="perms[]"]'), on).length;
                var c = s.querySelector('[data-sec-n]'); if (c) c.textContent = fmt.format(k) + ' محددة';
            });
        }

        function set(list, v) { list.forEach(function (b) { if (!b.disabled) b.checked = v; }); refresh(); }

        form.addEventListener('change', function (e) { if (e.target.name === 'perms[]') refresh(); });
        all('[data-grp-toggle]', function (btn) {
            btn.addEventListener('click', function () {
                var g = btn.closest('[data-grp]'), b = Array.prototype.slice.call(g.querySelectorAll('input[name="perms[]"]'));
                var visible = b.filter(function (x) { return !x.closest('.as-perm__item').hidden; });
                set(visible, !visible.every(on));
            });
        });
        function shown() { return boxes.filter(function (b) { return !b.closest('.as-perm__item').hidden; }); }
        all('[data-perm-all]', function (b) { b.addEventListener('click', function () { set(shown(), true); }); });
        all('[data-perm-none]', function (b) { b.addEventListener('click', function () { set(shown(), false); }); });
        all('[data-perm-open]', function (b) { b.addEventListener('click', function () { secs.forEach(function (s) { s.open = true; }); }); });
        all('[data-perm-close]', function (b) { b.addEventListener('click', function () { secs.forEach(function (s) { s.open = false; }); }); });

        var input = q('[data-perm-q]');
        function norm(s) { return (s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim(); }
        if (input) input.addEventListener('input', function () {
            var t = norm(input.value), any = false;
            boxes.forEach(function (b) {
                var item = b.closest('.as-perm__item');
                var hay = norm(item.dataset.search || (item.textContent + ' ' + (item.title || '') + ' ' + b.value));
                item.hidden = !!t && hay.indexOf(t) < 0;
            });
            grps.forEach(function (g) {
                var vis = g.querySelectorAll('.as-perm__item:not([hidden])').length;
                g.hidden = !vis;
            });
            secs.forEach(function (s) {
                var vis = s.querySelectorAll('[data-grp]:not([hidden])').length;
                s.hidden = !vis; if (vis) { any = true; if (t) s.open = true; }
            });
            var empty = document.querySelector('[data-perm-empty]'); if (empty) empty.hidden = any;
        });
        refresh();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

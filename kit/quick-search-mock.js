/*
 * Kit only (not ported to asuss): feeds asuss's own quick search (assets/admin/custom/quick-search.js, unchanged).
 * - pages: a hidden copy of the sidebar links. In asuss every page has its own path; here many share
 *   records.html#…, so each copy gets a ?p= number to keep them apart.
 * - records: a few sample rows, in the JSON shape of AdminQuickSearchRecords::search().
 * Load before quick-search.js.
 */
(function () {
    'use strict';
    var box = document.createElement('div');
    box.id = 'kit-qs-pages'; box.hidden = true;
    document.querySelectorAll('.as-pane').forEach(function (pane, d) {
        pane.querySelectorAll('.as-nav__group').forEach(function (g, i) {
            var label = g.querySelector('.as-nav__label');
            var wrap = document.createElement('div');
            wrap.setAttribute('data-qs-section', pane.getAttribute('aria-label') + (label ? ' / ' + label.textContent : ''));
            g.querySelectorAll('.as-nav__link').forEach(function (a, k) {
                var href = a.getAttribute('href');
                if (href === '#') return;
                var p = href.split('#'), c = document.createElement('a');
                c.href = p[0] + '?p=' + [d, i, k].join('') + (p[1] ? '#' + p[1] : '');
                c.textContent = a.querySelector('.as-nav__text').textContent;
                c.insertAdjacentHTML('afterbegin', '<i class="' + document.querySelector('.as-rail__btn[data-dept="' + pane.dataset.dept + '"] i').className + '"></i>');
                wrap.appendChild(c);
            });
            box.appendChild(wrap);
        });
    });
    document.body.appendChild(box);

    // a record result opens its list with the search already typed (asuss opens the record itself)
    var rq = new URLSearchParams(location.search).get('rq');
    if (rq) { try { sessionStorage.setItem('as-records-q', rq); } catch (e) {} }
    function row(list, q, title, subtitle) { return { title: title, subtitle: subtitle, url: 'records.html?rq=' + encodeURIComponent(q) + '#' + list }; }
    var GROUPS = [
        { key: 'clients', label: 'العملاء', icon: 'fa-user', items: [
            row('clients', 'فيصل الشمري', 'فيصل الشمري', '057 ••• 5032'), row('clients', 'يزيد القحطاني', 'يزيد القحطاني', '050 ••• 7312'),
            row('clients', 'نورة العمري', 'نورة العمري', '053 ••• 0932'), row('clients', 'فهد الزهراني', 'فهد الزهراني', '051 ••• 5377')] },
        { key: 'maids', label: 'السير الذاتية', icon: 'fa-id-card', items: [
            row('maids', 'MARTHA', 'MARTHA SANTOS', 'إندونيسيا · جواز B9474549'), row('maids', 'ESTHER', 'ESTHER GIRMA', 'أوغندا · جواز S0894314'),
            row('maids', 'SITI', 'SITI BEGUM', 'كينيا · جواز O2329462')] },
        { key: 'recruitment_contracts', label: 'عقود الاستقدام', icon: 'fa-file-signature', items: [
            row('recruitment/all', '360', 'عقد استقدام #360', 'فيصل الشمري · MARTHA SANTOS'), row('recruitment/all', '357', 'عقد استقدام #357', 'يزيد القحطاني · ESTHER GIRMA'),
            row('recruitment/all', '328', 'عقد استقدام #328', 'نورة العمري · NUR ACHIENG')] }
    ];
    function fold(s) { return s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase(); }
    var real = window.fetch;
    window.fetch = function (url, opts) {
        url = String(url);
        if (url.indexOf('kit:') !== 0) return real.apply(this, arguments);
        var body = { pages: [], translations: {}, keywords: {} };
        if (url.indexOf('kit:records') === 0) {
            var q = fold(decodeURIComponent(url.split('q=')[1] || ''));
            body = { q: q, groups: GROUPS.map(function (g) {
                return Object.assign({}, g, { items: g.items.filter(function (x) { return fold(x.title + ' ' + x.subtitle).indexOf(q) >= 0; }) });
            }).filter(function (g) { return g.items.length; }) };
        }
        return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })); }, 180); });
    };
})();

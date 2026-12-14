/*
 * البحث السريع أعلى لوحة التحكم.
 *
 * - الصفحات: تُقرأ من القائمة الجانبية المعروضة (مفلترة بالصلاحيات من الخادم أصلاً)،
 *   ثم يكمّلها طلب واحد للخادم بترجمة الأسماء للغة الأخرى وصفحات إضافية ومرادفات.
 *   يُحفظ الرد في sessionStorage، فلا يتكرر الطلب بين الصفحات.
 * - البيانات: طلب للخادم بعد توقف الكتابة (debounce) مع إلغاء الطلب السابق
 *   (AbortController) وحفظ آخر النتائج في الذاكرة.
 * - لا شيء يُحمَّل قبل أن يستخدم الموظف البحث.
 */
(function () {
    'use strict';

    var PAGE_DEBOUNCE_MS = 90;
    var RECORD_DEBOUNCE_MS = 300;
    var MAX_PAGE_RESULTS = 8;
    var MAX_RECENT = 6;
    var RECORD_CACHE_SIZE = 40;

    var root = document.querySelector('[data-ck-quick-search]');
    if (!root) return;

    var input = root.querySelector('.ck-qs-input');
    var panel = root.querySelector('.ck-qs-panel');
    var spinner = root.querySelector('.ck-qs-spinner');
    if (!input || !panel) return;

    var cfg = {
        pagesUrl: root.dataset.pagesUrl,
        recordsUrl: root.dataset.recordsUrl,
        version: root.dataset.version || '1',
        scope: root.dataset.scope || '0',
        locale: root.dataset.locale === 'en' ? 'en' : 'ar',
        minChars: parseInt(root.dataset.minChars, 10) || 2,
        // اللوحة الجديدة (v2): قائمتها الجانبية، وصفحات القائمة القديمة من الخادم،
        // وتحويل الصفحة القديمة لبديلها الجديد، وأيقونات SVG بدل Font Awesome
        sidebar: root.dataset.sidebar || '.sidebar',
        legacyUrl: root.dataset.legacyUrl || '',
        icons: root.dataset.icons || ''
    };
    var redirects = {};
    try { redirects = JSON.parse(root.dataset.redirects || '{}') || {}; } catch (e) { redirects = {}; }
    var t = {};
    try { t = JSON.parse(root.dataset.i18n || '{}'); } catch (e) { t = {}; }

    var csrfMeta = document.querySelector('meta[name="csrf-token"]');
    var csrf = csrfMeta ? csrfMeta.getAttribute('content') : '';

    // ------------------------------------------------------------------
    // توحيد النص (نفس قواعد QuickSearchText.php)
    // ------------------------------------------------------------------
    var FOLD = {
        'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ى': 'ي', 'ؤ': 'و', 'ئ': 'ي',
        '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
        '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9'
    };
    var STRIP = /[ً-ٰٟـ]/;

    function foldChar(ch) {
        if (STRIP.test(ch)) return '';
        if (FOLD[ch]) return FOLD[ch];
        if (/\s/.test(ch)) return ' ';
        return ch.toLowerCase();
    }

    function fold(value) {
        var out = '';
        var text = String(value || '');
        for (var i = 0; i < text.length; i++) out += foldChar(text.charAt(i));
        return out.replace(/\s+/g, ' ').trim();
    }

    /** النص الموحّد مع موضع كل حرف منه في النص الأصلي، لتعليم الجزء المطابق. */
    function foldWithMap(value) {
        var text = String(value || '');
        var out = '';
        var map = [];
        for (var i = 0; i < text.length; i++) {
            var f = foldChar(text.charAt(i));
            for (var j = 0; j < f.length; j++) { out += f.charAt(j); map.push(i); }
        }
        return { text: out, map: map };
    }

    function cleanLabel(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    // ------------------------------------------------------------------
    // فهرس الصفحات
    // ------------------------------------------------------------------
    var entries = null;          // [{url,key,path,title,alt,section,sectionAlt,crumbs,icon,keywords,f*}]
    var serverState = 'idle';    // idle | loading | done | failed

    var SKIP_IN_LABEL = 'i,svg,img,.badge,.arrow,[class*="badge"],[class*="count"]';

    function labelOf(link) {
        var parts = [];
        link.childNodes.forEach(function (node) {
            if (node.nodeType === 3) {
                parts.push(node.nodeValue);
            } else if (node.nodeType === 1 && !node.matches(SKIP_IN_LABEL)) {
                parts.push(node.textContent);
            }
        });
        // أرقام العدادات الملصقة بالاسم (مثل "عقود سارية 360")
        return cleanLabel(parts.join(' ')).replace(/\s+\d+$/, '');
    }

    function pageKey(url) {
        try {
            var u = new URL(url, window.location.origin);
            return u.pathname.replace(/\/+$/, '') + u.search;
        } catch (e) {
            return url;
        }
    }

    function pathOf(url) {
        try {
            return new URL(url, window.location.origin).pathname.replace(/\/+$/, '') || '/';
        } catch (e) {
            return url;
        }
    }

    /** رابط صفحة قديمة لها بديل في اللوحة الجديدة يُستبدل بالبديل. */
    function redirectUrl(url) {
        return redirects[pathOf(url)] || url;
    }

    /** أيقونة Font Awesome => أيقونة icons.svg في اللوحة الجديدة. */
    var SVG_ICONS = {
        'fa-user': 'user', 'fa-id-card-o': 'id-card', 'fa-shopping-bag': 'shopping-bag',
        'fa-shopping-cart': 'shopping-cart', 'fa-file-text-o': 'file-text', 'fa-file-text': 'file-text',
        'fa-file-o': 'files', 'fa-exchange': 'arrow-left-right', 'fa-commenting-o': 'messages-square',
        'fa-cog': 'settings', 'fa-bar-chart': 'bar-chart-3', 'fa-gavel': 'gavel', 'fa-lock': 'key-round',
        'fa-plus': 'plus', 'fa-user-plus': 'user-plus', 'fa-search': 'search', 'fa-share-alt': 'send',
        'fa-bolt': 'sparkles', 'fa-image': 'files', 'fa-history': 'history'
    };

    function svgIconName(icon) {
        if (!icon) return 'file-text';
        if (icon.indexOf('svg:') === 0) return icon.slice(4);
        var match = String(icon).match(/fa-[a-z0-9-]+/g) || [];
        for (var i = 0; i < match.length; i++) {
            if (SVG_ICONS[match[i]]) return SVG_ICONS[match[i]];
        }
        return 'file-text';
    }

    /**
     * يقرأ روابط قائمة جانبية (المعروضة، أو القديمة القادمة من الخادم).
     * @param {Element} sidebar
     * @param {Object} seen مفاتيح الصفحات المقروءة سابقاً
     * @param {Object} byKey المفتاح => الصفحة، لإضافة الاسم القديم كمرادف عند التكرار
     */
    function harvestSidebar(sidebar, seen, byKey) {
        var list = [];
        seen = seen || {};
        byKey = byKey || {};
        if (!sidebar) return list;

        sidebar.querySelectorAll('a[href]').forEach(function (link) {
            var raw = link.getAttribute('href') || '';
            if (!raw || raw.charAt(0) === '#' || /^(javascript|mailto|tel):/i.test(raw)) return;
            if (link.hasAttribute('data-bs-toggle') || link.hasAttribute('data-toggle')) return;
            if (link.closest('form') || /logout/i.test(raw)) return;

            var absolute;
            try { absolute = new URL(raw, window.location.href); } catch (e) { return; }
            if (absolute.origin !== window.location.origin) return;

            var title = labelOf(link);
            if (!title) return;

            var url = redirectUrl(absolute.href);
            var key = pageKey(url);
            if (seen[key]) {
                // نفس الصفحة باسم آخر (مثل اسمها في القائمة القديمة): يبقى الاسم مرادفاً لها
                var existing = byKey[key];
                if (existing && fold(title) !== existing.fTitle && existing.keywords.indexOf(title) === -1) {
                    existing.keywords.push(title);
                    refold(existing);
                }
                return;
            }
            seen[key] = true;

            // الأقسام الأب من الخارج للداخل: "إدارة التشغيل / عقود الاستقدام"
            var crumbs = [];
            for (var node = link.parentElement; node && node !== sidebar; node = node.parentElement) {
                if (node.tagName === 'UL' && (node.classList.contains('sub-menu') || node.classList.contains('collapse'))) {
                    var head = node.parentElement && node.parentElement.querySelector(':scope > a');
                    var headLabel = head ? labelOf(head) : '';
                    if (headLabel) crumbs.unshift(headLabel);
                }
            }
            // قائمة v2: اسم المجموعة في data-qs-section
            var section = link.closest('[data-qs-section]');
            if (section && sidebar.contains(section)) crumbs.unshift(cleanLabel(section.getAttribute('data-qs-section')));

            var icon = link.querySelector('i');
            var use = link.querySelector('use');
            var useHref = use ? (use.getAttribute('href') || use.getAttribute('xlink:href') || '') : '';
            var entry = makeEntry({
                url: url,
                title: title,
                crumbs: crumbs,
                icon: useHref.indexOf('#') !== -1 ? 'svg:' + useHref.split('#').pop() : (icon ? icon.className : 'fa fa-file-o')
            });
            byKey[key] = entry;
            list.push(entry);
        });

        return list;
    }

    function makeEntry(data) {
        var entry = {
            url: data.url,
            key: pageKey(data.url),
            path: pathOf(data.url),
            title: data.title,
            alt: data.alt || '',
            crumbs: data.crumbs || [],
            section: data.section || (data.crumbs || []).join(' / '),
            sectionAlt: data.sectionAlt || '',
            icon: data.icon || 'fa fa-file-o',
            keywords: data.keywords || []
        };
        refold(entry);
        return entry;
    }

    function refold(entry) {
        entry.fTitle = fold(entry.title);
        entry.fAlt = fold(entry.alt);
        entry.fKeywords = fold(entry.keywords.join(' | '));
        entry.fSection = fold(entry.section + ' ' + entry.sectionAlt);
        entry.fAll = [entry.fTitle, entry.fAlt, entry.fKeywords, entry.fSection].join(' | ');
    }

    var seenKeys = {};
    var entriesByKey = {};
    var legacyState = cfg.legacyUrl ? 'idle' : 'done'; // idle | loading | done

    function ensureIndex() {
        if (!entries) entries = harvestSidebar(document.querySelector(cfg.sidebar), seenKeys, entriesByKey);
        loadLegacyIndex();
        // الترجمة والمرادفات تُطلب بعد اكتمال قائمة الأسماء (بما فيها صفحات القائمة القديمة)
        if (legacyState === 'done') loadServerIndex();
        return entries;
    }

    /** صفحات القائمة القديمة للبحث من اللوحة الجديدة (مرة واحدة لكل تبويب). */
    function loadLegacyIndex() {
        if (legacyState !== 'idle') return;

        var cacheKey = 'ckqs:legacy:' + [cfg.version, cfg.scope, cfg.locale].join(':');
        var cached = storageGet(window.sessionStorage, cacheKey);
        if (cached && typeof cached.html === 'string') {
            applyLegacyIndex(cached.html);
            legacyState = 'done';
            return;
        }

        legacyState = 'loading';
        fetch(cfg.legacyUrl, {
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            var html = typeof data.html === 'string' ? data.html : '';
            storageSet(window.sessionStorage, cacheKey, { html: html });
            applyLegacyIndex(html);
        }).catch(function () {
            // البحث يبقى يعمل على قائمة اللوحة الجديدة وحدها
        }).then(function () {
            legacyState = 'done';
            loadServerIndex();
            if (input.value.trim()) renderPages(input.value);
        });
    }

    function applyLegacyIndex(html) {
        if (!html || typeof DOMParser !== 'function') return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var legacy = harvestSidebar(doc.querySelector('.sidebar') || doc.body, seenKeys, entriesByKey);
        Array.prototype.push.apply(entries, legacy);
    }

    function storageGet(store, key) {
        try { return JSON.parse(store.getItem(key)); } catch (e) { return null; }
    }

    function storageSet(store, key, value) {
        try { store.setItem(key, JSON.stringify(value)); } catch (e) { /* التخزين ممتلئ أو معطل */ }
    }

    function hash(text) {
        var h = 0;
        for (var i = 0; i < text.length; i++) { h = ((h << 5) - h + text.charCodeAt(i)) | 0; }
        return (h >>> 0).toString(36);
    }

    function loadServerIndex() {
        if (serverState !== 'idle' || !cfg.pagesUrl) return;

        var labels = {};
        entries.forEach(function (entry) {
            labels[entry.title] = true;
            entry.crumbs.forEach(function (crumb) { labels[crumb] = true; });
        });
        var labelList = Object.keys(labels);
        var cacheKey = 'ckqs:pages:' + [cfg.version, cfg.scope, cfg.locale, hash(labelList.join('|'))].join(':');

        var cached = storageGet(window.sessionStorage, cacheKey);
        if (cached) {
            applyServerIndex(cached);
            serverState = 'done';
            return;
        }

        serverState = 'loading';
        fetch(cfg.pagesUrl, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': csrf
            },
            body: JSON.stringify({ labels: labelList })
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            storageSet(window.sessionStorage, cacheKey, data);
            applyServerIndex(data);
            serverState = 'done';
            if (input.value.trim()) renderPages(input.value);
        }).catch(function () {
            // البحث في القائمة المحلية يبقى يعمل بدون الترجمة والإضافات
            serverState = 'failed';
        });
    }

    function applyServerIndex(data) {
        var translations = data.translations || {};
        var keywords = data.keywords || {};
        var byKey = {};

        entries.forEach(function (entry) {
            byKey[entry.key] = entry;
            entry.alt = translations[entry.title] || entry.alt;
            entry.sectionAlt = entry.crumbs.map(function (crumb) { return translations[crumb] || ''; })
                .filter(Boolean).join(' / ');
            // المرادفات بمسار الصفحة؛ الصفحة المحوّلة لـ v2 تحتفظ بمرادفات صفحتها القديمة أيضاً
            var extra = (keywords[entry.path] || []).slice();
            Object.keys(redirects).forEach(function (oldPath) {
                if (pathOf(redirects[oldPath]) === entry.path) extra = extra.concat(keywords[oldPath] || []);
            });
            entry.keywords = entry.keywords.concat(extra.filter(function (word) { return entry.keywords.indexOf(word) === -1; }));
            refold(entry);
        });

        (data.pages || []).forEach(function (page) {
            var title = cfg.locale === 'en' ? page.en : page.ar;
            var alt = cfg.locale === 'en' ? page.ar : page.en;
            var pageUrl = redirectUrl(page.url);
            var existing = byKey[pageKey(pageUrl)];

            if (existing) {
                existing.alt = existing.alt || (existing.title === title ? alt : title);
                existing.keywords = existing.keywords.concat(page.keywords || []);
                refold(existing);
                return;
            }

            var entry = makeEntry({
                url: pageUrl,
                title: title,
                alt: alt,
                section: cfg.locale === 'en' ? page.section_en : page.section_ar,
                sectionAlt: cfg.locale === 'en' ? page.section_ar : page.section_en,
                icon: 'fa ' + (page.icon || 'fa-file-o'),
                keywords: (page.keywords || []).concat(keywords[pathOf(page.url)] || [])
            });
            entries.push(entry);
            byKey[entry.key] = entry;
        });
    }

    // ------------------------------------------------------------------
    // ترتيب نتائج الصفحات
    // ------------------------------------------------------------------
    function scoreEntry(entry, query, tokens) {
        for (var i = 0; i < tokens.length; i++) {
            if (entry.fAll.indexOf(tokens[i]) === -1) return 0;
        }

        var best = 0;
        [entry.fTitle, entry.fAlt].forEach(function (name, index) {
            if (!name) return;
            var bonus = index === 0 ? 2 : 0; // اسم الواجهة الحالية أولاً
            var score = 0;
            // "ال" التعريف لا تُحسب: "عملاء" تطابق بداية "العملاء"
            if (name === query || name === 'ال' + query) score = 100;
            else if (name.indexOf(query) === 0 || name.indexOf('ال' + query) === 0) score = 85;
            else if ((' ' + name).indexOf(' ' + query) !== -1 || (' ' + name).indexOf(' ال' + query) !== -1) score = 70;
            else if (name.indexOf(query) !== -1) score = 55;
            else if (tokens.every(function (token) { return name.indexOf(token) !== -1; })) score = 45;
            if (score) best = Math.max(best, score + bonus);
        });

        if (!best && entry.fKeywords.indexOf(query) !== -1) best = 35;
        if (!best) best = 20; // كل الكلمات موجودة لكن موزعة بين الاسم والقسم

        // الأسماء الأقصر أقرب لما كُتب
        return best - Math.min(entry.fTitle.length, 60) / 100;
    }

    function searchPages(rawQuery) {
        var query = fold(rawQuery);
        if (!query) return [];
        var tokens = query.split(' ').filter(Boolean);

        return ensureIndex()
            .map(function (entry) { return { entry: entry, score: scoreEntry(entry, query, tokens) }; })
            .filter(function (row) { return row.score > 0; })
            .sort(function (a, b) { return b.score - a.score; })
            .slice(0, MAX_PAGE_RESULTS)
            .map(function (row) { return row.entry; });
    }

    // ------------------------------------------------------------------
    // البحث في البيانات
    // ------------------------------------------------------------------
    var recordCache = new Map();
    var recordController = null;
    var recordState = { query: '', status: 'idle', groups: [] }; // idle | short | loading | done | error

    function searchRecords(rawQuery) {
        var query = cleanLabel(rawQuery);

        if (recordController) { recordController.abort(); recordController = null; }

        if (query.length < cfg.minChars || !cfg.recordsUrl) {
            setRecordState(query, query ? 'short' : 'idle', []);
            return;
        }

        if (recordCache.has(query)) {
            setRecordState(query, 'done', recordCache.get(query));
            return;
        }

        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        recordController = controller;
        setRecordState(query, 'loading', []);

        fetch(cfg.recordsUrl + (cfg.recordsUrl.indexOf('?') === -1 ? '?' : '&') + 'q=' + encodeURIComponent(query), {
            credentials: 'same-origin',
            headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            signal: controller ? controller.signal : undefined
        }).then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        }).then(function (data) {
            var groups = Array.isArray(data.groups) ? data.groups : [];
            recordCache.set(query, groups);
            if (recordCache.size > RECORD_CACHE_SIZE) recordCache.delete(recordCache.keys().next().value);
            if (recordController === controller) recordController = null;
            // نتيجة متأخرة لنص تغيّر بعدها لا تُعرض
            if (cleanLabel(input.value) === query) setRecordState(query, 'done', groups);
        }).catch(function (error) {
            if (error && error.name === 'AbortError') return;
            if (recordController === controller) recordController = null;
            if (cleanLabel(input.value) === query) setRecordState(query, 'error', []);
        });
    }

    function setRecordState(query, status, groups) {
        recordState = { query: query, status: status, groups: groups };
        if (spinner) spinner.hidden = status !== 'loading';
        render();
    }

    // ------------------------------------------------------------------
    // آخر ما فُتح
    // ------------------------------------------------------------------
    // اللوحتان لهما سجل مستقل: روابط v2 والأيقونات تختلف بينهما
    var recentKey = 'ckqs:recent:' + (cfg.icons ? 'v2:' : '') + cfg.scope;

    function recentItems() {
        var items = storageGet(window.localStorage, recentKey);
        return Array.isArray(items) ? items : [];
    }

    function remember(item) {
        if (!item || !item.url) return;
        var items = recentItems().filter(function (old) { return old.url !== item.url; });
        items.unshift({ url: item.url, title: item.title, sub: item.sub || '', icon: item.icon || '' });
        storageSet(window.localStorage, recentKey, items.slice(0, MAX_RECENT));
    }

    // ------------------------------------------------------------------
    // العرض
    // ------------------------------------------------------------------
    var pageResults = [];
    var options = [];       // العناصر القابلة للاختيار بالترتيب
    var activeIndex = -1;

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    /** يضع <mark> حول الجزء المطابق، مع مراعاة توحيد الحروف العربية. */
    function highlighted(text, rawQuery) {
        var fragment = document.createDocumentFragment();
        var query = fold(rawQuery);
        var folded = foldWithMap(text);
        var at = query ? folded.text.indexOf(query) : -1;

        if (at === -1) {
            fragment.appendChild(document.createTextNode(text));
            return fragment;
        }

        var start = folded.map[at];
        var end = folded.map[at + query.length - 1] + 1;
        fragment.appendChild(document.createTextNode(text.slice(0, start)));
        fragment.appendChild(el('mark', null, text.slice(start, end)));
        fragment.appendChild(document.createTextNode(text.slice(end)));
        return fragment;
    }

    function addGroup(container, label) {
        container.appendChild(el('div', 'ck-qs-group', label));
    }

    function addOption(container, item, rawQuery) {
        var index = options.length;
        var link = el('a', 'ck-qs-item');
        link.href = item.url;
        link.id = 'ck-qs-opt-' + index;
        link.setAttribute('role', 'option');
        link.setAttribute('aria-selected', 'false');
        link.setAttribute('tabindex', '-1');
        link.dataset.index = String(index);

        var icon = el('span', 'ck-qs-icon');
        if (cfg.icons) {
            var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
            svg.setAttribute('class', 'v2-icon');
            svg.setAttribute('aria-hidden', 'true');
            use.setAttribute('href', cfg.icons + '#' + svgIconName(item.icon));
            svg.appendChild(use);
            icon.appendChild(svg);
        } else {
            icon.appendChild(el('i', item.icon && item.icon.indexOf('svg:') !== 0 ? item.icon : 'fa fa-file-o'));
        }
        link.appendChild(icon);

        var body = el('span', 'ck-qs-body');
        var title = el('span', 'ck-qs-title');
        title.appendChild(highlighted(item.title, rawQuery));
        body.appendChild(title);
        if (item.sub) body.appendChild(el('span', 'ck-qs-sub', item.sub));
        link.appendChild(body);

        container.appendChild(link);
        options.push(item);
    }

    function render() {
        var rawQuery = input.value;
        var query = cleanLabel(rawQuery);
        var fragment = document.createDocumentFragment();
        options = [];
        activeIndex = -1;

        if (!query) {
            var recent = recentItems();
            if (recent.length) {
                addGroup(fragment, t.recent);
                recent.forEach(function (item) { addOption(fragment, item, ''); });
            }
        } else {
            if (pageResults.length) {
                addGroup(fragment, t.pages);
                pageResults.forEach(function (entry) {
                    addOption(fragment, {
                        url: entry.url,
                        title: entry.title,
                        sub: entry.section || entry.alt,
                        icon: entry.icon,
                        kind: 'page'
                    }, rawQuery);
                });
            }

            var recordsForQuery = recordState.query === query;
            if (recordsForQuery && recordState.status === 'done') {
                recordState.groups.forEach(function (group) {
                    addGroup(fragment, group.label);
                    (group.items || []).forEach(function (item) {
                        addOption(fragment, {
                            url: item.url,
                            title: item.title,
                            sub: item.subtitle,
                            icon: 'fa ' + (group.icon || 'fa-database'),
                            kind: 'record'
                        }, rawQuery);
                    });
                });
            }

            var status = recordsForQuery ? recordState.status : 'loading';
            if (status === 'loading') {
                fragment.appendChild(el('div', 'ck-qs-status', t.searching));
            } else if (status === 'error') {
                fragment.appendChild(el('div', 'ck-qs-status is-error', t.error));
            } else if (!options.length) {
                fragment.appendChild(el('div', 'ck-qs-status', status === 'short' ? t.min_chars : t.no_results));
            }
        }

        panel.textContent = '';
        panel.appendChild(fragment);

        if (panel.childNodes.length) {
            var footer = el('div', 'ck-qs-footer');
            footer.innerHTML = '<span><kbd>↑</kbd><kbd>↓</kbd> ' + escapeHtml(t.hint_navigate) + '</span>'
                + '<span><kbd>Enter</kbd> ' + escapeHtml(t.hint_open) + '</span>'
                + '<span><kbd>Ctrl</kbd>+<kbd>Enter</kbd> ' + escapeHtml(t.hint_new_tab) + '</span>'
                + '<span><kbd>Esc</kbd> ' + escapeHtml(t.hint_close) + '</span>';
            panel.appendChild(footer);
        }

        if (options.length) setActive(0);
        setOpen(document.activeElement === input && panel.childNodes.length > 0);
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function setActive(index) {
        var nodes = panel.querySelectorAll('.ck-qs-item');
        if (!nodes.length) { activeIndex = -1; input.removeAttribute('aria-activedescendant'); return; }
        activeIndex = (index + nodes.length) % nodes.length;
        nodes.forEach(function (node, i) {
            var active = i === activeIndex;
            node.classList.toggle('is-active', active);
            node.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        var current = nodes[activeIndex];
        input.setAttribute('aria-activedescendant', current.id);
        current.scrollIntoView({ block: 'nearest' });
    }

    function setOpen(open) {
        panel.hidden = !open;
        root.classList.toggle('is-open', open);
        input.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function openItem(index, newTab) {
        var item = options[index];
        if (!item) return;
        remember(item);
        if (newTab) {
            window.open(item.url, '_blank', 'noopener');
        } else {
            window.location.href = item.url;
        }
    }

    // ------------------------------------------------------------------
    // الأحداث
    // ------------------------------------------------------------------
    var pageTimer = null;
    var recordTimer = null;

    function renderPages(value) {
        pageResults = searchPages(value);
        render();
    }

    input.addEventListener('focus', function () {
        ensureIndex();
        render();
    });

    input.addEventListener('input', function () {
        var value = input.value;
        var query = cleanLabel(value);

        clearTimeout(pageTimer);
        clearTimeout(recordTimer);

        if (!query) {
            if (recordController) { recordController.abort(); recordController = null; }
            pageResults = [];
            setRecordState('', 'idle', []);
            return;
        }

        // الصفحات من الذاكرة (سريعة)، والبيانات من الخادم بعد توقف الكتابة
        pageTimer = setTimeout(function () { pageTimer = null; renderPages(value); }, PAGE_DEBOUNCE_MS);

        if (recordCache.has(query)) {
            recordState = { query: query, status: 'done', groups: recordCache.get(query) };
        } else if (query.length >= cfg.minChars) {
            recordState = { query: query, status: 'loading', groups: [] };
            recordTimer = setTimeout(function () { searchRecords(value); }, RECORD_DEBOUNCE_MS);
        } else {
            recordState = { query: query, status: 'short', groups: [] };
        }
    });

    input.addEventListener('keydown', function (event) {
        if (event.isComposing) return;

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                if (panel.hidden) render(); else setActive(activeIndex + 1);
                break;
            case 'ArrowUp':
                event.preventDefault();
                setActive(activeIndex - 1);
                break;
            case 'Enter':
                // كُتب نص ولم تُعرض نتائجه بعد (ما زال الـ debounce ينتظر): نعرضها أولاً
                // حتى لا تُفتح نتيجة تخص النص السابق
                if (pageTimer) {
                    clearTimeout(pageTimer);
                    pageTimer = null;
                    renderPages(input.value);
                }
                if (activeIndex >= 0) {
                    event.preventDefault();
                    openItem(activeIndex, event.ctrlKey || event.metaKey);
                }
                break;
            case 'Escape':
                event.preventDefault();
                if (!panel.hidden) {
                    setOpen(false);
                } else if (input.value) {
                    input.value = '';
                    input.dispatchEvent(new Event('input'));
                } else {
                    closeMobile();
                    input.blur();
                }
                break;
            case 'Tab':
                setOpen(false);
                break;
        }
    });

    // نقر عادي يفتح الرابط بنفسه؛ نسجّله فقط في "آخر ما فتحته"
    panel.addEventListener('click', function (event) {
        var link = event.target.closest('.ck-qs-item');
        if (link) remember(options[parseInt(link.dataset.index, 10)]);
    });
    panel.addEventListener('auxclick', function (event) {
        var link = event.target.closest('.ck-qs-item');
        if (link && event.button === 1) remember(options[parseInt(link.dataset.index, 10)]);
    });
    panel.addEventListener('mousemove', function (event) {
        var link = event.target.closest('.ck-qs-item');
        if (link && parseInt(link.dataset.index, 10) !== activeIndex) setActive(parseInt(link.dataset.index, 10));
    });
    // الضغط داخل القائمة لا يُفقد الحقل التركيز
    panel.addEventListener('mousedown', function (event) {
        if (event.target.closest('.ck-qs-item')) return;
        event.preventDefault();
    });

    document.addEventListener('mousedown', function (event) {
        if (root.contains(event.target) || event.target.closest('[data-ck-qs-open]')) return;
        setOpen(false);
        closeMobile();
    });

    // ------------------------------------------------------------------
    // الجوال والاختصارات
    // ------------------------------------------------------------------
    function isMobile() {
        return window.matchMedia('(max-width: 767.98px)').matches;
    }

    function openSearch() {
        if (isMobile()) document.body.classList.add('ck-qs-mobile-open');
        input.focus();
        input.select();
    }

    function closeMobile() {
        document.body.classList.remove('ck-qs-mobile-open');
    }

    document.querySelectorAll('[data-ck-qs-open]').forEach(function (button) {
        button.addEventListener('click', function (event) {
            event.preventDefault();
            openSearch();
        });
    });

    root.querySelectorAll('[data-ck-qs-close]').forEach(function (button) {
        button.addEventListener('click', function () {
            setOpen(false);
            closeMobile();
        });
    });

    function isTypingTarget(target) {
        if (!target) return false;
        var tag = target.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    }

    document.addEventListener('keydown', function (event) {
        var key = (event.key || '').toLowerCase();
        if ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'k') {
            event.preventDefault();
            openSearch();
        } else if (key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isTypingTarget(event.target)) {
            event.preventDefault();
            openSearch();
        }
    });

    // إظهار الاختصار المناسب لنظام التشغيل
    var kbd = root.querySelector('.ck-qs-kbd');
    if (kbd && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) kbd.textContent = '⌘ K';
})();

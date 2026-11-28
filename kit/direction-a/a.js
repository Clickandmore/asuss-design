/* Direction A — behaviour, no libraries.
   Sidebar: rail switches the department; «فلترة القائمة» searches every link of every department.
   Shortcut «/» belongs to the records search in the top bar. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Arabic-aware matching: hamza forms, ta marbuta, alef maqsura, tashkeel and tatweel are ignored.
     Returns the normalised text plus, for every kept character, its index in the original. */
  function fold(s) {
    var out = '', map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (/[ً-ٰٟـ]/.test(c)) continue;
      if (/[أإآٱ]/.test(c)) c = 'ا'; else if (c === 'ة') c = 'ه'; else if (c === 'ى') c = 'ي';
      out += c.toLowerCase(); map.push(i);
    }
    return { s: out, map: map };
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Arabic counted nouns: 1 واحد، 2 مثنى، 3–10 جمع، 11+ مفرد منصوب
  function count(n, one, two, few, many) {
    if (n === 1) return one; if (n === 2) return two;
    return n + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);
  }

  var sb = $('.sb');
  if (sb) {
    var input = $('.flt input', sb), meta = $('.panel__meta', sb), empty = $('.nav__empty', sb);
    var panes = $$('.pane', sb), rail = $$('.rail__btn[data-dept]', sb);
    var links = $$('.lk', sb);
    links.forEach(function (a) { a.dataset.label = $('.lk__t', a).textContent; });
    var current = sb.dataset.dept;

    function show(dept) {
      current = dept;
      rail.forEach(function (b) { var on = b.dataset.dept === dept; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      panes.forEach(function (p) { p.hidden = p.dataset.dept !== dept; });
      $('.panel__title', sb).textContent = $('.rail__btn[data-dept="' + dept + '"] .rail__name', sb).textContent;
      sb.classList.remove('mini');
    }
    rail.forEach(function (b) { b.addEventListener('click', function () { clear(); show(b.dataset.dept); }); });

    function clear() {
      input.value = '';
      sb.classList.remove('filtering', 'empty');
      links.forEach(function (a) { $('.lk__t', a).textContent = a.dataset.label; a.classList.remove('fo'); });
      $$('.none', sb).forEach(function (x) { x.classList.remove('none'); });
    }
    function run() {
      var q = fold(input.value.trim());
      if (!q.s) { clear(); return; }
      sb.classList.add('filtering');
      var hits = 0, depts = 0, first = null;
      panes.forEach(function (p) {
        var inPane = 0;
        $$('.grp', p).forEach(function (g) {
          var inGrp = 0;
          $$('.lk', g).forEach(function (a) {
            var label = a.dataset.label, f = fold(label), i = f.s.indexOf(q.s);
            a.classList.remove('fo');
            a.parentNode.classList.toggle('none', i < 0);
            if (i < 0) { $('.lk__t', a).textContent = label; return; }
            var s = f.map[i], e = f.map[i + q.s.length - 1] + 1;
            // a zero-width joiner on each cut keeps Arabic letters joined across the <mark> edge
            var A = /[\u0620-\u064A]/, pre = label.slice(0, s), mid = label.slice(s, e), post = label.slice(e), Z = '\u200d';
            if (A.test(pre.slice(-1)) && A.test(mid[0])) { pre += Z; mid = Z + mid; }
            if (A.test(mid.slice(-1)) && A.test(post[0] || '')) { mid += Z; post = Z + post; }
            $('.lk__t', a).innerHTML = esc(pre) + '<mark>' + esc(mid) + '</mark>' + esc(post);
            if (!first) first = a;
            inGrp++;
          });
          g.classList.toggle('none', !inGrp); inPane += inGrp;
        });
        p.classList.toggle('none', !inPane);
        if (inPane) depts++;
        hits += inPane;
      });
      if (first) first.classList.add('fo');
      sb.classList.toggle('empty', !hits);
      meta.textContent = hits ? count(hits, 'رابط واحد', 'رابطان', 'روابط', 'رابطًا') + ' في ' + count(depts, 'قسم واحد', 'قسمين', 'أقسام', 'قسمًا') : '';
      if (!hits) {
        $('b', empty).textContent = 'لا يوجد قسم باسم «' + input.value.trim() + '»';
        $('.lnk span', empty).textContent = 'ابحث عن «' + input.value.trim() + '» في السجلات';
      }
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var f = $('.lk.fo', sb); if (f) { e.preventDefault(); f.click(); location.href = f.href; } }
      else if (e.key === 'Escape') { if (input.value) { e.preventDefault(); clear(); } else input.blur(); }
      else if (e.key === 'ArrowDown') { var f2 = $('.lk.fo', sb); if (f2) { e.preventDefault(); f2.focus(); } }
    });
    $('.flt__x', sb).addEventListener('click', function () { clear(); input.focus(); });
    $('.lnk', empty).addEventListener('click', function () {
      var top = $('#q-records'); if (!top) return;
      top.value = input.value.trim(); clear(); top.focus();
    });

    // panel on/off (rail stays); remembered between pages
    var tg = $('[data-toggle-panel]', sb);
    try { if (localStorage.getItem('a-mini') === '1') sb.classList.add('mini'); } catch (e) {}
    tg.addEventListener('click', function () { sb.classList.toggle('mini'); try { localStorage.setItem('a-mini', sb.classList.contains('mini') ? '1' : '0'); } catch (e) {} });

    // phone drawer
    var scrim = $('.scrim');
    function drawer(open) { sb.classList.toggle('open', open); scrim.classList.toggle('open', open); }
    $$('[data-open-nav]').forEach(function (b) { b.addEventListener('click', function () { drawer(true); }); });
    scrim.addEventListener('click', function () { drawer(false); });
  }

  // «/» → the records search in the top bar (most used: contract no., phone, name)
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey) return;
    var t = e.target; if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return;
    var q = $('#q-records'); if (q) { e.preventDefault(); q.focus(); q.select(); }
  });

  // tabs: [data-tabs] > button[data-tab]  ↔  [data-panel]
  $$('[data-tabs]').forEach(function (bar) {
    var host = bar.parentNode;
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b) return;
      $$('[data-tab]', bar).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      $$('[data-panel]', host).forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.tab; });
    });
  });

  // chart ↔ table (identity is never colour alone)
  $$('.seg').forEach(function (seg) {
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var box = seg.closest('.dchart');
      $('.chart', box).hidden = b.dataset.view !== 'chart';
      $('.tbl-mini', box).hidden = b.dataset.view !== 'table';
    });
  });

  // choice cards: one of a group
  $$('.chs').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var c = e.target.closest('.ch'); if (!c) return;
      $$('.ch', g).forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
    });
  });

  // login: show/hide password; the kit has no server, so «دخول» opens the dashboard
  var pw = $('[data-pw]');
  if (pw) pw.addEventListener('click', function () { var i = $('#password'); i.type = i.type === 'password' ? 'text' : 'password'; });
  var lf = $('[data-login]');
  if (lf) lf.addEventListener('submit', function (e) { e.preventDefault(); location.href = 'dashboard.html'; });

  // static kit: no form posts anywhere
  $$('form:not([data-login])').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });
})();

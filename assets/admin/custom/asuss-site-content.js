/* «محتوى الموقع» بالتصميم الجديد (UPD-1249): نموذج جانبي واحد للإضافة والتعديل، يرسل نفس حقول نافذة القديم إلى مسار
 * الحفظ القديم (store / update بـ _method=PUT) ويقرأ رده JSON؛ أخطاء التحقق (422) تظهر تحت حقولها. الحذف بمسار destroy. */
(function () {
    'use strict';
    var cfg = window.asSiteContent || {};
    var drawer = document.querySelector('[data-sc-drawer]');
    var form = drawer && drawer.querySelector('[data-sc-form]');
    var back = null;

    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
    function field(name) { return form.querySelector('[name="' + name.replace(/"/g, '\\"') + '"]:not([type="hidden"])'); }

    function clearErrors() {
        $all('[data-sc-err]', form).forEach(function (p) { p.hidden = true; p.textContent = ''; });
        $all('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
        var box = form.querySelector('[data-sc-error]'); box.hidden = true;
    }

    function open(mode, btn) {
        back = document.activeElement;
        form.reset();
        clearErrors();
        var edit = mode === 'edit', values = edit ? JSON.parse(btn.getAttribute('data-values') || '{}') : {};
        form.action = edit ? btn.getAttribute('data-sc-edit') : form.getAttribute('data-store');
        form.querySelector('[data-sc-method]').disabled = !edit;
        drawer.querySelector('[data-sc-title]').textContent = edit ? btn.getAttribute('data-title') : form.getAttribute('data-new');
        drawer.querySelector('[data-sc-eyebrow]').textContent = edit ? form.getAttribute('data-edit') : '';
        $all('[data-sc-switch]', form).forEach(function (s) { s.checked = edit ? !!values[s.name] : true; });
        $all('[data-sc-preview]', form).forEach(function (img) {
            var url = edit ? values[img.getAttribute('data-sc-preview')] : '';
            img.hidden = !url; if (url) img.src = url; else img.removeAttribute('src');
        });
        // the image is required only when adding (as in the old request rules)
        $all('[data-sc-req="create"]', form).forEach(function (s) { s.hidden = edit; });
        $all('[data-sc-keep]', form).forEach(function (p) { p.hidden = !edit; });
        Object.keys(values).forEach(function (name) {
            var v = values[name];
            var radios = $all('input[type="radio"][name="' + name + '"]', form);
            if (radios.length) { radios.forEach(function (r) { r.checked = r.value === v; }); return; }
            var el = field(name);
            if (!el || el.type === 'file' || el.type === 'checkbox') return;
            el.value = v == null ? '' : v;
        });
        drawer.hidden = false;
        requestAnimationFrame(function () { document.body.classList.add('as-drawer-open'); });
        var picked = form.querySelector('.as-icongrid input:checked');
        if (picked) picked.closest('label').scrollIntoView({ block: 'nearest' });
        var first = form.querySelector('input:not([type="hidden"]):not([type="radio"]), textarea, select');
        if (first) setTimeout(function () { first.focus(); }, 60);
    }

    function close() {
        document.body.classList.remove('as-drawer-open');
        setTimeout(function () { drawer.hidden = true; }, 220);
        if (back && back.focus) back.focus();
    }

    function send(url, body) {
        return fetch(url, {
            method: 'POST', body: body, credentials: 'same-origin',
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': cfg.csrf }
        });
    }

    function showErrors(errors) {
        var firstEl = null;
        Object.keys(errors || {}).forEach(function (name) {
            var p = form.querySelector('[data-sc-err="' + name + '"]');
            var el = field(name) || form.querySelector('[name="' + name + '"]');
            if (p) { p.textContent = [].concat(errors[name])[0]; p.hidden = false; }
            if (el) { el.setAttribute('aria-invalid', 'true'); firstEl = firstEl || el; }
        });
        var box = form.querySelector('[data-sc-error]');
        box.querySelector('span').textContent = cfg.failed; box.hidden = false;
        (firstEl || box).scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    if (drawer) {
        document.addEventListener('click', function (e) {
            var n = e.target.closest('[data-sc-new]'), ed = e.target.closest('[data-sc-edit]');
            if (n) { e.preventDefault(); open('new', n); }
            else if (ed) { e.preventDefault(); open('edit', ed); }
            else if (e.target.closest('[data-sc-close]')) { e.preventDefault(); close(); }
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) close(); });
        drawer.querySelector('[data-sc-save]').addEventListener('click', function (e) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); });
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            clearErrors();
            var save = drawer.querySelector('[data-sc-save]');
            save.disabled = true;
            send(form.action, new FormData(form)).then(function (r) {
                if (r.ok) { window.location.reload(); return; }
                return r.json().catch(function () { return {}; }).then(function (j) {
                    save.disabled = false;
                    showErrors(r.status === 422 ? j.errors : {});
                    if (r.status !== 422 && j.message) form.querySelector('[data-sc-error] span').textContent = j.message;
                });
            }).catch(function () { save.disabled = false; showErrors({}); });
        });
        $all('input[type="file"]', form).forEach(function (input) {
            input.addEventListener('change', function () {
                var img = form.querySelector('[data-sc-preview="' + input.name + '"]');
                if (img && input.files && input.files[0]) { img.src = URL.createObjectURL(input.files[0]); img.hidden = false; }
            });
        });
    }

    document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-sc-delete]');
        if (!b) return;
        e.preventDefault();
        if (!window.confirm((cfg.confirmDelete || '').replace(':title', b.getAttribute('data-title') || ''))) return;
        var body = new FormData(); body.append('_method', 'DELETE'); body.append('_token', cfg.csrf);
        b.disabled = true;
        send(b.getAttribute('data-sc-delete'), body).then(function (r) {
            if (!r.ok) throw new Error(r.status);
            window.location.reload();
        }).catch(function () { b.disabled = false; window.alert(cfg.deleteFailed); });
    });
})();

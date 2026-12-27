/*
 * Design kit only (not ported to asuss): sample rows for «السجلات» (screens/records.html).
 * Everything here is generated: names come from small generic lists, phones and IDs are masked
 * random digits. Status counts match the numbers shown in the sidebar and on the dashboard.
 * Implements AsRecords.source(entity, query) with filtering, search, sorting and paging in memory.
 */
(function () {
    'use strict';
    var R = window.AsRecords;
    var TODAY = new Date(Date.UTC(2026, 10, 24));

    function rng(seed) {             // mulberry32: same rows on every load
        var a = 0;
        for (var i = 0; i < seed.length; i++) a = (a * 31 + seed.charCodeAt(i)) >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function pick(r, list) { return list[Math.floor(r() * list.length)]; }
    function int(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
    function iso(daysAgo) {
        var d = new Date(TODAY.getTime() - daysAgo * 864e5);
        return d.toISOString().slice(0, 10);
    }
    function deal(r, dist) {         // exact counts per status, shuffled
        var out = [];
        Object.keys(dist).forEach(function (k) { for (var i = 0; i < dist[k]; i++) out.push(k); });
        for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; }
        return out;
    }
    function digits(r, n) { var s = ''; for (var i = 0; i < n; i++) s += int(r, 0, 9); return s; }
    function phone(r) { return '05' + int(r, 0, 9) + ' ••• ' + digits(r, 4); }

    // generic name parts (no real records)
    var C_FIRST = ['محمد', 'عبدالله', 'فهد', 'سعد', 'خالد', 'نورة', 'سارة', 'منى', 'عبدالعزيز', 'ريم', 'تركي', 'هند', 'فيصل', 'أحمد', 'لطيفة', 'ماجد', 'عبير', 'سلمان', 'هيفاء', 'بندر', 'نوف', 'يزيد', 'العنود', 'مشاعل'];
    var C_LAST = ['القحطاني', 'الشهري', 'الغامدي', 'العتيبي', 'الدوسري', 'الزهراني', 'الحربي', 'المطيري', 'السبيعي', 'العنزي', 'الشمري', 'الرشيدي', 'البقمي', 'الأحمدي', 'السهلي', 'العمري'];
    var M_FIRST = ['MARIA', 'JOY', 'ANNA', 'GRACE', 'SITI', 'FATIMA', 'MERCY', 'RUTH', 'ROSE', 'AMINA', 'HANA', 'ESTHER', 'NUR', 'LILY', 'JANE', 'HELEN', 'SARAH', 'MARTHA', 'RINA', 'DIANA'];
    var M_LAST = ['SANTOS', 'ACHIENG', 'WANJIRU', 'BEGUM', 'AMINAH', 'REYES', 'CRUZ', 'OTIENO', 'BEKELE', 'TESFAYE', 'RAHMAN', 'MENDOZA', 'NAKATO', 'AKTER', 'PERERA', 'WATI', 'GIRMA', 'NAMULI'];
    var NAT = [['ph', 'الفلبين'], ['ke', 'كينيا'], ['ug', 'أوغندا'], ['et', 'إثيوبيا'], ['bd', 'بنغلاديش'], ['lk', 'سريلانكا'], ['id', 'إندونيسيا'], ['in', 'الهند']];
    var STAFF = [['s1', 'سارة أحمد'], ['s2', 'سلطان الزهراني'], ['s3', 'ريم العتيبي'], ['s4', 'فهد الدوسري'], ['s5', 'نورة الحربي']];
    var SHELTERS = [['rimal', 'إيواء حي الرمال'], ['narjis', 'إيواء حي النرجس'], ['malqa', 'إيواء حي الملقا']];
    function client(r) { return pick(r, C_FIRST) + ' ' + pick(r, C_LAST); }
    function maid(r) { return pick(r, M_FIRST) + ' ' + pick(r, M_LAST); }
    function passport(r) { return String.fromCharCode(65 + int(r, 0, 25)) + digits(r, 7); }
    R.mock = { NAT: NAT, STAFF: STAFF, SHELTERS: SHELTERS };
    R.today = function () { return new Date(2026, 10, 24); };   // the kit's «today», same as the sample dates
    var OFFICES = [['trust', 'Trust Manpower Agency'], ['golden', 'Golden Hands Agency'], ['bright', 'Bright Future Placement'], ['star', 'Star Overseas Services']];
    // the 12 external agencies that come from CVHub: [key, code, English name, Arabic name, country, nationality key]
    var AGENCIES = [
        ['golden', 'GHA', 'Golden Hands Agency', 'جولدن هاندز', 'الفلبين', 'ph'], ['trust', 'TMA', 'Trust Manpower Agency', 'ترست للقوى العاملة', 'كينيا', 'ke'],
        ['bright', 'BFP', 'Bright Future Placement', 'برايت فيوتشر', 'أوغندا', 'ug'], ['star', 'SOS', 'Star Overseas Services', 'ستار أوفرسيز', 'إثيوبيا', 'et'],
        ['nile', 'BNR', 'Blue Nile Recruitment', 'النيل الأزرق للاستقدام', 'إثيوبيا', 'et'], ['sunrise', 'SEA', 'Sunrise Employment Agency', 'صن رايز للتوظيف', 'بنغلاديش', 'bd'],
        ['pearl', 'PMS', 'Pearl Manpower Services', 'اللؤلؤة للقوى العاملة', 'سريلانكا', 'lk'], ['horizon', 'HPA', 'Horizon Placement Agency', 'الأفق للتوظيف', 'إندونيسيا', 'id'],
        ['green', 'GVR', 'Green Valley Recruitment', 'الوادي الأخضر', 'الهند', 'in'], ['silver', 'SLA', 'Silver Line Agency', 'سيلفر لاين', 'كينيا', 'ke'],
        ['royal', 'RCA', 'Royal Care Agency', 'رويال كير', 'الفلبين', 'ph'], ['unity', 'UOA', 'Unity Overseas Agency', 'يونيتي أوفرسيز', 'أوغندا', 'ug']
    ];
    var NAT_OF = {}; NAT.forEach(function (n) { NAT_OF[n[0]] = n[1]; });
    function agency(r) { return pick(r, AGENCIES); }
    // reasons per CV action (in asuss: the reasons list, «أسباب الإلغاء والإيقاف»)
    var REASONS = {
        release: ['انتهت مدة الحجز', 'العميل تراجع عن الطلب', 'العميل اختار عاملة أخرى', 'تعذّر التواصل مع العميل', 'طلب المكتب الخارجي'],
        suspend: ['انتهاء صلاحية الجواز', 'بيانات غير صحيحة', 'طلب المكتب الخارجي', 'نقص في المستندات'],
        unavailable: ['العاملة غير جاهزة للسفر', 'سافرت لدولة أخرى', 'طلب المكتب الخارجي', 'ظروف عائلية'],
        stalled: ['تأخر الفحص الطبي', 'تأخر إصدار الجواز', 'رفض التأشيرة', 'لا رد من المكتب الخارجي'],
        backout: ['العاملة رفضت السفر', 'ظروف عائلية', 'سافرت لدولة أخرى', 'رسبت في الفحص الطبي'],
        archive: ['سيرة قديمة', 'سيرة مكررة', 'انتهت علاقة المكتب', 'وصلت العاملة']
    };
    R.mock.AGENCIES = AGENCIES; R.mock.REASONS = REASONS;
    var CITIES = ['الرياض', 'الرياض', 'الرياض', 'جدة', 'الدمام', 'الخبر', 'مكة المكرمة', 'المدينة المنورة'];

    /* ---------- one generator per entity ---------- */
    var STAGES = ['new', 'linkwait', 'msaned', 'tafwed', 'taffez', 'tazker', 'arrival'];
    var STAGE_LIMIT = { new: 5, linkwait: 7, msaned: 10, tafwed: 7, taffez: 10, tazker: 7, arrival: 5 };   // linkwait: «مدة انتظار العقد» in settings
    var GEN = {
        recruitment: function (r) {
            var st = deal(r, { new: 6, linkwait: 8, msaned: 9, tafwed: 7, taffez: 5, tazker: 4, arrival: 3, warranty: 89, completed: 76, back: 7, cancelled: 5, linkfail: 2, agencycancel: 3, closed: 7 });
            var lateLeft = { linkwait: 3, msaned: 1, tafwed: 3 }, approvalLeft = 4, noMaidLeft = 2, escLeft = 3, depLeft = 2;   // as on the dashboard
            return st.map(function (s, i) {
                var id = 360 - i, nat = pick(r, NAT), staff = pick(r, STAFF);
                var running = STAGES.indexOf(s) >= 0;
                var late = running && lateLeft[s] > 0 && lateLeft[s]--;
                var inStage = !running ? 0 : late ? STAGE_LIMIT[s] + int(r, 1, 9) : int(r, 0, STAGE_LIMIT[s]);
                var age = running ? inStage + int(r, 2, 40) : int(r, 60, 400);
                late = !!late;
                var needsOk = s === 'new' && approvalLeft > 0 && approvalLeft--;
                var c = client(r), m = maid(r), ag = agency(r), off = [ag[0], ag[2]], rel = r() < .55 ? 'm' : 'c', city = pick(r, CITIES);
                var cv = s === 'linkwait' || s === 'linkfail' || s === 'agencycancel' || (s !== 'new' && r() < .45);   // came from CVHub
                var noMaid = s === 'new' && !needsOk && noMaidLeft > 0 && noMaidLeft--;
                var pipe = s === 'warranty' && escLeft > 0 && escLeft-- ? 'escape' : s === 'warranty' && depLeft > 0 && depLeft-- ? 'deport' : '';
                return {
                    id: String(id), ref: '#' + id, status: s, created: iso(age), age: age, inStage: inStage, city: city, noMaid: !!noMaid, pipe: pipe, late: late, lateBy: late ? inStage - STAGE_LIMIT[s] : 0,
                    approval: !!needsOk, client: c, phone: phone(r), maid: m, nat: nat[1], passport: passport(r), staff: staff[1],
                    cvhub: cv, cvRef: cv ? ag[1] + '-' + digits(r, 4) : '', msaned: s === 'new' || s === 'linkwait' || s === 'linkfail' ? '' : digits(r, 8), visa: STAGES.indexOf(s) >= 2 || STAGES.indexOf(s) < 0 ? digits(r, 10) : '',
                    office: off[1],
                    price: pick(r, [14500, 15800, 16900, 18500, 21000]), paid: 0,
                    warrantyLeft: s === 'warranty' ? int(r, 1, 90) : 0,
                    _tone: late ? 'late' : '',
                    _d: iso(age),
                    _f: { nat: nat[0], staff: staff[0], stage: late ? 'late' : running ? 'within' : 'none', office: off[0], rel: rel, city: city, src: cv ? 'cvhub' : 'asuss',
                          warranty: s === 'warranty' ? 'on' : s === 'completed' ? 'off' : 'na', pipe: pipe },
                    _flags: { late: late, approval: !!needsOk, nomaid: !!noMaid },
                    _q: [id, c, m, nat[1], staff[1], digits(r, 8)].join(' '), _s: { id: id, created: -age, client: c, inStage: inStage }
                };
            }).map(function (x) { x.paid = x.status === 'new' ? Math.round(x.price * .3) : x.price; return x; });
        },
        orders: function (r) {
            var st = deal(r, { new: 12, review: 9, contracted: 25, refund: 3, nocontract: 3, done: 4, expired: 4, rejected: 4 }), overLeft = 2;
            return st.map(function (s, i) {
                var code = 31040 - i * 3, nat = pick(r, NAT), staff = pick(r, STAFF), age = i < 12 ? int(r, 0, 3) : int(r, 2, 120);
                var type = r() < .72 ? ['rec', 'استقدام'] : ['rent', 'تأجير'];
                var c = client(r), m = r() < .6 ? maid(r) : '';
                var hours = s === 'new' ? (overLeft > 0 && overLeft-- ? -int(r, 1, 5) : int(r, 1, 23)) : 0;
                var job = pick(r, [['maid', 'عاملة منزلية'], ['maid', 'عاملة منزلية'], ['maid', 'عاملة منزلية'], ['driver', 'سائق خاص'], ['nanny', 'مربية أطفال']]);
                return {
                    id: String(code), ref: '#' + code, status: s, created: iso(age), age: age, client: c, phone: phone(r), type: type[1],
                    maid: m, nat: nat[1], staff: staff[1], hours: hours, job: job[1], contract: s === 'contracted' ? String(int(r, 120, 360)) : '',
                    channel: pick(r, ['التطبيق', 'الموقع', 'الفرع', 'واتساب']),
                    _d: iso(age), _f: { type: type[0], nat: nat[0], staff: staff[0], job: job[0], timer: s !== 'new' ? '' : hours <= 0 ? 'over' : hours < 6 ? 'urgent' : 'normal' }, _flags: {},
                    _q: [code, c, m, nat[1]].join(' '), _s: { id: code, created: -age }
                };
            });
        },
        rent: function (r) {
            var waiting = 0;
            var st = deal(r, { sent: 3, signed: 2, delivered: 2, trial: 4, active: 6, frozen: 2, ended: 2, transferred: 1 });
            return st.map(function (s, i) {
                var n = 52 - i, nat = pick(r, NAT), months = pick(r, [1, 3, 6, 12]), age = int(r, 3, 200);
                var total = months * 30, used = s === 'ended' ? total : s === 'active' || s === 'trial' || s === 'frozen' ? int(r, 1, total - 1) : 0;
                var amount = months * pick(r, [2800, 3200, 3500]), pay = s === 'ended' || s === 'transferred' || r() < .5 ? 'paid' : pick(r, ['partial', 'partial', 'unpaid', 'later', 'transfer']);
                var c = client(r), m = maid(r), staff = pick(r, STAFF);
                var ext = s === 'active' && waiting < 3 ? (waiting++, 'awaiting_payment') : s === 'trial' && i % 2 ? 'extended' : 'not_extended';
                return {
                    ext: ext, frozenDays: s === 'frozen' ? 4 + i % 9 : 0, frozenWhy: i % 2 ? 'سفر العميل' : 'طلب العميل',
                    id: 'RC-2026-' + String(n).padStart(4, '0'), ref: 'RC-2026-' + String(n).padStart(4, '0'), status: s, created: iso(age), client: c, phone: phone(r),
                    maid: m, nat: nat[1], months: months, total: total, used: used, left: total - used, amount: amount, pay: pay,
                    paidAmount: pay === 'paid' ? amount : pay === 'partial' ? Math.round(amount * .5) : 0, pkg: 'باقة ' + nat[1],
                    _d: iso(age), _f: { nat: nat[0], pay: pay, months: String(months), staff: staff[0], ext: ext }, _flags: { ending: (s === 'active' || s === 'trial') && total - used <= 7 },
                    _q: [n, c, m, nat[1]].join(' '), _s: { id: n, created: -age, left: s === 'ended' ? 9999 : total - used, amount: amount }
                };
            });
        },
        shelter: function (r) {
            var st = deal(r, { in: 14, ready: 6, transfer: 4, deport: 3, out: 26 });
            return st.map(function (s, i) {
                var id = 180 - i, nat = pick(r, NAT), sh = pick(r, SHELTERS), days = s === 'out' ? int(r, 5, 90) : int(r, 1, 75);
                var src = pick(r, [['client', 'من العميل'], ['airport', 'من المطار'], ['escape', 'بلاغ تغيب']]);
                var warranty = r() < .45, wants = s === 'deport' ? false : r() < .7, wantsK = s === 'deport' ? 'no' : r() < .12 ? 'unknown' : wants ? 'yes' : 'no';
                var ctype = pick(r, [['rec', 'استقدام'], ['rec', 'استقدام'], ['rent', 'تأجير'], ['instant', 'استلام فوري'], ['transfer', 'نقل كفالة']]);
                var c = client(r), m = maid(r);
                return {
                    id: String(id), ref: '#' + id, status: s, maid: m, nat: nat[1], passport: passport(r), client: c, phone: phone(r),
                    shelter: sh[1], days: days, since: iso(days), src: src[1], warranty: warranty, warrantyLeft: warranty ? int(r, 1, 60) : int(r, 1, 40),
                    wants: wants, deport: s === 'deport' ? pick(r, [25, 50, 75]) : 0, msaned: digits(r, 8),
                    _tone: s === 'in' && days > 30 ? 'late' : '',
                    _d: iso(days), _f: { shelter: sh[0], nat: nat[0], src: src[0], ctype: ctype[0], wants: wantsK, warranty: warranty ? 'in' : 'out' }, _flags: { long: days > 30 && s !== 'out' },
                    _q: [id, m, c, nat[1], sh[1]].join(' '), _s: { id: id, days: days }
                };
            });
        },
        maids: function (r) {
            // CVHub statuses; «منسحبة» shows as «باك اوت» as everywhere in asuss
            var st = deal(r, { available: 582, reserved: 23, contracted: 46, msaned: 31, backout: 24, stalled: 9, unavailable: 17, suspended: 11, incomplete: 14, arrived: 63 });
            var flags = { dummy: 18, hiddenAg: 7, noVideo: 140, noPhotos: 26, oldCv: 33 };
            var SKILLS = [['clean', 'التنظيف'], ['cook', 'الطبخ'], ['kids', 'رعاية الأطفال'], ['elder', 'رعاية كبار السن'], ['iron', 'الكي'], ['wash', 'الغسيل'], ['pets', 'العناية بالحيوانات']];
            var LANGS = [['ar', 'العربية'], ['en', 'الإنجليزية'], ['tl', 'التاغالوغ'], ['sw', 'السواحلية'], ['am', 'الأمهرية'], ['bn', 'البنغالية']];
            var LEVEL = ['مبتدئ', 'جيد', 'ممتاز'];
            var TPL = [['base', 'القالب الأساسي'], ['ph', 'قالب الفلبين'], ['af', 'قالب أفريقيا'], ['asia', 'قالب آسيا']];
            var EXPC = ['السعودية', 'الكويت', 'الإمارات', 'قطر', 'الأردن', 'لبنان', 'عُمان'];
            return st.map(function (s, i) {
                var id = 4203 - i, ag = agency(r), natK = r() < .8 ? ag[5] : pick(r, NAT)[0], age = int(r, 21, 45);
                var relRoll = r(), rel = relRoll < .55 ? ['m', 'مسلمة'] : relRoll < .9 ? ['c', 'مسيحية'] : ['o', 'أخرى'];
                var mar = pick(r, [['single', 'عزباء'], ['single', 'عزباء'], ['married', 'متزوجة'], ['divorced', 'مطلقة'], ['widow', 'أرملة']]);
                var expYears = r() < .38 ? 0 : int(r, 1, 12), salary = pick(r, [1000, 1200, 1300, 1500, 1800]), added = int(r, 0, 300);
                var expCountries = []; if (expYears) { for (var e = 0, n = int(r, 1, 2); e < n; e++) expCountries.push(pick(r, EXPC)); }
                var sk = SKILLS.filter(function () { return r() < .4; }); if (!sk.length) sk = [SKILLS[0]];
                var lg = [pick(r, LANGS.slice(1))]; if (r() < .5) lg.push(LANGS[0]);
                var tpl = natK === 'ph' ? TPL[1] : ['ke', 'ug', 'et'].indexOf(natK) >= 0 ? TPL[2] : r() < .5 ? TPL[3] : TPL[0];
                var m = maid(r), ref = ag[1] + '-' + (24 + (added < 120 ? 2 : 1)) + '-' + String(id).slice(-4);
                var dummy = s === 'available' && flags.dummy > 0 && r() < .05 && flags.dummy--;
                var hiddenAg = (s === 'available' || s === 'unavailable') && flags.hiddenAg > 0 && r() < .02 && flags.hiddenAg--;
                var noVideo = s !== 'arrived' && flags.noVideo > 0 && r() < .2 && flags.noVideo--;
                var noPhotos = (s === 'incomplete' || r() < .02) && flags.noPhotos > 0 && flags.noPhotos--;
                var oldCv = s !== 'incomplete' && flags.oldCv > 0 && r() < .05 && flags.oldCv--;
                var gallery = noPhotos ? int(r, 0, 1) : int(r, 2, 6);
                var resv = s === 'reserved' ? { client: client(r), staff: pick(r, STAFF)[1], left: int(r, 2, 46), ref: 'R-' + int(r, 900, 999) } : null;
                var contract = s === 'contracted' || s === 'msaned' || s === 'arrived' ? { id: String(int(r, 150, 360)), msaned: s === 'contracted' ? '' : digits(r, 8) } : null;
                var reason = { backout: 'backout', stalled: 'stalled', unavailable: 'unavailable', suspended: 'suspend' }[s];
                var ev = [['أُضيفت السيرة من بوابة المكتب', iso(added)]];
                if (oldCv) ev.push(['عُدّلت البيانات ولم تُولَّد صورة السيرة من جديد', iso(Math.max(0, added - 20))]);
                if (resv) ev.push(['حُجزت لعميل بواسطة ' + resv.staff, iso(0)]);
                if (contract) ev.push(['تعاقد عليها في العقد #' + contract.id, iso(int(r, 1, Math.max(1, added)))]);
                if (reason) ev.push(['تغيّرت الحالة: ' + pick(r, REASONS[reason]), iso(int(r, 0, 30))]);
                return {
                    id: String(id), ref: ref, status: s, name: m, nat: NAT_OF[natK], age: age, religion: rel[1], marital: mar[1], exp: expYears, expCountries: expCountries,
                    salary: salary, passport: passport(r), added: iso(added), addedAgo: added, agency: ag[2], agencyAr: ag[3], agencyKey: ag[0],
                    langs: lg.map(function (l, k) { return l[1] + ' (' + LEVEL[k === 0 ? int(r, 1, 2) : int(r, 0, 2)] + ')'; }), skills: sk.map(function (x) { return x[1]; }),
                    tpl: tpl[1], height: int(r, 148, 172), weight: int(r, 48, 78), gallery: gallery, video: !noVideo, photo: !noPhotos || gallery > 0,
                    dummy: !!dummy, hiddenAg: !!hiddenAg, noPhotos: !!noPhotos, oldCv: !!oldCv, resv: resv, contract: contract, events: ev.reverse(),
                    _tone: resv && resv.left <= 6 ? 'late' : '',
                    _d: iso(added),
                    _f: { nat: natK, agency: ag[0], rel: rel[0], mar: mar[0], skill: sk.map(function (x) { return x[0]; }), lang: lg.map(function (x) { return x[0]; }),
                          exp: expYears ? 'has' : 'none', tpl: tpl[0] },
                    _flags: { dummy: !!dummy, hiddenag: !!hiddenAg, novideo: !!noVideo, nophotos: !!noPhotos, oldcv: !!oldCv },
                    _q: [id, ref, m, NAT_OF[natK], ag[2], passport(r)].join(' '), _s: { id: id, age: age, salary: salary, added: -added, name: m }
                };
            });
        },
        clients: function (r) {
            var st = deal(r, { active: 3341, blocked: 23 }), dupLeft = 12;
            return st.map(function (s, i) {
                var id = 3804 - i, c = client(r), reg = int(r, 0, 900);
                var recN = r() < .38 ? int(r, 1, 3) : 0, rentN = r() < .12 ? int(r, 1, 2) : 0, ordN = r() < .4 ? int(r, 1, 4) : 0;
                var resN = r() < .2 ? int(r, 1, 3) : 0, dlN = r() < .15 ? int(r, 1, 5) : 0;
                var sup = r() < .06 ? { by: pick(r, STAFF), left: int(r, 1, 70) } : null;
                var dup = s === 'active' && dupLeft > 0 && r() < .005 && dupLeft--;
                var src = pick(r, [['app', 'التطبيق'], ['app', 'التطبيق'], ['web', 'الموقع'], ['branch', 'الفرع'], ['cvhub', 'CVHub']]);
                var city = pick(r, ['الرياض', 'الرياض', 'جدة', 'الدمام', 'الخبر', 'مكة المكرمة', 'المدينة المنورة']);
                return {
                    id: String(id), ref: '#' + id, status: s, name: c, phone: phone(r), nid: '1' + '•••••••' + digits(r, 2), city: city, src: src[1],
                    rec: recN, rentN: rentN, orders: ordN, resN: resN, dlN: dlN, sup: sup, dup: !!dup, dupOf: dup ? '#' + (id - int(r, 30, 900)) : '',
                    reg: iso(reg), regAgo: reg, wallet: r() < .1 ? int(r, 1, 30) * 50 : 0,
                    _d: iso(reg), _f: { src: src[0], city: city, service: recN ? 'rec' : rentN ? 'rent' : 'none', orders: ordN ? 'yes' : 'no', sup: sup ? 'on' : 'off', supby: sup ? sup.by[0] : '' },
                    _flags: { active: recN + rentN > 0, dup: !!dup },
                    _q: [id, c, city].join(' '), _s: { id: id, reg: -reg, rec: recN + rentN, name: c, res: resN }
                };
            });
        },
        complaints: function (r) {
            var st = deal(r, { pending: 5, progress: 3, noreply: 1, resolved: 5, closed: 1, rejected: 1 }), unassigned = 2;
            return st.map(function (s, i) {
                var id = 24 - i, c = client(r), age = s === 'pending' ? int(r, 0, 4) : int(r, 3, 60);
                var type = pick(r, [['escape', 'تغيب العاملة'], ['delay', 'تأخر الوصول'], ['behaviour', 'سلوك العاملة'], ['refund', 'استرجاع مبلغ'], ['health', 'صحة العاملة']]);
                var prio = s === 'pending' && i % 2 ? 'high' : pick(r, ['high', 'medium', 'medium', 'low']);
                var staff = s === 'pending' && unassigned-- > 0 ? null : pick(r, STAFF);
                var noContact = s === 'pending' && age >= 1;
                return {
                    id: String(id), ref: '#' + id, status: s, client: c, phone: phone(r), type: type[1], contract: r() < .7 ? String(int(r, 150, 360)) : '',
                    prio: prio, staff: staff ? staff[1] : '', age: age, created: iso(age), noContact: noContact,
                    channel: pick(r, ['التطبيق', 'الهاتف', 'الفرع', 'واتساب']), text: pick(r, ['العاملة غادرت المنزل صباح اليوم ولم تعد.', 'مضى على العقد أكثر من 70 يومًا ولم تصل العاملة.', 'أطلب استرجاع المبلغ المدفوع بعد إلغاء العقد.', 'العاملة تشتكي من ألم مستمر وتحتاج مراجعة طبية.', 'العاملة لا تلتزم بالتعليمات وأطلب الاستبدال.']),
                    _tone: noContact ? 'late' : '',
                    _d: iso(age), _f: { type: type[0], prio: prio, staff: staff ? staff[0] : 'none' }, _flags: { unassigned: !staff && s !== 'closed' && s !== 'resolved' },
                    _q: [id, c, type[1]].join(' '), _s: { id: id, age: age, prio: { high: 3, medium: 2, low: 1 }[prio] }
                };
            });
        },
        claims: function (r) {
            var st = deal(r, { pending: 9, approved: 6, paid: 22, done: 19, rejected: 4 });
            return st.map(function (s, i) {
                var n = 1088 - i, age = s === 'pending' ? int(r, 0, 6) : int(r, 2, 150);
                var type = pick(r, [['gov', 'رسوم حكومية', 'مساند'], ['office', 'مكتب خارجي', 'Trust Manpower Agency'], ['ticket', 'تذكرة طيران', 'وكالة سفر'], ['refund', 'استرجاع عميل', ''], ['medical', 'فحص طبي', 'مستوصف']]);
                var amount = type[0] === 'gov' ? pick(r, [2000, 2400, 4200]) : type[0] === 'office' ? pick(r, [3500, 4200, 6000]) : type[0] === 'ticket' ? pick(r, [1250, 1480, 1900]) : type[0] === 'refund' ? pick(r, [5000, 8000, 12500]) : pick(r, [300, 450]);
                var c = client(r), by = pick(r, STAFF), owner = pick(r, [['fm', 'المدير المالي'], ['gm', 'المدير العام'], ['bm', 'مدير الفرع']]), stuck = s === 'pending' ? owner[1] : '';
                var off = type[0] === 'office' ? pick(r, OFFICES) : ['', ''];
                if (off[1]) type = [type[0], type[1], off[1]];
                return {
                    id: 'TM-' + n, ref: 'TM-' + n, status: s, type: type[1], benef: type[2] || c, client: c, contract: String(int(r, 150, 360)), amount: amount,
                    by: by[1], stuck: stuck, created: iso(age), age: age,
                    _d: iso(age), _f: { type: type[0], by: by[0], owner: owner[0], office: off[0] }, _flags: { big: amount >= 5000 },
                    _q: [n, c, type[1], type[2]].join(' '), _s: { id: n, amount: amount, created: -age }
                };
            });
        },
        tasks: function (r) {
            var st = deal(r, { pending: 6, progress: 5, done: 11 });
            var TITLES = ['مراجعة عقود مساند المتأخرة', 'التواصل مع عميل الشكوى #21', 'تحديث أسعار باقات التأجير', 'تجهيز تقرير التحصيل الشهري', 'متابعة تذاكر وصول الأسبوع', 'مراجعة سير الفلبين الجديدة', 'إغلاق عُهد الموظفين المنتهية', 'متابعة تأشيرات الشركة', 'تحديث بيانات مقر إيواء الرمال', 'مراجعة الموقع الإلكتروني'];
            return st.map(function (s, i) {
                var id = 22 - i, due = int(r, -6, 12), staff = pick(r, STAFF), prio = pick(r, ['high', 'medium', 'medium', 'low']);
                var late = s !== 'done' && due < 0;
                return {
                    id: String(id), ref: '#' + id, status: s, title: TITLES[i % TITLES.length], prio: prio, to: staff[1], by: pick(r, ['مشرف', 'ريم العتيبي']),
                    due: iso(-due), dueIn: due, late: late, created: iso(int(r, 7, 40)),
                    _tone: late ? 'late' : '',
                    _f: { to: staff[0], prio: prio }, _flags: { late: late, mine: staff[0] === 's1' },
                    _q: [id, TITLES[i % TITLES.length], staff[1]].join(' '), _s: { id: id, due: due, prio: { high: 3, medium: 2, low: 1 }[prio] }
                };
            });
        },
        circulars: function (r) {
            var st = deal(r, { draft: 3, published: 12, closed: 3 });
            var T = [['تعديل مواعيد الدوام في رمضان', 'decision', 'قرار', 'hr', 'موارد بشرية'], ['آلية جديدة لاعتماد سندات الصرف', 'policy', 'تعديل نظامي', 'finance', 'مالية'],
                ['تحديث نموذج عقد الاستقدام', 'notice', 'إشعار', 'ops', 'تشغيل'], ['متابعة العقود المتأخرة في مساند يوميًا', 'instruction', 'تعليمات', 'ops', 'تشغيل'],
                ['أسعار باقات التأجير الجديدة', 'notice', 'إشعار', 'sales', 'مبيعات'], ['سياسة الإجازات السنوية', 'policy', 'تعديل نظامي', 'hr', 'موارد بشرية'],
                ['إغلاق العُهد قبل نهاية الشهر', 'decision', 'قرار', 'finance', 'مالية'], ['التعامل مع شكاوى العملاء خلال 24 ساعة', 'instruction', 'تعليمات', 'sales', 'مبيعات'],
                ['الالتزام بزي العمل الموحد', 'decision', 'قرار', '', '']];
            var awaitLeft = 7;
            return st.map(function (s, i) {
                var n = 118 - i, t = T[i % T.length], ago = int(r, 1, 90), by = pick(r, STAFF);
                var aud = s === 'draft' && i % 3 === 0 ? 'none' : r() < .4 ? 'all' : 'specific', rtype = r() < .55 ? 'acknowledge' : 'reply', enf = r() < .3 ? 'immediate' : 'deadline';
                var total = aud === 'none' ? 0 : aud === 'all' ? 39 : int(r, 3, 14);
                var awaiting = s === 'published' && awaitLeft > 0 && awaitLeft--;
                var done = s === 'draft' ? 0 : awaiting ? int(r, 0, total - 1) : total;
                var lateN = awaiting && enf === 'deadline' && i % 2 ? int(r, 1, Math.max(1, total - done)) : 0;
                var emps = STAFF.filter(function () { return r() < .6; }).map(function (x) { return x[0]; });
                return {
                    id: String(n), ref: 'CIR-' + String(n).padStart(5, '0'), status: s, title: t[0], cls: t[2], cat: t[4], aud: aud, rtype: rtype, enf: enf, total: total, done: done, lateN: lateN,
                    due: enf === 'deadline' && s !== 'draft' ? iso(ago - int(r, 2, 10)) : '', by: by[1], created: iso(ago),
                    _tone: lateN ? 'late' : '', _d: iso(ago),
                    _f: { emp: emps, cls: t[1], cat: t[3], aud: aud, rtype: rtype, enf: enf }, _flags: { awaiting: !!awaiting, late: lateN > 0 },
                    _q: [n, 'CIR-' + String(n).padStart(5, '0'), t[0]].join(' '), _s: { id: n }
                };
            });
        },
        'my-circulars': function (r) {
            var st = deal(r, { pending: 2, read: 1, responded: 5, late: 1 });
            var T = [['تعديل مواعيد الدوام في رمضان', 'decision', 'قرار', 'hr'], ['آلية جديدة لاعتماد سندات الصرف', 'policy', 'تعديل نظامي', 'finance'], ['تحديث نموذج عقد الاستقدام', 'notice', 'إشعار', 'ops'],
                ['متابعة العقود المتأخرة في مساند يوميًا', 'instruction', 'تعليمات', 'ops'], ['سياسة الإجازات السنوية', 'policy', 'تعديل نظامي', 'hr']];
            var blockLeft = 1;
            return st.map(function (s, i) {
                var n = 117 - i * 3, t = T[i % T.length], ago = int(r, 0, 60), enf = s === 'pending' && blockLeft > 0 && blockLeft-- ? 'immediate' : 'deadline', left = s === 'late' ? -int(r, 1, 6) : int(r, 1, 9);
                return {
                    id: String(n), ref: 'CIR-' + String(n).padStart(5, '0'), status: s, title: t[0], cls: t[2], rtype: i % 2 ? 'reply' : 'acknowledge', enf: enf, blocking: enf === 'immediate' && s !== 'responded',
                    sent: iso(ago), due: iso(-left), left: left, at: iso(Math.max(0, ago - 1)),
                    _tone: s === 'late' ? 'late' : '', _f: { cls: t[1], cat: t[3] }, _flags: {}, _q: [n, t[0]].join(' '), _s: { id: n }
                };
            });
        },
        visits: function (r) {
            // hourly visits: 26 overdue and one not back at the shelter, as on the old screen
            var st = deal(r, { scheduled: 14, onway: 3, inprogress: 4, done: 8, missed: 26, cancelled: 3 }), noReturn = 1;
            var SERVICES = [['hour', 'خدمة بالساعة'], ['villa', 'تنظيف فلل'], ['stay', 'خدمة إقامة']];
            var TEAMS = [['t1', 'فريق الرمال'], ['t2', 'فريق النرجس'], ['t3', 'فريق الملقا']];
            return st.map(function (s, i) {
                var n = 5840 - i, c = client(r), svc = pick(r, SERVICES), team = pick(r, TEAMS);
                var day = s === 'missed' ? int(r, 1, 9) : s === 'done' || s === 'cancelled' ? int(r, 0, 20) : s === 'scheduled' ? -int(r, 0, 6) : 0;
                var hours = svc[0] === 'villa' ? pick(r, [6, 8]) : svc[0] === 'stay' ? 10 : pick(r, [4, 4, 5, 6]);
                var start = pick(r, ['08:00', '09:00', '10:00', '13:00', '16:00']);
                var maidsN = svc[0] === 'villa' ? int(r, 2, 4) : 1, price = hours * maidsN * pick(r, [35, 40, 45]) * 1.15;
                var pay = s === 'cancelled' ? 'refund' : s === 'done' || r() < .55 ? 'paid' : r() < .5 ? 'partial' : 'unpaid';
                var nr = s === 'done' && noReturn-- > 0;
                var maids = []; for (var k = 0; k < maidsN; k++) maids.push(maid(r));
                var method = pick(r, ['cash', 'card', 'card', 'bank', 'wallet']), vsrc = pick(r, ['app', 'app', 'web', 'admin']);
                return {
                    id: 'V-' + n, ref: 'V-' + n, status: s, client: c, phone: phone(r), district: pick(r, ['حي الملقا', 'حي النرجس', 'حي الياسمين', 'حي العارض', 'حي الرمال', 'حي قرطبة']),
                    date: iso(day), dayAgo: day, start: start, hours: hours, price: Math.round(price), pay: pay, service: svc[1], team: team[1],
                    maids: maids, leader: maids[0], driver: pick(r, ['سائق: أبو أحمد', 'سائق: عمران', 'سائق: راجو']), noReturn: nr,
                    _tone: s === 'missed' || nr ? 'late' : '',
                    _d: iso(day), _f: { svc: svc[0], team: team[0], pay: pay, part: +start.slice(0, 2) < 12 ? 'am' : 'pm', method: method, src: vsrc }, _flags: { noreturn: nr },
                    _q: [n, c, team[1], maids.join(' ')].join(' '), _s: { id: n, date: -day, price: price }
                };
            });
        },
        employees: function (r) {
            // asuss «employees»: name, employee number, phone, nationality, job, department, notes; assets from العهد
            var JOBS = [['موظفة استقدام', 'الاستقدام'], ['مسوّق', 'الاستقدام'], ['منسقة تأجير', 'التأجير'], ['مشرفة إيواء', 'التشغيل'], ['سائق', 'التشغيل'], ['موظفة خدمة عملاء', 'خدمة العملاء'], ['محاسب', 'المالية'], ['موارد بشرية', 'الإدارة']];
            var out = [];
            for (var i = 0; i < 39; i++) {
                var n = 1039 - i, j = pick(r, JOBS), name = client(r), upd = int(r, 0, 300), noNum = r() < .1;
                out.push({
                    id: 'E-' + n, ref: noNum ? '' : 'E-' + n, name: name, job: r() < .08 ? '' : j[0], dept: j[1], phone: r() < .1 ? '' : phone(r),
                    nat: r() < .8 ? 'سعودي' : pick(r, ['مصري', 'سوداني', 'فلبيني', 'هندي']), assets: r() < .3 ? int(r, 1, 3) : 0,
                    notes: r() < .2 ? 'ينقل لفرع جدة بداية الشهر القادم.' : '', updated: iso(upd),
                    _f: {}, _flags: {}, _q: [n, name, j[0], j[1]].join(' '), _s: { id: n, name: name, updated: -upd }
                });
            }
            return out;
        },
        users: function (r) {
            var TYPES = { super_admin: 'الإدارة', customer_service: 'خدمة العملاء', rental: 'التأجير', accountant: 'المحاسبة', hospital: 'مستشفى', flight: 'شركة طيران' };
            var ROLES = [['1', 'مدير النظام', 'super_admin'], ['5', 'خدمة عملاء', 'customer_service'], ['5', 'خدمة عملاء', 'customer_service'], ['6', 'مشرف خدمة العملاء', 'customer_service'], ['7', 'موظف تأجير', 'rental'], ['8', 'محاسب', 'accountant'], ['9', 'مستشفى', 'hospital'], ['10', 'حجز الطيران', 'flight']];
            var DEPTS = ['استقدام', 'إيجار', 'نقل خدمات'];
            var out = [];
            for (var i = 0; i < 24; i++) {
                var n = 224 - i, name = i === 0 ? 'مشرف' : client(r), role = i === 0 ? ROLES[0] : pick(r, ROLES), norole = i === 7 || i === 16;
                var type = role[2], cat = type === 'hospital' ? 'hospital' : type === 'flight' ? 'flight' : 'staff';
                var depts = type === 'customer_service' || type === 'rental' ? (r() < .4 ? [] : DEPTS.filter(function () { return r() < .5; }).slice(0, 2)) : null;
                if (depts && depts.length === 0 && r() < .5) depts = [DEPTS[0]];
                var claims = type === 'accountant' ? [['عهد', 'عرض، منفذ/محاسب'], ['مصروفات', 'عرض، منفذ/محاسب']] : type === 'super_admin' ? [['عهد', 'عرض، مالك/معتمد'], ['مصروفات', 'عرض، مالك/معتمد، إدارة']] : r() < .2 ? [['عهد', 'عرض، منشئ الطلب']] : [];
                var suspended = i === 11 || i === 19 ? '2026-12-1' + (i % 9) + ' 10:30' : '';
                var st = suspended ? 'suspended' : norole ? 'norole' : cat;
                out.push({
                    id: 'U-' + n, status: st, name: name, email: 'user' + n + '@example.com', phone: phone(r), whatsapp: r() < .6 ? phone(r) : '',
                    type: type, typeName: TYPES[type], role: norole ? '' : role[1], extra: !norole && type === 'customer_service' && r() < .3 ? ['اطلاع على التقارير'] : [],
                    depts: depts, sex: r() < .45 ? 1 : 0, cat: cat === 'hospital' ? 'مستشفى' : cat === 'flight' ? 'شركة طيران' : 'موظف', claims: claims, suspended: suspended,
                    _f: { type: type, role: norole ? '' : role[0] }, _flags: {}, _q: [n, name, role[1], 'user' + n].join(' '), _s: { id: n, name: name, sort: i }
                });
            }
            return out;
        },
        reservations: function (r) {
            // CVHub reservations: 48 h by default («مدة الحجز» in settings); 5 end within 6 h, 2 ran out and wait for release
            var st = deal(r, { active: 23, converted: 41, expired: 37, cancelled: 15 }), soon = 5, over = 2;
            return st.map(function (s, i) {
                var n = 998 - i, m = maid(r), ag = agency(r), c = client(r), staff = pick(r, STAFF), ago = s === 'active' ? int(r, 0, 2) : int(r, 2, 90);
                var left = s !== 'active' ? 0 : over > 0 && over-- ? -int(r, 1, 3) : soon > 0 && soon-- ? int(r, 1, 6) : int(r, 7, 46);
                var reason = s === 'cancelled' ? pick(r, REASONS.release.slice(1)) : s === 'expired' ? 'انتهت مدة الحجز' : '';
                return {
                    id: 'R-' + n, ref: 'R-' + n, status: s, maid: m, maidRef: ag[1] + '-' + digits(r, 4), nat: NAT_OF[ag[5]], agency: ag[2], client: c, phone: phone(r),
                    staff: staff[1], at: iso(ago), time: pick(r, ['09:14', '10:40', '12:05', '13:30', '16:22', '19:48']), left: left, reason: reason,
                    contract: s === 'converted' ? String(int(r, 150, 360)) : '', replaced: r() < .08,
                    _tone: s === 'active' && left <= 0 ? 'late' : '',
                    _d: iso(ago), _f: { staff: staff[0], agency: ag[0] }, _flags: { soon: s === 'active' && left > 0 && left <= 6, over: s === 'active' && left <= 0 },
                    _q: [n, m, c, staff[1], ag[2]].join(' '), _s: { left: s === 'active' ? left : 9999, id: n, at: -ago }
                };
            });
        },
        'send-sessions': function (r) {
            var st = deal(r, { open: 6, closed: 48 });
            return st.map(function (s, i) {
                var n = 5120 - i, staff = i % 4 === 0 ? STAFF[0] : pick(r, STAFF), c = client(r), ago = s === 'open' ? int(r, 0, 3) : int(r, 2, 120);
                var ready = int(r, 3, 18), batches = int(r, 1, 4), sent = s === 'open' ? int(r, 0, ready) : ready;
                return {
                    id: 'S-' + n, ref: 'S-' + n, status: s, owner: staff[1], client: c, phone: phone(r), ready: ready, sent: sent, batches: batches,
                    at: iso(ago), last: iso(Math.max(0, ago - int(r, 0, 2))), channel: pick(r, ['واتساب', 'واتساب', 'رابط', 'البريد']),
                    _d: iso(ago), _f: { staff: staff[0], who: staff[0] === 's1' ? 'mine' : 'other' }, _flags: {},
                    _q: [n, c, staff[1]].join(' '), _s: { id: n, at: -ago }
                };
            });
        },
        'unlink-requests': function (r) {
            var st = deal(r, { pending: 4, clarify: 2, accepted: 9, rejected: 3 });
            return st.map(function (s, i) {
                var n = 318 - i, ag = agency(r), m = maid(r), ago = s === 'pending' || s === 'clarify' ? int(r, 0, 6) : int(r, 4, 120);
                return {
                    id: 'UL-' + n, ref: 'UL-' + n, status: s, maid: m, maidRef: ag[1] + '-' + digits(r, 4), nat: NAT_OF[ag[5]], agency: ag[2],
                    contract: String(int(r, 150, 360)), msaned: digits(r, 8), age: ago, at: iso(ago),
                    reason: pick(r, ['العاملة رفضت السفر', 'ظروف عائلية طارئة', 'سافرت لدولة أخرى', 'رسبت في الفحص الطبي', 'خطأ في ربط السيرة بالعقد']),
                    reply: s === 'rejected' ? 'العقد في مرحلة التفييز ولا يمكن فكه' : s === 'clarify' ? 'نحتاج ما يثبت رفض العاملة السفر' : '',
                    by: s === 'pending' ? '' : pick(r, STAFF)[1],
                    _tone: s === 'pending' && ago > 2 ? 'late' : '',
                    _d: iso(ago), _f: { agency: ag[0] }, _flags: {},
                    _q: [n, m, ag[2]].join(' '), _s: { id: n, age: ago }
                };
            });
        },
        cancellations: function (r) {
            var st = deal(r, { release: 52, suspend: 11, unavailable: 17, stalled: 9, backout: 24, archive: 31 });
            return st.map(function (s, i) {
                var n = 2400 - i, ag = agency(r), m = maid(r), ago = int(r, 0, 120), src = pick(r, [['asuss', 'أسس'], ['asuss', 'أسس'], ['cvhub', 'CVHub'], ['agency', 'المكتب الخارجي']]);
                var by = src[0] === 'asuss' ? pick(r, STAFF) : src[0] === 'agency' ? ['ag', ag[2]] : ['auto', 'تلقائي'];
                if (s === 'release' && r() < .4) { by = ['auto', 'تلقائي']; src = ['cvhub', 'CVHub']; }
                var reason = by[0] === 'auto' && s === 'release' ? 'انتهت مدة الحجز' : pick(r, REASONS[s]);
                return {
                    id: 'X-' + n, ref: 'X-' + n, status: s, maid: m, maidRef: ag[1] + '-' + digits(r, 4), nat: NAT_OF[ag[5]], agency: ag[2],
                    reason: reason, by: by[1], src: src[1], at: iso(ago), age: ago, note: r() < .3 ? 'تم إبلاغ المكتب الخارجي.' : '',
                    _d: iso(ago), _f: { src: src[0], agency: ag[0], staff: by[0] }, _flags: {},
                    _q: [n, m, reason, ag[2]].join(' '), _s: { id: n, at: -ago }
                };
            });
        },
        downloads: function (r) {
            var st = deal(r, { ready: 4, processing: 2, expired: 30, failed: 1 });
            return st.map(function (s, i) {
                var n = 770 - i, staff = pick(r, STAFF), c = r() < .8 ? client(r) : '', ago = s === 'ready' || s === 'processing' ? 0 : int(r, 1, 60);
                return {
                    id: 'D-' + n, ref: 'D-' + n, status: s, count: int(r, 1, 25), client: c, staff: staff[1], at: iso(ago), time: pick(r, ['09:02', '11:30', '14:10', '17:45']),
                    left: s === 'ready' ? int(r, 2, 23) : 0, format: pick(r, ['PDF', 'PDF', 'ZIP صور']), done: s === 'processing' ? int(r, 20, 80) : 100,
                    _d: iso(ago), _f: { staff: staff[0] }, _flags: {},
                    _q: [n, c, staff[1]].join(' '), _s: { id: n, at: -ago }
                };
            });
        },
        agencies: function (r) {
            // 42 offices in asuss: the 12 CVHub agencies + 30 kept for direct asuss contracts
            var LOCAL = ['Al Noor', 'Crystal', 'Diamond', 'Eagle', 'Faith', 'Global Link', 'Harmony', 'Ideal', 'Jasmine', 'Kingdom', 'Lotus', 'Maple', 'Nova', 'Ocean', 'Prime', 'Queen', 'Rainbow', 'Sapphire', 'Topaz', 'Union', 'Vision', 'Wisdom', 'Zenith', 'Atlas', 'Beacon', 'Cedar', 'Delta', 'Emerald', 'Falcon', 'Galaxy'];
            var COUNTRY = { ph: 'الفلبين', ke: 'كينيا', ug: 'أوغندا', et: 'إثيوبيا', bd: 'بنغلاديش', lk: 'سريلانكا', id: 'إندونيسيا', in: 'الهند' };
            var rows = AGENCIES.map(function (a, i) {
                return { key: a[0], code: a[1], en: a[2], ar: a[3], country: a[4], nat: a[5], cvhub: true, i: i };
            }).concat(LOCAL.map(function (nm, i) {
                var nk = pick(r, NAT)[0];
                return { key: 'l' + i, code: '', en: nm + ' Recruitment', ar: '', country: COUNTRY[nk], nat: nk, cvhub: false, i: 12 + i };
            }));
            var stop = { silver: 1, l3: 1, l11: 1, l20: 1 }, newOnes = { royal: 1, unity: 1 };
            return rows.map(function (a) {
                var s = stop[a.key] ? 'suspended' : 'active', pricing = !!newOnes[a.key], cvs = a.cvhub ? int(r, 20, 140) : 0, users = a.cvhub ? int(r, 1, 4) : 0;
                var hidden = a.key === 'silver' || a.key === 'l20';
                return {
                    id: 'A-' + (100 + a.i), ref: a.code || '—', status: s, en: a.en, ar: a.ar, code: a.code, country: a.country, nat: NAT_OF[a.nat],
                    contact: a.cvhub ? pick(r, ['Mr. Daniel', 'Ms. Grace', 'Mr. Joseph', 'Ms. Ann', 'Mr. Samuel']) : '', phone: a.cvhub ? '+' + pick(r, ['63', '254', '256', '251']) + ' ••• ' + digits(r, 4) : '',
                    email: a.cvhub ? a.code.toLowerCase() + '@example.com' : '', cvhub: a.cvhub, users: users, cvs: cvs, contracts: int(r, 0, 60), pricing: pricing, hidden: hidden,
                    added: iso(pricing ? int(r, 1, 6) : int(r, 200, 1400)),
                    _f: { src: a.cvhub ? 'cvhub' : 'asuss', nat: a.nat }, _flags: { pricing: pricing, hidden: hidden },
                    _q: [a.en, a.ar, a.code, a.country].join(' '), _s: { name: a.en, cvs: cvs, id: a.i }
                };
            });
        },
        supervision: function (r) {
            var st = deal(r, { pending: 3, approved: 14, rejected: 4, expired: 22 });
            return st.map(function (s, i) {
                var n = 640 - i, c = client(r), staff = pick(r, STAFF), cur = r() < .3 ? pick(r, STAFF.filter(function (x) { return x !== staff; })) : null, ago = s === 'pending' ? int(r, 0, 1) : int(r, 1, 90);
                var hours = pick(r, [24, 48, 72]);
                return {
                    id: 'SV-' + n, ref: 'SV-' + n, status: s, client: c, phone: phone(r), staff: staff[1], current: cur ? cur[1] : '', hours: hours,
                    left: s === 'approved' ? int(r, 1, hours) : 0, at: iso(ago), by: s === 'pending' ? '' : 'مشرف',
                    note: pick(r, ['العميل تواصل معي مباشرة', 'متابعة طلب سابق', 'العميل يفضّل التعامل معي', 'إحالة من فرع جدة']),
                    _d: iso(ago), _f: { staff: staff[0] }, _flags: { conflict: !!cur },
                    _q: [n, c, staff[1]].join(' '), _s: { id: n, at: -ago }
                };
            });
        },
        lookups: function (r) {
            var L = {
                nat: ['الفلبين|Philippines|PH', 'كينيا|Kenya|KE', 'أوغندا|Uganda|UG', 'إثيوبيا|Ethiopia|ET', 'بنغلاديش|Bangladesh|BD', 'سريلانكا|Sri Lanka|LK', 'إندونيسيا|Indonesia|ID', 'الهند|India|IN', 'تنزانيا|Tanzania|TZ'],
                country: ['السعودية|Saudi Arabia|SA', 'الكويت|Kuwait|KW', 'الإمارات|UAE|AE', 'قطر|Qatar|QA', 'الأردن|Jordan|JO', 'لبنان|Lebanon|LB', 'عُمان|Oman|OM', 'البحرين|Bahrain|BH'],
                city: ['الرياض|Riyadh|RUH', 'جدة|Jeddah|JED', 'الدمام|Dammam|DMM', 'الخبر|Khobar|', 'مكة المكرمة|Makkah|', 'المدينة المنورة|Madinah|', 'Nairobi|Nairobi|', 'Manila|Manila|'],
                region: ['الرياض|Riyadh Region|01', 'مكة المكرمة|Makkah Region|02', 'الشرقية|Eastern Region|05', 'المدينة المنورة|Madinah Region|03'],
                religion: ['مسلمة|Muslim|', 'مسيحية|Christian|', 'أخرى|Other|', 'Islam|Islam|'],
                marital: ['عزباء|Single|', 'متزوجة|Married|', 'مطلقة|Divorced|', 'أرملة|Widowed|'],
                skill: ['التنظيف|Cleaning|', 'الطبخ|Cooking|', 'رعاية الأطفال|Baby care|', 'رعاية كبار السن|Elderly care|', 'الكي|Ironing|', 'الغسيل|Laundry|', 'العناية بالحيوانات|Pet care|', 'Babysitting|Babysitting|'],
                lang: ['العربية|Arabic|ar', 'الإنجليزية|English|en', 'التاغالوغ|Tagalog|tl', 'السواحلية|Swahili|sw', 'الأمهرية|Amharic|am', 'البنغالية|Bengali|bn'],
                reason: ['انتهت مدة الحجز|Reservation expired|', 'العميل تراجع عن الطلب|Client withdrew|', 'انتهاء صلاحية الجواز|Passport expired|', 'العاملة رفضت السفر|Worker refused travel|', 'رسبت في الفحص الطبي|Failed medical|', 'سيرة مكررة|Duplicate CV|']
            };
            var NAME = { nat: 'الجنسيات', country: 'الدول', city: 'المدن', region: 'المناطق', religion: 'الديانات', marital: 'الحالات الاجتماعية', skill: 'المهارات', lang: 'اللغات', reason: 'الأسباب' };
            var out = [], n = 0;
            Object.keys(L).forEach(function (k) {
                L[k].forEach(function (x) {
                    var p = x.split('|'), dup = p[0] === 'Islam' || p[0] === 'Babysitting', fresh = p[0] === 'تنزانيا';
                    var src = dup || fresh || r() < .7 ? 'cvhub' : 'asuss', used = dup ? int(r, 1, 6) : fresh ? 0 : int(r, 0, 900);
                    var off = p[0] === 'Manila' || p[0] === 'البحرين';
                    out.push({
                        id: 'LK-' + (++n), ref: '#' + n, status: off ? 'disabled' : 'active', list: NAME[k], listKey: k, ar: p[0], en: p[1], code: p[2], used: used, src: src,
                        dup: dup, dupOf: p[0] === 'Islam' ? 'مسلمة' : p[0] === 'Babysitting' ? 'رعاية الأطفال' : '', pricing: fresh,
                        _f: { list: k, src: src }, _flags: { dup: dup, unused: used === 0 },
                        _q: [p[0], p[1], p[2], NAME[k]].join(' '), _s: { name: p[0], used: used, id: n }
                    });
                });
            });
            return out;
        },
        templates: function (r) {
            var T = [['القالب الأساسي', 'كل الجنسيات', 'active', true], ['قالب الفلبين', 'الفلبين', 'active', false], ['قالب أفريقيا', 'كينيا، أوغندا، إثيوبيا', 'active', false], ['قالب آسيا', 'بنغلاديش، سريلانكا، إندونيسيا، الهند', 'draft', false], ['القالب القديم 2025', 'كل الجنسيات', 'disabled', false]];
            return T.map(function (t, i) {
                var used = t[2] === 'active' ? int(r, 60, 320) : t[2] === 'draft' ? 0 : int(r, 10, 40), ago = int(r, 2, 200);
                return {
                    id: 'T-' + (i + 1), ref: 'T-' + (i + 1), status: t[2], name: t[0], nats: t[1], def: t[3], used: used, updated: iso(ago), updatedAgo: ago,
                    layout: pick(r, ['صفحة واحدة عمودية', 'صفحة واحدة عمودية', 'صفحتان']), fields: int(r, 14, 22), lang: pick(r, ['عربي وإنجليزي', 'إنجليزي']),
                    _f: {}, _flags: {}, _q: [t[0], t[1]].join(' '), _s: { name: t[0], used: used }
                };
            });
        },
        reasons: function (r) {
            var ACTS = ['release', 'suspend', 'unavailable', 'stalled', 'backout', 'archive'], all = {};
            ACTS.forEach(function (a) { REASONS[a].forEach(function (x) { (all[x] = all[x] || []).push(a); }); });
            var names = Object.keys(all).concat(['أخرى (يُكتب السبب)']);
            all['أخرى (يُكتب السبب)'] = ACTS.slice();
            return names.map(function (x, i) {
                var off = x === 'انتهت علاقة المكتب';
                return {
                    id: 'RS-' + (i + 1), ref: '#' + (i + 1), status: off ? 'disabled' : 'active', name: x, acts: all[x], used: int(r, 0, 140), src: r() < .7 ? 'CVHub' : 'أسس',
                    _f: { act: all[x] }, _flags: {}, _q: x, _s: { id: i, used: 0 }
                };
            });
        },
        integration: function (r) {
            // «سجل الربط»: one row per CVHub record link or message; never payloads or identity numbers
            var st = deal(r, { pending: 17, linked: 412, ignored: 36, failed: 5 });
            var TYPES = [['worker', 'عاملة'], ['worker', 'عاملة'], ['worker', 'عاملة'], ['contract', 'عقد'], ['contract', 'عقد'], ['client', 'عميل'], ['agency', 'مكتب'], ['lookup', 'قائمة مرجعية'], ['inbox', 'رسالة واردة'], ['outbox', 'رسالة صادرة']];
            var WHY = {
                worker: [['ambiguous', 'مطابقة ملتبسة'], ['status', 'حالة عاملة غير معروفة'], ['media', 'فشل تنزيل الوسائط'], ['missing', 'مرجع ناقص']],
                contract: [['local_cancel', 'عقد ملغى محليًا'], ['source_cancel', 'عقد ملغى من المصدر'], ['link_failed', 'فشل ربط مساند في المصدر'], ['identity', 'تعارض هوية']],
                client: [['identity', 'تعارض هوية'], ['ambiguous', 'مطابقة ملتبسة']],
                agency: [['missing', 'مرجع ناقص'], ['ambiguous', 'مطابقة ملتبسة']],
                lookup: [['missing', 'مرجع ناقص'], ['ambiguous', 'مطابقة ملتبسة'], ['merge', 'تعارض عند الدمج']],
                inbox: [['missing', 'مرجع ناقص'], ['media', 'فشل تنزيل الوسائط']],
                outbox: [['reason', 'سبب الإلغاء غير محدد'], ['rejected', 'رفضه CVHub'], ['contract_changed', 'تغيّر العقد في المصدر']]
            };
            var EVENTS = ['worker.updated', 'worker.reserved', 'worker.released', 'worker.hidden', 'contract.linked', 'contract.cancelled', 'agency.updated', 'lookup.merged'];
            return st.map(function (s, i) {
                var n = 9400 - i, t = pick(r, TYPES), ago = s === 'pending' || s === 'failed' ? int(r, 0, 9) : int(r, 1, 30), ag = agency(r);
                if (s === 'failed') t = pick(r, [['outbox', 'رسالة صادرة'], ['inbox', 'رسالة واردة']]);
                var why = s === 'pending' || s === 'failed' ? pick(r, WHY[t[0]]) : ['', ''];
                var label = t[0] === 'worker' ? 'سيرة ' + ag[1] + '-' + digits(r, 4) : t[0] === 'contract' ? 'عقد CVHub ' + 'C-' + digits(r, 4) : t[0] === 'client' ? 'عميل عقد C-' + digits(r, 4)
                    : t[0] === 'agency' ? 'مكتب ' + ag[2] : t[0] === 'lookup' ? pick(r, ['مهارة: Babysitting', 'ديانة: Islam', 'مدينة: Mombasa', 'جنسية: Tanzania', 'لغة: Swahili']) : t[0] === 'inbox' ? pick(r, EVENTS) : pick(r, ['إلغاء عقد', 'إرجاع عاملة', 'وصول عاملة']);
                var local = s === 'linked' ? (t[0] === 'worker' ? 'سيرة #' + int(r, 3000, 4203) : t[0] === 'contract' ? 'عقد #' + int(r, 150, 360) : t[0] === 'client' ? 'عميل #' + int(r, 400, 3804) : t[0] === 'agency' ? ag[2] : '—') : '';
                return {
                    id: 'L-' + n, ref: 'L-' + n, status: s, type: t[1], typeKey: t[0], label: label, local: local, why: why[1], tries: s === 'failed' ? 8 : s === 'pending' ? int(r, 1, 3) : 1,
                    at: iso(ago), age: ago, reqId: s === 'failed' ? 'req_' + digits(r, 6) : '',
                    _tone: s === 'failed' ? 'late' : '',
                    _d: iso(ago), _f: { type: t[0], why: why[0] }, _flags: {},
                    _q: [n, label, t[1], why[1]].join(' '), _s: { id: n, age: ago }
                };
            });
        },
        /* ---------- بوابة المكتب الخارجي (one agency's own data, no clients or Asuss finance) ---------- */
        'portal-maids': function (r) {
            var st = deal(r, { available: 38, reserved: 6, contracted: 5, msaned: 3, unavailable: 2, suspended: 1, incomplete: 5, arrived: 4 });
            return st.map(function (s, i) {
                var id = 880 - i, m = maid(r), added = int(r, 0, 200), age = int(r, 21, 42), noVideo = r() < .2, noPhotos = s === 'incomplete';
                return {
                    id: 'GHA-' + id, ref: 'GHA-26-' + String(id).padStart(4, '0'), status: s, name: m, nat: 'الفلبين', age: age, passport: passport(r),
                    salary: pick(r, [1300, 1500, 1800]), added: iso(added), addedAgo: added, video: !noVideo, noPhotos: noPhotos, exp: r() < .6 ? int(r, 1, 9) : 0,
                    _d: iso(added), _f: {}, _flags: { novideo: noVideo, nophotos: noPhotos },
                    _q: [id, m].join(' '), _s: { id: id, added: -added, name: m, age: age }
                };
            });
        },
        'portal-unlink': function (r) {
            var st = deal(r, { pending: 1, clarify: 1, accepted: 3, rejected: 1 });
            return st.map(function (s, i) {
                var n = 318 - i * 3, m = maid(r), ago = s === 'pending' || s === 'clarify' ? int(r, 0, 4) : int(r, 6, 90);
                return {
                    id: 'UL-' + n, ref: 'UL-' + n, status: s, maid: m, maidRef: 'GHA-26-0' + int(r, 700, 880), at: iso(ago), age: ago,
                    reason: pick(r, ['العاملة رفضت السفر', 'ظروف عائلية طارئة', 'رسبت في الفحص الطبي']),
                    reply: s === 'clarify' ? 'نحتاج ما يثبت رفض العاملة السفر' : s === 'rejected' ? 'العقد في مرحلة التفييز ولا يمكن فكه' : '',
                    _d: iso(ago), _f: {}, _flags: {}, _q: [n, m].join(' '), _s: { id: n, age: ago }
                };
            });
        },
        'portal-cancellations': function (r) {
            var st = deal(r, { release: 9, suspend: 2, unavailable: 3, stalled: 1, backout: 4, archive: 5 });
            return st.map(function (s, i) {
                var n = 2400 - i * 5, m = maid(r), ago = int(r, 0, 120);
                return {
                    id: 'X-' + n, ref: 'X-' + n, status: s, maid: m, maidRef: 'GHA-26-0' + int(r, 700, 880), reason: pick(r, REASONS[s]), by: pick(r, ['أسس', 'أسس', 'المكتب']), at: iso(ago),
                    _d: iso(ago), _f: {}, _flags: {}, _q: [n, m].join(' '), _s: { id: n, at: -ago }
                };
            });
        }
    };

    var cache = {};
    function norm(s) {
        return String(s).toLowerCase().replace(/[ً-ْ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    }
    R.source = function (e, q) {
        var all = cache[e.id] || (cache[e.id] = GEN[e.id](rng(e.id)).map(function (x) { x._n = norm(x._q); return x; }));
        var term = norm(q.q || '');
        var base = all.filter(function (x) {
            if (term && x._n.indexOf(term) < 0) return false;
            for (var k in q.filters) {
                var v = x._f[k];
                if (Array.isArray(v) ? v.indexOf(q.filters[k]) < 0 : v !== q.filters[k]) return false;
            }
            for (var f in q.flags) if (q.flags[f] && !x._flags[f]) return false;
            if (q.range && x._d && ((q.range.from && x._d < q.range.from) || (q.range.to && x._d > q.range.to))) return false;
            return true;
        });
        var counts = { all: base.length };
        base.forEach(function (x) { counts[x.status] = (counts[x.status] || 0) + 1; });
        var rows = q.statusIn ? base.filter(function (x) { return q.statusIn.indexOf(x.status) >= 0; })
            : q.status && q.status !== 'all' ? base.filter(function (x) { return x.status === q.status; }) : base.slice();
        if (q.sort) {
            var k = q.sort.key, d = q.sort.dir === 'asc' ? 1 : -1;
            rows.sort(function (a, b) {
                var x = a._s[k], y = b._s[k];
                return (typeof x === 'string' ? x.localeCompare(y, 'ar') : x - y) * d;
            });
        }
        var start = (q.page - 1) * q.size;
        var out = { rows: rows.slice(start, start + q.size), total: rows.length, counts: counts };
        return new Promise(function (res) { setTimeout(function () { res(out); }, 140); });
    };
})();

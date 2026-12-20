/* لوحة تحكم الأدمن — افتحها من #admin
   ملاحظة: بالنسخة الحالية (بدون سيرفر) الحماية بكلمة المرور شكلية، والتعديلات بتنحفظ بمتصفحك
   لحد ما تنشرها من تبويب "نشر البيانات". */
window.ADMIN = (() => {
  const $ = id => document.getElementById(id);
  const { esc, money, toast } = APP;
  let authed = sessionStorageGet('st_admin') === '1';
  let tab = 'products', C, edit = null;

  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  const save = () => { if (!DB.saveCatalog(C)) { toast('مساحة التخزين ممتلئة، صغّر الصور أو احذف بعضها'); return false; } APP.refresh(); return true; };
  const slug = () => 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const view = () => $('adminView');

  function show() {
    C = DB.catalog();
    if (!authed) {
      view().innerHTML = `<form class="adm-card adm-login" id="admLogin">
        <h2>لوحة التحكم</h2>
        <label>كلمة مرور الأدمن<input id="admPass" type="password" required autocomplete="current-password"></label>
        <p id="admErr" role="alert" style="margin:0;color:#c0392b"></p>
        <button class="btn" type="submit">دخول</button>
        
        <a href="#" class="link">رجوع للمتجر</a>
      </form>`;
      $('admLogin').onsubmit = async e => {
        e.preventDefault();
        if (await DB.hash($('admPass').value.trim()) === C.settings.adminHash) { authed = true; sessionStorageSet('st_admin', '1'); show(); }
        else $('admErr').textContent = 'كلمة المرور غلط';
      };
      return;
    }
    const tabs = [['products', 'المنتجات'], ['cats', 'التصنيفات'], ['reviews', 'التقييمات'], ['settings', 'الإعدادات'], ['publish', 'نشر البيانات']];
    view().innerHTML = `<div class="bar"><h2>لوحة التحكم</h2><div class="row-act"><a href="#" class="btn line sm">عرض المتجر</a><button class="btn line sm" id="admOut">خروج</button></div></div>
      ${DB.hasLocalCatalog() ? '<div class="notice">عندك تعديلات محفوظة بمتصفحك بس. عشان يشوفها الزوار روح لتبويب <strong>نشر البيانات</strong>.</div>' : ''}
      <div class="adm-tabs scroll">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div id="admBody"></div>`;
    ({ products, cats, reviews, settings, publish })[tab]();
  }

  /* ----- المنتجات ----- */
  function products() {
    $('admBody').innerHTML = `<div class="bar"><span class="muted">${C.products.length} منتج</span><button class="btn" id="addP">+ إضافة منتج</button></div>
      <table class="stack"><thead><tr><th>الصورة</th><th>المنتج</th><th>التصنيف</th><th>السعر</th><th></th></tr></thead><tbody>
      ${C.products.map(p => `<tr><td><div class="tth">${APP.pic(p)}</div></td><td>${esc(p.name)}</td><td>${esc(APP.catName(p.cat))}</td><td>${money(p.price)}${p.oldPrice ? ` <s class="muted">${money(p.oldPrice)}</s>` : ''}</td>
        <td><div class="row-act"><button class="btn line sm" data-edit="${esc(p.id)}">تعديل</button><button class="btn danger sm" data-del="${esc(p.id)}">حذف</button></div></td></tr>`).join('')}
      </tbody></table>`;
    $('addP').onclick = () => openEdit(null);
  }

  function openEdit(id) {
    const p = id ? C.products.find(x => x.id === id) : null;
    edit = p ? JSON.parse(JSON.stringify(p)) : { id: slug(), name: '', cat: (C.categories[0] || {}).id || '', price: '', oldPrice: null, desc: '', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'أسود', hex: '#1f1f22' }], art: (C.categories[0] || {}).art || 'tshirt', images: [], isNew: true, createdAt: Date.now() };
    edit._isNew = !p; drawEdit(); $('dlgEdit').showModal();
  }
  function drawEdit() {
    const e = edit;
    $('editBody').innerHTML = `<div class="dlg-head"><h3>${e._isNew ? 'منتج جديد' : 'تعديل المنتج'}</h3><button class="x" data-close aria-label="إغلاق">×</button></div>
      <form id="pForm">
        <label>اسم المنتج<input id="peName" required value="${esc(e.name)}"></label>
        <div class="two">
          <label>التصنيف<select id="peCat">${C.categories.map(c => `<option value="${esc(c.id)}" ${c.id === e.cat ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
          <label>شكل الرسمة (إذا ما في صورة)<select id="peArt">${ART.types.map(t => `<option ${t === e.art ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label>السعر (${esc(C.settings.currency)})<input id="pePrice" type="number" min="0" step="0.5" required value="${esc(e.price)}"></label>
          <label>السعر قبل الخصم (اختياري)<input id="peOld" type="number" min="0" step="0.5" value="${esc(e.oldPrice || '')}"></label>
        </div>
        <label>الوصف<textarea id="peDesc" rows="3">${esc(e.desc)}</textarea></label>
        <label>المقاسات (افصل بفاصلة، واتركها فاضية إذا ما في مقاسات)<input id="peSizes" value="${esc((e.sizes || []).join(', '))}"></label>
        <div><div class="opt-t">الألوان</div><div id="peColors" style="display:grid;gap:8px">
          ${(e.colors || []).map((c, i) => `<div class="color-row"><input data-cn="${i}" value="${esc(c.name)}" placeholder="اسم اللون" aria-label="اسم اللون"><input type="color" data-ch="${i}" value="${esc(c.hex)}" aria-label="اللون"><button type="button" class="x" data-crm="${i}" aria-label="حذف اللون">×</button></div>`).join('')}
        </div><button type="button" class="link" id="peAddColor">+ إضافة لون</button></div>
        <div><div class="opt-t">الصور</div>
          <div class="imgs">${(e.images || []).map((s, i) => `<div><img src="${esc(s)}" alt=""><button type="button" data-irm="${i}" aria-label="حذف الصورة">×</button></div>`).join('')}</div>
          <input type="file" id="peImgs" accept="image/*" multiple style="margin-top:8px">
          <small class="muted">الصور بتتصغّر تلقائياً. أول صورة هي الصورة الرئيسية.</small>
        </div>
        <label class="chk"><input type="checkbox" id="peNew" ${e.isNew ? 'checked' : ''}> إظهار شارة "جديد"</label>
        <button class="btn" type="submit">حفظ المنتج</button>
      </form>`;
  }
  function readEdit() {
    const e = edit;
    e.name = $('peName').value.trim(); e.cat = $('peCat').value; e.art = $('peArt').value;
    e.price = Number($('pePrice').value); e.oldPrice = Number($('peOld').value) || null;
    e.desc = $('peDesc').value.trim(); e.isNew = $('peNew').checked;
    e.sizes = $('peSizes').value.split(/[,،]/).map(s => s.trim()).filter(Boolean);
    e.colors = (e.colors || []).map((c, i) => ({ name: (document.querySelector(`[data-cn="${i}"]`) || {}).value?.trim() || c.name, hex: (document.querySelector(`[data-ch="${i}"]`) || {}).value || c.hex })).filter(c => c.name);
  }
  function resize(file) {
    return new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => {
        const m = 900, k = Math.min(1, m / Math.max(im.width, im.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', .8));
      }; im.onerror = no; im.src = r.result; };
      r.onerror = no; r.readAsDataURL(file);
    });
  }
  $('dlgEdit').addEventListener('click', async ev => {
    const t = ev.target.closest('button'); if (!t) return;
    if (t.id === 'peAddColor') { readEdit(); edit.colors.push({ name: '', hex: '#888888' }); drawEdit(); }
    else if (t.dataset.crm !== undefined) { readEdit(); edit.colors.splice(Number(t.dataset.crm), 1); drawEdit(); }
    else if (t.dataset.irm !== undefined) { readEdit(); edit.images.splice(Number(t.dataset.irm), 1); drawEdit(); }
  });
  $('dlgEdit').addEventListener('change', async ev => {
    if (ev.target.id !== 'peImgs') return;
    readEdit();
    for (const f of ev.target.files) { try { edit.images.push(await resize(f)); } catch (e) { toast('تعذّر قراءة صورة'); } }
    drawEdit();
  });
  $('dlgEdit').addEventListener('submit', ev => {
    ev.preventDefault(); readEdit();
    const e = edit, isNew = e._isNew; delete e._isNew;
    if (isNew) C.products.unshift(e); else C.products = C.products.map(p => p.id === e.id ? e : p);
    if (save()) { $('dlgEdit').close(); toast('انحفظ المنتج'); show(); }
    else { e._isNew = isNew; C = DB.catalog(); }
  });

  /* ----- التصنيفات ----- */
  function cats() {
    $('admBody').innerHTML = `<div class="adm-card">
      ${C.categories.map(c => `<div class="color-row" style="grid-template-columns:minmax(0,1fr) 120px auto">
        <input data-catn="${esc(c.id)}" value="${esc(c.name)}" aria-label="اسم التصنيف">
        <select data-cata="${esc(c.id)}" aria-label="الرسمة">${ART.types.map(t => `<option ${t === c.art ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <button class="btn danger sm" data-catdel="${esc(c.id)}">حذف</button></div>`).join('')}
      <div class="color-row" style="grid-template-columns:minmax(0,1fr) auto"><input id="newCat" placeholder="اسم تصنيف جديد"><button class="btn sm" id="addCat">إضافة</button></div>
      <button class="btn" id="saveCats">حفظ التصنيفات</button></div>`;
  }

  /* ----- التقييمات ----- */
  function reviews() {
    const all = DB.allReviews(), rows = [];
    Object.entries(all).forEach(([pid, l]) => l.forEach(r => rows.push({ pid, ...r })));
    rows.sort((a, b) => b.date - a.date);
    $('admBody').innerHTML = `<p class="muted">بالنسخة الحالية التقييمات بتنحفظ على كل جهاز لحاله؛ لما نربط قاعدة البيانات بتصير مشتركة لكل الزوار.</p>` + (rows.length ? `<table class="stack"><thead><tr><th>المنتج</th><th>الزبون</th><th>التقييم</th><th>التعليق</th><th></th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${esc((C.products.find(p => p.id === r.pid) || {}).name || '—')}</td><td>${esc(r.name)}</td><td>${'★'.repeat(r.rating)}</td><td>${esc(r.text)}</td><td><button class="btn danger sm" data-rdel="${esc(r.pid)}|${esc(r.uid)}|${r.date}">حذف</button></td></tr>`).join('')}
      </tbody></table>` : '<div class="empty">ما في تقييمات لسا.</div>');
  }

  /* ----- الإعدادات ----- */
  function settings() {
    const s = C.settings;
    $('admBody').innerHTML = `<form class="adm-card" id="setForm">
      <label>اسم المتجر<input id="sName" required value="${esc(s.storeName)}"></label>
      <label>وصف قصير يظهر بالواجهة<textarea id="sTag" rows="2">${esc(s.tagline)}</textarea></label>
      <label>رقم واتساب لاستقبال الطلبات (مع رمز الدولة، بدون + أو أصفار بالأول)<input id="sWa" required dir="ltr" inputmode="numeric" value="${esc(s.whatsapp)}" placeholder="970599123456"></label>
      <label>رمز العملة<input id="sCur" required value="${esc(s.currency)}"></label>
      <label>كلمة مرور جديدة للأدمن (اتركها فاضية إذا ما بدك تغيّرها)<input id="sPass" type="password" minlength="6" autocomplete="new-password"></label>
      <button class="btn" type="submit">حفظ الإعدادات</button></form>`;
    $('setForm').onsubmit = async e => {
      e.preventDefault();
      Object.assign(C.settings, { storeName: $('sName').value.trim(), tagline: $('sTag').value.trim(), whatsapp: $('sWa').value.replace(/\D/g, ''), currency: $('sCur').value.trim() });
      if ($('sPass').value) C.settings.adminHash = await DB.hash($('sPass').value);
      if (save()) { toast('انحفظت الإعدادات'); show(); }
    };
  }

  /* ----- نشر البيانات ----- */
  function fileText() {
    const d = { ...C, version: (window.STORE_DATA.version || 1) + 1 };
    return `/* بيانات المتجر المنشورة — تم توليدها من لوحة التحكم */\nwindow.STORE_DATA = ${JSON.stringify(d, null, 2)};\n`;
  }
  function publish() {
    $('admBody').innerHTML = `<div class="adm-card" style="max-width:820px">
      <h3>كيف توصل التعديلات للزوار؟</h3>
      <p style="margin:0">بالنسخة الحالية (بدون قاعدة بيانات) أي تعديل بتعمله بينحفظ بمتصفحك بس. عشان يظهر لكل الناس: نزّل الملف التالي وبدّله مكان <code>js/data.js</code> بملفات الموقع.</p>
      <div class="row-act"><button class="btn" id="dl">تنزيل data.js</button><button class="btn line" id="cp">نسخ المحتوى</button></div>
      <textarea class="code" id="pubCode" readonly rows="10"></textarea>
      <h3>استيراد</h3>
      <p style="margin:0" class="muted">الصق محتوى ملف data.js أو JSON عشان تستورده للوحة التحكم.</p>
      <textarea class="code" id="impCode" rows="5"></textarea>
      <div class="row-act"><button class="btn line" id="imp">استيراد</button><button class="btn danger" id="reset">تجاهل تعديلاتي والرجوع للبيانات المنشورة</button></div>
    </div>`;
    $('pubCode').value = fileText();
  }

  view().addEventListener('click', async ev => {
    const t = ev.target.closest('button'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; show(); }
    else if (t.id === 'admOut') { authed = false; sessionStorageSet('st_admin', ''); location.hash = ''; }
    else if (t.dataset.edit) openEdit(t.dataset.edit);
    else if (t.dataset.del) {
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'متأكد؟'; return; }
      C.products = C.products.filter(p => p.id !== t.dataset.del); if (save()) { toast('انحذف المنتج'); show(); }
    }
    else if (t.id === 'addCat') {
      const n = $('newCat').value.trim(); if (!n) return;
      C.categories.push({ id: slug(), name: n, art: 'tshirt' }); if (save()) show();
    }
    else if (t.dataset.catdel) {
      const id = t.dataset.catdel, used = C.products.filter(p => p.cat === id).length;
      if (used) return toast(`في ${used} منتج بهالتصنيف، انقلهم أو احذفهم أول`);
      C.categories = C.categories.filter(c => c.id !== id); if (save()) show();
    }
    else if (t.id === 'saveCats') {
      C.categories.forEach(c => { c.name = document.querySelector(`[data-catn="${CSS.escape(c.id)}"]`).value.trim() || c.name; c.art = document.querySelector(`[data-cata="${CSS.escape(c.id)}"]`).value; });
      if (save()) { toast('انحفظت التصنيفات'); show(); }
    }
    else if (t.dataset.rdel) { const [pid, uid, date] = t.dataset.rdel.split('|'); DB.deleteReview(pid, uid, Number(date)); APP.refresh(); show(); }
    else if (t.id === 'dl') {
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([fileText()], { type: 'text/javascript' })); a.download = 'data.js'; document.body.appendChild(a); a.click(); a.remove(); toast('انتزّل الملف'); }
      catch (e) { toast('التنزيل ما زبط، استخدم النسخ'); }
    }
    else if (t.id === 'cp') { try { await navigator.clipboard.writeText(fileText()); toast('انتسخ'); } catch (e) { $('pubCode').select(); toast('حدّد النص وانسخه يدوياً'); } }
    else if (t.id === 'imp') {
      try {
        const raw = $('impCode').value, json = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1), d = JSON.parse(json);
        if (!d.products || !d.categories || !d.settings) throw 0;
        C = d; if (save()) { toast('تم الاستيراد'); show(); }
      } catch (e) { toast('المحتوى مش صالح'); }
    }
    else if (t.id === 'reset') {
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'متأكد؟ اضغط مرة ثانية'; return; }
      DB.resetCatalog(); APP.refresh(); toast('رجعت للبيانات المنشورة'); show();
    }
  });

  return { show };
})();

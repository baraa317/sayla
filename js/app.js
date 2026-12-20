/* واجهة المتجر */
window.APP = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = { cat: '', q: '', sort: 'new', size: '', max: '', sale: false };
  let C = DB.catalog();

  const cur = () => C.settings.currency || '₪';
  const money = n => `${Number(n || 0).toLocaleString('en-US')} ${cur()}`;
  const catName = id => (C.categories.find(c => c.id === id) || {}).name || '';
  const prod = id => C.products.find(p => p.id === id);
  const onSale = p => p.oldPrice && Number(p.oldPrice) > Number(p.price);
  const firstColor = p => (p.colors && p.colors[0] && p.colors[0].hex) || '#8c8d91';
  const pic = (p, i = 0, color) => p.images && p.images[i]
    ? `<img src="${esc(p.images[i])}" alt="${esc(p.name)}" loading="lazy">`
    : ART.svg(p.art || 'tshirt', color || firstColor(p));

  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function rating(pid) {
    const r = DB.reviews(pid);
    const avg = r.length ? r.reduce((s, x) => s + x.rating, 0) / r.length : 0;
    return { avg, n: r.length, list: r };
  }
  const stars = v => { const f = Math.round(v); return `<span class="stars" aria-label="${v.toFixed(1)} من 5">${'★'.repeat(f)}<span class="off">${'★'.repeat(5 - f)}</span></span>`; };

  /* ---------- الهيدر والواجهة ---------- */
  function renderChrome() {
    const st = C.settings;
    document.title = st.storeName;
    $('logo').textContent = st.storeName; $('heroTitle').textContent = st.storeName;
    $('footName').textContent = st.storeName; $('heroTag').textContent = st.tagline || '';
    $('footWa').textContent = '+' + String(st.whatsapp || '').replace(/\D/g, '');
    document.querySelector('.price-f .cur').textContent = cur();
    if ($('heroArt')) $('heroArt').innerHTML = ART.rack();
    const u = DB.currentUser(); $('userName').textContent = u ? u.name : 'دخول';
    updateBadges();
  }
  function updateBadges() {
    const n = DB.cart().reduce((s, i) => s + i.qty, 0), f = DB.favs().filter(prod).length;
    $('cartCount').textContent = n; $('cartCount').hidden = !n;
    $('favCount').textContent = f; $('favCount').hidden = !f;
  }

  function renderCats() {
    const count = id => C.products.filter(p => p.cat === id).length;
    const all = `<button class="cat ${S.cat ? '' : 'on'}" data-cat=""><svg viewBox="0 0 200 240"><g transform="translate(10 20) scale(.45)">${ART.svg('shirt','#d98a9a').replace(/<\/?svg[^>]*>/g,'')}</g><g transform="translate(100 20) scale(.45)">${ART.svg('pants','#22304f').replace(/<\/?svg[^>]*>/g,'')}</g><g transform="translate(10 125) scale(.45)">${ART.svg('dress','#f2b33d').replace(/<\/?svg[^>]*>/g,'')}</g><g transform="translate(100 125) scale(.45)">${ART.svg('bag','#7a4b2a').replace(/<\/?svg[^>]*>/g,'')}</g></svg><span>الكل</span><small>${C.products.length} قطعة</small></button>`;
    $('cats').innerHTML = all + C.categories.map(c => `<button class="cat ${S.cat === c.id ? 'on' : ''}" data-cat="${esc(c.id)}">${ART.svg(c.art, '#2b2b2e')}<span>${esc(c.name)}</span><small>${count(c.id)} قطعة</small></button>`).join('');
    const sizes = [...new Set(C.products.flatMap(p => p.sizes || []))];
    $('fSize').innerHTML = '<option value="">كل المقاسات</option>' + sizes.map(s => `<option ${S.size === s ? 'selected' : ''}>${esc(s)}</option>`).join('');
  }

  function card(p) {
    const r = rating(p.id), fav = DB.favs().includes(p.id);
    const off = onSale(p) ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    return `<article class="card">
      <button class="pic" data-open="${esc(p.id)}" aria-label="${esc(p.name)}">${pic(p)}</button>
      <div class="badges">${off ? `<span class="badge">خصم ${off}%</span>` : ''}${p.isNew ? '<span class="badge new">جديد</span>' : ''}</div>
      <button class="heart ${fav ? 'on' : ''}" data-fav="${esc(p.id)}" aria-label="أضف للمفضلة" aria-pressed="${fav}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
      <h3 data-open="${esc(p.id)}">${esc(p.name)}</h3>
      <div class="rate-line">${r.n ? `${stars(r.avg)} (${r.n})` : `<span>${esc(catName(p.cat))}</span>`}</div>
      <div class="price"><strong>${money(p.price)}</strong>${onSale(p) ? `<s>${money(p.oldPrice)}</s>` : ''}</div>
      ${p.colors && p.colors.length > 1 ? `<div class="swatches">${p.colors.map(c => `<i style="background:${esc(c.hex)}" title="${esc(c.name)}"></i>`).join('')}</div>` : ''}
    </article>`;
  }

  function filtered() {
    const q = S.q.trim().toLowerCase();
    let list = C.products.filter(p =>
      (!S.cat || p.cat === S.cat) &&
      (!q || (p.name + ' ' + (p.desc || '') + ' ' + catName(p.cat)).toLowerCase().includes(q)) &&
      (!S.size || (p.sizes || []).includes(S.size)) &&
      (!S.max || Number(p.price) <= Number(S.max)) &&
      (!S.sale || onSale(p)));
    const by = { new: (a, b) => (b.createdAt || 0) - (a.createdAt || 0), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rate: (a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n };
    return list.sort(by[S.sort]);
  }

  function renderGrid() {
    const list = filtered();
    $('grid').innerHTML = list.map(card).join('');
    $('empty').hidden = !!list.length;
    $('listTitle').textContent = S.sale ? 'العروض' : S.cat ? catName(S.cat) : 'كل المنتجات';
  }

  function renderFavs() {
    const list = DB.favs().map(prod).filter(Boolean);
    $('favGrid').innerHTML = list.map(card).join('');
    $('favEmpty').hidden = !!list.length;
  }

  function refresh() { C = DB.catalog(); renderChrome(); renderCats(); renderGrid(); if (!$('favView').hidden) renderFavs(); }

  /* ---------- نافذة المنتج ---------- */
  let P = null; // {id, size, color, qty, img, star}
  function openProduct(id) {
    const p = prod(id); if (!p) return;
    P = { id, size: (p.sizes || []).length === 1 ? p.sizes[0] : '', color: (p.colors || [])[0]?.name || '', qty: 1, img: 0, star: 0 };
    drawProduct();
    const d = $('dlgProduct'); if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  function drawProduct() {
    const p = prod(P.id), r = rating(p.id), u = DB.currentUser();
    const col = (p.colors || []).find(c => c.name === P.color);
    const mine = u && r.list.find(x => x.uid === u.id);
    if (mine && !P.star) { P.star = mine.rating; }
    const dist = [5, 4, 3, 2, 1].map(s => { const n = r.list.filter(x => x.rating === s).length; return `<div><span>${s}★</span><em><i style="width:${r.n ? n / r.n * 100 : 0}%"></i></em><span>${n}</span></div>`; }).join('');
    $('pdBody').innerHTML = `<div class="pd">
      <button class="x" data-close aria-label="إغلاق">×</button>
      <div class="pd-gal">
        <div class="main">${pic(p, P.img, col && col.hex)}</div>
        ${(p.images || []).length > 1 ? `<div class="thumbs">${p.images.map((s, i) => `<button class="${i === P.img ? 'on' : ''}" data-img="${i}" aria-label="صورة ${i + 1}"><img src="${esc(s)}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="pd-info">
        <small class="muted">${esc(catName(p.cat))}</small>
        <h2>${esc(p.name)}</h2>
        ${r.n ? `<div class="rate-line">${stars(r.avg)} <span>${r.avg.toFixed(1)} · ${r.n} تقييم</span></div>` : ''}
        <div class="price"><strong>${money(p.price)}</strong>${onSale(p) ? `<s>${money(p.oldPrice)}</s>` : ''}</div>
        <p>${esc(p.desc)}</p>
        ${(p.colors || []).length ? `<div class="opt"><div class="opt-t">اللون: <span class="muted">${esc(P.color)}</span></div><div class="opts">${p.colors.map(c => `<button class="chip ${P.color === c.name ? 'on' : ''}" data-color="${esc(c.name)}"><i style="background:${esc(c.hex)}"></i>${esc(c.name)}</button>`).join('')}</div></div>` : ''}
        ${(p.sizes || []).length ? `<div class="opt"><div class="opt-t">المقاس</div><div class="opts">${p.sizes.map(s => `<button class="chip ${P.size === s ? 'on' : ''}" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}
        <div class="opt"><div class="opt-t">الكمية</div><div class="qty"><button data-q="1" aria-label="زيادة">+</button><span>${P.qty}</span><button data-q="-1" aria-label="نقصان">−</button></div></div>
        <div class="pd-act">
          <button class="btn" data-add>أضف للسلة</button>
          <button class="btn wa" data-buy>اطلب الآن عبر واتساب</button>
        </div>
      </div>
      <section class="reviews">
        <h3>تقييمات العملاء</h3>
        ${r.n ? `<div class="rev-sum"><div><div class="big">${r.avg.toFixed(1)}</div>${stars(r.avg)}<div class="muted">${r.n} تقييم</div></div><div class="dist">${dist}</div></div>` : '<p class="muted">لسا ما في تقييمات لهالقطعة، كن أول واحد يقيّمها.</p>'}
        ${u ? `<form class="rev-form" id="revForm">
            <strong>${mine ? 'عدّل تقييمك' : 'قيّم هالقطعة'}</strong>
            <div class="star-in" role="radiogroup" aria-label="عدد النجوم">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="${i <= P.star ? 'on' : ''}" data-star="${i}" aria-label="${i} نجوم">★</button>`).join('')}</div>
            <textarea id="revText" rows="3" placeholder="شو رأيك بالقطعة؟ المقاس، الخامة، التوصيل...">${mine ? esc(mine.text) : ''}</textarea>
            <button class="btn" type="submit">${mine ? 'حفظ التعديل' : 'نشر التقييم'}</button>
          </form>`
        : `<div class="rev-form"><span>سجّل دخولك عشان تقدر تقيّم.</span><button class="btn line" data-login>تسجيل الدخول</button></div>`}
        ${r.list.map(x => `<div class="rev"><div class="rev-h"><strong>${esc(x.name)}</strong><span class="muted">${new Date(x.date).toLocaleDateString('ar-EG')}</span></div>${stars(x.rating)}${x.text ? `<p>${esc(x.text)}</p>` : ''}</div>`).join('')}
      </section>
    </div>`;
  }
  function needOptions(p) {
    if ((p.colors || []).length && !P.color) return 'اختر اللون أولاً';
    if ((p.sizes || []).length && !P.size) return 'اختر المقاس أولاً';
    return '';
  }

  $('dlgProduct').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) { if (e.target === $('dlgProduct')) $('dlgProduct').close(); return; }
    const p = prod(P.id);
    if (t.dataset.color !== undefined) { P.color = t.dataset.color; if (!(p.images || []).length) P.img = 0; drawProduct(); }
    else if (t.dataset.size !== undefined) { P.size = t.dataset.size; drawProduct(); }
    else if (t.dataset.q) { P.qty = Math.max(1, Math.min(20, P.qty + Number(t.dataset.q))); drawProduct(); }
    else if (t.dataset.img !== undefined) { P.img = Number(t.dataset.img); drawProduct(); }
    else if (t.dataset.star) { P.star = Number(t.dataset.star); document.querySelectorAll('.star-in button').forEach(b => b.classList.toggle('on', Number(b.dataset.star) <= P.star)); }
    else if (t.hasAttribute('data-login')) openAuth('login', () => drawProduct());
    else if (t.hasAttribute('data-add') || t.hasAttribute('data-buy')) {
      const m = needOptions(p); if (m) return toast(m);
      if (t.hasAttribute('data-add')) { addToCart(p.id, P.size, P.color, P.qty); toast('انضافت للسلة'); $('dlgProduct').close(); }
      else { $('dlgProduct').close(); buyNow = [{ id: p.id, size: P.size, color: P.color, qty: P.qty }]; openCart(true); }
    }
  });
  $('dlgProduct').addEventListener('submit', e => {
    e.preventDefault(); const u = DB.currentUser(); if (!u) return;
    if (!P.star) return toast('اختر عدد النجوم');
    DB.addReview(P.id, u, P.star, $('revText').value.trim().slice(0, 1000));
    toast('شكراً، انحفظ تقييمك'); drawProduct(); renderGrid();
  });

  /* ---------- السلة والطلب ---------- */
  let buyNow = null; // طلب مباشر لقطعة وحدة بدون السلة
  function addToCart(id, size, color, qty) {
    const c = DB.cart(); const i = c.find(x => x.id === id && x.size === size && x.color === color);
    if (i) i.qty = Math.min(20, i.qty + qty); else c.push({ id, size, color, qty });
    DB.saveCart(c); updateBadges();
  }
  const items = () => (buyNow || DB.cart()).filter(i => prod(i.id));
  const total = () => items().reduce((s, i) => s + prod(i.id).price * i.qty, 0);

  function openCart(checkout) {
    if (!checkout) buyNow = null;
    drawCart(); showStep(checkout ? 2 : 1);
    const d = $('dlgCart'); if (!d.open) d.showModal();
  }
  function showStep(n) {
    $('cartStep1').hidden = n !== 1; $('cartStep2').hidden = n !== 2;
    $('cartTitle').textContent = n === 1 ? 'السلة' : buyNow ? 'اطلب الآن' : 'إتمام الطلب';
    $('coBack').hidden = !!buyNow;
    if (n === 2) { const u = DB.currentUser(); if (u && !$('coName').value) $('coName').value = u.name; updateWa(); }
  }
  function drawCart() {
    const list = DB.cart().filter(i => prod(i.id));
    $('cartItems').innerHTML = list.length ? list.map((i, k) => {
      const p = prod(i.id), col = (p.colors || []).find(c => c.name === i.color);
      return `<div class="ci"><div class="th">${pic(p, 0, col && col.hex)}</div>
        <div><h4>${esc(p.name)}</h4><small>${[i.size && 'المقاس: ' + esc(i.size), i.color && 'اللون: ' + esc(i.color)].filter(Boolean).join(' · ')}</small>
        <div class="qty" style="margin-top:6px"><button data-ci="${k}" data-d="1" aria-label="زيادة">+</button><span>${i.qty}</span><button data-ci="${k}" data-d="-1" aria-label="نقصان">−</button></div></div>
        <div style="text-align:end"><strong>${money(p.price * i.qty)}</strong><br><button class="rm" data-rm="${k}">إزالة</button></div></div>`;
    }).join('') : '<div class="empty"><p>السلة فاضية.</p><button class="btn" data-close>تابع التسوّق</button></div>';
    $('cartFoot').hidden = !list.length;
    $('cartTotal').textContent = money(total());
  }
  function waText() {
    const st = C.settings, L = [`طلب جديد من ${st.storeName}`, ''];
    items().forEach((i, k) => {
      const p = prod(i.id);
      L.push(`${k + 1}) ${p.name}`);
      if (i.size) L.push(`   المقاس: ${i.size}`);
      if (i.color) L.push(`   اللون: ${i.color}`);
      L.push(`   الكمية: ${i.qty} × ${money(p.price)} = ${money(p.price * i.qty)}`);
    });
    L.push('', `المجموع: ${money(total())}`, '', `الاسم: ${$('coName').value.trim()}`, `الهاتف: ${$('coPhone').value.trim()}`, `المدينة: ${$('coCity').value.trim()}`, `العنوان: ${$('coAddr').value.trim()}`);
    if ($('coNotes').value.trim()) L.push(`ملاحظات: ${$('coNotes').value.trim()}`);
    return L.join('\n');
  }
  function updateWa() {
    $('coTotal').textContent = money(total());
    $('coSend').href = `https://wa.me/${String(C.settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(waText())}`;
  }

  $('dlgCart').addEventListener('click', e => {
    if (e.target === $('dlgCart')) return $('dlgCart').close();
    const t = e.target.closest('button'); if (!t) return;
    const c = DB.cart();
    if (t.dataset.ci !== undefined) { const i = c.filter(x => prod(x.id))[t.dataset.ci]; i.qty = Math.max(1, Math.min(20, i.qty + Number(t.dataset.d))); DB.saveCart(c); drawCart(); updateBadges(); }
    else if (t.dataset.rm !== undefined) { const i = c.filter(x => prod(x.id))[t.dataset.rm]; DB.saveCart(c.filter(x => x !== i)); drawCart(); updateBadges(); }
  });
  $('toCheckout').onclick = () => showStep(2);
  $('coBack').onclick = () => showStep(1);
  $('cartStep2').addEventListener('input', updateWa);
  $('cartStep2').addEventListener('submit', e => e.preventDefault());
  $('coSend').addEventListener('click', e => {
    const f = $('cartStep2');
    if (!f.checkValidity()) { e.preventDefault(); f.reportValidity(); return; }
    updateWa();
    if (!buyNow) { DB.saveCart([]); updateBadges(); }
    setTimeout(() => { $('dlgCart').close(); f.reset(); buyNow = null; toast('تم تجهيز الطلب على واتساب، اضغط إرسال هناك'); }, 300);
  });

  /* ---------- تسجيل الدخول ---------- */
  let afterAuth = null;
  function openAuth(mode, cb) {
    afterAuth = cb || null;
    const u = DB.currentUser();
    if (u && mode !== 'login') {
      $('authTitle').textContent = 'حسابي';
      $('authBox').innerHTML = `<p>أهلاً <strong>${esc(u.name)}</strong></p><button class="btn line" id="goFav">المفضلة</button><button class="btn danger" id="doLogout">تسجيل الخروج</button>`;
    } else {
      const reg = mode === 'register';
      $('authTitle').textContent = reg ? 'حساب جديد' : 'تسجيل الدخول';
      $('authBox').innerHTML = `<form id="authForm" style="padding:0">
        ${reg ? '<label>الاسم<input id="auName" required autocomplete="name" maxlength="40"></label>' : ''}
        <label>الإيميل أو رقم الهاتف<input id="auLogin" required autocomplete="username" dir="ltr"></label>
        <label>كلمة المرور<input id="auPass" type="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
        <p class="muted" id="auErr" role="alert" style="margin:0;color:#c0392b"></p>
        <button class="btn full" type="submit">${reg ? 'إنشاء الحساب' : 'دخول'}</button>
        <button class="link" type="button" id="auSwitch">${reg ? 'عندك حساب؟ سجّل دخول' : 'ما عندك حساب؟ أنشئ حساب جديد'}</button>
      </form>`;
      $('auSwitch').onclick = () => openAuth(reg ? 'login' : 'register', afterAuth);
      $('authForm').onsubmit = async e => {
        e.preventDefault();
        try {
          const u = reg ? await DB.register($('auName').value, $('auLogin').value, $('auPass').value) : await DB.login($('auLogin').value, $('auPass').value);
          $('dlgAuth').close(); toast(`أهلاً ${u.name}`); renderChrome();
          if (afterAuth) afterAuth();
        } catch (err) { $('auErr').textContent = err.message; }
      };
    }
    const d = $('dlgAuth'); if (!d.open) d.showModal();
  }
  $('authBox').addEventListener('click', e => {
    if (e.target.id === 'doLogout') { DB.logout(); $('dlgAuth').close(); renderChrome(); toast('تم تسجيل الخروج'); }
    if (e.target.id === 'goFav') { $('dlgAuth').close(); location.hash = 'favorites'; }
  });

  /* ---------- الأحداث العامة ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open],[data-fav],[data-cat],[data-close]'); if (!t) return;
    if (t.dataset.open) openProduct(t.dataset.open);
    else if (t.dataset.fav) {
      let f = DB.favs(); const id = t.dataset.fav, on = !f.includes(id);
      f = on ? [...f, id] : f.filter(x => x !== id); DB.saveFavs(f);
      toast(on ? 'انضافت للمفضلة' : 'انشالت من المفضلة');
      renderGrid(); if (!$('favView').hidden) renderFavs(); updateBadges();
    }
    else if (t.dataset.cat !== undefined) { S.cat = t.dataset.cat; S.sale = false; $('fSale').checked = false; renderCats(); renderGrid(); (window.FX ? FX.to('#products') : $('products').scrollIntoView()); }
    else if (t.hasAttribute('data-close')) t.closest('dialog').close();
  });
  $('q').addEventListener('input', e => { S.q = e.target.value; if (location.hash) location.hash = ''; renderGrid(); });
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter') (window.FX ? FX.to('#products') : $('products').scrollIntoView()); });
  $('fSort').onchange = e => { S.sort = e.target.value; renderGrid(); };
  $('fSize').onchange = e => { S.size = e.target.value; renderGrid(); };
  $('fMax').oninput = e => { S.max = e.target.value; renderGrid(); };
  $('fSale').onchange = e => { S.sale = e.target.checked; renderGrid(); };
  const clear = () => { Object.assign(S, { cat: '', q: '', size: '', max: '', sale: false }); $('q').value = ''; $('fMax').value = ''; $('fSale').checked = false; renderCats(); renderGrid(); };
  $('fClear').onclick = clear; $('emptyClear').onclick = clear;
  $('heroSale').onclick = () => { S.sale = true; S.cat = ''; $('fSale').checked = true; renderCats(); renderGrid(); (window.FX ? FX.to('#products') : $('products').scrollIntoView()); };
  $('btnCart').onclick = () => openCart(false);
  $('btnUser').onclick = () => openAuth(DB.currentUser() ? 'account' : 'login');
  $('btnFav').onclick = () => { location.hash = 'favorites'; };
  $('dlgAuth').addEventListener('click', e => { if (e.target === $('dlgAuth')) $('dlgAuth').close(); });

  function route() {
    const h = location.hash.slice(1);
    if (h === 'favorites' || h === 'admin') document.querySelectorAll('dialog[open]').forEach(d => d.close());
    $('shop').hidden = h === 'favorites' || h === 'admin';
    $('favView').hidden = h !== 'favorites';
    $('adminView').hidden = h !== 'admin';
    if (h === 'favorites') renderFavs();
    if (h === 'admin' && window.ADMIN) ADMIN.show();
    if (h === 'favorites' || h === 'admin') scrollTo(0, 0);
  }
  addEventListener('hashchange', route);

  addEventListener('claude:export', e => e.detail.setRows('#grid', C.products.map(p => ({ 'المنتج': p.name, 'التصنيف': catName(p.cat), 'السعر': money(p.price), 'قبل الخصم': p.oldPrice ? money(p.oldPrice) : '', 'المقاسات': (p.sizes || []).join(', '), 'الألوان': (p.colors || []).map(c => c.name).join(', ') }))));

  refresh();
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', route); else setTimeout(route);
  return { refresh, esc, money, toast, pic, catName, rating };
})();

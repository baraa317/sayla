/*
  طبقة البيانات — كل القراءة والكتابة بتمر من هون.
  حالياً بتحفظ بمتصفح الزائر (localStorage). لما نربط Firebase لاحقاً بنبدّل هالدوال بس،
  وباقي الموقع بضل زي ما هو.
*/
window.DB = (() => {
  const K = { catalog: 'st_catalog', users: 'st_users', session: 'st_session', reviews: 'st_reviews', cart: 'st_cart', fav: 'st_fav' };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const clone = o => JSON.parse(JSON.stringify(o));

  async function hash(s) {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { let h = 5381; for (const ch of s) h = (h * 33 ^ ch.charCodeAt(0)) >>> 0; return 'x' + h; }
  }

  return {
    hash,
    /* الكتالوج: نسخة الأدمن المحلية (إذا عدّل) أو البيانات المنشورة */
    catalog() { return get(K.catalog, null) || clone(window.STORE_DATA); },
    hasLocalCatalog() { return !!get(K.catalog, null); },
    saveCatalog(c) { return set(K.catalog, c); },
    resetCatalog() { try { localStorage.removeItem(K.catalog); } catch (e) {} },

    /* الحسابات */
    async register(name, login, pass) {
      const users = get(K.users, []);
      login = login.trim().toLowerCase();
      if (users.some(u => u.login === login)) throw new Error('هذا الحساب مسجّل من قبل، سجّل دخول.');
      const u = { id: 'u' + Date.now(), name: name.trim(), login, pass: await hash(pass) };
      users.push(u); set(K.users, users); set(K.session, u.id);
      return { id: u.id, name: u.name };
    },
    async login(login, pass) {
      const u = get(K.users, []).find(u => u.login === login.trim().toLowerCase());
      if (!u || u.pass !== await hash(pass)) throw new Error('البيانات غير صحيحة.');
      set(K.session, u.id); return { id: u.id, name: u.name };
    },
    logout() { set(K.session, null); },
    currentUser() {
      const id = get(K.session, null); if (!id) return null;
      const u = get(K.users, []).find(u => u.id === id);
      return u ? { id: u.id, name: u.name } : null;
    },

    /* التقييمات */
    allReviews() { return get(K.reviews, {}); },
    reviews(pid) { return (get(K.reviews, {})[pid] || []).slice().sort((a, b) => b.date - a.date); },
    addReview(pid, user, rating, text) {
      const all = get(K.reviews, {}); const list = all[pid] || [];
      const i = list.findIndex(r => r.uid === user.id);
      const r = { uid: user.id, name: user.name, rating, text, date: Date.now() };
      if (i >= 0) list[i] = r; else list.push(r);
      all[pid] = list; set(K.reviews, all);
    },
    deleteReview(pid, uid, date) {
      const all = get(K.reviews, {});
      all[pid] = (all[pid] || []).filter(r => !(r.uid === uid && r.date === date));
      set(K.reviews, all);
    },

    /* السلة والمفضلة */
    cart() { return get(K.cart, []); },
    saveCart(c) { set(K.cart, c); },
    favs() { return get(K.fav, []); },
    saveFavs(f) { set(K.fav, f); }
  };
})();

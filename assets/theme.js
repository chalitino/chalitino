/* WicoTreats Label — theme.js (global) */
(() => {
  'use strict';
  const doc = document;
  const html = doc.documentElement;
  html.classList.remove('no-js');
  html.classList.add('js');

  const WT = window.WT || {};
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = (k, vars) => {
    let s = (WT.strings && WT.strings[k]) || k;
    if (vars) Object.keys(vars).forEach((v) => { s = s.split(`[${v}]`).join(vars[v]); });
    return s;
  };

  /* ---- helpers ---------------------------------------------------------- */
  const announce = (msg) => {
    const r = doc.getElementById('sr-announcer');
    if (!r) return;
    r.textContent = '';
    requestAnimationFrame(() => { r.textContent = msg; });
  };
  const toast = (msg, type = 'ok') => {
    const region = doc.getElementById('wt-toast');
    if (!region) return;
    const el = doc.createElement('div');
    el.className = `toast${type === 'error' ? ' toast--error' : ''}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span>${msg}</span><button class="toast__close" type="button" aria-label="${t('close')}">✕</button>`;
    region.appendChild(el);
    const remove = () => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; setTimeout(() => el.remove(), 200); };
    el.querySelector('button').addEventListener('click', remove);
    setTimeout(remove, 3800);
  };
  const money = (cents) => {
    const fmt = WT.money || '€{{amount_with_comma_separator}}';
    const n = (cents / 100);
    const comma = fmt.includes('comma_separator');
    const s = n.toLocaleString(comma ? 'nl-NL' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return fmt.replace(/\{\{\s*amount[^}]*\}\}/, s);
  };
  const fetchJSON = (url, opts = {}) => fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(opts.headers || {}) } }).then(async (r) => {
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.description || data.message || t('error')), { data });
    return data;
  });
  const parseHTML = (str) => new DOMParser().parseFromString(str, 'text/html');
  const swapSection = (id, htmlStr) => {
    const target = doc.getElementById(`shopify-section-${id}`) || doc.querySelector(`[data-section-id="${id}"]`);
    if (!target || !htmlStr) return;
    const fresh = parseHTML(htmlStr).getElementById(`shopify-section-${id}`) || parseHTML(htmlStr).body.firstElementChild;
    if (!fresh) return;
    const dialog = target.querySelector('dialog[open]');
    const openId = dialog ? dialog.id : null;
    target.innerHTML = fresh.innerHTML;
    if (openId) { const d = target.querySelector(`#${openId}`); if (d && !d.open) d.showModal(); }
  };
  WT.announce = announce; WT.toast = toast; WT.money = money; WT.fetchJSON = fetchJSON; WT.swapSection = swapSection; WT.t = t;
  window.WT = WT;

  /* ---- reveal on scroll ------------------------------------------------- */
  const revealIO = ('IntersectionObserver' in window && !reduce()) ? new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('is-inview'); revealIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }) : null;
  const observeReveal = (root = doc) => {
    root.querySelectorAll('[data-reveal]:not(.is-inview)').forEach((el) => {
      if (!revealIO) { el.classList.add('is-inview'); return; }
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { el.classList.add('is-inview'); return; }
      revealIO.observe(el);
    });
  };
  WT.observeReveal = observeReveal;
  observeReveal();
  new MutationObserver((muts) => {
    muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) observeReveal(n.parentNode || doc); }));
  }).observe(doc.body, { childList: true, subtree: true });
  if (window.Shopify && window.Shopify.designMode) {
    doc.addEventListener('shopify:section:load', (e) => observeReveal(e.target));
  }

  /* ---- scroll lock for dialogs ----------------------------------------- */
  let locks = 0;
  const lock = () => { if (++locks === 1) { doc.body.style.overflow = 'hidden'; doc.body.style.paddingRight = `${window.innerWidth - doc.documentElement.clientWidth}px`; } };
  const unlock = () => { if (--locks <= 0) { locks = 0; doc.body.style.overflow = ''; doc.body.style.paddingRight = ''; } };

  /* ---- <wt-drawer> : dialog-based drawer / modal ------------------------ */
  class WTDrawer extends HTMLElement {
    connectedCallback() {
      this.dialog = this.querySelector('dialog');
      if (!this.dialog) return;
      this.dialog.addEventListener('click', (e) => { if (e.target === this.dialog) this.close(); });
      this.dialog.addEventListener('close', () => { unlock(); this.dispatchEvent(new CustomEvent('wt:closed')); if (this.opener && this.opener.isConnected) this.opener.focus(); });
      this.dialog.addEventListener('cancel', (e) => { e.preventDefault(); this.close(); });
      this.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.close()));
    }
    open(opener) {
      if (!this.dialog || this.dialog.open) return;
      this.opener = opener || doc.activeElement;
      lock();
      this.dialog.showModal();
      this.dispatchEvent(new CustomEvent('wt:opened'));
      const f = this.dialog.querySelector('[autofocus], input:not([type=hidden]), button:not([data-close]), a[href]');
      requestAnimationFrame(() => { (f || this.dialog.querySelector('[data-close]') || this.dialog).focus({ preventScroll: true }); });
    }
    close() {
      if (!this.dialog || !this.dialog.open) return;
      if (reduce()) { this.dialog.close(); return; }
      this.dialog.classList.add('is-closing');
      const panel = this.dialog.querySelector('.drawer__panel, .modal__panel, .search-dialog__panel') || this.dialog;
      const done = () => { this.dialog.classList.remove('is-closing'); this.dialog.close(); };
      const dir = this.dialog.classList.contains('drawer--left') ? '-100%' : this.dialog.classList.contains('drawer--right') ? '100%' : null;
      panel.style.transition = 'transform 180ms var(--ease-drawer), opacity 180ms var(--ease-drawer)';
      if (dir) panel.style.transform = `translateX(${dir})`; else { panel.style.opacity = '0'; panel.style.transform = 'translateY(10px)'; }
      setTimeout(() => { panel.style.transition = ''; panel.style.transform = ''; panel.style.opacity = ''; done(); }, 190);
    }
    toggle(opener) { this.dialog && this.dialog.open ? this.close() : this.open(opener); }
  }
  customElements.define('wt-drawer', WTDrawer);
  doc.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (!btn) return;
    const target = doc.getElementById(btn.dataset.open);
    if (target && target.tagName === 'WT-DRAWER') { e.preventDefault(); target.open(btn); }
  });

  /* ---- header ----------------------------------------------------------- */
  class WTHeader extends HTMLElement {
    connectedCallback() {
      this.wrap = this.closest('.header-wrap') || this;
      this.lastY = window.scrollY; this.ticking = false;
      this.onScroll = this.onScroll.bind(this);
      window.addEventListener('scroll', this.onScroll, { passive: true });
      this.onScroll();
      this.setupNav();
      const ro = new ResizeObserver(() => { html.style.setProperty('--header-h', `${this.offsetHeight}px`); });
      ro.observe(this);
    }
    disconnectedCallback() { window.removeEventListener('scroll', this.onScroll); }
    onScroll() {
      if (this.ticking) return; this.ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        this.wrap.classList.toggle('is-scrolled', y > 8);
        const delta = y - this.lastY;
        if (y > 200 && delta > 6 && !this.querySelector('.nav__item.is-open')) this.wrap.classList.add('is-hidden');
        else if (delta < -4 || y < 200) this.wrap.classList.remove('is-hidden');
        this.lastY = y; this.ticking = false;
      });
    }
    setupNav() {
      const items = [...this.querySelectorAll('.nav__item--has-sub')];
      let closeTimer;
      const closeAll = (except) => items.forEach((i) => { if (i !== except) { i.classList.remove('is-open'); i.querySelector('.nav__link').setAttribute('aria-expanded', 'false'); } });
      items.forEach((item) => {
        const link = item.querySelector('.nav__link');
        const open = () => { clearTimeout(closeTimer); closeAll(item); item.classList.add('is-open'); link.setAttribute('aria-expanded', 'true'); };
        const close = () => { closeTimer = setTimeout(() => { item.classList.remove('is-open'); link.setAttribute('aria-expanded', 'false'); }, 120); };
        item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(); });
        item.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') close(); });
        link.addEventListener('click', (e) => {
          const isOpen = item.classList.contains('is-open');
          if (!isOpen || !(link.getAttribute('href') || '').length || link.getAttribute('href') === '#') { e.preventDefault(); isOpen ? close() : open(); }
        });
        item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) close(); });
        item.addEventListener('keydown', (e) => { if (e.key === 'Escape') { item.classList.remove('is-open'); link.setAttribute('aria-expanded', 'false'); link.focus(); } });
      });
      doc.addEventListener('click', (e) => { if (!this.contains(e.target)) closeAll(); });
    }
  }
  customElements.define('wt-header', WTHeader);

  /* ---- marquee ---------------------------------------------------------- */
  class WTMarquee extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('.marquee__track');
      this.toggle = this.querySelector('.marquee__toggle');
      if (!this.track) return;
      // duplicate until wide enough
      const base = [...this.track.children];
      let w = this.track.scrollWidth;
      const need = this.offsetWidth * 2;
      let guard = 0;
      while (w < need && guard++ < 10) { base.forEach((n) => this.track.appendChild(n.cloneNode(true))); w = this.track.scrollWidth; }
      base.forEach((n) => this.track.appendChild(n.cloneNode(true)));
      this.style.setProperty('--marquee-dur', `${Math.max(18, Math.round(this.track.scrollWidth / 90))}s`);
      const stored = sessionStorage.getItem('wt-marquee') !== 'paused' && !reduce();
      this.setPlay(stored);
      this.toggle && this.toggle.addEventListener('click', () => this.setPlay(this.dataset.play !== 'true', true));
    }
    setPlay(on, user) {
      this.dataset.play = on ? 'true' : 'false';
      if (this.toggle) {
        this.toggle.setAttribute('aria-pressed', on ? 'false' : 'true');
        this.toggle.setAttribute('aria-label', on ? t('pause') : t('play'));
        this.toggle.querySelector('[data-icon-pause]')?.toggleAttribute('hidden', !on);
        this.toggle.querySelector('[data-icon-play]')?.toggleAttribute('hidden', on);
      }
      if (user) sessionStorage.setItem('wt-marquee', on ? 'playing' : 'paused');
    }
  }
  customElements.define('wt-marquee', WTMarquee);

  /* ---- counter ---------------------------------------------------------- */
  class WTCounter extends HTMLElement {
    connectedCallback() {
      const target = parseFloat(this.dataset.to || this.textContent.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
      const prefix = this.dataset.prefix || ''; const suffix = this.dataset.suffix || '';
      const decimals = (this.dataset.to || '').includes('.') ? 1 : 0;
      const render = (v) => { this.textContent = `${prefix}${v.toLocaleString(WT.locale || 'nl', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}${suffix}`; };
      if (reduce() || !('IntersectionObserver' in window)) { render(target); return; }
      render(0);
      const io = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return; io.disconnect();
        const start = performance.now(); const dur = 1400;
        const step = (now) => { const p = Math.min(1, (now - start) / dur); const e = 1 - Math.pow(1 - p, 4); render(target * e); if (p < 1) requestAnimationFrame(step); else render(target); };
        requestAnimationFrame(step);
      }, { threshold: 0.4 });
      io.observe(this);
    }
  }
  customElements.define('wt-counter', WTCounter);

  /* ---- inview class on any element (process line) ----------------------- */
  class WTInview extends HTMLElement {
    connectedCallback() {
      if (!('IntersectionObserver' in window)) { this.classList.add('is-inview'); return; }
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { this.classList.add('is-inview'); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(this);
    }
  }
  customElements.define('wt-inview', WTInview);

  /* ---- label hero slideshow -------------------------------------------- */
  class WTLabelHero extends HTMLElement {
    connectedCallback() {
      this.slides = [...this.querySelectorAll('.label__slide')];
      this.dots = [...this.querySelectorAll('.label__dot')];
      this.toggleBtn = this.querySelector('.label__toggle');
      this.label = this.querySelector('.label');
      this.index = 0; this.timer = null;
      this.interval = parseInt(this.dataset.interval || '6000', 10);
      this.autoplay = this.dataset.autoplay === 'true' && this.slides.length > 1 && !reduce();
      this.show(0, true);
      this.dots.forEach((d, i) => d.addEventListener('click', () => { this.show(i); this.restart(); }));
      this.toggleBtn && this.toggleBtn.addEventListener('click', () => this.setPlay(!this.playing, true));
      this.querySelector('[data-prev]')?.addEventListener('click', () => { this.show(this.index - 1); this.restart(); });
      this.querySelector('[data-next]')?.addEventListener('click', () => { this.show(this.index + 1); this.restart(); });
      this.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { this.show(this.index + 1); this.restart(); } if (e.key === 'ArrowLeft') { this.show(this.index - 1); this.restart(); } });
      const stored = sessionStorage.getItem('wt-hero') === 'paused';
      this.setPlay(this.autoplay && !stored);
      doc.addEventListener('visibilitychange', () => { if (doc.hidden) this.stop(); else if (this.playing) this.start(); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; if (this.visible && this.playing) this.start(); else this.stop(); }, { threshold: 0.2 }).observe(this);
      }
      // parallax float
      if (!reduce()) {
        let tick = false;
        window.addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { const y = Math.min(window.scrollY, 600); this.style.setProperty('--float', `${y * -0.06}px`); tick = false; }); }, { passive: true });
      }
    }
    show(i, first) {
      if (!this.slides.length) return;
      this.index = (i + this.slides.length) % this.slides.length;
      this.slides.forEach((s, k) => { const on = k === this.index; s.setAttribute('aria-hidden', on ? 'false' : 'true'); s.querySelectorAll('a, button').forEach((f) => { f.tabIndex = on ? 0 : -1; }); });
      this.dots.forEach((d, k) => d.setAttribute('aria-current', k === this.index ? 'true' : 'false'));
      const color = this.slides[this.index].dataset.color;
      if (color && this.label) this.label.style.setProperty('--label', color);
      if (!first) announce(t('slideOf', { current: this.index + 1, total: this.slides.length }));
    }
    start() { this.stop(); if (this.slides.length < 2) return; this.timer = setInterval(() => this.show(this.index + 1), this.interval); }
    stop() { clearInterval(this.timer); this.timer = null; }
    restart() { if (this.playing) this.start(); }
    setPlay(on, user) {
      this.playing = on;
      if (on && this.visible !== false) this.start(); else this.stop();
      if (this.toggleBtn) {
        this.toggleBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
        this.toggleBtn.setAttribute('aria-label', on ? t('pause') : t('play'));
        this.toggleBtn.querySelector('[data-icon-pause]')?.toggleAttribute('hidden', !on);
        this.toggleBtn.querySelector('[data-icon-play]')?.toggleAttribute('hidden', on);
      }
      if (user) sessionStorage.setItem('wt-hero', on ? 'playing' : 'paused');
    }
  }
  customElements.define('wt-label-hero', WTLabelHero);

  /* ---- carousel --------------------------------------------------------- */
  class WTCarousel extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('.carousel__track');
      this.prev = this.querySelector('[data-prev]'); this.next = this.querySelector('[data-next]');
      if (!this.track) return;
      const step = () => { const first = this.track.firstElementChild; return first ? first.getBoundingClientRect().width + parseFloat(getComputedStyle(this.track).columnGap || 16) : this.track.clientWidth * 0.8; };
      this.prev && this.prev.addEventListener('click', () => this.track.scrollBy({ left: -step() * Math.max(1, Math.floor(this.track.clientWidth / step())), behavior: reduce() ? 'auto' : 'smooth' }));
      this.next && this.next.addEventListener('click', () => this.track.scrollBy({ left: step() * Math.max(1, Math.floor(this.track.clientWidth / step())), behavior: reduce() ? 'auto' : 'smooth' }));
      const update = () => {
        const max = this.track.scrollWidth - this.track.clientWidth - 2;
        this.prev && (this.prev.disabled = this.track.scrollLeft <= 2);
        this.next && (this.next.disabled = this.track.scrollLeft >= max);
      };
      this.track.addEventListener('scroll', update, { passive: true });
      new ResizeObserver(update).observe(this.track);
      update();
    }
  }
  customElements.define('wt-carousel', WTCarousel);

  /* ---- quantity --------------------------------------------------------- */
  class WTQuantity extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input');
      if (!this.input) return;
      this.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        e.preventDefault();
        const min = parseInt(this.input.min || '1', 10); const max = this.input.max ? parseInt(this.input.max, 10) : Infinity; const step = parseInt(this.input.step || '1', 10);
        let v = parseInt(this.input.value || '1', 10) || min;
        if (b.hasAttribute('data-qty-minus')) v -= step;
        if (b.hasAttribute('data-qty-plus')) v += step;
        if (b.hasAttribute('data-qty-set')) v = parseInt(b.dataset.qtySet, 10) || v;
        v = Math.max(min, Math.min(max, v));
        this.input.value = v;
        this.input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      this.input.addEventListener('change', () => { const min = parseInt(this.input.min || '1', 10); if (!this.input.value || parseInt(this.input.value, 10) < min) this.input.value = min; });
    }
  }
  customElements.define('wt-quantity', WTQuantity);

  /* ---- cart ------------------------------------------------------------- */
  const sectionsToRender = () => {
    const ids = ['cart-drawer', 'header'];
    const page = doc.querySelector('[data-section-type="main-cart"]');
    if (page) ids.push(page.dataset.sectionId || page.id.replace('shopify-section-', ''));
    return ids;
  };
  const renderCart = (data) => {
    if (data && data.sections) {
      Object.keys(data.sections).forEach((id) => {
        if (id === 'header') {
          const fresh = parseHTML(data.sections[id]);
          const newCount = fresh.querySelector('[data-cart-count]');
          doc.querySelectorAll('[data-cart-count]').forEach((c) => {
            if (newCount) { c.textContent = newCount.textContent; c.dataset.count = newCount.dataset.count; }
            c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump');
          });
          return;
        }
        swapSection(id, data.sections[id]);
      });
    }
    doc.dispatchEvent(new CustomEvent('wt:cart', { detail: data }));
  };
  WT.renderCart = renderCart;

  class WTCart extends HTMLElement {
    connectedCallback() {
      this.addEventListener('change', (e) => {
        const input = e.target.closest('[data-line-qty]'); if (!input) return;
        this.change(input.dataset.lineKey || input.dataset.line, parseInt(input.value, 10), input.closest('.cart-line'));
      });
      this.addEventListener('click', (e) => {
        const rm = e.target.closest('[data-line-remove]'); if (!rm) return;
        e.preventDefault(); this.change(rm.dataset.lineKey, 0, rm.closest('.cart-line'));
      });
      const note = this.querySelector('[data-cart-note]');
      if (note) { let tm; note.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => fetchJSON(WT.routes.cartUpdate, { method: 'POST', body: JSON.stringify({ note: note.value }) }).catch(() => {}), 500); }); }
    }
    async change(key, quantity, line) {
      if (!key) return;
      line && line.setAttribute('aria-busy', 'true');
      try {
        const data = await fetchJSON(WT.routes.cartChange, { method: 'POST', body: JSON.stringify({ id: key, quantity, sections: sectionsToRender(), sections_url: window.location.pathname }) });
        renderCart(data);
        announce(t('itemsOther', { count: data.item_count }));
      } catch (err) {
        line && line.removeAttribute('aria-busy');
        const e = line && line.querySelector('[data-line-error]');
        if (e) { e.textContent = err.message; e.hidden = false; } else toast(err.message, 'error');
      }
    }
  }
  customElements.define('wt-cart', WTCart);

  /* ---- product form (add to cart) -------------------------------------- */
  class WTProductForm extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      this.btn = this.querySelector('[data-add]');
      if (!this.form || !this.btn) return;
      this.form.addEventListener('submit', (e) => { e.preventDefault(); this.submit(); });
    }
    async submit() {
      if (this.btn.disabled || this.btn.getAttribute('aria-disabled') === 'true') return;
      const fd = new FormData(this.form);
      fd.append('sections', sectionsToRender().join(','));
      fd.append('sections_url', window.location.pathname);
      this.btn.classList.add('btn--loading'); this.btn.setAttribute('aria-busy', 'true');
      const err = this.querySelector('[data-form-error]');
      if (err) err.hidden = true;
      try {
        const res = await fetch(WT.routes.cartAdd, { method: 'POST', body: fd, headers: { Accept: 'application/javascript', 'X-Requested-With': 'XMLHttpRequest' } });
        const data = await res.json();
        if (!res.ok || data.status) throw new Error(data.description || data.message || t('cartError'));
        renderCart(data);
        this.done();
        announce(t('cartAdded'));
        const drawer = doc.getElementById('CartDrawer');
        if (WT.cartType === 'drawer' && drawer && !this.hasAttribute('data-no-drawer')) { drawer.open(this.btn); }
        else if (WT.cartType === 'page' && !this.hasAttribute('data-stay')) { window.location.href = WT.routes.cart; }
        else toast(t('cartAdded'));
      } catch (e) {
        if (err) { err.textContent = e.message; err.hidden = false; } else toast(e.message, 'error');
      } finally {
        this.btn.classList.remove('btn--loading'); this.btn.removeAttribute('aria-busy');
      }
    }
    done() {
      const label = this.btn.querySelector('[data-add-label]');
      const add = this.btn.querySelector('[data-icon-add]'); const ok = this.btn.querySelector('[data-icon-done]');
      this.btn.classList.add('is-added');
      if (label) { this.prevLabel = label.textContent; label.textContent = t('added'); }
      if (add && ok) { add.hidden = true; ok.hidden = false; }
      clearTimeout(this.resetTimer);
      this.resetTimer = setTimeout(() => { this.btn.classList.remove('is-added'); if (label) label.textContent = this.prevLabel; if (add && ok) { add.hidden = false; ok.hidden = true; } }, 1800);
    }
  }
  customElements.define('wt-product-form', WTProductForm);

  /* ---- predictive search ---------------------------------------------- */
  class WTPredictiveSearch extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input[type="search"]');
      this.results = this.querySelector('[data-results]');
      this.status = this.querySelector('[data-status]');
      if (!this.input || !this.results) return;
      let tm; this.ctrl = null;
      this.input.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => this.search(this.input.value.trim()), 220); });
      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); this.results.querySelector('a')?.focus(); }
      });
      this.results.addEventListener('keydown', (e) => {
        const links = [...this.results.querySelectorAll('a')]; const i = links.indexOf(doc.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0])?.focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); (links[i - 1] || this.input).focus(); }
      });
    }
    async search(q) {
      if (this.ctrl) this.ctrl.abort();
      if (q.length < 2) { this.results.innerHTML = ''; this.results.hidden = true; return; }
      this.ctrl = new AbortController();
      const url = `${WT.routes.predictive}?q=${encodeURIComponent(q)}&resources[type]=product,collection,page,query&resources[limit]=8&resources[limit_scope]=each&section_id=predictive-search`;
      try {
        const res = await fetch(url, { signal: this.ctrl.signal });
        const text = await res.text();
        const d = parseHTML(text);
        const inner = d.querySelector('#shopify-section-predictive-search') || d.body;
        this.results.innerHTML = inner.innerHTML;
        this.results.hidden = false;
        const n = this.results.querySelectorAll('[data-result]').length;
        announce(n === 1 ? t('resultsOne', { count: n }) : t('resultsOther', { count: n }));
      } catch (e) { if (e.name !== 'AbortError') this.results.innerHTML = ''; }
    }
  }
  customElements.define('wt-predictive-search', WTPredictiveSearch);

  /* ---- localization form ----------------------------------------------- */
  class WTLocalization extends HTMLElement {
    connectedCallback() {
      this.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => {
        const hidden = this.querySelector(`input[name="${s.dataset.name}"]`);
        if (hidden) hidden.value = s.value;
        this.querySelector('form').submit();
      }));
    }
  }
  customElements.define('wt-localization', WTLocalization);

  /* ---- copy to clipboard (sku, codes) ---------------------------------- */
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copy).then(() => toast(t('copied')));
  });

  /* ---- external links & details animation ----------------------------- */
  doc.addEventListener('click', (e) => {
    const s = e.target.closest('summary'); if (!s || reduce()) return;
    const d = s.parentElement; const body = s.nextElementSibling; if (!body || !d) return;
    if (d.open) {
      e.preventDefault();
      body.style.overflow = 'hidden'; body.style.height = `${body.scrollHeight}px`;
      requestAnimationFrame(() => { body.style.transition = 'height 180ms var(--ease-ui), opacity 160ms var(--ease-ui)'; body.style.height = '0px'; body.style.opacity = '0'; });
      setTimeout(() => { d.open = false; body.style.cssText = ''; }, 190);
    } else {
      requestAnimationFrame(() => {
        body.style.overflow = 'hidden'; body.style.height = '0px'; body.style.opacity = '0';
        const h = body.scrollHeight;
        requestAnimationFrame(() => { body.style.transition = 'height 320ms var(--ease-ui), opacity 300ms var(--ease-ui)'; body.style.height = `${h}px`; body.style.opacity = '1'; });
        setTimeout(() => { body.style.cssText = ''; }, 340);
      });
    }
  });

  /* ---- Shopify editor events ------------------------------------------ */
  if (window.Shopify && window.Shopify.designMode) {
    doc.addEventListener('shopify:section:select', (e) => { const d = e.target.querySelector('wt-drawer'); if (d) d.open(); });
    doc.addEventListener('shopify:section:deselect', (e) => { const d = e.target.querySelector('wt-drawer'); if (d) d.close(); });
  }
})();

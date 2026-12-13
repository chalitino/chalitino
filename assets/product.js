/* WicoTreats Label — product.js */
(() => {
  'use strict';
  const WT = window.WT || {};
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = (k, v) => (WT.t ? WT.t(k, v) : k);

  /* ---- variant picker --------------------------------------------------- */
  class WTVariantPicker extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.section;
      this.url = this.dataset.url;
      this.addEventListener('change', (e) => { if (e.target.matches('input[type=radio], select')) this.onChange(); });
    }
    selected() {
      return [...this.querySelectorAll('fieldset')].map((f) => { const r = f.querySelector('input:checked'); const s = f.querySelector('select'); return r ? r.value : s ? s.value : null; });
    }
    variants() {
      try { return JSON.parse(this.querySelector('[data-variants]').textContent); } catch (e) { return []; }
    }
    onChange() {
      const opts = this.selected();
      const v = this.variants().find((x) => x.options.every((o, i) => o === opts[i]));
      this.update(v);
    }
    async update(variant) {
      const section = document.getElementById(`shopify-section-${this.sectionId}`) || document;
      const idInput = section.querySelector('input[name="id"]');
      const btn = section.querySelector('[data-add]');
      const label = btn && btn.querySelector('[data-add-label]');
      if (!variant) {
        if (btn) { btn.setAttribute('aria-disabled', 'true'); label && (label.textContent = t('unavailable')); }
        return;
      }
      if (idInput) { idInput.value = variant.id; idInput.dispatchEvent(new Event('change', { bubbles: true })); }
      const url = new URL(window.location); url.searchParams.set('variant', variant.id); history.replaceState({}, '', url);
      if (variant.featured_media && window.WTGallery) window.WTGallery.go(variant.featured_media.id);
      // fetch rendered section for price/sku/availability
      try {
        const res = await fetch(`${this.url}?variant=${variant.id}&section_id=${this.sectionId}`);
        const html = new DOMParser().parseFromString(await res.text(), 'text/html');
        ['[data-price-wrap]', '[data-sku]', '[data-stock]', '[data-buy]', '[data-sticky-price]', '[data-carton]'].forEach((sel) => {
          const n = html.querySelector(sel); const o = section.querySelector(sel);
          if (n && o) { o.innerHTML = n.innerHTML; o.className = n.className; }
        });
        const nBtn = html.querySelector('[data-add]');
        if (btn && nBtn) { btn.toggleAttribute('disabled', nBtn.hasAttribute('disabled')); btn.setAttribute('aria-disabled', nBtn.getAttribute('aria-disabled') || 'false'); if (label) label.textContent = nBtn.querySelector('[data-add-label]')?.textContent || label.textContent; }
        document.dispatchEvent(new CustomEvent('wt:variant', { detail: variant }));
      } catch (e) { /* silent */ }
    }
  }
  customElements.define('wt-variant-picker', WTVariantPicker);

  /* ---- gallery ---------------------------------------------------------- */
  class WTGallery extends HTMLElement {
    connectedCallback() {
      this.stage = this.querySelector('.gallery__stage');
      this.slides = [...this.querySelectorAll('.gallery__slide')];
      this.thumbs = [...this.querySelectorAll('.gallery__thumb')];
      this.dots = [...this.querySelectorAll('.gallery__dots button')];
      this.index = 0;
      window.WTGallery = this;
      this.thumbs.forEach((th, i) => th.addEventListener('click', () => this.show(i)));
      this.dots.forEach((d, i) => d.addEventListener('click', () => this.show(i)));
      this.thumbs.length && this.querySelector('.gallery__thumbs').addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); this.show(this.index + 1); this.thumbs[this.index].focus(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.show(this.index - 1); this.thumbs[this.index].focus(); }
      });
      if (this.stage) {
        let tm;
        this.stage.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => { const i = Math.round(this.stage.scrollLeft / this.stage.clientWidth); if (i !== this.index) this.mark(i); }, 80); }, { passive: true });
      }
      // zoom
      this.querySelectorAll('[data-zoom]').forEach((z) => z.addEventListener('click', () => this.zoom(z.dataset.zoom || this.slides[this.index]?.querySelector('img')?.dataset.full)));
      this.slides.forEach((s) => { const img = s.querySelector('img[data-full]'); if (img) img.addEventListener('click', () => this.zoom(img.dataset.full)); });
      // pause videos when slide hidden
      this.mark(0);
    }
    mark(i) {
      this.index = (i + this.slides.length) % this.slides.length;
      this.thumbs.forEach((th, k) => { th.setAttribute('aria-selected', k === this.index ? 'true' : 'false'); th.tabIndex = k === this.index ? 0 : -1; });
      this.dots.forEach((d, k) => d.setAttribute('aria-current', k === this.index ? 'true' : 'false'));
      this.slides.forEach((s, k) => { if (k !== this.index) s.querySelectorAll('video').forEach((v) => v.pause()); });
      const th = this.thumbs[this.index];
      if (th) { const strip = th.parentElement, sr = strip.getBoundingClientRect(), tr = th.getBoundingClientRect(); strip.scrollTo({ left: strip.scrollLeft + (tr.left - sr.left) - (sr.width - tr.width) / 2, behavior: reduce() ? 'auto' : 'smooth' }); }
    }
    show(i) {
      this.mark(i);
      if (this.stage) this.stage.scrollTo({ left: this.stage.clientWidth * this.index, behavior: reduce() ? 'auto' : 'smooth' });
    }
    go(mediaId) {
      const i = this.slides.findIndex((s) => s.dataset.mediaId == mediaId);
      if (i > -1) this.show(i);
    }
    zoom(src) {
      if (!src) return;
      const dlg = document.getElementById('ZoomDialog');
      if (!dlg) return;
      const img = dlg.querySelector('img');
      img.src = src; img.alt = this.slides[this.index]?.querySelector('img')?.alt || '';
      dlg.open();
    }
  }
  customElements.define('wt-gallery', WTGallery);

  /* ---- sticky buy bar --------------------------------------------------- */
  class WTStickyBar extends HTMLElement {
    connectedCallback() {
      const target = document.querySelector(this.dataset.watch || '.buy');
      if (!target || !('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver((es) => { const e = es[0]; this.classList.toggle('is-visible', !e.isIntersecting && e.boundingClientRect.top < 0); }, { threshold: 0 });
      io.observe(target);
      this.querySelector('[data-scroll-to]')?.addEventListener('click', () => target.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' }));
    }
  }
  customElements.define('wt-sticky-bar', WTStickyBar);

  /* ---- product recommendations ---------------------------------------- */
  class WTRecommendations extends HTMLElement {
    connectedCallback() {
      if (!('IntersectionObserver' in window)) { this.load(); return; }
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); this.load(); } }, { rootMargin: '400px' });
      io.observe(this);
    }
    async load() {
      try {
        const res = await fetch(this.dataset.url);
        const html = new DOMParser().parseFromString(await res.text(), 'text/html');
        const inner = html.querySelector('wt-recommendations');
        if (inner && inner.innerHTML.trim()) { this.innerHTML = inner.innerHTML; this.classList.add('is-loaded'); WT.observeReveal && WT.observeReveal(this); }
        else this.closest('.shopify-section')?.remove();
      } catch (e) { /* silent */ }
    }
  }
  customElements.define('wt-recommendations', WTRecommendations);
})();

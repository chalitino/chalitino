/* WicoTreats Label — collection.js (facets, sort, grid) */
(() => {
  'use strict';
  const WT = window.WT || {};
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class WTFacets extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.section;
      this.forms = [...this.querySelectorAll('form[data-facets-form]')];
      this.bar = document.querySelector('.loading-bar') || this.makeBar();
      this.debounce = null;
      this.forms.forEach((f) => {
        f.addEventListener('input', (e) => {
          if (e.target.type === 'number' || e.target.type === 'text') { clearTimeout(this.debounce); this.debounce = setTimeout(() => this.submit(f), 600); return; }
          this.submit(f);
        });
        f.addEventListener('submit', (e) => { e.preventDefault(); this.submit(f); });
      });
      this.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-facet-link]'); if (!a) return;
        e.preventDefault(); this.load(a.href, true);
      });
      window.addEventListener('popstate', (e) => { if (e.state && e.state.wtFacets) this.load(window.location.href, false); });
    }
    makeBar() { const b = document.createElement('div'); b.className = 'loading-bar'; document.body.appendChild(b); return b; }
    submit(form) {
      const params = new URLSearchParams(new FormData(form));
      // merge other forms' sort etc.
      this.forms.forEach((f) => { if (f !== form) new FormData(f).forEach((v, k) => { if (!params.has(k) && v !== '') params.append(k, v); }); });
      [...params.keys()].forEach((k) => { if (params.get(k) === '' ) params.delete(k); });
      params.delete('page');
      const url = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`;
      this.load(url, true);
    }
    async load(url, push) {
      const wrap = document.querySelector('[data-collection-grid]');
      wrap && wrap.setAttribute('aria-busy', 'true');
      this.bar.classList.remove('is-done'); this.bar.classList.add('is-active');
      if (this.ctrl) this.ctrl.abort(); this.ctrl = new AbortController();
      try {
        const u = new URL(url, window.location.origin); u.searchParams.set('section_id', this.sectionId);
        const res = await fetch(u, { signal: this.ctrl.signal });
        const html = new DOMParser().parseFromString(await res.text(), 'text/html');
        const apply = () => {
          ['[data-collection-grid]', '[data-active-facets]', '[data-count]', '[data-facets-desktop]', '[data-facets-mobile]', '[data-pagination]', '[data-count-mobile]'].forEach((sel) => {
            const n = html.querySelector(sel); const o = document.querySelector(sel);
            if (n && o) {
              if (sel.includes('facets')) {
                // preserve open state of details
                const open = [...o.querySelectorAll('details[open]')].map((d) => d.dataset.index);
                o.innerHTML = n.innerHTML;
                o.querySelectorAll('details').forEach((d) => { d.open = open.includes(d.dataset.index); });
              } else o.innerHTML = n.innerHTML;
            }
          });
          wrap && wrap.removeAttribute('aria-busy');
          WT.observeReveal && WT.observeReveal(document);
        };
        if (document.startViewTransition && !reduce()) document.startViewTransition(apply); else apply();
        if (push) history.pushState({ wtFacets: true }, '', url);
        const count = document.querySelector('[data-count]');
        if (count && WT.announce) WT.announce(count.textContent.trim());
        const grid = document.querySelector('[data-collection-grid]');
        if (grid && grid.getBoundingClientRect().top < 0) grid.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
      } catch (e) {
        if (e.name !== 'AbortError') { wrap && wrap.removeAttribute('aria-busy'); }
      } finally {
        this.bar.classList.add('is-done'); setTimeout(() => this.bar.classList.remove('is-active', 'is-done'), 400);
      }
    }
  }
  customElements.define('wt-facets', WTFacets);

  /* grid density toggle */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    const grid = document.querySelector('[data-collection-grid] .product-grid'); if (!grid) return;
    grid.classList.remove('product-grid--3', 'product-grid--5');
    if (b.dataset.view !== '4') grid.classList.add(`product-grid--${b.dataset.view}`);
    b.parentElement.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    localStorage.setItem('wt-grid', b.dataset.view);
  });
  const stored = localStorage.getItem('wt-grid');
  if (stored) document.querySelector(`[data-view="${stored}"]`)?.click();
})();

/* ================================================================
   NAU HCC27 - Shared JS
   ================================================================ */

(function () {
  'use strict';

  /* Nav scroll effect */
  const nav = document.querySelector('nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Active nav link */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href').split('/').pop();
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealEls.forEach(el => observer.observe(el));
  }

  /* Hero stagger on load */
  const heroEls = document.querySelectorAll('.hero-anim');
  heroEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    setTimeout(() => {
      el.style.transition = 'opacity 0.9s cubic-bezier(0.22,1,0.36,1), transform 0.9s cubic-bezier(0.22,1,0.36,1)';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 120 + i * 110);
  });

  /* Dynamic year */
  document.querySelectorAll('.current-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  /* Home cards navigate */
  document.querySelectorAll('[data-href]').forEach(el => {
    if (el.classList.contains('doc-card')) return; // document cards are gated by admin.js
    el.addEventListener('click', () => {
      window.location.href = el.dataset.href;
    });
  });

  /* ----------------------------------------------------------------
     Tabs (Gallery and Documents pages)

     Markup:  <div data-tabs> <button data-tab-btn="name">...</button> </div>
              <div data-tab-panel="name">...</div>

     - The first tab is open by default.
     - The URL hash picks a tab (documents.html#individual), or any element
       inside a tab (documents.html#individual-ben-krotonsky opens the
       Individual tab and scrolls to that person).
     - Other scripts can listen for the 'hcc:tab' event on document.
     ---------------------------------------------------------------- */
  (function initTabs() {
    const bar = document.querySelector('[data-tabs]');
    if (!bar) return;
    const btns = Array.prototype.slice.call(bar.querySelectorAll('[data-tab-btn]'));
    const panels = Array.prototype.slice.call(document.querySelectorAll('[data-tab-panel]'));
    const names = btns.map(b => b.getAttribute('data-tab-btn'));
    if (!names.length) return;

    function activate(name, writeHash) {
      if (names.indexOf(name) === -1) return;
      btns.forEach(b => {
        const on = b.getAttribute('data-tab-btn') === name;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      panels.forEach(p => { p.hidden = p.getAttribute('data-tab-panel') !== name; });
      if (writeHash && window.history && history.replaceState) {
        history.replaceState(null, '', '#' + name);
      }
      document.dispatchEvent(new CustomEvent('hcc:tab', { detail: { name: name } }));
    }

    /* Opens the tab the URL hash points at. Returns true if it found one. */
    function fromHash(scrollToTarget) {
      let id = '';
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { id = ''; }
      if (!id) return false;
      if (names.indexOf(id) !== -1) { activate(id, false); return true; }
      const el = document.getElementById(id);
      const panel = el && el.closest('[data-tab-panel]');
      if (!panel) return false;
      activate(panel.getAttribute('data-tab-panel'), false);
      if (scrollToTarget) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }

    btns.forEach((b, i) => {
      b.addEventListener('click', () => activate(b.getAttribute('data-tab-btn'), true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
        next.focus();
        activate(next.getAttribute('data-tab-btn'), true);
      });
    });

    activate(names[0], false);       // default: first tab
    fromHash(false);                  // hash may already name a tab
    /* Content built by other scripts (documents) only exists after the page
       finishes loading, so look at the hash again then and scroll to it. */
    document.addEventListener('hcc:rendered', () => fromHash(true));
    window.addEventListener('load', () => fromHash(true));
    window.addEventListener('hashchange', () => fromHash(true));
  })();

  /* Image placeholders
     Every <img> on the site points at a placeholder path (images/...).
     If a file isn't found we first try the same name with the other common
     image extensions (so dropping in a .png or .jpeg instead of a .jpg just
     works), and only then show a labeled placeholder that names the exact
     file to add. */
  const ALT_EXTS = ['jpg', 'jpeg', 'png', 'webp'];
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function placeholderFor(src) {
    const label = String(src || 'image').split('/').slice(-3).join('/');
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="800" height="600" fill="#e8edf5"/>' +
      '<path d="M0 430 L170 270 L300 370 L460 210 L800 440 L800 600 L0 600Z" fill="#c7d1e0"/>' +
      '<circle cx="610" cy="170" r="46" fill="#ffc72c" opacity=".85"/>' +
      '<text x="400" y="340" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="24" fill="#5b6b82">' + esc(label) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function swapIfBroken(img) {
    if (img.dataset.placeholder) return;
    const src = img.getAttribute('src') || '';
    const m = src.match(/^(.*)\.(jpe?g|png|webp)$/i);
    if (m) {
      const tried = img.dataset.tried ? img.dataset.tried.split(',') : [m[2]];
      const next = ALT_EXTS.filter(x => tried.indexOf(x) === -1)[0];
      if (next) {
        tried.push(next);
        img.dataset.tried = tried.join(',');
        if (!img.dataset.missingSrc) img.dataset.missingSrc = src;
        img.src = m[1] + '.' + next;
        return;
      }
    }
    img.dataset.placeholder = '1';
    img.dataset.missingSrc = img.dataset.missingSrc || src;
    img.src = placeholderFor(img.dataset.missingSrc);
  }
  document.querySelectorAll('img').forEach(img => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) swapIfBroken(img);
    img.addEventListener('error', () => swapIfBroken(img));
  });

})();

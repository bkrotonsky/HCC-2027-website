/* ================================================================
   GALLERY.JS - Capstone + Competition tabs

   The Gallery page has two tabs. Their open/close behaviour lives in
   main.js; this file only builds the content of each tab.

   ----------------------------------------------------------------
   COMPETITION TAB  (article-style posts, newest first)
   TO PUBLISH A NEW POST: add an object to the POSTS list below.
     date    : 'YYYY-MM-DD'
     title   : headline
     excerpt : a short paragraph
     cover   : path to the cover image (drop the file in images/gallery/)
     alt     : short description of the image
     link    : (optional) URL for a "Read more" link
   Posts sort themselves newest first and group by month.

   ----------------------------------------------------------------
   CAPSTONE TAB  (class deliverables: two photos + a PDF each)
   The items show in the order they are listed in CAPSTONE below.
   You normally do NOT edit this list. To fill in an item, just put
   files at the paths shown here (same names, replacing what is there):
     PDF    : capstone-pdfs/<name>.pdf
     photos : images/capstone/<name>-1.jpg  and  <name>-2.jpg
   (.jpeg, .png and .webp photos work too, same name.)
   To ADD another item, copy one block and change the names.
     title   : heading
     excerpt : one or two sentences
     pdf     : path to the PDF
     images  : the two photo paths

   Load this script BEFORE main.js so the scroll reveal picks up the posts.
   ================================================================ */
(function () {
  'use strict';

  var CAPSTONE = [
    {
      title: 'AutoCAD - New Croton Reservoir Dam',
      excerpt: 'AutoCAD drawings of the New Croton Reservoir Dam. Open the PDF for the full drawing set.',
      pdf: 'capstone-pdfs/autocad-new-croton-reservoir-dam.pdf',
      images: [
        'images/capstone/autocad-new-croton-reservoir-dam-1.jpg',
        'images/capstone/autocad-new-croton-reservoir-dam-2.jpg'
      ]
    },
    {
      title: 'Prototype 1 - Hydropower Workshop',
      excerpt: 'Our first prototype, built for the Hydropower Workshop. Open the PDF for the full write-up.',
      pdf: 'capstone-pdfs/prototype-1-hydropower-workshop.pdf',
      images: [
        'images/capstone/prototype-1-hydropower-workshop-1.jpg',
        'images/capstone/prototype-1-hydropower-workshop-2.jpg'
      ]
    },
    {
      title: 'Prototype 1 - Fish Passage Workshop',
      excerpt: 'Our first prototype, built for the Fish Passage Workshop. Open the PDF for the full write-up.',
      pdf: 'capstone-pdfs/prototype-1-fish-passage-workshop.pdf',
      images: [
        'images/capstone/prototype-1-fish-passage-workshop-1.jpg',
        'images/capstone/prototype-1-fish-passage-workshop-2.jpg'
      ]
    }
  ];

  var POSTS = [
    {
      date: '2026-10-24',
      title: 'Kickoff at NLR',
      excerpt: 'Placeholder excerpt. Summarize this activity in a few sentences: what the team did, who was involved, and what comes next.',
      cover: 'images/gallery/nlr-kickoff.jpeg',
      alt: 'The HCC27 team at the NLR kickoff'
    },
    {
      date: '2026-10-19',
      title: 'Ponderosa High School Outreach',
      excerpt: 'Placeholder excerpt. Summarize this activity in a few sentences: what the team did, who was involved, and what comes next.',
      cover: 'images/gallery/ponderosa-outreach.jpg',
      alt: 'Team at Ponderosa High School for a hydropower outreach activity'
    },
    {
      date: '2026-09-22',
      title: 'Power Your Future Career Expo (ASU)',
      excerpt: 'Placeholder excerpt. Summarize this activity in a few sentences: what the team did, who was involved, and what comes next.',
      cover: 'images/gallery/asu-career-expo.jpeg',
      alt: 'The HCC27 team at the Power Your Future Career Expo at ASU'
    }
  ];

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function parts(d) { var p = String(d).split('-'); return { y: +p[0], m: +p[1] - 1, d: +(p[2] || 1) }; }
  function pretty(d) { var p = parts(d); return MONTHS[p.m] + ' ' + p.d + ', ' + p.y; }

  /* ---------- Capstone tab ---------- */
  var PDF_ICON = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>';
  var capFeed = document.getElementById('capstone-feed');
  if (capFeed) {
    capFeed.innerHTML = CAPSTONE.map(function (item, i) {
      var pics = (item.images || []).map(function (src, j) {
        return '<figure class="cap-photo"><img src="' + esc(src) + '" alt="' + esc(item.title + ' - photo ' + (j + 1)) + '" /></figure>';
      }).join('');
      return '<article class="cap-item reveal">' +
        '<div class="cap-head">' +
        '<div class="cap-text">' +
        '<span class="cap-num">' + ('0' + (i + 1)).slice(-2) + '</span>' +
        '<h2>' + esc(item.title) + '</h2>' +
        '<p>' + esc(item.excerpt) + '</p>' +
        '</div>' +
        '<a class="btn btn-gold cap-pdf" href="' + esc(item.pdf) + '" target="_blank" rel="noopener">View PDF ' + PDF_ICON + '</a>' +
        '</div>' +
        '<div class="cap-photos">' + pics + '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- Competition tab ---------- */
  var feed = document.getElementById('gallery-feed');
  if (!feed) return;

  /* build */
  var posts = POSTS.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  if (!posts.length) {
    feed.innerHTML = '<p class="gallery-empty">No posts yet. Check back soon.</p>';
    return;
  }

  var groups = [], byKey = {};
  posts.forEach(function (post) {
    var key = post.date.slice(0, 7);
    if (!byKey[key]) { byKey[key] = { key: key, posts: [] }; groups.push(byKey[key]); }
    byKey[key].posts.push(post);
  });

  feed.innerHTML = groups.map(function (g) {
    var p = parts(g.key + '-01');
    return '<section class="gallery-month">' +
      '<div class="month-rail"><div class="month-label"><div class="m">' + MONTHS[p.m] + '</div><div class="y">' + p.y + '</div></div></div>' +
      '<div class="month-posts">' +
      g.posts.map(function (post) {
        return '<article class="post reveal">' +
          '<div class="post-cover"><img src="' + esc(post.cover) + '" alt="' + esc(post.alt || post.title) + '" loading="lazy" /></div>' +
          '<time class="post-date" datetime="' + esc(post.date) + '">' + pretty(post.date) + '</time>' +
          '<h2>' + esc(post.title) + '</h2>' +
          '<p>' + esc(post.excerpt) + '</p>' +
          (post.link ? '<a class="post-link" href="' + esc(post.link) + '" target="_blank" rel="noopener">Read more</a>' : '') +
          '</article>';
      }).join('') +
      '</div></section>';
  }).join('');

  /* scroll progress bar + gentle cover parallax */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var covers = Array.prototype.map.call(feed.querySelectorAll('.post-cover'), function (box) {
    return { box: box, img: box.querySelector('img') };
  });
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    if (reduce) return;
    covers.forEach(function (c) {
      var r = c.box.getBoundingClientRect();
      if (r.height === 0) return; /* Competition tab is hidden */
      if (r.bottom < -60 || r.top > vh + 60) return;
      var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      c.img.style.transform = 'translate3d(0,' + (-p * 0.07 * r.height).toFixed(1) + 'px,0)';
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  document.addEventListener('hcc:tab', request); /* page height changes when tabs switch */
  update();
})();

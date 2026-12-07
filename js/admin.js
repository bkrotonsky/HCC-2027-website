/* ================================================================
   ADMIN.JS - Document cards, access gate, and hidden document manager

   What this does
   1. Builds every document card on documents.html from the lists just
      below (team deliverables and individual deliverables, by semester).
      Each card links to its PDF at documents/<file>.pdf.
   2. Covers every card with a "No Access" overlay until an admin logs in.
      Click the invisible bubble in the bottom-left corner of any page,
      then enter the admin login. The unlocked state lasts for the browser
      tab session.
   3. Once unlocked, a small "Admin" bar appears bottom-left with a manager
      that pre-names PDFs for SFTP upload.

   TO REPLACE A DOCUMENT: upload your PDF to documents/ using the exact file
   name shown in the Document Manager (it also appears in README.md). The
   page needs no edits: the placeholder PDF with that name is simply
   overwritten.

   TO RENAME A CARD, or add / remove one: edit the lists below. File names
   follow from them automatically:
     team documents     -> documents/<card-name-in-lowercase-with-dashes>.pdf
                           e.g. "Final BOM" -> documents/final-bom.pdf
     individual         -> documents/individual-s1-<person-id>.pdf
                           (s1 = first semester, s2 = second semester)

   NOTE: this is a client-side gate for a static site. It hides the cards,
   but it cannot truly protect the PDF files. For real protection, restrict
   the documents/ folder on the server.

   Login: admin@HCC / HCC2027
   ================================================================ */
(function () {
  'use strict';

  var ADMIN_USER = 'admin@HCC';
  var ADMIN_PASS = 'HCC2027';
  var SESSION_KEY = 'hcc27_admin_session';

  /* ================================================================
     DOCUMENT LISTS  (the only part of this file you may need to edit)
     ================================================================ */

  /* Team members. `id` must match the id of the person's card in team.html
     (that is how the Team and Documents pages link to each other). */
  var PEOPLE = [
    { id: 'zachery-johnson', name: 'Zachery Johnson' },
    { id: 'ben-krotonsky',   name: 'Ben Krotonsky' },
    { id: 'tyler-loggins',   name: 'Tyler Loggins' },
    { id: 'zach-mills',      name: 'Zach Mills' },
    { id: 'robert-wanek',    name: 'Robert Wanek' }
  ];

  /* TEAM DELIVERABLES, in the order shown */
  var TEAM_SEMESTERS = [
    {
      id: 's1', title: 'First Semester',
      docs: [
        { name: 'Presentation 1', desc: 'Our first capstone presentation, covering our approach to the HCC27 project.' },
        { name: 'Presentation 2', desc: 'Concept selection and concept generation for site selection.' },
        { name: 'Report 1', desc: 'Project background and the different aspects of site selection.' },
        { name: 'Presentation 3', desc: 'A deeper look at site selection and the final site choice.' },
        { name: '1st Prototype Demo', desc: 'A first prototype of the dam structure to understand how placement will work.' },
        { name: '2nd Prototype Demo', desc: 'A makeshift turbine prototype to understand its structure and implementation.' },
        { name: 'Report 2', desc: 'A detailed analysis of the chosen site.' },
        { name: 'Final CAD', desc: 'The final CAD models and drawings for our design.' },
        { name: 'Final BOM', desc: 'The final bill of materials for our build.' }
      ]
    },
    {
      id: 's2', title: 'Second Semester',
      docs: [
        { name: 'Engineering Calculation Summary', desc: 'All engineering calculations and analyses compiled into one overview.' },
        { name: '33% Build', desc: 'Work to date, with parts purchased and assembled for each build.' },
        { name: '67% Build', desc: 'Build progress update at the 67% milestone.' },
        { name: '100% Build', desc: 'Final build update at the 100% milestone.' },
        { name: 'Final Testing Plan', desc: 'The plan for how our design will be tested.' },
        { name: 'Initial Testing Results', desc: 'Results from the first round of testing.' },
        { name: 'Final Testing Results', desc: 'Results from final testing.' },
        { name: 'Final Capstone Report', desc: 'The complete capstone report for the project.' },
        { name: 'Siting and Design Final Report', desc: 'The final report for the siting and design challenges.' },
        { name: 'Community Connections Final Report', desc: 'The final report for the community connections challenge.' }
      ]
    }
  ];

  /* INDIVIDUAL DELIVERABLES: one card per person per semester.
     `titles` gives each person's title for that semester (by person id).
     Anyone without a title there gets the fallback name/desc, so every
     person always has a slot to drop a PDF into. */
  var INDIVIDUAL_SEMESTERS = [
    {
      id: 's1', title: 'First Semester',
      fallbackName: 'Individual Analysis', fallbackDesc: 'Individual analysis.',
      titles: {
        'zachery-johnson': 'Turbine Design Flow for Cost Analysis',
        'ben-krotonsky':   'Flow Variation and Capacity Factor Analysis',
        'tyler-loggins':   'Cavitation Analysis',
        'zach-mills':      'Turbine Failure Modes Analysis',
        'robert-wanek':    'Penstock Gate Emergency Failure Closure Analysis'
      }
    },
    {
      id: 's2', title: 'Second Semester',
      fallbackName: 'Second Semester Deliverable', fallbackDesc: 'Coming soon.',
      titles: {}
    }
  ];

  /* ================================================================
     Everything below builds the page. No edits needed.
     ================================================================ */

  /* helpers */
  function escapeHTML(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function slugify(str) {
    return String(str || '').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'document';
  }
  function isUnlocked() {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; }
  }
  var DOC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>';
  var LOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>';
  var ARROW_ICON = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

  /* model: turn the lists above into groups and a flat list of documents */
  var ALL_DOCS = [];
  function pluralDocs(n) { return n + (n === 1 ? ' Document' : ' Documents'); }

  var TEAM = TEAM_SEMESTERS.map(function (sem) {
    return {
      id: 'team-' + sem.id,
      title: sem.title,
      docs: sem.docs.map(function (d, i) {
        var doc = {
          id: 'team-' + sem.id + '-' + (i + 1),
          name: d.name, desc: d.desc,
          fileSlug: slugify(d.name) + '.pdf',
          label: d.name,
          group: 'Team deliverables · ' + sem.title
        };
        ALL_DOCS.push(doc);
        return doc;
      })
    };
  });

  var INDIVIDUAL = INDIVIDUAL_SEMESTERS.map(function (sem, semIndex) {
    return {
      id: 'individual-' + sem.id,
      title: sem.title,
      rows: PEOPLE.map(function (p) {
        var title = sem.titles[p.id];
        var doc = {
          id: 'ind-' + sem.id + '-' + p.id,
          name: title || sem.fallbackName,
          desc: title ? 'Individual analysis.' : sem.fallbackDesc,
          fileSlug: 'individual-' + sem.id + '-' + p.id + '.pdf',
          label: p.name + ' – ' + (title || sem.fallbackName),
          group: 'Individual deliverables · ' + sem.title
        };
        ALL_DOCS.push(doc);
        /* The first semester's row is the one the Team page links to */
        return { rowId: semIndex === 0 ? 'individual-' + p.id : 'individual-' + p.id + '-' + sem.id, person: p, doc: doc };
      })
    };
  });

  function serverPathOf(doc) { return 'documents/' + doc.fileSlug; }
  function docById(id) {
    for (var i = 0; i < ALL_DOCS.length; i++) if (ALL_DOCS[i].id === id) return ALL_DOCS[i];
    return null;
  }

  /* PDF page-1 previews (generated for the open tab; shown blurred behind the lock until an admin unlocks) */
  var THUMB_CACHE = {};
  var PDFJS_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  var pdfJsLoading = null;

  function getPdfJs() {
    var lib = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
    if (lib && lib.GlobalWorkerOptions && !lib.GlobalWorkerOptions.workerSrc) {
      lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    }
    return lib || null;
  }
  /* uses the pdf.js already on the page, or loads it itself if it is missing */
  function loadPdfJs() {
    var lib = getPdfJs();
    if (lib) return Promise.resolve(lib);
    if (!pdfJsLoading) {
      pdfJsLoading = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = PDFJS_SRC;
        s.onload = function () {
          var l = getPdfJs();
          if (l) resolve(l); else { pdfJsLoading = null; reject(new Error('pdf.js loaded but is unusable')); }
        };
        s.onerror = function () { pdfJsLoading = null; reject(new Error('could not load pdf.js from cdnjs.cloudflare.com')); };
        document.head.appendChild(s);
      });
    }
    return pdfJsLoading;
  }
  function openPdf(lib, path) {
    return fetch(path, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res.ok) { var err = new Error('HTTP ' + res.status + ' for ' + path); err.http = true; throw err; }
        return res.arrayBuffer();
      })
      .then(function (buf) { return lib.getDocument({ data: buf }).promise; })
      .catch(function (err) {
        if (err && err.http) throw err;
        return lib.getDocument(path).promise; /* fallback: let pdf.js fetch it */
      });
  }
  /* resolves to { url } on success or { error } on failure */
  function generatePdfThumbnail(path) {
    if (THUMB_CACHE[path]) return THUMB_CACHE[path];
    var promise = loadPdfJs()
      .then(function (lib) { return openPdf(lib, path); })
      .then(function (pdf) { return pdf.getPage(1); })
      .then(function (page) {
        var base = page.getViewport({ scale: 1 });
        var viewport = page.getViewport({ scale: 640 / base.width });
        var canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        return page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise
          .then(function () { return { url: canvas.toDataURL('image/jpeg', 0.85) }; });
      })
      .catch(function (err) {
        delete THUMB_CACHE[path]; /* allow a retry on the next tab switch */
        if (window.console) console.warn('Preview failed for ' + path + ':', err);
        return { error: (err && err.message) || String(err), http: !!(err && err.http) };
      });
    THUMB_CACHE[path] = promise;
    return promise;
  }
  /* last resort when pdf.js cannot render: let the browser's own PDF viewer draw page 1 */
  function embedPreview(el, doc) {
    var src = serverPathOf(doc) + '#page=1&toolbar=0&navpanes=0&scrollbar=0&view=FitH';
    el.innerHTML = '<iframe class="doc-preview-frame" src="' + escapeHTML(src) + '" title="' +
      escapeHTML(doc.name) + ' page 1 preview" tabindex="-1" loading="lazy"></iframe>';
  }
  function attachThumbnail(doc) {
    generatePdfThumbnail(serverPathOf(doc)).then(function (r) {
      document.querySelectorAll('.doc-preview[data-preview-id="' + doc.id + '"]').forEach(function (el) {
        if (r.url) {
          el.innerHTML = '<img src="' + r.url + '" alt="' + escapeHTML(doc.name) + ' page 1 preview" />';
        } else if (!r.http) {
          embedPreview(el, doc);
        } else if (isUnlocked()) {
          var ph = el.querySelector('.doc-preview-placeholder');
          if (ph && !ph.querySelector('.doc-preview-note')) {
            ph.insertAdjacentHTML('beforeend', '<span class="doc-preview-note">Preview unavailable: ' + escapeHTML(r.error) + '</span>');
          }
        }
      });
    });
  }
  /* Only cards that are on screen (i.e. in the open tab) get a preview */
  function attachVisibleThumbnails() {
    document.querySelectorAll('.doc-card').forEach(function (card) {
      if (card.offsetParent === null) return;
      if (card.querySelector('.doc-preview img')) return;
      var doc = docById(card.getAttribute('data-field-id'));
      if (doc) attachThumbnail(doc);
    });
  }

  /* rendering */
  function renderCard(doc) {
    return '<a class="doc-card" data-field-id="' + escapeHTML(doc.id) + '" data-href="' + escapeHTML(serverPathOf(doc)) + '" target="_blank" rel="noopener">' +
      '<div class="doc-preview" data-preview-id="' + escapeHTML(doc.id) + '"><div class="doc-preview-placeholder">' + DOC_ICON + '</div></div>' +
      '<div class="doc-card-body">' +
      '<div class="doc-icon">' + DOC_ICON + '</div>' +
      '<div class="doc-info"><p class="doc-name">' + escapeHTML(doc.name) + '</p>' +
      '<p class="doc-meta">' + escapeHTML(doc.desc || '') + '</p></div>' +
      '</div>' +
      '<div class="doc-lock" aria-hidden="true">' + LOCK_ICON + '<b>No Access</b><small>Team members only</small></div>' +
      '</a>';
  }
  function renderGroup(id, title, count, inner) {
    return '<section class="doc-group" id="' + escapeHTML(id) + '">' +
      '<div class="doc-group-head"><h2>' + escapeHTML(title) + '</h2>' +
      '<span class="doc-group-tag">' + pluralDocs(count) + '</span></div>' +
      inner + '</section>';
  }
  function renderTeam() {
    var root = document.querySelector('[data-doc-root="team"]');
    if (!root) return;
    root.innerHTML = TEAM.map(function (sem) {
      return renderGroup(sem.id, sem.title, sem.docs.length,
        '<div class="doc-list">' + sem.docs.map(renderCard).join('') + '</div>');
    }).join('');
  }
  function renderIndividual() {
    var root = document.querySelector('[data-doc-root="individual"]');
    if (!root) return;
    root.innerHTML = INDIVIDUAL.map(function (sem) {
      var rows = sem.rows.map(function (r) {
        return '<div class="person-row" id="' + escapeHTML(r.rowId) + '" data-person="' + escapeHTML(r.person.id) + '">' +
          '<div class="person-side">' +
          '<h3>' + escapeHTML(r.person.name) + '</h3>' +
          '<a class="person-link" href="team.html#' + escapeHTML(r.person.id) + '">Team profile ' + ARROW_ICON + '</a>' +
          '</div>' +
          '<div class="doc-list person-docs">' + renderCard(r.doc) + '</div>' +
          '</div>';
      }).join('');
      return renderGroup(sem.id, sem.title, sem.rows.length, rows);
    }).join('');
  }
  function renderAll() {
    renderTeam();
    renderIndividual();
    highlightPerson();
    applyState();
  }

  /* when you arrive from a person's card on the Team page, highlight their rows */
  function highlightPerson() {
    var id = '';
    try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (e) { id = ''; }
    var target = id ? document.getElementById(id) : null;
    var person = target ? target.getAttribute('data-person') : null;
    document.querySelectorAll('.person-row.is-target').forEach(function (r) { r.classList.remove('is-target'); });
    if (person) {
      document.querySelectorAll('.person-row[data-person="' + person + '"]').forEach(function (r) { r.classList.add('is-target'); });
    }
  }

  /* lock / unlock */
  function applyState() {
    var open = isUnlocked();
    document.body.classList.toggle('docs-unlocked', open);
    document.querySelectorAll('.doc-card').forEach(function (a) {
      if (open) {
        a.setAttribute('href', a.getAttribute('data-href'));
        a.removeAttribute('tabindex');
        a.removeAttribute('aria-disabled');
      } else {
        a.removeAttribute('href');
        a.setAttribute('tabindex', '-1');
        a.setAttribute('aria-disabled', 'true');
      }
    });
    attachVisibleThumbnails();
  }
  function unlock() {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
    applyState();
  }
  function lock() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    closePanel();
    clearAllStaged();
    renderAll(); // re-render so any generated previews are discarded
  }

  /* hidden trigger (bottom-left bubble) */
  function injectTrigger() {
    var footer = document.querySelector('footer');
    if (!footer) return;
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'admin-trigger';
    trigger.setAttribute('aria-hidden', 'true');
    trigger.tabIndex = 0;
    trigger.addEventListener('click', openLogin);
    footer.appendChild(trigger);
  }

  /* admin bar (visible only while unlocked) */
  function buildDock() {
    var dock = document.createElement('div');
    dock.className = 'admin-dock';
    dock.innerHTML =
      '<span class="admin-dock-label">Admin</span>' +
      '<button type="button" class="admin-btn-secondary admin-dock-manage">Manage documents</button>' +
      '<button type="button" class="admin-btn-secondary admin-dock-lock">Lock</button>';
    document.body.appendChild(dock);
    dock.querySelector('.admin-dock-manage').addEventListener('click', openPanel);
    dock.querySelector('.admin-dock-lock').addEventListener('click', lock);
  }

  /* login modal */
  var loginOverlay;
  function buildLogin() {
    loginOverlay = document.createElement('div');
    loginOverlay.className = 'admin-overlay';
    loginOverlay.innerHTML =
      '<div class="admin-modal">' +
      '<h3>Admin Login</h3>' +
      '<label>Username<input type="text" class="admin-login-user" autocomplete="off" /></label>' +
      '<label>Password<input type="password" class="admin-login-pass" autocomplete="off" /></label>' +
      '<p class="admin-error" hidden>Incorrect username or password.</p>' +
      '<div class="admin-modal-actions">' +
      '<button type="button" class="admin-btn-secondary admin-login-cancel">Cancel</button>' +
      '<button type="button" class="admin-btn-primary admin-login-submit">Log In</button>' +
      '</div></div>';
    document.body.appendChild(loginOverlay);

    loginOverlay.addEventListener('click', function (e) { if (e.target === loginOverlay) closeLogin(); });
    loginOverlay.querySelector('.admin-login-cancel').addEventListener('click', closeLogin);
    loginOverlay.querySelector('.admin-login-submit').addEventListener('click', attemptLogin);
    loginOverlay.querySelector('.admin-login-pass').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') attemptLogin();
    });
  }
  function openLogin() {
    if (!loginOverlay) buildLogin();
    loginOverlay.querySelector('.admin-login-user').value = '';
    loginOverlay.querySelector('.admin-login-pass').value = '';
    loginOverlay.querySelector('.admin-error').hidden = true;
    loginOverlay.classList.add('open');
    setTimeout(function () { loginOverlay.querySelector('.admin-login-user').focus(); }, 30);
  }
  function closeLogin() { if (loginOverlay) loginOverlay.classList.remove('open'); }
  function attemptLogin() {
    var user = loginOverlay.querySelector('.admin-login-user').value.trim();
    var pass = loginOverlay.querySelector('.admin-login-pass').value;
    if (user === ADMIN_USER && pass === ADMIN_PASS) {
      closeLogin();
      unlock();
    } else {
      loginOverlay.querySelector('.admin-error').hidden = false;
    }
  }

  /* ----------------------------------------------------------------
     Document manager panel
     Lists every document with the exact file name it expects. "Stage"
     a PDF to get a copy named correctly, then upload it to documents/
     over SFTP. Staged files live in memory only (nothing is saved).
     ---------------------------------------------------------------- */
  var STAGED = {}; // doc id -> { name, url }
  function clearStaged(id) {
    if (STAGED[id]) { try { URL.revokeObjectURL(STAGED[id].url); } catch (e) {} delete STAGED[id]; }
  }
  function clearAllStaged() { Object.keys(STAGED).forEach(clearStaged); }

  var panelOverlay, panelBody;
  function buildPanel() {
    panelOverlay = document.createElement('div');
    panelOverlay.className = 'admin-overlay';
    panelOverlay.innerHTML =
      '<div class="admin-panel">' +
      '<div class="admin-panel-head">' +
      '<h3>Document Manager</h3>' +
      '<div>' +
      '<button type="button" class="admin-btn-secondary admin-panel-download">Download Staged Files</button>' +
      '<button type="button" class="admin-btn-secondary admin-panel-close">Close</button>' +
      '</div></div>' +
      '<p class="admin-panel-note">Every document below needs a PDF at the file name shown. Upload your PDF to <code>documents/</code> over SFTP with that exact name and it replaces the placeholder; no code changes. To get a PDF renamed for you, click "Stage file", pick it, then "Download Staged Files". Nothing is uploaded from this page.</p>' +
      '<div class="admin-panel-body"></div>' +
      '</div>';
    document.body.appendChild(panelOverlay);
    panelBody = panelOverlay.querySelector('.admin-panel-body');

    panelOverlay.addEventListener('click', function (e) { if (e.target === panelOverlay) closePanel(); });
    panelOverlay.querySelector('.admin-panel-close').addEventListener('click', closePanel);
    panelOverlay.querySelector('.admin-panel-download').addEventListener('click', downloadAllStaged);
    panelBody.addEventListener('click', handlePanelClick);
    panelBody.addEventListener('change', handlePanelChange);
  }
  function managerGroups() {
    var groups = [];
    var byTitle = {};
    ALL_DOCS.forEach(function (d) {
      if (!byTitle[d.group]) { byTitle[d.group] = { title: d.group, docs: [] }; groups.push(byTitle[d.group]); }
      byTitle[d.group].docs.push(d);
    });
    return groups;
  }
  function renderPanel() {
    panelBody.innerHTML = managerGroups().map(function (g) {
      return '<div class="admin-category"><h4>' + escapeHTML(g.title) + '</h4>' +
        g.docs.map(function (d) {
          var staged = STAGED[d.id];
          return '<div class="admin-field-row" data-field-id="' + escapeHTML(d.id) + '">' +
            '<span class="admin-field-label">' + escapeHTML(d.label) + '</span>' +
            '<div class="admin-slug-wrap"><span class="admin-slug-prefix">documents/</span>' +
            '<input type="text" class="admin-field-slug" value="' + escapeHTML(d.fileSlug) + '" readonly /></div>' +
            '<label class="admin-upload-btn">' +
            (staged ? '&#128196; ' + escapeHTML(staged.name) : 'Stage file') +
            '<input type="file" class="admin-file-input" accept="application/pdf,.pdf" hidden /></label>' +
            (staged ? '<button type="button" class="admin-clear-file" title="Remove staged file">Clear</button>' : '') +
            (staged ? '<button type="button" class="admin-download-field" title="Download this file, pre-named">&#8595;</button>' : '') +
            '</div>';
        }).join('') + '</div>';
    }).join('');
  }
  function openPanel() {
    if (!panelOverlay) buildPanel();
    renderPanel();
    panelOverlay.classList.add('open');
  }
  function closePanel() { if (panelOverlay) panelOverlay.classList.remove('open'); }

  function fieldRowId(el) {
    var row = el.closest('.admin-field-row');
    return row ? row.getAttribute('data-field-id') : null;
  }
  function triggerDownload(doc) {
    var staged = STAGED[doc.id];
    if (!staged) return;
    var a = document.createElement('a');
    a.href = staged.url;
    a.download = doc.fileSlug;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  function downloadAllStaged() {
    var staged = ALL_DOCS.filter(function (d) { return STAGED[d.id]; });
    if (!staged.length) { alert('Nothing staged yet. Click "Stage file" on a document first, then download it here.'); return; }
    staged.forEach(function (d, i) { setTimeout(function () { triggerDownload(d); }, i * 400); });
  }

  function handlePanelClick(e) {
    var clearBtn = e.target.closest('.admin-clear-file');
    if (clearBtn) {
      clearStaged(fieldRowId(clearBtn));
      renderPanel();
      return;
    }
    var downloadBtn = e.target.closest('.admin-download-field');
    if (downloadBtn) {
      var doc = docById(fieldRowId(downloadBtn));
      if (doc) triggerDownload(doc);
    }
  }
  function handlePanelChange(e) {
    var t = e.target;
    if (!t.classList.contains('admin-file-input')) return;
    var id = fieldRowId(t);
    var file = t.files && t.files[0];
    if (!id || !file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      alert('Please choose a PDF file.');
      t.value = '';
      return;
    }
    clearStaged(id);
    STAGED[id] = { name: file.name, url: URL.createObjectURL(file) };
    renderPanel();
  }

  /* boot */
  document.addEventListener('DOMContentLoaded', function () {
    /* older versions kept a copy of the document list (and staged files) in
       this browser; drop it so it can never override the lists above */
    try { localStorage.removeItem('hcc27_documents_v3'); } catch (e) {}
    injectTrigger();
    buildDock();
    renderAll();
    /* tells main.js the cards now exist, so a link like
       documents.html#individual-ben-krotonsky can open its tab and scroll */
    document.dispatchEvent(new Event('hcc:rendered'));
  });
  document.addEventListener('hcc:tab', attachVisibleThumbnails);
  window.addEventListener('load', attachVisibleThumbnails);
  window.addEventListener('hashchange', highlightPerson);
})();

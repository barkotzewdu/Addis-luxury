/* ==========================================================================
   ADISS — THE JOURNAL
   Renders the archive from window.ADISS_JOURNAL. Two independent scroll
   areas: the closed manuscripts (left) and the open manuscript (right).
   ========================================================================== */
(function () {
    'use strict';

    var entries = window.ADISS_JOURNAL || [];
    var listEl = document.getElementById('j-archive-list');
    var readEl = document.getElementById('j-read');
    if (!listEl || !readEl || !entries.length) return;

    entries = entries.slice().sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
    });

    var motifs = [
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><path d="M3 24 12 7l9 17"/><path d="M7 24l5-9 5 9"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><circle cx="12" cy="15" r="7"/><path d="M12 8v14M8 11h8M9 19h6"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><path d="M4 5h16M4 9h16M5 13c4 0 4 4 7 4s3-4 7-4M5 18c4 0 4 4 7 4s3-4 7-4"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><path d="M12 4c5 4 7 8 7 12a7 7 0 0 1-14 0c0-4 2-8 7-12z"/><path d="M12 9v12"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><path d="M4 26V4h16v22"/><path d="M8 26V9h8v17M8 13h8M8 17h8"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><rect x="4" y="8" width="16" height="18"/><path d="M4 12h16M12 8V4M8 18h8M8 22h5"/></svg>',
        '<svg viewBox="0 0 24 30" fill="none" stroke="#5B4A32" stroke-width="1"><circle cx="12" cy="15" r="9"/><circle cx="12" cy="15" r="4"/><path d="M12 6v3M12 21v3M3 15h3M18 15h3"/></svg>'
    ];

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function archiveMarkup(entry, i) {
        return [
            '<button type="button" class="j-item" data-entry="' + escapeHtml(entry.id) + '" aria-pressed="false">',
            '<span class="j-item__thumb" aria-hidden="true"><span class="j-item__paper">' + motifs[i % motifs.length] + '</span></span>',
            '<span class="j-item__meta">',
            '<span class="j-item__num">' + escapeHtml(entry.manuscript) + '</span>',
            '<span class="j-item__title">' + escapeHtml(entry.title) + '</span>',
            '<span class="j-item__date">' + escapeHtml(entry.dateLabel) + '</span>',
            '</span>',
            '<span class="j-item__sign" aria-hidden="true"></span>',
            '</button>'
        ].join('');
    }

    function paperMarkup(entry) {
        var paragraphs = entry.paragraphs.map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('');
        return [
            '<div class="j-scroll">',
            '<span class="j-scroll__rod j-scroll__rod--top" aria-hidden="true"></span>',
            '<article class="j-paper" id="j-paper" aria-live="polite">',
            '<header class="j-paper__head">',
            '<span class="j-paper__num">' + escapeHtml(entry.manuscript) + '</span>',
            '<span class="j-paper__rule" aria-hidden="true"></span>',
            '<span class="j-paper__num">' + escapeHtml(entry.dateLabel) + '</span>',
            '</header>',
            '<div class="j-paper__grid">',
            '<div class="j-paper__column">',
            '<h2 class="j-paper__title">' + escapeHtml(entry.title) + '</h2>',
            '<p class="j-paper__subtitle">' + escapeHtml(entry.subtitle) + '</p>',
            '<span class="j-paper__subrule" aria-hidden="true"></span>',
            '<div class="j-paper__body">' + paragraphs + '</div>',
            (entry.quote ? '<blockquote class="j-paper__quote">' + escapeHtml(entry.quote) + '</blockquote>' : ''),
            '</div>',
            '<figure class="j-paper__figure">',
            '<img src="' + escapeHtml(entry.image) + '" alt="' + escapeHtml(entry.alt) + '" width="750" height="800" loading="lazy" decoding="async">',
            '<figcaption>' + escapeHtml(entry.caption || '') + '</figcaption>',
            '</figure>',
            '</div>',
            '<footer class="j-paper__foot">',
            (entry.link ? '<a class="j-readmore" href="' + escapeHtml(entry.link.href) + '">' + escapeHtml(entry.link.label) + ' <span aria-hidden="true">&rarr;</span></a>' : '<span></span>'),
            '<span class="j-paper__meta"><b>' + escapeHtml(entry.voice) + '</b> &nbsp;&middot;&nbsp; ' + escapeHtml(entry.read) + '</span>',
            '</footer>',
            '</article>',
            '<span class="j-scroll__rod j-scroll__rod--bottom" aria-hidden="true"></span>',
            '</div>'
        ].join('');
    }

    var currentId = null;
    var switching = false;

    function selectEntry(id, opts) {
        opts = opts || {};
        var entry = entries.filter(function (e) { return e.id === id; })[0] || entries[0];
        if (!entry) return;

        var changed = entry.id !== currentId;
        currentId = entry.id;

        listEl.querySelectorAll('.j-item').forEach(function (btn) {
            var active = btn.getAttribute('data-entry') === entry.id;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        if (window.history && window.history.replaceState) {
            window.history.replaceState({}, '', window.location.pathname + '#' + entry.id);
        }

        function paint() {
            readEl.innerHTML = paperMarkup(entry);
            readEl.scrollTop = 0;
        }

        if (!changed && opts.initial) {
            paint();
            return;
        }

        var paper = document.getElementById('j-paper');
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!paper || reduce || opts.initial) {
            paint();
        } else {
            if (switching) return;
            switching = true;
            paper.classList.add('is-switching');
            window.setTimeout(function () {
                paint();
                switching = false;
            }, 180);
        }

        if (!opts.initial && window.innerWidth <= 1050) {
            window.setTimeout(function () {
                var paperEl = document.getElementById('j-paper');
                if (paperEl) paperEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 240);
        }
    }

    listEl.innerHTML = entries.map(archiveMarkup).join('');

    listEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-entry]');
        if (btn) selectEntry(btn.getAttribute('data-entry'));
    });

    // Keyboard navigation between manuscripts
    listEl.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        var items = Array.prototype.slice.call(listEl.querySelectorAll('.j-item'));
        var idx = items.indexOf(document.activeElement);
        if (idx === -1) return;
        event.preventDefault();
        var next = (idx + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next].focus();
        selectEntry(items[next].getAttribute('data-entry'));
    });

    window.addEventListener('hashchange', function () {
        var id = window.location.hash.replace('#', '');
        if (id) selectEntry(id);
    });

    var initialId = window.location.hash.replace('#', '');
    var hasInitial = entries.some(function (e) { return e.id === initialId; });
    selectEntry(hasInitial ? initialId : entries[0].id, { initial: true });
})();

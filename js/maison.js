/* ==========================================================================
   ADISS — MAISON INTERACTIONS
   Hero carousel · brand film · filter panel · story navigation · reveals
   ========================================================================== */
(function () {
    'use strict';

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* ------------------------------------------------------------------
       Reveal on scroll
       ------------------------------------------------------------------ */
    var revealEls = $$('.m-reveal');
    if (revealEls.length) {
        if (!('IntersectionObserver' in window) || reduced) {
            revealEls.forEach(function (el) { el.classList.add('is-in'); });
        } else {
            var revealObs = new IntersectionObserver(function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-in');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
            revealEls.forEach(function (el) { revealObs.observe(el); });
        }
    }

    /* ------------------------------------------------------------------
       Homepage hero carousel
       ------------------------------------------------------------------ */
    var hero = $('[data-hero]');
    if (hero) {
        var slides = $$('.m-hero__slide', hero);
        var countEl = $('.m-hero__count b', hero);
        var captionEl = $('.m-hero__caption', hero);
        var prevBtn = $('[data-hero-prev]', hero);
        var nextBtn = $('[data-hero-next]', hero);
        var track = $('.m-hero__track', hero);
        var index = 0;
        var timer = null;
        var total = slides.length;

        function go(next) {
            if (!total) return;
            index = (next + total) % total;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('is-active', i === index);
                slide.setAttribute('aria-hidden', String(i !== index));
            });
            if (countEl) countEl.textContent = ('0' + (index + 1)).slice(-2);
            if (captionEl) captionEl.textContent = slides[index].getAttribute('data-caption') || '';
            if (track) track.style.setProperty('--hero-progress', (((index + 1) / total) * 100).toFixed(2) + '%');
        }

        function start() {
            if (reduced || total < 2) return;
            stop();
            timer = window.setInterval(function () { go(index + 1); }, 7600);
        }
        function stop() {
            if (timer) { window.clearInterval(timer); timer = null; }
        }

        if (prevBtn) prevBtn.addEventListener('click', function () { go(index - 1); start(); });
        if (nextBtn) nextBtn.addEventListener('click', function () { go(index + 1); start(); });
        hero.addEventListener('mouseenter', stop);
        hero.addEventListener('mouseleave', start);
        hero.addEventListener('focusin', stop);
        hero.addEventListener('focusout', start);

        go(0);
        start();
    }

    /* ------------------------------------------------------------------
       Brand film
       ------------------------------------------------------------------ */
    var film = $('.m-film__video');
    var playBtn = $('.m-film__play');
    if (film && playBtn) {
        var filmWrap = film.closest('.m-film');
        var tryPlay = function () {
            film.muted = true;
            film.playsInline = true;
            var p = film.play();
            if (p && typeof p.catch === 'function') {
                p.then(function () { playBtn.classList.add('is-playing'); })
                 .catch(function () { playBtn.classList.remove('is-playing'); });
            }
        };

        if (reduced) {
            film.removeAttribute('autoplay');
            playBtn.classList.remove('is-playing');
        } else if ('IntersectionObserver' in window) {
            var filmObs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        tryPlay();
                    } else if (!film.paused) {
                        film.pause();
                        playBtn.classList.remove('is-playing');
                    }
                });
            }, { threshold: 0.3 });
            filmObs.observe(film);
        }

        playBtn.addEventListener('click', function () {
            if (film.paused) {
                tryPlay();
            } else {
                film.pause();
                playBtn.classList.remove('is-playing');
            }
        });
        film.addEventListener('play', function () { playBtn.classList.add('is-playing'); });
        film.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); });

        if (filmWrap) {
            filmWrap.addEventListener('click', function (event) {
                if (event.target.closest('.m-film__play')) return;
                if (film.paused) { tryPlay(); }
            });
        }
    }

    /* ------------------------------------------------------------------
       Mobile filter panel (shop)
       ------------------------------------------------------------------ */
    var filters = $('.m-filters');
    var filterToggle = $('[data-filter-open]');
    if (filters && filterToggle) {
        var filterOverlay = document.createElement('div');
        filterOverlay.className = 'nav-overlay';
        document.body.appendChild(filterOverlay);

        var openFilters = function () {
            filters.classList.add('is-open');
            filterOverlay.classList.add('is-visible');
            document.body.classList.add('drawer-open');
        };
        var closeFilters = function () {
            filters.classList.remove('is-open');
            filterOverlay.classList.remove('is-visible');
            document.body.classList.remove('drawer-open');
        };

        filterToggle.addEventListener('click', openFilters);
        $$('[data-filter-close]').forEach(function (btn) { btn.addEventListener('click', closeFilters); });
        filterOverlay.addEventListener('click', closeFilters);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') closeFilters();
        });
    }

    /* ------------------------------------------------------------------
       Our Story — chapter navigation
       ------------------------------------------------------------------ */
    var storyNav = $('.s-nav');
    if (storyNav) {
        var navLinks = $$('.s-nav__link', storyNav);
        var chapters = navLinks.map(function (link) {
            var id = link.getAttribute('href');
            return id && id.charAt(0) === '#' ? $(id) : null;
        }).filter(Boolean);

        if ('IntersectionObserver' in window && chapters.length) {
            var chapterObs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var id = '#' + entry.target.id;
                    navLinks.forEach(function (link) {
                        link.classList.toggle('is-active', link.getAttribute('href') === id);
                    });
                    var active = storyNav.querySelector('.s-nav__link.is-active');
                    if (active && active.scrollIntoView) {
                        active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
                    }
                });
            }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
            chapters.forEach(function (chapter) { chapterObs.observe(chapter); });
        }
    }

    /* ------------------------------------------------------------------
       Quiet accordions (product page + story details)
       ------------------------------------------------------------------ */
    $$('.pdp2-acc').forEach(function (acc) {
        var head = $('.pdp2-acc__head', acc);
        var panel = $('.pdp2-acc__panel', acc);
        if (!head || !panel) return;
        head.addEventListener('click', function () {
            var isOpen = acc.classList.contains('is-open');
            $$('.pdp2-acc').forEach(function (other) {
                other.classList.remove('is-open');
                var p = $('.pdp2-acc__panel', other);
                var h = $('.pdp2-acc__head', other);
                if (p) p.style.maxHeight = '0px';
                if (h) h.setAttribute('aria-expanded', 'false');
            });
            if (!isOpen) {
                acc.classList.add('is-open');
                head.setAttribute('aria-expanded', 'true');
                panel.style.maxHeight = panel.scrollHeight + 'px';
            }
        });
    });

    window.addEventListener('resize', function () {
        var openPanel = $('.pdp2-acc.is-open .pdp2-acc__panel');
        if (openPanel) openPanel.style.maxHeight = openPanel.scrollHeight + 'px';
    });

})();

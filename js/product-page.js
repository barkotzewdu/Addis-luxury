/* ==========================================================================
   ADISS — PRODUCT DETAIL
   Hydrates the editorial product page from ?id=. Add to Bag is disabled
   until a required size has been chosen.
   ========================================================================== */
(function () {
    'use strict';

    var PRODUCTS = {
        'empress-kemis-gown': {
            index: 'ADISS / 001',
            title: 'The Empress Kemis Evening Gown',
            priceUSD: 2850,
            category: "Women's Couture",
            colour: 'Ivory',
            image: 'images/campaign/piece-02.jpg',
            alt: 'The Empress Kemis Evening Gown in warm ivory',
            desc: 'A floor-length evening gown in warm ivory, shaped with a considered bodice and a long, quiet line. Cut for presence rather than spectacle.',
            note: 'Presence, in silk.',
            sizes: ['XS', 'S', 'M', 'L'],
            fit: 'A shaped bodice releases into a floor-length skirt. The line follows the body without gripping it. Take your usual size; the atelier can adjust the waist and hem.',
            materials: [
                '<strong>Body</strong> &nbsp;Silk blend, warm ivory',
                '<strong>Structure</strong> &nbsp;Sculpted bodice with internal support',
                '<strong>Finish</strong> &nbsp;Hand-finished seams and hem',
                '<strong>Origin</strong> &nbsp;Designed in the Gulf, finished with Ethiopian handwoven textile'
            ],
            care: [
                'Dry clean only, by a specialist in delicate silks.',
                'Store on a padded hanger, away from sunlight.',
                'Do not press directly over the seam allowance.',
                'Slight variation in the weave is part of the piece.'
            ],
            ideaTitle: 'A silhouette that holds its poise &mdash; <em>without asking for attention.</em>',
            idea: [
                'The gown is built around a single idea: that evening dressing should feel like an extension of the person, not a departure from them.',
                'The bodice is shaped with restraint, the line released through the skirt. Nothing is added that does not serve the whole.',
                'It is intended to be worn, kept, and returned to — a piece that becomes more personal with time.'
            ]
        },
        'arabian-nights-tuxedo': {
            index: 'ADISS / 002',
            title: 'Arabian Nights Bespoke Tuxedo',
            priceUSD: 3400,
            category: "Men's Tailoring",
            colour: 'Noir',
            image: 'images/campaign/piece-05.jpg',
            alt: 'Arabian Nights Bespoke Tuxedo in midnight navy wool',
            desc: 'A midnight tuxedo with a clean lapel, a defined shoulder and a long, composed line. Tailored to be understood slowly.',
            note: 'Tailoring, composed.',
            sizes: ['38R', '40R', '42R', '44R'],
            fit: 'Half-canvassed with a defined shoulder and a close, comfortable chest. The jacket is cut to sit cleanly over a shirt; the trouser breaks once at the shoe.',
            materials: [
                '<strong>Body</strong> &nbsp;Italian wool, midnight navy',
                '<strong>Lapel</strong> &nbsp;Silk-faced peak lapel',
                '<strong>Construction</strong> &nbsp;Half-canvassed, hand-finished',
                '<strong>Origin</strong> &nbsp;Designed in the Gulf, tailored with Ethiopian hand-finished detail'
            ],
            care: [
                'Dry clean sparingly, by a specialist in tailored wool.',
                'Brush after wearing and rest on a broad hanger.',
                'Steam gently to release creases.',
                'Store in the supplied garment bag, away from damp.'
            ],
            ideaTitle: 'Tailoring, reduced to <em>what matters.</em>',
            idea: [
                'A tuxedo is a study in proportion. The shoulder, the lapel and the break of the trouser must agree before anything else is considered.',
                'This piece keeps its language quiet: a midnight cloth, a silk face, and a line that follows the body without gripping it.',
                'It is made for the moments that ask for composure, and for the years of wear that follow them.'
            ]
        },
        'highland-weave-cape': {
            index: 'ADISS / 003',
            title: 'Highland Weave Silk Cape',
            priceUSD: 1650,
            category: 'Ethiopian Craft Line',
            colour: 'Natural',
            image: 'images/campaign/piece-04.jpg',
            alt: 'Highland Weave Silk Cape in natural ivory',
            desc: 'A cape in handwoven silk, cut to fall with a soft, sculptural drape. A quiet layer with a deep sense of place.',
            note: 'Cloth with memory.',
            sizes: ['One Size'],
            fit: 'An open, generous layer that falls from the shoulder. One size, intended to sit easily over tailoring or a gown.',
            materials: [
                '<strong>Body</strong> &nbsp;Handwoven silk, natural ivory',
                '<strong>Finish</strong> &nbsp;Hand-finished edges',
                '<strong>Craft</strong> &nbsp;Ethiopian handweaving tradition',
                '<strong>Origin</strong> &nbsp;Woven and finished in Ethiopia'
            ],
            care: [
                'Dry clean only, by a specialist in delicate silks.',
                'Store folded in tissue, away from sunlight.',
                'Do not hang for long periods; the weave prefers to rest flat.',
                'Small irregularities are the signature of the handloom.'
            ],
            ideaTitle: 'Cloth with a memory <em>of the hand that made it.</em>',
            idea: [
                'The cape begins with the loom. Its surface carries the small irregularities that machine weaving removes, and that give the cloth its character.',
                'The cut is deliberately simple, so the textile can speak. It falls from the shoulder in one considered line.',
                'It is a layer for transitions — for the cool of an evening, and for the quiet pleasure of wearing something made slowly.'
            ]
        },
        'desert-bloom-gown': {
            index: 'ADISS / 004',
            title: 'Desert Bloom Silk Gown',
            priceUSD: 3100,
            category: 'UAE Limited Edition',
            colour: 'Sand',
            image: 'images/campaign/piece-06.jpg',
            alt: 'Desert Bloom Silk Gown in pale sand silk',
            desc: 'A floor-length silk gown in a pale desert tone, with a fluid line and a restrained, luminous surface.',
            note: 'Light, held.',
            sizes: ['XS', 'S', 'M', 'L'],
            fit: 'A fluid, uninterrupted line with the smallest possible interruption at the waist. The silk is cut to move; take your usual size.',
            materials: [
                '<strong>Body</strong> &nbsp;Silk, pale desert tone',
                '<strong>Finish</strong> &nbsp;Hand-finished seams and hem',
                '<strong>Edition</strong> &nbsp;UAE Limited Edition',
                '<strong>Origin</strong> &nbsp;Designed in the Gulf, finished with Ethiopian handwoven detail'
            ],
            care: [
                'Dry clean only, by a specialist in delicate silks.',
                'Store on a padded hanger, away from sunlight.',
                'Do not press directly over the seam allowance.',
                'The colour shifts gently with light; this is intended.'
            ],
            ideaTitle: 'Light, held in <em>a single length of silk.</em>',
            idea: [
                'The gown is an exercise in light. The cloth is kept pale so that it catches the room rather than competing with it.',
                'Its line is fluid and uninterrupted, with the smallest possible interruption at the waist.',
                'Made in limited number for the UAE, it is intended for evenings that ask for calm rather than display.'
            ]
        },
        'diplomat-executive-suit': {
            index: 'ADISS / 005',
            title: 'The Diplomat Executive Suit',
            priceUSD: 2450,
            category: "Men's Tailoring",
            colour: 'Charcoal',
            image: 'images/campaign/piece-01.jpg',
            alt: 'The Diplomat Executive Suit in charcoal wool',
            desc: 'A single-breasted suit in deep charcoal, with a clean shoulder, a quiet lapel and a line built for long days.',
            note: 'For the long view.',
            sizes: ['38R', '40R', '42R', '44R'],
            fit: 'A clean shoulder and a quiet, self-faced notch lapel. Cut for a full working day, with enough room through the chest to remain composed.',
            materials: [
                '<strong>Body</strong> &nbsp;Wool, deep charcoal',
                '<strong>Construction</strong> &nbsp;Half-canvassed, hand-finished',
                '<strong>Lapel</strong> &nbsp;Notch lapel, self-faced',
                '<strong>Origin</strong> &nbsp;Designed in the Gulf, tailored with Ethiopian hand-finished detail'
            ],
            care: [
                'Dry clean sparingly, by a specialist in tailored wool.',
                'Brush after wearing and rest on a broad hanger.',
                'Steam gently to release creases.',
                'Store in the supplied garment bag, away from damp.'
            ],
            ideaTitle: 'A suit for the long view &mdash; <em>not the loud moment.</em>',
            idea: [
                'The Diplomat is built for the working day: a suit that holds its line from morning to evening without asking to be noticed.',
                'The shoulder is clean, the lapel quiet, the cloth chosen for its ability to recover. Nothing is decorative.',
                'It is an investment in repetition — the piece you reach for when the day matters.'
            ]
        },
        'habesha-heritage-scarf': {
            index: 'ADISS / 006',
            title: 'Habesha Heritage Silk Scarf',
            priceUSD: 320,
            category: 'Silk Accessories',
            colour: 'Ivory',
            image: 'images/campaign/textile.jpg',
            alt: 'A detail of the handwoven border used in the Habesha Heritage Silk Scarf',
            desc: 'A silk scarf in natural ivory, finished with a quiet woven edge. A small piece with a long memory.',
            note: 'A private detail.',
            sizes: ['One Size'],
            fit: 'One size, intended to be folded and worn close to the body. The woven edge is finished by hand.',
            materials: [
                '<strong>Body</strong> &nbsp;Silk, natural ivory',
                '<strong>Finish</strong> &nbsp;Hand-rolled edge',
                '<strong>Craft</strong> &nbsp;Ethiopian handweaving tradition',
                '<strong>Origin</strong> &nbsp;Woven and finished in Ethiopia'
            ],
            care: [
                'Dry clean only, or hand wash in cold water with silk detergent.',
                'Do not wring. Roll in a towel to remove excess water.',
                'Dry flat, away from direct heat and sunlight.',
                'Iron on low, through a pressing cloth.'
            ],
            ideaTitle: 'A small gesture, <em>carried with meaning.</em>',
            idea: [
                'The scarf is the smallest piece in the collection, and the most personal. It sits close to the body and travels with it.',
                'Its surface is left quiet so that the weave can be read at close range — a private detail rather than a public one.',
                'It is intended to be worn often, folded differently, and made your own.'
            ]
        }
    };

    var params = new URLSearchParams(window.location.search);
    var requested = (params.get('id') || '').toLowerCase();
    if (!PRODUCTS[requested]) requested = 'empress-kemis-gown';
    var PRODUCT = PRODUCTS[requested];

    var $ = function (sel) { return document.querySelector(sel); };
    var selectedSize = PRODUCT.sizes.length === 1 && PRODUCT.sizes[0] === 'One Size' ? 'One Size' : null;
    var noteTimer = null;

    function money(value) {
        return '$' + Number(value).toLocaleString('en-US');
    }

    function setText(sel, value) {
        var el = $(sel);
        if (el) el.textContent = value;
    }

    function setHtml(sel, value) {
        var el = $(sel);
        if (el) el.innerHTML = value;
    }

    function hydrate() {
        var img = $('#pdp2-main-img');
        if (img) {
            img.src = PRODUCT.image;
            img.alt = PRODUCT.alt;
            img.removeAttribute('style');
        }

        setText('#pdp2-index', PRODUCT.index);
        setText('#pdp2-title', PRODUCT.title);
        setText('#pdp2-price', money(PRODUCT.priceUSD));
        setText('#pdp2-desc', PRODUCT.desc);
        setText('#pdp2-crumb-current', PRODUCT.title);
        setText('#pdp2-note', PRODUCT.note);
        setHtml('#pdp2-story-title', PRODUCT.ideaTitle);
        setHtml('#pdp2-story-body', PRODUCT.idea.map(function (p) { return '<p>' + p + '</p>'; }).join(''));
        var storyImg = $('#pdp2-story-img');
        if (storyImg) {
            storyImg.src = PRODUCT.image;
            storyImg.alt = PRODUCT.alt;
        }
        setText('#pdp2-fit', PRODUCT.fit);
        setHtml('#pdp2-materials', '<ul>' + PRODUCT.materials.map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ul>');
        setHtml('#pdp2-care', '<ul>' + PRODUCT.care.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>');

        var price = $('#pdp2-price');
        if (price) price.setAttribute('data-price-usd', String(PRODUCT.priceUSD));

        var badge = $('#pdp2-colour');
        if (badge) badge.textContent = PRODUCT.colour;

        var thumbs = document.querySelectorAll('.pdp2-thumb');
        thumbs.forEach(function (thumb, i) {
            var tImg = thumb.querySelector('img');
            if (tImg) { tImg.src = PRODUCT.image; tImg.alt = PRODUCT.title + ' view ' + (i + 1); }
            thumb.classList.toggle('is-active', i === 0);
            thumb.setAttribute('aria-label', 'View ' + PRODUCT.title + ' — view ' + (i + 1));
        });

        renderSizes();
        renderRelated();

        document.title = PRODUCT.title + ' | ADISS';
        var meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', PRODUCT.desc);

        if (window.ADISS && window.ADISS.currency) window.ADISS.currency.apply();
    }

    function renderSizes() {
        var wrap = $('#pdp2-sizes');
        if (!wrap) return;
        wrap.innerHTML = PRODUCT.sizes.map(function (size) {
            return '<button type="button" class="pdp2-size' + (size === selectedSize ? ' is-active' : '') + '" data-size="' + size + '" role="radio" aria-checked="' + (size === selectedSize) + '">' + size + '</button>';
        }).join('');
        updateAddButton();
    }

    function selectSize(size) {
        selectedSize = size;
        document.querySelectorAll('#pdp2-sizes .pdp2-size').forEach(function (btn) {
            btn.classList.toggle('is-active', btn.getAttribute('data-size') === size);
            btn.setAttribute('aria-checked', String(btn.getAttribute('data-size') === size));
        });
        updateAddButton();
    }

    function updateAddButton() {
        var btn = $('#pdp2-add');
        if (!btn) return;
        if (!selectedSize) {
            btn.disabled = true;
            btn.querySelector('span').textContent = 'Select a size';
        } else {
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Add to Bag';
        }
    }

    function flashNote(message) {
        var note = $('#pdp2-add-note');
        if (!note) return;
        note.textContent = message;
        note.classList.add('is-visible');
        window.clearTimeout(noteTimer);
        noteTimer = window.setTimeout(function () { note.classList.remove('is-visible'); }, 4200);
    }

    function addToBag() {
        if (!selectedSize) {
            var sizeNote = $('#pdp2-size-note');
            if (sizeNote) {
                sizeNote.textContent = 'Please select a size to continue.';
                sizeNote.classList.add('is-visible');
            }
            return;
        }
        var item = {
            id: requested + '-' + selectedSize,
            title: PRODUCT.title,
            priceUSD: PRODUCT.priceUSD,
            size: selectedSize,
            image: PRODUCT.image,
            quantity: 1,
            category: PRODUCT.category
        };
        if (typeof window.addToBag === 'function') {
            window.addToBag(item);
            flashNote('Added to your bag — size ' + selectedSize + '.');
        } else {
            flashNote('Size ' + selectedSize + ' selected. Please open your bag to continue.');
        }
    }

    function renderRelated() {
        var grid = $('#pdp2-related-grid');
        if (!grid) return;
        var keys = Object.keys(PRODUCTS).filter(function (key) { return key !== requested; }).slice(0, 3);
        grid.innerHTML = keys.map(function (key) {
            var item = PRODUCTS[key];
            return [
                '<article class="m-product">',
                '<a class="m-product__media" href="product-detail.html?id=' + encodeURIComponent(key) + '" aria-label="' + item.title + '">',
                '<img class="m-product__main" src="' + item.image + '" alt="' + item.alt + '" loading="lazy" decoding="async">',
                '<img class="m-product__alt" src="' + item.image + '" alt="" aria-hidden="true" loading="lazy" decoding="async" style="object-position:50% 40%">',
                '</a>',
                '<div class="m-product__body"><div class="m-product__info">',
                '<h3 class="m-product__name"><a href="product-detail.html?id=' + encodeURIComponent(key) + '">' + item.title + '</a></h3>',
                '<p class="m-product__note">' + item.note + '</p>',
                '<span class="m-product__price" data-price-usd="' + item.priceUSD + '">' + money(item.priceUSD) + '</span>',
                '</div></div></article>'
            ].join('');
        }).join('');
    }

    /* ------------------------------------------------------------------
       Bind
       ------------------------------------------------------------------ */
    var sizes = $('#pdp2-sizes');
    if (sizes) {
        sizes.addEventListener('click', function (event) {
            var btn = event.target.closest('[data-size]');
            if (!btn) return;
            selectSize(btn.getAttribute('data-size'));
            var sizeNote = $('#pdp2-size-note');
            if (sizeNote) sizeNote.classList.remove('is-visible');
        });
    }

    var addBtn = $('#pdp2-add');
    if (addBtn) addBtn.addEventListener('click', addToBag);

    var sizeGuide = $('#pdp2-size-guide');
    if (sizeGuide) {
        sizeGuide.addEventListener('click', function () {
            var acc = $('#pdp2-acc-size');
            var head = acc ? acc.querySelector('.pdp2-acc__head') : null;
            if (head) head.click();
        });
    }

    var thumbs = document.querySelectorAll('.pdp2-thumb');
    thumbs.forEach(function (thumb) {
        thumb.addEventListener('click', function () {
            var img = $('#pdp2-main-img');
            if (!img) return;
            thumbs.forEach(function (t) { t.classList.remove('is-active'); });
            thumb.classList.add('is-active');
            img.classList.add('is-fading');
            window.setTimeout(function () {
                img.style.objectPosition = thumb.getAttribute('data-pos') || '50% 16%';
                img.classList.remove('is-fading');
            }, 180);
        });
    });

    hydrate();
})();

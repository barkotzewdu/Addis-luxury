document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('product-grid');
    const filters = document.getElementById('shop-filters');

    if (!grid || !filters) return;

    const collections = {
        monarch: 'The Monarch',
        tibebe: 'The Tibebe',
        'heritage-line': 'The Heritage Line'
    };
    const collectionParam = new URLSearchParams(window.location.search).get('collection');
    const selectedCollection = Object.prototype.hasOwnProperty.call(collections, collectionParam) ? collectionParam : '';
    let cards = Array.from(grid.querySelectorAll('[data-product-card]'));
    const promo = grid.querySelector('.shop-promo');
    const resultCount = document.getElementById('shop-result-count');
    const emptyState = document.getElementById('shop-empty');
    const sortSelect = document.getElementById('shop-sort');
    const clearButton = document.getElementById('shop-filter-clear');
    let originalOrder = new Map(cards.map((card, index) => [card, index]));

    if (selectedCollection) {
        const context = document.getElementById('shop-collection-context');
        const label = document.getElementById('shop-collection-label');
        const title = document.getElementById('shop-collection-title');
        if (context && label && title) {
            label.textContent = 'Selected Collection';
            title.textContent = collections[selectedCollection];
            context.hidden = false;
        }
    }

    const checkedValues = group => Array.from(
        filters.querySelectorAll(`[data-filter-group="${group}"]:checked`)
    ).map(input => input.value);

    function matchesFilters(card) {
        const categories = checkedValues('category');
        const sizes = checkedValues('size');
        const colors = checkedValues('color');
        const availability = filters.querySelector('[name="availability"]:checked').value;
        const cardSizes = (card.dataset.sizes || '').split(/\s+/);
        const cardCollections = (card.dataset.collections || '').split(/\s+/);

        return (!categories.length || categories.includes(card.dataset.category))
            && (!sizes.length || sizes.some(size => cardSizes.includes(size)))
            && (!colors.length || colors.includes(card.dataset.color))
            && (!selectedCollection || cardCollections.includes(selectedCollection))
            && (availability === 'all' || availability === card.dataset.availability);
    }

    function compareCards(a, b, order) {
        if (order === 'name-asc') {
            return a.dataset.name.localeCompare(b.dataset.name);
        }

        if (order === 'price-asc' || order === 'price-desc') {
            const priceA = Number(a.dataset.price || Infinity);
            const priceB = Number(b.dataset.price || Infinity);
            return order === 'price-asc' ? priceA - priceB : priceB - priceA;
        }

        return originalOrder.get(a) - originalOrder.get(b);
    }

    function render() {
        const visibleCards = cards.filter(card => {
            const visible = matchesFilters(card);
            card.hidden = !visible;
            return visible;
        });

        visibleCards.sort((a, b) => compareCards(a, b, sortSelect.value));
        visibleCards.forEach(card => grid.insertBefore(card, promo));

        if (resultCount) {
            resultCount.textContent = `Showing ${visibleCards.length} of ${cards.length} pieces`;
        }
        if (emptyState) emptyState.hidden = visibleCards.length > 0;
    }

    window.ADISS.catalog = window.ADISS.catalog || {};
    window.ADISS.catalog.refresh = () => {
        cards = Array.from(grid.querySelectorAll('[data-product-card]'));
        originalOrder = new Map(cards.map((card, index) => [card, index]));
        render();
    };

    filters.addEventListener('change', render);
    sortSelect.addEventListener('change', render);

    clearButton.addEventListener('click', () => {
        filters.querySelectorAll('[data-filter-group]').forEach(input => {
            input.checked = false;
        });
        filters.querySelector('[name="availability"][value="all"]').checked = true;
        sortSelect.value = 'featured';
        render();
    });

    const filterDetails = document.getElementById('shop-filter-details');
    const mobileLayout = window.matchMedia('(max-width: 760px)');
    const syncFilterDetails = event => {
        filterDetails.open = !event.matches;
    };
    syncFilterDetails(mobileLayout);
    mobileLayout.addEventListener('change', syncFilterDetails);
    render();
});

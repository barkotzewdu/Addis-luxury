(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const api = window.ADISS_API;
        if (!api) return;

        function unwrap(response) {
            let payload = response;
            while (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object') {
                payload = payload.data;
            }
            return payload;
        }

        function escapeHtml(value) {
            return String(value == null ? '' : value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function normalizeProduct(raw) {
            const product = unwrap(raw);
            const id = product && (product.id || product.productId);
            const title = product && (product.name || product.title);
            if (!id || !title) {
                throw new api.ApiError('A ProductDTO is missing its ID or name. Check the catalog contract.', 502, raw);
            }
            const imageList = product.images;
            const image = product.imageUrl || product.image || (Array.isArray(imageList) && imageList[0] && (imageList[0].url || imageList[0])) || 'images/product-garment-01.jpg';
            const category = product.categoryName || (product.category && (product.category.name || product.category)) || 'Collection';
            const price = Number(product.priceUSD !== undefined ? product.priceUSD : product.price);
            const sizes = product.sizes || product.availableSizes || [];
            return {
                id: String(id),
                title: String(title),
                category: String(category),
                price: Number.isFinite(price) ? price : 0,
                image: String(image),
                description: String(product.description || ''),
                sizes: Array.isArray(sizes) ? sizes.map(String) : [],
                color: String(product.color || product.colour || ''),
                available: product.available !== false && String(product.status || '').toLowerCase() !== 'coming-soon',
                collections: Array.isArray(product.collections)
                    ? product.collections.map(item => String(item.id || item.slug || item.name || item))
                    : []
            };
        }

        function renderProductCard(raw, index) {
            const product = normalizeProduct(raw);
            const url = 'product-detail.html?id=' + encodeURIComponent(product.id);
            const availability = product.available ? 'available' : 'coming-soon';
            const sizes = product.sizes.join(' ');
            const collections = product.collections.join(' ');
            const priceAttribute = product.price ? ' data-price="' + product.price + '"' : '';
            const priceMarkup = product.price
                ? '<span class="shop-card__price" data-price-usd="' + product.price + '">' + (window.ADISS.formatPrice ? window.ADISS.formatPrice(product.price) : '$' + product.price.toLocaleString('en-US')) + '</span>'
                : '';
            return [
                '<article class="product-card shop-card' + (product.available ? '' : ' shop-card__soon') + '" data-product-card data-name="' + escapeHtml(product.title) + '" data-category="' + escapeHtml(product.category) + '" data-sizes="' + escapeHtml(sizes) + '" data-color="' + escapeHtml(product.color.toLowerCase()) + '" data-availability="' + availability + '" data-collections="' + escapeHtml(collections) + '"' + priceAttribute + '>',
                '<a class="shop-card__media" href="' + url + '">',
                '<img class="shop-card__image" src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.title) + '" loading="lazy" decoding="async">',
                product.available ? '<span class="shop-card__available">Available</span>' : '<span class="shop-card__soon-label">Coming Soon</span>',
                '</a>',
                '<div class="shop-card__info">',
                '<span class="shop-card__index">ADISS / ' + String(index + 1).padStart(3, '0') + '</span>',
                '<h3 class="shop-card__name"><a href="' + url + '">' + escapeHtml(product.title) + '</a></h3>',
                '<p class="shop-card__category">' + escapeHtml(product.category) + '</p>',
                priceMarkup,
                '</div></article>'
            ].join('');
        }

        async function loadShopProducts() {
            const grid = document.getElementById('product-grid');
            if (!grid) return;
            const collectionSlug = new URLSearchParams(window.location.search).get('collection');
            const statusTarget = document.querySelector('.shop-toolbar');
            api.showStatus(statusTarget, 'Loading the ADISS collection…', 'loading');

            try {
                let response;
                if (collectionSlug) {
                    const collections = api.pageItems(await api.catalog.collections({ page: 0, size: 100 }));
                    const selected = collections.find(collection => {
                        const item = unwrap(collection);
                        return [item.id, item.slug, item.name, item.title].some(value =>
                            value !== undefined && String(value).toLowerCase() === collectionSlug.toLowerCase()
                        );
                    });
                    response = await api.catalog.collectionProducts(
                        selected && selected.id ? selected.id : collectionSlug,
                        { page: 0, size: 100 }
                    );
                } else {
                    response = await api.catalog.products({ page: 0, size: 100 });
                }

                const products = api.pageItems(response);
                if (!products.length) {
                    grid.querySelectorAll('[data-product-card]').forEach(card => card.remove());
                    if (window.ADISS.catalog && window.ADISS.catalog.refresh) window.ADISS.catalog.refresh();
                    api.showStatus(statusTarget, 'No pieces are available in this collection yet.', '');
                    return;
                }
                grid.querySelectorAll('[data-product-card]').forEach(card => card.remove());
                const promo = grid.querySelector('.shop-promo');
                products.forEach((product, index) => {
                    const template = document.createElement('template');
                    template.innerHTML = renderProductCard(product, index);
                    grid.insertBefore(template.content.firstElementChild, promo);
                });
                if (window.ADISS.catalog && window.ADISS.catalog.refresh) window.ADISS.catalog.refresh();
                api.showStatus(statusTarget, '', '');
            } catch (error) {
                api.showStatus(statusTarget, 'Showing the saved collection preview. ' + error.message, 'error');
            }
        }

        async function loadCategories() {
            const group = document.querySelector('#shop-filters [data-filter-group="category"]');
            if (!group || !group.parentElement) return;
            const options = group.parentElement;

            try {
                const categories = api.pageItems(await api.catalog.categories({ page: 0, size: 100 }));
                const usable = categories.map(unwrap).filter(item => item && (item.name || item.title));
                if (!usable.length) return;
                options.innerHTML = usable.map(category => {
                    const name = String(category.name || category.title);
                    return '<label class="shop-filter-option"><input type="checkbox" data-filter-group="category" value="' + escapeHtml(name) + '"> ' + escapeHtml(name) + '</label>';
                }).join('');
            } catch (error) {
                api.showStatus(options, 'Category filters could not be refreshed. ' + error.message, 'error');
            }
        }

        async function loadCollections() {
            const stories = document.querySelector('.cl-stories');
            if (!stories) return;
            const statusTarget = stories;
            api.showStatus(statusTarget, 'Loading collections…', 'loading');

            try {
                const collections = api.pageItems(await api.catalog.collections({ page: 0, size: 100 }));
                const usable = collections.map(unwrap).filter(item => item && (item.name || item.title) && (item.id || item.slug));
                if (!usable.length) {
                    throw new api.ApiError('No displayable collections were returned.', 502, collections);
                }
                stories.innerHTML = usable.map((collection, index) => {
                    const id = String(collection.id || collection.slug);
                    const title = collection.name || collection.title;
                    const oldImage = stories.querySelectorAll('.cl-story__media img')[index];
                    const image = collection.imageUrl || collection.image || (oldImage && oldImage.getAttribute('src')) || 'images/adiss-three-model-editorial.png';
                    const description = collection.description || collection.summary || '';
                    return '<article class="cl-story" id="collection-' + escapeHtml(id) + '">'
                        + '<div class="cl-story__copy"><p class="cl-story__eyebrow">' + String(index + 1).padStart(2, '0') + ' / ADISS COLLECTION</p>'
                        + '<h2 class="cl-story__title">' + escapeHtml(title) + '</h2><p class="cl-story__text">' + escapeHtml(description) + '</p>'
                        + '<a class="cl-story__link" href="shop.html?collection=' + encodeURIComponent(id) + '#shop-catalog">Discover the collection <span aria-hidden="true">&rarr;</span></a></div>'
                        + '<figure class="cl-story__media"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" loading="lazy" decoding="async"></figure></article>';
                }).join('');
            } catch (error) {
                api.showStatus(statusTarget, 'Showing the saved collections. ' + error.message, 'error');
            }
        }

        async function loadJournal() {
            const paper = document.querySelector('.arc-paper');
            if (!paper) return;
            const requestedSlug = new URLSearchParams(window.location.search).get('post');
            const statusTarget = paper;
            api.showStatus(statusTarget, requestedSlug ? 'Loading journal entry…' : 'Loading the ADISS Journal…', 'loading');

            try {
                const response = requestedSlug
                    ? await api.journal.post(requestedSlug)
                    : await api.journal.posts({ page: 0, size: 12 });
                const posts = requestedSlug ? [unwrap(response)] : api.pageItems(response).map(unwrap);
                const usable = posts.filter(post => post && (post.title || post.name) && (post.slug || requestedSlug));
                if (!usable.length) throw new api.ApiError('The journal response contained no displayable posts.', 502, response);

                let section = document.getElementById('api-journal-posts');
                if (!section) {
                    section = document.createElement('section');
                    section.className = 'api-journal-posts';
                    section.id = 'api-journal-posts';
                    const anchor = paper.querySelector('.arc-vision');
                    paper.insertBefore(section, anchor || null);
                }
                section.innerHTML = '<p class="arc-chapter__label">ADISS JOURNAL</p>' + usable.map(post => {
                    const slug = String(post.slug || requestedSlug);
                    const title = post.title || post.name;
                    const body = post.content || post.body || post.excerpt || post.summary || '';
                    const date = post.publishedAt || post.createdAt || '';
                    return '<article class="arc-chapter"><p class="arc-chapter__label">' + escapeHtml(date) + '</p>'
                        + '<h2 class="arc-chapter__title">' + escapeHtml(title) + '</h2>'
                        + '<p class="arc-chapter__body">' + escapeHtml(body) + '</p>'
                        + (requestedSlug ? '' : '<a class="arc-vision__link" href="blog.html?post=' + encodeURIComponent(slug) + '"><span>Read entry</span><span class="arc-vision__arrow" aria-hidden="true">&rarr;</span></a>')
                        + '</article>';
                }).join('');
                Array.from(paper.querySelectorAll('.arc-chapter'))
                    .filter(chapter => chapter.parentElement === paper)
                    .forEach(chapter => { chapter.hidden = true; });
                api.showStatus(statusTarget, '', '');
            } catch (error) {
                api.showStatus(statusTarget, 'Showing the saved journal edition. ' + error.message, 'error');
            }
        }

        async function loadOrderHistory() {
            const list = document.getElementById('pc-order-list');
            if (!list || !api.isAuthenticated()) return;
            api.showStatus(list, 'Loading your recent orders…', 'loading');

            try {
                const orders = api.pageItems(await api.orders.list({ page: 0, size: 10 }));
                if (!orders.length) {
                    list.textContent = 'No orders are associated with this account yet.';
                    const purchased = document.getElementById('pc-purchased-pieces');
                    if (purchased) purchased.innerHTML = '<p class="pc-panel__note">No purchased pieces yet.</p>';
                    return;
                }

                const purchased = document.getElementById('pc-purchased-pieces');
                if (purchased) {
                    const pieces = orders.flatMap(raw => {
                        const order = unwrap(raw);
                        const items = order.items || order.orderItems || order.lineItems || [];
                        return Array.isArray(items) ? items.map(item => ({ item: unwrap(item), order: order })) : [];
                    });
                    purchased.innerHTML = pieces.length ? pieces.map((entry, index) => {
                        const product = entry.item.product || entry.item;
                        const id = product.id || product.productId || entry.item.productId;
                        const name = product.name || product.title || entry.item.productName || 'ADISS piece';
                        const image = product.imageUrl || product.image || 'images/product-garment-01.jpg';
                        const date = entry.order.createdAt || entry.order.orderDate || '';
                        return '<a href="product-detail.html?id=' + encodeURIComponent(id || '') + '" class="pc-card">'
                            + '<figure class="pc-card__frame"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(name) + '" loading="lazy" decoding="async"></figure>'
                            + '<div class="pc-card__info"><span class="pc-card__index">ADISS / ' + String(index + 1).padStart(3, '0') + '</span>'
                            + '<h3 class="pc-card__name">' + escapeHtml(name) + '</h3>'
                            + '<span class="pc-card__meta">' + (date ? 'Purchased ' + escapeHtml(date) : 'Purchased') + '</span></div></a>';
                    }).join('') : '<p class="pc-panel__note">Order details do not include purchased pieces yet.</p>';
                }

                list.innerHTML = orders.map(raw => {
                    const order = unwrap(raw);
                    const id = order.orderId || order.id;
                    if (!id) throw new api.ApiError('An order response is missing its ID. Check the OrderDTO contract.', 502, raw);
                    const number = order.orderNumber || String(id);
                    const status = order.status || order.orderStatus || 'Processing';
                    const total = order.totalAmount || order.total || order.totalPrice;
                    const createdAt = order.createdAt || order.orderDate || '';
                    const cancelable = !/cancel|complete|deliver/i.test(String(status));
                    return '<article class="pc-order"><div><strong>Order ' + escapeHtml(number) + '</strong>'
                        + '<span>' + escapeHtml(status) + (createdAt ? ' · ' + escapeHtml(createdAt) : '') + '</span>'
                        + (total !== undefined ? '<span>Total: ' + escapeHtml(total) + '</span>' : '')
                        + '</div><div class="pc-order__actions"><a href="account.html?orderId=' + encodeURIComponent(id) + '">View details</a>'
                        + (cancelable ? '<button type="button" data-cancel-order="' + escapeHtml(id) + '">Cancel</button>' : '')
                        + '</div></article>';
                }).join('');

                if (!list.hasAttribute('data-order-events')) {
                    list.setAttribute('data-order-events', 'true');
                    list.addEventListener('click', async function (event) {
                        const button = event.target.closest('[data-cancel-order]');
                        if (!button) return;
                        button.disabled = true;
                        try {
                            await api.orders.cancel(button.getAttribute('data-cancel-order'));
                            await loadOrderHistory();
                            api.showStatus(list, 'The order cancellation request was submitted.', 'success');
                        } catch (error) {
                            button.disabled = false;
                            api.showStatus(list, error.message, 'error');
                        }
                    });
                }
                api.showStatus(list, '', '');
            } catch (error) {
                api.showStatus(list, error.message, 'error');
            }
        }

        async function loadConsultations() {
            const list = document.getElementById('pc-consultation-list');
            if (!list || !api.isAuthenticated()) return;
            api.showStatus(list, 'Loading your consultation requests…', 'loading');

            try {
                const consultations = api.pageItems(await api.consultations.list({ page: 0, size: 10 }));
                if (!consultations.length) {
                    list.textContent = 'No consultation requests have been submitted yet.';
                    return;
                }
                list.innerHTML = consultations.map(raw => {
                    const consultation = unwrap(raw);
                    const id = consultation.id || consultation.consultationId;
                    if (!id) throw new api.ApiError('A consultation response is missing its ID. Check the consultation DTO contract.', 502, raw);
                    const status = consultation.status || consultation.state || 'Submitted';
                    const date = consultation.createdAt || consultation.preferredDate || '';
                    return '<article class="pc-order"><div><strong>Private consultation</strong><span>'
                        + escapeHtml(status) + (date ? ' · ' + escapeHtml(date) : '') + '</span></div>'
                        + '<div class="pc-order__actions"><button type="button" data-consultation-details="' + escapeHtml(id) + '">View details</button></div></article>';
                }).join('');

                if (!list.hasAttribute('data-consultation-events')) {
                    list.setAttribute('data-consultation-events', 'true');
                    list.addEventListener('click', async function (event) {
                        const button = event.target.closest('[data-consultation-details]');
                        if (!button) return;
                        button.disabled = true;
                        try {
                            const detail = unwrap(await api.consultations.get(button.getAttribute('data-consultation-details')));
                            const notes = detail.notes || detail.message || detail.description || '';
                            api.showStatus(list, notes || (detail.status || 'Request details loaded.'), 'success');
                        } catch (error) {
                            api.showStatus(list, error.message, 'error');
                        } finally {
                            button.disabled = false;
                        }
                    });
                }
                api.showStatus(list, '', '');
            } catch (error) {
                api.showStatus(list, error.message, 'error');
            }
        }

        function installCheckout() {
            const form = document.getElementById('checkout-form');
            if (!form) return;

            form.addEventListener('submit', async function (event) {
                event.preventDefault();
                if (!api.isAuthenticated()) {
                    api.showStatus(form, 'Sign in before placing an order.', 'error');
                    return;
                }
                const button = form.querySelector('[type="submit"]');
                if (button) button.disabled = true;
                api.showStatus(form, 'Creating your order…', 'loading');
                let createdOrderId = null;

                try {
                    const orderDetails = Object.fromEntries(new FormData(form).entries());
                    const orderResponse = unwrap(await api.orders.create(orderDetails));
                    const orderId = orderResponse && (orderResponse.orderId || orderResponse.id);
                    if (!orderId) {
                        throw new api.ApiError('The order was accepted, but the response did not contain an order ID. Check the order DTO contract before retrying.', 502, orderResponse);
                    }
                    createdOrderId = orderId;

                    const paymentMethod = orderDetails.payment_method;
                    if (paymentMethod === 'card') {
                        const payment = unwrap(await api.payments.createIntent({ orderId: orderId }));
                        if (payment && (payment.checkoutUrl || payment.url)) {
                            const destination = new URL(payment.checkoutUrl || payment.url, window.location.href);
                            if (destination.protocol === 'https:' || destination.origin === window.location.origin) {
                                window.location.assign(destination.href);
                                return;
                            }
                            throw new api.ApiError('The payment response included an unsafe checkout URL.', 502, payment);
                        }
                        api.showStatus(form, 'Order ' + orderId + ' was created and a payment intent was requested. The API did not return a hosted checkout URL; card confirmation needs the Stripe publishable key and client flow.', 'error');
                        return;
                    }

                    window.location.assign('thank-you.html?orderId=' + encodeURIComponent(orderId));
                } catch (error) {
                    api.showStatus(form, createdOrderId
                        ? 'Order ' + createdOrderId + ' was created, but the next step failed: ' + error.message
                        : error.message, 'error');
                    if (button && !createdOrderId) button.disabled = false;
                }
            });
        }

        function installConsultationForm() {
            const form = document.getElementById('consultation-form');
            if (!form) return;
            form.addEventListener('submit', async function (event) {
                event.preventDefault();
                const button = form.querySelector('[type="submit"]');
                if (button) button.disabled = true;
                api.showStatus(form, 'Sending your consultation request…', 'loading');
                try {
                    const details = Object.fromEntries(new FormData(form).entries());
                    await api.consultations.create(details);
                    form.reset();
                    api.showStatus(form, 'Your request has reached the ADISS atelier. We will be in touch shortly.', 'success');
                } catch (error) {
                    api.showStatus(form, error.message, 'error');
                } finally {
                    if (button) button.disabled = false;
                }
            });
        }

        async function loadOrderSummary() {
            const orderId = new URLSearchParams(window.location.search).get('orderId');
            if (!orderId) return;
            const target = document.querySelector('main') || document.body;
            try {
                const order = unwrap(await api.orders.get(orderId));
                const detail = document.getElementById('pc-selected-order');
                const number = order && (order.orderNumber || order.orderId || order.id) || orderId;
                const summary = [
                    'Order ' + number,
                    order && (order.status || order.orderStatus),
                    order && (order.totalAmount || order.total || order.totalPrice)
                ].filter(Boolean).join(' · ');
                if (detail) detail.textContent = summary;
                else {
                    const title = document.querySelector('main h1');
                    if (title) title.textContent = 'Order ' + number;
                    api.showStatus(target, summary, 'success');
                }
            } catch (error) {
                api.showStatus(target, error.message, 'error');
            }
            try {
                const payment = unwrap(await api.payments.byOrder(orderId));
                const message = payment && (payment.status || payment.paymentStatus);
                if (message) api.showStatus(target, 'Payment status: ' + message, '');
            } catch (error) {
                if (error.status !== 404) api.showStatus(target, error.message, 'error');
            }
        }

        loadShopProducts();
        loadCategories();
        loadCollections();
        loadJournal();
        loadOrderHistory();
        loadConsultations();
        installCheckout();
        installConsultationForm();
        loadOrderSummary();
    });
})();

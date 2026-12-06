(function (window, document) {
    'use strict';

    const config = window.ADISS_CONFIG || {};
    const baseMeta = document.querySelector('meta[name="adiss-api-base-url"]');
    const configuredBase = config.apiBaseUrl || window.ADISS_API_BASE_URL || (baseMeta && baseMeta.content) || '/api';
    const baseUrl = String(configuredBase).replace(/\/+$/, '');
    const ACCESS_TOKEN_KEY = 'adiss_access_token';
    const REFRESH_TOKEN_KEY = 'adiss_refresh_token';
    let refreshPromise = null;

    class ApiError extends Error {
        constructor(message, status, details) {
            super(message);
            this.name = 'ApiError';
            this.status = status || 0;
            this.details = details || null;
        }
    }

    function getToken(key) {
        return window.sessionStorage.getItem(key);
    }

    function storeTokens(response) {
        let payload = response;
        while (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object') {
            payload = payload.data;
        }

        if (!payload || typeof payload !== 'object') return false;
        const accessToken = payload.accessToken || payload.access_token || payload.token;
        const refreshToken = payload.refreshToken || payload.refresh_token;

        if (accessToken) window.sessionStorage.setItem(ACCESS_TOKEN_KEY, String(accessToken));
        if (refreshToken) window.sessionStorage.setItem(REFRESH_TOKEN_KEY, String(refreshToken));
        return Boolean(accessToken);
    }

    function clearTokens() {
        window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
        window.sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    }

    function errorMessage(payload, status) {
        if (payload && typeof payload === 'object') {
            if (typeof payload.message === 'string') return payload.message;
            if (typeof payload.detail === 'string') return payload.detail;
            if (typeof payload.error === 'string') return payload.error;
            if (payload.errors && typeof payload.errors === 'object') {
                const messages = Object.keys(payload.errors).map(key => {
                    const value = payload.errors[key];
                    return Array.isArray(value) ? value.join(' ') : String(value);
                });
                if (messages.length) return messages.join(' ');
            }
        }
        return status ? 'The request could not be completed (HTTP ' + status + ').' : 'The API request failed.';
    }

    async function readResponse(response) {
        if (response.status === 204) return null;
        const text = await response.text();
        if (!text) return null;

        try {
            return JSON.parse(text);
        } catch (error) {
            if (response.ok) return text;
            return { message: text };
        }
    }

    async function refreshAccessToken() {
        if (refreshPromise) return refreshPromise;
        const refreshToken = getToken(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
            clearTokens();
            return false;
        }

        refreshPromise = (async function () {
            try {
                const result = await request('/auth/refresh', {
                    method: 'POST',
                    body: { refreshToken: refreshToken }
                }, false);
                if (!storeTokens(result)) {
                    clearTokens();
                    throw new ApiError('The refresh response did not include an access token. Check the LoginResponse contract.', 502);
                }
                return true;
            } catch (error) {
                clearTokens();
                throw error;
            } finally {
                refreshPromise = null;
            }
        })();

        return refreshPromise;
    }

    async function request(path, options, allowRefresh) {
        const settings = options || {};
        const headers = new Headers(settings.headers || {});
        headers.set('Accept', 'application/json');

        const accessToken = path === '/auth/refresh' ? null : getToken(ACCESS_TOKEN_KEY);
        if (accessToken && !headers.has('Authorization')) {
            headers.set('Authorization', 'Bearer ' + accessToken);
        }

        let body = settings.body;
        if (body !== undefined && body !== null && !(body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
            body = JSON.stringify(body);
        }

        let response;
        try {
            response = await window.fetch(baseUrl + (path.charAt(0) === '/' ? path : '/' + path), {
                method: settings.method || 'GET',
                headers: headers,
                body: body,
                credentials: 'same-origin',
                signal: settings.signal
            });
        } catch (error) {
            if (error && error.name === 'AbortError') throw error;
            throw new ApiError('Unable to reach the ADISS API. Check the API base URL and that the Spring Boot service is running.', 0, error);
        }

        const payload = await readResponse(response);
        if (response.status === 401 && allowRefresh !== false && path !== '/auth/refresh' && getToken(REFRESH_TOKEN_KEY)) {
            const refreshed = await refreshAccessToken();
            if (refreshed) return request(path, settings, false);
        }

        if (!response.ok) {
            if (response.status === 401 && path !== '/auth/login' && path !== '/auth/register') clearTokens();
            throw new ApiError(errorMessage(payload, response.status), response.status, payload);
        }
        return payload;
    }

    function queryString(params) {
        const query = new URLSearchParams();
        Object.keys(params || {}).forEach(key => {
            const value = params[key];
            if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
        });
        const encoded = query.toString();
        return encoded ? '?' + encoded : '';
    }

    function showStatus(target, message, type) {
        const container = typeof target === 'string' ? document.querySelector(target) : target;
        if (!container) return;

        let status = container.querySelector('[data-api-status]');
        if (!status) {
            status = document.createElement('p');
            status.setAttribute('data-api-status', '');
            status.setAttribute('role', 'status');
            status.setAttribute('aria-live', 'polite');
            container.appendChild(status);
        }
        status.className = 'api-status' + (type ? ' api-status--' + type : '');
        status.textContent = message || '';
        status.hidden = !message;
    }

    const api = {
        ApiError: ApiError,
        request: request,
        showStatus: showStatus,
        isAuthenticated: function () { return Boolean(getToken(ACCESS_TOKEN_KEY)); },
        tokens: { clear: clearTokens },
        auth: {
            login: async function (credentials) {
                const result = await request('/auth/login', { method: 'POST', body: credentials }, false);
                if (!storeTokens(result)) {
                    throw new ApiError('The sign-in response did not include an access token. Check the LoginResponse contract.', 502, result);
                }
                return result;
            },
            register: async function (details) {
                const result = await request('/auth/register', { method: 'POST', body: details }, false);
                if (!storeTokens(result)) {
                    throw new ApiError('The registration response did not include an access token. Check the LoginResponse contract.', 502, result);
                }
                return result;
            },
            refresh: refreshAccessToken,
            profile: function () { return request('/auth/profile'); },
            updateProfile: function (profile) { return request('/auth/profile', { method: 'PUT', body: profile }); },
            logout: clearTokens
        },
        catalog: {
            products: function (params) { return request('/catalog/products' + queryString(params)); },
            product: function (id) { return request('/catalog/products/' + encodeURIComponent(id)); },
            variants: function (id, params) { return request('/catalog/products/' + encodeURIComponent(id) + '/variants' + queryString(params)); },
            collections: function (params) { return request('/catalog/collections' + queryString(params)); },
            collectionProducts: function (id, params) { return request('/catalog/collections/' + encodeURIComponent(id) + '/products' + queryString(params)); },
            categories: function (params) { return request('/catalog/categories' + queryString(params)); },
            related: function (productId, params) { return request('/catalog/related/' + encodeURIComponent(productId) + queryString(params)); }
        },
        cart: {
            get: function () { return request('/cart'); },
            add: function (item) { return request('/cart/items', { method: 'POST', body: item }); },
            update: function (itemId, item) { return request('/cart/items/' + encodeURIComponent(itemId), { method: 'PUT', body: item }); },
            remove: function (itemId) { return request('/cart/items/' + encodeURIComponent(itemId), { method: 'DELETE' }); }
        },
        orders: {
            create: function (details) { return request('/orders', { method: 'POST', body: details }); },
            list: function (params) { return request('/orders' + queryString(params)); },
            get: function (id) { return request('/orders/' + encodeURIComponent(id)); },
            cancel: function (id) { return request('/orders/' + encodeURIComponent(id) + '/cancel', { method: 'POST' }); }
        },
        payments: {
            createIntent: function (details) { return request('/payments/create-intent', { method: 'POST', body: details }); },
            byOrder: function (orderId) { return request('/payments/' + encodeURIComponent(orderId)); }
        },
        consultations: {
            create: function (details) { return request('/consultations', { method: 'POST', body: details }); },
            list: function (params) { return request('/consultations' + queryString(params)); },
            get: function (id) { return request('/consultations/' + encodeURIComponent(id)); }
        },
        measurements: {
            get: function () { return request('/client/measurements'); },
            create: function (details) { return request('/client/measurements', { method: 'POST', body: details }); },
            update: function (details) { return request('/client/measurements', { method: 'PUT', body: details }); }
        },
        newsletter: {
            subscribe: function (details) { return request('/newsletter/subscribe', { method: 'POST', body: details }); },
            unsubscribe: function (details) { return request('/newsletter/unsubscribe', { method: 'DELETE', body: details }); }
        },
        journal: {
            posts: function (params) { return request('/journal/posts' + queryString(params)); },
            post: function (slug) { return request('/journal/posts/' + encodeURIComponent(slug)); }
        },
        pageItems: function (response) {
            let payload = response;
            while (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object') {
                payload = payload.data;
            }
            if (Array.isArray(payload)) return payload;
            if (payload && Array.isArray(payload.content)) return payload.content;
            if (payload && Array.isArray(payload.items)) return payload.items;
            if (payload && Array.isArray(payload.results)) return payload.results;
            throw new ApiError('The API response did not contain a paginated item list. Check the PageResponse contract.', 502, response);
        }
    };

    window.ADISS_API = api;
})(window, document);

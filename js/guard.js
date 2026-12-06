/* ========================================================================
   ADISS - PRIVATE CLIENT ROUTE GUARD
   The site is still a front-end simulation, but the salon should never be
   shown without a stored session. Loaded in <head> so the redirect happens
   before the private client page paints.
   ======================================================================== */
(function () {
    'use strict';

    function hasAccessToken() {
        try {
            return Boolean(window.sessionStorage.getItem('adiss_access_token'));
        } catch (err) {
            return false;
        }
    }

    if (!hasAccessToken()) {
        window.location.replace('login.html?next=account.html');
    }
})();

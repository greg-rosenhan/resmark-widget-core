/* ============================================================================
 * Resmark widget core: AVAILABILITY  (window.ResmarkCore.availability)
 * ============================================================================
 * The Resmark availability pieces that more than one widget needs, in one
 * hosted file. Widgets load it at a pinned version and call into it:
 *
 *     var core = window.ResmarkCore.availability.versions['0.1.0'];
 *
 * Used by (Dec 2026):
 *   - Widgets/resmark-departures-board/      (TV departures board)
 *   - Widgets/resmark-list-widget-core-pilot/ (copy of the list view)
 *
 * What is in here (and nothing else — layouts stay in the widgets):
 *   endpoints / baseUrl()         Resmark API hosts per environment
 *   authenticate()                POST /public/api/authenticate → token + entity
 *   listViewSearch()              POST /widget/api/ListView/{entity}/search, paged
 *   resolveAdminState()           THE seat-status rule (purchaseAvailabilitySettings*)
 *   isWithinRestrictWindow()      restrict-orders window check
 *   timeLabel() / dateKey()       read Resmark's "fake UTC" startTime as local clock
 *   zonedDateKey() / realStart()  calendar day + real instant in a business time zone
 *
 * The bodies of listViewSearch / resolveAdminState / isWithinRestrictWindow /
 * timeLabel are the list view's code from 2026-12-18 (resmark-list-widget
 * widget-list-js.js), moved here unchanged apart from taking their inputs as
 * arguments. Read resmark-list-widget/CLAUDE.md for why each rule is the way
 * it is ("purchaseAvailabilitySettings*", "buttonBehavior is a fallback ONLY",
 * the ListView/search paging notes). Change a rule here, release a new
 * version, and every widget that moves to that version gets it.
 *
 * NEVER change a released version in place: bump VERSION. Sites are pinned.
 * ========================================================================== */
(function () {
    'use strict';
    var VERSION = '0.1.0';

    var root = window.ResmarkCore = window.ResmarkCore || {};
    var mod = root.availability = root.availability || { versions: {} };
    mod.versions = mod.versions || {};
    if (mod.versions[VERSION]) return;   // already loaded on this page

    var ENDPOINTS = {
        production: 'https://app.resmarksystems.com',
        sandbox: 'https://sandbox.resmarksystems.com',
        'staging-sandbox6': 'https://staging-sandbox6.resmarksystems.com'
    };

    // Seat counts at or above this mean "unlimited" in Resmark.
    var UNLIMITED_AVAILABILITY = 1000;

    function baseUrl(environment, sandboxUrl) {
        var env = environment || 'production';
        if (env === 'sandbox' && sandboxUrl) return String(sandboxUrl).replace(/\/$/, '');
        return ENDPOINTS[env] || ENDPOINTS.sandbox;
    }

    function postJson(url, token, body) {
        var headers = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = 'Bearer ' + token;
        return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body) })
            .then(function (r) {
                if (!r.ok) throw new Error('API error: POST ' + url.replace(/^https?:\/\/[^/]+/, '') + ' returned HTTP ' + r.status);
                return r.json();
            });
    }

    /**
     * POST /public/api/authenticate.
     * @param {{baseUrl:string, username:string, apiKey:string}} opts
     * @returns {Promise<{token:string, entityId:string|null}>} entityId read from the JWT
     */
    function authenticate(opts) {
        return fetch(opts.baseUrl + '/public/api/authenticate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: opts.username,
                apikey: opts.apiKey,
                attributionName: 'Online',
                attributionEmail: 'Online'
            })
        }).then(function (response) {
            if (!response.ok) throw new Error('Authentication failed: HTTP ' + response.status);
            return response.text();
        }).then(function (token) {
            var entityId = null;
            try {
                entityId = JSON.parse(atob(token.split('.')[1])).entity || null;
            } catch (e) { /* not a JWT we can read — caller may supply entityId */ }
            return { token: token, entityId: entityId };
        });
    }

    /**
     * ListView/search with the list view's paging loop (2026-10-06 version):
     * pages of `pageSize`, up to 8 in flight, processed strictly in order;
     * a coded request (productIds = array of codes) sends page 0 alone first;
     * a failed coded request retries ONCE as productIds 'all' and remembers
     * that in `state` so later calls skip straight to 'all'.
     *
     * @param {object} opts
     *   baseUrl, token, entityId     — from authenticate()
     *   searchFilter                 — { searchFilter: {...}, timeZoneId }
     *   onProgress(merged, page, last) optional
     *   state                        — object kept by the caller between calls
     *                                  (holds _serverProductFilterFailed)
     *   logPrefix                    — e.g. '[ListWidget]'
     * @returns {Promise<{activityList, productIdMap, productTimeZoneMap, errors, messages, info}>}
     */
    async function listViewSearch(opts) {
        var LOG = opts.logPrefix || '[ResmarkCore]';
        var state = opts.state || {};
        var onProgress = opts.onProgress;
        var searchFilter = opts.searchFilter;
        var entityId = opts.entityId;
        if (!entityId) {
            throw new Error('entityId not available — cannot call ListView/search');
        }
        var url = opts.baseUrl.replace(/\/$/, '') + '/widget/api/ListView/' + entityId + '/search?supplierId=' + entityId;

        var _pids = searchFilter && searchFilter.searchFilter && searchFilter.searchFilter.productIds;
        var _codedRequest = Array.isArray(_pids);
        if (_codedRequest && state._serverProductFilterFailed) {
            searchFilter = Object.assign({}, searchFilter, { searchFilter: Object.assign({}, searchFilter.searchFilter, { productIds: 'all' }) });
        }

        var pageSize = (searchFilter && searchFilter.searchFilter && searchFilter.searchFilter.pageSize) || 500;
        var MAX_PAGES = 20;
        var CONCURRENCY = 8;

        var merged = {
            errors: [],
            messages: [],
            info: [],
            productTimeZoneMap: {},
            productIdMap: {},
            activityList: []
        };

        var firePage = function (page) {
            var pagedPayload = Object.assign({}, searchFilter, {
                searchFilter: Object.assign({}, searchFilter.searchFilter, { pageNumber: page, pageSize: pageSize })
            });
            return postJson(url, opts.token, pagedPayload)
                .then(function (resp) { return { page: page, resp: resp }; })
                .catch(function (err) { return { page: page, err: err }; });
        };

        var pending = new Map();
        var nextToFire = 0;
        var nextToProcess = 0;
        var sawLastPage = false;
        var _soloFirstPage = Array.isArray(searchFilter && searchFilter.searchFilter && searchFilter.searchFilter.productIds);
        var topUp = function () {
            var limit = (_soloFirstPage && nextToProcess === 0) ? 1 : CONCURRENCY;
            while (!sawLastPage && pending.size < limit && nextToFire < MAX_PAGES) {
                var page = nextToFire++;
                pending.set(page, firePage(page));
            }
        };

        topUp();

        while (pending.has(nextToProcess)) {
            var result = await pending.get(nextToProcess);
            pending.delete(nextToProcess);

            if (result.err) {
                console.warn(LOG + ' ListView/search page ' + result.page + ' failed:', result.err && result.err.message);
                if (result.page === 0) {
                    if (_codedRequest && !state._serverProductFilterFailed) {
                        state._serverProductFilterFailed = true;
                        pending.forEach(function (p) { p.catch(function () {}); });
                        console.warn(LOG + ' Server product prefilter (productIds = codes) failed —', result.err && result.err.message, '— retrying with productIds:"all" and filtering client-side');
                        return listViewSearch(Object.assign({}, opts, { searchFilter: searchFilter, state: state }));
                    }
                    throw result.err;
                }
                console.warn(LOG + ' Returning ' + merged.activityList.length + ' activities from the ' + result.page + ' page(s) that succeeded');
                sawLastPage = true;
                if (typeof onProgress === 'function') {
                    try { onProgress(merged, result.page - 1, true); }
                    catch (cbErr) { console.warn(LOG + ' onProgress threw:', cbErr); }
                }
                break;
            }

            var resp = result.resp;
            if (Array.isArray(resp.errors)) merged.errors.push.apply(merged.errors, resp.errors);
            if (Array.isArray(resp.messages)) merged.messages.push.apply(merged.messages, resp.messages);
            if (Array.isArray(resp.info)) merged.info.push.apply(merged.info, resp.info);
            if (resp.productTimeZoneMap) Object.assign(merged.productTimeZoneMap, resp.productTimeZoneMap);
            if (resp.productIdMap) Object.assign(merged.productIdMap, resp.productIdMap);

            var pageActs = Array.isArray(resp.activityList) ? resp.activityList : [];
            for (var i = 0; i < pageActs.length; i++) merged.activityList.push(pageActs[i]);
            console.log(LOG + ' ListView/search page ' + result.page + ': ' + pageActs.length + ' activities (running total ' + merged.activityList.length + ')');

            var isLastPage = pageActs.length < pageSize || result.page === MAX_PAGES - 1;
            if (isLastPage) sawLastPage = true;

            if (pageActs.length >= pageSize && result.page === MAX_PAGES - 1) {
                console.warn(
                    LOG + ' ListView/search hit the ' + MAX_PAGES + '-page cap at ' + merged.activityList.length + ' activities — ' +
                    'the catalog is TRUNCATED. Departures past this point are missing, and any configured product code whose ' +
                    'only departures fall beyond the cap will be pruned out of the Products filter. Narrow the date range ' +
                    '(or raise MAX_PAGES) if products are going missing.'
                );
            }

            if (typeof onProgress === 'function') {
                try { onProgress(merged, result.page, isLastPage); }
                catch (cbErr) { console.warn(LOG + ' onProgress threw:', cbErr); }
            }

            nextToProcess++;
            if (isLastPage) break;
            topUp();
        }

        pending.forEach(function (p) { p.catch(function () {}); });
        return merged;
    }

    /**
     * THE status rule. Seat count picks which admin setting applies:
     *   seats > 0 → whenAvailable:   online → available, contact → contact, internal → HIDE
     *   seats = 0 → whenUnavailable: contact → contact, unavailable → soldout
     * Returns null when neither field is present (caller uses its legacy fallback).
     */
    function resolveAdminState(src, availability) {
        if (!src) return null;
        var whenAvailable = src.purchaseAvailabilitySettingsWhenAvailable;
        var whenUnavailable = src.purchaseAvailabilitySettingsWhenUnavailable;
        if (!whenAvailable && !whenUnavailable) return null;

        if (availability > 0) {
            if (whenAvailable === 'internal') return { hide: true };
            if (whenAvailable === 'contact') return { status: 'contact' };
            return { status: 'available' };
        }
        if (whenUnavailable === 'contact') return { status: 'contact' };
        return { status: 'soldout' };
    }

    /**
     * Status for a ListView/search activity, including the legacy
     * buttonBehavior fallback the list view uses when the admin fields are
     * missing. Returns { hide: true } or { status: 'available'|'contact'|'soldout' }.
     */
    function activityStatus(activity, availability) {
        var admin = resolveAdminState(activity, availability);
        if (admin) return admin;
        var bb = (activity && activity.buttonBehavior) || {};
        var action = bb.action || '';
        if (action === 'BOOK') return { status: 'available' };
        if (action === '_callToBookAction') return { status: 'contact' };
        if (action === '_empty' || bb.label === 'Sold Out') return { status: 'soldout' };
        return { status: availability > 0 ? 'available' : 'soldout' };
    }

    // "UTC" Date → the same wall clock read as America/Denver (list view helper).
    function convertUtcToMountain(dateToConvert) {
        if (!dateToConvert) return null;
        try {
            return new Date(dateToConvert.toLocaleString('en-US', { timeZone: 'America/Denver' }));
        } catch (e) {
            var utc = dateToConvert.getTime() + dateToConvert.getTimezoneOffset() * 60000;
            return new Date(utc - 6 * 3600000);
        }
    }

    /** Is this launch inside its restrict-orders window right now? */
    function isWithinRestrictWindow(src) {
        if (!src) return false;
        var hrs = src.restrictOrdersWithin || 0;
        var mins = src.restrictOrdersWithinMinutes || 0;
        if (!hrs && !mins) return false;
        if (!src.startTime) return false;
        try {
            var selectedTime = convertUtcToMountain(new Date(src.startTime));
            var restrictedTime = new Date(selectedTime);
            restrictedTime.setHours(restrictedTime.getHours() - hrs, restrictedTime.getMinutes() - mins);
            return restrictedTime <= new Date();
        } catch (e) {
            return false;
        }
    }

    // ---- Resmark "fake UTC" startTime: the Z-string holds the LOCAL clock ----

    /** "7:30 AM" from a fake-UTC startTime. */
    function timeLabel(utcTime) {
        var date = new Date(utcTime);
        var hours = date.getUTCHours();
        var minutes = date.getUTCMinutes();
        var h = hours % 12 === 0 ? 12 : hours % 12;
        return h + ':' + String(minutes).padStart(2, '0') + ' ' + (hours >= 12 ? 'PM' : 'AM');
    }

    /** "2026-12-18" — the activity's local calendar day, from a fake-UTC startTime. */
    function dateKey(utcTime) {
        var d = new Date(utcTime);
        if (isNaN(d.getTime())) return '';
        return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
    }

    /** Calendar day of a real instant in a time zone: "2026-12-18". */
    function zonedDateKey(date, timeZone) {
        try {
            var parts = new Intl.DateTimeFormat('en-CA', { timeZone: timeZone || 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
            var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
            return get('year') + '-' + get('month') + '-' + get('day');
        } catch (e) {
            return dateKey(date.toISOString());
        }
    }

    /** Minutes the zone is ahead of UTC at that instant (Denver in winter: -420). */
    function zoneOffsetMinutes(date, timeZone) {
        try {
            var parts = new Intl.DateTimeFormat('en-US', { timeZone: timeZone || 'America/Denver', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(date);
            var v = {};
            parts.forEach(function (p) { v[p.type] = parseInt(p.value, 10); });
            var asUtc = Date.UTC(v.year, v.month - 1, v.day, v.hour % 24, v.minute, v.second);
            return Math.round((asUtc - date.getTime()) / 60000);
        } catch (e) {
            return -date.getTimezoneOffset();
        }
    }

    /**
     * Real instant an activity starts. Uses adjustedStartTime (real UTC) when
     * the API sends it; otherwise reads the fake-UTC startTime as wall clock in
     * `timeZone`.
     */
    function realStart(activity, timeZone) {
        if (activity && activity.adjustedStartTime) {
            var a = new Date(activity.adjustedStartTime);
            if (!isNaN(a.getTime())) return a;
        }
        var fake = new Date(activity && activity.startTime);
        if (isNaN(fake.getTime())) return null;
        var guess = new Date(fake.getTime() - zoneOffsetMinutes(fake, timeZone) * 60000);
        // second pass handles a DST change between the guess and the answer
        return new Date(fake.getTime() - zoneOffsetMinutes(guess, timeZone) * 60000);
    }

    /** Add whole days to a "YYYY-MM-DD" key. */
    function addDays(key, n) {
        var p = key.split('-');
        var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
        return dateKey(d.toISOString());
    }

    mod.versions[VERSION] = {
        VERSION: VERSION,
        endpoints: ENDPOINTS,
        UNLIMITED_AVAILABILITY: UNLIMITED_AVAILABILITY,
        baseUrl: baseUrl,
        authenticate: authenticate,
        listViewSearch: listViewSearch,
        resolveAdminState: resolveAdminState,
        activityStatus: activityStatus,
        isWithinRestrictWindow: isWithinRestrictWindow,
        convertUtcToMountain: convertUtcToMountain,
        timeLabel: timeLabel,
        dateKey: dateKey,
        zonedDateKey: zonedDateKey,
        zoneOffsetMinutes: zoneOffsetMinutes,
        realStart: realStart,
        addDays: addDays
    };
    try { window.dispatchEvent(new CustomEvent('rm:core:availability', { detail: { version: VERSION } })); } catch (e) { /* old browsers */ }
})();

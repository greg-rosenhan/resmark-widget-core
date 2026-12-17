/*!
 * Resmark widget core: product card
 * Version: 0.1.0 (pilot)
 *
 * WHAT THIS IS
 * The behavior of the Resmark product card widget (filters, sort, pagination,
 * carousel, tags, link fixes, image handling), moved out of the Duda widget
 * builder into one hosted file. A Duda widget that uses it is a thin shell:
 * its own HTML + CSS + panel inputs, plus a few lines of JS that load this
 * file and call init(). Fix behavior here once and every shell pinned to the
 * new version gets it.
 *
 * HOW A WIDGET USES IT (the shell's JavaScript tab)
 *   dmAPI.loadScript(CORE_URL, function () {
 *       window.ResmarkCore.productCard.versions['0.1.0'].init(element, data, api, options);
 *   });
 *
 * VERSIONS
 * Every released file registers itself under its own version number, so two
 * widgets on one page can pin different versions without clashing. Never
 * change a released version in place: bump VERSION, tag, and move shells over.
 *
 * MARKUP CONTRACT (0.1.0)
 * init() finds everything by the rm-* classes and ids of product.html as of
 * 2026-12-04, and reads the panel variables from data.config. A shell with a
 * different layout must keep those hooks. (Next step: a documented
 * data-rm-* hook list so layouts can change freely.)
 *
 * SOURCE: generated from Widgets/product-widget/product.js (2026-12-04 build).
 * The function body below is that file's runOnReady callback, unchanged.
 */
(function (w) {
    var VERSION = '0.1.0';
    var RC = w.ResmarkCore = w.ResmarkCore || {};
    var mod = RC.productCard = RC.productCard || {};
    mod.versions = mod.versions || {};
    if (mod.versions[VERSION]) { return; } // this version is already on the page

    // ── The product card behavior. Body = product-widget/product.js, unchanged
    //    (kept at its original indentation so the two files diff cleanly). ──
    function run(element, data, api) {
    const dataConfig = data?.config || {};
    const {
        productList,
        widget_layout,
        columnCount,
        columnCountTablet,
        gridColumnCount,
        gridColumnCountTablet,
        textTransformPrimaryButton,
        textTransformSecondaryButton,
        textTransformProductName,
        textTransformSearchButton,
        textTransformApplyButton,
        productImage,
        imageHeightAutoLayout1,
        imageHeightAutoLayout2,
        imageHeightAutoLayout3,
        imageHeightAutoLayout4,
        imageHeightAutoLayout5,
        imageAltTag1,
        dividerColor,
        dividerWidth,
        dividerStyle,
        urlParameter,
        showBullets,
        secondaryBtnText,
        primaryBtnText,
        bulletPos_Duration,
        bulletPos_Begins,
        bulletPos_Operates,
        bulletPos_Age,
        bulletPos_Location,
        bulletPos_Activity,
        bulletPos_Difficulty,
        bulletPos_Distance,
        // ── Search / Filter / Sort / Pagination panel variables ──────────
        showFilterBarV2,
        showSearchInput,
        searchFields,
        allPillLabel,
        showResultsCount,
        resultsCountTemplate,
        productsPerPage,
        productsPerPageCustom,
        limitProducts,
        showPagination,
        multiCatEnabled,
        // ── Global filter engine (2026-09-22) ───────────────────────────
        showSort,
        sortPriceAscLabel,
        sortPriceDescLabel,
        filterStyle,
        filterMobileStyle,
        filterUrlSync,
        showFilterOnly,
        searchRedirectPage,
        sidebarTitle,
        sidebarSticky,
        sidebarShowCounts,
        sidebarClearAllLabel,
        // ── Filter options (2026-09-23) ─────────────────────────────────
        // Options come ONLY from the Connect Data-bound filterList, one filter
        // per column, each with its own Show toggle, heading and placeholder.
        // The Manual Filter 1-5 Data Field setup was removed the same day.
        filterList,
        flShowLocation,
        flShowActivityType,
        flShowDuration,
        flShowBegins,
        flShowOperates,
        flShowAgeRequirement,
        flShowDifficulty,
        flShowDistance,
        flLabelLocation,
        flLabelActivityType,
        flLabelDuration,
        flLabelBegins,
        flLabelOperates,
        flLabelAgeRequirement,
        flLabelDifficulty,
        flLabelDistance,
        flPlaceholderLocation,
        flPlaceholderActivityType,
        flPlaceholderDuration,
        flPlaceholderBegins,
        flPlaceholderOperates,
        flPlaceholderAgeRequirement,
        flPlaceholderDifficulty,
        flPlaceholderDistance,
        // Filter order + option order overrides (2026-09-25). Per column:
        // filterPos_<Field> = position number, a Text input like the bullets'
        // bulletPos_* (blank = built-in order);
        // flOptionOrder<Field> = option values to list first, one per line
        // (or separated by semicolons); the rest follow in the default sort.
        filterPos_Location,
        filterPos_ActivityType,
        filterPos_Duration,
        filterPos_Begins,
        filterPos_Operates,
        filterPos_AgeRequirement,
        filterPos_Difficulty,
        filterPos_Distance,
        flOptionOrderLocation,
        flOptionOrderActivityType,
        flOptionOrderDuration,
        flOptionOrderBegins,
        flOptionOrderOperates,
        flOptionOrderAgeRequirement,
        flOptionOrderDifficulty,
        flOptionOrderDistance,
        filterCascade,
        // ── Second list (Custom Trips), rendered in JS ───────────────────
        customTripList,
        enableSecondList,
        // ── Image bleed (2026-09-24) ─────────────────────────────────────
        imageBleed,
        // ── Product tag (2026-09-25) ─────────────────────────────────────
        // Per product (productList rows): productTag, productTagBgColor,
        // productTagTextColor. Placement/case/background are read by the
        // template; JS only needs these two.
        showProductTag,
        tagPosition
    } = dataConfig;

    console.log(dividerColor);
    // Filter List column names -> the data-attribute stampProductFields() puts on cards
    const FIELD_ATTR_MAP = {
        'activityType':       'data-activity-type',
        'txt_Location':       'data-location',
        'txt_Duration':       'data-txt-duration',
        'txt_Begins':         'data-txt-begins',
        'txt_Operates':       'data-txt-operates',
        'txt_AgeRequirement': 'data-txt-age-requirement',
        'txt_Difficulty':     'data-txt-difficulty',
        'txt_Distance':       'data-txt-distance',
        'productName':        'data-product-name',
        'productCode':        'data-product-code'
    };

    // ── Second list (Custom Trips) ───────────────────────────────────────
    // A second Connect Data-bound list is delivered by Duda as a plain ARRAY on
    // data.config.customTripList (keyed by this widget's field names) — NOT
    // resolved into a server-side Handlebars {{#each}}. Rendering it via
    // Handlebars injects Duda binding markup into HTML attributes and corrupts
    // the card tag (the "data-price=…" text that leaked above the image), and
    // only resolves when collection column names happen to match. So we build
    // the custom cards here in JS instead, by cloning a rendered product card.
    // Off by default; only runs when the enableSecondList toggle is truthy.
    const secondListActive = !!enableSecondList && enableSecondList !== 'false';
    buildCustomTripCards();

    // ── Pagination toggle (2026-09-25) ───────────────────────────────────
    // showPagination ON (or unset, so existing instances keep paginating):
    // unchanged — Products Per Page sets the page size and page buttons render.
    // OFF: Products Per Page becomes a hard cap. With no filter bar, every card
    // past the cap is REMOVED from the DOM here, before the slider / grid /
    // button mapping run, so it never renders or joins a carousel. Removing from
    // the end keeps the DOM-position -> productList[index] mapping intact for
    // the cards that stay (custom-trip cards are appended last, so products win).
    // With the filter bar on, the cards must stay in the DOM so filters can
    // match them; createPresenter() then shows only the first N results and
    // draws no page buttons.
    const paginationOn = showPagination !== false && showPagination !== 'false';
    const filterEngineWillRun = !!element.querySelector('.rm-filter-bar') &&
        filterStyle !== 'none' && showFilterBarV2 !== false;
    if (!paginationOn && !filterEngineWillRun) limitRenderedCards();

    // Filter-only mode (2026-09-25): the `showFilterOnly` panel toggle.
    // Added synchronously here (not inside the filter engine) so the cards are
    // hidden even if the engine exits early. Only the filter bar is shown.
    const filterOnlyMode = isOn(showFilterOnly, false);
    if (filterOnlyMode) element.classList.add('rm-searchonly');

    // Release the first-paint CSS limit (see product.html / product.css). From
    // here on JS owns which cards show (pagination, filters, carousel). Pagination-
    // only runs synchronously and the filter engine a microtask later — both
    // before the next paint, so nothing flashes in between.
    element.querySelectorAll('[data-rm-limit]').forEach(function(n) { n.removeAttribute('data-rm-limit'); });

    // The index-mapped helpers (addLinkSecondaryButton, stampCollectionFields)
    // map DOM position -> productList[index]. Custom cards are built and fully
    // populated by buildCustomTripCards(), so they are excluded here to keep the
    // product index alignment intact. Dividers include custom cards so their
    // styling matches.
    const primaryButtons = Array.from(element.querySelectorAll('.rm-primary-btn'));
    const secondaryButtons = Array.from(element.querySelectorAll('.rm-product-container:not([data-list-source="custom"]) .rm-secondary-btn'));
    const dividers = Array.from(element.querySelectorAll('.rm-line-divider'));

    // sliderApi is non-null for layout_4 only. When it exists the filter engine
    // hands it the filtered card list instead of paginating — the carousel and
    // the pagination renderer both drive style.display and would otherwise fight
    // over the same cards.
    let sliderApi = null;
    if (widget_layout === 'layout_4') sliderApi = initializeProductSlider();
    else if (widget_layout === 'layout_5') initializeProductGrid();

    textTransform();
    addLinkSecondaryButton();
    normalizePrimaryButtonText();
    normalizeSecondaryButtonText();
    setImageHeightToAuto();
    reorderProductBullets();

    // Image bleed: product.html adds .rm-image-bleed when the toggle is on; the
    // CSS pulls each image container out by the card's padding. The padding can
    // come from the Design-panel slider, so measure it and hand it to the CSS.
    initImageBleed();

    // Product tags: apply each row's own colors, drop empty tags, and measure
    // the half-height a straddling tag hangs below the image.
    initProductTags();

    // The filter bar markup is always emitted; honour the toggles here so a
    // missing or mistyped panel variable can never make the bar vanish silently.
    applyFilterBarVisibility();

    // Writes the canonical data-* values onto each card from productList.
    // MUST run before anything reads those attributes — the template no longer
    // emits them (see stampProductFields for why).
    stampProductFields();

    // Fills the card images' empty alt="" (product.html has no alt on purpose -
    // see applyProductImageAlt for why). Runs after the custom cards are built.
    applyProductImageAlt();

    // Makes every field on a Connect Data-bound product filterable (see below).
    // Must run before the filter engine builds its pills.
    stampCollectionFields();

    // Filtering reorders the DOM, so it must run AFTER addLinkSecondaryButton()
    // (which maps buttons to productList by their original DOM position).
    //
    // NOTE: the engine is chosen by `filterStyle`, never by widget_layout — the
    // whole point of the 2026-09-22 rewrite. Every layout filters identically;
    // only the DISPLAY of results differs, and createPresenter owns that.
    //
    // The bar is only in the DOM when the showFilterBarV2 toggle is on — product.html
    // wraps it in an if-block (2026-09-23) so a disabled bar never flashes on load.
    // Key off what actually rendered, so the JS and the template can never disagree
    // (e.g. a missing toggle: the template drops the bar, the JS must not try to
    // build filters into it).
    const filterBarRendered = !!element.querySelector('.rm-filter-bar');
    if (filterStyle === 'none' || showFilterBarV2 === false || !filterBarRendered) {
        applyFilterBarVisibility();
        initPaginationOnly();
    } else {
        // Deferred one microtask ON PURPOSE. The engine reads `const` tables
        // declared further down this callback (COLLECTION_FILTERS, FIELD_LABELS,
        // MONTH_NAMES, cascadeOn...). Called synchronously here they are still in
        // the temporal dead zone and init throws "Cannot access ... before
        // initialization". It used to run behind detectFilterFields()'s promise,
        // which hid this; that function went with the Manual option (2026-09-23).
        Promise.resolve().then(initGlobalFilter);
    }

    // ✅ NEW: Hide bullet lists if toggle is off
    if (showBullets === false) {
        const bullets = element.querySelectorAll('.rm-product-description .defaultList');
        bullets.forEach(ul => ul.style.display = 'none');
    }
    dividers.forEach(divider => {
        divider.setAttribute(
            'style',
            `border-bottom-color: ${dividerColor} !important; border-bottom: ${dividerWidth}px ${dividerStyle}`
        );
    });

    // ══ Search, Filter & Sort ════════════════════════════════════════════
    // Ported from the sibling product widget. Works on every layout (1-6).
    // Every query is scoped to `element`, so the fixed ids in product.html are
    // safe even with several instances of the widget on one page.

    // Duda's connected data renders as "key|displayValue" inside data-*
    // attributes on block elements (documented in the workspace CLAUDE.md).
    // Match on the key; label pills with the display half.
    function attrKey(raw) {
        return String(raw == null ? '' : raw).split('|')[0].trim();
    }

    function attrLabel(raw) {
        const parts = String(raw == null ? '' : raw).split('|');
        return (parts.length > 1 ? parts.slice(1).join('|') : parts[0]).trim();
    }

    function cardKey(card, attr) {
        return attrKey(card.getAttribute(attr));
    }

    // Known widget fields keep their established attribute names; anything else
    // (a raw collection field the site owner typed in) gets a sanitised
    // `data-cf-*` name matching what stampCollectionFields() writes.
    function fieldToAttr(field) {
        return FIELD_ATTR_MAP[field] || ('data-cf-' + sanitizeFieldName(field));
    }

    // First non-blank of the arguments, trimmed
    function trimOr() {
        for (let i = 0; i < arguments.length; i++) {
            const v = String(arguments[i] == null ? '' : arguments[i]).trim();
            if (v) return v;
        }
        return '';
    }

    function sanitizeFieldName(field) {
        return String(field || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }

    function applyFilterBarVisibility() {
        const bar = element.querySelector('.rm-filter-bar');
        if (bar && showFilterBarV2 === false) bar.style.display = 'none';
        const searchWrap = element.querySelector('.rm-search-wrapper');
        if (searchWrap && showSearchInput === false) searchWrap.style.display = 'none';
    }

    // ── Product field stamping (2026-09-22) ──────────────────────────────
    // These data-* values USED to be written straight into the card tag in
    // product.html as data-txt-begins="{{txt_Begins}}" etc. That is unsafe: when
    // a field is bound through Connect Data, Duda can inject binding markup into
    // the ATTRIBUTE VALUE. The first `>` inside that markup closes the card's
    // opening tag early, so the remaining attributes leak onto the page as
    // visible text — the reported
    //   " data-txt-operates="" data-txt-age-requirement="Age 9+" ... ">
    // — and, worse, every attribute after the break is silently LOST, so filters
    // on Operates / Age Requirement / Difficulty / Distance quietly match nothing.
    // Same root cause as the 2026-08-17 Custom Trips leak; same fix: never put
    // connected data in an attribute, stamp it from JS where setAttribute escapes
    // the value properly. product.html now emits only data-product-index.
    function stampProductFields() {
        if (!Array.isArray(productList) || !productList.length) return;
        const map = {
            productCode:        'data-product-code',
            productName:        'data-product-name',
            priceAmount1:       'data-price',
            activityType:       'data-activity-type',
            txt_Location:       'data-location',
            txt_Duration:       'data-txt-duration',
            txt_Begins:         'data-txt-begins',
            txt_Operates:       'data-txt-operates',
            txt_AgeRequirement: 'data-txt-age-requirement',
            txt_Difficulty:     'data-txt-difficulty',
            txt_Distance:       'data-txt-distance'
        };
        // Custom Trips cards populate their own attributes in buildCustomTripCards().
        const cards = Array.from(element.querySelectorAll('.rm-product-container:not([data-list-source="custom"])'));
        cards.forEach(function(card, domIndex) {
            // Prefer the index the template stamped; fall back to DOM position so
            // an older cached product.html still maps correctly.
            const attrIndex = parseInt(card.getAttribute('data-product-index'), 10);
            const item = productList[isNaN(attrIndex) ? domIndex : attrIndex];
            if (!item) return;
            Object.keys(map).forEach(function(field) {
                const raw = item[field];
                if (raw === undefined || raw === null) return;
                const val = String(raw);
                // Strip any markup the platform injected before it reaches an
                // attribute — the value is only ever used for matching/labelling.
                const clean = val.indexOf('<') === -1 ? val : val.replace(/<[^>]*>/g, '').trim();
                card.setAttribute(map[field], clean);
            });
        });
    }

    // ── Card image alt text (2026-11-30) ─────────────────────────────────
    // product.html renders <img class="rm-product-image"> with no alt, so every
    // card image shipped alt="" (~1,182 site-wide). The alt is set HERE and not
    // in the template for the same reason as stampProductFields: a Connect
    // Data-bound value inside an HTML attribute can get binding markup injected
    // and break the tag. Priority per card: the row's own alt field
    // (imageAltTag1 / imageAltTag / altText / alt) -> productName (markup
    // stripped, entities decoded) -> the card's rendered title text.
    // A non-empty alt that is already there is never overwritten. Custom Trips
    // cards set their own alt in buildCustomTripCards().
    function applyProductImageAlt() {
        const cleanText = function(raw) {
            if (raw === undefined || raw === null) return '';
            let val = String(raw);
            if (/[<&]/.test(val)) {
                // DOMParser builds an inert document: nothing in it loads or runs.
                val = new DOMParser().parseFromString(val, 'text/html').body.textContent || '';
            }
            return val.replace(/\s+/g, ' ').trim();
        };
        const rows = Array.isArray(productList) ? productList : [];
        const cards = Array.from(element.querySelectorAll('.rm-product-container:not([data-list-source="custom"])'));
        cards.forEach(function(card, domIndex) {
            const img = card.querySelector('.rm-product-image');
            if (!img || cleanText(img.getAttribute('alt'))) return;
            const attrIndex = parseInt(card.getAttribute('data-product-index'), 10);
            const item = rows[isNaN(attrIndex) ? domIndex : attrIndex] || {};
            let alt = '';
            ['imageAltTag1', 'imageAltTag', 'altText', 'alt', 'productName'].some(function(k) {
                alt = cleanText(item[k]);
                return !!alt;
            });
            if (!alt) {
                const titleEl = Array.from(card.querySelectorAll('.rm-product-name'))
                    .find(function(n) { return !n.querySelector('img') && cleanText(n.textContent); });
                if (titleEl) alt = cleanText(titleEl.textContent);
            }
            if (alt) img.setAttribute('alt', alt);
        });
    }

    // ── Collection field auto-detection ──────────────────────────────────
    // When the Products list is bound to a collection via Connect Data, every
    // collection column arrives resolved on each productList row — including
    // columns this widget has no panel input for. Stamp them all onto the card
    // as `data-cf-<field>` so ANY of them can drive a filter, without needing a
    // matching {{data-*}} attribute in product.html for each one.
    //
    // Runs at init, when DOM order still matches productList order (the filter
    // engine reorders cards later, which is why this cannot be deferred).
    function stampCollectionFields() {
        if (!Array.isArray(productList) || !productList.length) return;
        // Product cards only — custom cards are stamped by buildCustomTripCards().
        const cards = Array.from(element.querySelectorAll('.rm-product-container:not([data-list-source="custom"])'));
        const detected = new Set();

        cards.forEach(function(card, idx) {
            const prod = productList[idx];
            if (!prod || typeof prod !== 'object') return;
            // Remember the original index so later lookups survive reordering
            if (card.dataset.productListIndex === undefined) {
                card.dataset.productListIndex = idx;
            }
            Object.keys(prod).forEach(function(key) {
                const raw = prod[key];
                // Only scalar text/number columns make sense as filter values
                if (typeof raw !== 'string' && typeof raw !== 'number') return;
                const val = String(raw).trim();
                if (!val) return;
                detected.add(key);
                // Never clobber a value Handlebars already stamped
                const knownAttr = FIELD_ATTR_MAP[key];
                if (knownAttr && (card.getAttribute(knownAttr) || '').trim()) return;
                card.setAttribute(knownAttr || ('data-cf-' + sanitizeFieldName(key)), val);
            });
        });

        if (detected.size) {
            // Printed so the exact field names can be copied into the panel's
            // "Custom Field Name" boxes — collection columns are rarely guessable.
            console.log('[rmProduct] filterable fields on this widget:',
                        Array.from(detected).sort().join(', '));
        }
    }
    // ── End Collection field auto-detection ──────────────────────────────

    // ── Second list (Custom Trips) renderer ──────────────────────────────
    // Builds one card per data.config.customTripList row by CLONING a rendered
    // product card, so every layout (1-6) and every global display toggle is
    // inherited automatically — we only swap the per-row values. Runs before the
    // slider/grid/filter init so the custom cards join the same pool. Cards are
    // clean JS-built DOM, so none of Duda's second-list Handlebars/attribute
    // quirks apply. Field reads are alias-tolerant: they accept this widget's
    // ct-prefixed field names first, then plain and snake_case fallbacks, so the
    // list works whether or not the Custom Trips columns match the Products ones.
    function buildCustomTripCards() {
        if (!secondListActive) return;
        const rows = Array.isArray(customTripList) ? customTripList : [];
        if (!rows.length) return;

        const container = element.querySelector('.rm-widget-container');
        if (!container) return;
        const template = container.querySelector('.rm-product-container:not([data-list-source="custom"])');
        if (!template) {
            console.warn('[rmProduct] Custom Trips: no product card to clone — need at least one product in the main list.');
            return;
        }

        // Diagnostic: exact shape of the delivered array (keys of the first row).
        console.log('[rmProduct] customTripList rows:', rows.length,
                    '| first row keys:', rows[0] && typeof rows[0] === 'object' ? Object.keys(rows[0]).join(', ') : '(none)');

        function pick(row, names) {
            for (let i = 0; i < names.length; i++) {
                const v = row[names[i]];
                if (v != null && String(v).trim() !== '') return v;
            }
            return '';
        }
        function urlOf(v) {
            if (!v) return '';
            if (typeof v === 'object') return v.href || v.url || v.raw_url || v.value || '';
            return v;
        }
        function setText(el, val) { if (el) el.textContent = val == null ? '' : val; }
        function setHTML(el, val) { if (el) el.innerHTML = val == null ? '' : val; }

        rows.forEach(function(row) {
            row = row || {};
            const card = template.cloneNode(true);
            card.setAttribute('data-list-source', 'custom');
            card.removeAttribute('data-product-list-index');

            const name  = pick(row, ['ctProductName','productName','product_name','name','title']);
            const code  = pick(row, ['ctProductCode','productCode','product_code','code']);
            const price = pick(row, ['ctPriceAmount1','priceAmount1','price','price_amount']);
            const price2= pick(row, ['ctPriceAmount2','priceAmount2']);
            const act   = pick(row, ['ctActivityType','activityType','activity_type','activity_type_s']);
            const loc   = pick(row, ['ctTxt_Location','txt_Location','location']);
            const dur   = pick(row, ['ctTxt_Duration','txt_Duration','duration']);
            const beg   = pick(row, ['ctTxt_Begins','txt_Begins','begins']);
            const ops   = pick(row, ['ctTxt_Operates','txt_Operates','operates']);
            const age   = pick(row, ['ctTxt_AgeRequirement','txt_AgeRequirement','age_requirement']);
            const diff  = pick(row, ['ctTxt_Difficulty','txt_Difficulty','difficulty']);
            const dist  = pick(row, ['ctTxt_Distance','txt_Distance','distance']);
            const img   = urlOf(pick(row, ['ctProductImage','productImage','product_image','primary_image','image']));
            const desc  = pick(row, ['ctProductDescription','productDescription','description']);
            const sub   = pick(row, ['ctSubHeader','subHeader','sub_header']);
            const link  = urlOf(pick(row, ['ctSecondaryBtnLink','secondaryBtnLink','secondary_button_link','url','page_url','link']));
            const p1lbl = pick(row, ['ctPriceLabel1','priceLabel1']);
            const p2lbl = pick(row, ['ctPriceLabel2','priceLabel2']);

            // data-* attributes drive the shared filter / sort / pagination pool.
            card.setAttribute('data-product-code', code);
            card.setAttribute('data-product-name', name);
            card.setAttribute('data-price', String(price).replace(/[^0-9.]/g, ''));
            card.setAttribute('data-activity-type', act);
            card.setAttribute('data-location', loc);
            card.setAttribute('data-txt-duration', dur);
            card.setAttribute('data-txt-begins', beg);
            card.setAttribute('data-txt-operates', ops);
            card.setAttribute('data-txt-age-requirement', age);
            card.setAttribute('data-txt-difficulty', diff);
            card.setAttribute('data-txt-distance', dist);

            // Title link(s): the image anchor + the header anchor both carry
            // .rm-product-name; set text only on the text one (no <img> child).
            Array.from(card.querySelectorAll('a.rm-product-name')).forEach(function(a) {
                if (link) a.setAttribute('href', link);
                if (!a.querySelector('img')) setText(a, name);
            });

            const imgEl = card.querySelector('.rm-product-image');
            if (imgEl) { imgEl.setAttribute('src', img); imgEl.setAttribute('alt', name); }

            // Product tag: the clone carries the template product's tag — drop it
            // and build this row's own (initProductTags() styles it later).
            Array.from(card.querySelectorAll('.rm-product-tag')).forEach(function(t) { t.remove(); });
            const tagTxt = pick(row, ['ctProductTag','productTag','tag']);
            // Blank values are dropped again by initProductTags() (isBlankTag).
            if (tagTxt && isOn(showProductTag, false)) {
                const tag = document.createElement('div');
                const inline = tagPosition === 'inline';
                tag.className = 'rm-product-tag rm-product-tag--' + (inline ? 'inline' : 'overlap');
                const tText = document.createElement('span');
                tText.className = 'rm-tag-text';
                tText.innerHTML = tagTxt;
                tag.appendChild(tText);
                [['rm-tag-bg', ['ctProductTagBgColor','productTagBgColor','colorCode']],
                 ['rm-tag-color', ['ctProductTagTextColor','productTagTextColor']]].forEach(function(d) {
                    const sp = document.createElement('span');
                    sp.className = 'rm-tag-data ' + d[0];
                    sp.hidden = true;
                    sp.textContent = pick(row, d[1]);
                    tag.appendChild(sp);
                });
                const host = inline ? card.querySelector('.rm-product-details-text')
                                    : card.querySelector('.rm-product-image-container');
                if (host) {
                    if (inline) host.insertBefore(tag, host.firstChild);
                    else host.appendChild(tag);
                }
            }

            setHTML(card.querySelector('.rm-product-sub-header'), sub);
            setHTML(card.querySelector('.rm-product-description'), desc);
            setHTML(card.querySelector('.rm-product-location'), loc); // layout_6 standalone location

            // Bullets: keep the <strong>Label:</strong>, swap the trailing value.
            const bulletVals = { duration: dur, begins: beg, operates: ops, age: age,
                                 location: loc, activity: act, difficulty: diff, distance: dist };
            Object.keys(bulletVals).forEach(function(k) {
                const li = card.querySelector('.rm-product-bullets li[data-bullet="' + k + '"]');
                if (!li) return;
                const strong = li.querySelector('strong');
                li.innerHTML = (strong ? strong.outerHTML : '') + ' ' + (bulletVals[k] == null ? '' : bulletVals[k]);
            });

            // Prices (first container = price 1, second = price 2 when present).
            const priceEls = card.querySelectorAll('.rm-product-price');
            if (priceEls[0]) setHTML(priceEls[0], price);
            if (priceEls[1]) setHTML(priceEls[1], price2);
            const priceLabelEls = card.querySelectorAll('.rm-product-price-label');
            if (priceLabelEls[0] && p1lbl) setHTML(priceLabelEls[0], p1lbl);
            if (priceLabelEls[1] && p2lbl) setHTML(priceLabelEls[1], p2lbl);

            // Learn More (secondary) link -> the custom trip's own page.
            Array.from(card.querySelectorAll('.rm-secondary-btn')).forEach(function(a) {
                if (link) a.setAttribute('href', link);
            });

            // Primary button (identical-to-products): point cart button / checkout
            // link at this row's product code instead of the cloned product's.
            Array.from(card.querySelectorAll('rm-cart-button')).forEach(function(b) {
                b.setAttribute('product-code', code);
            });
            Array.from(card.querySelectorAll('.rm-primary-btn')).forEach(function(a) {
                const href = a.getAttribute('href') || '';
                if (href.indexOf('product=') !== -1) {
                    a.setAttribute('href', href.replace(/product=[^&]*/, 'product=' + encodeURIComponent(code)));
                }
            });

            container.appendChild(card);
        });
    }
    // ── End Second list (Custom Trips) renderer ──────────────────────────

    function camelToKebab(str) {
        // activityType -> activity-type
        return String(str || '').replace(/([A-Z])/g, '-$1').toLowerCase();
    }

    function parsePrice(str) {
        const num = parseFloat(String(str || '').replace(/[^0-9.]/g, ''));
        return isNaN(num) ? 0 : num;
    }

    // limitProducts (2026-09-25): OFF = show every product (no page size, no
    // cap, no page buttons). ON or unset = Products Per Page applies, so
    // instances pasted before the panel input exists keep today's behaviour.
    // Read directly here (not via a const) because getPerPage() is called from
    // limitRenderedCards() near the top of the callback. A large finite number
    // (not Infinity) keeps the page math in showPage() free of NaN.
    function getPerPage() {
        if (limitProducts === false || limitProducts === 'false') return Number.MAX_SAFE_INTEGER;
        const custom = parseInt(productsPerPageCustom, 10);
        if (custom > 0) return custom;
        return parseInt(productsPerPage, 10) || 9;
    }

    // Pagination off + no filter bar: drop every card past Products Per Page.
    function limitRenderedCards() {
        const container = element.querySelector('.rm-widget-container');
        if (!container) return;
        const cards = Array.from(container.querySelectorAll('.rm-product-container'));
        cards.slice(getPerPage()).forEach(function(card) { card.remove(); });
    }

    function getSearchFields() {
        if (searchFields === 'name') return ['name'];
        if (searchFields === 'code') return ['code'];
        return ['name', 'code'];
    }

    function setNoResults(hasResults) {
        const noResultsEl = element.querySelector('#rm-no-results');
        if (!noResultsEl) return;
        noResultsEl.style.display = hasResults ? 'none' : '';
    }

    function scrollToTop() {
        const anchor = element.querySelector('.rm-filter-bar') || element;
        anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function getPageNumbers(current, total) {
        const pages = [];
        if (total <= 7) {
            for (let i = 1; i <= total; i++) pages.push(i);
            return pages;
        }
        if (current <= 4) {
            for (let i = 1; i <= 5; i++) pages.push(i);
            pages.push('...', total);
        } else if (current >= total - 3) {
            pages.push(1, '...');
            for (let i = total - 4; i <= total; i++) pages.push(i);
        } else {
            pages.push(1, '...', current - 1, current, current + 1, '...', total);
        }
        return pages;
    }

    // Builds the "Showing N tours" line. Returns nothing when the count is off.
    function renderResultsCount(resultsCount, count, keepRowVisible) {
        if (!resultsCount) return;
        let countSpan = resultsCount.querySelector('.rm-results-count-text');
        if (showResultsCount === false) {
            if (countSpan) countSpan.innerHTML = '';
            else resultsCount.innerHTML = '';
            // In multi-cat mode the reset link lives in this row, so the row has
            // to stay laid out even when the count text is switched off.
            resultsCount.style.display = keepRowVisible ? 'flex' : 'none';
            return;
        }
        const template = resultsCountTemplate || 'Showing <strong>{count}</strong> {tours}';
        const html = template
            .replace('{count}', count)
            .replace('{tours}', count === 1 ? 'tour' : 'tours');
        if (!countSpan) {
            countSpan = document.createElement('span');
            countSpan.className = 'rm-results-count-text';
            resultsCount.insertBefore(countSpan, resultsCount.firstChild);
        }
        countSpan.innerHTML = html;
        resultsCount.style.display = keepRowVisible ? 'flex' : '';
    }

    // Decides how a filtered list of cards gets displayed:
    //   layout_4 -> hand the list to the carousel, which owns display + order
    //   others   -> paginate; or show everything when there is no pagination node
    function createPresenter(allCards, widgetContainer, paginationContainer) {
        const perPage = getPerPage();
        let currentVisible = allCards.slice();

        function showPage(page) {
            const snapshot = currentVisible;
            const totalPages = Math.max(1, Math.ceil(snapshot.length / perPage));
            // display:'' restores whatever the stylesheet declares for this
            // layout (flex for 1-4, grid for 6) — never hardcode a value here.
            allCards.forEach(function(card) { card.style.display = 'none'; });
            const start = (page - 1) * perPage;
            snapshot.slice(start, start + perPage).forEach(function(card) {
                card.style.display = '';
                widgetContainer.appendChild(card);
            });
            renderPageButtons(page, totalPages);
        }

        function renderPageButtons(page, totalPages) {
            paginationContainer.innerHTML = '';
            if (totalPages <= 1) return;

            const prevBtn = document.createElement('button');
            prevBtn.className = 'rm-page-btn rm-page-btn--prev';
            prevBtn.innerHTML = '&#8249;';
            prevBtn.setAttribute('aria-label', 'Previous page');
            prevBtn.disabled = page === 1;
            prevBtn.addEventListener('click', function() {
                if (page > 1) { showPage(page - 1); scrollToTop(); }
            });
            paginationContainer.appendChild(prevBtn);

            getPageNumbers(page, totalPages).forEach(function(num) {
                if (num === '...') {
                    const ellipsis = document.createElement('span');
                    ellipsis.className = 'rm-page-btn rm-page-btn--ellipsis';
                    ellipsis.textContent = '…';
                    paginationContainer.appendChild(ellipsis);
                    return;
                }
                const btn = document.createElement('button');
                btn.className = 'rm-page-btn' + (num === page ? ' rm-page-btn--active' : '');
                btn.textContent = num;
                btn.addEventListener('click', function() {
                    if (num !== page) { showPage(num); scrollToTop(); }
                });
                paginationContainer.appendChild(btn);
            });

            const nextBtn = document.createElement('button');
            nextBtn.className = 'rm-page-btn rm-page-btn--next';
            nextBtn.innerHTML = '&#8250;';
            nextBtn.setAttribute('aria-label', 'Next page');
            nextBtn.disabled = page === totalPages;
            nextBtn.addEventListener('click', function() {
                if (page < totalPages) { showPage(page + 1); scrollToTop(); }
            });
            paginationContainer.appendChild(nextBtn);
        }

        return {
            show: function(visible) {
                currentVisible = visible;
                setNoResults(visible.length > 0);
                // Pagination off: only the first perPage results are ever shown.
                const shown = paginationOn ? visible : visible.slice(0, perPage);
                if (sliderApi) { sliderApi.setCards(shown); return; }
                if (paginationContainer && paginationOn) { showPage(1); return; }
                if (paginationContainer) paginationContainer.innerHTML = '';
                allCards.forEach(function(card) { card.style.display = 'none'; });
                shown.forEach(function(card) {
                    card.style.display = '';
                    widgetContainer.appendChild(card);
                });
            }
        };
    }

    // Pagination without any filter bar — used when showFilterBarV2 is off.
    function initPaginationOnly() {
        const widgetContainer = element.querySelector('.rm-widget-container');
        const paginationContainer = element.querySelector('#rm-pagination');
        if (!widgetContainer || !paginationContainer) return;
        const allCards = Array.from(widgetContainer.querySelectorAll('.rm-product-container'));
        if (allCards.length <= getPerPage()) return;
        // layout_4 already pages through its cards via the carousel arrows.
        if (sliderApi) return;
        createPresenter(allCards, widgetContainer, paginationContainer).show(allCards.slice());
    }


    // Shared by the pill presentation and anything else that needs a pill.
    function createPill(label, isActive, className) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = className + (isActive ? ' ' + className + '--active' : '');
        btn.textContent = label;
        return btn;
    }

    // ══ Global Filter Engine ═════════════════════════════════════════════
    // ONE filter system for every layout (1-6). Ported from the Tour Card Grid
    // widget, where the good engine was locked to layout_5 and three weaker
    // copies served the other layouts. Here nothing is gated on widget_layout:
    // `filterStyle` picks the presentation, every layout gets identical
    // filtering capability, and the only layout-dependent step is how results
    // are displayed — which createPresenter() already owns (layout_4 hands the
    // filtered list to the carousel; every other layout paginates).
    //
    // Shape:
    //   resolveFilterModel()  -> what to filter on + the values available
    //   computeVisible()      -> the shared matcher (used by all presentations)
    //   renderDropdowns/Pills/Sidebar() -> presentation only; no filter logic
    //   readUrlState/writeUrlState()    -> shareable + bookmarkable filter state
    //   initGlobalFilter()    -> orchestrates the above
    // Presentations differ ONLY in how controls are drawn. Matching, sorting,
    // counting, pagination and no-results are shared, so they cannot drift.

    const FILTER_COUNT = 5;

    // Multiple selections per filter. Only an explicit false turns it off, so an
    // instance that never had the toggle keeps multi-select.
    // Before 2026-09-22 this variable was read nowhere — the toggle existed in
    // the panel and did nothing but drive Duda's conditional display.
    const allowMultiSelect = multiCatEnabled !== false && multiCatEnabled !== 'false';

    // The single place selection semantics live, so dropdowns, pills and the
    // sidebar cannot drift apart: multi-select toggles, single-select replaces.
    function toggleSelection(set, id) {
        if (allowMultiSelect) {
            if (set.has(id)) set.delete(id); else set.add(id);
            return;
        }
        const had = set.has(id);
        set.clear();
        if (!had) set.add(id);
    }
    const URL_FIELD_PREFIX = 'rm_f_';

    // Effective presentation for the current viewport. filterMobileStyle
    // overrides filterStyle at <=480px unless it is 'inherit'.
    function getEffectiveFilterStyle() {
        const isMobile = window.innerWidth <= 480;
        if (isMobile && filterMobileStyle && filterMobileStyle !== 'inherit') {
            return filterMobileStyle;
        }
        return legacyFilterStyle();
    }

    // Instances with no `filterStyle` set get the multi-select dropdown bar.
    function legacyFilterStyle() {
        if (filterStyle) return filterStyle;
        // No panel input yet (or an instance configured before the rewrite).
        // Default to the multi-select dropdown bar — that is the presentation
        // this engine was ported to provide. Set filterStyle to "pills" in the
        // panel to get the old pill rows back.
        return 'dropdowns';
    }

    // Friendly names (default headings) for the Filter List columns.
    const FIELD_LABELS = {
        txt_Location:       'Location',
        activityType:       'Activity Type',
        txt_Duration:       'Duration',
        txt_Begins:         'Begins',
        txt_Operates:       'Operates',
        txt_AgeRequirement: 'Age Requirement',
        txt_Difficulty:     'Difficulty',
        txt_Distance:       'Distance',
        txt_Months:         'Months',
        txt_Guests:         'Guests',
        productName:        'Product Name',
        productCode:        'Product Code'
    };

    // Placeholders for the shipped fields. Written out rather than pluralised,
    // because naive pluralisation produced "All Operateses" / "All Age Requirements".
    const FIELD_PLACEHOLDERS = {
        txt_Location:       'All Locations',
        activityType:       'All Activities',
        txt_Duration:       'All Durations',
        txt_Begins:         'Any Departure',
        txt_Operates:       'Any Season',
        txt_AgeRequirement: 'Any Age',
        txt_Difficulty:     'All Difficulties',
        txt_Distance:       'All Distances',
        txt_Months:         'Any Month',
        txt_Guests:         'Any Group Size',
        productName:        'Any Product',
        productCode:        'Any Code'
    };

    // Conservative pluraliser, used only for collection columns we have no
    // written-out placeholder for.
    function pluralize(word) {
        const w = String(word || '');
        if (!w) return w;
        if (/(s|x|z|ch|sh)$/i.test(w)) return w;            // already plural-ish; leave it
        if (/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + 'ies';
        return w + 's';
    }

    function defaultPlaceholder(field, label) {
        if (FIELD_PLACEHOLDERS[field]) return FIELD_PLACEHOLDERS[field];
        const words = String(label || '').split(' ');
        if (!words.length || !words[0]) return 'All';
        words[words.length - 1] = pluralize(words[words.length - 1]);
        return 'All ' + words.join(' ');
    }

    // Sort option values numerically when most of them lead with a number
    // ("2 hours" before "10 hours"), alphabetically otherwise.
    //
    // Month values ("January", "Feb", "Sept", "June 2027", "May - September")
    // sort in CALENDAR order, checked before the numeric rule so a year in the
    // value can't turn it into a number sort. A 4-digit year, when present,
    // sorts first so "Dec 2026" comes before "Jan 2027".
    const MONTH_NAMES = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
                         'august', 'september', 'october', 'november', 'december'];

    // 0-11 for a value that starts with a month name or abbreviation, else -1.
    // The word must be a 3+ letter prefix of the full name, so "Mar"/"Sept"
    // count but "Marathon" does not.
    function monthIndex(s) {
        const m = String(s).trim().match(/^([a-z]+)\.?/i);
        if (!m || m[1].length < 3) return -1;
        const word = m[1].toLowerCase();
        for (let i = 0; i < 12; i++) {
            if (MONTH_NAMES[i].indexOf(word) === 0) return i;
        }
        return -1;
    }

    function sortFilterValues(values) {
        function leadingNum(s) {
            const m = String(s).match(/(\d+(\.\d+)?)/);
            return m ? parseFloat(m[1]) : null;
        }
        const arr = Array.from(values);

        const months = arr.filter(function(v) { return monthIndex(v) !== -1; }).length;
        if (arr.length > 0 && months >= Math.ceil(arr.length * 0.5)) {
            const yearOf = function(s) {
                const y = String(s).match(/\b(19|20)\d{2}\b/);
                return y ? parseInt(y[0], 10) : 0;
            };
            return arr.sort(function(a, b) {
                const ma = monthIndex(a), mb = monthIndex(b);
                if (ma === -1 && mb === -1) return a.localeCompare(b);
                if (ma === -1) return 1;             // non-month values go last
                if (mb === -1) return -1;
                const ya = yearOf(a), yb = yearOf(b);
                if (ya !== yb) return ya - yb;
                if (ma !== mb) return ma - mb;
                return a.localeCompare(b);
            });
        }

        const numeric = arr.filter(function(v) { return leadingNum(v) !== null; }).length;
        const mostlyNumeric = arr.length > 0 && numeric >= Math.ceil(arr.length * 0.5);
        return arr.sort(function(a, b) {
            if (mostlyNumeric) {
                const na = leadingNum(a), nb = leadingNum(b);
                if (na === null && nb === null) return a.localeCompare(b);
                if (na === null) return 1;
                if (nb === null) return -1;
                return na - nb;
            }
            return a.localeCompare(b);
        });
    }

    // ── Collection-sourced filters (2026-09-23) ──────────────────────────
    // Ported from the "Resmark Products Home" widget: a Connect Data-bound list
    // (filterList) supplies the option values, one filter per column, and each
    // column has its own Show toggle, heading and placeholder. The product CARDS are still what
    // gets filtered; the list only decides which options are offered.
    //
    // Built-in order (below) unless the panel's filterPos_<Field> numbers say
    // otherwise — see orderedFilterDefs(). Show-toggle defaults (used only when the panel input has never
    // been set) mirror the panel defaults: Location / Activity / Duration on.
    const COLLECTION_FILTERS = [
        { field: 'txt_Location', show: flShowLocation, label: flLabelLocation, placeholder: flPlaceholderLocation, order: filterPos_Location, optionOrder: flOptionOrderLocation, defOn: true },
        { field: 'activityType', show: flShowActivityType, label: flLabelActivityType, placeholder: flPlaceholderActivityType, order: filterPos_ActivityType, optionOrder: flOptionOrderActivityType, defOn: true },
        { field: 'txt_Duration', show: flShowDuration, label: flLabelDuration, placeholder: flPlaceholderDuration, order: filterPos_Duration, optionOrder: flOptionOrderDuration, defOn: true },
        { field: 'txt_Begins', show: flShowBegins, label: flLabelBegins, placeholder: flPlaceholderBegins, order: filterPos_Begins, optionOrder: flOptionOrderBegins, defOn: false },
        { field: 'txt_Operates', show: flShowOperates, label: flLabelOperates, placeholder: flPlaceholderOperates, order: filterPos_Operates, optionOrder: flOptionOrderOperates, defOn: false },
        { field: 'txt_AgeRequirement', show: flShowAgeRequirement, label: flLabelAgeRequirement, placeholder: flPlaceholderAgeRequirement, order: filterPos_AgeRequirement, optionOrder: flOptionOrderAgeRequirement, defOn: false },
        { field: 'txt_Difficulty', show: flShowDifficulty, label: flLabelDifficulty, placeholder: flPlaceholderDifficulty, order: filterPos_Difficulty, optionOrder: flOptionOrderDifficulty, defOn: false },
        { field: 'txt_Distance', show: flShowDistance, label: flLabelDistance, placeholder: flPlaceholderDistance, order: filterPos_Distance, optionOrder: flOptionOrderDistance, defOn: false }
    ];

    // Comma lists ("Hiking, Rafting") are split into separate options, the same
    // way the Products Home widget does it. Location is NOT split, because a
    // location like "Moab, UT" is one value that happens to contain a comma
    // (the Products Home widget left Location unsplit for the same reason).
    const NO_SPLIT_FIELDS = { txt_Location: true };

    function isOn(v, fallback) {
        if (v === undefined || v === null || v === '') return fallback;
        return v !== false && v !== 'false';
    }

    // Connected values can arrive as a string, an array, or a small object.
    function toText(v) {
        if (v == null) return '';
        if (Array.isArray(v)) return v.map(toText).filter(Boolean).join(', ');
        if (typeof v === 'object') return toText(v.label || v.value || v.text || v.name || '');
        const s = String(v);
        return s.indexOf('<') === -1 ? s : s.replace(/<[^>]*>/g, '').trim();
    }

    // "Hiking, Rafting" -> [{key:'Hiking', label:'Hiking'}, ...] (or one token
    // when the field is not split). Each token keeps Duda's key|displayValue.
    function valueTokens(raw, field) {
        const text = toText(raw).trim();
        if (!text) return [];
        const parts = NO_SPLIT_FIELDS[field] ? [text] : text.split(',');
        const out = [];
        parts.forEach(function(p) {
            const key = attrKey(p);
            if (key) out.push({ key: key, label: attrLabel(p) || key });
        });
        return out;
    }

    // Lowercased keys a card carries for a filter. Collection filters split the
    // card's value the same way the list values are split, so a product tagged
    // "Hiking, Rafting" shows under both.
    function cardKeysFor(card, cfg) {
        if (!cfg.splitCard) return [cardKey(card, cfg.attr).toLowerCase()];
        return valueTokens(card.getAttribute(cfg.attr), cfg.field)
            .map(function(t) { return t.key.toLowerCase(); });
    }

    function cardMatchesKeys(card, cfg, keySet) {
        const ks = cardKeysFor(card, cfg);
        for (let i = 0; i < ks.length; i++) if (keySet.has(ks[i])) return true;
        return false;
    }

    function cardHasValue(card, cfg, v) {
        const ks = cardKeysFor(card, cfg);
        for (let i = 0; i < v.keys.length; i++) if (ks.indexOf(v.keys[i]) !== -1) return true;
        return false;
    }

    function filterListRows() {
        return Array.isArray(filterList)
            ? filterList.filter(function(r) { return r && typeof r === 'object'; })
            : [];
    }

    // ── Filter order (2026-09-25) ────────────────────────────────────────
    // Each column's filterPos_<Field> (Text input, same idea as bulletPos_*) is a
    // position number: 1 = first. A numbered filter sorts
    // by its number; an un-numbered one keeps its built-in slot (Location = 1,
    // Activity Type = 2 ...). On a tie the numbered one goes first, so setting
    // only "Duration = 1" moves Duration to the front and leaves the rest as they
    // were. The dropdown bar, pills and sidebar all draw from this one model,
    // so they always agree.
    function orderedFilterDefs() {
        return COLLECTION_FILTERS.map(function(def, i) {
            const n = parseInt(toText(def.order).trim(), 10);
            const has = !isNaN(n);
            return { def: def, i: i, key: has ? n : i + 1, has: has };
        }).sort(function(a, b) {
            if (a.key !== b.key) return a.key - b.key;
            if (a.has !== b.has) return a.has ? -1 : 1;
            return a.i - b.i;
        }).map(function(x) { return x.def; });
    }

    // ── Option order override (2026-09-25) ───────────────────────────────
    // flOptionOrder<Field> lists option values to show FIRST, in that order —
    // one per line, or separated by semicolons (not commas: "Moab, UT" is one
    // location). Matching ignores case and extra spaces and checks both the
    // label and the key half of Duda's key|display. Values not listed follow in
    // the default sort (alphabetical; numbers and months in natural order).
    // Listed values that no product carries are simply skipped.
    function optionOrderList(raw) {
        if (raw == null) return [];
        let text = Array.isArray(raw) ? raw.map(toText).join('\n') : String(typeof raw === 'object' ? toText(raw) : raw);
        // Rich-text Large Text arrives as <p>/<br> markup: turn blocks into lines.
        text = text.replace(/<\s*br\s*\/?>/gi, '\n').replace(/<\/\s*(p|div|li)\s*>/gi, '\n')
                   .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
        return text.split(/[\n;]+/).map(function(t) {
            return t.replace(/\s+/g, ' ').trim().toLowerCase();
        }).filter(Boolean);
    }
    function applyOptionOrder(values, raw) {
        const wanted = optionOrderList(raw);
        if (!wanted.length) return values;
        const norm = function(t) { return String(t || '').replace(/\s+/g, ' ').trim().toLowerCase(); };
        const rank = function(v) {
            const names = [norm(v.label), norm(v.id)].concat(v.keys.map(norm));
            for (let i = 0; i < wanted.length; i++) {
                if (names.indexOf(wanted[i]) !== -1) return i;
            }
            return -1;
        };
        const pinned = [], rest = [];
        values.forEach(function(v, i) {
            const r = rank(v);
            if (r === -1) rest.push(v); else pinned.push({ v: v, r: r, i: i });
        });
        pinned.sort(function(a, b) { return a.r - b.r || a.i - b.i; });
        return pinned.map(function(x) { return x.v; }).concat(rest);
    }

    function readCollectionConfigs(allCards) {
        const rows = filterListRows();
        const out = [];
        orderedFilterDefs().forEach(function(def) {
            if (!isOn(def.show, def.defOn)) return;
            const field = def.field;
            const cfg = {
                index: out.length,
                field: field,
                attr: fieldToAttr(field),
                label: trimOr(def.label, FIELD_LABELS[field]),
                // Typed placeholder wins; blank falls back to the written-out default
                // ("All Locations", "Any Season"...).
                placeholder: trimOr(def.placeholder, defaultPlaceholder(field, FIELD_LABELS[field])),
                splitCard: !NO_SPLIT_FIELDS[field],
                fromCollection: true
            };
            const byKey = new Map();
            rows.forEach(function(row) {
                valueTokens(row[field], field).forEach(function(t) {
                    const k = t.key.toLowerCase();
                    if (!byKey.has(k)) byKey.set(k, t);
                });
            });
            // Hide options no product on this page carries — a guest should never
            // be able to pick their way to "No items found".
            const values = [];
            byKey.forEach(function(t, k) {
                const v = { id: t.key, label: t.label, keys: [k] };
                if (allCards.some(function(card) { return cardHasValue(card, cfg, v); })) values.push(v);
            });
            const order = sortFilterValues(values.map(function(v) { return v.id; }));
            cfg.values = applyOptionOrder(
                order.map(function(id) { return values.find(function(v) { return v.id === id; }); }),
                def.optionOrder);
            cfg.allValues = cfg.values.slice();
            if (!cfg.values.length) {
                console.warn('[rmProduct] collection filter "' + cfg.label + '" is hidden: no Filter List value in "' +
                             field + '" matches a product on this page.');
                return;
            }
            out.push(cfg);
        });
        out.forEach(function(cfg, i) { cfg.index = i; });
        return out;
    }

    // Cascading (collection mode): each filter only offers values that still
    // have a match given the OTHER filters' selections. A filter's own selected
    // values always stay listed so they can be un-ticked.
    const cascadeOn = isOn(filterCascade, true);

    function cascadeOptions(allCards, model, state) {
        model.forEach(function(cfg, i) {
            if (!cfg.fromCollection || !cfg.allValues) return;
            const pool = allCards.filter(function(card) {
                for (let j = 0; j < model.length; j++) {
                    if (j === i) continue;
                    const sel = state.selected[j];
                    if (!sel || !sel.size) continue;
                    const keys = new Set();
                    model[j].values.forEach(function(v) {
                        if (sel.has(v.id)) v.keys.forEach(function(k) { keys.add(k); });
                    });
                    if (!cardMatchesKeys(card, model[j], keys)) return false;
                }
                return true;
            });
            const sel = state.selected[i];
            cfg.values = cfg.allValues.filter(function(v) {
                if (sel && sel.has(v.id)) return true;
                return pool.some(function(card) { return cardHasValue(card, cfg, v); });
            });
        });
    }

    // The filter model: one entry per enabled Filter List column. An empty or
    // unbound Filter List means no filters (search/sort/pagination still run).
    function resolveFilterModel(allCards) {
        if (!filterListRows().length) {
            console.warn('[rmProduct] the Filter List has no rows (is it bound with Connect Data?) — ' +
                         'no filters will show.');
            return [];
        }
        return readCollectionConfigs(allCards);
    }

    // ── The shared matcher ───────────────────────────────────────────────
    // state.selected : array of Sets, parallel to model — selected KEYS per filter
    // state.query    : text search string (already lowercased)
    // state.sort     : '' | 'price_asc' | 'price_desc'
    // Within one filter the selected values are OR'd; across filters they are AND'd.
    function computeVisible(allCards, model, state) {
        const query = (state.query || '').trim().toLowerCase();
        const fields = getSearchFields();

        // Pre-resolve the selected keys per filter so the card loop stays cheap.
        const wanted = model.map(function(cfg, i) {
            const sel = state.selected[i];
            if (!sel || sel.size === 0) return null;
            const keys = new Set();
            cfg.values.forEach(function(v) {
                if (sel.has(v.id)) v.keys.forEach(function(k) { keys.add(k); });
            });
            return keys;
        });

        const visible = allCards.filter(function(card) {
            for (let i = 0; i < model.length; i++) {
                const keys = wanted[i];
                if (!keys) continue;
                if (!cardMatchesKeys(card, model[i], keys)) return false;
            }
            if (!query) return true;
            const name = (card.getAttribute('data-product-name') || '').toLowerCase();
            const code = (card.getAttribute('data-product-code') || '').toLowerCase();
            if (fields.indexOf('name') !== -1 && name.indexOf(query) !== -1) return true;
            if (fields.indexOf('code') !== -1 && code.indexOf(query) !== -1) return true;
            // Free-text also searches the card's own visible text, so a guest
            // typing a location or activity finds it without configuring a field.
            return getCardAllText(card).indexOf(query) !== -1;
        });

        if (state.sort === 'price_asc' || state.sort === 'price_desc') {
            visible.sort(function(a, b) {
                const pa = parsePrice(a.getAttribute('data-price') || '');
                const pb = parsePrice(b.getAttribute('data-price') || '');
                return state.sort === 'price_asc' ? pa - pb : pb - pa;
            });
        }
        return visible;
    }

    // Lowercased concatenation of a card's own text, cached on the element so
    // repeated keystrokes don't re-walk the DOM.
    function getCardAllText(card) {
        if (card.__rmAllText === undefined) {
            card.__rmAllText = (card.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        }
        return card.__rmAllText;
    }

    // ── URL state ────────────────────────────────────────────────────────
    // Params are keyed by DATA FIELD (rm_f_<field>=a,b) rather than by position,
    // so a link keeps working when filters are reordered, and a search-only
    // instance on the homepage can hand its selection to a differently
    // configured results page. rm_q carries the text search.
    function readUrlState(model, state) {
        try {
            const params = new URLSearchParams(window.location.search);
            model.forEach(function(cfg, i) {
                const raw = params.get(URL_FIELD_PREFIX + encodeURIComponent(cfg.field));
                if (!raw) return;
                const incoming = raw.split(',').map(function(s) { return s.trim().toLowerCase(); }).filter(Boolean);
                cfg.values.forEach(function(v) {
                    if (incoming.indexOf(String(v.id).toLowerCase()) !== -1) state.selected[i].add(v.id);
                });
            });
            const q = params.get('rm_q');
            if (q) state.query = q;
        } catch (e) { /* URLSearchParams unsupported or query malformed — ignore */ }
    }

    function writeUrlState(model, state) {
        if (!filterUrlSync) return;
        try {
            const params = new URLSearchParams(window.location.search);
            // Clear this widget's own params, leave anything else on the URL alone.
            Array.from(params.keys()).forEach(function(k) {
                if (k.indexOf(URL_FIELD_PREFIX) === 0 || k === 'rm_q') params.delete(k);
            });
            model.forEach(function(cfg, i) {
                const sel = Array.from(state.selected[i]);
                if (sel.length) params.set(URL_FIELD_PREFIX + cfg.field, sel.join(','));
            });
            if (state.query) params.set('rm_q', state.query);
            const qs = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
        } catch (e) { /* history API blocked (sandboxed preview) — filtering still works */ }
    }

    // Builds the redirect URL a search-only instance sends the guest to.
    function buildRedirectUrl(model, state) {
        const page = trimOr(searchRedirectPage).replace(/^\/+/, '').replace(/\/+$/, '');
        if (!page) return '';
        const parts = [];
        model.forEach(function(cfg, i) {
            const sel = Array.from(state.selected[i]);
            if (sel.length) parts.push(URL_FIELD_PREFIX + encodeURIComponent(cfg.field) + '=' + encodeURIComponent(sel.join(',')));
        });
        if (state.query) parts.push('rm_q=' + encodeURIComponent(state.query));
        let base;
        try {
            base = (window.dmAPI && dmAPI.getNormalizedUrl) ? dmAPI.getNormalizedUrl(page) : ('/' + page);
        } catch (err) { base = '/' + page; }
        if (!base) base = '/' + page;
        return base + (parts.length ? (base.indexOf('?') > -1 ? '&' : '?') + parts.join('&') : '');
    }

    // ── Presentation A: multi-select dropdowns ───────────────────────────
    // A styled multi-select built from scratch rather than a native <select>,
    // because Duda's editor and iOS both render native multi-selects badly.
    // One builder serves all five filters — the source widget hand-rolled four
    // near-identical copies and left its fifth filter's panel inputs dead.
    function buildMultiSelect(cfg, onChange) {
        const wrapper = document.createElement('div');
        // Multi-select dropdowns get a scrolling list with a sticky Apply button:
        // ticks are a DRAFT until Apply commits them (see `draft` below).
        wrapper.className = 'rm-fdd-select' + (allowMultiSelect ? ' rm-fdd-select--multi' : '');
        wrapper.setAttribute('data-field', cfg.field);

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'rm-fdd-trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');

        const triggerText = document.createElement('span');
        triggerText.className = 'rm-fdd-trigger-text';
        triggerText.textContent = cfg.placeholder;

        const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        chevron.setAttribute('viewBox', '0 0 512 512');
        chevron.setAttribute('aria-hidden', 'true');
        chevron.classList.add('rm-fdd-chevron');
        const chevronPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        chevronPath.setAttribute('d', 'M233.4 406.6c12.5 12.5 32.8 12.5 45.3 0l192-192c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L256 338.7 86.6 169.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l192 192z');
        chevron.appendChild(chevronPath);

        trigger.appendChild(triggerText);
        trigger.appendChild(chevron);

        const optionsList = document.createElement('div');
        optionsList.className = 'rm-fdd-options';
        optionsList.setAttribute('role', 'listbox');
        optionsList.setAttribute('aria-multiselectable', 'true');

        wrapper.appendChild(trigger);
        wrapper.appendChild(optionsList);

        const selected = new Set();   // committed — what the cards are filtered by
        // Multi-select only: ticks made while the list is open live here until
        // Apply copies them into `selected`. Closing without Apply (outside
        // click, Escape, trigger) discards them.
        const draft = new Set();
        function isOpen() { return wrapper.classList.contains('rm-fdd-open'); }
        function working() { return (allowMultiSelect && isOpen()) ? draft : selected; }

        function syncTrigger() {
            if (selected.size === 0) {
                triggerText.textContent = cfg.placeholder;
                trigger.classList.remove('rm-fdd-has-value');
                return;
            }
            const labels = cfg.values
                .filter(function(v) { return selected.has(v.id); })
                .map(function(v) { return v.label; });
            triggerText.textContent = labels.join(', ');
            trigger.classList.add('rm-fdd-has-value');
        }

        function buildOptions() {
            optionsList.innerHTML = '';

            const clearAll = document.createElement('div');
            const current = working();
            clearAll.className = 'rm-fdd-option rm-fdd-option--all' + (current.size === 0 ? ' rm-fdd-option--selected' : '');
            clearAll.setAttribute('role', 'option');
            clearAll.textContent = cfg.placeholder;
            clearAll.addEventListener('click', function(e) {
                e.stopPropagation();
                current.clear();
                buildOptions();
                // Multi-select waits for Apply; single-select applies at once.
                if (!allowMultiSelect) { syncTrigger(); onChange(); }
            });
            optionsList.appendChild(clearAll);

            cfg.values.forEach(function(v) {
                const isOn = current.has(v.id);
                const item = document.createElement('div');
                item.className = 'rm-fdd-option rm-fdd-option--checkbox' + (isOn ? ' rm-fdd-option--selected' : '');
                item.setAttribute('role', 'option');
                item.setAttribute('aria-selected', isOn ? 'true' : 'false');
                item.dataset.value = v.id;

                const box = document.createElement('span');
                box.className = 'rm-fdd-checkbox' + (isOn ? ' rm-fdd-checkbox--checked' : '');

                const text = document.createElement('span');
                text.className = 'rm-fdd-option-text';
                text.textContent = v.label;

                item.appendChild(box);
                item.appendChild(text);
                item.addEventListener('click', function(e) {
                    e.stopPropagation();
                    toggleSelection(current, v.id);
                    buildOptions();
                    if (allowMultiSelect) return;   // draft — committed by Apply
                    // Single-select behaves like a normal dropdown: pick and close.
                    syncTrigger();
                    close();
                    onChange();
                });
                optionsList.appendChild(item);
            });

            // Sticky Apply button (multi-select only): commits the draft and closes.
            if (allowMultiSelect) {
                const apply = document.createElement('button');
                apply.type = 'button';
                apply.className = 'rm-fdd-apply';
                apply.textContent = 'Apply';
                apply.addEventListener('click', function(e) {
                    e.stopPropagation();
                    selected.clear();
                    draft.forEach(function(k) { selected.add(k); });
                    close();
                    syncTrigger();
                    buildOptions();
                    onChange();
                });
                const bar = document.createElement('div');
                bar.className = 'rm-fdd-apply-bar';
                bar.appendChild(apply);
                optionsList.appendChild(bar);
            }
        }

        function close() {
            wrapper.classList.remove('rm-fdd-open');
            trigger.setAttribute('aria-expanded', 'false');
        }

        function open() {
            // Only one dropdown open at a time, and only within THIS widget
            // instance — never reach across to another copy on the same page.
            Array.from(element.querySelectorAll('.rm-fdd-select.rm-fdd-open')).forEach(function(el) {
                if (el !== wrapper) {
                    el.classList.remove('rm-fdd-open');
                    const t = el.querySelector('.rm-fdd-trigger');
                    if (t) t.setAttribute('aria-expanded', 'false');
                }
            });
            draft.clear();
            selected.forEach(function(k) { draft.add(k); });
            wrapper.classList.add('rm-fdd-open');
            trigger.setAttribute('aria-expanded', 'true');
            buildOptions();
        }

        trigger.addEventListener('click', function(e) {
            e.stopPropagation();
            if (wrapper.classList.contains('rm-fdd-open')) close(); else open();
        });
        trigger.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') close();
        });
        // Outside-click closes. Registered once per dropdown and guarded by
        // wrapper.contains, so multiple widget instances never fight.
        document.addEventListener('click', function(e) {
            if (!wrapper.contains(e.target)) close();
        });

        buildOptions();
        syncTrigger();

        return {
            el: wrapper,
            getSelected: function() { return selected; },
            setSelected: function(keys) {
                selected.clear();
                (keys || []).forEach(function(k) { selected.add(k); });
                syncTrigger();
                buildOptions();
            },
            reset: function() { selected.clear(); syncTrigger(); buildOptions(); }
        };
    }

    function renderDropdowns(host, model, state, onChange) {
        const row = document.createElement('div');
        row.className = 'rm-fdd-row';
        const controls = [];

        model.forEach(function(cfg, i) {
            const group = document.createElement('div');
            group.className = 'rm-fdd-group';
            if (cfg.label) {
                const heading = document.createElement('span');
                heading.className = 'rm-fdd-label';
                heading.textContent = cfg.label;
                group.appendChild(heading);
            }
            const ctrl = buildMultiSelect(cfg, function() {
                state.selected[i] = ctrl.getSelected();
                onChange();
            });
            group.appendChild(ctrl.el);
            row.appendChild(group);
            controls.push(ctrl);
        });

        host.appendChild(row);
        return {
            sync: function() {
                model.forEach(function(cfg, i) {
                    controls[i].setSelected(Array.from(state.selected[i]));
                });
            },
            reset: function() { controls.forEach(function(c) { c.reset(); }); }
        };
    }

    // ── Presentation B: pill rows ────────────────────────────────────────
    // One row of toggle pills per filter. Multi-select within a row; an "All"
    // pill clears that row. This is what product-widget did before, kept so
    // existing instances look unchanged when filterStyle stays on 'pills'.
    function renderPills(host, model, state, onChange) {
        const rows = [];

        model.forEach(function(cfg, i) {
            const row = document.createElement('div');
            row.className = 'rm-multicat-row';
            row.setAttribute('data-row', String(i));

            if (cfg.label) {
                const label = document.createElement('span');
                label.className = 'rm-multicat-label';
                label.textContent = cfg.label;
                row.appendChild(label);
            }

            const pills = document.createElement('div');
            pills.className = 'rm-multicat-pills';
            row.appendChild(pills);

            function paint() {
                pills.innerHTML = '';
                const allPill = createPill(trimOr(allPillLabel, 'All'), state.selected[i].size === 0, 'rm-multicat-pill');
                allPill.addEventListener('click', function() {
                    state.selected[i].clear();
                    paint();
                    onChange();
                });
                pills.appendChild(allPill);

                cfg.values.forEach(function(v) {
                    const pill = createPill(v.label, state.selected[i].has(v.id), 'rm-multicat-pill');
                    pill.addEventListener('click', function() {
                        toggleSelection(state.selected[i], v.id);
                        paint();
                        onChange();
                    });
                    pills.appendChild(pill);
                });
            }

            paint();
            host.appendChild(row);
            rows.push(paint);
        });

        return {
            sync: function() { rows.forEach(function(paint) { paint(); }); },
            reset: function() { rows.forEach(function(paint) { paint(); }); }
        };
    }

    // ── Presentation C: sidebar checkbox panel ───────────────────────────
    // A left-hand panel of checkbox groups with live item counts. Counts show
    // how many of the CURRENTLY visible cards carry each value, so the guest can
    // see what a click will actually do before making it.
    function renderSidebar(host, model, state, onChange, getVisible) {
        const panel = document.createElement('div');
        panel.className = 'rm-sidebar-filter' + (sidebarSticky ? '' : ' rm-sidebar-filter--not-sticky');

        const title = trimOr(sidebarTitle);
        if (title) {
            const h = document.createElement('div');
            h.className = 'rm-sidebar-title';
            h.textContent = title;
            panel.appendChild(h);
        }

        const groups = [];
        model.forEach(function(cfg, i) {
            const group = document.createElement('div');
            group.className = 'rm-sidebar-section';

            const heading = document.createElement('div');
            heading.className = 'rm-sidebar-section-label';
            heading.textContent = cfg.label;
            group.appendChild(heading);

            const list = document.createElement('div');
            list.className = 'rm-sidebar-checkbox-list';
            group.appendChild(list);

            function paint() {
                list.innerHTML = '';
                const visible = getVisible();
                cfg.values.forEach(function(v) {
                    const item = document.createElement('label');
                    item.className = 'rm-sidebar-checkbox-item';

                    const left = document.createElement('span');
                    left.className = 'rm-sidebar-checkbox-item-left';

                    const box = document.createElement('input');
                    box.type = 'checkbox';
                    box.checked = state.selected[i].has(v.id);
                    box.addEventListener('change', function() {
                        toggleSelection(state.selected[i], v.id);
                        paint();
                        onChange();
                    });

                    const text = document.createElement('span');
                    text.className = 'rm-sidebar-item-label';
                    text.textContent = v.label;

                    left.appendChild(box);
                    left.appendChild(text);
                    item.appendChild(left);

                    if (sidebarShowCounts !== false) {
                        const count = document.createElement('span');
                        count.className = 'rm-sidebar-item-count';
                        count.textContent = visible.filter(function(card) {
                            return cardHasValue(card, cfg, v);
                        }).length;
                        item.appendChild(count);
                    }

                    list.appendChild(item);
                });
            }

            paint();
            panel.appendChild(group);
            groups.push(paint);
        });

        const clearLabel = trimOr(sidebarClearAllLabel, 'Clear all filters');
        const clear = document.createElement('button');
        clear.type = 'button';
        clear.className = 'rm-sidebar-clear-all';
        clear.id = 'rm-sidebar-clear-all';
        clear.textContent = clearLabel;
        clear.addEventListener('click', function() {
            state.selected.forEach(function(s) { s.clear(); });
            state.query = '';
            const search = element.querySelector('#rm-search-input');
            if (search) search.value = '';
            onChange();
        });
        panel.appendChild(clear);

        // The panel sits beside the cards, so it goes before the widget
        // container rather than inside the filter bar.
        host.appendChild(panel);
        element.classList.add('rm-has-sidebar');

        return {
            sync: function() { groups.forEach(function(paint) { paint(); }); },
            reset: function() { groups.forEach(function(paint) { paint(); }); }
        };
    }

    // ── Orchestrator ─────────────────────────────────────────────────────
    function initGlobalFilter() {
        const widgetContainer = element.querySelector('.rm-widget-container');
        if (!widgetContainer) return;

        const allCards = Array.from(widgetContainer.querySelectorAll('.rm-product-container'));
        if (!allCards.length) return;

        const model = resolveFilterModel(allCards);
        const paginationContainer = element.querySelector('#rm-pagination');
        const presenter = createPresenter(allCards, widgetContainer, paginationContainer);
        const bar = element.querySelector('.rm-filter-bar');
        const controlsHost = element.querySelector('#rm-filter-controls');
        const sidebarHost = element.querySelector('#rm-sidebar-host');
        const searchInput = element.querySelector('#rm-search-input');
        const sortSelect = element.querySelector('#rm-sort-select');
        const resultsCount = element.querySelector('#rm-results-count');
        const resetBtn = element.querySelector('#rm-filter-reset');

        // Hide chrome that has nothing to show, so an unconfigured widget does not
        // render a bar full of empty boxes.
        if (searchInput && showSearchInput === false) {
            const sw = element.querySelector('.rm-search-wrapper');
            if (sw) sw.style.display = 'none';
        }
        const sortWrapper = element.querySelector('#rm-sort-wrapper');
        const sortHasLabels = !!trimOr(sortPriceAscLabel, sortPriceDescLabel);
        // The template hides the sort row unless showSort is on (first paint);
        // JS has the final say either way.
        if (sortWrapper) sortWrapper.style.display = (showSort === false || !sortHasLabels) ? 'none' : '';

        const state = {
            selected: model.map(function() { return new Set(); }),
            query: '',
            sort: ''
        };

        let lastVisible = allCards.slice();
        const style = getEffectiveFilterStyle();

        readUrlState(model, state);
        if (searchInput && state.query) searchInput.value = state.query;

        let ui = null;
        let mountedStyle = null;

        // (Re)draws the controls for a given presentation. Called once on load and
        // again only if the viewport crosses the mobile breakpoint into a different
        // presentation — selections in `state` survive, so nothing is lost.
        function mount(forStyle) {
            if (controlsHost) controlsHost.innerHTML = '';
            if (sidebarHost) sidebarHost.innerHTML = '';
            element.classList.remove('rm-has-sidebar');
            ui = null;
            if (forStyle === 'sidebar' && sidebarHost) {
                ui = renderSidebar(sidebarHost, model, state, function() { apply(); }, function() { return lastVisible; });
            } else if (forStyle === 'dropdowns' && controlsHost) {
                ui = renderDropdowns(controlsHost, model, state, function() { apply(); });
            } else if (controlsHost) {
                ui = renderPills(controlsHost, model, state, function() { apply(); });
            }
            mountedStyle = forStyle;
        }

        function apply(skipUrl) {
            lastVisible = computeVisible(allCards, model, state);
            if (cascadeOn) cascadeOptions(allCards, model, state);
            renderResultsCount(resultsCount, lastVisible.length, mountedStyle !== 'sidebar' && !!resetBtn);
            presenter.show(lastVisible);
            if (ui && ui.sync) ui.sync();
            if (resetBtn) {
                const any = state.selected.some(function(s) { return s.size > 0; }) || !!state.query;
                resetBtn.style.display = any ? '' : 'none';
            }
            if (!skipUrl) writeUrlState(model, state);
            // Collapse the top row when it has nothing visible in it — in sidebar
            // style the controls render into the sidebar, so with the search box
            // off the row would otherwise sit there as an empty white block.
            const mainRow = element.querySelector('.rm-filter-bar-main');
            if (mainRow) {
                const mainVisible = Array.from(mainRow.children).some(function(ch) {
                    if (getComputedStyle(ch).display === 'none') return false;
                    return ch.children.length > 0 || ch.textContent.trim() !== '';
                });
                mainRow.style.display = mainVisible ? '' : 'none';
            }

            // Collapse the footer row when every child of it is hidden/empty.
            const footer = element.querySelector('#rm-filter-bar-footer');
            if (footer) {
                const anyVisible = Array.from(footer.children).some(function(ch) {
                    return ch.style.display !== 'none' && (ch.textContent.trim() || ch.querySelector('select'));
                });
                footer.style.display = anyVisible ? '' : 'none';
            }
        }

        mount(style);

        if (searchInput) {
            searchInput.addEventListener('input', function() {
                state.query = searchInput.value;
                apply();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                state.sort = sortSelect.value;
                apply();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', function() {
                state.selected.forEach(function(s) { s.clear(); });
                state.query = '';
                state.sort = '';
                if (searchInput) searchInput.value = '';
                if (sortSelect) sortSelect.value = '';
                if (ui && ui.reset) ui.reset();
                apply();
            });
        }

        // ── Search-only mode ─────────────────────────────────────────────
        // A card-less instance for a homepage: the guest picks filters here and
        // the Search button sends them to the results page with the selection
        // carried in the URL, where a normal instance reads it back.
        if (filterOnlyMode) {
            element.classList.add('rm-searchonly');
            if (bar) bar.classList.add('rm-filter-bar--searchonly');
        }
        const searchBtn = element.querySelector('#rm-search-submit');
        // The Search button exists only to submit a search-only instance.
        // Shown only when there is a results page to send the guest to.
        const hasRedirect = !!trimOr(searchRedirectPage);
        if (searchBtn) searchBtn.style.display = (filterOnlyMode && hasRedirect) ? '' : 'none';
        element.classList.toggle('rm-searchonly-redirect', filterOnlyMode && hasRedirect);
        if (searchBtn) {
            searchBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const url = buildRedirectUrl(model, state);
                if (url) window.location.href = url;
            });
        }

        // Re-render controls when the viewport crosses the mobile breakpoint and
        // filterMobileStyle asks for a different presentation there. Redraws in
        // place — never reloads the page, and current selections are preserved.
        if (filterMobileStyle && filterMobileStyle !== 'inherit') {
            let resizeTimer;
            window.addEventListener('resize', function() {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(function() {
                    const next = getEffectiveFilterStyle();
                    if (next === mountedStyle) return;
                    mount(next);
                    apply(true);
                }, 250);
            });
        }

        apply(true);
    }
    // ══ End Global Filter Engine ═════════════════════════════════════════

    // ══ End Search, Filter & Sort ════════════════════════════════════════

    function reorderProductBullets() {
        const posMap = {
            'duration':   bulletPos_Duration,
            'begins':     bulletPos_Begins,
            'operates':   bulletPos_Operates,
            'age':        bulletPos_Age,
            'location':   bulletPos_Location,
            'activity':   bulletPos_Activity,
            'difficulty': bulletPos_Difficulty,
            'distance':   bulletPos_Distance
        };

        // Only reorder if at least two bullets have a valid numeric position set
        const validEntries = Object.entries(posMap).filter(function([key, val]) {
            return val !== '' && val !== undefined && val !== null && !isNaN(parseInt(val, 10));
        });
        if (validEntries.length < 2) return;

        const bulletLists = Array.from(element.querySelectorAll('.rm-product-bullets'));
        bulletLists.forEach(function(ul) {
            ul.style.display = 'flex';
            ul.style.flexDirection = 'column';
            // Reset all bullets to default order first
            Array.from(ul.querySelectorAll('li[data-bullet]')).forEach(function(li) {
                li.style.order = '';
            });
            // Apply configured positions
            validEntries.forEach(function([key, val]) {
                const pos = parseInt(val, 10);
                const li = ul.querySelector('li[data-bullet="' + key + '"]');
                if (li) li.style.order = pos;
            });
        });
    }

    // ── Image bleed ─────────────────────────────────────────────────────
    // The CSS moves the image container to the card edges with negative margins
    // read from --rm-bleed-t/r/b/l on the card. Those default to -20px (the CSS
    // default padding), but the Design-panel padding slider can set any value,
    // per device, so read the COMPUTED padding of every card and write the
    // negatives back. Set on the CARD, never on the image container —
    // setImageHeightToAuto() wipes the image container's style attribute.
    // Re-runs on resize (breakpoint padding) and, where available, on a
    // ResizeObserver so an editor-side padding change is picked up without a
    // reload. Runs only when the toggle is on; a no-op otherwise.
    function initImageBleed() {
        const bleedOn = !!imageBleed && imageBleed !== 'false'
            && !!element.querySelector('.rm-image-bleed');
        if (!bleedOn) return;
        const cards = Array.from(element.querySelectorAll('.rm-product-container'));
        if (!cards.length) return;

        function sync() {
            cards.forEach(card => {
                const cs = window.getComputedStyle(card);
                card.style.setProperty('--rm-bleed-t', '-' + cs.paddingTop);
                card.style.setProperty('--rm-bleed-r', '-' + cs.paddingRight);
                card.style.setProperty('--rm-bleed-b', '-' + cs.paddingBottom);
                card.style.setProperty('--rm-bleed-l', '-' + cs.paddingLeft);
            });
        }
        sync();

        let timer = null;
        function schedule() {
            clearTimeout(timer);
            timer = setTimeout(sync, 100);
        }
        window.addEventListener('resize', schedule);
        if (typeof ResizeObserver !== 'undefined') {
            // A padding change shrinks/grows the content box, which fires RO.
            // Writing the same values back changes nothing, so it can't loop.
            const ro = new ResizeObserver(schedule);
            cards.forEach(card => ro.observe(card));
        }
    }

    // ── Resmark image variants: do NOT build a srcset from them (2026-10-06) ──
    // Tried 2026-10-05 and removed the next day. Resmark's S3 variants
    // (small 300px / medium 600 / large 990 / xlarge 1600) are saved almost
    // uncompressed: ~110 kB / 366 kB / 846 kB / 1.76 MB for one photo, while
    // the 2048px original of that same photo is 354 kB. Stepping up a variant
    // for retina cards more than doubled the download and looked no better.
    // And because `src` is server-rendered and this JS is lazy-loaded, a
    // JS-added srcset can only ever ADD a download on top of the first one.
    // dmAPI.getOptimizedImageURL() only rewrites Duda-hosted URLs
    // (…/dms3rep/multi/…), so it cannot resize these either. Smaller files
    // have to come from the source: better-compressed variants, an image CDN
    // in front of the bucket, or images imported into Duda. See CLAUDE.md.

    // ── Product tag (2026-09-25) ─────────────────────────────────────────
    // product.html renders the tag (text + hidden .rm-tag-data spans holding the
    // row's colors) and the placement classes. Here we:
    //  1. read the row's colors — productList[index] first (same source as
    //     stampProductFields), the hidden spans as fallback (Custom Trips cards,
    //     or a row the config doesn't carry) — and apply them inline with
    //     !important so they beat the Design-panel color / Text Style;
    //  2. remove the data spans (keeps "#6b3a24" out of the search text);
    //  3. drop tags with no visible text (an empty bound field can still pass
    //     the template's if-check as binding markup);
    //  4. mark every tag .rm-tag-ready (CSS keeps a colored tag hidden until
    //     then, so it never flashes the default color);
    //  5. write --rm-tag-hang (half the tag height) on each card, used by the
    //     straddle CSS to keep the tag -> name gap at 20px.
    // Colors never go through a Handlebars attribute: Duda injects binding
    // markup into attribute values and breaks the tag (see CLAUDE.md).
    function initProductTags() {
        const tags = Array.from(element.querySelectorAll('.rm-product-tag'));
        if (!tags.length) return;
        const hideBg = !!element.querySelector('.rm-tag-no-bg');

        function spanText(tag, cls) {
            const n = tag.querySelector('.' + cls);
            return n ? n.textContent : '';
        }
        function cleanColor(v) {
            let c = toText(v).trim();
            if (!c) return '';
            if (c.indexOf('|') !== -1) c = c.split('|')[0].trim();
            if (/^[0-9a-f]{3}([0-9a-f]{3})?([0-9a-f]{2})?$/i.test(c)) c = '#' + c;
            if (window.CSS && CSS.supports && !CSS.supports('color', c)) {
                console.warn('[rmProduct] Product tag color ignored (not a CSS color):', c);
                return '';
            }
            return c;
        }

        // Empty-tag test (2026-12-04). A connected row with no tag value must
        // show no tag, so "Most Popular" can sit on one card of three. Blank =
        // nothing left after removing whitespace, zero-width characters (Duda's
        // rich-text editor leaves U+200B in "empty" fields), &nbsp; and leaked
        // placeholders ("null", "undefined", "[object Object]", unresolved
        // {{tokens}}).
        function isBlankTag(v) {
            const t = String(v == null ? '' : v)
                .replace(/\{\{[^}]*\}\}/g, '')
                .replace(/[\u200B-\u200D\u2060\uFEFF\u00A0\s]+/g, '')
                .trim();
            return !t || /^(null|undefined|\[object object\])$/i.test(t);
        }
        // The row's own value, decoded to plain text. undefined = the row does
        // not carry the field at all (then the rendered text decides).
        function rowTagText(item) {
            if (!item || !Object.prototype.hasOwnProperty.call(item, 'productTag')) return undefined;
            const raw = item.productTag;
            if (raw == null) return '';
            if (typeof raw !== 'string') return toText(raw);
            if (raw.indexOf('<') === -1 && raw.indexOf('&') === -1) return raw;
            const doc = new DOMParser().parseFromString(raw, 'text/html');
            return doc.body ? doc.body.textContent : '';
        }

        const productCards = Array.from(element.querySelectorAll('.rm-product-container:not([data-list-source="custom"])'));

        tags.forEach(function(tag) {
            const textEl = tag.querySelector('.rm-tag-text');
            const text = (textEl ? textEl.textContent : '').replace(/\s+/g, ' ').trim();
            if (isBlankTag(text)) { tag.remove(); return; }

            let bg = spanText(tag, 'rm-tag-bg');
            let color = spanText(tag, 'rm-tag-color');
            const card = tag.closest('.rm-product-container');
            if (card && card.getAttribute('data-list-source') !== 'custom' && Array.isArray(productList)) {
                // Same mapping as stampProductFields(): stamped index, else DOM position.
                let idx = parseInt(card.getAttribute('data-product-index'), 10);
                if (isNaN(idx)) idx = productCards.indexOf(card);
                const item = idx < 0 ? null : productList[idx];
                // The resolved row value wins over the rendered text: when a
                // bound field is empty, the template can still print fallback
                // text (the input's static value or binding markup).
                const rowText = rowTagText(item);
                if (rowText !== undefined && isBlankTag(rowText)) { tag.remove(); return; }
                if (item) {
                    if (toText(item.productTagBgColor).trim()) bg = item.productTagBgColor;
                    else if (toText(item.colorCode).trim()) bg = item.colorCode;
                    if (toText(item.productTagTextColor).trim()) color = item.productTagTextColor;
                }
            }
            bg = cleanColor(bg);
            color = cleanColor(color);

            tag.querySelectorAll('.rm-tag-data').forEach(function(n) { n.remove(); });
            // Hide Tag Background must also beat a Design-panel Background, which
            // Duda writes as an #dm ... !important rule — only inline wins.
            if (hideBg) tag.style.setProperty('background-color', 'transparent', 'important');
            else if (bg) tag.style.setProperty('background-color', bg, 'important');
            if (color) {
                tag.style.setProperty('color', color, 'important');
                // Duda's Text Style can color inner text too; paint the child.
                if (textEl) textEl.style.setProperty('color', color, 'important');
            }
            tag.classList.add('rm-tag-ready');
        });

        // Straddle spacing. Hidden cards (other pages) measure 0, so they get
        // the tallest measured tag instead of the 16px CSS fallback.
        function syncHang() {
            let fallback = 0;
            const cards = [];
            element.querySelectorAll('.rm-product-tag--overlap').forEach(function(tag) {
                const card = tag.closest('.rm-product-container');
                if (!card) return;
                const h = tag.offsetHeight;
                if (h > fallback) fallback = h;
                cards.push([card, h]);
            });
            cards.forEach(function(pair) {
                const h = pair[1] || fallback;
                if (h) pair[0].style.setProperty('--rm-tag-hang', Math.round(h / 2) + 'px');
            });
        }
        syncHang();
        // Web fonts can land after init and change the tag height.
        setTimeout(syncHang, 350);
        let hangTimer = null;
        window.addEventListener('resize', function() {
            clearTimeout(hangTimer);
            hangTimer = setTimeout(syncHang, 100);
        });
    }

    function setImageHeightToAuto() {
        let imageContainerLayout1 = Array.from(element.querySelectorAll('.rm-product-image-container-layout-1'));
        let imageContainerLayout2 = Array.from(element.querySelectorAll('.rm-product-image-container-layout-2'));
        let imageContainerLayout3 = Array.from(element.querySelectorAll('.rm-product-image-container-layout-3'));
        let imageContainerLayout4 = Array.from(element.querySelectorAll('.rm-product-image-container-layout-4'));
        let imageContainerLayout5 = Array.from(element.querySelectorAll('.rm-product-image-container-layout-5'));
        if (imageHeightAutoLayout1) imageContainerLayout1.forEach(container => container.setAttribute('style', 'height: auto !important'));
        if (imageHeightAutoLayout2) imageContainerLayout2.forEach(container => container.setAttribute('style', 'height: auto !important'));
        if (imageHeightAutoLayout3) imageContainerLayout3.forEach(container => container.setAttribute('style', 'height: auto !important'));
        if (imageHeightAutoLayout4) imageContainerLayout4.forEach(container => container.setAttribute('style', 'height: auto !important'));
        if (imageHeightAutoLayout5) imageContainerLayout5.forEach(container => container.setAttribute('style', 'height: auto !important'));
    }

    // function appendProductCodeToBtnUrl() {
    //     primaryButtons.forEach((button, index) => {
    //         const buttonUrl = button.getAttribute('href');
    //         const buttonParams = new URLSearchParams(buttonUrl);
    //         buttonParams.append('rm_product_code', productList[index].productCode);
    //         if (buttonUrl.indexOf('?') !== -1) {
    //             button.setAttribute('href', `${buttonUrl}&${buttonParams}`);
    //         } else {
    //             button.setAttribute('href', `${buttonUrl}?${buttonParams}`);
    //         }
    //     });
    // }

    function addLinkSecondaryButton() {
        secondaryButtons.forEach((button, index) => {
            let formattedLink;
            // Guard: the DOM can carry more cards than data.config.productList has
            // rows — Duda sometimes server-renders a bound list whose rows never
            // reach data.config (the same delivery quirk that hit imageList on
            // 2026-07-10). Without this, the whole init chain dies here with
            // "Cannot read properties of undefined", taking filtering, bullet
            // ordering and image sizing down with it, silently.
            const listItem = productList[index];
            if (!listItem) return;
            let secondaryButtonUrl = listItem.secondaryBtnLink;

            if (
                !secondaryButtonUrl ||
                secondaryButtonUrl === '' ||
                Object.keys(secondaryButtonUrl).length === 0
            ) {
                secondaryButtonUrl = '#';
            }

            if (secondaryButtonUrl.href && secondaryButtonUrl.href.includes('http')) {
                formattedLink = secondaryButtonUrl.href;
                button.setAttribute('target', '_blank');
            } else if (secondaryButtonUrl.href) {
                formattedLink = window.dmAPI.getNormalizedUrl(secondaryButtonUrl.href).replace('//', '/');
            } else if (secondaryButtonUrl.includes('http')) {
                formattedLink = secondaryButtonUrl;
                button.setAttribute('target', '_blank');
            } else {
                formattedLink = window.dmAPI.getNormalizedUrl(secondaryButtonUrl).replace('//', '/');
            }

            button.setAttribute('href', formattedLink);
        });
    }

    function textTransform() {
        console.log('[rmProduct] textTransform() called');
        console.log('[rmProduct] textTransformProductName:', textTransformProductName);
        console.log('[rmProduct] textTransformPrimaryButton:', textTransformPrimaryButton);
        console.log('[rmProduct] textTransformSecondaryButton:', textTransformSecondaryButton);

        const productNameEls = Array.from(element.querySelectorAll('.rm-product-name'));
        console.log('[rmProduct] .rm-product-name elements found:', productNameEls.length);
        productNameEls.forEach(el => el.style.textTransform = textTransformProductName);

        console.log('[rmProduct] primaryButtons found:', primaryButtons.length);
        console.log('[rmProduct] secondaryButtons found:', secondaryButtons.length);

        if (textTransformPrimaryButton) {
            element.style.setProperty('--rm-primary-btn-transform', textTransformPrimaryButton);
            console.log('[rmProduct] set --rm-primary-btn-transform:', textTransformPrimaryButton);
        } else {
            console.log('[rmProduct] textTransformPrimaryButton is falsy — CSS var not set');
        }
        if (textTransformSecondaryButton) {
            element.style.setProperty('--rm-secondary-btn-transform', textTransformSecondaryButton);
            console.log('[rmProduct] set --rm-secondary-btn-transform:', textTransformSecondaryButton);
        } else {
            console.log('[rmProduct] textTransformSecondaryButton is falsy — CSS var not set');
        }
        // Filter-only buttons (2026-09-29): Search (.rm-search-submit) and the
        // dropdown Apply buttons (.rm-fdd-apply). product.html already writes the
        // same vars on .rm-filter-bar for first paint; this is the JS-side mirror
        // so the case also applies if the bar markup ever predates the template.
        if (textTransformSearchButton) {
            element.style.setProperty('--rm-search-btn-transform', textTransformSearchButton);
        }
        if (textTransformApplyButton) {
            element.style.setProperty('--rm-apply-btn-transform', textTransformApplyButton);
        }

        // Log computed style on first primary button to see what's actually applying
        if (primaryButtons.length > 0) {
            const btn = primaryButtons[0];
            const inner = btn.querySelector('.rm-product-button') || btn;
            const textEl = inner.querySelector('.text') || inner;
            console.log('[rmProduct] primary btn computed text-transform:', getComputedStyle(textEl).textTransform);
            console.log('[rmProduct] primary btn inner HTML:', btn.innerHTML.substring(0, 200));
        }
    }

    function normalizePrimaryButtonText() {
    primaryButtons.forEach(btn => {
        // custom_button renders the inner text element
        const labelEl = btn.querySelector('.rm-product-button.button_1') || btn;
        const current = (labelEl.textContent || '').trim();

        // If Duda gave us nothing or literally "null", fall back
        if (!current || current.toLowerCase() === 'null') {
            const fallback = primaryBtnText || 'Check Availability';
            labelEl.textContent = fallback;
        }
    });
    }

    function normalizeSecondaryButtonText() {
    secondaryButtons.forEach(btn => {
        // custom_button renders the inner text element
        const labelEl = btn.querySelector('.rm-product-button.button_2') || btn;
        const current = (labelEl.textContent || '').trim();

        // If Duda gave us nothing or literally "null", fall back
        if (!current || current.toLowerCase() === 'null') {
            const fallback = secondaryBtnText || 'Learn More';
            labelEl.textContent = fallback;
        }
    });
    }


    function initializeProductGrid() {
        const productContainers = Array.from(element.querySelectorAll('.rm-product-container-layout-5'));
        const widgetContainer = element.querySelector('.rm-widget-container-layout-5');
        const deviceType = dmAPI.getCurrentDeviceType();
        let columnCountByDevice;

        switch (deviceType) {
            case 'desktop':
                columnCountByDevice = gridColumnCount;
                break;
            case 'tablet':
                columnCountByDevice = gridColumnCountTablet;
                break;
            case 'mobile':
                columnCountByDevice = 1;
                break;
            default:
                columnCountByDevice = 4;
        }

        widgetContainer.setAttribute('style', `grid-template-columns: repeat(${columnCountByDevice}, 1fr)`);
    }

    // Rebuilt 2026-08-10 so the visible card set can be swapped at runtime.
    // The original walked a fixed NodeList by index; filtering needs to hand the
    // carousel an arbitrary subset, so the engine now renders from a mutable
    // `activeCards` array and exposes setCards() for the filter to call.
    // Returns null when layout_4 isn't the active layout.
    function initializeProductSlider() {
        const previousBtn = element.querySelector('#prev');
        const nextBtn = element.querySelector('#next');
        const widgetContainer = element.querySelector('.rm-widget-container-layout-4');
        if (!previousBtn || !nextBtn || !widgetContainer) return null;

        const allCards = Array.from(element.querySelectorAll('.rm-product-container-layout-4'));
        const deviceType = dmAPI.getCurrentDeviceType();
        let columnCountByDevice;

        switch (deviceType) {
            case 'desktop':
                columnCountByDevice = columnCount;
                break;
            case 'tablet':
                columnCountByDevice = columnCountTablet;
                break;
            case 'mobile':
                columnCountByDevice = 1;
                break;
            default:
                columnCountByDevice = 1;
        }

        const cardCount = Math.max(1, parseInt(columnCountByDevice, 10) || 1);
        let activeCards = allCards.slice();
        let currentCard = 0;

        widgetContainer.style.position = 'relative';
        render();

        // Shows `cardCount` cards starting at currentCard, wrapping around the
        // end of the list — same visible behaviour as the original engine.
        function render() {
            allCards.forEach(function(card) {
                card.style.display = 'none';
                card.style.order = '';
            });

            const total = activeCards.length;
            const slots = Math.min(cardCount, total);
            for (let i = 0; i < slots; i++) {
                const card = activeCards[(currentCard + i) % total];
                card.style.display = 'flex';
                card.style.order = i;
            }

            // Arrows are pointless when every remaining card already fits
            const needsArrows = deviceType !== 'mobile' && total > slots;
            previousBtn.style.display = needsArrows ? '' : 'none';
            nextBtn.style.display = needsArrows ? '' : 'none';
        }

        function step(delta) {
            const total = activeCards.length;
            if (!total) return;
            currentCard = (currentCard + delta + total) % total;
            render();
        }

        previousBtn.addEventListener('click', function() { step(-1); });
        nextBtn.addEventListener('click', function() { step(1); });
        window.addEventListener('resize', render);

        return {
            // Called by the filter engine with the cards that survived filtering
            setCards: function(cards) {
                activeCards = Array.isArray(cards) ? cards.slice() : allCards.slice();
                currentCard = 0;
                render();
            }
        };
    }
    }

    mod.versions[VERSION] = {
        version: VERSION,
        /**
         * Start the product card behavior on one widget instance.
         * element, data, api: the three values Duda hands the widget's JS.
         * options (optional): { onReady: function ({ element, version }) {} }
         *   onReady runs after the core finished setting the widget up. Use it
         *   in a client shell to add behavior on top without editing the core.
         */
        init: function (element, data, api, options) {
            options = options || {};
            run(element, data, api);
            try {
                element.dispatchEvent(new CustomEvent('rm:core:ready', {
                    bubbles: true,
                    detail: { module: 'productCard', version: VERSION }
                }));
            } catch (e) { /* very old browser: no CustomEvent constructor */ }
            if (typeof options.onReady === 'function') {
                options.onReady({ element: element, version: VERSION });
            }
        }
    };
})(window);

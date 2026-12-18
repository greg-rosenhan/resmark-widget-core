# resmark-widget-core

Shared, versioned core JavaScript for Resmark's Duda widgets.

Each Duda widget that uses a core is a **thin shell**: its own HTML, CSS and
panel inputs, plus a few lines of JavaScript that load one of these files at a
pinned version and start it. Behavior is fixed here once; every shell pinned to
that version gets it. Per-client widgets differ only in layout and settings.

This repository is public because jsDelivr only serves public repositories.
Everything in it is browser code that site visitors download anyway. **Never
commit API keys, tokens, or client data here.**

## Modules

| Module | Folder | Latest | Pinned commit | Used by |
|---|---|---|---|---|
| Product card | `product-card/` | 0.1.0 (pilot) | `9041682` | Resmark Product Widget - Core Pilot |
| Availability | `availability/` | 0.1.0 (pilot) | `b1b5403` | Resmark Departures Board, Resmark List View - Core Pilot |

## How a widget loads a core

In the widget's JavaScript tab:

```js
dmAPI.runOnReady('rmProductWidget', function () {
    var CORE_VERSION = '0.1.0';
    var CORE_URL = 'https://cdn.jsdelivr.net/gh/greg-rosenhan/resmark-widget-core@90416827c1c897eb2ea37fde0863e70c8a876134/product-card/product-card.core.min.js';
    dmAPI.loadScript(CORE_URL, function () {
        window.ResmarkCore.productCard.versions[CORE_VERSION]
            .init(element, data, api, { onReady: function () { /* client add-ons */ } });
    });
});
```

The full shell (with the already-loaded check and the failed-load message) lives
in the widget's own folder in ResmarkWidgets, as `product.js`.

## Versions and pinning

- Each file registers itself as `window.ResmarkCore.<module>.versions['<version>']`,
  so two widgets on one page can pin different versions.
- Widgets load a core by the **full commit hash** of the commit that released it
  (the `@...` part of the URL), never from `main`. A commit can't change, so a
  site pinned to one can't change under you, and jsDelivr caches it permanently.
- Every release is listed in the Releases table below with its commit.
- To change behavior: bump the version, commit, then move widgets to the new
  commit one at a time.

## Releases

| Module | Version | Commit | Date | Notes |
|---|---|---|---|---|
| product-card | 0.1.0 | `90416827c1c897eb2ea37fde0863e70c8a876134` | 2026-12-17 | Pilot. Resmark Product Widget behavior (2026-12-04 build), unchanged. |
| availability | 0.1.0 | `b1b5403e6026b8b68ca18508604842ab0c05d9eb` | 2026-12-18 | Resmark login, ListView/search paging, seat-status rules, fake-UTC helpers. Moved unchanged from the list view. |

## Releasing a change

1. Edit the module's source (`product-card/product-card.core.js`) in the
   ResmarkWidgets folder, where the tests live, and bump `VERSION` at the top.
2. Run that widget's tests and QA there, then rebuild the `.min.js`.
3. Copy both files here and commit. Note the new commit's full hash.
4. Add a row to the Releases table (a second, small commit).
5. In each shell that should get the change: set `CORE_VERSION` and the commit
   hash in `CORE_URL`, rebuild the shell's minified JS, paste it into Duda.

## Rolling back

Point the shell back at the previous release's commit hash and paste. Old commits stay available.

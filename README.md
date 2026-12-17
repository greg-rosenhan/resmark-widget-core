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

| Module | Folder | Latest | Used by |
|---|---|---|---|
| Product card | `product-card/` | 0.1.0 (pilot) | Resmark Product Widget - Core Pilot |

## How a widget loads a core

In the widget's JavaScript tab:

```js
dmAPI.runOnReady('rmProductWidget', function () {
    var CORE_VERSION = '0.1.0';
    var CORE_URL = 'https://cdn.jsdelivr.net/gh/greg-rosenhan/resmark-widget-core@product-card-v0.1.0/product-card/product-card.core.min.js';
    dmAPI.loadScript(CORE_URL, function () {
        window.ResmarkCore.productCard.versions[CORE_VERSION]
            .init(element, data, api, { onReady: function () { /* client add-ons */ } });
    });
});
```

The full shell (with the already-loaded check and the failed-load message) lives
in the widget's own folder in ResmarkWidgets, as `product.js`.

## Versions and tags

- Each file registers itself as `window.ResmarkCore.<module>.versions['<version>']`,
  so two widgets on one page can pin different versions.
- Each release gets a git tag named `<module>-v<version>`, for example
  `product-card-v0.1.0`. Widgets load by tag, never from `main`.
- **A released tag is never changed or moved.** Sites pinned to it would change
  under them, and jsDelivr caches a tagged file permanently anyway. To change
  behavior: bump the version, tag again, then move widgets over one at a time.

## Releasing a change

1. Edit the module's source (`product-card/product-card.core.js`) in the
   ResmarkWidgets folder, where the tests live, and bump `VERSION` at the top.
2. Run that widget's tests and QA there, then rebuild the `.min.js`.
3. Copy both files here, commit, and tag `<module>-v<version>`.
4. In each shell that should get the change: set `CORE_VERSION` and the tag in
   `CORE_URL`, rebuild the shell's minified JS, paste it into Duda.

## Rolling back

Point the shell back at the previous tag and paste. Old tags stay available.

# Facts ledger

Only record facts that affect simulation, hardware, compatibility, or external APIs. Every entry needs a traceable source and a status.

| ID | Fact | Source | Status | Notes |
| --- | --- | --- | --- | --- |
| C1 | Seven exercise starts, each allowing three hours | Iraqi Ministry of Education, التصميم المنطقي, second grade, tenth edition (2025), PDF pp. 15, 17, 21, 25, 28, 32, 37 | Sourced | Checked the page images. See the curriculum map. |
| C2 | Five standard checklist weights in order are 5%, 15%, 15%, 10%, 5% | Same edition, p. 14 | Sourced | Sum is 50%. Teacher controls assessment. |
| C3 | Seven binary truth functions, including equality for two-input XNOR | Same edition, pp. 16, 17, 20, 23, 27, 31, 36, 40 | Derived and cross-checked | See `chapter-one.test.ts`. |
| C4 | The board exercise for 1-7 combines XOR and inversion | Same edition, pp. 37–40 | Sourced | Part names identify curriculum scope only. |

No IC pinouts or component parameters are approved yet. Do not invent any.

## Offline engineering build

| ID | Fact | Source | Status |
| --- | --- | --- | --- |
| B1 | Vite builds the library in memory for the HTML packager. | [JavaScript API](https://vite.dev/guide/api-javascript.html#build), [build options](https://vite.dev/config/build-options.html#build-write), [local lockfile](../package-lock.json) | Sourced and tested with the existing MIT-licensed Vite 8.4.2. npm registry release date 2026-12-08, checked 2026-12-31. No new package installed. |
| B2 | A local script can start a worker from a Blob URL. | [MDN embedded workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers#embedded_workers), [worker policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src) | Sourced. Observed from disk in two browsers. See [evidence](FEATURES.md). |
| B3 | Node can execute an embedded script as a worker with the eval option. | [Node worker threads](https://nodejs.org/docs/latest-v22.x/api/worker_threads.html), [local test](../scripts/build-offline.mjs) | Sourced and tested. Only the freshly built project script runs here. |

## Interactive editor

| ID | Fact | Source | Status |
| --- | --- | --- | --- |
| B4 | The schematic draws vector outlines, rounded controls and scaled coordinates. | MDN [Path2D](https://developer.mozilla.org/en-US/docs/Web/API/Path2D/Path2D), [roundRect](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/roundRect), [setTransform](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/setTransform) | Used in [paint.ts](../apps/web/paint.ts). |
| B5 | Pointer capture directs subsequent pointer events to the canvas during a drag. | MDN [setPointerCapture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture) | Used in [editor.ts](../apps/web/editor.ts). Manual drag checks in Brave. |
| B6 | The editor observes canvas size and schedules drawing before repaint. | MDN [ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver), [requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) | Sourced. School hardware frame timing pending. |

## Appearance and native host candidates

| ID | Fact | Primary reference | DAIRA check |
| --- | --- | --- | --- |
| B7 | Storage access can throw. Behaviour at file URLs can differ between browsers. | [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Verified reload in Brave and failure paths in [storage tests](../scripts/workspace.test.mjs). |
| B8 | Logical margins, borders and insets follow writing direction. A modal dialog makes the rest of the page inert. | [MDN logical CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values), [showModal](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) | Tested Arabic, English and Commands in Brave. |
| B9 | WCAG 2.2 AA sets a 4.5 to 1 minimum for ordinary text. | [W3C contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | [Palette tests](../scripts/workspace.test.mjs) cover specified foreground and background pairs. A full accessibility audit remains. |
| B10 | Node can run a script with an explicit context object. | [Node VM](https://nodejs.org/api/vm.html) | [Build tests](../scripts/build-offline.mjs) instrument our own packaged UI callbacks separately from the worker. |
| B11 | Canvas radial gradient stops and text width limits are used for the indicator lights and compact labels. | TypeScript 6.0.3 `lib.dom.d.ts` declarations for `CanvasGradient`, `createRadialGradient` and `fillText`. [Canvas specification](https://html.spec.whatwg.org/multipage/canvas.html) | [Drawing tests](../scripts/paint.test.mjs) and local browser screenshots. |
| B12 | The caps on a rounded stroke extend into a gap by half the line width at each end. | [Canvas line caps](https://html.spec.whatwg.org/multipage/canvas.html#dom-context-2d-linecap-dev) | [Wire patterns](../apps/web/symbols.ts) account for both ends. Tests cover six zoom levels. |
| B13 | SVG mathematical labels in an RTL page need a stable left-to-right reading order. | [SVG text direction](https://www.w3.org/TR/SVG2/text.html#TextDirection) and the Arabic editor screenshot check | [Library](../apps/web/panel.ts) sets explicit LTR on the gate marks. |
| B14 | Browser checks use a new page with an offline context and a specified pixel density. | Playwright 1.55.1 `playwright-core/types/types.d.ts` in the [QA installation](TOOLBELT.md) | [Visual checks](../scripts/visual-review.mjs) observe page requests and errors. No whole-device traffic claim. |
| H1 | WebView2 supports local content through virtual host mapping. | [Microsoft local content](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/working-with-local-content) | Proposed Windows path. |
| H2 | WebKitGTK WebView supports loading a URI. | [WebKitGTK WebView](https://webkitgtk.org/reference/webkit2gtk/stable/class.WebView.html) | Proposed Linux path for Debian and Arch. |
| H3 | WebViewAssetLoader exposes bundled app assets to Android WebView. | [Android local content](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content) | Proposed Android path, pending dependency review. |
| H4 | WKWebView supports loading a local file with a specified read scope. | [Apple WKWebView](https://developer.apple.com/documentation/webkit/wkwebview) | Proposed iOS path. |

H1–H4 identify candidates only. Worker execution, storage lifetime and offline operation must pass the [host checklist](FEATURES.md#native-packaging-plan) on each target.

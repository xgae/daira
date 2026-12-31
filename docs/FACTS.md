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

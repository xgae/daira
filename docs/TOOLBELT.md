# Project tools

## Offline editor visual checks

Installed 2027-01-01 for isolated browser tests on the Windows development machine. These tools stay outside the student HTML, the application dependencies and CI.

| Tool | Pin | Licence | Source |
| --- | --- | --- | --- |
| @playwright/test | 1.55.1 | Apache-2.0 | [npm release](https://www.npmjs.com/package/@playwright/test/v/1.55.1) |
| playwright | 1.55.1 | Apache-2.0 | [npm release](https://www.npmjs.com/package/playwright/v/1.55.1) |
| playwright-core | 1.55.1 | Apache-2.0 | [npm release](https://www.npmjs.com/package/playwright-core/v/1.55.1) |

Reviewed package metadata and READMEs before installation. The install disabled lifecycle scripts and optional packages. It downloaded no browsers. For a new checkout review packages under Master §25.1 first. Use the following commands from the project root.

```powershell
npm ci
npm run build
npm install --prefix dist/visual-checks --ignore-scripts --no-audit --no-fund --omit=optional --save-exact @playwright/test@1.55.1
npm ls --prefix dist/visual-checks --all
node scripts/visual-review.mjs "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe"
node scripts/visual-review.mjs "C:/Program Files/Google/Chrome/Application/chrome.exe"
```

When the isolated lockfile already exists, use `npm ci --prefix dist/visual-checks --ignore-scripts --no-audit --no-fund --omit=optional` instead of installing again.

Use a trusted locally installed Chromium browser. The [check](../scripts/visual-review.mjs) opens only the packaged HTML, uses an isolated temporary profile, disables network access in the browser context and reports attempted HTTP requests from the page. It records screenshots in ignored `dist/visual-checks`. Review these at actual size, including arrows, inversions and the LTR gate marks in Arabic. The check cannot establish school hardware performance or device compatibility. Keep the manual [school checklist](MANUAL_QA.md).

To remove this QA installation, close its test processes, keep any needed evidence and discard only the ignored `dist/visual-checks` directory. No system browser or global package changes are required.

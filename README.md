<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/neon.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/brand/ink.png">
    <img src="docs/brand/neon.png" width="112" height="112" alt="DAIRA circuit ring">
  </picture>
</p>

<h1 align="center">دائرة &nbsp;·&nbsp; DAIRA</h1>

<p align="center" dir="rtl">مختبر للمنطق الرقمي يعمل دون إنترنت. صِل البوابات، وغيّر حالة المفاتيح، وتابع النتيجة في جدول الحقيقة.</p>
<p align="center">A digital logic lab in one offline HTML file. Wire up a circuit in Arabic or English and follow the signals from switch to LED.</p>

<p align="center">
  <a href="https://github.com/xgae/daira/actions/workflows/ci.yml"><img src="https://github.com/xgae/daira/actions/workflows/ci.yml/badge.svg?branch=main" alt="Build and tests on main"></a>
</p>

<p align="center">
  <a href="#first-circuit">First circuit · جرّب الدائرة</a> &nbsp; / &nbsp;
  <a href="#build">Build</a> &nbsp; / &nbsp;
  <a href="docs/FEATURES.md">Editor guide</a> &nbsp; / &nbsp;
  <a href="docs/STATUS.md">Project status</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/arabic.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/brand/english.png">
  <img src="docs/brand/arabic.png" width="100%" alt="DAIRA half adder with A on and B off. The sum is 1, carry is 0, and the third truth-table row is highlighted.">
</picture>

<p align="center">
  <a href="docs/brand/arabic.png">العربية · بوابات ملوّنة</a> &nbsp; / &nbsp;
  <a href="docs/brand/english.png">English · Drawing paper</a>
</p>

<a id="first-circuit"></a>

## ماذا يحدث عندما يعمل المفتاحان معًا؟

<div dir="rtl">

افتح ملف <code>DAIRA.html</code> بالنقر المزدوج. تبدأ التجربة بدائرة نصف جامع، وفيها المفتاح <b>A</b> مغلق والمفتاح <b>B</b> مفتوح.

1. قبل أن تنقر على <b>B</b>، توقّع أيّ المؤشرين سيضيء.
2. انقر عليه. ينطفئ مؤشّر المجموع <b>S</b> ويضيء مؤشّر الحمل <b>C</b>. ينتقل التظليل إلى الصف الأخير من جدول الحقيقة.
3. احذف السلك المتصل بالمؤشّر <b>C</b>. ماذا تعني <b>Z</b>؟ جرّب التراجع بالضغط على <kbd>Ctrl</kbd> + <kbd>Z</kbd>.

لمقارنة البوابات، اختر <b>أمثلة ← البوابات السبع</b>. يمكنك تغيير شكل الرسم والواجهة من دون تغيير التوصيلات.

</div>

## Try the half adder

Open the built file and choose **EN**. A starts on and B starts off. Predict which light will come on when you click B, then compare your answer with the highlighted row.

| A | B | Sum S · XOR | Carry C · AND |
|:-:|:-:|:-----------:|:-------------:|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 1 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |

Disconnect C. Its reading changes to **Z** because the input is floating. DAIRA hides the table until the wire is back. Press <kbd>Ctrl</kbd> + <kbd>Z</kbd> to reconnect it.

**Try one change.** Replace XOR with OR and reconnect both switches and S. Which single row changes? Open **Examples → Seven gates** to compare the two outputs at the same input settings.

<a id="build"></a>

## Build the offline file

If you already have `DAIRA.html`, double-click it. You can copy that one file to a school computer. **Closing or refreshing the tab loses your circuit edits.**

[Download the source ZIP](https://github.com/xgae/daira/archive/refs/heads/main.zip) and extract it. On a computer with Node.js 22, open a terminal in the folder containing `package.json`. The first install needs access to the package registry.

```sh
npm ci
npm run build
```

Open **`dist/DAIRA.html`**. The editor runs from disk. The separate `DAIRA-engine-check.html` is a diagnostic report.

## At the workbench

| Try this | What to look for |
| --- | --- |
| Connect a switch to several gates | One click changes every connected input. Dots mark branches. |
| Choose **Seven gates** | NOT, AND, NAND, OR, NOR, XOR and XNOR share two switches. Only A feeds NOT. |
| Read the traces | Each step corresponds to a row in the truth table. Complete circuits support up to eight switches in the table. |
| Press <kbd>Ctrl</kbd> + <kbd>K</kbd> | Find a part in either language, switch to Focus or change the panels. |
| Change **Circuit drawing** | Try coloured gates, electrical symbols or violet chips. The circuit stays live. |

## Inside the project

- [Simulation engine](packages/core) · An event queue propagates changes through the wired circuit. The engine runs without a browser.
- [Editor](apps/web) · The canvas draws the result. A separate worker computes the readings and truth table.
- [Checks](docs/TOOLBELT.md) · Run `npm run check` for the automated suite. The optional browser checks capture the editor in both languages.
- [School trials](docs/MANUAL_QA.md) · The questions to answer on classroom machines, including small screens and offline use.

This is a development preview. The [installation plan](docs/FEATURES.md#native-packaging-plan) covers Windows, Debian, Arch Linux, Android and iOS. Native installers are still pending. The older standalone demos in Releases are archived experiments.

[Report a problem](https://github.com/xgae/daira/issues/new) with the browser, the wiring, the switch positions and what you expected to see. Please leave student names and private class materials out of public issues.

---

**Fajer Abedalnabie · فجر عبدالنبي** — Creator and project lead · صاحب المشروع وقائد تطويره<br>
Basra, Iraq · البصرة، العراق

Fajer uses AI coding assistants to help implement and test the circuits and editor.

<div dir="rtl">يستعين فجر بأدوات الذكاء الاصطناعي في برمجة المحاكي والمحرّر واختبارهما.</div>

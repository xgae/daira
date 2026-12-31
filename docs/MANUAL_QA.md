# School device checks

These are release checks. A blank result is unverified. Keep student files, names and screenshots with personal data out of Git.

## What to record

Record the build hash, OS, browser and version, CPU, memory, storage, graphics, display scale, charger or battery and test date. For each check write the expected and actual results, with steps to repeat any failure. Retest on the same device after a fix.

| Equipment reported by the owner | Priority test | Status |
| --- | --- | --- |
| Older Intel dual-core and quad-core desktops | Start, edit, switch, save and recover on integrated graphics | Pending |
| OptiPlex 3020, fourth-generation Core i5 | Integrated graphics first, then a low-end card if available. Check the card model. | Pending |
| Sixth-generation U-series Core i5 laptop, 8 GB and NVMe | Classroom workload on battery and projector | Pending |
| Eighth-generation U-series Core i5 laptop, 8 GB and NVMe | Same workload and cross-machine file exchange | Pending |
| Low-memory reference, 4 GB with hard disk | Cold start and power-loss recovery using a disposable copy | Pending |

## Offline HTML acceptance

Run once per browser with default privacy settings. Record each result separately for Brave, Helium, Edge and Chrome. All are pending. Use only the official HTML file. Include Windows 10 and 11, then record any additional OS actually tested.

1. Start with an empty test profile. Disable connectivity for the test. Double-click the file on disk, then open the USB copy. Check the shared folder on a local network without internet. Record startup and all page requests. Reject missing assets and any outbound requests, including failed attempts.
2. Check Arabic RTL controls, unmirrored schematic, keyboard focus, scaling and right-to-left text in A4 preview. Build a two-switch AND circuit. Verify 00, 01, 10, 11 give 0, 0, 0, 1. Rewire it as XOR and expect 0, 1, 1, 0. The table must follow the edit.
3. Test save, reopen, autosave recovery and denied storage. Keep the last valid circuit after a corrupt import. Test the named checklist, rows 2 and 5, and the printed PDF with a fictional name.
4. Time five cold opens per device, measure idle memory and animate 150 components. Apply §15 budgets including cold start below 3 seconds on school i5 laptops or 5 seconds on the hard-disk reference. Check reduced motion, low-power mode and a responsive stop control during feedback stress. Record frames blocked over 16 ms.
5. Repeat the circuit and report checks in each native application. Test install, offline launch, opening the same saved circuit, upgrade and removal on Windows, Debian, Arch and Android. Check the portable EXE separately. Record package checksums and signing status.

## Repeatable engine measurements

Run `npm run check` first. Run `npm test -- packages/core/test/kernel-classroom.test.ts --reporter=verbose` for 64 independently controlled NAND loops with recovery and 200 gates sharing one switch.

For timing only, run the PowerShell block at the repository root after the build. It checks the actual outputs outside the timed interval. It discards five warm-ups per workload and reports the median and 95th percentile. The second workload measures 64 seeded self-inverters, without extra monitoring gates. These timings exclude the display, app startup and circuit construction.

```powershell
@'
import { DigitalKernel } from '@daira/core';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const measure = (label, setup, trials) => {
  const ms = [];
  for (let i = -5; i < trials; i++) {
    const { simulate, verify } = setup();
    const start = performance.now();
    simulate();
    const elapsed = performance.now() - start;
    verify();
    if (i >= 0) ms.push(elapsed);
  }
  ms.sort((a, b) => a - b);
  const quantile = (p) => ms[Math.ceil(p * trials) - 1].toFixed(3);
  console.log(label, 'runs', trials, 'median ms', quantile(0.5), 'p95 ms', quantile(0.95));
};

measure('200 gates', () => {
  const k = new DigitalKernel();
  const a = k.primaryInput('A');
  const outs = Array.from({ length: 200 }, () => k.gate('NOT', [a]));
  k.setInput(a, 0, 0);
  k.runUntil(1);
  for (const y of outs) assert.equal(k.settledValue(y), 1);
  k.setInput(a, 1, 1);
  return {
    simulate() { k.runUntil(2); },
    verify() {
      for (const y of outs) assert.equal(k.settledValue(y), 0);
      assert.equal(k.diagnostics.length, 0);
    },
  };
}, 200);

measure('64 oscillators', () => {
  const k = new DigitalKernel();
  const loops = Array.from({ length: 64 }, (_, i) => {
    const q = 'Q' + i;
    k.gate('NOT', [q], q);
    k.seed(q, i % 2);
    return q;
  });
  return {
    simulate() { k.run(); },
    verify() {
      assert.deepEqual(new Set(k.oscillatingNets()), new Set(loops));
      assert.equal(k.diagnostics.length, loops.length);
      for (const q of loops) assert.equal(k.settledValue(q), 'X');
    },
  };
}, 40);
'@ | node --input-type=module
```

### Development machine only

On 2026-12-31 with the core from `f5565f4`, Windows, Node 22.24.0, Core i5-13420H and 16 GB RAM, the first measured run gave the following values.

| Workload | Trials | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| Switch driving 200 NOT gates | 200 | 0.106 ms | 0.379 ms |
| 64 simultaneous oscillators with default limits | 40 | 43.424 ms | 46.481 ms |

The stress run exceeds one 16 ms frame. Keep simulation off the UI thread and test responsiveness on real devices. The test size leaves the circuit limits unchanged.

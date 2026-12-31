import { DairaError, digitalTable, type DigitalCircuit, type GateKind } from '@daira/core';

// C3 in docs/FACTS.md. Expected answers are used only to mark measurements.
const reference = {
  NOT: '10', AND: '0001', OR: '0111', XOR: '0110', NOR: '1000', NAND: '1110', XNOR: '1001',
} satisfies Record<GateKind, string>;

function measure(circuit: DigitalCircuit, expected: string) {
  const { rows, mismatches } = digitalTable(circuit, { expected: [...expected] });
  return { bits: rows.map(r => r.outputs).join(''), correct: rows.length - mismatches!.length };
}

function checkGate(name: GateKind) {
  const wire = (id: string, pin: 'A' | 'B') => ({
    from: { componentId: id, pin: 'Y' as const }, to: { componentId: 'gate', pin },
  });
  const circuit: DigitalCircuit = {
    parts: [{ kind: 'SWITCH', id: 'a', value: 0 },
      ...(name === 'NOT' ? [] : [{ kind: 'SWITCH', id: 'b', value: 0 } as const]),
      { kind: name, id: 'gate' }, { kind: 'LED', id: 'led' }],
    wires: [wire('a', 'A'), ...(name === 'NOT' ? [] : [wire('b', 'B')]),
      { from: { componentId: 'gate', pin: 'Y' }, to: { componentId: 'led', pin: 'A' } }],
  };
  return { name, ...measure(circuit, reference[name]) };
}

const gates = Object.keys(reference) as GateKind[];
const copy = {
  ar: { pass: 'اجتاز المحرّك الفحص', fail: 'تختلف بعض النتائج عن القيم المتوقعة',
    error: 'تعذّر إكمال الفحص. يُرجى فتح الملف مجددًا في متصفح يدعم تشغيل المحرّك محليًا.' },
  en: { pass: 'Engine checks passed', fail: 'Some measurements differ from the expected values',
    error: 'Check failed. Reopen the file in a browser that allows local workers.' },
};

function report() {
  const status = document.querySelector('output')!;
  const text = document.documentElement.lang === 'ar' ? copy.ar : copy.en;
  const code = document.currentScript!.textContent!;
  let worker: Worker | undefined;
  let url: string | undefined;
  const timeout = setTimeout(failure, 10000);
  function stop() {
    clearTimeout(timeout);
    worker?.terminate();
    if (url) URL.revokeObjectURL(url);
  }
  function failure() {
    stop();
    status.textContent = text.error;
    status.className = 'error';
  }
  try {
    url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onerror = worker.onmessageerror = failure;
    worker.onmessage = ({ data }: MessageEvent<ReturnType<typeof checkGate>[]>) => {
      if (!Array.isArray(data) || data.length !== gates.length) return failure();
      stop();
      let count = 0, total = 0;
      for (const [i, { name, bits, correct }] of data.entries()) {
        if (name !== gates[i] || bits.length !== reference[name].length) return failure();
        const row = document.querySelector('tbody')!.insertRow();
        for (const value of [name, bits, reference[name], correct + ' / ' + bits.length]) {
          row.insertCell().textContent = value;
        }
        if (bits !== reference[name]) row.className = 'error';
        count += correct;
        total += bits.length;
      }
      status.textContent = (count === total ? text.pass : text.fail) + '   ·   \u2066' + count + ' / ' + total + '\u2069';
      status.className = count === total ? 'pass' : 'error';
    };
    worker.postMessage('gates');
  } catch {
    failure();
  }
}

// The same single script runs in two contexts. Only the worker enters the simulator.
if (typeof document === 'undefined') {
  self.onmessage = ({ data }: MessageEvent<'gates' | { circuit: DigitalCircuit; expected: string }>) => {
    try {
      self.postMessage(data === 'gates' ? gates.map(checkGate) : measure(data.circuit, data.expected));
    } catch (error) {
      if (!(error instanceof DairaError)) throw error;
      self.postMessage({ error: error.code });
    }
  };
} else {
  report();
}

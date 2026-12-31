import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DairaError, DigitalKernel, resolveDrivers } from '@daira/core';

test('a Node consumer can build an AND circuit and change the inputs', () => {
  const circuit = new DigitalKernel();
  const a = circuit.primaryInput('A');
  const b = circuit.primaryInput('B');
  const y = circuit.gate('AND', [a, b]);
  // Only two known high inputs make AND high. Low masks an unknown input.
  const rows = [
    [0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1],
    ['X', 0, 0], ['Z', 1, 'X'], [1, 1, 1],
  ];
  for (const [time, [left, right, expected]] of rows.entries()) {
    circuit.setInput(a, left, time);
    circuit.setInput(b, right, time);
    circuit.runUntil(time + 1);
    assert.equal(circuit.settledValue(y), expected, `AND(${left}, ${right})`);
  }
  assert.deepEqual(circuit.diagnostics, []);
});

test('a consumer can resolve competing drivers and recognize typed errors', () => {
  assert.equal(resolveDrivers([0, 1]), 'X');
  assert.equal(resolveDrivers(['Z', 1]), 1);
  const circuit = new DigitalKernel();
  assert.throws(() => circuit.setInput('missing', 1, 0), (error) =>
    error instanceof DairaError && error.code === 'E_UNKNOWN_NET');
});

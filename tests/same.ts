import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { runCpp } from '../src/engine/cpp/run.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

export type Case = [name: string, source: string, input?: string];
export type Wrong = [name: string, source: string, message: RegExp];

const HEADERS = [
  'iostream', 'string', 'vector', 'array', 'limits', 'climits', 'cstdint', 'iomanip', 'algorithm', 'functional', 'utility', 'memory', 'map', 'set', 'unordered_map', 'unordered_set',
  'tuple', 'stack', 'queue', 'deque', 'list', 'iterator', 'numeric', 'optional', 'stdexcept', 'sstream', 'fstream', 'type_traits', 'concepts', 'compare', 'cmath', 'cctype', 'initializer_list', 'exception',
];
/** A program from what goes above `main` and what goes inside. */
export const main = (body: string, extra = '', headers = HEADERS) => `${headers.map((h) => `#include <${h}>`).join('\n')}\n${extra}\nint main() {\n${body}\n}\n`;

/** Programs that must print exactly what real C++ prints. */
export function same(title: string, cases: Case[]) {
  describe(`${title}: the same as g++`, { concurrency: parallel }, () => {
    for (const [name, source, input] of cases) {
      test(name, async () => {
        const ours = runCpp(source, input);
        assert.equal(ours.error, undefined, `${JSON.stringify(ours.error)}\n${ours.output}`);
        if (!hasGpp) return;
        const real = await gpp(source, input);
        assert.ok(real.compiled, real.messages);
        assert.equal(ours.output, real.output);
      });
    }
  });
}

/** Programs that real C++ refuses, and what we say about them. */
export function wrong(title: string, cases: Wrong[]) {
  describe(`${title}: refused like g++`, { concurrency: parallel }, () => {
    for (const [name, source, message] of cases) {
      test(name, async () => {
        const ours = runCpp(source);
        assert.ok(ours.error, `it ran and printed: ${ours.output}`);
        assert.notEqual(ours.error.kind, 'unsupported', ours.error.message.en);
        assert.notEqual(ours.error.kind, 'runtime', ours.error.message.en);
        assert.match(`${ours.error.message.en} ${ours.error.why?.en ?? ''} ${ours.error.fix?.en ?? ''}`, message);
        if (hasGpp) assert.equal((await gpp(source)).compiled, false, 'g++ accepts it');
      });
    }
  });
}

/** Programs that build, but stop while running. */
export function crash(title: string, cases: Wrong[]) {
  describe(`${title}: stops while running`, () => {
    for (const [name, source, message] of cases) {
      test(name, () => {
        const ours = runCpp(source);
        assert.equal(ours.error?.kind, 'runtime', `${ours.error?.message.en} ${ours.output}`);
        assert.match(`${ours.error!.message.en} ${ours.error!.why?.en ?? ''} ${ours.error!.fix?.en ?? ''}`, message);
      });
    }
  });
}

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { LESSONS } from '../src/data/lessons/index.ts';
import type { Step } from '../src/data/lessons/types.ts';
import { carryOver } from '../src/engine/cpp/files.ts';
import { runCpp } from '../src/engine/cpp/run.ts';
import type { Text } from '../src/engine/cpp/text.ts';
import { assemble as arranged, judge, tidy, withMain } from '../src/engine/judge.ts';
import { gpp, hasGpp, parallel } from './gpp.ts';

/** Programs in a step that must behave the same in real C++. */
function programs(s: Step): { source: string; input: string }[] {
  switch (s.kind) {
    case 'idea':
      return s.code ? [{ source: s.code, input: '' }] : [];
    case 'watch':
      return [{ source: s.code, input: s.input ?? '' }];
    case 'predict':
      if (s.shown) return [];
      return s.options[s.answer].screen === undefined ? [] : [{ source: s.code, input: s.input ?? '' }];
    case 'arrange':
      return [{ source: arranged(s, s.pieces), input: s.input ?? '' }];
    case 'code':
      return [
        ...(s.check.cases ?? [{ input: s.input }]).map((c) => ({ source: s.solution, input: c.input ?? '' })),
        ...(s.check.calls ?? []).map((c) => ({ source: withMain(s.solution, c.code), input: '' })),
      ];
    default:
      return [];
  }
}

test('ids are unique', () => {
  const ids = LESSONS.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const l of LESSONS) {
    const steps = l.steps.map((s) => s.id);
    assert.equal(new Set(steps).size, steps.length, l.id);
    assert.equal(l.steps[l.steps.length - 1].kind, 'recap', `${l.id} ends with a recap`);
  }
});

test('every text exists in both languages, and the Arabic is Arabic', () => {
  const visit = (x: unknown, where: string) => {
    if (Array.isArray(x)) return x.forEach((v, i) => visit(v, `${where}[${i}]`));
    if (!x || typeof x !== 'object') return;
    if ('en' in x && 'ar' in x) {
      const { en, ar } = x as Text;
      assert.ok(en.trim() && ar.trim(), `${where} is empty`);
      assert.doesNotMatch(en, /[\u0600-\u06ff]/, `${where}.en has Arabic`);
      if (/[a-z]{3}/i.test(en.replace(/`[^`]*`/g, ''))) assert.match(ar, /[\u0600-\u06ff]/, `${where}.ar`);
      for (const s of [en, ar]) assert.equal(s.split('`').length % 2, 1, `${where}: unbalanced code mark in ${s}`);
      return;
    }
    for (const [k, v] of Object.entries(x)) visit(v, `${where}.${k}`);
  };
  for (const l of LESSONS) visit(l, l.id);
  // Lesson titles are plain text everywhere they appear.
  for (const l of LESSONS) assert.doesNotMatch(l.title.en + l.title.ar + l.shortTitle, /`/, l.id);
});

/** `CHAPTER=c8,c9` checks only those chapters, so the long run can be split. */
const only = process.env.CHAPTER?.split(',');

for (const lesson of LESSONS.filter((l) => !only || only.includes(l.id.split('-')[0]))) {
  describe(lesson.id, { concurrency: parallel }, () => {
    for (const step of lesson.steps) {
      test(step.id, async () => {
        for (const { source, input } of programs(step)) {
          const ours = runCpp(source, input);
          assert.equal(ours.error, undefined, JSON.stringify(ours.error));
          if (!hasGpp) continue;
          const real = await gpp(source, input);
          assert.ok(real.compiled, real.messages);
          assert.equal(ours.output, real.output);
        }

        if (step.kind === 'predict') {
          const right = step.options[step.answer];
          if (step.shown) {
            if (step.shown !== true && hasGpp) assert.equal((await gpp(step.code, '', step.shown)).output, right.screen);
            return;
          }
          const { output, error } = runCpp(step.code, step.input);
          if (right.screen === undefined) {
            assert.ok(error);
            if (hasGpp) assert.equal((await gpp(step.code)).compiled, false);
          } else {
            assert.equal(output, right.screen);
            const same = step.options.filter((o) => o.screen !== undefined && tidy(o.screen) === tidy(right.screen!));
            assert.equal(same.length, 1, 'only one option may be right');
          }
        }

        if (step.kind === 'arrange' && step.extras) {
          const goal = runCpp(arranged(step, step.pieces), step.input).output;
          const n = step.pieces.length;
          for (let i = 0; i < n; i++) {
            const trap = step.pieces.map((x, j) => (j === i ? step.extras![0] : x));
            const r = runCpp(arranged(step, trap), step.input);
            assert.ok(r.error || r.output !== goal, 'the extra line must not also work');
          }
        }

        if (step.kind === 'code') {
          const from = step.from && lesson.steps.find((s) => s.id === step.from);
          if (step.from) assert.ok(from && from.kind === 'code', 'from points to a coding step');
          const start = from && from.kind === 'code' ? carryOver(from.solution, step.start) : step.start;
          assert.equal(judge(step.solution, step.check, step.input).kind, 'pass', JSON.stringify(judge(step.solution, step.check, step.input)));
          assert.notEqual(judge(start, step.check, step.input).kind, 'pass', 'the starting code already passes');
          if (step.check.cases?.some((c) => c.input !== undefined)) {
            assert.ok(step.input, 'steps that read input start with some typed in');
          }
        }
      });
    }
  });
}

test('the error message shown in "Reading errors" is what g++ really says', { skip: !hasGpp }, async () => {
  const errors = LESSONS.find((l) => l.id === 'c1-errors')!;
  const program = errors.steps.find((s) => s.id === 'nothing-runs') as Extract<Step, { kind: 'predict' }>;
  const shown = (errors.steps.find((s) => s.id === 'message') as Extract<Step, { kind: 'anatomy' }>).parts.map((x) => x.code).join('');
  const { messages } = await gpp(program.code);
  assert.match(messages.replace(/[‘’]/g, "'").replace(/^.*\.cpp:/gm, 'main.cpp:'), new RegExp(shown.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
});

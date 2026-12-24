import type { Text } from '../../engine/cpp/text.ts';

/** How a coding step is judged: by what the program does, never by how it is written. */
export interface Check {
  /** Each case runs the program with this keyboard input and compares the whole screen. */
  cases?: { input?: string; output: string }[];
  /** Each one replaces `main` with these lines, so a function is tried with values the learner did not see. */
  calls?: { code: string; prints: string }[];
  /** For open "change it" steps: anything that runs and prints something new passes. */
  differentFrom?: string;
  /** The point of the step is to practise this piece of C++, so it (or one alternative) has to appear. */
  uses?: { code: string | string[]; say: Text }[];
}

/** One thing to type in a practice terminal. What it prints is checked against the real tools. */
export interface Command {
  /** What to do, in words. */
  ask: Text;
  /** The command itself. */
  run: string;
  /** Other ways to type it, as a regular expression. Its groups fill `{1}`, `{2}` in `prints`. */
  also?: string;
  prints: string;
  /** What just happened. */
  says: Text;
  /** Typed inside the debugger. */
  gdb?: boolean;
  /** A file that changes just before this command. */
  edit?: { file: string; text: string };
}

export type CodeMode = 'play' | 'fix' | 'write' | 'build';

export type StepBody =
  /** One idea in words, with optional code to look at. */
  | { kind: 'idea'; body: Text; code?: string; after?: Text }
  /** A line taken apart. The learner opens every piece. */
  | { kind: 'anatomy'; body: Text; parts: { code: string; name: Text; says: Text }[]; stacked?: boolean }
  /** Step through a program and watch the screen and memory. */
  | { kind: 'watch'; body: Text; code: string; input?: string; after?: Text }
  /** Guess before running. Options are screens, unless the program does not compile. */
  | {
      kind: 'predict';
      body: Text;
      code: string;
      /** The practice engine cannot run this one, so the code is only shown. With a standard, the tests ask the real g++. */
      shown?: true | 'c++23';
      input?: string;
      options: { screen?: string; label?: Text; why: Text }[];
      answer: number;
    }
  /** Put pieces in order. Any order that prints the same thing is right. */
  | { kind: 'arrange'; body: Text; pieces: string[]; extras?: string[]; lines?: boolean; before: string; after: string; input?: string; done: Text }
  /** Real code, run for real. */
  | {
      kind: 'code';
      mode: CodeMode;
      body: Text;
      /** Starting code. With `from`, the learner's own answer to that step is used instead, plus any new files from here. */
      start: string;
      from?: string;
      solution: string;
      hints: Text[];
      check: Check;
      /** What is already typed in the keyboard box. */
      input?: string;
      done: Text;
    }
  /** Real commands, typed by hand. */
  | { kind: 'terminal'; body: Text; files?: Record<string, string>; commands: Command[]; done: Text }
  | { kind: 'recap'; points: Text[]; next?: Text };

export type Step = StepBody & { id: string; title: Text };

export interface Lesson {
  /** Never change an id: saved progress is keyed by it. */
  id: string;
  title: Text;
  shortTitle: string;
  goal: Text;
  xp: number;
  project?: boolean;
  steps: Step[];
}

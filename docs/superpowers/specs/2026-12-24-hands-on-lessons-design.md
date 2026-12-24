# Proglongo: hands-on lessons (design)

**Status:** approved 2026-12-24, then changed the same day by the owner:
- The site is in **English**. A switch turns explanations into **Egyptian Arabic**, written on its
  own terms (never a literal translation) with C++ terms left in English.
- The curriculum is **rebuilt from scratch to be comprehensive**, not just the old 41 topics.

## Why
A learner should actually understand C++: every detail explained clearly and enjoyably, and every
idea applied by hand. Today a lesson's main explanation averages 34 words, "Run & Check" matches
regexes and prints canned output (broken code passes, a correct `while` solution fails), and most
written exercises are never shown.

## Goals
- A lesson is a sequence of small steps: one idea, then something to do with it straight away.
- Code really runs in the browser, line by line, with variables visible in memory.
- Tasks are judged by the program's output on several inputs, so any correct solution passes.
- Errors say which line, why, and how to fix it. Any symbol can be clicked for its meaning.
- Each chapter ends with a small project.

## Kept as is
Colours, saved progress (lesson ids never change), the pinned sidebar.

## Non-goals
A full C++ compiler. The engine covers what the lessons teach and says plainly
"valid C++, but not supported here yet" otherwise. Threads and some C++20 (chapters 9-10) will be
step-by-step simulations labelled as such.

## Approaches considered
1. **Own small C++ engine in the browser (chosen).** Works offline, instant, can show every step
   and explain errors in Arabic. Cost: covers a subset.
2. Remote compiler (e.g. Compiler Explorer). Full language, but needs internet, sends learner code
   to a third party, English errors, no line-by-line state.
3. Better text only, keep regex checks. Cheap, but "apply by hand" would still be fake.

## Shape
- `src/engine/cpp/`: lexer -> parser -> checker (types, scopes, const) -> runner (records a trace).
  Pure TypeScript, no UI. `explain.ts` holds symbol explanations.
- `src/data/lessons/`: lesson content as data (step kinds: idea, anatomy, run, predict, arrange,
  code, recap).
- `src/components/lesson/`: the lesson player.
- Chapters not rewritten yet keep the old lesson screen.

## Verification
`npm test` runs every snippet in every new lesson: solutions must pass, starters must not already
pass, predictions must match real output, and results are compared with real `g++` when installed.

## Languages
Every explanation, hint and error is a `{ en, ar }` pair, so a missing language is a type error.
The shell (sidebar, header) stays English. The choice is saved with the other settings.

## Curriculum
16 chapters: Foundations, Decisions, Loops, Functions, Arrays & Strings, Program Structure,
Memory & Pointers, Structs & Classes, RAII & Ownership, Inheritance & Polymorphism, Containers,
Algorithms & Lambdas, Errors & Files, Templates, Modern C++, Concurrency & Performance.
Old lessons not rewritten yet are placed in their new chapter with their old id. Topics with no
lesson yet are listed as coming, never shown as if they were ready.

## Order
1. Engine + chapter 1 (then the owner tries it). 2. Remaining chapters in the agreed style.

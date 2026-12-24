# Proglongo C++

A hands-on C++ course for the web, from the first program to systems programming. Learners write and run real programs in the page, step through them line by line, and see what is in memory at every step.

## Course

16 chapters, 153 lessons, from the first `std::cout` to threads and a programming language of your own. The lesson map is in `src/data/curriculum/index.ts`.

Each lesson is a series of small steps: read, watch a program run, take code apart, predict, arrange, fix, write, build, or work in a practice terminal. Every chapter ends with a project. Any lesson can be opened from the sidebar, but inside a lesson each step opens only when the one before it is finished.

Pointing at a word in the code explains the word; pointing at the line number, or anywhere else on the line, explains the whole line. A small switch on the code turns this off and on, and a new learner is shown how it works on the first program.

Lessons are in English with an Arabic (Egyptian) explanation of its own, switched with **EN / ع** in the header. The Arabic is written separately, not translated, and keeps the English terms.

## How it works

- `src/engine/cpp/` runs a large subset of C++20 in the browser: lexer, parser, type checker and a runtime that records every step. It covers pointers, classes, templates, lambdas, exceptions, the common containers and algorithms, ranges, `std::format`, `std::chrono`, files and threads (which take turns here, so that every run is the same). What it does not know, it says so instead of reporting a learner mistake.
- `src/engine/cpp/explain.ts` explains one word of a program, `explainLine.ts` a whole line, both in English and Arabic.
- `src/engine/judge.ts` checks an answer by running it on several inputs and comparing the screen.
- `src/engine/terminal.ts` answers the practice terminal. What it prints is recorded from the real `g++`, `gdb`, `cmake` and `git`, and `tests/terminal.test.ts` runs those tools to compare.
- `src/data/lessons/` holds the lessons. Every text is a `t(english, arabic)` pair.
- Progress is saved in `localStorage`, with JSON export and import. There is no backend.

## Development

```bash
npm install
npm run dev
npm run build
npm test
```

`npm test` needs Node 22.18 or newer. If `g++` is installed, every lesson program is also compiled with it and the output must match. A full run takes several minutes; `CHAPTER=c8,c9` limits the lesson and terminal tests to some chapters.

## Deploy to Vercel

This project includes `vercel.json` for SPA routing. Push to GitHub and import into Vercel with:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

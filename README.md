# Proglongo C++

An interactive, visual C++20 learning studio built for the web. Learn C++ from zero to systems programming through clear visual diagrams, hover-to-explain code walkthroughs, real `Avoid vs Prefer` comparisons, and hands-on coding challenges where you write real C++ by hand.

## Features

- **10 Chapters · 40 Interactive Lessons** covering Foundations, Control Flow, Functions & References, Arrays/Strings/Memory, Pointers, OOP & RAII, Smart Pointers & `std::move`, STL & Big-O, Templates & C++20 Concepts, and Concurrency & Systems.
- **4-Step Editorial Workspace** per lesson:
  1. **Mental model** — Visual SVG architecture & RAM memory diagram + plain-English analogy.
  2. **How it runs** — Hover or click any line of code to see exactly what it does.
  3. **Watch out** — Side-by-side `Avoid` vs `Prefer (Modern C++20)` comparison with hover explanations.
  4. **Write C++** — Editable code editor with `Tab` indentation, `Ctrl+Enter` run shortcut, hints, reference solutions, and automated checks.
- **Instant Navigation** — Open any chapter/lesson freely from the sidebar or press `Ctrl+K` to search.
- **Local PC Save** — Auto-saves progress in `localStorage` with JSON export/import backup (zero backend required).
- **Procedural Web Audio Effects** — 100% original synthesized UI feedback (toggleable anytime).
- **Dark Studio & Warm Paper Light Themes**.

## Development

```bash
npm install
npm run dev
npm run build
```

## Deploy to Vercel

This project includes `vercel.json` for SPA routing. Push to GitHub and import into Vercel with:
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

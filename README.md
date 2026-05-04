# ArtFlow

An Angular 21 app for browsing the Art Institute of Chicago collection and editing painting color palettes in a live canvas studio. Built as a hands-on exploration of Angular Signals.

**Live data:** [Art Institute of Chicago Open API](https://api.artic.edu/docs/) — free, no key required.

---

## Features

**Gallery**
- Search and filter 400k+ artworks
- Paginated results with lazy-loaded artwork cards
- Favorite artworks, persisted to localStorage
- Click any artwork to open a detail panel
- Send a painting to the Studio

**Studio**
- Extracts the 5 dominant colors from the selected painting using k-means clustering
- Side-by-side comparison: original vs your edited version
- Per-color intensity sliders — brighten or darken each color region independently
- Canvas redraws live as you adjust sliders

---

## Angular Signals Reference

Built to cover every concept from the [Angular Signals guide](https://angular.dev/guide/signals).

| Concept | File |
|---|---|
| `signal()` | `gallery.ts`, `studio.ts`, `art-studio.ts` |
| `computed()` | `gallery.ts` — totalPages, artworks, selectedId |
| `effect()` | `gallery.ts` — localStorage sync, debounce bridge |
| `linkedSignal()` | `gallery.ts` — currentPage resets on search change |
| `httpResource()` | `met-museum.ts` — search and detail API calls |
| `resource()` | `studio.ts` — async color extraction from image |
| `input()` | `artwork-card.ts`, `color-intensity-slider.ts` |
| `input.required()` | `artwork-card.ts` — artwork, `color-intensity-slider.ts` — color |
| `output()` | `artwork-card.ts` — openDetail, toggleFav |
| `model()` | `color-intensity-slider.ts` — two-way intensity binding |
| `viewChild()` | `studio.ts` — canvas element reference |
| `asReadonly()` | `art-studio.ts` — service exposes read-only signals |
| `toSignal()` | `gallery.ts` — debounced search input |
| `toObservable()` | `studio.ts` — watch painting changes as RxJS stream |
| `takeUntilDestroyed` | `studio.ts` — auto-cleanup on component destroy |
| `afterRenderEffect()` | `studio.ts` — canvas redraw after DOM renders |
| `untracked()` | `studio.ts` — read canvas ref without tracking |
| `.update()` | `gallery.ts` — favorites toggle, `studio.ts` — intensity update |

---

## Stack

- Angular 21
- Angular Material 21
- Vitest (unit tests)
- Art Institute of Chicago public API

---

## Getting Started

```bash
npm install
ng serve
```

```bash
# run tests
ng test
```

---

## Project Structure

```
src/app/
├── features/
│   ├── gallery/
│   │   ├── artwork-card/     — card component with input.required()
│   │   └── gallery.ts        — search, filters, pagination
│   └── studio/
│       ├── color-intensity-slider/   — model() two-way binding
│       └── studio.ts                 — color extraction, canvas
├── services/
│   ├── art-studio.ts         — shared signal state between routes
│   └── met-museum.ts         — Art Institute API via httpResource
└── shared/
    └── interfaces/
        └── painting.ts
```

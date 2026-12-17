# OOP Inheritance Playground

[![Open Live Demo](https://img.shields.io/badge/Open_Live_Demo-GitHub_Pages-2563eb?style=for-the-badge&logo=github)](https://your-username.github.io/oop-inheritance-playground/)

An interactive, static, client-side educational web app that teaches **Python Object-Oriented Programming (OOP) Inheritance** by visualizing class hierarchies, object instantiation, inherited vs. overridden members, Python's **C3 Method Resolution Order (MRO)**, and step-by-step execution flow.

## Covered Inheritance Types

1. **Single Inheritance** (`Animal → Dog`)
2. **Multilevel Inheritance** (`LivingBeing → Animal → Dog`)
3. **Hierarchical Inheritance** (`Animal → Dog, Cat, Cow` — including live parent modification propagation)
4. **Multiple Inheritance** (`Father + Mother → Child` — including C3 MRO conflict resolution and parent-order swapping)
5. **Hybrid Inheritance** (`A → B, C` and `B + C → D` Diamond — including C3 MRO deduplication and cooperative `super()`)

## Features

- **Custom TypeScript OOP Simulation Engine** (`src/engine/core/`): Explicit class model, inheritance edge extraction, C3 MRO linearization, object factory, and deterministic execution trace generator.
- **Hand-Written HTML5 Canvas Renderer** (`src/viz/ClassCanvas.tsx`): `requestAnimationFrame`-driven animated class diagrams, inheritance pulses, MRO badges, and interactive node inspection.
- **Three Time-Scale Modes**: Class/Step Mode, Execution Mode, and Interactive Exploration Mode.
- **Synchronized Python Code Viewer & Step Explainer**: Highlights the active class, inheritance header, overridden methods, and line-by-line execution alongside plain-language explanations.
- **Compare Table, Common Mistakes & Quiz**: Built into the same single-room page with immediate feedback.
- **100% Offline & Static**: Zero backend, zero runtime network calls, ready for GitHub Pages.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```

## GitHub Pages Deployment

Update `https://your-username.github.io/oop-inheritance-playground/` above with your GitHub username/organization, enable **GitHub Pages (GitHub Actions)** in repository settings, and push to `main`. The included `.github/workflows/deploy.yml` builds and deploys `dist/` automatically.

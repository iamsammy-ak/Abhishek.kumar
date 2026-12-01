# Abhishek.kumar

Live: https://iamsammy-ak.github.io/Abhishek.kumar/

Personal portfolio of Abhishek Kumar: AI agents, machine learning and the experience behind them. The page loads empty and a team of robot cursors builds it on screen.

## Run it

```
npm ci
npm run dev
```

Check a change with `npm run build` and `npm test`. Pushing to `main` deploys to GitHub Pages.

## Controls

| Control | Key | What it does |
| --- | --- | --- |
| Pause | P | Freezes the build and the tour |
| Agents on / off | A | Turns the robot cursors on or off; the choice is remembered |
| Tour | T | Rebuilds the page from empty and scrolls it for a screen recording; scrolling or Esc stops it |

`?agents=on` forces the animation even when the device asks for reduced motion. `?agents=off` loads the finished page.

## Where things live

- `src/content.js`: every fact on the site, taken from the CV and the public repositories
- `src/ui/Sections.jsx`: the page sections; `src/ui/Dock.jsx`: the control bar
- `src/agents/engine.js`: the cursor build engine; `src/agents/tour.js`: the auto-scroll tour
- `public/`: the CV, the hero cutout and the About portrait

To have the agents build a new element, give it `data-build="type"`, `"pop"` or `"wipe"`. Do not nest one build element inside another.

---
name: ui-taste
description: Guides visual design, layout, typography, imagery, restrained motion and responsive checks; use when designing or styling HTML proposals, application interfaces, plugins or web pages. Do not load for purely backend, CLI or non-visual tasks; reuse while in context.
---

# UI taste and HTML proposals

Use the visual language appropriate to the product and audience. Make each surface feel deliberate and coherent, not assembled from a generic template.

## Classify the surface

- **HTML proposals:** Provide a self-contained, directly renderable page at realistic scale. Add small interactions only when they clarify behavior. Identify mock content and nonfunctional actions without distracting from the design.
- **Apps, workbenches and plugin UI:** Prioritize scannability, useful density and the host design system. Reuse its colour, surface, border and type tokens. Do not style operational tools like posters.
- **Showcases and landing pages:** Give sections distinct purposes and a clear visual rhythm. Let the actual product, interface, people or relevant photography carry the page; use decoration only when it supports the subject.

## Visual decisions

- Choose type, colour, spacing, shapes and imagery as one system suited to the brand and content. Keep text readable and hierarchy clear; avoid arbitrary accent palettes, gratuitous gradients, glow, glass effects and nested boxes.
- Prefer real product UI, assets, photographs and recognizable icons when they are available and relevant. Do not invent product facts or present mock assets as real.
- Use motion sparingly for meaningful feedback or emphasis. Keep interactions usable without motion and respect reduced-motion preferences.
- Keep controls clear and keyboard-accessible: visible labels, usable target sizes, accessible names and an obvious focus state.

## Check before delivery

- Inspect the rendered result at desktop and narrow widths, including 320px when relevant. Fix overlap, clipping, horizontal overflow and obscured controls; do not assume a layout that works at one width works at another.
- Check the actual page in a browser when available. Verify supported themes, contrast, keyboard interaction and demo controls; report checks that could not be performed.

# ATLS 4519 — studio wall (prototype)

Ideation prototype for Aaron's Fall 2026 ATLAS course **Learn, Vibe, Build**. Not the syllabus. Not production. A vibe we can click around.

Live (once Pages is on): https://unforcedagi.github.io/learn-vibe-build/

## What this is testing

- A **week wall** — this week's work, visible to the class
- A **person page** — one student's journey, so a project can evolve across weeks
- **Pin** — screenshot or short note + 1–2 paragraphs (what I made / how it went / what I want to learn)
- Optional live URL. Source not required.

Seeded with fictional students so the wall isn't empty. Anything you pin is stored in **this browser's localStorage** and sits on top of the seed. Footer has a reset.

## What it is not

- Not Canvas
- Not the paid-cohort site at learnvibe.build (Clerk, Stripe, enrollments)
- Not auth, not CU SSO, not FERPA-hardened
- Upstream `unforced/learn-vibe-build` was empty when this was started, so the work lives on `unforcedagi` until a PR can land

## Local

Open `index.html` in a browser, or:

```bash
python3 -m http.server 4173
```

Then http://localhost:4173

## Next, if this vibe is right

Passphrase or colorado.edu gate, real image hosting, week-2 "this continues last week" as a first-class control, and a Tuesday-night attunement view (just the "what I want to learn" lines).

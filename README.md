# MenuWise prototype

A clickable, high-fidelity phone prototype that combines *Summarize, and ask*, the *Preference Filter* and *Dish!*. A diner scans a menu (simulated), sets their needs on one screen, gets three ranked picks, opens a dish to understand it, and orders it.

It is a static site with **no build step and no backend**: plain HTML, CSS and JavaScript modules. All dish content comes from one file, [`data/dishes.json`](data/dishes.json).

## Run it on GitHub Pages

1. Merge this work into the branch you want to publish (for example `main`).
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Source: Deploy from a branch**, pick that branch and the **/ (root)** folder, then **Save**.
4. After a minute the site is live at `https://<owner>.github.io/<repo>/`.

Why it works on Pages without changes:

- Every path is relative (`css/…`, `js/…`, `data/dishes.json`), so it works under the `/<repo>/` sub-path.
- Routing uses the URL hash (`#/picks`, `#/dish/khao-soi-tofu`), so refreshing any screen never returns a 404.
- `.nojekyll` tells Pages to serve the files as they are.

> GitHub Pages on a **private** repository needs a paid GitHub plan. On a free account, make the repository public to publish it. The plan requires that evaluators can open the link without logging in.

## Run it locally

Browsers block `fetch()` from `file://`, so opening `index.html` by double-clicking will show a "Couldn't load the menu" message. Start any static server in the project folder instead:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Tests

The filtering, ranking and Q&A logic is plain JavaScript with no DOM access, tested with Node's built-in test runner (Node 18 or later, no install needed):

```bash
npm test
```

The tests check the scenario from the plan's appendix: Vegetarian, up to $25, Pepper warm gives 7 dishes that fit (rows 1, 2, 7, 8, 9, 16, 18), 1 that needs checking (row 4), and the top 3 Tofu Pad Thai, Pad See Ew with Tofu, Khao Soi with Tofu.

## The scenario path (for the video and evaluation)

1. **Use sample menu** (or **Scan menu**) → 2-second "Reading menu" → **Looks right**
2. Tap **Vegetarian**, set budget to **$25**, choose heat **Pepper warm**. The counter shows "7 of 18 dishes fit + 1 needs checking".
3. **Show my picks** → tap **Khao Soi with Tofu**
4. **I'll have this** → the order card shows the line to read to the server.

## Screens

| # | Screen | Route |
|---|---|---|
| S1 | Start | `#/` |
| S2 | Reading menu | `#/reading` |
| S3 | Confirm menu | `#/confirm` |
| S4 | Your needs | `#/needs` |
| S5 | Top picks | `#/picks` |
| S6 | Menu (filtered list) | `#/menu` |
| S7 | Dish page | `#/dish/<id>` |
| S8 | Ask sheet | opens over the dish page (**Ask** button) |
| S9 | Compare | `#/compare` (from the **Saved** tab) |
| S10 | Order card | `#/order/<id>` |
| S11 | After the meal | `#/rate/<id>` |

## Features in this build

| ID | Feature | Status |
|---|---|---|
| F1 | Menu scan (simulated) | Done. Both buttons load the sample menu after 2 seconds |
| F2 | Read-back confirmation | Done. *Looks right* / *Retake* |
| F3 | One-screen needs setup | Done. Diet chips, $10–$50 slider with ±$1 buttons, heat limit on the MenuWise heat scale, ingredient chips with live counts, avoid chips, live "X of 18 fit" counter |
| F4 | Top 3 picks | Done. Photo, price, 3 tags, "Why it fits", *See all* |
| F5 | Dish explanation page | Done |
| F6 | Source labels | Done. *On menu*, *Diner reports (n)*, *Estimated, check with server*; tap any label for a one-line explanation |
| F7 | "Not on the menu" flag | Done. Tom Kha, Som Tam and Green Curry, with the exact question and an option to add the request to the order |
| F8 | What diners say | Done. % would order again, spice and portion vs expectation, notes, photos, report count |
| F9 | Persistent navigation | Done. Picks, Menu and Saved tabs on every screen after the menu is confirmed; back on a dish returns to the list you came from |
| F10 | Order card | Done. Line to read to the server, optional requests, *Show it larger* |
| F11 | Ask a question | Done. Suggested chips, text box, keyword-matched scripted answers with source labels, fallback reply |
| F12 | Save and compare | Done. Heart a dish, tick 2–3 on Saved, compare price, spice, portion, diet, diner rating |
| F13 | Ingredient chips on Menu | Done. "Pick by ingredient" row with counts |
| F14 | One-tap post-meal rating | Done. Thumbs, spice and portion chips, *Skip*; feeds the What diners say block |
| F15 | Empty and edge states | Done. Zero matches suggests which filter to loosen; "Only 2 diners have rated this" for thin data |
| F16 | Accessibility basics | Done. 16 px body text, 44 px tap targets, AA contrast, labelled icon buttons, keyboard focus, reduced motion |

## How the logic works

- **Diet**: a dish fits if it lists the diet. If it is in `dietCheck` instead (looks vegetarian but probably has a hidden animal ingredient) it goes to **Needs checking**.
- **Budget**: price at or under the slider value.
- **Heat**: a dish fits if its level is at or under the diner's limit (see the heat scale below). *Any heat* allows every level.
- **Avoid**: a dish with that ingredient on the menu or from diner reports is out. If the ingredient is only *estimated*, the dish moves to Needs checking.
- **Ingredients you'd like**: narrows the list to dishes with at least one of the chosen ingredients. Each chip's count is how many dishes fit your other needs and contain it.
- **Ranking**: mains first (Noodles and Mains sections), then closeness to the heat target (No heat 0, Pepper warm 1, Sriracha kick 2, Jalapeño hot 3, Any heat 3), then lowest price, then menu order.

## The heat scale

"Mild" means different things to different people and in different kitchens. A mild Thai curry can be hotter than a hot curry somewhere else. So MenuWise never uses words like *mild* or *hot* on their own. Every dish sits on one shared five-step scale, and each step is tied to a food most people have tasted:

| Level | Name | Feels like | Menus often say |
|---|---|---|---|
| 0 | No heat | Cucumber or plain rice. No burn at all. | not spicy |
| 1 | Pepper warm | Black pepper or fresh ginger. A gentle warmth that fades in seconds. | mild |
| 2 | Sriracha kick | A squeeze of sriracha. You notice it, but keep eating comfortably. | medium |
| 3 | Jalapeño hot | Slices of fresh jalapeño. Your lips tingle and you reach for water. | spicy or hot |
| 4 | Bird's-eye hot | Thai bird's-eye chili. A burn that builds. Most people need breaks. | Thai hot |

The same language is used everywhere:

- **Your needs**: diners pick the most heat they enjoy by food, not by word.
- **Dish page**: the dish is shown on the scale with the diner's own limit marked, plus a plain line such as "1 step gentler than your limit". Diner reports say whether the heat is gentler or hotter than its rating.
- **Order card**: the request is said as a level ("heat at black pepper level"), with the restaurant's own phrase for it (`options.heatPhrases`, here in Thai with a romanised version to read aloud).
- **Rating**: diners rate heat compared with its rating (gentler, about right, hotter), which keeps the scale honest over time.

The scale lives in `HEAT_SCALE` in `js/logic.js`. Each dish's `spice` value is its level.

## Design

The app follows native phone conventions so it feels like a real app, not a mock-up: the phone's own system font, grey grouped backgrounds with white sections, a navigation bar whose title appears as the large heading scrolls away, a bottom tab bar, and chat bubbles for questions. Blue is used only for things you can tap. Other colour carries meaning: the heat ramp, green for dishes that fit, amber for "check with your server", red for things to avoid. All text colours meet WCAG AA on their backgrounds.

## Editing content

Everything is in `data/dishes.json`. Writers can edit it without touching code.

| Field | Notes |
|---|---|
| `id`, `name`, `price`, `section` | `section` is Starters, Noodles, Mains or Desserts |
| `menuDescription` | As printed |
| `plainExplanation`, `familiarComparison` | One sentence each |
| `diet`, `dietCheck` | Lists of `vegetarian`, `vegan`, `gluten-free` |
| `spice`, `portion` | Heat level 0–4 on the heat scale; `light` / `regular` / `filling` |
| `ingredients` | `{ "name", "source" }`, source is `menu`, `diners` or `estimated` |
| `hiddenFlags` | `{ "ingredient", "question", "request" }` |
| `photos` | Image paths, for example `"images/dishes/khao-soi-tofu-1.jpg"`. Up to 3. Leave empty to use the generated illustration |
| `photoNote` | Optional. One sentence shown under the gallery when the photos differ from the dish |
| `art` | The generated illustration used when `photos` is empty |
| `diners` | `{ reports, reorderPct, spiceVsExpected, portionVsExpected, notes[] }` |
| `qa` | `{ question, answer, source, keywords[] }` for the Ask sheet |

The chip lists for diets, liked ingredients and avoided ingredients are in `options` at the top of the file.

### Photos

Each dish has 1 to 3 licensed stock photos from Magnific (Freepik) in `images/dishes/`, labelled *Stock photo* on screen. They stand in for the photos diners would share in the real product. The first photo in a dish's `photos` array is the card photo. The dish gallery shows up to 3, and *What diners say* shows the rest as thumbnails. Sources, photographers and licence terms are in [CREDITS.md](CREDITS.md).

When a photo doesn't match the dish exactly (for example, it shows chicken instead of tofu), `photoNote` explains this under the gallery. A dish with an empty `photos` array falls back to the generated illustration, labelled *Sample image*.

To swap a photo, replace the file (4:3, about 1200 × 900 JPEG) or edit the `photos` array.

## Instrumentation

Open the browser console. When a participant taps *Scan menu* or *Use sample menu*, a timer starts. When they tap *I'll have this*, MenuWise logs the time in seconds, the number of taps and the screens visited, for example:

```
[MenuWise] Reached "I'll have this" (Khao Soi with Tofu) in 41.3 s with 9 taps across 5 screens.
```

All results for the session are also in `window.MenuWiseMetrics`. Post-meal ratings are logged too.

## Resetting

State (needs, saved dishes, ratings) is kept in the browser's `localStorage` so a refresh doesn't lose progress. Use **Start over** on the start screen, or **Restart prototype** next to the phone on desktop, to clear it between participants.

## Project layout

```
index.html          page shell and phone frame
css/styles.css      all styles
js/app.js           screens, routing, state, instrumentation
js/logic.js         filtering, ranking, scripted answers (no DOM)
js/art.js           generated dish illustrations (fallback when a dish has no photos)
data/dishes.json    all menu content
images/dishes/      stock dish photos (see CREDITS.md)
tests/              Node tests for js/logic.js
```

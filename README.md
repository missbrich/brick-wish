# Brick Wish

Step-by-step 3D building instructions using only the bricks you own. English and French.

- `site/` is the website. It has no server; everything runs and is saved on the phone.
  - `builds.js` is the library: every piece, its position and its step. `app.js` has the screens, `view3d.js` the turning model.
  - `sets/` holds set and piece lists, made by `tools/make-sets.py` from [Rebrickable's free downloads](https://rebrickable.com/downloads/).
  - `img/` holds pictures drawn from the builds by `tools/pictures.js`. Run it after adding a build.
- `node check.js` checks every version of every build: no overlaps, all connected, and balanced. If a private `brick-inventory.csv` is present, it also compares piece counts.
- `node ui-test.js` goes through every screen on a phone-sized window, in English and French (needs Playwright). Add a web address to test a live site.
- Each change to `main` is checked, then published with GitHub Pages. A failing build is not published.

Set lists and set pictures: Rebrickable.

Not affiliated with or endorsed by the LEGO Group.

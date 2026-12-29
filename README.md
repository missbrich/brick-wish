# Brick Wish

Step-by-step 3D building instructions using only the bricks you own. English and French.

- `site/` is the website. It has no server; everything runs and is saved on the phone.
- `node check.js` checks every version of the build: no overlaps, all connected, and balanced. If a private `brick-inventory.csv` is present, it also compares piece counts.
- `node ui-test.js` taps through the page on a phone-sized screen (needs Playwright).
- Each change to `main` is checked, then published with GitHub Pages. A failing build is not published.

Not affiliated with or endorsed by the LEGO Group.

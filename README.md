# Christmas gifts

A phone-first gift tracker: recipients, their gift ideas, the step each gift is in (idea, bought, received), the days left to Christmas and what it all costs in Kč. Data stays in the browser on the device; the app installs to the home screen and works offline.

```bash
npm install
npm run dev -- --host            # open the printed Network address on the phone
node --test 'src/lib/*.test.ts'  # price, link and totals logic
npm run build                    # static site in dist/
```

`npm test` passes a folder to `node --test`, which Node 24 rejects; run the glob above.

Deploy: every push to `main` builds and publishes to GitHub Pages (`.github/workflows/pages.yml`), served under `/gift-tracker/`.

What it does: `PRODUCT.md`. How it looks: `DESIGN.md`. How to work in it: `CLAUDE.md`.

# Portfolio startup and reliability

## Baseline

The reference is commit c2dc301. In a proxied Chromium session the live page had no body text at five seconds on three visits. A longer visit rendered after roughly 15.6 seconds with the terminal focused. The HTML, CSS, JavaScript and font stylesheet returned HTTP 200 on that visit. Network conditions in this environment can inflate times. This reproduces a long blank screen but does not establish a permanent failure or a single network cause.

The original HTML had an empty root and a blocking external font stylesheet. The app mounted deep ocean images immediately, hid the hero during entry transitions, focused the terminal and scheduled a scroll reset. The fish loop updated React state continuously.

## Repeatable local comparison

Build both revisions with the same Node, Vite and browser versions. Run npm install and npm run build, then serve dist. For each build, start two fresh Chromium contexts at 390 by 844 and one at 1400 by 844. Block external font requests on both. Leave the page at the top without interaction. Count local response body bytes through 2.5 seconds after DOMContentLoaded, including HTML, and inspect the active element and DOM size. The original comparison used Playwright route fulfillment from local production files, Chromium 131, Node 24 and Vite 6.4.6.

| Measurement | Original | Updated |
| --- | ---: | ---: |
| Median local file bytes requested on initial visit | 10,259,600 | 807,082 |
| Entry JS gzip, kB | 166.80 | 161.33 |
| Median DOM elements at initial sample | 1,095 | 915 |
| Initial focus | Terminal | Body |

The file total is uncompressed and excludes deferred assets loaded on descent. It is not a measure of all bytes downloaded over a complete visit. Retest the deployed branch on a cold mobile connection before drawing conclusions about production timings.

## Release checks

- Block entry JavaScript and confirm the name, GitHub, email and reload links remain usable.
- Block the ocean chunk and confirm the portfolio still works.
- Open /#contact directly, navigate to Projects from desktop and mobile, then check browser history and keyboard Tab through the terminal.
- Scroll past 60% to load the seabed. Verify fish feeding, hidden-tab pause and reduced-motion behavior.
- Test contact submission with blank fields, a rejected provider request and a successful retry. A failed request should preserve the draft.

## Contact configuration

Without configuration, the form opens a mail draft. The visitor sends it in their mail app. The page also displays a direct email address.

For inline delivery, configure VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID and VITE_EMAILJS_PUBLIC_KEY in the deployment environment and rebuild. Use only browser-safe values. Set the recipient to your fixed inbox in the EmailJS template. Bind name, email, reply_to and message, and use reply_to as the reply address. Restrict allowed origins to trusted portfolio domains and enable provider abuse controls. Verify receipt with a real submission after configuration. A successful provider response means acceptance, not guaranteed inbox delivery.

## Phases 03 and 04

Compared with e822a01 using the same local sampling method, including the new local fonts.

| Measurement | Phases 01–02 | Phases 03–04 |
| --- | ---: | ---: |
| Initial file bytes, median | 807,082 | 616,003 |
| Entry JS gzip, kB | 161.33 | 136.47 |
| Initial DOM elements, median | 915 | 388 |
| Full production output, bytes | 20,425,557 | 2,659,148 |
| Direct runtime dependencies | 27 | 8 |

The production folder includes all deferred code and media. Its size is separate from first-visit traffic. The new build contains two self-hosted variable fonts, whereas the earlier test blocked external font requests. These are local build measurements, not live Core Web Vitals.

Use npm ci followed by npm run dev or npm run build. Both scripts generate media before Vite starts. Original files in public and src/assets remain authoring inputs. Only referenced assets and the static directory ship. The six animated WebPs retain the original frame counts and durations. Direct links load the deeper section bundle immediately, while normal scrolling starts it near the end of About.

See [the concept gallery](docs/concepts/README.md) for the design system and planned scenes.

## Phases 05 and 06

See the [desktop](docs/surface/1440.webp) and [phone](docs/surface/390.webp) captures of the production build. The homepage uses responsive WebP artwork with separate light and particle layers. The original yellow submarine was part of the artwork until Phase 08. The terminal loads on demand. Opening the page at the surface defers the interactive ocean until the About section approaches.

In local Chromium at device pixel ratio 1, the initial request bodies totalled 615,901 bytes at 390 × 844 and 700,495 bytes at 1440 × 900, including fonts and the selected surface image. Entry JavaScript measured 121.22 kB gzipped. These measurements do not predict a particular connection speed.

Run `node --test tests/depth.test.mjs` to verify section milestones, interpolation and lazy loading. The shared depth engine uses section anchors at 0, 30, 150, 500, 1000 and 4000 metres. The distances represent stages in the portfolio. Scrolling remains native.

## Phases 07 and 08

[Surface](docs/surface/1440.webp) · [Mobile](docs/surface/390.webp) · [Waterline crossing](docs/surface/dive.webp)

The ocean is a photographic background with a separate Canvas 2D waterline, light and projected bubble effects driven by native scroll. PIP is an independent Three.js model. Its perspective camera moves through the first descent. The guide docks in a corner and links to the next section. Click or tap PIP to navigate, hide the companion or pause the dive. Escape closes the guide.

Local Chromium sampled 627,173 bytes at 390 × 844 and 684,773 bytes at 1440 × 900 before the optional 3D download. The initial entry JavaScript was 123.16 kB gzipped. The separate 3D module adds 124.08 kB gzipped after three seconds or earlier interaction on supported devices. These counts use different compression conventions and should not be added together. The desktop initial sample fell slightly versus Phase 06. Mobile rose by about 11 kB.

The poster is a render of the same model. It remains usable when WebGL 2 is unavailable, data saving is enabled or the module fails. Reduced motion skips the waterline canvas and automatic 3D startup. Slow frames switch PIP to rendering on demand. The guide does not require a running animation.

### Browser checks

- Scroll both ways between the surface and About. Check the gauge, bubbles, dock and return path.
- Open PIP with a pointer or keyboard. Follow the next link and test hide, restore and Escape.
- Disable WebGL and check the poster, guide, terminal, Projects and Contact links.
- Enable reduced motion before opening the site. Check that the crossing is hidden.
- Use npm run build to regenerate media and npm run preview to test the production output. The screenshots use local Chromium with software WebGL. Device GPU performance and hosted network timings require separate measurements.

## Phases 17 and 18

On screens up to 900 CSS pixels the decorative background bundle stays unloaded and the submarine waits for interaction before starting 3D. Reduced motion and data saving also suppress decorative background loading. The mobile image cap at 600 CSS pixels keeps high-density phones on the smaller scenery variants. The hero remains visible without the 3D model.

Local checks used Chromium with WebGL disabled at 320×640, 390×844 (2×), 844×390 and 1440×900. Verify keyboard skip navigation, menu dismissal with Escape, focus after lazy project navigation, terminal focus restoration, and layout overflow. These checks do not establish full WCAG conformance.

### Search and measurement

Both HTML entry points include static metadata. The canonical origin comes from README.md. If hosting changes, update both HTML files, static/robots.txt, static/sitemap.xml, static/analytics.js and tests/metadata.test.mjs together. The JPEG preview is 1200×630.

The analytics loader requests Vercel Web Analytics on the production origin only for the portfolio and recruiter pages. It skips Do Not Track and Global Privacy Control and normalizes page URLs before sending. No custom form or terminal events are configured. The hosting project must have Web Analytics enabled. Check the production script response and page views in the project dashboard after deployment. Local tests exercise the loader with a stub, without sending live analytics.

Run `npm run build`, `npm run lint` and `node --test tests/*.test.mjs`.

## Release verification (phases 19 and 20)

Run `npm ci` and `npm run verify` with Node 22. This runs lint, the Node tests, a production build and release asset checks. Install Python Playwright in an isolated environment with `python -m pip install 'playwright>=1.55,<2'` and `python -m playwright install --with-deps chromium firefox webkit`. Run each engine against the same completed build. Avoid rebuilding dist while the server is running.

```sh
npm run test:browser -- --browser chromium --screens screenshots/chromium
npm run test:browser -- --browser firefox --screens screenshots/firefox
npm run test:browser -- --browser webkit --screens screenshots/webkit
```

The browser check serves only dist on an ephemeral loopback port. It covers a high-density 390×844 viewport, 1440×900 desktop, 320×640 with reduced motion, and 844×390 landscape. Each case checks the hero, initial focus, keyboard terminal, project navigation and selection, direct contact URL, form validation and horizontal overflow. Mobile checks also guard the guide position. Each engine checks the recruiter page and PDF bytes with JavaScript disabled. Screenshots support visual review. No test sends an email.

| Budget | Limit | Observed locally |
| --- | ---: | ---: |
| Entry JavaScript, gzip | 85,000 B | 77,772 B (Node) |
| Cold phone, initial resource bodies | 480,000 B | 420,405–420,710 B |
| Cold desktop, initial resource bodies | 550,000 B | 478,005–478,310 B |

The byte totals use local file sizes for responses through hero image and font readiness, including the HTML. They exclude request headers and later interaction costs. They differ from the historical fixed 2.5-second sample above. Budgets allow roughly 10–15% headroom while guarding against a large module or scenery returning to the initial load. These are reproducible regression limits, not live Core Web Vitals.

### Public release check

After deploying, run `npm run test:release -- https://harshit-singh-portfolio1.vercel.app/` to check the HTML fingerprints, entry files, PDF, social card, sitemap, crawler rules and analytics loader over HTTPS. The command is read-only. A passing local check says nothing about which branch is deployed. The public site checked during development still served the original homepage and returned HTML at the new static asset paths. The new hosting configuration uses static files and fragment links without a blanket rewrite. Cache immutable hashed Vite assets only. Keep HTML and unversioned files revalidatable.

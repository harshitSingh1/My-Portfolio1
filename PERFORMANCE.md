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

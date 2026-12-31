# About, terminal and skills reef

[Surface](home1440.webp) · [About](about1440.webp) · [Mobile About](about390.webp) · [Terminal](console1440.webp) · [Desktop reef](skills1440.webp) · [Mobile reef](skills390.webp)

The terminal opens from the surface and About. Try `projects`, `view project 6` and `skills`. Tab completes a unique prefix, the arrow keys recall commands and Escape closes the dialog.

The gallery, terminal and reef share src/data/projects.js. Add new technology labels to src/data/reef.js when editing projects. The exploration count is local to the mounted section.

Run `node --test tests/*.test.mjs`, `npm run lint` and `npm run build`. Check the production build at desktop and narrow widths. Confirm the initial hero requests neither turtle nor reef art, then follow About, Skills and All projects. Verify the four groups show source links. Captures use Chromium with WebGL disabled to exercise the submarine fallback.

## Twilight and the sunken city

[Timeline](experience1440.webp) · [City](projects1440.webp) · [Mobile timeline](experience390.webp) · [Mobile city](projects390.webp)

Open `#experience` at 500 m and follow Explore achievements. The timeline uses native scrolling with an optional CSS view timeline. At 1,000 m, select a project by name, expand How I built it, then select another project. Each selection replaces the preview, summary, stack and destinations and resets the disclosure. CodeMentor, EligibleIQ and ZUSTUDY link to their GitHub repositories.

For a cold-load check, confirm that neither city nor jellyfish artwork is requested on the surface. On narrow screens or with reduced motion, check that all six milestones and all eight project buttons remain available.

## Bioluminescence and the observatory

[Achievements](achievements1440.webp) · [Observatory](contact1440.webp) · [Mobile achievements](achievements390.webp) · [Mobile observatory](contact390.webp)

Visit `#achievements` at 2,500 m. Select each creature by mouse, touch or keyboard to explore awards, coding milestones and credentials. The terminal and this section use the same credentials list.

Visit `#contact` at 4,000 m. Without EmailJS configuration, the form prepares a draft that the visitor sends from their email app. With all three Vite EmailJS settings present, test with intercepted requests. Reject a request and check that the draft survives. Accept a retry and check that the confirmation appears. Never use real credentials for mocked tests.

## Recruiter mode and sonar

[Recruiter page](recruiter1440.webp) · [PIP sonar](sonar1440.webp)

Visit `/recruiter.html` directly with JavaScript disabled. Check email, phone, project links and Download résumé.

Open PIP and select Scan zone. Repeated scans replay the signal and count once per zone. Scan all seven zones in one page session for the master diver badge. The surface and observatory reveal terminal clues. Check keyboard operation, reduced motion and Pause motion. No audio, storage or network access is required for a ping.

## Feeding the school

Move the mouse through open water or tap an empty area to drop food. The school renders on its own transparent canvas between the artwork and the guide. Fish slow into turns, swim along their heading and separate from their neighbours. Pause motion or enable reduced motion to stop the animation.

The recruiter page and the downloadable PDF are maintained separately. The public PDF remains the earlier one-page edition.

[Feeding prompts](idle1440.webp) · [PIP warning](warn1440.webp) · [Mobile school](idle390.webp)

After three seconds without pointer movement, one or two fish ask for food. Moving the pointer dismisses the prompt. While PIP is visible the school warns about the submarine every ten to twelve seconds. A dashed ring marks its firing radius during a shot. Each shot has a 60% chance to hit. The third hit releases a splash in the fish’s color. It fades for three seconds and respawns seven seconds after impact.

# Harshit Singh | Software Engineer

[Explore the ocean](https://harshit-singh-portfolio1.vercel.app/) · [Recruiter view](https://harshit-singh-portfolio1.vercel.app/recruiter.html) · [Download my résumé](https://harshit-singh-portfolio1.vercel.app/Harshit-Singh-Resume.pdf)

![Opening scene of Harshit Singh’s ocean portfolio](https://github.com/user-attachments/assets/f1d0c973-0e94-47ec-b4be-3bf2dd031313)

## Why an ocean?

The ocean holds endless mysteries. The deeper we dive, the more wonders we uncover. Knowledge is no different. An idea that seems simple on the surface can take weeks to understand once I start building with it.

I designed this portfolio as a dive through what I’ve learned. Each project began with a question. How can a teacher turn a spoken idea into a lesson? How can a coding assistant give a useful hint without giving away the answer?

## Take the dive

Scroll from the surface to the seabed, or jump straight to a section.

| Depth | Stop | What to explore |
| ---: | --- | --- |
| 30 m | [About](https://harshit-singh-portfolio1.vercel.app/#about) | My background, education, résumé and interactive terminal |
| 150 m | [Skills](https://harshit-singh-portfolio1.vercel.app/#skills) | Select a coral to explore a skill and see where I used it |
| 500 m | [Experience](https://harshit-singh-portfolio1.vercel.app/#experience) | Internships, certifications and milestones |
| 1,000 m | [Projects](https://harshit-singh-portfolio1.vercel.app/#projects) | Eight projects with technology lists, demos and build notes |
| 2,500 m | [Achievements](https://harshit-singh-portfolio1.vercel.app/#achievements) | Select the manta ray, jellyfish or nautilus to explore wins, coding and credentials |
| 4,000 m | [Contact](https://harshit-singh-portfolio1.vercel.app/#contact) | Get in touch or return to the surface |

### Things to try

- **Meet SUBO.** The submarine banks and shrinks as you scroll, docking at Skills. Open the guide and scan all seven zones, including the surface.
- **Feed the fish.** Move your mouse through the water to drop food and watch the school change direction.
- **Open the terminal** in About. Try `help`, `projects`, `view project 2` or `resume`. Use the arrow keys for history, Tab for completion and Escape to close.
- **Read at your own pace.** Pause motion on the opening screen to reveal the full introduction immediately. The site also respects reduced-motion preferences.

## How it works

React 19 renders the sections. A shared scroll tracker uses their measured positions to keep the depth gauge, navigation and SUBO in sync. Three.js renders the submarine, with a static image fallback. Canvas draws the fish, and CSS animates the SVG artwork.

Vite loads the deeper sections separately. Sharp prepares responsive project images before development and production builds. The interface uses Tailwind CSS 4, custom CSS and Lucide icons.

## Run locally

Use Node.js 22 and npm to match the project’s CI environment.

```sh
git clone https://github.com/harshitSingh1/My-Portfolio1.git
cd My-Portfolio1
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To check the production build, run `npm run build` followed by `npm run preview`.

### Optional contact form setup

By default, the form opens a draft in the visitor’s email app. To send through EmailJS, create a local `.env.local` file and supply all three values.

```dotenv
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

The template receives `name`, `email`, `reply_to` and `message`. Restart the dev server after editing the file. Keep private keys out of browser configuration.

## Verify changes

Run `npm run verify` for linting, unit tests, the production build and release checks. Browser tests run separately against the built site. With Python 3.12 installed, run the following from the repository root.

```sh
python -m pip install "playwright>=1.55,<2"
python -m playwright install chromium firefox webkit
npm run test:browser -- --browser chromium --screens screenshots
npm run test:browser -- --browser firefox --screens screenshots
npm run test:browser -- --browser webkit --screens screenshots
```

The [GitHub Actions workflow](.github/workflows/portfolio.yml) runs all three browsers and saves screenshots. Tests cover navigation, SUBO’s controls, terminal commands, project previews, achievements and loading budgets.

## Where to make changes

| Files | Purpose |
| --- | --- |
| [src/sections](src/sections) | Page content, navigation and terminal interface |
| [src/data/projects.js](src/data/projects.js) | Project descriptions, technologies and links |
| [src/data/commands.js](src/data/commands.js) | Terminal responses, credentials and social links |
| [src/ocean](src/ocean) | Depth tracking, SUBO, fish behavior and scene styles |
| [scripts/media.mjs](scripts/media.mjs) | Image preparation |
| [static/recruiter.html](static/recruiter.html) and [résumé PDF](static/Harshit-Singh-Resume.pdf) | Recruiter materials maintained separately from the interactive site |

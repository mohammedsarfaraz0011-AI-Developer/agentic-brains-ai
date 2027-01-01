# Design guide: Agentic Brains AI

This file covers everything visual. Code, data and hosting are in `CLAUDE.md`.

## The design is already built
| Source | What it is |
|---|---|
| `public/` | The approved design as working code. **This decides any disagreement.** |
| `design/` | Screenshots of every section at 1440, 768 and 390px |
| https://claude.ai/artifact/DnB7Bmf3QwEn8x1fF3U4wS | The same design, live |

There is also an early Figma draft. It is out of date (it still ends with a sunrise), so do not copy from it.

Before any visual change: look at the matching screenshot, compare it with the running page, and change only what was asked. Do not invent sections, themes or layouts, and do not replace anything with a template.

## The idea
One long night. The visitor starts at a lake at 2 am with a glowing brain at work, flies through four chapters of light, and ends above the Earth, with cities lit below and the brain still running. The agents never stop. No sunrise and no "good morning".

## Colour
| Token | Hex | Use |
|---|---|---|
| `--black` | `#000000` | Content sections, frame masks |
| `--ivory` | `#FBF4EA` | Text on dark, buttons, floating pill, assistant card |
| `--paper` | `#F3ECDD` | Services, About and FAQ sections |
| `--ink` | `#14110C` | Text on light, dark buttons |
| `--gold` | `#F0C77A` | One phrase per heading, small labels, focus ring |
| `--sun` | `#F2B04C` | Outcomes card, calculator section, header button |

Each chapter owns one light: amber (Answer), crimson (Acquire), violet (Create), green (Know). Chapter colour lives in the scene, never in the interface around it.

## Type
Hanken Grotesk, variable, self-hosted.
| Role | Size | Weight | Tracking |
|---|---|---|---|
| Chapter word | `clamp(84px, 17vw, 290px)` | 260 | -0.055em |
| Heading | `clamp(34px, 4.7vw, 72px)` | 380 | -0.035em |
| Big statement | `clamp(30px, 3.9vw, 60px)` | 380 | -0.03em |
| Card title | 19px | 560 | -0.01em |
| Body | 17px / 1.5 | 400 | 0 |
Large means light, small means heavier. Nothing below 13px. One gold phrase per heading at most.

## Layout
- Content up to 1500px, side gutter `clamp(16px, 3vw, 44px)`.
- Page order, with the id each section uses:

| Section | id | Ground |
|---|---|---|
| Hero, "Tireless" | `top` | Night lake |
| Statement | `meet` | Black |
| Seven products | `products` | Black |
| Answer, AI assistant | `answer`, `p-reception` | Amber |
| Acquire, leads and sales | `acquire` | Crimson |
| Create, AI production | `create`, `production` | Violet |
| Know, knowledge assistant | `know`, `p-know` | Green |
| Services | `services` | Paper |
| Solutions by industry | `industries` | Black |
| Work | `work` | Black |
| Assistant card | `offer` | Black, ivory card |
| Tools, moving strip | none | Black |
| About | `about` | Paper |
| Insights | `insights` | Black |
| Missed-message calculator | `impact` | Gold |
| FAQ | `faq` | Paper |
| World clocks | none | Black |
| Space view and form | `contact` | Space |

- Every chapter has the same rhythm: full-screen light with one word, heading with a short paragraph, one large product screen, two or three small ones, then before / after / your team.
- Black rests the eye between colour. Three pale sections and one gold one break the dark run.

## Components
- **Button:** ivory pill, 46px, arrow slides 4px on hover, turns gold. On light ground: ink pill.
- **Outline button:** phone number with icon, glass background.
- **Floating pill:** bottom centre, 300px, chapter name and menu.
- **WhatsApp pill:** "WhatsApp Enquiry" with the white logo, near-black `#10131C`, thin light border, 48px, bottom right. Below 820px the floating pill moves left to make room. On phones the label is just "WhatsApp".
- **Footer:** logo and tagline, then address, phone and email on the left; links and copyright at the bottom right. One column below 820px.
- **Frame:** square-cornered window on to the live scene, holding an ivory app screen with 14px corners and a deep shadow.
- **Status chip:** green for done, orange for needs attention, sand for neutral.
- **Icons:** own set, 24px grid, 1.6px line, round ends. In `app.js` as `I`. Do not mix in another set.

## Search pages
`/whatsapp-ai-assistant`, `/about` and the others share one layout: black head with a breadcrumb, heading and a short answer, paper body with the question on the left and the answer on the right, then questions, a closing call to action and the footer. No scenes, no scripts. Words are in `scripts/pages.js`.

## Motion
- Scroll is the timeline: ring opens, brain bursts into stars, camera passes through into amber.
- Screens start leaning back 24° and 46px low, and settle flat as they reach the upper third.
- Stars speed up with scrolling. The pointer moves the camera slightly.
- Easing `cubic-bezier(.2,.7,.2,1)`, 250 to 700ms. No bounces.
- Reduced motion: scenes hold still, words are fully lit, screens are flat.

## Pictures
`night.webp` is the only picture. New start pictures must match it: painterly, detailed, open sky in the centre, horizon 29% up from the bottom (the water effect depends on it), no people, no text. The closing space scene is drawn live by `space()` in `scene.js`: Milky Way, three star layers, shooting stars and the Earth's edge with city lights.

## Voice
Plain, warm and specific. Say what the agent does and what changes for the business. No slogans, no "revolutionary", no promised percentages.

## Header
A solid ivory bar with the logo, eight words, phone and one gold button. Words with more behind them open a dropdown on wide screens. Below 1420px the words move to a second row. Below 820px that row slides sideways and has no dropdowns. Never hide them behind a menu icon.

## Checks after any visual change
- 390, 768 and 1440px wide, against `design/`
- Nothing scrolls sideways
- Reduced motion: scenes hold still, all words lit, screens flat
- Keyboard focus is visible, and touch targets are at least 44px
- The page still reads well with WebGL turned off
- Every header word lands on its section and lights up
- The form, including the Turnstile box when it appears, stays inside its card at 390px

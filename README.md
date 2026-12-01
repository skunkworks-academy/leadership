# Skunkworks Leadership & Executive Academy

Original leadership learning previews, practical exercises and corporate programme enquiries for [leadership.skunkworksacademy.com](https://leadership.skunkworksacademy.com/).

## Release scope

This first implementation contains four public programme previews, twelve independently addressable modules and a corporate enquiry builder. It uses the official Skunkworks Design System and the Academy's shared global header, footer, theme controls and nine navigation categories.

The curriculum is a **pilot preview awaiting subject-matter review**. Public knowledge checks provide formative feedback. Formal assessment, enrolment, credentials, learner progress and paid delivery require an agreed operational service; they are not implemented by this static website.

| Programme | Course ID | Public overview |
| --- | --- | --- |
| AI for Business Leaders | `SWL-AI-101` | `/programmes/ai-for-business-leaders/` |
| AI Governance and Responsible AI | `SWL-AIG-201` | `/programmes/ai-governance/` |
| Microsoft Copilot for Leadership | `SWL-M365-101` | `/programmes/copilot-for-leadership/` |
| Digital Transformation Leadership | `SWL-DTL-201` | `/programmes/digital-transformation/` |

Each programme has three modules, observable learning outcomes, an outcome-to-evidence map, worked examples, a process model per module, safe practical exercises, formative feedback and a workplace capstone with a proposed weighted rubric. Guided learning estimates are 155–165 minutes, plus an estimated 60–90 minutes for the capstone; these are design estimates, not measured completion times.

## Local development

Use Node 22 or newer; CI uses Node 24. Runtime pages have no external JavaScript, font or API dependencies. npm packages are development-only.

```sh
npm ci --ignore-scripts
npm run build
npm run serve
```

Open `http://127.0.0.1:4173/` while the local server is running. The development server is loopback-only and is not a production service.

```sh
npm run build:check
npm test
npx playwright install --with-deps chromium
npm run test:browser
```

The browser runner starts and stops its own preview server. An existing browser binary can be selected with `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`; this does not change CI's bundled Chromium installation. `TEST_BASE_URL` optionally selects an already running preview server. Browser evidence is written to the ignored `test-results/` directory.

## Editing and publication model

- Edit `content/programmes.json` for original curriculum. Programme IDs and module slugs are stable identifiers.
- Edit `scripts/build.mjs` for shared page templates and metadata, then run the build. It generates the root home page, enquiry page, course/module pages, 404 page, sitemap, robots file and public manifest.
- Edit `assets/leadership.css` and `assets/leadership.js` for product-specific styling and progressive enhancement.
- Build output is committed at the repository root to work with the repository's existing branch-based GitHub Pages configuration. `.nojekyll` prevents Jekyll processing; the existing `CNAME` is retained unchanged.
- Removed or renamed programme routes are pruned only when their HTML is marked as generator-owned. Hand-authored files are preserved. `build:check` detects unexpected stale generated routes and drift between source and output.
- The quality workflow checks generated output, content contracts, links, browser journeys, accessibility and responsive behaviour. It does not merge or deploy changes.
- A feature branch or passing PR does not update the public domain. Verify the deployed commit, Pages run and live routes after an approved merge.

The user-selected leadership subdomain is the canonical home of this vertical. This is an explicit exception to the default main-domain course publishing model; no new domain or DNS configuration is provisioned by this change.

## Enquiries, privacy and identity

The enquiry builder validates fields, creates a readable draft and opens the visitor's email app only when they choose **Open in email app**. The destination is `training@skunkworks.africa`, verified from the Academy's contact source. It does not send email, write to a CRM, store form data or reserve training places. A direct email link works without JavaScript.

Public material is readable without sign-in. The shared sign-in link goes to the existing Academy portal. This site neither authenticates visitors nor assigns roles. Practice feedback is transient and is not a gradebook. Only an explicitly selected theme is persisted locally.

The supplied third-party research PDFs are not included. Source notes contain a short evidence summary, while all teaching content and exercises are original. Do not add learner submissions, confidential organisational examples, credentials or controlled assessment answer banks to this public repository.

## Maintainer references

- [Learning design and facilitator guidance](docs/learning-design.md)
- [Brand, shell and logo provenance](docs/brand-provenance.md)
- [Source asset hashes](docs/brand-assets.json)
- [Research interpretation and corrections](docs/research-notes.md)
- [Verification and release status](docs/release-status.md)
- [Public catalogue handoff manifest](manifest.json)

External navigation destinations are inherited from the pinned Academy shell. Their presence is not evidence that every linked property's authentication or backend services have been tested as part of this release.

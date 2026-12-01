# Leadership Academy — verification and release status

Prepared 1 December 2026. This file records the first implementation, not evidence that the public domain has already been updated.

## Implemented scope

- Four original programme previews and twelve distinct module pages.
- Shared Academy header/footer, approved logos, system/light/dark themes and nine-category Explore navigation.
- Programme search and focus-area filtering with a working empty state.
- Original examples, process models, exercises, formative checks, evidence maps and four capstone rubrics.
- Manual-review enquiry drafts scoped to the chosen programme.
- Eighteen indexable routes, generated canonical metadata, public manifest, sitemap, robots and a helpful 404 page.
- Dependency-free public runtime and pinned development tooling, with generated output and browser checks in CI.

## Validation evidence

Local verification completed at **22:33 SAST on 1 December 2026** against the source in this change. The machine-readable summary is [verification.json](verification.json). GitHub CI results must be verified independently on the pushed commit.

| Local check | Result |
| --- | --- |
| Generated-file freshness | 22 files verified |
| Content/build regression tests | 11/11 passed |
| Browser checks | 21/21 passed |
| Axe WCAG A/AA scans | 9 scans, 0 detected violations |
| npm dependency audit | 0 reported vulnerabilities |
| Browser | Chromium 158.0.8127.0, web security enabled |

Browser checks cover mobile 320/390px, tablet 768px and desktop 1440px; light/dark and OS themes; shared chrome; all programme/module routes; disclosures and modal focus; search; practice feedback; safe manual email drafting; no-JavaScript reading; 200% text resizing; dark-theme printing with background graphics; same-origin runtime recovery; exact current-page semantics; and back/forward-cache observer continuity. Fourteen screenshots were captured; representative [desktop](previews/homepage-desktop.png), [mobile light](previews/homepage-mobile.png) and [mobile dark](previews/homepage-mobile-dark.png) previews are included. The browser evidence also includes a background-enabled, four-page programme-guide PDF; its opening page and assessment table were visually inspected.

One axe colour-contrast rule remains marked incomplete in the intentionally scrolled drawer (ten clipped/off-screen nodes and the short close symbol). It is not a reported violation and was not suppressed. Human accessibility and assistive-technology review remain outstanding.

| Gate | Current state |
| --- | --- |
| Source and generated output | Authored; 22 generated files verified |
| Four programme IDs and twelve modules | Authored with stable IDs, routes and outcome mapping |
| Original logo and shared-shell provenance | Source commits and hashes recorded |
| Browser journeys and automated accessibility | 21 browser checks and 9 automated scans completed; scope and qualification above |
| Independent SME and facilitator sign-off | Pending |
| Programme-specific central catalogue/enrolment registration | Pending; local enquiries are implemented |
| Secure learner progress, submissions and assessment | Not part of this public preview |
| Production merge and deployment | Not performed in this implementation branch |
| Live verification of new pages | Pending approved release |

## Automated-review corrections

The follow-up revision addresses the seven actionable Codex/CodeRabbit findings: print palette and print-control specificity, derived programme totals, exact generated-file ownership, fresh same-origin runtime recovery, exact current-page semantics, and preserved navigation observers across back/forward-cache transitions. Focused regressions are part of the content and browser suites. The canonical navigation destinations remain unchanged. Two additional future-drift suggestions had no current data mismatch; the pinned-source and local-asset provenance checks remain in place.

## After an approved merge

1. Confirm required quality checks pass on the reviewed commit and preserve repository review controls.
2. Confirm the existing GitHub Pages build/deployment run succeeds for that commit.
3. Verify HTTPS at the user-selected custom domain, the home and enquiry routes, all four overview routes, representative nested modules, assets, sitemap and 404 behaviour.
4. Check one shared header/footer, both themes, mobile navigation, enquiry destination and course-specific draft context on the live site.
5. Record the merge commit, Pages run URL, observation time and any remaining exceptions. Only then label the public preview live-verified.

## Before selling a facilitated programme

Complete subject-matter and facilitator review; agree delivery scope, cohort arrangements, pricing and cancellation terms; approve assessment criteria and credential wording; register programme IDs with the central catalogue/enrolment service if online registration is required. Any learner records or controlled assessments require a separately verified authenticated service and data-handling process.

Automated accessibility checks are partial evidence. Assistive-technology and learner acceptance review remain necessary for a formal accessibility conformance assessment.

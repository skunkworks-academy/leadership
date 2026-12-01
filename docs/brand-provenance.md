# Brand and Academy shell provenance

Reviewed against source on 1 December 2026. These assets are pinned locally; a change to the upstream website does not silently update this vertical.

## Authoritative source snapshots

| Source | Commit | Selected contract |
| --- | --- | --- |
| [Skunkworks Design System](https://github.com/skunkworks-africa/brand/tree/821efe77731e5bd8af88afbb2aa7f8269155ef4d) | `821efe77731e5bd8af88afbb2aa7f8269155ef4d` | Version 1.0.0, semantic tokens and framework-independent components |
| [Academy website](https://github.com/skunkworks-academy/www/tree/36a2aa3e21fc9603c58ad9af561dc600a0e6a793) | `36a2aa3e21fc9603c58ad9af561dc600a0e6a793` | v11 shell `2026.09.08.3`, navigation revision `2026.11.29.1`, theme revision `2026.11.05.2`, footer asset revision `2026.11.20.2` |
| [Academy catalogue](https://github.com/skunkworks-academy/course-catalog/tree/515b94dd94a6606afd35c2465b5600f35f8d767f) | `515b94dd94a6606afd35c2465b5600f35f8d767f` | Read to check course identifiers and existing publication integration; no changes made to this repository |

`brand-assets.json` records every copied asset, original and vendored SHA-256 hash, and transformation. It covers the shell source, not generated page files. Branding and artwork remain Skunkworks assets; copying the implementation does not grant unrelated trademark rights.

## Deliberate local adaptations

1. In `academy-navigation-v11.js`, runtime and stylesheet roots are same-origin `/assets/`. A failed versioned runtime request gets one fresh tagged script using the local unversioned asset URL; no remote fallback or repeated retry is enabled. The user-selected leadership domain and local previews use the Leadership section identity. `aria-current="page"` requires an exact normalised host/path match; prefix matching remains available for active menu groups. The chrome observer remains connected on persisted `pagehide` events so back/forward cache restoration retains shell maintenance. The existing canonical destination URLs, nine menu groups, account display logic, disclosure semantics, keyboard handling and shell geometry are retained.
2. In `skunkworks-ui.js`, logo requests resolve under local `/assets/images/`. The effective theme lookup also considers the operating system when the root has no explicit `data-theme` attribute. “Leadership” is added to destination search; existing destinations remain unchanged.
3. In `academy-brand-theme.css`, the two Google Fonts imports are removed. Existing system font fallbacks remain available. No remote font request is required.
4. In `skunkworks-footer.js`, selecting or following the system theme removes `data-theme`, in accordance with the current Design System. The existing `swa-theme` storage key, explicit-choice persistence and `skunkworksacademy:theme-change` event remain intact. The decorative external-link arrow uses an inline SVG to avoid missing glyphs; link labels and new-tab announcements remain unchanged.
5. `academy-theme-init.js` applies an existing explicit choice before paint without creating a stored default. `academy-theme-system.css` reproduces the existing shell dark roles under the operating-system media query when `data-theme` is absent, including the importance needed to override legacy footer defaults. It also clips the unfocused skip link without removing it from keyboard navigation, preventing off-viewport fixed text from appearing in full-page captures.
6. `academy-navigation.json` serialises the exact `GLOBAL_NAV_GROUPS` data from the pinned v11 source for static disclosure markup. It retains Learn, Teach, Publish, Practice, Certify, Work, Connect, Partner and Manage, in that order.

The body may use the existing `data-swa-theme-scope="isolated"` contract so legacy page-style overrides do not overwrite the vertical's semantic page styles. The canonical header and footer remain shared runtime components; the page does not implement a competing global shell.

Copied shell JavaScript files are normalised to one final newline; executable behaviour is unchanged by this formatting adjustment.

## Approved logo originals

The header uses the Academy website's existing `images/favicon-black.png` (1563 × 1563) and `images/logo-white.svg` (SVG containing the original 1943 × 1801 artwork). Additional official favicon and touch-icon files are copied byte-for-byte. The images are not redrawn, cropped, recoloured, filtered, traced or regenerated. Do not replace these with a generated approximation.

## HTML mounting contract

Load the theme initialiser synchronously in the head, then styles in this order:

```html
<script src="/assets/academy-theme-init.js"></script>
<link rel="stylesheet" href="/assets/academy-brand-theme.css" data-skunkworks-brand-theme="canonical">
<link rel="stylesheet" href="/assets/brand/tokens.css">
<link rel="stylesheet" href="/assets/brand/components.css">
<link rel="stylesheet" href="/assets/academy-theme-system.css">
<link rel="stylesheet" href="/assets/leadership.css">
<script defer src="/assets/skunkworks-ui.js" data-skunkworks-ui="canonical"></script>
<script defer src="/assets/skunkworks-footer.js" data-skunkworks-global-footer="canonical"></script>
<script defer src="/assets/academy-navigation-v11.js" data-skunkworks-global-nav="v11"></script>
```

Use one `body > a.skip-link` targeting `#main-content` and one `main#main-content`. Do not add a second global header/footer. Reserve 72px header space before first paint, reduced to 64px at widths up to 620px. The shared runtime installs one modal Academy drawer; the static Explore section can use the same JSON as native `details`/`summary` elements for access without JavaScript.

## Account and enquiry boundaries

- Sign-in continues to the existing `https://portal.skunkworksacademy.com/`. This public leadership site does not establish a session, assign a role or grant entitlements.
- Do not enable the optional property-session or sign-in return context flags. The inspected Academy source deliberately leaves the latter disabled pending its separate identity rollout.
- The general registration page is `https://www.skunkworksacademy.com/course-registration/`. Arbitrary new course IDs do not prefill its dropdown; this site must not imply that leadership-specific enrolment is integrated merely by adding a query parameter.
- The current [Academy contact source](https://github.com/skunkworks-academy/www/blob/36a2aa3e21fc9603c58ad9af561dc600a0e6a793/contact.html) identifies `training@skunkworks.africa` for training and learner support. The older registration page still uses `training@skunkworksacademy.com`. Use the current contact-page address for new leadership enquiries and make the email review/send step explicit.
- Navigation destinations are preserved from the source contract. Source existence does not prove that every linked property's backend or authentication flow is operational.

## Verification scope

JavaScript syntax was checked for the three shell runtimes and theme initialiser after adaptation. Image dimensions and unchanged binary hashes were inspected. Responsive, theme, menu, interaction and page-level checks must be run against the complete build before release; these provenance records alone are not a WCAG conformance certificate or proof of production deployment.

# Verification log

## 2026-12-31 (Asia/Shanghai) - Consent and repeat runs

**Comparison.** Against the saved pre-change workbench `459bc8e`, run the same `tests/consent.spec.js` in desktop Chrome (1440 x 900) and a Pixel 7 Chrome profile (412 x 839, emulated). See [reproduction commands](README.md#reproduce). To reproduce the baseline in a disposable checkout of this revision, restore only `workbench/app.js`, `workbench/index.html` and `shared/style.css` from `459bc8e` there and rebuild locally.

| Observation | Baseline | Selected candidate |
| --- | --- | --- |
| Browser cases across the two profiles | 0/4 | 4/4 |
| Uncaught errors per deny + allow-once sequence | 2 (`draw is not defined`) | 0 |
| Registry requests through denial | 0 | 0 |
| Public cases in the approved bridge receipt | 24 | 24 |
| Revoke a tab grant | Open provenance first | Visible beside provenance; the next run asks again |

Keep the existing play icon and change only the label while connecting. Moving revocation onto the workbench makes the scope of a previous choice visible. Both profiles checked the manifest and real iframe load, `get_suite_cases` receipt, empty private-field list, repeated run and denial after revocation. No peer response was mocked. Node tests: 4/4. The synthetic example's 20/24 is a fixture score, not a test pass rate or a measurement of a live model.

Both local sites passed the pinned official `check_site.mjs` with `--local-site --scripted-only` (HTTP loopback warning). No real provider request was made. This is a development check, not a judging result.

### Public release

- [Workbench](https://helia-zhong.github.io/openagent-eval-mesh/) on Pages `63b04b8`; [Registry](https://eval-mesh-registry.netlify.app/) on Netlify from `11dd602`. The difference is workflow-only. Both home pages and manifests returned HTTP 200 after release. Manifests, resolved networks, app scripts, styles and config matched local production builds byte for byte. Netlify adds hosting markup to its HTML.
- [Public verification log](https://github.com/Helia-zhong/openagent-eval-mesh/actions/runs/52901633426/job/163778166194): both official checks PASS with `--scripted-only`; live browser suite 4/4 on the hosted runner and 4/4 from a second client. The latter's local checker declined to request the public registry (S1, address classified as local); the hosted runner used the unmodified checker. The registry initially required login (401); only production was made public, retaining restricted previews.
- One separate capture clicked Run immediately after following the registry link and saw no dialog. Waiting for the case list before interacting worked in both profiles. Cold-start readiness still needs investigation. The phone profile is emulation, not physical-device coverage.
- Public captures: [desktop](submission/desktop-pr01.png) and [mobile](submission/mobile-pr01.png). [Devpost text](submission/devpost.md) and [entrant narration](submission/narration.md) are drafts. The 91.375-second silent screen recording is kept locally, not published.

### Sources reviewed on December 31

- [Devpost rules](https://cognizant-agenticweb.devpost.com/rules), [overview](https://cognizant-agenticweb.devpost.com/) and [organizer updates](https://cognizant-agenticweb.devpost.com/updates): direct browser recheck stopped at a verification screen. Last confirmed from the December 30 rules: public access, screenshots, browser demonstration and entrant explanation under two minutes; deadline on record January 12, 2027 at 00:00 Asia/Shanghai. Recheck for amendments before the next release.
- [Organizer comparison](https://github.com/cognizant-ai-labs/agentic-web/compare/7d00d2bb923befe3646601a513a8fcd0c816bb74...9211d76cf2d532b027127bc1aca3ef78b112964b): only the website directory changed. [MVP 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/9211d76cf2d532b027127bc1aca3ef78b112964b/docs/worldwide_agentic_web_mvp_spec.md) calls for approval before contacting a new origin, including discovery.
- [Playwright page events](https://playwright.dev/docs/api/class-page#page-event-page-error): observe uncaught exceptions alongside [requests](https://playwright.dev/docs/api/class-page#page-event-request). Here a valid receipt and success message masked a broken cleanup path; the regression test checks both the network and the restored button.

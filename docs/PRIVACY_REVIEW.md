# H-Index Hero · Family release review

12 December 2026

## What an adult should do

For a player aged 10–12, download the ZIP yourself, extract it and open `H-Index-Hero.html` in a WebGL 2 browser on a computer. The child can play without a connection. Hand over the local file or a device with the game already open. Avoid sending a child to the website, hosting a copy on a school platform with tracking, or sharing a sign-in link. A teacher can distribute the extracted file locally, subject to school policy.

For adult and 13+ visitors, the hosted game and home-screen installation request public files and updates from GitHub Pages. Web hosting involves technical logs even before the first screen appears. The 13+ website audience is a conservative distribution decision. The optional adult playtest asks who is playing locally, without collecting a birth date or identity. Self-declaration cannot verify age. Changing an age label cannot by itself resolve obligations to children who may visit a public page.

## What the software does

| Surface | Data and lifetime |
|---|---|
| Standalone file | Includes its own assets. No calls to the game operator, GitHub or the retired database during local play. Opening the download link is a separate website visit. |
| Website | Same game with a manifest, icons and service worker. GitHub logs visitor IP addresses for security. Standard play sends no gameplay reports. GitHub also supplies public download totals for the ZIP release, including repeat downloads. The adult share action offers a fixed public link and invitation to the device’s share sheet or copies the URL. |
| Optional web playtest | A separate choice for solo adults sends fixed activity labels to Supabase in Stockholm for daily counts. Supabase service logs may include IP addresses, request headers and timestamps. Operators should limit access to those logs. No age category is sent and no consent preference survives a reload. |
| Browser storage | A fictional hero, progress and choices, best stars, acknowledgement version and user preferences. The game has no device ID, user account, typed name, age, chat, tracking cookie, ad network or replay upload. Local data persists until replaced, cleared or removed by the browser. Shared devices can expose saves to another user. Pages under the same web origin can share storage. |
| Earlier builds | The old counter is disabled. Pre-existing totals remain accessible to the project administrator. Previously installed clients could still attempt submissions and generate provider logs. Refresh existing installations online before use. Prefer a fresh standalone copy for a younger player. |
| Adult enquiries | Met separately through the operator’s published contact route. Do not ask for a child’s personal details, images, school, device logs or saved games. |

## Checks for each release

1. Build with `npm run pages`. Confirm the offline HTML blocks script connections and the official hosted HTML allows only the intended counter, the offline file includes no manifest or linked assets, and the archive contains one HTML file.
2. Open the extracted file in a clean browser with the network disabled. Check all arcade tiles, play to a result, retry, reload and inspect requests. No HTTP, beacon or WebSocket attempts should occur. Verify the game works when storage is denied.
3. From an adult test browser, open the public URL. Verify private play only requests first-party game files, inspect service worker cache installation and test a cached reload offline. Test the ZIP link independently. Check the [archive controls](../server/supabase/README.md) after any database restore.
4. Check **Settings → Terms & privacy → Clear my data**, then reload. Verify the four game keys are gone. Use the browser’s site-data controls to remove the cached application as well.
5. Test a returning player. Confirm previous custom names and reporting flags are stripped from the career, the revised notice requires acknowledgement, and the player keeps progress.
6. Run `node tests/activity.cjs` with test requests intercepted. Check the family, skip and decline paths, consent after reading the notice, withdrawal, leaving the tab, network failure and reload. Confirm the only report field is an allowed label. Read the [dashboard notes](../server/supabase/ACTIVITY.md) for limitations.
7. Reassess privacy before introducing any new online feature, error reporting, telemetry or contact channel. Acknowledging a notice does not establish a parent’s identity or permission for future collection.

## Questions for the operator and a qualified reviewer

- Confirm the operator identity, working contact channel and procedure for handling rights requests, accidental disclosures and deletion of correspondence. Check retention of historical records, backups and infrastructure logs.
- Assess the actual audience and countries reached, school deployment, controller roles, transfer safeguards and the legal basis for any processing. Document the assessment of necessity and the interests of children before relying on legitimate interests. Review each local storage operation for necessity and applicable permission requirements.
- For any US launch, review whether child-directed service rules apply, including persistent identifiers, providers’ practices, internal operations and notice or parental permission requirements. Do not infer an exemption solely from a lack of names or accounts.
- Review whether the public hosting arrangement is appropriate before distributing web links to schools. Keep adult-mediated local distribution available.

This is an engineering checklist. The operator should obtain jurisdiction-specific review before broad school distribution.

## Primary references

- [GitHub release asset counts](https://docs.github.com/en/rest/releases/assets) and [Supabase service log fields](https://supabase.com/docs/guides/observability/log-field-reference)
- [GitHub Pages data collection](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection), [GitHub terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) and [GitHub privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
- [EU General Data Protection Regulation](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng), especially Articles 5, 6, 8, 12–14 and 25
- [Finland’s Data Protection Act, section 5](https://www.finlex.fi/fi/lainsaadanto/2018/1050) and [Traficom guidance on terminal storage](https://www.traficom.fi/files/media/file/Guidance_on_the_use_of_web_cookies_for_the_service_providers.pdf)
- [US Federal Trade Commission, Children’s Online Privacy Protection Rule](https://www.ftc.gov/system/files/ftc_gov/pdf/coppa_sbp_1.16_0.pdf)

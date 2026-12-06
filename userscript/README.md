# IPSC Ontario Companion — Safari Userscripts

Installable file: **[dist/ipsc-ontario.user.js](dist/ipsc-ontario.user.js)**. This is a self-contained build of the existing modern renderers, with bundled CSS and no remote code dependencies. It does not require a server or a developer account.

## iPhone / iPad installation

1. Install [Userscripts by Justin Wasack](https://apps.apple.com/ca/app/userscripts/id1463298887).
2. Open Userscripts once and note its scripts directory. Copy `ipsc-ontario.user.js` into that directory using Files. You can transfer it through iCloud Drive, AirDrop or another file transfer method. Keep the `.user.js` filename, not `.txt`.
3. Enable Userscripts in Settings → Apps → Safari → Extensions (on older iOS: Settings → Safari → Extensions).
4. Open the official [calendar](https://reg.ipsc-ont.org/registration/Calendar.jsp) in Safari and allow Userscripts access to `reg.ipsc-ont.org`. Enable **IPSC Ontario Companion** in the extension menu and reload. Log in normally on the official site.
5. The Toronto clock and language selector should appear. **PSC / Tools** at the bottom opens local PSC import, saved reports and settings backup.

If the file is later hosted at an HTTPS URL ending in `.user.js`, Userscripts also supports installation by opening that URL and choosing install from its popup. This repository change does not publish or host a download URL.

## Included

Version 1.7.3.1: watchlists are sanitized on reading, saving, backup export and backup restore. Only canonical match URLs and display fields persist; original URL session parameters and unknown record properties are dropped. Refresh the Calendar after updating to clean old records. Website login cookies remain managed by the browser and are not deleted.

Version 1.7.2.1 (Chrome extension 1.7.2): Use **Preselect this squad** on a matchView roster card. The preference is saved locally for that match ID and can be cleared from the banner. On the corresponding registration page, the current official squad ID, radio availability and positive remaining capacity are checked before selection. A full/removed/disabled squad shows a message and preserves the current form selection. There is no alternate-squad guessing and no automatic Register click. The saved squad preference is device-wide for that match, independent of the per-member division presets, and is included in settings backups.

On `/registration/matchView/{matchId}`, the sticky top bar provides **Go to signup**, disabled until the official **Registration Start Time** in Toronto time. A local countdown enables the link at that time without fetching or navigating. Unknown/invalid times keep it disabled. It uses the device clock and the already-loaded page, not a server-synchronized clock; refresh manually if the organizer changes the opening time. Once enabled, it opens `/registration/register/{matchId}` without returning to the calendar. **Reload signup** on a closed registration page follows the same gate. No automatic registration or polling.

Version 1.7.1.1: The top clock bar now includes **Signup presets** on every page, even before registration opens. Save device-wide Discipline / Division / Power Factor / Category there. When visiting `/registration/register/{matchId}`, the actual official options are validated before filling. Member-specific preferences saved on a signup form take priority. Unsupported choices preserve the original form; no match ID, squad or submit action is saved. The PSC decoder now feeds owned ArrayBuffer chunks to address Safari Userscripts' `Invalid type should be ArrayBuffer` error; physical-device confirmation remains pending.

- Upcoming, future and past calendar views; direct match links and persistent watchlist.
- Signup/match views with squad rosters, dates, teammate search and per-member division presets. All registration actions remain manual and use the original site's controls.
- Member list, member history, ranking, official results and the common navigation/clock.
- Exact-match PSC discovery from the calendar row; PSC explorer, stage/overall views and competitor comparisons.
- Local PSC file import and explicit report saving through **PSC / Tools**.
- English by default; Chinese selectable. Touch-friendly sizes and horizontal score-table scrolling.

## Storage and updates

Watchlist, language, signup preferences and saved reports use **Userscripts GM storage**, not the website's localStorage. They survive page reloads and closing Safari, subject to the Userscripts app's storage lifecycle. They do not automatically sync with the Chrome extension or another device. Syncing the script file through iCloud does not imply syncing this stored data.

**Export settings backup** saves watchlist, language and per-member preferences to JSON; it excludes the PSC report library. Import explicitly confirms overwriting matching settings, then requires a page reload. Keep original PSC files for reimporting reports. Removing Userscripts may remove its stored data.

Update by replacing the file in the same directory, keeping the same script name and only one copy enabled. No automatic remote update URL is configured. Disable the script and reload to return to the official page. Do not enable both this userscript and the Chrome extension on the same page.

## Verification and limits

- Local saved-page DOM integration tests cover calendar, signup, closed roster, members, history, ranking and results; native form associations are preserved. Network is mocked and write requests are rejected by the harness.
- Storage tests cover persistence across adapter instances, isolated keys, removal, callback support and failures. Existing scoring/parser tests also run separately.
- No live registration, withdrawal, squad change or account update is tested. The script does not read `.env`, supply credentials, schedule signup or auto-submit forms.
- Actual iPhone Safari / Userscripts execution has **not** been verified in this Windows environment. In particular, confirm native form callbacks and local PSC ZIP decompression on the target device. Use a current Safari release. Fixture DOM tests are not real-device acceptance.
- The clock follows the device clock in Toronto time; it is not synchronized to the registration server.

## Rebuild / test

From this directory:

```text
node build.mjs
pnpm install
node --test *.test.cjs
```

`build.mjs` bundles the selected existing `utils/` renderers and styles, excluding legacy jQuery/bootstrap table initialization. The storage compatibility adapter is closure-private; it does not replace the website's globals. Userscripts uses `@inject-into content`, and the script is restricted to the official registration domain and top-level pages.

Integration tests use private saved fixtures from `tracker/preview` when available and skip them on a clean checkout. No member fixtures or credentials are included in the distribution.

API reference: [Userscripts release documentation](https://github.com/quoid/userscripts/tree/release/4.x.x#api).

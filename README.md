# IPSC Ontario Companion

Unofficial interface improvements for IPSC Ontario: modern calendars, squad browsing, manual registration presets and local PSC score analysis. English by default, with Chinese available. No automatic registration or background signup polling.

## Install v1.7.3

Download the Chrome ZIP or Safari userscript from [Releases](https://github.com/kristophor/IPSC-Ontario-Chrome-Extension/releases/latest).

- **Chrome:** unzip `ipsc-ontario-chrome-v1.7.3.zip` into a permanent folder. Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the folder containing `manifest.json`. For updates, replace the files in your existing installation folder and click **Reload** on the extension, then refresh the website. Keep the same installation folder to retain the extension identity and its stored data.
- **iPhone / iPad Safari:** install [Userscripts](https://apps.apple.com/ca/app/userscripts/id1463298887), put `ipsc-ontario.user.js` into its scripts folder, enable the extension and allow the official site. See the [Userscripts installation guide](userscript/README.md). Do not enable both builds on the same browser page.

## Current features

Privacy update in 1.7.3: saved watchlist URLs are canonicalized to remove session parameters, and existing records are cleaned on the next visit to the official site. The extension does not read or delete login cookies; same-origin reads use the browser's existing official session. Chrome watchlists use `storage.sync` (Google sync if enabled); presets and reports use local storage. Userscripts uses its own persistent storage. No developer-hosted collection endpoint is used. Previously exported files and historical sync copies cannot be erased by this update.

- Upcoming, future and past events, persistent watchlist and direct match links.
- Match/squad cards, dates, teammate search, readable rosters and native manual signup controls.
- **Signup presets** in the top bar, available before registration opens. Fill only supported official choices; member-specific saved preferences take priority over device defaults.
- **Preselect this squad** on matchView, saved per match. The registration page rechecks its availability, then selects it; you still click **Register** yourself.
- **Go to signup** goes directly from matchView to the same match's registration page. It remains disabled until the published Toronto registration time, with a local countdown. Unknown times remain disabled. The countdown uses the device clock and never polls the website.
- Official results, member history, ranking, local PSC imports, stage/overall views and competitor comparisons.
- A shared navigation bar, Toronto clock, English/Chinese interface and Safari ArrayBuffer decompression compatibility fix.

Testing: 50 local tests passed on Windows, including saved-page DOM integration and synthetic signup scenarios. No production registration, withdrawal or squad move was tested. Safari Userscripts changes still need real-device confirmation. Imported PSC results are unofficial calculations; official published ranks remain the source of record.

## Build packages

Run `node userscript/build.mjs` to rebuild the userscript, then `powershell -File scripts/package-release.ps1` to generate the runtime-only Chrome ZIP and checksums in `release-assets/`. Development dependencies, tests, private page captures and credentials are excluded from the ZIP.

## Earlier development notes
 


## Local 1.0.1: direct Watchlist links

Load this folder as an unpacked extension in Chrome (Extensions > Developer mode > Load unpacked). If already installed from this folder, reload the extension and refresh the official Calendar page. Match names in Watched Events now open the official page in a new tab. New bookmarks preserve the official match ID and a session-free URL. Old bookmarks are matched against the current calendar when opening Watched Events; a unique match upgrades the bookmark. For older events, visit the corresponding Future/Past calendar and open Watched Events to recover their link. Unmatched bookmarks are retained.

Chrome storage belongs to an extension ID. Loading this folder as a separate extension does not automatically import storage from a different installation. Existing bookmarks are preserved when updating the same installed extension.

Validation: `node --test watchLinks.test.cjs`. Link and migration tests are offline; no real registration requests are made.

## 1.1.0: modern signup rendering

On /registration/register/<id>, Squad cards show the official time, availability and collapsible competitor/waitlist rosters. Search a teammate name, Squad or time; filter by date and available spaces. Native form controls remain inside the official form with their original event handlers. The original layout is available through the toggle, and official event notes remain expandable. No registration request or automated signup logic is added by this rendering layer.

Registration preferences (discipline, division, power factor, category) can be saved, applied or cleared. They use chrome.storage.local under signupPreference:<memberId>, automatically apply after the page loads, and are validated against the current official options. Unsupported preferences restore the previous selection. Match IDs, Squad IDs, fees and credentials are not stored in preferences.

Validation: local offline page built from a read-only capture plus a synthetic 24-Squad / three-day fixture. Verified teammate search, available-only filtering, native radio selection, switching original/modern controls, saved preferences across reload and desktop/narrow layouts. Production registration/move/withdrawal was not tested.

## 1.2.0: results explorer and closed matches

Reload this unpacked extension at chrome://extensions, then refresh the official page. Closed registration pages and matchView pages now have read-only Squad cards. The match header links to official Overall Results.

Official Overall Results tables gain Division, Class, Category, status and name filters. Published points and Division ranks are preserved. Unknown Class / Category values are not invented. The original table and official Stage link remain accessible; the separate official Stage Results page is not rewritten in this version.

Click the extension toolbar icon to open the standalone results browser (no local server needed). Open a .psc export, select a Division / Class / Category, switch between overall and Stage results, and click a competitor for hit counts, penalties, time, HF and Stage points. Save a report explicitly to the local library to reopen it later. Reports use chrome.storage.local and do not sync to Google. Raw ZIP contents, contact details and device metadata are not saved. Removing the extension clears its local storage.

PSC support is currently Comstock with the packed hit encoding verified against the supplied sample. Unsupported scoring methods, inconsistent raw points and known unhandled penalty fields stop calculation. Imported results are labelled unofficial snapshots; missing scores and DQ are distinct from ranked scores. There is no mixed-Division official ranking. Maximum file size is 10 MB, with decompression and CRC checks.

Scoring: net points / time gives HF; within each Division, HF / best HF × Stage maximum gives Stage points; sum Stage points for overall points. See IPSC Handgun Rules 2026 sections 9.2.1–9.2.3: https://www.ipsc.org/ipsc-rules/rule-books/

Validation: `node --test resultsModel.test.cjs watchLinks.test.cjs`. Local supplied PSC: all 44 ranked totals match the captured official table exactly, with 51 shooters, 4 stages, 1 DQ and 6 without scores. Browser validation used local offline captures and the local file picker; no official signup, withdrawal or Squad move was performed. Installed-extension service-worker/storage integration still needs a Chrome reload check; the preview does not emulate Chrome storage.

## 1.2.1: Calendar PSC opening and Overall

Calendar PSC download icons now read “打开成绩”. A normal click makes one same-origin GET using the current website session and renders the report on the page; “下载原文件” remains beside it. No background polling, registration requests or extra extension permissions are added. Failed downloads show an error and retain the original download option.

The ranking-view selector adds Overall (cross-Division comparison) for PSC reports. It recalculates each Stage against the highest HF across all non-DQ competitors, then totals Stage points. Original Power Factor values remain; this is explicitly unofficial and differs from sorting existing Division-normalized totals. Division / Class / Category filters retain the full-field rank. Official Overall HTML without Stage data continues to show its published Division results; use the Calendar PSC link for combined calculations.

Validation: 12 offline tests passed. Browser checks covered clicking a Calendar-style PSC link, parsing the supplied file, Overall / Division switching, Stage selection, retained Overall rank after Division filtering and closing the report. Official website network integration was not exercised.

## 1.2.2: provincial PSC records

Added support for Comstock matches containing a Chrono station, procedural totals/details, warnings, DNF records, Subminor and shooter sh_uid aliases. Chrono measurements appear in competitor details but do not add a scoring Stage. The exported final PF is respected; measurements are not used to independently override official equipment or PF decisions. Procedural penalties deduct 10 points per proc; proc_cnts is checked against that total, excluding warning entries, rather than double-counted. DNF earns zero HF. Subminor and DQ remain visible but cannot affect either ranking. Missing raw points are accepted only for unranked Subminor display or empty DNF/DQ records; ordinary raw-point mismatches still stop import.

Supplied PS_13_5542_10.psc: 16 scoring stages, 1500 maximum points, one Chrono station. 321 shooter definitions include 15 deleted entries; the viewer retains 306: 290 recorded, 4 with DNF, 7 DQ, 5 Subminor. 59 score entries belonging to unmatched/deleted participants are excluded with a visible notice. This provincial file has not been independently reconciled against published official totals. Browser checks confirmed opening, Chrono details, Subminor exclusion in Overall, DNF reasons and Stage choices. All 16 offline tests pass; the earlier 5852 sample still matches all 44 captured published totals exactly.

Rules references: IPSC Handgun 2026, 5.6.3.5–5.6.3.9 (chronograph / PF), 9.2 (scoring), 10.1.2 (procedural penalties), via https://www.ipsc.org/ipsc-rules/rule-books/ .

## 1.3.0: unified calendar and focused reports

The Calendar now uses a single read-only renderer instead of Bootstrap Table and the old tab/modal handlers. Upcoming means the next 30 days (including ongoing multi-day matches); Future includes all loaded future matches; Past uses completed dates, newest first. Date boundaries use Toronto time and the date cell's ISO title; table IDs do not decide whether a match is past. Selecting another scope reads its official Calendar endpoint once and caches it for the current page. Failed reads retain available data and offer retry. No polling or registration POST is added.

Search, club/type/year filters, watched/registered filters, results availability, monthly headings and 24-item pagination work across the three views. Existing watchedMatches in chrome.storage.sync are retained; watch actions preserve existing records and use direct canonical links. Registered filtering relies only on the current official row's registered class. Unmatched legacy watches are retained with an explanation. Source rows and empty cells are not destructively rewritten; an original-list toggle remains available.

PSC reports now hide every other body section while open. Return or Escape restores the same calendar controls, pagination and scroll position; closing aborts the download and prevents late results from replacing another view. This fixes the calendar/navbar appearing beneath long reports.

Validation: 20 offline tests passed. A local official Calendar snapshot exercised Upcoming/Future/Past, direct Past entry, scope loading, search, results filtering, watch/unwatch with isolated mock storage, pagination, original-view toggle, PSC opening and return with preserved query, and 390px viewport without horizontal page overflow. Live official registration and installed Chrome sync integration were not exercised.

## 1.3.1: visible rosters and multi-day squads

Squad rosters default to expanded, compact name lists without an internal scroll area. Expand/collapse all controls remain available; name searches open matching rosters. “显示全部名单 · Ctrl+F” clears date, vacancy and search filters and opens every roster so browser Find can see the full list. Compact display can be switched off.

Weekday labels resolve to actual dates only when the official match start/end range identifies a unique day. Dates and times determine squad ordering; ambiguous labels retain their original text. All-date and single-date views cover matches spanning Friday/Saturday and other multi-day schedules.

Offline browser checks: captured match 5864 displayed two Friday squads and six Saturday squads; Friday filtering and restoring all eight worked. A synthetic 24-squad, three-day fixture verified default expansion, collapse-all, search opening the matching roster, and restoring all 24. Native Chrome Find and installed-extension behavior were not independently exercised. No official registration requests were sent.

## 1.4.0: result dialogs and competitor comparison

Clicking a name opens a modal detail view instead of appending details below the entire result list. Close or Escape returns to the report; Escape in the dialog does not close the parent PSC report. The dialog supports keyboard focus containment through native HTML dialog.

Select two to six competitors using the comparison checkboxes. Selections survive report searches and filters; removable name chips and a clear button remain above the table. Compare all scoring Stages using points, HF, time, net points or penalties, or choose a single Stage for hits, raw points, penalties, procedural counts, net points, time and HF side by side. Previous/next controls move between Stages. Wide tables scroll inside the dialog with pinned headers and labels. Division and Overall use the report's existing calculation scope; cross-Division point comparisons have an explicit warning. Official HTML without Stage data supports total comparison only.

Validation: all 20 existing offline tests passed. Local PSC browser checks covered personal details, closing, persistent selections across searches, two-person all-Stage points/time, single-Stage details, and Escape retaining the parent report. No official website mutations were performed.

## 1.4.1: visible official match facts

Registration and matchView pages show official Stage Count, Round Count and Division registration totals above the squad browser. Counts come from labelled fields and the official Division table, never description text or summed Class/Category columns. Division counts remain visible; an expandable, horizontally scrollable table preserves the Class/Category breakdown. Missing statistics show “未提供”; official zero values remain zero. Registration totals describe the loaded official page, not attendance. Original announcements and contacts remain available.

Validation: syntax check and offline browser checks passed for a fixture with 5 Stages and 20 registrations, its full statistical breakdown, and matchView 5864 with 6 Stages and absent registration statistics. No official mutations were performed.

## 1.5.0: English default, Chinese option, shared Toronto clock

All enhanced views default to English and offer a Language selector. Chinese can be selected without reloading; the preference is stored in chrome.storage.local as ipscLanguage. Presentation translation leaves underlying result models, filter values, native form values and original official content unchanged. A shared sticky Toronto date/time display updates every second on all official pages and the standalone results viewer. It uses the device clock with the America/Toronto timezone, not a server-synchronized time source. No new permissions or network calls are added for language or time.

Validation: 23 offline tests passed. Local browser checks covered English matchView/calendar/results, Chinese round trip, date and status filtering, personal-result dialog translation, and the clock on matchView and focused reports. Installed Chrome storage persistence has not been independently exercised.

## 1.6.0: member directory, match history and direct PSC discovery

MemberList gains name/member-ID search, membership status/region/province filters, name/match-count/last-match sorting, 50-row pagination and direct links from member names to their official history. Match history gains year/club/event filters, date/percentage sorting, a date range and direct result links. Original tables remain accessible; no profile crawling or history-score aggregation is performed.

Official Overall Results now makes one read-only Past Events request per page, matches the current match ID against actual calendar-row links, and exposes View PSC scores using the PSC URL found in that same row. It does not guess directories or filenames. Multiple files remain separate choices. Absent files and request failures are distinct, with manual retry for failures. PSC contents are fetched only after clicking; returning restores the official result page. Official points containing thousands separators now parse correctly.

Validation: 28 offline tests passed. Read-only official captures confirmed MemberList, history 6125, OverallResults 5542 and the actual Past Events link /registration/results_13/PS_13_5542_10.psc. Local browser checks covered member-ID search, opening history, year filtering, official totals with commas, PSC discovery from the captured calendar, opening the supplied provincial PSC and return to official results. No registration, withdrawal or squad-change requests were made. Installed Chrome integration still requires reloading the extension.

## 1.7.0: universal shell, Ranking and exact PSC-row matching

All official pages now initialize a shared navigation bar before selecting a specialized renderer. Menus use native details/summary controls instead of depending on competing Bootstrap dropdown handlers. Initialization is idempotent; Escape and outside-click close menus. The original logout control is moved with its existing handler intact. Pages without a dedicated renderer receive light typography, form-control and scrollable data-table styling; form fields and native submit behavior are retained. Existing dedicated views remain in place.

Ranking now supports Division/name filtering, all-match or single-match score columns, 50-row pagination, official explanatory text and the qualifying-match legend. Published ranks, points, empty scores and member-history links (including level=3) are preserved. Historical years in official explanatory text are not interpreted as current selection rules.

Fixed PSC discovery: empty hrefs from the fetched Calendar were being resolved against the current OverallResults URL, falsely inheriting its matchId and adding unrelated files. Discovery now resolves relative links against the Calendar URL, rejects empty/fragment links, accepts only a row identifying exactly the target match, and collects links owned by that row. The unmodified saved Past Events HTML reproduces 77 links with the old behavior; the fixed code finds only /registration/results_13/PS_13_5542_10.psc for 5542. Earlier preview rewriting of every PSC href to a single sample concealed this defect; the regression preview now preserves actual links.

Validation: 30 offline tests passed. Browser checks covered Ranking filters preserving the original rank, native-page menu expansion/Escape with repeated initialization, editing an untouched native form, and 5542 discovery against the unmodified Calendar capture followed by opening and returning from the provincial PSC. Universal styling was not individually tested on every official route. No registration, withdrawal, logout or profile writes were performed.

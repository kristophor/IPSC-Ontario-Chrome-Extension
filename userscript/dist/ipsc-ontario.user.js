// ==UserScript==
// @name         IPSC Ontario Companion
// @namespace    https://github.com/kristophor/IPSC-Ontario-Chrome-Extension
// @version      1.7.3.1
// @description  Mobile calendar, squads, manual signup presets and PSC score comparison. No automatic registration.
// @match        https://reg.ipsc-ont.org/registration/*
// @run-at       document-end
// @inject-into  content
// @noframes
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// @grant        GM.listValues
// ==/UserScript==

(async function(){
if(window.top!==window.self || document.documentElement.dataset.ipscUserscript) return;
if(document.querySelector("#ipsc-utility,#ic-shell,#ipsc-signup"))return;
document.documentElement.dataset.ipscUserscript="1";
/* Private adapter: never expose GM storage or a fake chrome object to the page. */
function createUserscriptStorage(gm) {
  const area = namespace => {
    const prefix = 'ipsc-ontario:v1:' + namespace + ':';
    const finish = (promise, callback) => callback ? promise.then(value => { callback(value); return value; }) : promise;
    return {
      get(keys, callback) {
        return finish((async () => {
          const names = keys == null ? (await gm.listValues()).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)) : typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
          const result = {};
          for (const key of names) {
            const fallback = keys && !Array.isArray(keys) && typeof keys === 'object' ? keys[key] : undefined;
            const value = await gm.getValue(prefix + key, fallback);
            if (value !== undefined) result[key] = value;
          }
          return result;
        })(), callback);
      },
      set(values, callback) { return finish((async () => { for (const [key, value] of Object.entries(values)) await gm.setValue(prefix + key, value); })(), callback); },
      remove(keys, callback) { return finish((async () => { for (const key of Array.isArray(keys) ? keys : [keys]) await gm.deleteValue(prefix + key); })(), callback); }
    };
  };
  // "sync" is a compatibility name only. Userscripts stores these on this device.
  return {local: area('local'), sync: area('sync')};
}
if (typeof module !== 'undefined') module.exports = createUserscriptStorage;

const chrome = {storage:createUserscriptStorage(GM)};
const style = document.createElement('style'); style.id='ipsc-userscript-style'; style.textContent=".ipsc-signup{--is-ink:#16332f;--is-accent:#157364;--is-line:#dce6e2;max-width:1440px;margin:28px auto;color:var(--is-ink);font:15px/1.5 system-ui,-apple-system,\"Segoe UI\",sans-serif;background:#f3f6f3;padding:28px;border-radius:22px;text-align:left}\n.ipsc-signup *{box-sizing:border-box}.ipsc-signup [hidden],.is-legacy[hidden]{display:none!important}.ipsc-signup h2,.ipsc-signup h3,.ipsc-signup h4,.ipsc-signup p{margin:0}.ipsc-signup button,.ipsc-signup input,.ipsc-signup select{font:inherit}.ipsc-signup button{cursor:pointer}.ipsc-signup button:disabled,.ipsc-signup input:disabled{opacity:.5;cursor:not-allowed}.ipsc-signup :focus-visible{outline:3px solid #d7a640;outline-offset:3px}\n.is-header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:28px}.is-kicker{font-size:11px;letter-spacing:.16em;font-weight:800;color:#55756c;margin-bottom:8px}.ipsc-signup h2{font-size:28px;line-height:1.3;font-weight:750}.is-meta{color:#667a73;font-size:13px;margin-top:10px!important;max-width:850px}.is-original,.is-refresh{border:1px solid var(--is-line);border-radius:9px;background:white;color:var(--is-ink);padding:9px 13px;white-space:nowrap}\n.is-layout{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:24px;align-items:start}.is-toolbar{display:flex;gap:12px;align-items:end;flex-wrap:wrap}.ipsc-signup label{display:flex;flex-direction:column;gap:7px;font-size:12px;font-weight:650;color:#536b63}.is-search{flex:1;min-width:200px}.ipsc-signup input[type=search],.ipsc-signup select{border:1px solid #cbd9d2;border-radius:9px;background:#fff;padding:10px 12px;color:var(--is-ink);width:100%;min-height:43px}.is-check{flex-direction:row!important;align-items:center;min-height:43px;white-space:nowrap}.is-check input{width:16px;height:16px;accent-color:var(--is-accent)}.is-count{font-size:12px;color:#6a7d74;margin:16px 0!important}.is-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.ipsc-signup .is-day{grid-column:1/-1;font-size:15px;font-weight:750;margin-top:6px}.is-card{background:#fff;border:1px solid var(--is-line);border-radius:15px;padding:19px;display:flex;flex-direction:column;gap:15px;min-width:0;box-shadow:0 3px 12px #16332f04}.is-card.is-selected{border:2px solid var(--is-accent);padding:18px;background:#fafffc}.is-card-head{display:flex;justify-content:space-between;gap:10px;align-items:start}.ipsc-signup .is-card h4{font-size:16px;font-weight:750}.is-time{font-size:23px;font-weight:650;margin-top:5px!important}.is-available,.is-full{font-size:11px;border-radius:30px;padding:5px 8px;white-space:nowrap;background:#e7f4ec;color:#21683f}.is-full{background:#fff1df;color:#915c17}.is-mine{font-size:12px;color:#157364;font-weight:700}.is-roster{font-size:13px}.is-roster summary{cursor:pointer;color:#4f6c61;padding:3px 0}.is-roster ul{padding:0;list-style:none;max-height:270px;overflow:auto;margin:12px 0 0}.is-roster li{border-bottom:1px solid #edf1ee;padding:7px 0;overflow-wrap:anywhere}.is-person-kind{font-size:10px;background:#eef2ef;padding:2px 5px;margin-left:6px;border-radius:4px}.is-found{background:#fff3cf;border-radius:8px;padding:8px 10px;font-size:12px}.is-hit{background:#fff3cf}.is-pick{margin-top:auto;border:1px solid #cadcd2;background:white;color:var(--is-accent);border-radius:8px;padding:9px;font-weight:700!important}.is-selected .is-pick{background:var(--is-accent);color:white;border-color:var(--is-accent)}.is-empty{grid-column:1/-1;padding:40px 20px;text-align:center;color:#6a7d74}\n.is-panel{position:sticky;top:18px;background:white;border:1px solid var(--is-line);border-radius:15px;padding:23px;box-shadow:0 8px 25px #16332f06}.ipsc-signup .is-panel h3{font-size:21px;font-weight:750}.is-member{font-size:13px;color:#667a73;margin:7px 0 17px!important}.is-selection{display:flex;flex-direction:column;gap:6px;background:#eaf3ed;border-radius:10px;padding:14px;margin-bottom:20px}.is-selection small{color:#60786b;font-size:11px}.is-selection strong{font-size:16px}.is-selection span{font-size:12px;color:#567062}.is-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}.is-fields label:first-child{grid-column:1/-1}.is-submit{margin-top:20px}.ipsc-signup input[type=button]{width:100%;border-radius:9px;padding:11px;border:1px solid #cedbd3;background:white;color:var(--is-ink);cursor:pointer;white-space:normal}.is-submit input[type=button]{background:var(--is-accent);color:white;border:0;font-weight:700}.is-wait,.is-withdraw{border-top:1px solid var(--is-line);margin-top:17px;padding-top:14px;font-size:13px}.is-wait summary,.is-withdraw summary{cursor:pointer}.is-wait-fields,.is-wait-actions,.is-withdraw-actions{display:grid;gap:10px;margin-top:12px}.is-withdraw-actions input[type=button]{color:#a3423b}.is-note{font-size:11px;color:#7b8981;margin-top:15px!important}.is-refresh{margin-top:12px;font-size:12px!important;width:100%}\n@media(min-width:1500px){.is-results{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:1050px){.is-results{grid-template-columns:1fr}.is-layout{grid-template-columns:minmax(0,1fr) 300px}.ipsc-signup{padding:20px}}@media(max-width:760px){.is-layout{grid-template-columns:1fr}.is-panel{position:static}.is-header{flex-direction:column}.ipsc-signup{padding:16px;margin:16px 0}.ipsc-signup h2{font-size:23px}.is-results{grid-template-columns:1fr}}\n.is-official-info{margin:0 0 22px;border:1px solid var(--is-line);border-radius:10px;background:white;padding:12px 16px;overflow:auto;font-size:13px}.is-official-info>summary{cursor:pointer;color:#536b63}.is-official-info[open]>summary{margin-bottom:16px}.is-official-info table{max-width:100%;font-size:12px}\r\n\n.is-presets{border-top:1px solid var(--is-line);margin-top:18px;padding-top:14px}.is-preset-actions{display:flex;gap:6px;flex-wrap:wrap}.is-presets button{border:1px solid #cedbd3;background:#f6f9f6;color:#285948;border-radius:7px;padding:6px 8px;font-size:11px}.is-presets p{font-size:11px;color:#657c6f;margin-top:9px}\n.is-fields label:nth-child(2){grid-column:1/-1}.is-panel{max-height:calc(100vh - 36px);overflow-y:auto}@media(max-width:760px){.is-panel{max-height:none;overflow:visible}}\r\n.is-readonly .is-layout{grid-template-columns:minmax(0,1fr)}.is-readonly-notice{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:12px 16px;margin-bottom:18px;border-radius:10px;background:#eaf0f7;color:#405775;font-size:13px}.is-readonly-notice .is-refresh{width:auto;margin:0}@media(max-width:760px){.is-readonly-notice{align-items:stretch;flex-direction:column}}\r\n.is-roster-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px}.is-roster-tools button{border:1px solid var(--is-line);background:white;color:var(--is-ink);padding:7px 10px;border-radius:7px;font-size:12px}.is-roster-help{flex-basis:100%;font-size:12px;color:#60776b}.ipsc-signup .is-roster ul{max-height:none;overflow:visible}.is-compact-rosters .is-roster ul{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.is-compact-rosters .is-roster li{padding:5px 8px;border:1px solid #e1e9e4;border-radius:6px;background:#f6f9f7;max-width:100%}.is-compact-rosters .is-roster li.is-hit{background:#fff3cf;border-color:#dfbd54}.ipsc-signup .is-results{align-items:start}\n.ipsc-signup .is-overview{margin:18px 0;padding:18px;background:white;border:1px solid #dce7e2;border-radius:14px}.ipsc-signup .is-facts{display:flex;flex-wrap:wrap;gap:14px}.ipsc-signup .is-fact{min-width:150px;flex:1;padding:12px 16px;background:#f0f6f3;border-radius:10px}.is-fact span{display:block;color:#526b63;font-size:13px}.is-fact strong{display:block;color:#173e32;font-size:27px}.is-division-counts{display:flex;flex-wrap:wrap;gap:8px}.is-division-counts span{padding:5px 10px;border:1px solid #dce7e2;border-radius:6px;font-size:13px}.is-statistics{margin-top:14px}.is-statistics summary{cursor:pointer;color:#26735b}.ipsc-signup .is-stats-scroll{overflow:auto;margin-top:10px}.is-stats-scroll table{border-collapse:collapse;white-space:nowrap;width:100%}.is-stats-scroll td,.is-stats-scroll th{padding:8px 12px;text-align:right;border-bottom:1px solid #e2ebe7}.is-stats-scroll tr>:first-child{text-align:left}.is-stats-scroll th{background:#f0f6f3}\r\n\n.is-squad-preset{margin:12px 0;padding:12px 16px;background:#e9f5f1;border:1px solid #b8d8cd;border-radius:12px}.is-squad-preset p{margin:4px 0}.is-card.is-preselected{outline:3px solid #087d80}.is-preselect[aria-pressed=true]{background:#087d80;color:white}\r\n\n.ir-root,.ir-root *{box-sizing:border-box}.ir-root{max-width:1400px!important;width:100%!important;margin:24px auto;padding:28px;color:#172b40;background:#f4f7fb;font:15px/1.5 system-ui,sans-serif;border-radius:20px}.ir-root div,.ir-root section,.ir-root header{width:auto}.ir-root h1{font-size:29px;margin:8px 0}.ir-root h2{font-size:20px}.ir-root small{color:#087f80;letter-spacing:2px}.ir-note{background:#e2f2f1;padding:16px;border-radius:12px}.ir-note p{margin:4px 0}.ir-warning{color:#825b14}.ir-controls{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0;align-items:end}.ir-controls label{display:flex;flex-direction:column;gap:6px;font-weight:600}.ir-controls input,.ir-controls select,.ir-controls button,.ir-name,#ir-official>button{font:inherit;padding:9px;border:1px solid #cbd8e4;border-radius:8px;background:white;color:#16344c}.ir-controls input{min-width:235px}.ir-controls button,.ir-name,#ir-official>button{cursor:pointer}.ir-count{color:#51677d}.ir-group{margin-bottom:20px;background:white;padding:18px;border-radius:14px;border:1px solid #e0e7ee}.ir-table-wrap{overflow:auto}.ir-root table{width:100%;border-collapse:collapse;white-space:nowrap}.ir-root td,.ir-root th{text-align:left;padding:12px;border-bottom:1px solid #edf0f4}.ir-root th{font-size:12px;color:#5b7082;background:#f8fafc}.ir-root progress{display:block;width:110px;height:6px;accent-color:#099b91;margin-top:5px}.ir-name{border:0;color:#006f78;font-weight:650;padding:0;text-align:left}.ir-name:hover{text-decoration:underline}.ir-detail{background:white;border:2px solid #1b9c94;padding:20px;border-radius:14px}.ir-import{display:block;margin:18px;padding:15px;background:#edf4fa;color:#17334a;border-radius:10px;font:14px system-ui}.ir-import span{display:block;margin-top:8px}#ir-official{width:100%!important}.ir-root [hidden]{display:none!important}@media(max-width:650px){.ir-root{padding:12px}.ir-root h1{font-size:23px}.ir-controls label{width:100%}.ir-group{padding:10px}.ir-root td,.ir-root th{padding:9px}}\n.ir-root .ir-dialog{position:fixed;inset:0;margin:auto;width:min(1500px,96vw)!important;max-width:96vw;max-height:90vh;padding:0;border:1px solid #a5bdcd;border-radius:16px;color:#172b40;background:white;box-shadow:0 24px 90px #172b4055;font:15px/1.5 system-ui,sans-serif}.ir-dialog::backdrop{background:#10233399}.ir-dialog-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 22px;position:sticky;top:0;background:white;z-index:3;border-bottom:1px solid #dce5ec}.ir-dialog-bar h2{margin:0}.ir-dialog .ir-detail{border:0;border-radius:0;padding:22px}.ir-dialog button,.ir-compare-bar button{font:inherit;padding:8px 12px;background:white;border:1px solid #b9cdd8;border-radius:8px;cursor:pointer;color:#174556}.ir-dialog button:disabled,.ir-compare-bar button:disabled{opacity:.5;cursor:default}.ir-compare-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:12px;background:#e2f2f1;border-radius:10px}.ir-compare-bar>div{display:flex;flex-wrap:wrap;gap:6px}.ir-dialog .ir-table-wrap{max-height:60vh;overflow:auto}.ir-dialog tr:first-child th{position:sticky;top:0;z-index:2}.ir-dialog tr>:first-child{position:sticky;left:0;background:#f8fafc;z-index:1}.ir-dialog tr:first-child>th:first-child{z-index:2}.ir-dialog td{min-width:115px}.ir-root input[data-compare]{width:18px;height:18px;accent-color:#087f80}.ir-dialog small{letter-spacing:0}@media(max-width:650px){.ir-dialog .ir-detail{padding:10px}.ir-dialog-bar{padding:10px}.ir-dialog .ir-controls select{max-width:100%}}\r\n\n.ic-shell{color:#1c3347;background:#f3f6fa;min-height:100vh;font:15px/1.5 system-ui,sans-serif;width:100%!important}.ic-shell *{box-sizing:border-box}.ic-header,.ic-body{max-width:1450px;margin:auto;padding:24px}.ic-header{display:flex;align-items:center;gap:24px;flex-wrap:wrap}.ic-header h1{font-size:28px;margin:6px 0}.ic-header small{color:#07817e;letter-spacing:1px}.ic-header time{margin-left:auto;font-variant-numeric:tabular-nums;color:#476073}.ic-shell button,.ic-controls input,.ic-controls select{font:inherit;color:#213d53;background:white;border:1px solid #ccd8e3;border-radius:9px;padding:9px 12px}.ic-shell button{cursor:pointer}.ic-shell button:disabled{opacity:.5;cursor:default}.ic-tabs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px}.ic-tabs button[aria-pressed=true]{background:#087c79;color:white;border-color:#087c79}.ic-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end}.ic-controls label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}.ic-controls input{min-width:260px}.ic-status{font-weight:600;margin:22px 0 5px}.ic-hint{color:#60758a;font-size:13px;margin:5px 0}.ic-month{font-size:19px;margin:24px 0 12px}.ic-card{display:grid;grid-template-columns:190px minmax(220px,1fr) minmax(280px,.8fr);gap:20px;background:white;border:1px solid #dce5ed;border-radius:12px;padding:18px;margin:10px 0;align-items:center}.ic-date{display:flex;flex-direction:column;gap:4px}.ic-date span{font-size:12px;color:#60758a}.ic-about>a{font-size:17px;font-weight:650}.ic-shell a{color:#006f78;text-decoration:none}.ic-shell a:hover{text-decoration:underline}.ic-about p{margin:5px 0;color:#587084}.ic-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px}.ic-actions>a{background:#eef6f7;padding:7px 10px;border-radius:7px}.ic-badge{display:inline-block;background:#e7f3ed;color:#276449;border-radius:6px;padding:3px 8px;font-size:12px}.ic-pager{display:flex;align-items:center;justify-content:center;gap:20px;margin:25px}.ic-empty{padding:50px;text-align:center;background:white;border-radius:12px}.ic-error{color:#a33f24}.ic-shell [hidden],#ic-original[hidden]{display:none!important}body.ipsc-report-open> :not(#ir-psc-panel){display:none!important}#ir-psc-panel{padding:20px;background:#f3f6fa;color:#21384b;min-height:100vh}#ir-psc-panel[hidden]{display:none!important}#ir-psc-panel>button{position:sticky;top:8px;z-index:5;padding:10px 18px;border:1px solid #bbcbd9;border-radius:8px;background:white;color:#17465c;font:600 14px system-ui;cursor:pointer}@media(max-width:900px){.ic-card{grid-template-columns:140px 1fr}.ic-actions{grid-column:1/-1}.ic-header,.ic-body{padding:16px}}@media(max-width:520px){.ic-card{grid-template-columns:1fr;gap:10px}.ic-controls label,.ic-controls input{width:100%}.ic-header h1{font-size:23px}.ic-header time{margin-left:0}.ic-date{flex-direction:row;flex-wrap:wrap}}\n\n.ic-shell>.navbar a{color:#edf5fa}.ic-shell>.navbar .dropdown-menu a{color:#213d53}\n\n.ic-shell .ic-header>div,.ic-shell .ic-body,.ic-shell .ic-controls,.ic-shell .ic-list,.ic-shell .ic-card>div{width:auto}.ic-shell>.navbar button.navbar-toggler{background:transparent;color:white;border-color:#71808a}\n\n.id-root{max-width:1500px!important;width:calc(100% - 32px)!important;margin:24px auto;padding:26px;background:#f4f7fb;color:#183449;font:15px/1.5 system-ui,sans-serif;border-radius:16px}.id-root *{box-sizing:border-box}.id-root div,.id-root header{width:auto}.id-root h1{font-size:28px;margin:8px 0}.id-root header small{color:#087c79;letter-spacing:2px}.id-root header p,.id-note{color:#526b80}.id-root button,.id-root input,.id-root select{font:inherit;background:white;color:#183449;border:1px solid #c5d3dd;border-radius:8px;padding:9px 12px}.id-root button{cursor:pointer}.id-root button:disabled{opacity:.45;cursor:default}.id-facts{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:20px 0}.id-facts strong{font-size:28px;color:#087c79}.id-controls{display:flex;gap:12px;align-items:end;flex-wrap:wrap}.id-controls label{display:flex;flex-direction:column;gap:5px;font-size:13px}.id-controls input{min-width:240px}.id-table-wrap{overflow:auto;max-height:70vh;background:white;border:1px solid #dbe4ec;border-radius:10px}.id-root table{width:100%;border-collapse:collapse}.id-root th,.id-root td{padding:12px 14px;border-bottom:1px solid #e5edf2;text-align:left;white-space:nowrap}.id-root th{position:sticky;top:0;background:#eaf2f6;z-index:1;font-size:13px}.id-root td:nth-child(5){white-space:normal;min-width:150px;max-width:480px}.id-root a{color:#087c79;font-weight:600;text-decoration:none}.id-root a:hover{text-decoration:underline}.id-root td small{display:block;font-size:11px;color:#657d8e}.id-root tr:hover td{background:#f0f8f7}.id-pager{display:flex;gap:20px;justify-content:center;margin-top:20px}.id-root [hidden]{display:none!important}.ipsc-psc-discovery{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:18px;padding:16px;background:#e4f3ee;border:1px solid #bcd8cc;border-radius:12px;color:#173f32;font:14px/1.5 system-ui,sans-serif;width:auto!important}.ipsc-psc-discovery a,.ipsc-psc-discovery button{display:inline-block;padding:9px 13px;border:1px solid #087c79;border-radius:7px;background:white;color:#087c79;font:600 14px system-ui;text-decoration:none}.ipsc-psc-discovery a[data-psc-open]{background:#087c79;color:white}@media(max-width:650px){.id-root{padding:12px;margin:12px auto}.id-controls label,.id-controls input{width:100%}.id-root h1{font-size:23px}}\r\n#ipsc-ranking-original[hidden]{display:none!important}#ipsc-ranking .ik-rules,#ipsc-ranking .ik-events{background:white;border:1px solid #dbe5ec;border-radius:10px;padding:14px;margin:18px 0}#ipsc-ranking summary{cursor:pointer;color:#087c79;font-weight:600}#ipsc-ranking .id-table-wrap td:nth-child(5){white-space:nowrap;min-width:0}#ipsc-ranking .id-table-wrap th:nth-child(3),#ipsc-ranking .id-table-wrap td:nth-child(3){position:sticky;left:0;background:white;z-index:1}#ipsc-ranking .id-table-wrap th:nth-child(3){background:#eaf2f6;z-index:2}\r\n\n/* Universal presentation only. Native forms, links, handlers and values are retained. */\nbody.ipsc-enhanced{margin:0;background:#f4f7fb;color:#183449;font-family:system-ui,-apple-system,sans-serif;line-height:1.5}#ipsc-navigation{display:flex!important;align-items:center;flex-wrap:wrap;gap:4px 12px;width:100%!important;max-width:none;margin:0;padding:10px 22px;background:#202c35;color:#f3f7fa;position:relative;z-index:40;font:15px/1.5 system-ui;overflow:visible}#ipsc-navigation *{box-sizing:border-box}#ipsc-navigation a{color:#eaf3fa;text-decoration:none;display:block}#ipsc-navigation a:hover{background:#344a59}#ipsc-navigation .in-brand{font-weight:650;font-size:19px;padding:4px 12px 4px 0}#ipsc-navigation details{position:relative;margin:0;padding:0}#ipsc-navigation summary{cursor:pointer;padding:8px;border-radius:6px;color:#eaf3fa;font-weight:500}#ipsc-navigation details[open]>summary{background:#344a59}#ipsc-navigation .in-menu{position:absolute;left:0;top:100%;min-width:210px;width:max-content;max-width:85vw;padding:6px;background:#fff;border:1px solid #c5d3dd;border-radius:8px;box-shadow:0 8px 22px #162c4030;z-index:41}#ipsc-navigation .in-menu a{color:#183449;padding:10px 14px;border-radius:5px;white-space:normal}#ipsc-navigation .in-menu a:hover{background:#edf5f7}#ipsc-navigation .in-logout{margin-left:auto;font:14px system-ui!important;color:#f6cf70!important;cursor:pointer;padding:7px;border:1px solid #8f8158;border-radius:6px}#ipsc-navigation :focus-visible{outline:3px solid #5fbdc0;outline-offset:2px}body.ipsc-native-page>div:not(#ipsc-utility):not(.ipsc-native-scroll),body.ipsc-native-page>form,body.ipsc-native-page>section{width:auto;max-width:1450px;margin:20px auto;padding:18px;background:#fff;border-radius:12px}body.ipsc-native-page>h1,body.ipsc-native-page>h2,body.ipsc-native-page>h3,body.ipsc-native-page>h4{max-width:1450px;margin:20px auto;padding:0 18px}body.ipsc-native-page a{color:#087c79}body.ipsc-native-page input:not([type=checkbox]):not([type=radio]):not([type=hidden]),body.ipsc-native-page select,body.ipsc-native-page textarea,body.ipsc-native-page button{font:inherit;padding:7px 10px;border:1px solid #c5d3dd;border-radius:6px;max-width:100%;box-sizing:border-box}body.ipsc-native-page .ipsc-native-scroll{width:auto!important;max-width:1450px;margin:20px auto;overflow:auto;background:white;border:1px solid #dbe5ec;border-radius:10px}.ipsc-native-table{width:100%!important;border-collapse:collapse;color:#183449;font:14px/1.5 system-ui}.ipsc-native-table td,.ipsc-native-table th{padding:10px 13px;border-bottom:1px solid #e5edf2;text-align:left}.ipsc-native-table th{background:#edf4f7}.ipsc-native-table tr:hover>td{background:#f1f8f7}@media(max-width:650px){#ipsc-navigation{padding:8px;gap:3px}#ipsc-navigation summary{padding:6px;font-size:13px}#ipsc-navigation .in-menu{min-width:160px}body.ipsc-native-page .ipsc-native-scroll{margin:12px 8px}}\r\n\n/* Touch layout; score tables retain horizontal scrolling rather than clipping columns. */\n#ipsc-userscript-signup{position:fixed;right:12px;bottom:calc(65px + env(safe-area-inset-bottom));z-index:60;background:#183f35;color:white;border:0;border-radius:24px;padding:12px 18px;font:600 14px system-ui;box-shadow:0 3px 14px #0003}\n#ipsc-signup .is-panel{scroll-margin-top:100px}\n#ipsc-userscript-tools{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60;background:#087d80;color:#fff;border:0;border-radius:24px;padding:12px 18px;box-shadow:0 3px 14px #0003;font:600 14px system-ui}\n#ipsc-userscript-dialog{width:min(1400px,96vw);max-width:96vw;height:90dvh;max-height:94dvh;overflow:auto;border:1px solid #b8d8d0;border-radius:16px;padding:18px;font:16px system-ui;color:#183f35;background:#f6faf9}\n#ipsc-userscript-dialog::backdrop{background:#102d29aa}\n#ipsc-userscript-dialog button,#ipsc-userscript-dialog input{margin:5px;min-height:40px}\nbody.ipsc-enhanced{padding-bottom:75px}\n@media(max-width:640px){\n #ipsc-utility{padding:8px!important;gap:7px!important;font-size:12px!important}\n #ipsc-navigation{gap:5px;padding:8px;max-width:100%;box-sizing:border-box}\n #ipsc-navigation summary,#ipsc-navigation a{min-height:36px}\n #ipsc-navigation .in-menu{max-width:90vw}\n #ic-shell,#ipsc-signup,#ipsc-directory,#ipsc-ranking,.ir-root{max-width:100%;box-sizing:border-box}\n .ir-root{padding:10px}\n #ipsc-signup input,#ipsc-signup select,#ic-shell input,#ic-shell select,#ipsc-directory input,#ipsc-directory select{font-size:16px;max-width:100%}\n #ipsc-userscript-dialog{padding:8px}\n}\n"; document.head.append(style);
let viewport=document.querySelector('meta[name="viewport"]'); if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';document.head.append(viewport);} viewport.content='width=device-width, initial-scale=1';

// Source: utils/watchLinks.js
// Only navigation links observed on the official calendar are accepted.
function officialMatchLink(href) {
  try {
    const url = new URL(href, 'https://reg.ipsc-ont.org/registration/Calendar.jsp');
    if (url.origin !== 'https://reg.ipsc-ont.org' || url.username || url.password) return null;
    const path = url.pathname.replace(/;jsessionid=[^/;]*/gi, '');
    const match = path.match(/^\/registration\/(register|matchView)\/(\d+)$/);
    if (match) return {matchId: match[2], id: 'match:' + match[2], url: url.origin + path};
    if (path === '/registration/eventview.jsp' && /^\d+$/.test(url.searchParams.get('match_id') || '')) {
      const id = url.searchParams.get('match_id');
      return {matchId: id, id: 'event:' + id, url: url.origin + path + '?match_id=' + id};
    }
  } catch {}
  return null;
}

let watchCalendarLinks = [];
function captureWatchCalendarLinks() {
  watchCalendarLinks = Array.from(document.querySelectorAll('#matchesFuture tbody tr, #matchesPast tbody tr')).flatMap(row => {
    const cells = row.children;
    if (cells.length < 4) return [];
    const link = Array.from(cells[3].querySelectorAll('a[href]')).map(a => officialMatchLink(a.getAttribute('href'))).find(Boolean);
    return link ? [{...link, date: cells[0].textContent.trim(), event: cells[1].textContent.trim(), club: cells[2].textContent.trim(), name: cells[3].textContent.trim()}] : [];
  });
}

function resolveWatchLink(match, calendar = watchCalendarLinks) {
  const saved = officialMatchLink(match.url);
  const matches = calendar.filter(row => saved ? row.id === saved.id :
    ['date', 'event', 'club', 'name'].every(key => String(row[key] || '').trim() === String(match[key] || '').trim()));
  // Never guess if an old text-only bookmark matches multiple events.
  if (matches.length === 1) return officialMatchLink(matches[0].url);
  return saved;
}

function watchMatchesEntry(match, link, legacyId) {
  const saved = officialMatchLink(match.url);
  return (link && (match.id === link.id || saved?.id === link.id)) || match.id === legacyId;
}

// Persist only display fields and canonical match URLs, never an original URL
// or arbitrary properties copied from a page/old backup.
function sanitizeWatchedMatches(values) {
  if (!Array.isArray(values)) return [];
  return values.filter(v=>v&&typeof v==='object').map(v=>{
    const link=officialMatchLink(v.url), item={};
    for(const key of ['date','event','club','name'])if(typeof v[key]==='string')item[key]=v[key];
    if(link)Object.assign(item,link);
    else if(typeof v.id==='string'&&/^(?:[a-f0-9]{16,128}|(?:match|event):\d+)$/.test(v.id))item.id=v.id;
    // Text-only legacy records still resolve by their visible metadata.
    return item;
  });
}
async function readCleanWatchedMatches() {
  const data=await chrome.storage.sync.get('watchedMatches');
  const clean=sanitizeWatchedMatches(data.watchedMatches);
  if(JSON.stringify(data.watchedMatches||[])!==JSON.stringify(clean))await chrome.storage.sync.set({watchedMatches:clean});
  return clean;
}


// Source: utils/navbar.js
/* Shared native navigation: independent of official/extension Bootstrap versions. */
function replaceDropdownWithNavbar(){
 if(document.querySelector('#ipsc-navigation'))return;
 const old=document.querySelector('.navbar');if(!old)return;
 const nav=document.createElement('nav');nav.id='ipsc-navigation';nav.className='navbar';nav.setAttribute('aria-label','Official navigation');
 const copyLink=a=>{const link=document.createElement('a');link.textContent=a.textContent.trim();try{const u=new URL(a.getAttribute('href'),location.href);if(!/^https?:$/.test(u.protocol)||u.username||u.password)return null;link.href=u.href;}catch{return null;}return link;};
 const first=old.querySelector('a[href]'),brand=first&&copyLink(first);if(brand){brand.className='in-brand';nav.append(brand);}
 for(const group of old.querySelectorAll('.dropdown')){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=group.querySelector('button,.dropbtn')?.textContent.trim()||'Menu';const menu=document.createElement('div');menu.className='in-menu';for(const a of group.querySelectorAll('.dropdown-content a[href],.dropdown-menu a[href]')){const link=copyLink(a);if(link)menu.append(link);}if(!menu.children.length)continue;details.append(summary,menu);nav.append(details);details.addEventListener('toggle',()=>{if(details.open)for(const other of nav.querySelectorAll('details'))if(other!==details)other.open=false;});}
 if(!nav.querySelector('details'))return;
 old.replaceWith(nav);
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=e.target.closest('details');if(d){d.open=false;d.querySelector('summary').focus();e.stopPropagation();}}});
 document.addEventListener('click',e=>{if(!nav.contains(e.target))for(const d of nav.querySelectorAll('details'))d.open=false;});
}
function replaceLogout(){
 const nav=document.querySelector('#ipsc-navigation');if(!nav||nav.querySelector('.in-logout'))return;
 const control=[...document.querySelectorAll('[onclick]')].find(n=>/^(?:nav)?logout\s*\(/i.test(n.getAttribute('onclick').trim()));if(!control)return;
 control.classList.add('in-logout');if(!/^(A|BUTTON|INPUT)$/.test(control.tagName)){control.tabIndex=0;control.setAttribute('role','button');control.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();control.click();}});}nav.append(control);
}
function initializeSharedShell(){
 document.body.classList.add('ipsc-enhanced');replaceDropdownWithNavbar();replaceLogout();
}
function initializeBasicPage(){
 document.body.classList.add('ipsc-native-page');
 for(const table of document.querySelectorAll('table')){if(table.closest('#ipsc-navigation')||table.querySelector('table')||!table.querySelector('th')||table.rows.length<2)continue;table.classList.add('ipsc-native-table');const wrap=document.createElement('div');wrap.className='ipsc-native-scroll';table.before(wrap);wrap.append(table);}
}


// Source: utils/signupPresets.js
function installSignupPresets(root, form, memberId) {
  const panel = document.createElement('div');panel.className='is-presets';
  panel.innerHTML='<div class="is-preset-actions"><button type="button" data-preset="save">保存为报名偏好</button><button type="button" data-preset="apply">套用偏好</button><button type="button" data-preset="clear">清除</button></div><p role="status">偏好仅保存在本机，按会员区分；不包含比赛或 Squad。</p>';
  root.querySelector('.is-fields').after(panel);
  const status=panel.querySelector('p'), buttons=panel.querySelectorAll('button');
  if(!/^\d+$/.test(memberId)||typeof chrome==='undefined'||!chrome.storage?.local){
    buttons.forEach(b=>b.disabled=true);status.textContent='加载 Chrome 扩展后可保存报名偏好。';return;
  }
  const key='signupPreference:'+memberId;
  const names=['discipline','division','power_factor','category'];
  const control=name=>form.querySelector('[name="'+name+'"]');
  let saved=null, touched=false, applying=false;
  form.addEventListener('change',()=>{if(!applying)touched=true;});
  const read=()=>Object.fromEntries(names.filter(name=>control(name)).map(name=>[name,control(name).value]));
  function set(name,value){
    const node=control(name);if(!node)return false;
    if(node.tagName==='SELECT'){
      const option=Array.from(node.options).find(o=>o.value===value&&!o.disabled&&!o.parentElement.disabled);
      if(!option||node.disabled)return false;
      node.value=value;node.dispatchEvent(new Event('change',{bubbles:true}));return true;
    }
    return node.value===value;
  }
  function apply(){
    if(!saved){status.textContent='还没有保存偏好。先选择组别，再保存。';return;}
    const before=read();applying=true;
    try{
      for(const name of names){if(saved[name]===undefined)continue;if(!set(name,saved[name])){
        for(const restore of names)if(before[restore]!==undefined)set(restore,before[restore]);
        status.textContent='该比赛不支持已保存的 '+name+' 选项；已保留原表单，请手动选择。';return;
      }}
      status.textContent='已套用：'+[saved.discipline,saved.division,saved.power_factor,saved.category].filter(Boolean).join(' / ');
    }finally{applying=false;}
  }
  async function busy(action){buttons.forEach(b=>b.disabled=true);try{await action()}catch{status.textContent='偏好存储未成功，请重试。'}finally{buttons.forEach(b=>b.disabled=false)}}
  panel.querySelector('[data-preset="save"]').onclick=()=>busy(async()=>{
    const values=read();if(!values.discipline||!values.division||!values.power_factor){status.textContent='请先完整选择枪种、Division 和 Power Factor。';return;}
    await chrome.storage.local.set({[key]:values});saved=values;touched=true;
    status.textContent='偏好已保存，下次打开比赛自动套用。';
  });
  panel.querySelector('[data-preset="apply"]').onclick=()=>{touched=true;apply();};
  panel.querySelector('[data-preset="clear"]').onclick=()=>busy(async()=>{await chrome.storage.local.remove(key);saved=null;touched=true;status.textContent='已清除报名偏好，当前表单保持不变。';});
  busy(async()=>{
    const preferences=await chrome.storage.local.get([key,'signupDefaultsV1']);
    saved=preferences[key]||preferences.signupDefaultsV1||null;
    if(!saved){status.textContent='设置一次，保存后下次比赛自动套用。';return;}
    // Wait for the official page's load handler to populate dependent options.
    const initial=()=>{if(!touched)apply();};
    if(document.readyState==='complete')initial();else window.addEventListener('load',initial,{once:true});
  });
}


// Source: utils/signupSettings.js
/* Device-wide defaults can be edited before any registration form exists. */
function signupOpeningTime(doc){
 const values=[...doc.querySelectorAll('td')].filter(td=>td.textContent.trim()==='Registration Start Time:').map(td=>td.nextElementSibling?.textContent.trim()||'');
 const dates=[...new Set(values.map(v=>v.match(/\b(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::(\d{2}))?\b/)?.slice(1).map((v,i)=>i===2?(v||'00'):v).join(' ')).filter(Boolean))];
 if(dates.length!==1)return null;
 const [day,minute,second]=dates[0].split(' '),target=day+' '+minute+':'+second;
 const wall=Date.parse(day+'T'+minute+':'+second+'Z');if(!Number.isFinite(wall))return null;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const candidates=[4,5].map(offset=>wall+offset*3600000).filter(time=>{const p=Object.fromEntries(fmt.formatToParts(time).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`===target;});
 // If the autumn clock change repeats a time, wait for the later occurrence.
 return candidates.length?{at:Math.max(...candidates),label:day+' '+minute+' Toronto'}:null;
}
function installSignupSettings(bar){
 if(bar.querySelector('[data-signup-settings]'))return;
 const button=document.createElement('button');button.type='button';button.dataset.signupSettings='1';
 const zh=()=>bar.querySelector('select[aria-label="Language"]')?.value==='zh';
 const match=location.pathname.replace(/;jsessionid=[^/;]*/gi,'').match(/^\/registration\/(matchView|register)\/(\d+)\/?$/);
 let signupLink,opening;
 if(match&&(match[1]==='matchView'||!document.querySelector('form#competitors'))){
  opening=signupOpeningTime(document);
  signupLink=document.createElement('a');signupLink.dataset.directSignup='1';
  signupLink.style.cssText='background:#fff;color:#087d80;padding:9px 12px;border-radius:8px;font-weight:700;text-decoration:none';bar.append(signupLink);
 }
 const label=()=>{button.textContent=zh()?'报名预设':'Signup presets';if(signupLink){
  const remaining=opening?Math.max(0,Math.ceil((opening.at-Date.now())/1000)):null,ready=remaining===0;
  signupLink.setAttribute('aria-disabled',String(!ready));signupLink.tabIndex=ready?0:-1;signupLink.style.opacity=ready?'1':'.55';signupLink.style.cursor=ready?'pointer':'not-allowed';
  if(ready)signupLink.href='/registration/register/'+match[2];else signupLink.removeAttribute('href');
  if(ready)signupLink.textContent=match[1]==='matchView'?(zh()?'进入报名':'Go to signup'):(zh()?'重新打开报名页':'Reload signup');
  else if(remaining===null)signupLink.textContent=zh()?'开放时间未确认':'Opening time unavailable';
  else{const hours=Math.floor(remaining/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60;signupLink.textContent=(zh()?'距报名 ':'Opens in ')+hours+':'+String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0');}
  signupLink.title=(opening?opening.label+' · ':'')+(zh()?'以官网页面公布时间和本机时钟判断；不自动刷新或提交。':'Based on the published time and device clock. No automatic refresh or submission.');
 }};
 if(signupLink){signupLink.addEventListener('click',event=>{label();if(signupLink.getAttribute('aria-disabled')==='true')event.preventDefault();});setInterval(label,1000);document.addEventListener('visibilitychange',label);window.addEventListener('pageshow',label);}
 label();bar.querySelector('select')?.addEventListener('change',label);bar.append(button);
 button.onclick=async()=>{
  let dialog=document.querySelector('#ipsc-signup-settings');if(dialog)dialog.remove();
  const t=(en,cn)=>zh()?cn:en;dialog=document.createElement('dialog');dialog.id='ipsc-signup-settings';
  Object.assign(dialog.style,{width:'min(500px,94vw)',maxHeight:'90vh',overflow:'auto',padding:'22px',border:'1px solid #9ac4bb',borderRadius:'16px',font:'16px system-ui',color:'#183f35',background:'white'});
  const title=document.createElement('h2');title.textContent=t('Signup presets','报名预设');
  const note=document.createElement('p');note.textContent=t('Set these before registration opens. Common options are suggestions, not this match’s available choices. Defaults apply on this device; a saved member-specific preset takes priority.','报名开放前即可设置。常见选项仅供预设，不代表该比赛实际提供。本机通用预设；已有会员专属预设时优先使用专属预设。');
  const fields={};
  const choices={discipline:['Handgun','MiniRifle'],division:['Production','Production Optics','Production Optics Light','Classic','Open','Standard','Optics','Revolver'],power_factor:['Minor','Major'],category:['','Junior','Lady','Senior','SuperSenior','GrandSenior','LadySenior','SuperJunior']};
  const names={discipline:t('Discipline','枪种'),division:'Division',power_factor:'Power Factor',category:'Category'};
  dialog.append(title,note);
  for(const [key,options] of Object.entries(choices)){
   const label=document.createElement('label');label.textContent=names[key];label.style.display='block';label.style.margin='12px 0';
   const select=document.createElement('select');select.name=key;select.setAttribute('aria-label',names[key]);Object.assign(select.style,{display:'block',width:'100%',font:'inherit',padding:'10px'});
   for(const value of options)select.append(new Option(value||t('None','无'),value));fields[key]=select;label.append(select);dialog.append(label);
  }
  const status=document.createElement('p');status.setAttribute('role','status');
  const action=(en,cn,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t(en,cn);b.onclick=fn;b.style.cssText='padding:10px;margin:5px;font:inherit';dialog.append(b);return b;};
  const storage=typeof chrome!=='undefined'&&chrome.storage?.local;
  const save=action('Save defaults','保存通用预设',async()=>{save.disabled=true;try{await storage.set({signupDefaultsV1:Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value]))});status.textContent=t('Saved. On a signup page, supported choices will be filled in. Review them and submit manually. Reload an already-open signup page to apply.','已保存。打开报名页后会套用支持的选项，请核对后手动提交。已打开的报名页需刷新。');}catch{status.textContent=t('Could not save. Please try again.','保存失败，请重试。');}finally{save.disabled=false;}});
  const clear=action('Clear defaults','清除通用预设',async()=>{clear.disabled=true;try{await storage.remove('signupDefaultsV1');status.textContent=t('Defaults cleared. Member-specific presets are unchanged.','已清除通用预设，会员专属预设保持不变。');}catch{status.textContent=t('Could not clear.','清除失败。');}finally{clear.disabled=false;}});
  action('Close','关闭',()=>dialog.close());dialog.append(status);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();button.focus();});dialog.showModal();
  save.disabled=clear.disabled=true;
  try{if(!storage)throw Error();const data=(await storage.get('signupDefaultsV1')).signupDefaultsV1;
   if(data)for(const [key,input] of Object.entries(fields)){const value=data[key];if(typeof value==='string'){if(![...input.options].some(o=>o.value===value))input.append(new Option(value,value));input.value=value;}}
   save.disabled=clear.disabled=false;
  }catch{status.textContent=t('Storage unavailable. Enable the extension or Userscripts storage permissions.','存储不可用，请启用扩展或 Userscripts 存储权限。');}
 };
}


// Source: utils/signup.js
/* Rearranges native controls; never creates a registration request. */
function initializeModernSignup() {
  const nativeForm = document.querySelector('form#competitors');
  const table = nativeForm?.querySelector('table.squad') || document.querySelector('table.squad');
  if (!table || document.querySelector('#ipsc-signup')) return false;
  // The same register URL may return a roster-only page without any form.
  const readOnly = !nativeForm;
  const form = nativeForm || table.parentElement;
  const clean = node => {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('script,style,input,[style*="display:none"],[style*="display: none"]').forEach(n => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag); if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text; return n;
  };
  const button = (label, handler, cls = '') => {
    const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', handler); return b;
  };
  const info = {};
  document.querySelectorAll('td').forEach(td => {
    const key = clean(td);
    if (['Start Date:', 'End Date:', 'Match Fee:', 'Stage Count:', 'Round Count:'].includes(key)) info[key] = clean(td.nextElementSibling);
  });
  // Read labelled metadata and the official Division count column, never prose or category sums.
  const statsTable=[...document.querySelectorAll('table')].find(t=>clean(t.rows[0]?.cells[0])==='Division'&&clean(t.rows[0]?.cells[2])==='GM');
  const statsRows=statsTable?[...statsTable.rows].slice(1).map(r=>({name:clean(r.cells[0]),count:clean(r.cells[1])})).filter(r=>/^\d+$/.test(r.count)):[];
  const divisions=statsRows.filter(r=>r.name&&!/^(total|合计)$/i.test(r.name));
  const totalRow=statsRows.find(r=>!r.name||/^(total|合计)$/i.test(r.name));
  const officialTotal=totalRow?Number(totalRow.count):divisions.length?divisions.reduce((n,r)=>n+Number(r.count),0):null;
  const memberId = form.querySelector('[name="member_id"]')?.value || '';
  const dateLabel=day=>{
    const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],zh=['周日','周一','周二','周三','周四','周五','周六'];
    const weekday=weekdays.indexOf(day),start=info['Start Date:']?.match(/\d{4}-\d{2}-\d{2}/)?.[0],end=info['End Date:']?.match(/\d{4}-\d{2}-\d{2}/)?.[0]||start;
    if(weekday<0||!start||!end)return day;
    const first=Date.parse(start+'T12:00:00Z'),last=Date.parse(end+'T12:00:00Z'),found=[];
    if(last-first>7*86400000||last<first)return day;
    for(let t=first;t<=last;t+=86400000)if(new Date(t).getUTCDay()===weekday)found.push(new Date(t).toISOString().slice(0,10));
    return found.length===1?found[0]+' · '+zh[weekday]:day;
  };
  const roster = (cell, kind) => cell ? Array.from(cell.children).filter(n => n.tagName === 'SPAN').map(n => ({
    name: clean(n), kind, mine: n.classList.contains((kind === 'registered' ? 'c' : 'w') + memberId)
  })).filter(p => p.name) : [];
  const readSquads = () => Array.from(table.querySelectorAll('tr[id^="tr"]')).map((row, index) => {
    const id = row.id.slice(2), cells = row.children, radio = row.querySelector('[name="match_squad_id"]');
    const time = clean(cells[0]), name = clean(cells[1]) || 'Squad ' + (index + 1);
    const day = dateLabel(time.replace(/\b\d{1,2}:\d{2}.*$/, '').trim()) || '日期待公布';
    const clock = time.match(/\b(\d{1,2}):(\d{2})/);
    return {id, name, time, day, index, minutes: clock ? Number(clock[1]) * 60 + Number(clock[2]) : 9999,
      available: Number(clean(cells[2])), capacity: Number(row.querySelector('[id^="fsz_"]')?.textContent || 0), radio,
      people: [...roster(document.getElementById('compList' + id), 'registered'), ...roster(document.getElementById('waitList' + id), 'waitlisted')]};
  });
  let squads = readSquads();
  if (!squads.length) return false;
  const root = el('section', 'ipsc-signup'+(readOnly?' is-readonly':'')); root.id = 'ipsc-signup';
  root.innerHTML = `<div class="is-header"><div><div class="is-kicker">MATCH REGISTRATION</div><h2>选择时段，和队友一起参赛。</h2><p class="is-meta"></p></div><button type="button" class="is-original">切换原版表单</button></div>
    <div class="is-layout"><section class="is-browser"><div class="is-toolbar"><label class="is-search">找分组或队友<input type="search" placeholder="输入姓名、Squad 或时间…" aria-label="搜索分组或队友"></label><label>日期 / 星期<select aria-label="筛选日期"></select></label><label class="is-check"><input type="checkbox"> 仅看有空位</label></div>
    <p class="is-count" role="status"></p><div class="is-results"></div></section>
    <aside class="is-panel"><div class="is-kicker">YOUR REGISTRATION</div><h3>报名资料</h3><p class="is-member"></p><div class="is-selection" aria-live="polite"></div><div class="is-fields"></div><div class="is-submit"></div><details class="is-wait"><summary>候补选项</summary><div class="is-wait-fields"></div><div class="is-wait-actions"></div></details><details class="is-withdraw"><summary>撤回报名 / 候补</summary><div class="is-withdraw-actions"></div></details><p class="is-note">名额以本次官网页面为准。提交结果由官网显示。</p><button type="button" class="is-refresh">重新加载官网名额</button></aside></div>`;
  const legacy = el('div', 'is-legacy');
  while (form.firstChild) legacy.append(form.firstChild);
  form.append(root, legacy);
  const overview=el('section','is-overview');overview.setAttribute('aria-label','赛事概况');
  const facts=el('div','is-facts');
  for(const [label,value] of [['Stage 数',info['Stage Count:']],['Round Count',info['Round Count:']],['官网报名人数',officialTotal===null?'未提供':String(officialTotal)]]){const fact=el('div','is-fact');fact.append(el('span','',label),el('strong','',value||'未提供'));facts.append(fact);}
  overview.append(facts,el('p','is-note','Stage 与弹数读取官网字段；0 表示官网填写为 0。报名人数来自官网 Division 统计，不代表实际到场人数。'));
  if(divisions.length){const breakdown=el('div','is-division-counts');for(const r of divisions)breakdown.append(el('span','',r.name+' · '+r.count));overview.append(breakdown);}
  if(statsTable){const details=el('details','is-statistics'),summary=el('summary','','查看 Class / Category 人数统计'),scroll=el('div','is-stats-scroll'),copy=el('table');
    for(const [index,row] of [...statsTable.rows].entries()){const tr=el('tr');[...row.cells].forEach((cell,i)=>tr.append(el(index===0?'th':'td','',index===0&&i===1?'人数':index>0&&i===0&&!clean(cell)?'合计':clean(cell))));copy.append(tr);}scroll.append(copy);details.append(summary,el('p','is-note','Class 和 Category 可能交叉，不能相加作为总人数。'),scroll);overview.append(details);}
  root.querySelector('.is-header').after(overview);
  const docks = [];
  function dock(node, target, label) {
    if (!node) return;
    const placeholder = document.createComment('original control'); node.before(placeholder);
    const container = label ? el('label', '', label) : el('div');
    target.append(container); container.append(node); docks.push({node, placeholder, container});
  }
  const fields = root.querySelector('.is-fields');
  for (const [name, label] of [['discipline','枪种 / Discipline'],['division','Division'],['power_factor','Power Factor'],['category','Category']]) {
    const control = form.querySelector('select[name="' + name + '"]');
    if (control) dock(control, fields, label);
    else if (name === 'discipline') fields.append(el('p', 'is-note', 'Discipline: ' + (form.querySelector('[name="discipline"]')?.value || '以官网为准')));
  }
  dock(form.querySelector('#competitorAddAction'), root.querySelector('.is-submit'));
  dock(form.querySelector('#waitlistCut'), root.querySelector('.is-wait-fields'), '候补转正截止');
  dock(form.querySelector('#waitlistAddAction'), root.querySelector('.is-wait-actions'));
  for (const id of ['competitorRemoveAction','waitlistRemoveAction']) dock(form.querySelector('#' + id), root.querySelector('.is-withdraw-actions'));
  // All moved nodes remain inside their original form, with native handlers intact.
  let modern = true;
  const toggle = root.querySelector('.is-original');
  if(readOnly)toggle.textContent='查看原始页面';
  const matchId=location.pathname.match(/\/(?:register|matchView)\/(\d+)/)?.[1];
  if(matchId){const resultLink=el('a','is-results-link','查看比赛成绩');resultLink.href='/registration/OverallResults.jsp?matchId='+matchId;root.querySelector('.is-header').append(resultLink);}
  const squadStorage=typeof chrome!=='undefined'&&chrome.storage?.local;
  const squadKey='squadPreference:'+matchId;
  let squadPreset=null,squadTouched=false,squadBusy=false;
  const presetBar=el('div','is-squad-preset'),presetStatus=el('p');presetStatus.setAttribute('role','status');
  presetStatus.textContent='可提前预选 Squad；进入报名页后核对并套用，仍需手动点击 Register。';
  const clearSquad=button('清除预选',async()=>{if(!squadStorage)return;squadTouched=true;clearSquad.disabled=true;try{await squadStorage.remove(squadKey);squadPreset=null;presetStatus.textContent='已清除分组预选，当前表单保持不变。';render();}catch{presetStatus.textContent='分组预选保存失败，请重试。';}finally{clearSquad.disabled=false;}});
  presetBar.append(presetStatus,clearSquad);if(matchId)root.querySelector('.is-header').after(presetBar);
  async function saveSquad(s){
    if(!squadStorage||squadBusy)return;squadBusy=true;squadTouched=true;render();
    try{squadPreset={matchId,squadId:s.id,name:s.name,time:s.time};await squadStorage.set({[squadKey]:squadPreset});presetStatus.textContent='已预选：'+s.name+' · '+s.time+'。进入报名页后核对并套用，仍需手动点击 Register。';}
    catch{squadPreset=null;presetStatus.textContent='分组预选保存失败，请重试。';}
    finally{squadBusy=false;render();}
  }
  toggle.onclick = () => {
    modern = !modern;
    docks.forEach(({node,placeholder,container}) => modern ? container.append(node) : placeholder.after(node));
    root.querySelector('.is-layout').hidden = !modern;
    legacy.hidden = modern;
    toggle.textContent = modern ? (readOnly?'查看原始页面':'切换原版表单') : '返回新版界面';
  };
  legacy.hidden = true;
  const title = clean(document.querySelector('h4'));
  root.querySelector('.is-meta').textContent = [title, info['Start Date:'], info['End Date:'] !== info['Start Date:'] ? info['End Date:'] : '', info['Match Fee:']].filter(Boolean).join(' · ');
  // Keep all official announcements, contact links and statistics available,
  // but do not make users scroll through them to reach the squads.
  const heading=document.querySelector('h4');
  const wrapper=readOnly?form:form.parentElement;
  if(heading && wrapper.parentElement===heading.parentElement){
    const originalInfo=el('details','is-official-info');originalInfo.append(el('summary','','官网赛事说明、联系人和统计'));
    const nodes=[];let next=heading;
    while(next && next!==wrapper){nodes.push(next);next=next.nextSibling;}
    if(next===wrapper){nodes.forEach(n=>originalInfo.append(n));root.querySelector('.is-header').after(originalInfo);}
  }
  root.querySelector('.is-member').textContent = form.querySelector('[name="competitorName"]')?.value || '当前登录会员';
  if(readOnly){
    root.querySelector('h2').textContent='浏览分组，找到你的队友。';
    root.querySelector('.is-panel').hidden=true;
    const notice=el('div','is-readonly-notice','官网当前未提供可提交的报名表。你仍可查看分组、名额和名单，或搜索队友。');
    notice.append(button('重新加载官网页面',()=>location.reload(),'is-refresh'));
    root.querySelector('.is-header').after(notice);
  }
  root.querySelector('.is-refresh').onclick = () => location.reload();
  const search = root.querySelector('input[type="search"]'), daySelect = root.querySelector('.is-toolbar select'), onlyFree = root.querySelector('.is-check input');
  // Names are visible by default, including for the browser's native Find.
  let defaultOpen=true;const rosterOpen=new Map();
  root.classList.add('is-compact-rosters');
  const rosterTools=el('div','is-roster-tools');
  rosterTools.append(button('全部展开',()=>{defaultOpen=true;rosterOpen.clear();render();}),button('全部收起',()=>{defaultOpen=false;rosterOpen.clear();render();}),button('显示全部名单 · Ctrl+F',()=>{search.value='';daySelect.value='';onlyFree.checked=false;defaultOpen=true;rosterOpen.clear();render();}));
  const compact=button('紧凑名单：开',()=>{const enabled=root.classList.toggle('is-compact-rosters');compact.textContent='紧凑名单：'+(enabled?'开':'关');compact.setAttribute('aria-pressed',String(enabled));});compact.setAttribute('aria-pressed','true');rosterTools.append(compact);
  rosterTools.append(el('span','is-roster-help','名单默认展开，可直接 Ctrl+F。日期、空位或姓名筛选会缩小查找范围；“显示全部名单”可清除筛选。'));
  root.querySelector('.is-toolbar').after(rosterTools);
  search.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
  daySelect.append(new Option('全部日期 / 星期', ''));
  const days = [...new Set(squads.map(s => s.day))].sort((a,b)=>/^\d{4}-\d{2}-\d{2}/.test(a)&&/^\d{4}-\d{2}-\d{2}/.test(b)?a.localeCompare(b):0); days.forEach(day => daySelect.append(new Option(day, day)));
  // Preserve the official day order; sort times within a day numerically.
  squads.sort((a,b) => days.indexOf(a.day)-days.indexOf(b.day) || a.minutes-b.minutes || a.index-b.index);
  function selectedSummary() {
    const s = readOnly ? null : squads.find(s => s.radio?.checked), box = root.querySelector('.is-selection');
    box.replaceChildren(el('small', '', '当前选择'), el('strong', '', s ? s.name + ' · ' + s.time : '请选择一个 Squad'), el('span', '', s ? (s.available > 0 ? '剩余 ' + s.available + ' 个名额' : '已满 · 可查看候补选项') : '点击左侧卡片选择时段'));
    root.querySelectorAll('[data-squad]').forEach(n => {const selected=n.dataset.squad===s?.id;n.classList.toggle('is-selected',selected);n.querySelector('.is-pick')?.setAttribute('aria-pressed',String(selected));});
  }
  function render() {
    const terms = search.value.trim().toLocaleLowerCase().split(/[,，\s]+/).filter(Boolean);
    const matches = text => terms.every(term => text.toLocaleLowerCase().includes(term));
    const rows = squads.filter(s => (!daySelect.value || s.day===daySelect.value) && (!onlyFree.checked || s.available>0) && (!terms.length || matches(s.name+' '+s.time) || s.people.some(p=>matches(p.name))));
    root.querySelector('.is-count').textContent = `显示 ${rows.length} / ${squads.length} 个分组${terms.length?' · 队友匹配已高亮':''}`;
    const results=root.querySelector('.is-results');results.replaceChildren();let lastDay='';
    for(const s of rows){
      if(s.day!==lastDay){results.append(el('h3','is-day',s.day));lastDay=s.day;}
      const card=el('article','is-card');card.dataset.squad=s.id;
      const head=el('div','is-card-head'), names=el('div');names.append(el('h4','',s.name),el('p','is-time',s.time));
      const status=el('span',s.available>0?'is-available':'is-full',s.available>0?`${s.available} 个空位${s.capacity?' / '+s.capacity:''}`:'已满 · 候补');head.append(names,status);card.append(head);
      const mine=s.people.find(p=>p.mine);if(mine)card.append(el('p','is-mine',mine.kind==='registered'?'你已在这个 Squad 报名':'你在这个 Squad 的候补名单'));
      const matched=s.people.filter(p=>terms.length&&matches(p.name));
      if(matched.length){const found=el('div','is-found');matched.forEach(p=>found.append(el('p','',p.name+' · '+(p.kind==='registered'?'已报名':'候补'))));card.append(found);}
      const details=el('details','is-roster');details.open=!!matched.length||(rosterOpen.get(s.id)??defaultOpen);
      details.addEventListener('toggle',()=>{if(details.isConnected&&!matched.length)rosterOpen.set(s.id,details.open);});
      details.append(el('summary','',`参赛者 ${s.people.filter(p=>p.kind==='registered').length} · 候补 ${s.people.filter(p=>p.kind==='waitlisted').length}`));
      const list=el('ul');s.people.forEach(p=>{const item=el('li',terms.length&&matches(p.name)?'is-hit':'',p.name);if(p.kind==='waitlisted')item.append(el('span','is-person-kind','候补'));if(p.mine)item.append(el('span','is-person-kind','我'));list.append(item);});
      if(!s.people.length)list.append(el('li','is-note','暂无名单'));details.append(list);card.append(details);
      if(!readOnly){const pick=button('选择这个时段',()=>{squadTouched=true;s.radio.click();s.radio.dispatchEvent(new Event('change',{bubbles:true}));selectedSummary();},'is-pick');pick.disabled=!s.radio||s.radio.disabled;card.append(pick);}
      if(readOnly&&matchId){const chosen=squadPreset?.squadId===s.id;const preselect=button(chosen?'已预选这个 Squad':'预选这个 Squad',()=>saveSquad(s),'is-preselect');preselect.disabled=!squadStorage||squadBusy;preselect.setAttribute('aria-pressed',String(chosen));card.append(preselect);card.classList.toggle('is-preselected',chosen);}results.append(card);
    }
    if(!rows.length)results.append(el('div','is-empty','没有匹配分组。试试姓氏或名字，或取消“仅看有空位”。'));
    selectedSummary();
  }
  [search,daySelect,onlyFree].forEach(control=>control.addEventListener('input',render));
  form.addEventListener('change',e=>{if(e.target.name==='match_squad_id'){squadTouched=true;selectedSummary();}});
  // Official iframe callbacks may update roster cells without reloading the page.
  let refreshTimer;
  new MutationObserver(()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{squads=readSquads().sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.minutes-b.minutes||a.index-b.index);render();},100);}).observe(table,{childList:true,subtree:true,characterData:true});
  render();
  if(!readOnly&&typeof installSignupPresets==='function')installSignupPresets(root,form,memberId);
  if(matchId&&squadStorage)(async()=>{
    try{const value=(await squadStorage.get(squadKey))[squadKey];if(squadTouched||!value||value.matchId!==matchId)return;squadPreset=value;
      if(readOnly){presetStatus.textContent='已预选：'+value.name+' · '+value.time+'。进入报名页后核对并套用，仍需手动点击 Register。';render();return;}
      const apply=()=>{if(squadTouched)return;const s=readSquads().find(s=>s.id===value.squadId);
        if(!s||!s.radio||s.radio.disabled||s.radio.closest('fieldset[disabled]')||!(s.available>0)){presetStatus.textContent='预选分组已满、已移除或不可选，请重新选择 Squad；未自动提交。';return;}
        s.radio.click();s.radio.dispatchEvent(new Event('change',{bubbles:true}));selectedSummary();presetStatus.textContent='已套用预选分组：'+s.name+' · '+s.time+'。请核对资料后手动点击 Register。';
      };
      if(document.readyState==='complete')apply();else window.addEventListener('load',apply,{once:true});
    }catch{presetStatus.textContent='无法读取分组预选，请手动选择 Squad。';}
  })();
  return true;
}



// Source: utils/resultsModel.js
/* Read-only scoring model. Calculated PSC results are always labelled unofficial. */
const IPSCResults = (() => {
 const round4=n=>Math.round((n+Number.EPSILON)*10000)/10000;
 const truth=v=>v===true||v===1||v==='true';
 const categories=v=>{let values;try{values=Array.isArray(v)?v:JSON.parse(v||'[]')}catch{values=v?[String(v)]:[]}if(!Array.isArray(values))values=[String(values)];return [...new Set(values.filter(Boolean).map(String).flatMap(s=>s.startsWith('Lady ')?['Lady',s.slice(5).trim()]:[s]))];};
 function fromPSC(definition,scores){
  if(!Array.isArray(definition.match_stages)||!Array.isArray(definition.match_shooters)||!Array.isArray(scores.match_scores))throw Error('文件缺少比赛定义或成绩数据');
  const warnings=[],stages=definition.match_stages.filter(s=>s.stage_scoretype!=='Chrono').map(s=>({id:s.stage_uuid,number:Number(s.stage_number),name:s.stage_name||'Stage '+s.stage_number,
   max:(s.stage_targets||[]).reduce((n,t)=>n+Number(t.target_reqshots||0)*5,0)+Number(s.stage_poppers||0)*5,
   supported:s.stage_scoretype==='Comstock'}));
  if(stages.some(s=>!s.supported))throw Error('此版本只支持 Comstock 算分；该文件包含其他计分方式，未猜测计算。');
  if(!stages.length||stages.some(s=>!Number.isFinite(s.max)||s.max<=0))throw Error('无法确定 Stage 满分');
  const chronoStages=definition.match_stages.filter(s=>s.stage_scoretype==='Chrono');
  if(chronoStages.length)warnings.push('Chrono 是测速／器材检查站，不计入 Stage 满分。PF 采用导出文件中的最终等级。');
  const rows=definition.match_shooters.filter(s=>!truth(s.sh_del)).map(s=>({id:s.sh_uuid,aliases:[s.sh_uuid,s.sh_uid].filter(Boolean),declaredPf:s.sh_pf_decl||s.sh_pf,subminor:String(s.sh_pf).toUpperCase()==='SUBMINOR',chrono:[],memberId:String(s.sh_id||''),name:[s.sh_ln,s.sh_fn].filter(Boolean).join(', '),division:s.sh_dvp||'未提供',class:s.sh_grd||'未提供',categories:categories(s.sh_ctgs),pf:s.sh_pf||'',squad:String(s.sh_sqd||''),dq:truth(s.sh_dq),stageScores:[],points:0,percent:null,place:null}));
  for(const r of rows)for(const st of chronoStages){const entries=(scores.match_scores.find(x=>x.stage_uuid===st.stage_uuid)?.stage_stagescores||[]).filter(x=>r.aliases.includes(x.shtr));if(entries.length>1)throw Error('测速站存在重复记录');if(entries[0]){const c=entries[0];r.chrono.push({name:st.stage_name,weights:c.weights||[],velocities:c.velocities||[],gear:String(c.gear_check||'未提供'),dnf:truth(c.dnf)});}}
  const knownIds=new Set(rows.flatMap(r=>r.aliases));const orphanCount=scores.match_scores.reduce((n,st)=>n+(st.stage_stagescores||[]).filter(x=>!knownIds.has(x.shtr)).length,0);if(orphanCount)warnings.push(orphanCount+' 条成绩未匹配有效参赛者（可能已删除），未纳入排名。');
  const pfMap=new Map((definition.match_pfs||[]).map(p=>[String(p.name).toUpperCase(),p]));
  for(const stage of stages){
   const source=scores.match_scores.find(s=>s.stage_uuid===stage.id);
   for(const row of rows){
    const candidates=(source?.stage_stagescores||[]).filter(s=>row.aliases.includes(s.shtr));
    if(candidates.length>1)throw Error('同一选手同一 Stage 有多条当前成绩，无法确定有效记录');
    const s=candidates[0];if(!s)continue;const dnf=truth(s.dnf);const dnfReasons=(s.dnfs||[]).map(id=>definition.match_dnfs?.find(x=>x.uuid===id)?.name||id);
    const hits=[0,0,0,0,0,0];for(const target of s.ts||[])for(let i=0;i<6;i++)hits[i]+=(Number(target) >>> (i*4))&15;
    const pf=pfMap.get(String(row.subminor?row.declaredPf:row.pf).toUpperCase());
    if(!pf)throw Error('不支持的 Power Factor：'+row.pf);
    const raw=hits[0]*pf.A+hits[1]*pf.B+hits[2]*pf.C+hits[3]*pf.D+Number(s.poph||0)*5;
    if(!(s.rawpts==null&&(row.subminor||((dnf||row.dq)&&raw===0)))&&(!Number.isFinite(Number(s.rawpts))||raw!==Number(s.rawpts)))throw Error('命中编码与导出原始分不一致，停止推算，避免显示错误成绩');
    const unsupported=['procs','penalties','pens','pen','pe','bonus','bonuses'].filter(k=>s[k]&&JSON.stringify(s[k])!=='[]');
    if(unsupported.length)throw Error('文件包含尚未核对的额外处罚/奖励字段，未推算总成绩');
    if(s.dqs?.length||s.stagedq_details)row.dq=true;
    const procedural=Number(s.proc||0);if(!Number.isInteger(procedural)||procedural<0)throw Error('程序罚分次数无效');
    const procedureDetails=(s.proc_cnts||[]).flatMap(item=>Object.entries(item).map(([id,count])=>{const rule=definition.match_procs?.find(x=>x.uuid===id);if(!rule||!Number.isInteger(count)||count<0)throw Error('无法识别程序处罚明细');return {name:rule.name,count,warning:truth(rule.warn)};}));
    if(procedureDetails.length&&procedureDetails.filter(x=>!x.warning).reduce((n,x)=>n+x.count,0)!==procedural)throw Error('程序罚分总数与明细不一致');
    const penalty=procedural*10+hits[4]*Number(pf.M)+hits[5]*Number(pf.NS)+Number(s.popm||0)*Number(pf.M);
    const net=dnf?0:Math.max(0,raw-penalty),time=(s.str||[]).reduce((n,t)=>n+Number(t),0);
    if(!Number.isFinite(time)||time<0)throw Error('成绩时间无效');
    row.stageScores.push({stage:stage.number,name:stage.name,max:stage.max,hits,raw,penalty,procedural,procedureDetails,dnf,dnfReasons,net,time,hf:!dnf&&time>0?round4(net/time):0,points:0,percent:0,approved:s.aprv===true});
   }
  }
  const divisions=[...new Set(rows.map(r=>r.division))];
  for(const division of divisions){
   const group=rows.filter(r=>r.division===division&&!r.dq&&!r.subminor);
   for(const stage of stages){const best=Math.max(0,...group.map(r=>r.stageScores.find(s=>s.stage===stage.number)?.hf||0));
    for(const r of group){const s=r.stageScores.find(s=>s.stage===stage.number);if(s){s.percent=best?s.hf/best*100:0;s.points=round4(s.percent/100*stage.max);}}
   }
   for(const r of group)r.points=round4(r.stageScores.reduce((n,s)=>n+s.points,0));
   const ranked=group.filter(r=>r.stageScores.length).sort((a,b)=>b.points-a.points);const best=ranked[0]?.points||0;
   ranked.forEach((r,i)=>{r.place=i&&r.points===ranked[i-1].points?ranked[i-1].place:i+1;r.percent=best?r.points/best*100:0;});
  }
  rows.forEach(r=>{r.status=r.dq?'DQ':r.subminor?'Subminor · 不排名':!r.stageScores.length?'无成绩':r.stageScores.length<stages.length?'未完整':r.stageScores.some(s=>s.dnf)?'含 DNF':'已记录';if(r.dq||r.subminor){r.points=null;r.percent=null;r.place=null;}});
  if(rows.some(r=>r.status==='未完整'||r.status==='无成绩'))warnings.push('部分选手没有完整成绩；排名为当前文件快照。');
  if(rows.some(r=>r.stageScores.some(s=>!s.approved)))warnings.push('文件中有未经批准的成绩条目，请以正式发布结果为准。');
  return {name:String(definition.match_name||'导入比赛').replace(/&#39;/g,"'").replace(/&amp;/g,'&'),source:'PSC 本地推算 · 非官方排名',rows,stages,warnings};
 }
 function filtered(rows,{division='',classification='',category='',query='',status=''}={}){
  const terms=query.toLocaleLowerCase().split(/[,，\s]+/).filter(Boolean);
  return rows.filter(r=>(!division||r.division===division)&&(!classification||r.class===classification)&&(!category||r.categories.includes(category))&&(!status||r.status===status)&&terms.every(t=>(r.name+' '+r.memberId+' '+r.squad).toLocaleLowerCase().includes(t)));
 }
 function overall(model){
  if(!model.stages?.length)throw Error('Overall 需要 PSC 中的逐 Stage HF，不能直接相加不同 Division 的已归一化积分。');
  const rows=model.rows.map(r=>({...r,stageScores:r.stageScores.map(s=>({...s})),points:r.dq||r.subminor?null:0,percent:null,place:null}));
  for(const stage of model.stages){const best=Math.max(0,...rows.filter(r=>!r.dq&&!r.subminor).map(r=>r.stageScores.find(s=>s.stage===stage.number)?.hf||0));
   for(const r of rows.filter(r=>!r.dq&&!r.subminor)){const s=r.stageScores.find(s=>s.stage===stage.number);if(s){s.percent=best?s.hf/best*100:0;s.points=round4(s.percent/100*stage.max);r.points+=s.points;}}
  }
  const ranked=rows.filter(r=>!r.dq&&!r.subminor&&r.stageScores.length);ranked.forEach(r=>r.points=round4(r.points));ranked.sort((a,b)=>b.points-a.points);const best=ranked[0]?.points||0;
  ranked.forEach((r,i)=>{r.place=i&&r.points===ranked[i-1].points?ranked[i-1].place:i+1;r.percent=best?r.points/best*100:0;});return {...model,rows};
 }
 return {fromPSC,filtered,round4,overall};
})();
if(typeof module!=='undefined')module.exports=IPSCResults;


// Source: utils/pscZip.js
async function readPscFile(file){
 if(file.size>10*1024*1024)throw Error('文件超过 10 MB，请使用单场比赛导出');
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
 let end=-1;for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(u32(p)===0x06054b50&&p+22+u16(p+20)===bytes.length){end=p;break;}
 if(end<0)throw Error('不是有效的 PSC / ZIP 文件');
 if(u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10)||u16(end+10)>64)throw Error('不支持此压缩包结构');
 const wanted=new Set(['match_def.json','match_scores.json']),output={};let p=u32(end+16),expanded=0;
 for(let i=0;i<u16(end+10);i++){
  if(p+46>bytes.length||u32(p)!==0x02014b50)throw Error('压缩目录损坏');
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),size=u32(p+20),original=u32(p+24),nameLen=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42);
  const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+nameLen));p+=46+nameLen+extra+comment;
  if(!wanted.has(name))continue;
  if(output[name]||flags&1||original>10*1024*1024||offset+30>bytes.length||u32(offset)!==0x04034b50)throw Error('文件加密、过大或结构无效');
  const start=offset+30+u16(offset+26)+u16(offset+28);if(start+size>bytes.length)throw Error('压缩数据不完整');
  const compressed=bytes.slice(start,start+size);let data;
  if(method===0)data=compressed;
  else if(method===8){
   // Safari's isolated extension world can reject Blob.stream() Uint8Array
   // chunks. Feed an owned, exact-length ArrayBuffer to the decoder instead.
   const input=new ReadableStream({start(controller){controller.enqueue(compressed.buffer.slice(compressed.byteOffset,compressed.byteOffset+compressed.byteLength));controller.close();}});
   const reader=input.pipeThrough(new DecompressionStream('deflate-raw')).getReader(),chunks=[];let n=0;
   try{while(true){const chunk=await reader.read();if(chunk.done)break;n+=chunk.value.length;if(n+expanded>10*1024*1024)throw Error('解压后文件过大');chunks.push(chunk.value);}}finally{await reader.cancel().catch(()=>{});}
   data=new Uint8Array(n);let at=0;for(const chunk of chunks){data.set(chunk,at);at+=chunk.length;}
  }else throw Error('不支持此压缩算法');
  expanded+=data.length;if(data.length!==original||expanded>10*1024*1024)throw Error('文件长度校验失败');
  let sum=0xffffffff;for(const byte of data){sum^=byte;for(let b=0;b<8;b++)sum=(sum>>>1)^((sum&1)?0xedb88320:0);}
  if(((sum^0xffffffff)>>>0)!==crc)throw Error('文件校验失败');
  output[name]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
 }
 if(!output['match_def.json']||!output['match_scores.json'])throw Error('缺少 PSC 比赛或成绩 JSON');
 return IPSCResults.fromPSC(output['match_def.json'],output['match_scores.json']);
}
if(typeof module!=='undefined')module.exports=readPscFile;


// Source: utils/directory.js
/* Local rendering of the currently loaded official directory / history. No background profile requests. */
const IPSCDirectory=(()=>{
 const numeric=value=>{const s=String(value??'').replace(/,/g,'').trim();return /^-?\d+(?:\.\d+)?%?$/.test(s)?Number(s.replace('%','')):null;};
 function safeLink(href,base){try{const u=new URL(href,base);if(u.origin!==new URL(base).origin||u.username||u.password)return null;u.pathname=u.pathname.replace(/;jsessionid=[^/;]*/gi,'');if(!/^\/registration\/(?:showMatchHistory|OverallResults)\.jsp$/.test(u.pathname))return null;const key=u.pathname.includes('showMatchHistory')?'memberId':'matchId',id=u.searchParams.get(key);return /^\d+$/.test(id||'')?u.origin+u.pathname+'?'+key+'='+id:null;}catch{return null;}}
 function init(){
 const history=/\/showMatchHistory\.jsp$/i.test(location.pathname),members=/\/MemberList\.jsp$/i.test(location.pathname);if(!history&&!members||document.querySelector('#ipsc-directory'))return false;
 const source=members?document.querySelector('table#members'):[...document.querySelectorAll('table')].find(t=>t.rows[0]?.textContent.includes('Match Date')&&t.rows[0]?.textContent.includes('Stage Points'));if(!source)return false;
 if(typeof replaceDropdownWithNavbar==='function'&&document.querySelector('.navbar')){replaceDropdownWithNavbar();if(typeof removeStylesheets==='function')removeStylesheets(['/registration/style/menubar.css']);}
 const text=n=>n?.textContent.replace(/\s+/g,' ').trim()||'';
 const rows=[...source.rows].slice(1).map((tr,index)=>{const cells=[...tr.cells].map(c=>({text:text(c),url:[...c.querySelectorAll('a[href]')].map(a=>safeLink(a.getAttribute('href'),location.href)).find(Boolean)}));return {cells,index};}).filter(r=>r.cells.length>=(history?8:9));
 const el=(tag,label,cls)=>{const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;};
 const root=el('section',undefined,'id-root');root.id='ipsc-directory';source.before(root);source.hidden=true;
 const heading=el('header'),title=el('h1',history?'个人参赛历史':'会员目录');heading.append(el('small','IPSC ONTARIO'),title);if(history){const member=[...document.querySelectorAll('h2,h3,h4')].find(h=>/^for\s/.test(text(h)));if(member)heading.append(el('p',text(member).replace(/^for\s+/,'')));}heading.append(el('p',history?'查看官方历史成绩，按年份、俱乐部和赛事类型筛选；点击比赛进入成绩报表。':'搜索会员并直接打开参赛历史。仅使用当前页面数据，不批量请求会员档案。'));
 const toggle=el('button','查看原始列表');toggle.type='button';heading.append(toggle);root.append(heading);const body=el('div');root.append(body);toggle.onclick=()=>{source.hidden=!source.hidden;body.hidden=!source.hidden;toggle.textContent=source.hidden?'查看原始列表':'返回新版列表';};
 if(history)for(const h of document.querySelectorAll('h1,h2,h3,h4'))if(!root.contains(h)&&/^(Match Results|for\s|count:)/.test(text(h)))h.hidden=true;
 const facts=el('div',undefined,'id-facts');facts.append(el('strong',String(rows.length)),el('span',history?'条官方成绩记录':'位会员'));if(history){const dates=rows.map(r=>r.cells[0].text).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort();if(dates.length)facts.append(el('span',dates[0]+' → '+dates.at(-1)));}body.append(facts);
 const controls=el('div',undefined,'id-controls'),search=el('input');search.type='search';search.placeholder=history?'搜索比赛 / 俱乐部':'搜索姓名 / Member ID';search.setAttribute('aria-label',search.placeholder);controls.append(search);const filters=[];
 const field=(label,col,derive=x=>x)=>{const wrap=el('label',label),select=el('select');select.setAttribute('aria-label',label);select.append(new Option('全部',''));for(const v of [...new Set(rows.map(r=>derive(r.cells[col].text)).filter(Boolean))].sort())select.append(new Option(v,v));wrap.append(select);controls.append(wrap);filters.push({select,col,derive});select.onchange=()=>{page=1;draw();};};
 if(history){field('年份',0,x=>x.slice(0,4));field('俱乐部',3);field('赛事类型',2);}else{field('会员状态',1);field('地区',4);field('省份',5);}
 const sort=el('select');sort.setAttribute('aria-label','排序');for(const [value,label] of (history?[['date-desc','日期：新到旧'],['date-asc','日期：旧到新'],['percent','百分比：高到低']]:[['name','姓名：A–Z'],['matches','参赛次数：多到少'],['recent','最近参赛']]))sort.append(new Option(label,value));controls.append(sort);const reset=el('button','清除筛选');reset.type='button';reset.onclick=()=>{search.value='';filters.forEach(f=>f.select.value='');sort.selectedIndex=0;page=1;draw();};controls.append(reset);body.append(controls);
 if(history)body.append(el('p','百分比和名次保留官网原值；各赛事的 Division 和参赛阵容可能不同，不把不同比赛积分相加。','id-note'));
 const count=el('p'),wrap=el('div',undefined,'id-table-wrap'),pager=el('nav');count.setAttribute('role','status');pager.className='id-pager';body.append(count,wrap,pager);let page=1;
 const labels=history?['比赛日期','地区','赛事类型','俱乐部','比赛名称','百分比','Stage 积分','名次']:['姓名','会员状态','参赛次数','最近参赛','地区','省份','到期日期','最后更新','Forum ID'];
 function draw(){const terms=search.value.toLowerCase().split(/\s+/).filter(Boolean);let shown=rows.filter(r=>{const id=r.cells.map(c=>c.url?new URL(c.url).searchParams.get('memberId')||'':'').join(' '),haystack=r.cells.map(c=>c.text).join(' ').toLowerCase()+' '+id;return terms.every(t=>haystack.includes(t))&&filters.every(f=>!f.select.value||f.derive(r.cells[f.col].text)===f.select.value);});
 shown.sort((a,b)=>{const col=sort.value==='matches'?2:sort.value==='percent'?5:null;if(col!==null)return (numeric(b.cells[col].text)??-1)-(numeric(a.cells[col].text)??-1)||a.index-b.index;const index=sort.value==='recent'?3:0;const result=a.cells[index].text.localeCompare(b.cells[index].text);return ['date-desc','recent'].includes(sort.value)?-result:result;});const pages=Math.max(1,Math.ceil(shown.length/50));page=Math.min(page,pages);count.textContent='显示 '+shown.length+' / '+rows.length+' · '+page+' / '+pages;wrap.replaceChildren();const table=el('table'),thead=el('thead'),tr=el('tr');labels.forEach(l=>tr.append(el('th',l)));thead.append(tr);table.append(thead);const tbody=el('tbody');for(const r of shown.slice((page-1)*50,page*50)){const tr=el('tr');r.cells.slice(0,labels.length).forEach((c,i)=>{const td=el('td');const url=members&&i===0?r.cells[2]?.url:c.url;if(url){const a=el('a',c.text);a.href=url;td.append(a);if(members&&i===0){const small=el('small','Member ID '+new URL(url).searchParams.get('memberId'));td.append(small);}}else td.textContent=c.text||'—';tr.append(td);});tbody.append(tr);}table.append(tbody);wrap.append(table);if(!shown.length)wrap.append(el('p','没有符合筛选条件的记录。'));pager.replaceChildren();for(const [label,delta] of [['上一页',-1],['下一页',1]]){const b=el('button',label);b.type='button';b.disabled=delta<0?page===1:page===pages;b.onclick=()=>{page+=delta;draw();count.scrollIntoView({block:'center'});};pager.append(b);}}
 search.oninput=()=>{page=1;draw();};sort.onchange=()=>{page=1;draw();};draw();return true;
 }
 return {numeric,safeLink,init};
})();
if(typeof module!=='undefined')module.exports=IPSCDirectory;


// Source: utils/pscDiscovery.js
/* Read-only discovery: use actual links in the matching calendar row, never construct PSC filenames. */
const IPSCPscDiscovery=(()=>{
 function matchId(href,base){if(typeof href!=='string'||!href.trim()||href.trim().startsWith('#'))return null;try{const u=new URL(href,base);if(u.origin!==new URL(base).origin||u.username||u.password)return null;const path=u.pathname.replace(/;jsessionid=[^/;]*/gi,'');const route=path.match(/^\/registration\/(?:register|matchView)\/(\d+)$/);if(route)return route[1];if(/^\/registration\/(?:OverallResults[^/]*|eventview)\.jsp$/i.test(path)){const id=u.searchParams.get('matchId')||u.searchParams.get('match_id');return /^\d+$/.test(id||'')?id:null;}}catch{}return null;}
 function linksForRows(rows,id,base){const found=new Set();for(const hrefs of rows){const ids=new Set(hrefs.map(h=>matchId(h,base)).filter(Boolean));if(ids.size!==1||!ids.has(String(id)))continue;for(const h of hrefs){try{const u=new URL(h,base);if(u.origin===new URL(base).origin&&!u.username&&!u.password&&/\.psc$/i.test(u.pathname))found.add(u.href);}catch{}}}return [...found];}
 let pending;
 function load(){if(!pending)pending=(async()=>{const u=new URL('/registration/Calendar.jsp?calendarScope=past',location.href);const r=await fetch(u,{credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);const html=await r.text(),doc=new DOMParser().parseFromString(html,'text/html');const table=doc.querySelector('#matchesPast');if(!table)throw Error('未发现赛事表，请检查官网登录状态');return {base:u.href,rows:[...table.rows].map(tr=>[...tr.querySelectorAll('a[href]')].filter(a=>a.closest('tr')===tr).map(a=>a.getAttribute('href')))};})();return pending;}
 async function attach(host,id){if(!/^\d+$/.test(id||''))return;const box=document.createElement('section');box.className='ipsc-psc-discovery';const status=document.createElement('span');status.setAttribute('role','status');status.textContent='正在 Past Events 查找 PSC 文件…';box.append(status);host.prepend(box);
 const run=async()=>{status.textContent='正在 Past Events 查找 PSC 文件…';try{const calendar=await load(),links=linksForRows(calendar.rows,id,calendar.base);box.replaceChildren();if(!links.length){status.textContent='Past Events 中未提供这场比赛的 PSC 文件。';box.append(status);}else{status.textContent='已找到官方 PSC 文件，可查看逐 Stage 成绩和多人对比。';box.append(status);links.forEach((url,i)=>{const a=document.createElement('a');a.href=url;a.dataset.pscLabel='查看 PSC 成绩'+(links.length>1?' '+(i+1):'');a.textContent=a.dataset.pscLabel;box.append(a);});}}catch(e){status.textContent='PSC 查找失败：'+e.message;box.replaceChildren(status);const retry=document.createElement('button');retry.type='button';retry.textContent='重试查找 PSC';retry.onclick=()=>{retry.disabled=true;pending=null;run();};box.append(retry);}};await run();
 }
 return {matchId,linksForRows,attach};
})();
if(typeof module!=='undefined')module.exports=IPSCPscDiscovery;


// Source: utils/results.js
function renderResultsExplorer(host, model) {
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 host.className='ir-root';host.replaceChildren();
 const header=el('header'),kicker=el('small','IPSC · RESULTS EXPLORER'),title=el('h1',model.name);header.append(kicker,title,el('p',model.source));host.append(header);
 const note=el('div',undefined,'ir-note');note.append(el('strong','排名以 Division 为单位'),el('p','Class 是等级；Category 是年龄／身份类别。筛选只缩小名单，不改变原 Division 名次。百分比是相对本 Division 领先者的积分，不是命中率。'));host.append(note);
 for(const warning of model.warnings||[])host.append(el('p',warning,'ir-warning'));
 let activeModel=model;
 const controls=el('div',undefined,'ir-controls'),inputs={};
 const ranking=el('select');ranking.setAttribute('aria-label','排名视图');ranking.append(new Option('Division 分组排名','division'),new Option('Overall 全场综合','overall'));ranking.options[1].disabled=!model.stages?.length;const rankingLabel=el('label','排名视图');rankingLabel.append(ranking);controls.append(rankingLabel);ranking.addEventListener('change',()=>{activeModel=ranking.value==='overall'?IPSCResults.overall(model):model;note.querySelector('strong').textContent=ranking.value==='overall'?'Overall 全场综合 · 非官方跨 Division 比较':'排名以 Division 为单位';note.querySelector('p').textContent=ranking.value==='overall'?'每个 Stage 按全场最高 HF 重新归一化，再合计积分。保留选手原 Power Factor，不等同于官方 Division 排名。筛选不会重新计算名次。':'Class 是等级；Category 是年龄／身份类别。筛选不改变原 Division 名次；百分比是相对同 Division 领先者的积分。';draw();});
 if(!model.stages?.length)note.append(el('p','Overall 全场综合需要 PSC 的逐 Stage 数据；请从 Calendar 的“打开成绩”进入。'));
 const select=(key,label,values)=>{const wrap=el('label',label),s=el('select');s.setAttribute('aria-label',label);s.append(new Option('全部',''));for(const value of [...new Set(values)].sort())s.append(new Option(value,value));wrap.append(s);controls.append(wrap);inputs[key]=s;s.addEventListener('change',draw);};
 select('division','Division',model.rows.map(r=>r.division));select('classification','Class',model.rows.map(r=>r.class));select('category','Category',model.rows.flatMap(r=>r.categories));select('status','成绩状态',model.rows.map(r=>r.status));
 const label=el('label','搜索姓名 / Member ID / Squad'),search=el('input');search.type='search';search.placeholder='输入姓名或队友';search.setAttribute('aria-label','搜索选手');label.append(search);controls.append(label);inputs.query=search;search.addEventListener('input',draw);
 const stage=el('select');stage.setAttribute('aria-label','总成绩或 Stage');stage.append(new Option('综合总成绩',''));for(const s of model.stages||[])stage.append(new Option(`Stage ${s.number} · ${s.name}`,String(s.number)));const sl=el('label','报表');sl.append(stage);controls.append(sl);stage.addEventListener('change',draw);
 const reset=el('button','清除筛选');reset.type='button';reset.onclick=()=>{Object.values(inputs).forEach(i=>i.value='');stage.value='';draw();};controls.append(reset);host.append(controls);
 const count=el('p',undefined,'ir-count'),list=el('div',undefined,'ir-list'),detail=el('section',undefined,'ir-detail');
 const dialog=el('dialog',undefined,'ir-dialog'),dialogTitle=el('h2','成绩详情'),close=el('button','关闭'),dialogBar=el('div',undefined,'ir-dialog-bar');
 dialog.setAttribute('aria-label','成绩详情与对比');close.type='button';close.onclick=()=>dialog.close();dialogBar.append(dialogTitle,close);dialog.append(dialogBar,detail);host.append(count,list,dialog);
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 const selected=new Set(),compareBar=el('div',undefined,'ir-compare-bar'),chips=el('div'),compare=el('button','对比选手'),clearCompare=el('button','清空对比');compare.type=clearCompare.type='button';compare.onclick=showComparison;clearCompare.onclick=()=>{selected.clear();draw();};compareBar.append(chips,compare,clearCompare);controls.after(compareBar);
 function openDialog(title){dialogTitle.textContent=title;if(!dialog.open)dialog.showModal();detail.scrollTop=0;}
 function updateSelection(){chips.replaceChildren();for(const id of selected){const r=model.rows.find(r=>r.id===id),b=el('button',r.name+' ×');b.type='button';b.setAttribute('aria-label','移除对比 '+r.name);b.onclick=()=>{selected.delete(id);draw();};chips.append(b);}compare.textContent='对比选手 ('+selected.size+'/6)';compare.disabled=selected.size<2;clearCompare.disabled=!selected.size;for(const c of list.querySelectorAll('input[data-compare]')){c.checked=selected.has(c.dataset.compare);c.disabled=!c.checked&&selected.size>=6;}}
 function showComparison(){
  const rows=activeModel.rows.filter(r=>selected.has(r.id));detail.replaceChildren();if(!model.stages?.length)detail.append(el('p','当前官网表仅有总成绩；逐 Stage 对比需要打开 PSC 文件。'));
  detail.append(el('p',ranking.value==='overall'?'当前使用 Overall 重新归一化积分（非官方跨 Division 比较）。':'当前使用各自 Division 的积分；不同 Division 的 Stage 积分不宜直接比较，可改看 HF、时间，或在主表切换 Overall。'));
  const toolbar=el('div',undefined,'ir-controls'),view=el('select'),metric=el('select');view.setAttribute('aria-label','对比 Stage');view.append(new Option('全部 Stage 总览',''));for(const st of model.stages||[])view.append(new Option('Stage '+st.number+' · '+st.name,String(st.number)));
  metric.setAttribute('aria-label','总览指标');for(const [v,t] of [['points','Stage 积分'],['hf','HF'],['time','时间（秒）'],['net','净分'],['penalty','扣分']])metric.append(new Option(t,v));
  const previous=el('button','上一 Stage'),next=el('button','下一 Stage');previous.type=next.type='button';previous.onclick=()=>{view.selectedIndex=Math.max(0,view.selectedIndex-1);paint();};next.onclick=()=>{view.selectedIndex=Math.min(view.options.length-1,view.selectedIndex+1);paint();};toolbar.append(view,previous,next,metric);detail.append(toolbar);const output=el('div',undefined,'ir-table-wrap');detail.append(output);
  function value(r,sc,key){if(!sc)return '—';if(key==='points'&&(r.dq||r.subminor))return r.dq?'DQ':'不排名';return fmt(sc[key],key==='time'?2:['net','penalty','raw','procedural'].includes(key)?0:4);}
  function paint(){output.replaceChildren();metric.hidden=!!view.value;previous.disabled=view.selectedIndex===0;next.disabled=view.selectedIndex===view.options.length-1;const table=el('table'),head=el('tr');head.append(el('th',view.value?'指标':'Stage'));for(const r of rows)head.append(el('th',r.name+' · '+r.division+' · '+r.pf+' · Class '+r.class));table.append(head);
   const line=(label,values)=>{const tr=el('tr');tr.append(el('th',label));values.forEach(v=>tr.append(el('td',v)));table.append(tr);};
   line('状态',rows.map(r=>r.status));
   if(!view.value){line('综合积分',rows.map(r=>r.dq?'DQ':r.subminor?'不排名':fmt(r.points)));for(const st of model.stages||[])line('Stage '+st.number+' · '+st.name,rows.map(r=>{const sc=r.stageScores.find(s=>s.stage===st.number);return value(r,sc,metric.value)+(sc?.dnf?' · DNF':'');}));}
   else{const scores=rows.map(r=>r.stageScores.find(s=>s.stage===Number(view.value)));line('Stage 状态',scores.map(s=>!s?'缺少成绩':s.dnf?'DNF':'已记录'));line('A / B / C / D / M / NS',scores.map(s=>s?s.hits.join(' / '):'—'));for(const [key,label] of [['raw','原始分'],['penalty','扣分'],['procedural','程序处罚次数'],['net','净分'],['time','时间（秒）'],['hf','HF'],['points','Stage 积分']])line(label,rows.map((r,i)=>value(r,scores[i],key)));}
   output.append(table);
  }view.onchange=metric.onchange=paint;paint();openDialog('多人对比 · '+rows.length+' 位选手');
 }

 const fmt=(n,d=4)=>n==null?'—':Number(n).toFixed(d);
 function showDetail(r){detail.hidden=false;detail.replaceChildren(el('h2',r.name),el('p',`${r.division} · Class ${r.class} · ${r.categories.join(' / ')||'无 Category'} · ${r.pf||'PF 未提供'} · ${r.status}`));
  if(r.chrono?.length){detail.append(el('h3','Chrono · 测速与器材检查（不计 Stage 积分）'));for(const c of r.chrono)detail.append(el('p',c.name+' · 弹重 '+c.weights.join(' / ')+' gr · 弹速 '+c.velocities.join(' / ')+' fps · 器材 '+c.gear+' · 最终 PF '+r.pf));}
  if(r.subminor)detail.append(el('p','Subminor：未达到最低 PF，不参与 Division 或 Overall 排名。命中分仅按申报 PF 展示，供核对记录。'));
  if(!r.stageScores.length)detail.append(el('p','这个官网总成绩页面未提供逐 Stage 原始数据。可通过原网页的 Stage Results 链接查看，或导入 PSC 文件查看命中、时间与积分明细。'));
  else{const wrap=el('div',undefined,'ir-table-wrap'),t=el('table');const h=el('tr');['Stage','A / B / C / D / M / NS','原始分','扣分','程序处罚','状态','净分','秒','HF','Stage 积分'].forEach(v=>h.append(el('th',v)));t.append(h);for(const s of r.stageScores){const tr=el('tr');[`${s.stage} · ${s.name}`,s.hits.join(' / '),s.raw,s.penalty,String(s.procedural||0)+' 次',s.dnf?'DNF':'已记录',s.net,fmt(s.time,2),fmt(s.hf),r.dq?'DQ':r.subminor?'不排名':fmt(s.points)].forEach(v=>tr.append(el('td',String(v))));t.append(tr);}wrap.append(t);detail.append(wrap,el('p','HF = max(0, 原始命中分 − 扣分) ÷ 时间；Stage 积分 = 自己 HF ÷ 对应排名范围的最高 HF × Stage 满分；综合积分 = 各 Stage 积分相加。纸靶 M / NS 列不含钢靶；扣分包含钢靶 Miss。'));
  }
  for(const s of r.stageScores){const annotations=[...(s.procedureDetails||[]).map(p=>(p.warning?'警告，不扣分':'程序处罚')+' ×'+p.count+' · '+p.name),...(s.dnfReasons||[]).map(n=>'DNF · '+n)];if(annotations.length)detail.append(el('p','Stage '+s.stage+'：'+annotations.join('；')));}
  openDialog(r.name+' · 个人成绩');
 }
 function draw(){const options=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));const rows=IPSCResults.filtered(activeModel.rows,options);count.textContent=`显示 ${rows.length} / ${model.rows.length} 位选手 · ${stage.value?'Stage '+stage.value:'综合总成绩'} · 点击姓名查看明细`;list.replaceChildren();
  updateSelection();if(!rows.length){list.append(el('p','没有符合筛选条件的选手。请清除部分筛选条件。'));return;}
  for(const division of (ranking.value==='overall'?['Overall 全场综合']:[...new Set(rows.map(r=>r.division))].sort())){
   const combined=ranking.value==='overall',group=combined?rows:rows.filter(r=>r.division===division),section=el('section',undefined,'ir-group');section.append(el('h2',division));const wrap=el('div',undefined,'ir-table-wrap'),table=el('table'),head=el('tr');['对比',combined?'Overall 名次':'Division 名次','选手 / Division','Class','Category','积分','相对领先者','状态'].forEach(v=>head.append(el('th',v)));table.append(head);
   const score=r=>stage.value?r.stageScores.find(s=>s.stage===Number(stage.value)):r;
   const all=activeModel.rows.filter(r=>(combined||r.division===division)&&!r.dq&&!r.subminor&&score(r)).sort((a,b)=>(score(b).points||0)-(score(a).points||0));
   group.sort((a,b)=>a.dq-b.dq||(score(b)?.points??-1)-(score(a)?.points??-1));
   for(const r of group){const s=score(r),tr=el('tr');const place=stage.value?(r.dq||r.subminor||!s?null:all.findIndex(x=>score(x).points===s.points)+1):r.place;const pick=el('td'),checkbox=el('input');checkbox.type='checkbox';checkbox.dataset.compare=r.id;checkbox.setAttribute('aria-label','对比 '+r.name);checkbox.onchange=()=>{if(checkbox.checked)selected.add(r.id);else selected.delete(r.id);updateSelection();};pick.append(checkbox);tr.append(pick);tr.append(el('td',place==null?'—':String(place)));const name=el('td'),button=el('button',r.name,'ir-name');button.type='button';button.onclick=()=>showDetail(r);name.append(button);if(combined)name.append(el('small',' · '+r.division));tr.append(name,el('td',r.class),el('td',r.categories.join(' / ')||'—'),el('td',fmt(r.dq||r.subminor?null:s?.points)));const pct=el('td');pct.append(el('span',r.dq||r.subminor||s?.percent==null?'—':fmt(s.percent,2)+'%'));if(!r.dq&&!r.subminor&&s?.percent!=null){const bar=el('progress');bar.max=100;bar.value=s.percent;bar.setAttribute('aria-label','相对领先者百分比');pct.append(bar);}tr.append(pct,el('td',r.status));table.append(tr);}wrap.append(table);section.append(wrap);list.append(section);
  }
 updateSelection();}draw();
}
function addPscImporter(container, onModel) {
 const label=document.createElement('label');label.className='ir-import';label.textContent='打开本地 PSC 成绩文件 ';const input=document.createElement('input');input.type='file';input.accept='.psc,.zip';input.setAttribute('aria-label','打开 PSC 文件');const message=document.createElement('span');message.setAttribute('role','status');label.append(input,message);container.append(label);
 input.addEventListener('change',async()=>{if(!input.files[0])return;input.disabled=true;message.textContent='正在本地解析…';try{const model=await readPscFile(input.files[0]);onModel(model);message.textContent='已读取；文件不会上传，也不会保存账号或原始文件。';}catch(e){message.textContent='无法读取：'+e.message;}finally{input.disabled=false;input.value='';}});
}
function initializeModernResults(){
 const table=document.querySelector('table#overall');if(!table||document.querySelector('#ir-official'))return false;
 let division='未提供';const rows=[];
 for(const tr of table.rows){const cells=[...tr.cells],values=cells.map(c=>c.textContent.trim());if(cells.length===1&&cells[0].tagName==='TH'){division=values[0];continue;}if(cells.length<8||!/^\d+$/.test(values[0]))continue;rows.push({id:String(rows.length),name:values[1],division,class:values[5]||'未提供',categories:values[4]?[values[4]]:[],place:Number(values[0]),percent:Number(values[2]),points:Number(values[3].replace(/,/g,'')),memberId:'',squad:'',pf:'',status:'官网成绩',stageScores:[],dq:false});}
 if(!rows.length)return false;
 const model={name:[...document.querySelectorAll('h3,h4')].find(n=>/L[1-5],|Handgun:/.test(n.textContent))?.textContent.trim()||document.title,source:'官网发布成绩 · 原始积分与名次',rows,stages:[],warnings:['官网未提供的 Class 不会猜测；导入 PSC 可查看文件中的 Class 和逐 Stage 明细。DQ 名单与官网导航保留在原页面下方。']};
 const outer=document.createElement('section'),host=document.createElement('div');outer.id='ir-official';const toggle=document.createElement('button');toggle.type='button';toggle.textContent='查看原始成绩表';outer.append(toggle);addPscImporter(outer,m=>renderResultsExplorer(host,m));outer.append(host);table.before(outer);const choices=document.querySelector('#fdivChoices');table.hidden=true;if(choices)choices.hidden=true;toggle.onclick=()=>{table.hidden=!table.hidden;host.hidden=!table.hidden;if(choices)choices.hidden=table.hidden;toggle.textContent=table.hidden?'查看原始成绩表':'返回新版报表';};renderResultsExplorer(host,model);if(typeof IPSCPscDiscovery!=='undefined')IPSCPscDiscovery.attach(outer,new URL(location.href).searchParams.get('matchId'));return true;
}



// Source: utils/pscLinks.js
/* Only user-clicked, same-origin PSC downloads are read. No polling or POST. */
function initializePscLinks(){
 if(document.documentElement.dataset.ipscPscLinks)return;
 document.documentElement.dataset.ipscPscLinks='1';
 const eligible=a=>{try{const u=new URL(a.href,location.href);return u.origin===location.origin&&/\.psc$/i.test(u.pathname)&&!a.hasAttribute('data-psc-original');}catch{return false;}};
 function scan(){for(const a of document.querySelectorAll('a[href]')){if(!eligible(a)||a.dataset.pscOpen)continue;a.dataset.pscOpen='1';a.textContent=a.dataset.pscLabel||'打开成绩';a.title='直接打开 PSC 成绩报表';a.removeAttribute('download');
  const original=document.createElement('a');original.href=a.href;original.textContent=' 下载原文件';original.dataset.pscOriginal='1';original.setAttribute('download','');original.style.fontSize='0.85em';a.after(original);
 }}
 scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
 let busy=false,generation=0;
 document.addEventListener('click',async e=>{const a=e.target.closest('a[data-psc-open]');if(!a||!eligible(a)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;const token=++generation,controller=new AbortController(),returnY=window.scrollY;
  let panel=document.querySelector('#ir-psc-panel');if(!panel){panel=document.createElement('section');panel.id='ir-psc-panel';document.body.prepend(panel);}
  panel.hidden=false;panel.replaceChildren();const close=document.createElement('button');close.type='button';close.textContent=/OverallResults/i.test(location.pathname)?'← 返回官网成绩':'← 返回赛事列表';const restore=()=>{generation++;controller.abort();busy=false;panel.hidden=true;document.body.classList.remove('ipsc-report-open');document.removeEventListener('keydown',escape);window.scrollTo(0,returnY);if(a.isConnected)a.focus({preventScroll:true});};const escape=e=>{if(e.key==='Escape')restore();};close.onclick=restore;document.addEventListener('keydown',escape);document.body.classList.add('ipsc-report-open');close.focus();const status=document.createElement('p');status.setAttribute('role','status');status.textContent='正在读取比赛 PSC…';const host=document.createElement('div');panel.append(close,status,host);panel.scrollIntoView({block:'start'});
  try{const response=await fetch(a.href,{credentials:'same-origin',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});if(!response.ok)throw Error('HTTP '+response.status+'；请确认官网登录状态');
   if(Number(response.headers.get('content-length'))>10485760)throw Error('文件超过 10 MB');
   const reader=response.body.getReader(),chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>10485760)throw Error('文件超过 10 MB');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
   const model=await readPscFile(new Blob(chunks));if(token!==generation)return;renderResultsExplorer(host,model);status.textContent='已打开比赛成绩；未上传文件或提交报名。';
  }catch(error){if(token!==generation)return;status.textContent='打开失败：'+error.message+'。可使用旁边的“下载原文件”后手动导入。';}finally{if(token===generation)busy=false;}
 },true);
}


// Source: utils/calendar.js
/* Read-only calendar UI. Source tables stay intact for the original-view toggle. */
const IPSCCalendar = (() => {
 const months={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
 function dates(title,label){
  const simple=label.match(/([A-Z][a-z]{2})\s+(\d{1,2})/),y=label.match(/\b(\d{4})\b/);const start=(title||'').match(/\d{4}-\d{2}-\d{2}/)?.[0]||(simple&&y&&months[simple[1]]?y[1]+'-'+String(months[simple[1]]).padStart(2,'0')+'-'+simple[2].padStart(2,'0'):'');let end=start;
  const range=label.match(/([A-Z][a-z]{2})\s+(\d{1,2})\s*[-–]\s*(?:([A-Z][a-z]{2})\s+)?(\d{1,2}),?\s*(\d{4})/);
  if(range&&start){const year=Number(range[5]),month=months[range[3]||range[1]];if(month){end=year+'-'+String(month).padStart(2,'0')+'-'+range[4].padStart(2,'0');if(end<start)end=start;}}
  return {start,end};
 }
 function inScope(row,scope,today){if(!row.end)return scope==='unknown';if(scope==='past')return row.end<today;if(scope==='future')return row.end>=today;if(scope==='upcoming'){const until=new Date(today+'T12:00:00Z');until.setUTCDate(until.getUTCDate()+30);return row.end>=today&&row.start<=until.toISOString().slice(0,10);}return true;}
 const safeLink=(href,base)=>{try{const u=new URL(href,base);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 function parse(doc,base){return [...doc.querySelectorAll('#matchesFuture tbody tr,#matchesPast tbody tr')].flatMap((tr,i)=>{
  const c=[...tr.children];if(c.length<5)return [];const text=n=>n?.textContent.replace(/\s+/g,' ').trim()||'';
  const links=[...tr.querySelectorAll('a[href]')].map(a=>({url:safeLink(a.getAttribute('href'),base),text:text(a)})).filter(x=>x.url);
  const nameLink=[...c[3].querySelectorAll('a[href]')].map(a=>safeLink(a.getAttribute('href'),base)).find(Boolean);
  const official=officialMatchLink(nameLink);const date=text(c[0]);const d=dates(c[0].getAttribute('title'),date);
  const psc=links.find(x=>/\.psc(?:\?|$)/i.test(x.url)&&new URL(x.url).origin===new URL(base).origin)?.url;
  const overall=links.find(x=>/\/OverallResults[^/]*\.jsp\?/i.test(x.url))?.url;
  const capacity=text(c[4].querySelector('[title^="Competitors"]'));
  const club=text(c[2]),name=text(c[3]),event=text(c[1]);
  return [{...d,date,event,club,name,url:official?.url||nameLink,matchId:official?.matchId,id:official?.id||[date,event,club,name].join('|'),psc,overall,capacity,registered:tr.classList.contains('registered'),registration:text(c[4]),actions:links.filter(x=>/\/registerForWork\/\d+/.test(x.url)).slice(0,1)}];
 });}
 return {dates,inScope,parse,safeLink};
})();
if(typeof module!=='undefined')module.exports=IPSCCalendar;

async function initializeModernCalendar(){
 if(!document.querySelector('#matchesFuture,#matchesPast')||document.querySelector('#ic-shell'))return;
 captureWatchCalendarLinks();
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const base=location.href;let scope=new URL(base).searchParams.get('calendarScope')||'upcoming';if(!['future','past'].includes(scope))scope='upcoming';
 let records=IPSCCalendar.parse(document,base),watched=[],watchReady=false,busy=false,page=1,only='all';
 const loaded=new Set([scope]);
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
 const link=(text,url)=>{const a=el('a',text);a.href=url;return a;};
 const shell=el('main',undefined,'ic-shell');shell.id='ic-shell';const original=el('div');original.id='ic-original';original.hidden=true;
 const nav=document.querySelector('.navbar');
 for(const node of [...document.body.childNodes])original.append(node);
 document.body.append(shell,original);if(nav)shell.append(nav);
 const header=el('header',undefined,'ic-header'),heading=el('div');heading.append(el('small','IPSC ONTARIO · MATCH CALENDAR'),el('h1','你的赛事与成绩，一目了然。'));
 const clock=el('span');
 const originalButton=button('查看官网原始列表',()=>{original.hidden=!original.hidden;body.hidden=!original.hidden;originalButton.textContent=original.hidden?'查看官网原始列表':'返回新版赛事列表';});header.append(heading,clock,originalButton);shell.append(header);
 const body=el('div',undefined,'ic-body');shell.append(body);
 const tabs=el('nav',undefined,'ic-tabs');tabs.setAttribute('aria-label','赛事时间范围');body.append(tabs);
 const tabsByScope={};for(const [key,title] of [['upcoming','Upcoming · 未来 30 天'],['future','Future · 所有未来赛事'],['past','Past · 历史与成绩']]){const b=button(title,()=>changeScope(key));tabsByScope[key]=b;tabs.append(b);}
 const controls=el('div',undefined,'ic-controls');body.append(controls);
 const field=(label,node)=>{const wrap=el('label',label);node.setAttribute('aria-label',label);wrap.append(node);controls.append(wrap);return node;};
 const search=field('搜索比赛 / 俱乐部 / 地点',el('input'));search.type='search';search.placeholder='比赛名称、城市、Handgun…';
 const club=field('俱乐部 / 地点',el('select')),kind=field('赛事类型',el('select')),year=field('年份',el('select'));
 const filter=field('我的赛事',el('select'));[['all','所有赛事'],['watched','已关注'],['registered','官网标记已报名']].forEach(([v,t])=>filter.append(new Option(t,v)));
 const results=field('成绩文件',el('select'));[['','全部'],['psc','可打开 PSC'],['official','有官网成绩']].forEach(([v,t])=>results.append(new Option(t,v)));
 controls.append(button('清除筛选',()=>{[search,club,kind,year,results].forEach(n=>n.value='');filter.value='all';only='all';page=1;draw();}));
 const status=el('p',undefined,'ic-status');status.setAttribute('role','status');body.append(status);
 const info=el('p','仅使用官网已提供的数据；已报名以官网行标记为准。打开比赛后可核实分组。','ic-hint');body.append(info);
 const list=el('div',undefined,'ic-list'),pager=el('nav',undefined,'ic-pager');body.append(list,pager);
 const error=el('p',undefined,'ic-error');error.setAttribute('role','alert');body.append(error);
 const retry=button('重试读取当前范围',()=>{loaded.delete(scope);changeScope(scope);});retry.hidden=true;body.append(retry);
 function setOptions(select,values){const value=select.value;select.replaceChildren(new Option('全部',''));for(const v of [...new Set(values.filter(Boolean))].sort())select.append(new Option(v,v));select.value=[...select.options].some(o=>o.value===value)?value:'';}
 function options(){setOptions(club,records.map(r=>r.club));setOptions(kind,records.map(r=>r.event));setOptions(year,records.map(r=>r.start.slice(0,4)));}
 function savedFor(row){return watched.find(w=>w.id===row.id||(row.url&&resolveWatchLink(w,records)?.url===row.url)||['date','event','club','name'].every(k=>w[k]===row[k]));}
 async function toggleWatch(row,b){b.disabled=true;const before=watched;try{watched=await readCleanWatchedMatches();const found=savedFor(row);watched=sanitizeWatchedMatches(found?watched.filter(w=>w!==found):[...watched,row]);await chrome.storage.sync.set({watchedMatches:watched});draw();}catch(e){watched=before;error.textContent='关注保存失败：'+e.message;b.disabled=false;}}
 function draw(){
  for(const [key,b] of Object.entries(tabsByScope)){b.setAttribute('aria-pressed',String(scope===key));b.disabled=busy;}
  const terms=search.value.toLowerCase().split(/\s+/).filter(Boolean);only=filter.value;
  let source=records;
  if(only==='watched'){const missing=watched.filter(w=>!records.some(r=>savedFor(r)===w)).map(w=>{const url=resolveWatchLink(w,records)?.url||null;return {...w,...IPSCCalendar.dates('',w.date||''),url,actions:[],registered:false,unresolved:true};});source=[...records,...missing];}
  let rows=source.filter(r=>(r.unresolved&&!r.end&&only==='watched'||IPSCCalendar.inScope(r,scope,today()))&&(!club.value||r.club===club.value)&&(!kind.value||r.event===kind.value)&&(!year.value||r.start.startsWith(year.value))&&(!results.value||(results.value==='psc'?r.psc:r.overall))&&(only!=='watched'||savedFor(r))&&(only!=='registered'||r.registered)&&terms.every(t=>(r.name+' '+r.club+' '+r.event).toLowerCase().includes(t)));
  rows.sort((a,b)=>(scope==='past'?-1:1)*a.start.localeCompare(b.start)||a.name.localeCompare(b.name));
  const pages=Math.max(1,Math.ceil(rows.length/24));page=Math.min(page,pages);status.textContent=(busy?'正在读取官网列表… · ':'')+rows.length+' 场赛事 · '+(scope==='past'?'日期从近到远':'日期从近到远')+' · 第 '+page+' / '+pages+' 页';list.replaceChildren();
  if(!rows.length)list.append(el('div',busy?'正在加载赛事…':'当前条件下没有赛事。可清除筛选或切换时间范围。','ic-empty'));
  let lastMonth='';for(const r of rows.slice((page-1)*24,page*24)){const month=r.start.slice(0,7)||'待核实日期';if(month!==lastMonth){list.append(el('h2',month,'ic-month'));lastMonth=month;}
   const card=el('article',undefined,'ic-card');const date=el('div',undefined,'ic-date');date.append(el('strong',r.start||'待核实'),el('span',r.date));
   const about=el('div',undefined,'ic-about');about.append(r.url?link(r.name,r.url):el('strong',r.name),el('p',r.event+' · '+r.club));if(r.registered)about.append(el('span','已报名','ic-badge'));if(r.unresolved)about.append(el('p','旧关注记录：未在当前官网列表匹配；日期与状态待核实。','ic-hint'));
   const actions=el('div',undefined,'ic-actions');if(scope==='past'||r.psc||r.overall){if(r.psc)actions.append(link('打开成绩',r.psc));if(r.overall)actions.append(link('官网总成绩',r.overall));if(!r.psc&&!r.overall)actions.append(el('span','当前列表未提供成绩文件','ic-hint'));}
   else if(r.capacity)actions.append(el('span','报名人数 '+r.capacity,'ic-badge'));
   if(r.url)actions.append(link(scope==='past'?'比赛资料':'查看比赛 / 分组',r.url));
   for(const a of r.actions||[])actions.append(link('工作人员',a.url));
   const watch=button(savedFor(r)?'★ 已关注':'☆ 关注',()=>toggleWatch(r,watch));watch.disabled=!watchReady;watch.setAttribute('aria-label',(savedFor(r)?'取消关注 ':'关注 ')+r.name);watch.setAttribute('aria-pressed',String(!!savedFor(r)));actions.append(watch);
   card.append(date,about,actions);list.append(card);
  }
  pager.replaceChildren();const prev=button('上一页',()=>{page--;draw();status.scrollIntoView({block:'start'});}),next=button('下一页',()=>{page++;draw();status.scrollIntoView({block:'start'});});prev.disabled=page<=1;next.disabled=page>=pages;pager.append(prev,el('span',page+' / '+pages),next);
 }
 async function changeScope(next){if(busy)return;scope=next;page=1;error.textContent='';retry.hidden=true;if(loaded.has(next)){draw();return;}busy=true;draw();try{
  const u=new URL('/registration/Calendar.jsp',base);if(next!=='upcoming')u.searchParams.set('calendarScope',next);
  const response=await fetch(u,{credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('HTTP '+response.status);
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');if(!doc.querySelector('#matchesFuture,#matchesPast'))throw Error('未发现赛事表，请检查官网登录状态');
  const fresh=IPSCCalendar.parse(doc,u.href);const map=new Map(records.map(r=>[r.id,r]));for(const r of fresh)map.set(r.id,r);records=[...map.values()];loaded.add(next);options();
 }catch(e){error.textContent='读取失败：'+e.message+'。当前显示已读取的数据，可重试或查看官网原始列表。';retry.hidden=false;}finally{busy=false;draw();}}
 for(const n of [search,club,kind,year,filter,results])n.addEventListener(n===search?'input':'change',()=>{page=1;draw();});
 options();draw();try{watched=await readCleanWatchedMatches();watchReady=true;draw();}catch{error.textContent='无法读取扩展关注列表；赛事浏览仍可使用。';}
}


// Source: utils/ranking.js
function initializeModernRanking(){
 const source=document.querySelector('table#rankings'),matches=document.querySelector('table#matches');if(!source||document.querySelector('#ipsc-ranking'))return false;
 const clean=n=>n?.textContent.replace(/\s+/g,' ').trim()||'',el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const headers=[...source.rows[0].cells],events=matches?[...matches.rows].map((r,i)=>({number:clean(r.cells[0]),date:clean(r.cells[1]),name:clean(r.cells[2]),club:clean(r.cells[3]),header:headers[i+4]})):[];
 const rows=[...source.rows].slice(1).filter(r=>r.cells.length>=4&&clean(r.cells[2])).map(r=>{const a=r.cells[2].querySelector('a[href]');let href;try{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&u.pathname==='/registration/showMatchHistory.jsp'&&/^\d+$/.test(u.searchParams.get('memberId')||''))href=u.href;}catch{}return {rank:clean(r.cells[0]),division:clean(r.cells[1]),name:clean(r.cells[2]),points:clean(r.cells[3]),scores:events.map((_,i)=>clean(r.cells[i+4])),href};});
 const root=el('main',undefined,'id-root');root.id='ipsc-ranking';const original=el('div');original.id='ipsc-ranking-original';
 const nav=document.querySelector('#ipsc-navigation'),utility=document.querySelector('#ipsc-utility');if(nav)document.body.prepend(nav);for(const n of [...document.body.childNodes])if(n!==nav&&n!==utility&&!['SCRIPT','STYLE','LINK'].includes(n.nodeName))original.append(n);original.hidden=true;document.body.append(root,original);
 const heading=el('header');heading.append(el('small','IPSC ONTARIO · RANKING'),el('h1','官方排名'),el('p','保留官网发布的 Division 名次和积分。筛选不会重新计算排名。'));const toggle=el('button','查看原始列表');toggle.type='button';heading.append(toggle);root.append(heading);const body=el('div');root.append(body);toggle.onclick=()=>{original.hidden=!original.hidden;body.hidden=!original.hidden;toggle.textContent=original.hidden?'查看原始列表':'返回新版列表';};
 const rules=el('details');rules.className='ik-rules';rules.append(el('summary','官网排名说明'));for(const div of original.querySelectorAll('div')){if(div.querySelector('div,table,header,nav,script')||div.closest('header'))continue;const text=clean(div);if(text.length>70)rules.append(el('p',text));}rules.append(el('p','说明中的年份保留官网原文；本扩展不推断新规则，也不重新计算选拔资格。','id-note'));body.append(rules);
 const controls=el('div',undefined,'id-controls'),search=el('input');search.type='search';search.placeholder='搜索姓名';search.setAttribute('aria-label','搜索姓名');controls.append(search);const division=el('select');division.setAttribute('aria-label','Division');division.append(new Option('全部',''));[...new Set(rows.map(r=>r.division))].sort().forEach(d=>division.append(new Option(d,d)));controls.append(division);const event=el('select');event.setAttribute('aria-label','排名赛事');event.append(new Option('所有计入赛事',''));events.forEach((m,i)=>event.append(new Option(m.number+' · '+m.date+' · '+m.club,String(i))));controls.append(event);const clear=el('button','清除筛选');clear.type='button';controls.append(clear);body.append(controls);const count=el('p');count.setAttribute('role','status');body.append(count);const wrap=el('div',undefined,'id-table-wrap'),pager=el('nav',undefined,'id-pager');body.append(wrap,pager);let page=1;
 const legend=el('details',undefined,'ik-events');legend.append(el('summary','计入排名的比赛'));for(const m of events){const p=el('p'),a=m.header?.querySelector('a[href]');let url;try{const u=new URL(a?.getAttribute('href'),location.href);if(/^https?:$/.test(u.protocol)&&!u.username&&!u.password)url=u.href;}catch{}const label=m.number+' · '+m.date+' · '+m.name+' · '+m.club;if(url){const link=el('a',label);link.href=url;p.append(link);}else p.textContent=label;legend.append(p);}body.append(legend);
 function draw(){const terms=search.value.toLowerCase().split(/\s+/).filter(Boolean),filtered=rows.filter(r=>(!division.value||r.division===division.value)&&terms.every(t=>r.name.toLowerCase().includes(t)));const pages=Math.max(1,Math.ceil(filtered.length/50));page=Math.min(page,pages);count.textContent='显示 '+filtered.length+' / '+rows.length+' · '+page+' / '+pages;const table=el('table'),head=el('tr'),columns=event.value===''?events.map((m,i)=>i):[Number(event.value)];['名次','Division','姓名','积分',...columns.map(i=>events[i].number+' · '+events[i].date+' · '+events[i].club)].forEach(label=>head.append(el('th',label)));const thead=el('thead');thead.append(head);table.append(thead);const tbody=el('tbody');for(const r of filtered.slice((page-1)*50,page*50)){const tr=el('tr');tr.append(el('td',r.rank||'—'),el('td',r.division));const name=el('td');if(r.href){const a=el('a',r.name);a.href=r.href;name.append(a);}else name.textContent=r.name;tr.append(name,el('td',r.points||'—'));columns.forEach(i=>tr.append(el('td',r.scores[i]||'—')));tbody.append(tr);}table.append(tbody);wrap.replaceChildren(table);if(!filtered.length)wrap.append(el('p','没有符合筛选条件的记录。'));pager.replaceChildren();for(const [label,delta]of[['上一页',-1],['下一页',1]]){const b=el('button',label);b.type='button';b.disabled=delta<0?page===1:page===pages;b.onclick=()=>{page+=delta;draw();count.scrollIntoView({block:'center'});};pager.append(b);}}
 search.oninput=()=>{page=1;draw();};division.onchange=()=>{page=1;draw();};event.onchange=draw;clear.onclick=()=>{search.value=division.value=event.value='';page=1;draw();};draw();return true;
}


// Source: utils/ui.js
/* Presentation-only translations: source forms, stored values and result models stay intact. */
const IPSCUI = (() => {
 const entries = `
可提前预选 Squad；进入报名页后核对并套用，仍需手动点击 Register。|Preselect a squad now. It will be checked on the signup page; click Register yourself.
已清除分组预选，当前表单保持不变。|Squad preference cleared. The current form is unchanged.
分组预选保存失败，请重试。|Could not save squad preference. Please retry.
进入报名页后核对并套用，仍需手动点击 Register。|It will be checked on the signup page; click Register yourself.
预选分组已满、已移除或不可选，请重新选择 Squad；未自动提交。|Preferred squad is full, removed or unavailable. Choose a squad manually. Nothing was submitted.
请核对资料后手动点击 Register。|Review your details and click Register yourself.
无法读取分组预选，请手动选择 Squad。|Could not load squad preference. Choose a squad manually.
已套用预选分组：|Preferred squad selected: 
已预选这个 Squad|Preferred squad
预选这个 Squad|Preselect this squad
已预选：|Preferred squad: 
清除预选|Clear squad preference
官方排名|Official rankings
保留官网发布的 Division 名次和积分。筛选不会重新计算排名。|Official Division ranks and points are preserved. Filters do not recalculate standings.
官网排名说明|Official ranking information
说明中的年份保留官网原文；本扩展不推断新规则，也不重新计算选拔资格。|Years in the official explanation are retained as published. This extension does not infer updated rules or recalculate selection eligibility.
搜索姓名|Search name
排名赛事|Ranking match
所有计入赛事|All qualifying matches
计入排名的比赛|Qualifying matches

个人参赛历史|Match history
会员目录|Member directory
查看官方历史成绩，按年份、俱乐部和赛事类型筛选；点击比赛进入成绩报表。|Browse official history by year, club and event type. Open a match to view results.
搜索会员并直接打开参赛历史。仅使用当前页面数据，不批量请求会员档案。|Find a member and open their match history. Uses this page only; no bulk profile requests.
查看原始列表|View original list
返回新版列表|Back to enhanced list
条官方成绩记录|official result entries
位会员|members
搜索比赛 / 俱乐部|Search match / club
搜索姓名 / Member ID|Search name / Member ID
会员状态|Membership status
地区|Region
省份|Province
排序|Sort
日期：新到旧|Date: newest first
日期：旧到新|Date: oldest first
百分比：高到低|Percentage: highest first
姓名：A–Z|Name: A–Z
参赛次数：多到少|Match count: highest first
最近参赛|Last match
百分比和名次保留官网原值；各赛事的 Division 和参赛阵容可能不同，不把不同比赛积分相加。|Percentages and places retain official values. Divisions and fields may differ between matches; points are not added across matches.
比赛日期|Match date
比赛名称|Match name
百分比|Percent
名次|Place
姓名|Name
参赛次数|Matches
到期日期|Expiration
最后更新|Last updated
俱乐部|Club
没有符合筛选条件的记录。|No matching records.
正在 Past Events 查找 PSC 文件…|Looking for a PSC file in Past Events…
Past Events 中未提供这场比赛的 PSC 文件。|No PSC file is listed for this match in Past Events.
已找到官方 PSC 文件，可查看逐 Stage 成绩和多人对比。|Official PSC file found. Explore Stage scores and compare competitors.
查看 PSC 成绩|View PSC scores
PSC 查找失败：|PSC lookup failed: 
重试查找 PSC|Retry PSC lookup
← 返回官网成绩|← Back to official results

Chrono 是测速／器材检查站，不计入 Stage 满分。PF 采用导出文件中的最终等级。|Chrono is an equipment check, not a scoring Stage. PF uses the final exported classification.
条成绩未匹配有效参赛者（可能已删除），未纳入排名。|scores had no active competitor (possibly deleted) and were excluded.
文件中有未经批准的成绩条目，请以正式发布结果为准。|Some scores are unapproved. Refer to the official published results.
本地推算 · 非官方排名|Locally calculated · Unofficial rankings
无成绩|No scores
未完整|Incomplete
含 DNF|Includes DNF
该比赛不支持已保存的 |This match does not support the saved 
 选项；已保留原表单，请手动选择。| option. Original form retained; choose manually.
文件缺少比赛定义或成绩数据|Missing match definition or score data
此版本只支持 Comstock 算分；该文件包含其他计分方式，未猜测计算。|Only Comstock is supported. This file uses another scoring method; no calculation was attempted.
无法确定 Stage 满分|Cannot determine Stage maximum points
测速站存在重复记录|Duplicate Chrono records
同一选手同一 Stage 有多条当前成绩，无法确定有效记录|Multiple current scores for one competitor and Stage; cannot determine the valid record
不支持的 Power Factor：|Unsupported Power Factor: 
命中编码与导出原始分不一致，停止推算，避免显示错误成绩|Encoded hits do not match exported raw points; calculation stopped
文件包含尚未核对的额外处罚/奖励字段，未推算总成绩|Unverified extra penalty or bonus fields; totals not calculated
程序罚分次数无效|Invalid procedural penalty count
无法识别程序处罚明细|Unrecognized procedural penalty details
程序罚分总数与明细不一致|Procedural total does not match its details
成绩时间无效|Invalid score time
导入比赛|Imported match
Overall 需要 PSC 中的逐 Stage HF，不能直接相加不同 Division 的已归一化积分。|Overall requires Stage HF data from PSC; normalized Division points cannot simply be added together.
文件超过 10 MB，请使用单场比赛导出|File exceeds 10 MB. Use a single-match export.
文件超过 10 MB|File exceeds 10 MB
不是有效的 PSC / ZIP 文件|Not a valid PSC / ZIP file
不支持此压缩包结构|Unsupported archive structure
压缩目录损坏|Damaged archive directory
文件加密、过大或结构无效|Archive is encrypted, too large or invalid
压缩数据不完整|Incomplete compressed data
解压后文件过大|Expanded file is too large
不支持此压缩算法|Unsupported compression algorithm
文件长度校验失败|File length check failed
文件校验失败|File checksum failed
缺少 PSC 比赛或成绩 JSON|Missing PSC match or score JSON
；请确认官网登录状态|; check your official-site login
。可使用旁边的“下载原文件”后手动导入。|. Use Download original file, then import it manually.
。当前显示已读取的数据，可重试或查看官网原始列表。|. Previously loaded data is retained. Retry or view the original calendar.

选择时段，和队友一起参赛。|Choose a time. Shoot with your squad.
浏览分组，找到你的队友。|Browse squads and find your teammates.
你的赛事与成绩，一目了然。|Your matches and results at a glance.
把比赛成绩读清楚。|Explore your match results.
选择 .psc 导出文件，浏览综合成绩、各 Stage、Division、Class 和 Category。|Open a .psc export to explore totals, Stages, Divisions, Classes and Categories.
全部解析在本机完成。此页面不会向官网发请求，也不会上传文件。|Files are processed locally. This page does not contact the official site or upload files.
官网当前未提供可提交的报名表。你仍可查看分组、名额和名单，或搜索队友。|Registration is not available on this page. Browse squads, spaces and rosters, or search for teammates.
Stage 与弹数读取官网字段；0 表示官网填写为 0。报名人数来自官网 Division 统计，不代表实际到场人数。|Stage and round counts use official fields; 0 is the published value. Registration totals come from the official Division table, not actual attendance.
名单默认展开，可直接 Ctrl+F。日期、空位或姓名筛选会缩小查找范围；“显示全部名单”可清除筛选。|Rosters start expanded for Ctrl+F. Filters limit the search scope; Show all names clears them.
没有匹配分组。试试姓氏或名字，或取消“仅看有空位”。|No matching squads. Try a name or turn off Available spaces only.
Class 和 Category 可能交叉，不能相加作为总人数。|Class and Category may overlap; do not add them together for a total.
名额以本次官网页面为准。提交结果由官网显示。|Spaces reflect this official page snapshot. The official site confirms submissions.
官网赛事说明、联系人和统计|Official announcements, contacts and statistics
查看 Class / Category 人数统计|View Class / Category counts
显示全部名单 · Ctrl+F|Show all names · Ctrl+F
输入姓名、Squad 或时间…|Name, squad or time…
搜索分组或队友|Search squads or teammates
找分组或队友|Find a squad or teammate
日期 / 星期|Date / weekday
全部日期 / 星期|All dates / weekdays
筛选日期|Filter by date
仅看有空位|Available spaces only
赛事概况|Match overview
Stage 数|Stage count
官网报名人数|Official registrations
人数|Count
合计|Total
枪种 / Discipline|Discipline
以官网为准|As published by the official site
候补转正截止|Waitlist promotion cutoff
查看原始页面|View original page
查看比赛成绩|View match results
切换原版表单|Show original form
返回新版界面|Back to modern view
当前登录会员|Signed-in member
重新加载官网页面|Reload official page
重新加载官网名额|Reload official availability
全部展开|Expand all
全部收起|Collapse all
紧凑名单：开|Compact rosters: On
紧凑名单：关|Compact rosters: Off
当前选择|Current selection
请选择一个 Squad|Select a squad
已满 · 可查看候补选项|Full · Check waitlist options
点击左侧卡片选择时段|Select a time using a squad card
队友匹配已高亮|Matching teammates highlighted
已满 · 候补|Full · Waitlist
你已在这个 Squad 报名|You are registered in this squad
你在这个 Squad 的候补名单|You are waitlisted for this squad
暂无名单|No roster available
选择这个时段|Select this time
报名资料|Your registration
候补选项|Waitlist options
撤回报名 / 候补|Withdraw registration / waitlist
日期待公布|Date to be announced
保存为报名偏好|Save preferences
套用偏好|Apply preferences
清除|Clear
偏好仅保存在本机，按会员区分；不包含比赛或 Squad。|Preferences are stored locally per member; match and squad are excluded.
加载 Chrome 扩展后可保存报名偏好。|Load the Chrome extension to save preferences.
还没有保存偏好。先选择组别，再保存。|No saved preferences. Choose your division, then save.
偏好存储未成功，请重试。|Could not save preferences. Please retry.
请先完整选择枪种、Division 和 Power Factor。|Select Discipline, Division and Power Factor first.
偏好已保存，下次打开比赛自动套用。|Preferences saved and will apply to the next match.
已清除报名偏好，当前表单保持不变。|Preferences cleared. Current form values are unchanged.
设置一次，保存后下次比赛自动套用。|Save your choices once to reuse them at the next match.
已套用：|Applied: 
排名以 Division 为单位|Rankings are within each Division
Class 是等级；Category 是年龄／身份类别。筛选只缩小名单，不改变原 Division 名次。百分比是相对本 Division 领先者的积分，不是命中率。|Class is classification; Category is an age or eligibility group. Filters preserve Division ranks. Percent is relative to the Division leader, not hit accuracy.
Class 是等级；Category 是年龄／身份类别。筛选不改变原 Division 名次；百分比是相对同 Division 领先者的积分。|Class is classification; Category is an age or eligibility group. Filters preserve Division ranks; percentages are relative to the Division leader.
每个 Stage 按全场最高 HF 重新归一化，再合计积分。保留选手原 Power Factor，不等同于官方 Division 排名。筛选不会重新计算名次。|Each Stage is normalized to the highest HF across the match, then summed. Original Power Factors are retained. This is not official Division ranking; filters preserve ranks.
Overall 全场综合需要 PSC 的逐 Stage 数据；请从 Calendar 的“打开成绩”进入。|Overall requires Stage data from a PSC file. Use Open results in the Calendar.
当前使用各自 Division 的积分；不同 Division 的 Stage 积分不宜直接比较，可改看 HF、时间，或在主表切换 Overall。|Points use each competitor's Division. For cross-Division comparisons, use HF or time, or switch the main report to Overall.
当前使用 Overall 重新归一化积分（非官方跨 Division 比较）。|Using recalculated Overall points (unofficial cross-Division comparison).
当前官网表仅有总成绩；逐 Stage 对比需要打开 PSC 文件。|This official table contains totals only. Open a PSC file for Stage comparisons.
Subminor：未达到最低 PF，不参与 Division 或 Overall 排名。命中分仅按申报 PF 展示，供核对记录。|Subminor: below minimum PF and excluded from Division and Overall rankings. Hit points use declared PF for record review only.
这个官网总成绩页面未提供逐 Stage 原始数据。可通过原网页的 Stage Results 链接查看，或导入 PSC 文件查看命中、时间与积分明细。|This official totals page has no raw Stage data. Use its Stage Results link or open a PSC file for hits, time and points.
HF = max(0, 原始命中分 − 扣分) ÷ 时间；Stage 积分 = 自己 HF ÷ 对应排名范围的最高 HF × Stage 满分；综合积分 = 各 Stage 积分相加。纸靶 M / NS 列不含钢靶；扣分包含钢靶 Miss。|HF = max(0, raw points − penalties) / time. Stage points = your HF / best HF in the ranking scope × Stage maximum. Total points sum the Stages. Paper M / NS excludes steel; penalties include steel misses.
官网未提供的 Class 不会猜测；导入 PSC 可查看文件中的 Class 和逐 Stage 明细。DQ 名单与官网导航保留在原页面下方。|Missing Class is not inferred. Open a PSC file for Class and Stage details. Official DQ lists and navigation remain below.
没有符合筛选条件的选手。请清除部分筛选条件。|No matching competitors. Clear some filters.
部分选手没有完整成绩；排名为当前文件快照。|Some competitors have incomplete scores; rankings reflect this file snapshot.
排名视图|Ranking view
Division 分组排名|Division rankings
Overall 全场综合 · 非官方跨 Division 比较|Overall · Unofficial cross-Division comparison
Overall 全场综合|Overall
成绩状态|Score status
搜索姓名 / Member ID / Squad|Search name / Member ID / Squad
输入姓名或队友|Competitor or teammate name
搜索选手|Search competitors
总成绩或 Stage|Totals or Stage
综合总成绩|Match totals
清除筛选|Reset filters
成绩详情与对比|Result details and comparison
成绩详情|Result details
关闭|Close
对比选手|Compare competitors
清空对比|Clear comparison
移除对比|Remove from comparison
对比 Stage|Comparison Stage
全部 Stage 总览|All Stages overview
总览指标|Overview metric
Stage 积分|Stage points
时间（秒）|Time (seconds)
净分|Net points
扣分|Penalties
上一 Stage|Previous Stage
下一 Stage|Next Stage
不排名|Unranked
指标|Metric
综合积分|Total points
Stage 状态|Stage status
缺少成绩|Missing score
已记录|Recorded
原始分|Raw points
程序处罚次数|Procedural count
多人对比|Compare competitors
无 Category|No Category
PF 未提供|PF not provided
Chrono · 测速与器材检查（不计 Stage 积分）|Chrono · Equipment checks (not scored)
程序处罚|Procedurals
警告，不扣分|Warning, no deduction
个人成绩|Personal results
Overall 名次|Overall rank
Division 名次|Division rank
选手 / Division|Competitor / Division
相对领先者百分比|Percentage of leader
相对领先者|Relative to leader
打开本地 PSC 成绩文件|Open a local PSC results file
打开 PSC 文件|Open PSC file
正在本地解析…|Processing locally…
已读取；文件不会上传，也不会保存账号或原始文件。|Loaded locally. No file upload or account/raw-file storage.
官网发布成绩 · 原始积分与名次|Official published results · Original points and ranks
官网成绩|Official results
查看原始成绩表|View original results
返回新版报表|Back to results explorer
查看官网原始列表|View original calendar
返回新版赛事列表|Back to match calendar
赛事时间范围|Match date range
Upcoming · 未来 30 天|Upcoming · Next 30 days
Future · 所有未来赛事|Future · All upcoming matches
Past · 历史与成绩|Past · History and results
搜索比赛 / 俱乐部 / 地点|Search match / club / location
比赛名称、城市、Handgun…|Match name, city, Handgun…
俱乐部 / 地点|Club / location
赛事类型|Event type
年份|Year
我的赛事|My matches
所有赛事|All matches
已关注|Watched
官网标记已报名|Registered on official calendar
成绩文件|Result files
可打开 PSC|PSC available
有官网成绩|Official results available
仅使用官网已提供的数据；已报名以官网行标记为准。打开比赛后可核实分组。|Uses official data only. Registered status follows the official row marker. Open a match to confirm squads.
重试读取当前范围|Retry this date range
正在读取官网列表…|Loading official calendar…
日期从近到远|Sorted by date
正在加载赛事…|Loading matches…
当前条件下没有赛事。可清除筛选或切换时间范围。|No matching events. Clear filters or change the date range.
待核实日期|Date unconfirmed
待核实|Unconfirmed
旧关注记录：未在当前官网列表匹配；日期与状态待核实。|Legacy watch: no match in the current calendar. Date and status are unconfirmed.
打开成绩|Open results
官网总成绩|Official totals
当前列表未提供成绩文件|No result file listed
报名人数|Registrations
比赛资料|Match details
查看比赛 / 分组|View match / squads
工作人员|Match staff
取消关注|Unwatch
关注|Watch
上一页|Previous page
下一页|Next page
未发现赛事表，请检查官网登录状态|Calendar table not found. Check your official-site login.
无法读取扩展关注列表；赛事浏览仍可使用。|Could not load watches. You can still browse matches.
直接打开 PSC 成绩报表|Open PSC results directly
下载原文件|Download original file
← 返回赛事列表|← Back to matches
正在读取比赛 PSC…|Loading match PSC…
已打开比赛成绩；未上传文件或提交报名。|Results opened. No upload or registration submitted.
已保存比赛|Saved matches
保存当前报表到本机|Save report locally
本机成绩库|Local results library
选择已保存的比赛|Choose a saved match
安装扩展后可保存报表；离线预览仍可打开文件。|Install the extension to save reports. Offline previews can still open files.
已保存到此扩展的本机存储；未上传 Google 或官网。|Saved to extension storage on this device. Nothing uploaded to Google or the official site.
读取本机成绩库失败：|Could not read local library: 
关注保存失败：|Could not save watch: 
无法读取：|Could not read: 
读取失败：|Read failed: 
保存失败：|Save failed: 
打开失败：|Could not open: 
未提供|Not provided
已报名|Registered
候补|Waitlist
全部|All
报表|Report
对比|Compare
状态|Status
积分|Points
周日|Sun
周一|Mon
周二|Tue
周三|Wed
周四|Thu
周五|Fri
周六|Sat
`;
 const pairs=entries.trim().split('\n').filter(l=>l.includes('|')).map(l=>l.split('|')).sort((a,b)=>b[0].length-a[0].length);
 let language='en';const originals=new WeakMap();
 function translate(text){if(language==='zh')return text;let result=text;for(const [zh,en] of pairs)result=result.split(zh).join(en);
 return result.replace(/显示 (\d+) \/ (\d+) 个分组/g,'Showing $1 / $2 squads').replace(/显示 (\d+) \/ (\d+) 位选手/g,'Showing $1 / $2 competitors').replace(/(\d+) 个空位/g,'$1 spaces available').replace(/剩余 (\d+) 个名额/g,'$1 spaces remaining').replace(/参赛者 (\d+)/g,'Competitors $1').replace(/(\d+) 位选手/g,'$1 competitors').replace(/(\d+) 场赛事/g,'$1 matches').replace(/第 (\d+) \/ (\d+) 页/g,'Page $1 / $2').replace(/点击姓名查看明细/g,'Click a name for details').replace(/ · 弹重 /g,' · Bullet weight ').replace(/ · 弹速 /g,' · Velocity ').replace(/ · 器材 /g,' · Equipment ').replace(/ · 最终 PF /g,' · Final PF ').replace(/(\d+) 次/g,'$1 times').replace(/^秒$/,'Seconds').replace(/^我$/,'Me').replace(/^显示 (\d+) \/ (\d+) · /,'Showing $1 / $2 · ');}
 const scope='#ipsc-ranking,#ipsc-directory,.ipsc-psc-discovery,#ipsc-signup,#ic-shell,.ir-root,#importer,#ir-official>button,#ir-psc-panel>button,#ir-psc-panel>p,a[data-psc-open],a[data-psc-original]';
 const excluded='.is-legacy,.is-official-info,.navbar,.is-fields select,.is-wait-fields select,script,style,textarea';
 function process(root){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement?.closest(excluded))continue;const old=originals.get(n);if(old&&n.nodeValue===old.output&&old.language===language)continue;const source=old&&n.nodeValue===old.output?old.source:n.nodeValue,output=translate(source);originals.set(n,{source,output,language});if(n.nodeValue!==output)n.nodeValue=output;}
 for(const node of [root,...root.querySelectorAll('[aria-label],[placeholder],[title]')]){if(node.closest(excluded))continue;for(const attr of ['aria-label','placeholder','title']){if(!node.hasAttribute(attr))continue;const key=attr+'Original',outKey=attr+'Output';let state=originals.get(node)||{};const value=node.getAttribute(attr),source=value===state[outKey]?state[key]:value,output=translate(source);state[key]=source;state[outKey]=output;originals.set(node,state);if(value!==output)node.setAttribute(attr,output);}}}
 function refresh(){document.querySelectorAll(scope).forEach(root=>{root.lang=language==='zh'?'zh-CN':'en';process(root);});}
 async function init(){try{language=(await chrome.storage.local.get('ipscLanguage')).ipscLanguage==='zh'?'zh':'en';}catch{}
 if(typeof readCleanWatchedMatches==='function'&&!document.querySelector('#matchesFuture,#matchesPast'))readCleanWatchedMatches().catch(error=>console.warn('Watchlist cleanup could not be saved; retry on the Calendar page.'));
 const bar=document.createElement('div');bar.id='ipsc-utility';bar.innerHTML='<time aria-label="Toronto time"></time><label>Language <select aria-label="Language"><option value="en">English</option><option value="zh">中文</option></select></label><span role="status"></span>';document.body.prepend(bar);const select=bar.querySelector('select');select.value=language;
 const style=document.createElement('style');style.textContent='#ipsc-utility{display:flex!important;position:sticky;top:0;z-index:50;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:18px;width:100%!important;padding:10px 22px;box-sizing:border-box;background:#183f35;color:white;font:14px system-ui}#ipsc-utility time{font-variant-numeric:tabular-nums}#ipsc-utility select{margin-left:8px;padding:5px;color:#173e32;background:white;border-radius:5px}#ipsc-utility label{margin:0}body.ipsc-report-open>#ipsc-utility{display:flex!important}';document.head.append(style);
 const tick=()=>{if(bar.parentElement!==document.body||document.body.firstElementChild!==bar)document.body.prepend(bar);bar.querySelector('time').textContent=new Intl.DateTimeFormat(language==='zh'?'zh-CN':'en-CA',{timeZone:'America/Toronto',year:'numeric',month:'short',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())+' · Toronto';};tick();setInterval(tick,1000);
 select.onchange=async()=>{language=select.value;refresh();tick();try{await chrome.storage.local.set({ipscLanguage:language});bar.querySelector('span').textContent='';}catch{bar.querySelector('span').textContent=language==='zh'?'语言仅在当前页面生效':'Language applies to this page only';}};
 if(typeof installSignupSettings==='function')installSignupSettings(bar);
 let queued=false;new MutationObserver(records=>{if(records.every(r=>bar.contains(r.target)))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;refresh();});}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});refresh();
 }
 if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0),{once:true});else setTimeout(init,0);}
 return {translate};
})();
if(typeof module!=='undefined')module.exports=IPSCUI;


function mountLocalLibrary(){
const libraryHost=document.querySelector('#importer'),reportHost=document.querySelector('#report');
let currentReport=null;
const library=document.createElement('div');library.className='ir-import';
const saved=document.createElement('select');saved.setAttribute('aria-label','已保存比赛');
const save=document.createElement('button');save.type='button';save.textContent='保存当前报表到本机';save.disabled=true;
const message=document.createElement('span');message.setAttribute('role','status');
library.append('本机成绩库 ',saved,save,message);libraryHost.append(library);
const storage=typeof chrome!=='undefined'&&chrome.storage?.local;
const key='ipscResultsLibraryV1';
async function refreshLibrary(){
 saved.replaceChildren(new Option('选择已保存的比赛',''));
 if(!storage){message.textContent='安装扩展后可保存报表；离线预览仍可打开文件。';return;}
 try{const data=(await storage.get(key))[key]||[];for(const item of data)saved.append(new Option(item.name+' · '+new Date(item.savedAt).toLocaleDateString(),item.id));}
 catch(e){message.textContent='读取本机成绩库失败：'+e.message;}
}
function show(model){currentReport=model;renderResultsExplorer(reportHost,model);save.disabled=!storage;}
addPscImporter(libraryHost,show);
save.onclick=async()=>{if(!storage||!currentReport)return;save.disabled=true;try{
 const data=(await storage.get(key))[key]||[];const item={...currentReport,id:currentReport.id||crypto.randomUUID(),savedAt:new Date().toISOString()};
 const index=data.findIndex(x=>x.id===item.id);if(index>=0)data[index]=item;else data.push(item);
 await storage.set({[key]:data});currentReport=item;await refreshLibrary();saved.value=item.id;message.textContent='已保存到此扩展的本机存储；未上传 Google 或官网。';
 }catch(e){message.textContent='保存失败：'+e.message;}finally{save.disabled=false;}};
saved.onchange=async()=>{if(!saved.value||!storage)return;try{const item=((await storage.get(key))[key]||[]).find(x=>x.id===saved.value);if(item)show(item);}catch(e){message.textContent='打开失败：'+e.message;}};
refreshLibrary();

}
function removeStylesheets(urls) {
  for (const url of urls) for (const link of document.querySelectorAll('link[rel="stylesheet"]')) if (link.getAttribute('href')?.includes(url)) link.remove();
}
initializeSharedShell();
initializePscLinks();
if (!initializeModernRanking() && !IPSCDirectory.init() && !initializeModernResults()) {
  if (/^\/registration\/(register|matchView)\/\d+/.test(location.pathname)) initializeModernSignup();
  else if (document.querySelector('#matchesFuture,#matchesPast')) {
    removeStylesheets(['/registration/style/menubar.css']);
    await initializeModernCalendar();
  } else initializeBasicPage();
}
// The extension toolbar's local PSC explorer becomes an on-page dialog.
const signupPanel=document.querySelector('#ipsc-signup .is-panel');
if(signupPanel?.querySelector('.is-presets')){
  const shortcut=document.createElement('button');shortcut.type='button';shortcut.id='ipsc-userscript-signup';
  shortcut.textContent='Signup / 报名预设';
  shortcut.onclick=()=>{signupPanel.scrollIntoView({block:'start',behavior:'smooth'});signupPanel.querySelector('.is-fields select,.is-fields input')?.focus({preventScroll:true});};
  document.body.append(shortcut);
}
const toolsButton = document.createElement('button');
toolsButton.type='button'; toolsButton.id='ipsc-userscript-tools'; toolsButton.textContent='PSC / Tools';
toolsButton.setAttribute('aria-label','Open local PSC scores and backup tools');
document.body.append(toolsButton);
toolsButton.onclick=()=>{
  let dialog=document.querySelector('#ipsc-userscript-dialog');
  if(!dialog){
    dialog=document.createElement('dialog');dialog.id='ipsc-userscript-dialog';
    const close=document.createElement('button');close.type='button';close.textContent='Close / 关闭';close.onclick=()=>dialog.close();
    const title=document.createElement('h2');title.textContent='Local PSC scores / 本机成绩';
    const note=document.createElement('p');note.textContent='Stored in Userscripts on this device. No cloud sync. / 数据保存在本机 Userscripts，不自动同步。';
    const importer=document.createElement('div');importer.id='importer';
    const report=document.createElement('div');report.id='report';
    const backup=document.createElement('button');backup.type='button';backup.textContent='Export settings backup / 导出设置备份';
    const restore=document.createElement('input');restore.type='file';restore.accept='.json,application/json';restore.setAttribute('aria-label','Restore settings backup / 恢复设置备份');
    const status=document.createElement('p');status.setAttribute('role','status');
    backup.onclick=async()=>{try{
      const payload={format:'ipsc-userscript-settings-v1',local:await chrome.storage.local.get(null),sync:{watchedMatches:await readCleanWatchedMatches()}};
      delete payload.local.ipscResultsLibraryV1;
      const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='ipsc-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='Settings exported (PSC library excluded). / 已导出设置（不含成绩库）。';
    }catch(error){status.textContent=error.message;}};
    restore.onchange=async()=>{try{
      const file=restore.files[0];if(!file)return;if(file.size>1024*1024)throw Error('Backup exceeds 1 MB');
      const data=JSON.parse(await file.text());if(data.format!=='ipsc-userscript-settings-v1')throw Error('Invalid backup format');
      const local={};for(const [key,value] of Object.entries(data.local||{}))if(key==='ipscLanguage'||key==='signupDefaultsV1'||/^(signupPreference|squadPreference):\d+$/.test(key))local[key]=value;
      const sync={};if(Array.isArray(data.sync?.watchedMatches))sync.watchedMatches=sanitizeWatchedMatches(data.sync.watchedMatches);
      if(!confirm('Replace saved language, presets and watchlist from this backup? / 用备份覆盖语言、预设及关注列表？'))return;
      await chrome.storage.local.set(local);await chrome.storage.sync.set(sync);status.textContent='Restored. Reload this page. / 已恢复，请刷新页面。';
    }catch(error){status.textContent=error.message;}finally{restore.value='';}};
    dialog.append(close,title,note,backup,restore,status,importer,report);document.body.append(dialog);mountLocalLibrary();
    dialog.addEventListener('close',()=>toolsButton.focus());
  }
  dialog.showModal();
};

})().catch(error=>{console.error("IPSC Companion:",error);});

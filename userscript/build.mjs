import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here);
const read = file => readFile(path.join(root, file), 'utf8');
const manifest = JSON.parse(await read('manifest.json'));
const modules = ['watchLinks','navbar','signupPresets','signupSettings','signup','resultsModel','pscZip','directory','pscDiscovery','results','pscLinks','calendar','ranking','ui'];
const css = (await Promise.all(['signup','results','calendar','directory','shell'].map(name => read('lib/' + name + '.css')))).join('\n') + '\n' + await read('userscript/mobile.css');
const header = `// ==UserScript==
// @name         IPSC Ontario Companion
// @namespace    https://github.com/kristophor/IPSC-Ontario-Chrome-Extension
// @version      ${manifest.version}.1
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
`;
let body = await read('userscript/storage.js');
body += '\nconst chrome = {storage:createUserscriptStorage(GM)};\n';
body += `const style = document.createElement('style'); style.id='ipsc-userscript-style'; style.textContent=${JSON.stringify(css)}; document.head.append(style);\n`;
body += `let viewport=document.querySelector('meta[name="viewport"]'); if(!viewport){viewport=document.createElement('meta');viewport.name='viewport';document.head.append(viewport);} viewport.content='width=device-width, initial-scale=1';\n`;
for (const name of modules) {
  let source = await read('utils/' + name + '.js');
  // Only the modern native navigation is used. Exclude legacy jQuery tab code.
  if (name === 'navbar') source = source.slice(0, source.indexOf('  function addTabs()'));
  body += '\n// Source: utils/' + name + '.js\n' + source + '\n';
}
const library = await read('utils/resultsPage.js');
body += '\nfunction mountLocalLibrary(){\n' + library + '\n}\n';
body += await read('userscript/start.js');
const output = header + '\n(async function(){\nif(window.top!==window.self || document.documentElement.dataset.ipscUserscript) return;\nif(document.querySelector("#ipsc-utility,#ic-shell,#ipsc-signup"))return;\ndocument.documentElement.dataset.ipscUserscript="1";\n' + body + '\n})().catch(error=>{console.error("IPSC Companion:",error);});\n';
await mkdir(path.join(here,'dist'),{recursive:true});
await writeFile(path.join(here,'dist/ipsc-ontario.user.js'),output);
console.log('Built userscript: ' + Buffer.byteLength(output) + ' bytes (all code/styles bundled; no remote dependencies)');

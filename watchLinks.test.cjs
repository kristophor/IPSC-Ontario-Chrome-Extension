const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const context=vm.createContext({URL});
vm.runInContext(fs.readFileSync(__dirname+'/utils/watchLinks.js','utf8'),context);
const {officialMatchLink,resolveWatchLink,watchMatchesEntry}=context;
test('official match navigation strips credentials and supports old event links',()=>{
 assert.equal(officialMatchLink('/registration/register/5877;jsessionid=secret?sessionId=secret').url,'https://reg.ipsc-ont.org/registration/register/5877');
 assert.equal(officialMatchLink('/registration/matchView/5864').matchId,'5864');
 assert.equal(officialMatchLink('eventview.jsp?match_id=123&sessionId=secret').url,'https://reg.ipsc-ont.org/registration/eventview.jsp?match_id=123');
 for(const path of ['javascript:alert(1)','https://evil.test/registration/register/1','/registration/registerIOMatch','/registration/logout','https://user@reg.ipsc-ont.org/registration/register/1'])assert.equal(officialMatchLink(path),null);
});
test('legacy bookmarks gain a direct link only from a unique calendar match',()=>{
 const old={id:'old-hash',date:'2027-01-01',name:'Example',club:'Club',event:'Handgun'};
 const row={...old,...officialMatchLink('/registration/register/123')};
 assert.equal(resolveWatchLink(old,[row]).matchId,'123');assert.equal(resolveWatchLink(old,[]),null);assert.equal(resolveWatchLink(old,[row,{...row,url:'https://reg.ipsc-ont.org/registration/register/456'}]),null);
});
test('bookmarks open without calendar row and prefer fresh calendar route',()=>{
 const saved={url:'https://reg.ipsc-ont.org/registration/matchView/123'};
 assert.equal(resolveWatchLink(saved,[]).matchId,'123');assert.equal(resolveWatchLink(saved,[officialMatchLink('/registration/register/123')]).url,'https://reg.ipsc-ont.org/registration/register/123');
});
test('watch toggle recognizes official identity and legacy hash after migration',()=>{
 const link=officialMatchLink('/registration/register/123');assert.ok(watchMatchesEntry({id:'legacy',url:link.url},link,'changed-hash'));assert.ok(watchMatchesEntry({id:'legacy'},link,'legacy'));assert.ok(watchMatchesEntry({id:link.id},link,'changed-hash'));assert.ok(!watchMatchesEntry({id:'another'},link,'legacy'));
});
test('watch storage drops session URLs, unknown fields and unsafe legacy links',()=>{
 const rows=context.sanitizeWatchedMatches([
  {id:'old',url:'https://reg.ipsc-ont.org/registration/register/123;jsessionid=SESSION?sessionId=OTHER#TOKEN',name:'Test',cookie:'COOKIE',sessionId:'SESSION',member_id:42},
  {id:'https://example.test/?token=SECRET',url:'https://example.test/?token=SECRET',date:'2027-01-01',name:'Legacy'},
  {url:'/registration/eventview.jsp?match_id=9&token=SECRET',name:'Event'}
 ]);
 assert.equal(rows[0].url,'https://reg.ipsc-ont.org/registration/register/123');assert.equal(rows[2].url,'https://reg.ipsc-ont.org/registration/eventview.jsp?match_id=9');
 assert.equal(rows[1].url,undefined);assert.equal(rows[1].id,undefined);assert.equal(rows[1].name,'Legacy');assert.doesNotMatch(JSON.stringify(rows),/SESSION|OTHER|SECRET|TOKEN|COOKIE|member_id|sessionId/);
});
test('existing watchlist is sanitized and persisted without accessing browser cookies',async()=>{
 let data={watchedMatches:[{url:'/registration/register/5;jsessionid=SECRET',name:'Match',sessionId:'SECRET'}]},writes=0;
 context.chrome={storage:{sync:{get:async()=>data,set:async value=>{data=value;writes++;}}}};
 const result=await context.readCleanWatchedMatches();assert.equal(result[0].url,'https://reg.ipsc-ont.org/registration/register/5');assert.doesNotMatch(JSON.stringify(data),/SECRET|jsessionid|sessionId/);assert.equal(writes,1);
 await context.readCleanWatchedMatches();assert.equal(writes,1);
});

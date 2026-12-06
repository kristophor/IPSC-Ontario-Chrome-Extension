const test=require('node:test'),assert=require('node:assert/strict');
const {linksForRows,matchId}=require('./utils/pscDiscovery.js');const {numeric,safeLink}=require('./utils/directory.js');const base='https://reg.ipsc-ont.org/registration/Calendar.jsp?calendarScope=past';
test('PSC discovery matches official match ID and uses the observed filename',()=>{
 const rows=[['/registration/register/5542','/registration/results_13/PS_13_5542_10.psc'],['/registration/register/554','/registration/other.psc']];
 assert.deepEqual(linksForRows(rows,'5542',base),['https://reg.ipsc-ont.org/registration/results_13/PS_13_5542_10.psc']);
 assert.deepEqual(linksForRows(rows,'999',base),[]);
});
test('PSC filenames need no inferred pattern; queries and duplicate links are supported',()=>{
 const href='/registration/custom-export.PSC?token=public';assert.deepEqual(linksForRows([['OverallResults.jsp?matchId=5542',href,href]],'5542',base),['https://reg.ipsc-ont.org'+href]);
});
test('PSC discovery rejects off-site and credential-bearing links',()=>{
 assert.deepEqual(linksForRows([['register/5542','https://evil.example/a.psc','https://x@reg.ipsc-ont.org/a.psc','javascript:alert(1)']],'5542',base),[]);
 assert.equal(matchId('https://evil.example/registration/register/5542',base),null);
});
test('directory navigation is limited to observed official history and result links',()=>{
 assert.equal(safeLink('showMatchHistory.jsp?memberId=6125',base),'https://reg.ipsc-ont.org/registration/showMatchHistory.jsp?memberId=6125');
 assert.equal(safeLink('ServiceAuthentication?whichaction=logout',base),null);
 assert.equal(safeLink('https://evil.example/registration/showMatchHistory.jsp?memberId=6125',base),null);
});
test('numeric sort accepts official thousand separators but not empty or missing scores',()=>{
 assert.equal(numeric('1,373.4089'),1373.4089);assert.equal(numeric('60.01'),60.01);assert.equal(numeric(''),null);assert.equal(numeric('DQ'),null);
});
test('empty calendar links cannot inherit the current Overall match ID',()=>{
 const overall='https://reg.ipsc-ont.org/registration/OverallResults.jsp?matchId=5542';
 assert.equal(matchId('',overall),null);assert.equal(matchId('   ',overall),null);assert.equal(matchId('#map',overall),null);
 assert.deepEqual(linksForRows([['','register/5572','other.psc'],['register/5542','correct.psc']],'5542',overall),['https://reg.ipsc-ont.org/registration/correct.psc']);
});
test('a container row with multiple match IDs is not treated as one match',()=>{
 assert.deepEqual(linksForRows([['register/5542','a.psc','register/5572','b.psc']],'5542',base),[]);
});

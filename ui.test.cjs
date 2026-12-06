const test=require('node:test'),assert=require('node:assert/strict');
const {translate}=require('./utils/ui.js');
test('English is the default for labels and dynamic counts',()=>{
 assert.equal(translate('显示 8 / 24 个分组'),'Showing 8 / 24 squads');
 assert.equal(translate('对比选手 (2/6)'),'Compare competitors (2/6)');
 assert.equal(translate('2026-12-18 · 周五'),'2026-12-18 · Fri');
 assert.equal(translate('16 场赛事 · 日期从近到远 · 第 1 / 2 页'),'16 matches · Sorted by date · Page 1 / 2');
});
test('English names and score values remain unchanged',()=>{
 for(const s of ['Bi, Jin','Production Optics','MATCH REGISTRATION','534.1234','Stage 1 · Tiny and Short'])assert.equal(translate(s),s);
});
test('compound status and explanations translate without partial replacements',()=>{
 assert.equal(translate('Subminor · 不排名'),'Subminor · Unranked');
 assert.equal(translate('已满 · 候补'),'Full · Waitlist');
 assert.equal(translate('输入姓名、Squad 或时间…'),'Name, squad or time…');
 assert.equal(translate('Overall 全场综合 · 非官方跨 Division 比较'),'Overall · Unofficial cross-Division comparison');
});

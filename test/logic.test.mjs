import test from "node:test"; import assert from "node:assert/strict";
import {compute,parseImport,normalize,summaryText,DEMO,REAL_SAMPLE,percentileFor,archetypeFor,predict2027,compareToAverage,buildSlides} from "../public/logic.mjs";
import {fallbackInsights,parseAi,sanitize} from "../netlify/functions/insights.mjs";
test("demo computes rates",()=>{const c=compute(DEMO);assert.equal(c.responseRate,27);assert.equal(c.persona,"The Closer")});
test("zero-safe",()=>{const c=compute({});assert.equal(c.responseRate,0);assert.ok(c.insights.length)});
test("clamps and sanitizes",()=>{const d=normalize({applications:-5,offers:999999,name:"  Ada  "});assert.equal(d.applications,0);assert.equal(d.name,"Ada")});
test("JSON import",()=>{assert.equal(parseImport('{"applications":10,"interviews":2}').interviews,2)});
test("CSV import",()=>{assert.equal(parseImport("name,applications,offers\nAda,50,1").offers,1)});
test("bad import throws",()=>assert.throws(()=>parseImport("")));
test("summary",()=>assert.match(summaryText(compute(DEMO)),/#NetlifyUnwrapped/));
test("real sample is honest aggregate",()=>{const c=compute(REAL_SAMPLE);assert.equal(c.applications,63);
 assert.equal(c.trackTotal,63);assert.equal(c.topTrack.key,"ml");assert.equal(c.offers,0);assert.ok(c.sample)});
test("percentile monotonic + bounded",()=>{assert.equal(percentileFor(0),0);
 assert.ok(percentileFor(10)<percentileFor(25)&&percentileFor(25)<percentileFor(200));assert.ok(percentileFor(100000)<=99)});
test("archetypes",()=>{assert.equal(archetypeFor(compute(REAL_SAMPLE)).name,"The Volume Sniper");
 assert.equal(archetypeFor(compute(DEMO)).name,"The Closer");
 assert.equal(archetypeFor(compute({applications:60,tracks:{swe:15,ml:15,ds:15,security:15}})).name,"The Four-Track Explorer");
 assert.equal(archetypeFor(compute({})).name,"The Quiet Grinder")});
test("prediction capped + labeled",()=>{const p=predict2027(compute(REAL_SAMPLE));
 assert.ok(p.projectedApplications<=180);assert.match(p.note,/Projected/)});
test("compare vs average",()=>{const rows=compareToAverage(compute(REAL_SAMPLE));
 assert.equal(rows[0].multiple,2.5);assert.equal(rows.length,4)});
test("story slides complete",()=>{const s=buildSlides(compute(REAL_SAMPLE));
 assert.equal(s.length,8);assert.match(s[4].title,/Volume Sniper/);assert.match(s[6].kicker,/2027/);
 assert.ok(s.every(x=>x.big&&x.body&&x.accent))});
test("badges + streak",()=>{const c=compute({...DEMO});assert.ok(c.badges.some(b=>b.includes("streak")))});
test("insights fallback honest",()=>{const f=fallbackInsights(sanitize(REAL_SAMPLE));
 assert.equal(f.source,"fallback");assert.equal(f.insights.length,3);assert.equal(f.nextMoves.length,3)});
test("insights AI parse + reject junk",()=>{const ok=parseAi('{"headline":"H","roast":"R","insights":["a","b"],"nextMoves":["x"]}');
 assert.equal(ok.source,"ai-gateway");assert.throws(()=>parseAi("no json here"))});
test("insights sanitize clamps",()=>{const d=sanitize({applications:-3,name:"x".repeat(200),tracks:{swe:"9"}});
 assert.equal(d.applications,0);assert.equal(d.name.length,60);assert.equal(d.tracks.swe,9)});
test("OfferFlow CSV preset aggregates rows",()=>{
 const csv=["company,role,status,date_applied,referral_used",
  '"Acme, Inc.",Software Engineering Intern,Applied,2026-12-13,false',
  "Beta,Machine Learning Intern,Technical Interview,2026-12-14,true",
  "Gamma,Data Science Intern,Rejected,2026-12-14,false",
  "Delta,Security Engineering Intern,Offer,2026-12-14,false"].join("\n");
 const d=parseImport(csv);
 assert.equal(d.applications,4);assert.equal(d.interviews,1);assert.equal(d.offers,1);
 assert.equal(d.rejections,1);assert.equal(d.referrals,1);assert.equal(d.responses,3);
 assert.deepEqual(d.tracks,{swe:1,ds:1,ml:1,security:1});
 assert.equal(d.bestDay,3);assert.equal(d.streak,2)});
test("OfferFlow JSON applications preset",()=>{
 const d=parseImport(JSON.stringify({applications:[
  {company:"A",role:"AI Engineer Intern",status:"Online Assessment",date_applied:"2026-12-01"},
  {company:"B",role:"Backend Intern",status:"Applied",date_applied:"2026-12-02"}]}));
 assert.equal(d.applications,2);assert.equal(d.responses,1);assert.equal(d.tracks.ml,1);assert.equal(d.tracks.swe,1)});

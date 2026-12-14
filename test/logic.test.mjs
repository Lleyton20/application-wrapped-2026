import test from "node:test"; import assert from "node:assert/strict";
import {compute,parseImport,normalize,summaryText,DEMO} from "../public/logic.mjs";
test("demo computes rates",()=>{const c=compute(DEMO);assert.equal(c.responseRate,27);assert.equal(c.persona,"The Closer")});
test("zero-safe",()=>{const c=compute({});assert.equal(c.responseRate,0);assert.ok(c.insights.length)});
test("clamps and sanitizes",()=>{const d=normalize({applications:-5,offers:999999,name:"  Ada  "});assert.equal(d.applications,0);assert.equal(d.name,"Ada")});
test("JSON import",()=>{assert.equal(parseImport('{"applications":10,"interviews":2}').interviews,2)});
test("CSV import",()=>{assert.equal(parseImport("name,applications,offers\nAda,50,1").offers,1)});
test("bad import throws",()=>assert.throws(()=>parseImport("")));
test("summary",()=>assert.match(summaryText(compute(DEMO)),/#NetlifyUnwrapped/));

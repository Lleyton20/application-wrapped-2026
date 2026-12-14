export const DEMO = { name:"Demo Seeker", applications:142, responses:38, interviews:14, offers:2, rejections:96, referrals:9, months:8, topRole:"Software Engineering Intern", dreamCompany:"A company that says yes", proud:"Built and shipped projects all year", lesson:"Referrals and fresh postings beat volume alone", demo:true };
const n=(v,max=100000)=>{const x=Math.floor(Number(v));return Number.isFinite(x)?Math.min(max,Math.max(0,x)):0};
const s=(v,max=120)=>String(v??"").trim().slice(0,max);
export function normalize(input={}){return{name:s(input.name,60)||"Anonymous Seeker",applications:n(input.applications),responses:n(input.responses),interviews:n(input.interviews),offers:n(input.offers,1000),rejections:n(input.rejections),referrals:n(input.referrals),months:Math.min(36,Math.max(1,n(input.months)||1)),topRole:s(input.topRole)||"Dream role",dreamCompany:s(input.dreamCompany)||"Dream company",proud:s(input.proud,180),lesson:s(input.lesson,180),demo:!!input.demo}}
export function compute(raw){const d=normalize(raw);const pct=(a,b)=>b?Math.round(a/b*100):0;
 const persona=d.offers>=2?"The Closer":d.interviews>=10?"The Interview Magnet":d.applications>=200?"The Volume Machine":d.referrals>=8?"The Connector":d.applications>=50?"The Persistent Builder":"The Quiet Grinder";
 const insights=[];
 if(d.applications)insights.push(`${pct(d.responses,d.applications)}% of applications got a response — every reply was earned.`);
 if(d.interviews)insights.push(`You turned ${d.interviews} interview${d.interviews===1?"":"s"} into ${d.offers} offer${d.offers===1?"":"s"}.`);
 if(d.referrals)insights.push(`${d.referrals} people vouched for you. Your network is an asset — keep watering it.`);
 insights.push(d.rejections>50?`${d.rejections} rejections didn't stop you. That's the headline.`:"Consistency over intensity: small batches, every week.");
 return{...d,responseRate:pct(d.responses,d.applications),interviewRate:pct(d.interviews,d.applications),offerRate:pct(d.offers,Math.max(d.interviews,1)),perMonth:Math.round(d.applications/d.months),persona,insights}}
export function parseImport(text){text=String(text||"").trim();if(!text)throw new Error("Paste JSON or CSV first.");
 if(text.startsWith("{"))return normalize(JSON.parse(text));
 const lines=text.split(/\r?\n/).filter(Boolean);const head=lines[0].split(",").map(h=>h.trim());
 if(lines.length<2)throw new Error("CSV needs a header row and one data row.");
 const vals=lines[1].split(",").map(v=>v.trim().replace(/^"|"$/g,""));const obj={};head.forEach((h,i)=>obj[h]=vals[i]);return normalize(obj)}
export function summaryText(c){return `My Application Wrapped 2026: ${c.applications} applications, ${c.interviews} interviews, ${c.offers} offers. Persona: ${c.persona}. ${c.lesson} #NetlifyUnwrapped`}

export const DEMO = { name:"Demo Seeker", applications:142, responses:38, interviews:14, offers:2, rejections:96, referrals:9, months:8, streak:12, bestDay:18,
  tracks:{swe:70,ds:24,ml:28,security:20}, topRole:"Software Engineering Intern", dreamCompany:"A company that says yes",
  proud:"Built and shipped projects all year", lesson:"Referrals and fresh postings beat volume alone", demo:true };

// Anonymized aggregate from a real Dec 2026 internship campaign: 63 submissions
// in a single push across four tracks. Company names omitted; outcomes still
// pending are shown as zero/pending — only counts that happened are claimed.
export const REAL_SAMPLE = { name:"A Real 2026 Search", applications:63, responses:0, interviews:0, offers:0, rejections:0, referrals:0, months:1, streak:1, bestDay:63,
  tracks:{swe:14,ds:14,ml:21,security:14}, topRole:"Summer 2027 Tech Intern", dreamCompany:"Offers still pending",
  proud:"63 applications across 4 tracks in one day, each verified open and eligibility-checked first",
  lesson:"Fresh postings and eligibility pre-checks beat spraying stale listings", sample:true };

export const TRACKS = [
  { key:"swe", label:"Software Eng.", color:"#00dc82" },
  { key:"ml", label:"ML / AI", color:"#7c3aed" },
  { key:"ds", label:"Data Science", color:"#0aa6ff" },
  { key:"security", label:"Security", color:"#ffb020" },
];
const n=(v,max=100000)=>{const x=Math.floor(Number(v));return Number.isFinite(x)?Math.min(max,Math.max(0,x)):0};
const s=(v,max=120)=>String(v??"").trim().slice(0,max);
export function normalize(input={}){
  const t=input.tracks&&typeof input.tracks==="object"?input.tracks:{};
  return{name:s(input.name,60)||"Anonymous Seeker",applications:n(input.applications),responses:n(input.responses),interviews:n(input.interviews),
  offers:n(input.offers,1000),rejections:n(input.rejections),referrals:n(input.referrals),months:Math.min(36,Math.max(1,n(input.months)||1)),
  streak:n(input.streak,366),bestDay:n(input.bestDay),
  tracks:{swe:n(t.swe??input.swe),ds:n(t.ds??input.ds),ml:n(t.ml??input.ml),security:n(t.security??input.security)},
  topRole:s(input.topRole)||"Dream role",dreamCompany:s(input.dreamCompany)||"Dream company",
  proud:s(input.proud,180),lesson:s(input.lesson,180),demo:!!input.demo,sample:!!input.sample}}
// Illustrative benchmark: a typical seeker submits ~25 applications in a search.
// Logistic curve on log-volume — labeled illustrative in the UI, never a claim
// about a real population.
export function percentileFor(applications){
  if(!applications)return 0;
  const p=100/(1+Math.exp(-1.15*(Math.log(applications)-Math.log(25))));
  return Math.min(99,Math.max(1,Math.round(p)));
}
export function compute(raw){const d=normalize(raw);const pct=(a,b)=>b?Math.round(a/b*100):0;
 const persona=d.offers>=2?"The Closer":d.interviews>=10?"The Interview Magnet":d.bestDay>=40?"The One-Day Blitz":d.applications>=200?"The Volume Machine":d.referrals>=8?"The Connector":d.applications>=50?"The Persistent Builder":"The Quiet Grinder";
 const trackTotal=TRACKS.reduce((a,t)=>a+d.tracks[t.key],0);
 const trackShares=TRACKS.map(t=>({...t,count:d.tracks[t.key],share:trackTotal?Math.round(d.tracks[t.key]/trackTotal*100):0})).sort((a,b)=>b.count-a.count);
 const topTrack=trackShares[0]?.count?trackShares[0]:null;
 const percentile=percentileFor(d.applications);
 const badges=[];
 if(d.bestDay>=40)badges.push("⚡ One-Day Blitz");
 if(d.streak>=7)badges.push(`🔥 ${d.streak}-day streak`);
 if(trackShares.filter(t=>t.count>0).length>=4)badges.push("🧭 Four-track explorer");
 if(d.referrals>=5)badges.push("🤝 Network effect");
 if(d.interviews>=10)badges.push("🎤 Interview regular");
 if(d.offers>=1)badges.push("🏆 Offer secured");
 if(d.rejections>=50)badges.push("🛡️ Rejection-proof");
 const insights=[];
 if(d.sample)insights.push(`${d.applications} real applications, eligibility-checked one by one — outcomes still pending, and that's the honest headline.`);
 if(d.applications&&!d.sample)insights.push(`${pct(d.responses,d.applications)}% of applications got a response — every reply was earned.`);
 if(topTrack)insights.push(`${topTrack.label} led the search with ${topTrack.count} applications (${topTrack.share}% of tracked submissions).`);
 if(d.interviews)insights.push(`You turned ${d.interviews} interview${d.interviews===1?"":"s"} into ${d.offers} offer${d.offers===1?"":"s"}.`);
 if(d.referrals)insights.push(`${d.referrals} people vouched for you. Your network is an asset — keep watering it.`);
 insights.push(d.rejections>50?`${d.rejections} rejections didn't stop you. That's the headline.`:"Consistency over intensity: small batches, every week.");
 return{...d,responseRate:pct(d.responses,d.applications),interviewRate:pct(d.interviews,d.applications),
 offerRate:pct(d.offers,Math.max(d.interviews,1)),perMonth:Math.round(d.applications/d.months),
 persona,insights,trackShares,trackTotal,topTrack,percentile,badges,
 funnel:[{label:"Applied",value:d.applications},{label:"Responses",value:d.responses},{label:"Interviews",value:d.interviews},{label:"Offers",value:d.offers}]}}
export function parseImport(text){text=String(text||"").trim();if(!text)throw new Error("Paste JSON or CSV first.");
 if(text.startsWith("{"))return normalize(JSON.parse(text));
 const lines=text.split(/\r?\n/).filter(Boolean);const head=lines[0].split(",").map(h=>h.trim());
 if(lines.length<2)throw new Error("CSV needs a header row and one data row.");
 const vals=lines[1].split(",").map(v=>v.trim().replace(/^"|"$/g,""));const obj={};head.forEach((h,i)=>obj[h]=vals[i]);return normalize(obj)}
export function summaryText(c){return `My Application Wrapped 2026: ${c.applications} applications, ${c.interviews} interviews, ${c.offers} offers. Persona: ${c.persona}. Top ${100-c.percentile}% by volume (illustrative benchmark). ${c.lesson} #NetlifyUnwrapped`}

// --- Archetype engine: personality from behaviour, not just volume ---
export function archetypeFor(c){
  const topShare=c.topTrack?c.topTrack.share:0, tracksUsed=c.trackShares.filter(t=>t.count>0).length;
  if(c.offers>=2)return{name:"The Closer",emoji:"🏆",blurb:"Interviews go in, offers come out. The funnel fears you.",strength:"Conversion",watchout:"Don't stop negotiating — closers leave money on the table."};
  if(c.bestDay>=40&&topShare>=30)return{name:"The Volume Sniper",emoji:"🎯",blurb:"One huge day, aimed at one track. Spray? No — a concentrated strike.",strength:"Decisive bursts",watchout:"Follow-up week matters more than blitz day."};
  if(c.bestDay>=40)return{name:"The One-Day Blitz",emoji:"⚡",blurb:"A whole search compressed into a single sitting. Audacious, effective, exhausting.",strength:"Raw throughput",watchout:"Track every application or the blitz becomes archaeology."};
  if(tracksUsed>=4)return{name:"The Four-Track Explorer",emoji:"🧭",blurb:"SWE, ML, data, security — you refused to be one thing. Range is the strategy.",strength:"Optionality",watchout:"Pick a flagship track before interviews so depth shows."};
  if(c.referrals>=8)return{name:"Referral Royalty",emoji:"👑",blurb:"People vouch for you before you even apply. The network is the application.",strength:"Social proof",watchout:"Keep giving back to the network that carries you."};
  if(c.interviews>=10)return{name:"The Interview Magnet",emoji:"🧲",blurb:"Recruiters keep saying yes to the first conversation. Now close the last one.",strength:"Top-of-funnel pull",watchout:"Final-round prep is your highest-ROI hour."};
  if(c.rejections>=50)return{name:"Rejection-Proof",emoji:"🛡️",blurb:"Fifty noes and still applying. Most people quit at ten — you are not most people.",strength:"Resilience",watchout:"Audit the resume quarterly; grit plus iteration wins."};
  if(c.applications>=50)return{name:"The Persistent Builder",emoji:"🔨",blurb:"Steady volume, shipped projects, no drama. Compounding in public.",strength:"Consistency",watchout:"Add referrals to the mix to lift response rate."};
  return{name:"The Quiet Grinder",emoji:"🌱",blurb:"Small batches, real work, no noise. The search is warming up.",strength:"Focus",watchout:"Volume is a lever — pull it a little harder."};
}
// Deterministic 2027 projection from the seeker's own rates (benchmarks only
// when their funnel has no signal yet). Labeled a projection in the UI.
export function predict2027(c){
  const monthlyPace=Math.min(30,Math.max(c.perMonth,5)); // capped: blitz months aren't a sustainable pace
  const projectedApplications=Math.round(monthlyPace*6);
  const interviewRate=c.applications&&c.interviews?c.interviews/c.applications:0.08;
  const offerRate=c.interviews?c.offers/c.interviews:0.12;
  const projectedInterviews=Math.round(projectedApplications*interviewRate);
  const projectedOffers=Math.max(c.offers,Math.round(projectedInterviews*offerRate));
  return{projectedApplications,projectedInterviews,projectedOffers,
    note:c.interviews?"Projected from your own funnel rates over the next 6 months at your current pace."
      :"Projected at your pace using typical funnel rates until your own outcomes land."};
}
// Compare-vs-average: illustrative typical-seeker benchmarks, labeled as such.
export const AVERAGE={applications:25,responseRate:15,interviews:3,referrals:2};
export function compareToAverage(c){
  const row=(label,you,avg,unit="")=>({label,you,avg,unit,multiple:avg?Math.round(you/avg*10)/10:0});
  return[row("Applications",c.applications,AVERAGE.applications),
    row("Response rate",c.responseRate,AVERAGE.responseRate,"%"),
    row("Interviews",c.interviews,AVERAGE.interviews),
    row("Referrals",c.referrals,AVERAGE.referrals)];
}
// Story slides for tap-through mode (Spotify-Wrapped style).
export function buildSlides(raw){
  const c=raw.trackShares?raw:compute(raw), a=archetypeFor(c), p=predict2027(c);
  const slides=[
    {kicker:"APPLICATION WRAPPED 2026",title:`${c.name}, your year in applications`,big:String(c.applications),unit:"applications sent",body:c.sample?"A real search, anonymized. Outcomes still pending — the effort is not.":"Every one of them was a decision to try again.",accent:"#00dc82"},
    {kicker:"THE FUNNEL",title:"Where the year narrowed",big:`${c.responseRate}%`,unit:"response rate",body:`${c.applications} applied → ${c.responses} responses → ${c.interviews} interviews → ${c.offers} offers.`,accent:"#0aa6ff"},
  ];
  if(c.topTrack)slides.push({kicker:"YOUR TRACKS",title:`${c.topTrack.label} ran your year`,big:`${c.topTrack.share}%`,unit:`of tracked applications (${c.topTrack.count})`,body:c.trackShares.filter(t=>t.count).map(t=>`${t.label} ${t.count}`).join(" · "),accent:c.topTrack.color});
  slides.push(
    {kicker:"BUSIEST DAY",title:c.bestDay>=40?"One day. That many applications.":"Your biggest push",big:String(c.bestDay||c.perMonth),unit:c.bestDay?"applications in a single day":"applications per month",body:c.streak>1?`Plus a ${c.streak}-day applying streak. Momentum is a feature.`:"Fresh postings, checked one by one. No spray-and-pray.",accent:"#ffb020"},
    {kicker:"YOUR ARCHETYPE",title:`${a.emoji} ${a.name}`,big:a.name,unit:"2026 personality",body:`${a.blurb} Strength: ${a.strength}. Watch out: ${a.watchout}`,accent:"#7c3aed"},
    {kicker:"VS THE AVERAGE SEEKER",title:`Top ${100-c.percentile}% by volume`,big:`${c.percentile}th`,unit:"percentile (illustrative benchmark)",body:`Typical seeker: ~${AVERAGE.applications} applications. You: ${c.applications}.`,accent:"#00dc82"},
    {kicker:"2027 PREDICTION",title:"If the pace holds…",big:String(p.projectedInterviews),unit:"projected interviews in 6 months",body:`${p.projectedApplications} more applications → ~${p.projectedOffers} offer${p.projectedOffers===1?"":"s"}. ${p.note}`,accent:"#0aa6ff"},
    {kicker:"SHARE IT",title:"Your search deserves witnesses",big:"#NetlifyUnwrapped",unit:"Application Wrapped 2026",body:c.lesson||"Keep going.",accent:"#7c3aed"},
  );
  return slides;
}

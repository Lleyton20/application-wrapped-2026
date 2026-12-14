// Netlify AI Gateway: the OpenAI SDK is instantiated with NO arguments —
// Netlify auto-injects OPENAI_API_KEY + OPENAI_BASE_URL at runtime in
// Functions once the site has had a production deploy. No key is stored here.
// If the gateway is unavailable (local preview, credits exhausted, model
// error), we return deterministic fallback insights and say so in `source` —
// the UI never pretends fallback text came from AI.
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});
const n=(v,max=100000)=>Math.min(max,Math.max(0,Math.floor(Number(v))||0));
const s=(v,m=120)=>String(v??"").trim().slice(0,m);

export function sanitize(input={}){
  const t=input.tracks&&typeof input.tracks==="object"?input.tracks:{};
  return{name:s(input.name,60),applications:n(input.applications),responses:n(input.responses),
    interviews:n(input.interviews),offers:n(input.offers,1000),rejections:n(input.rejections),
    referrals:n(input.referrals),months:Math.min(36,Math.max(1,n(input.months)||1)),
    streak:n(input.streak,366),bestDay:n(input.bestDay),
    tracks:{swe:n(t.swe),ds:n(t.ds),ml:n(t.ml),security:n(t.security)},
    topRole:s(input.topRole),persona:s(input.persona,60),sample:!!input.sample};
}

export function fallbackInsights(d){
  const rate=d.applications?Math.round(d.responses/d.applications*100):0;
  const top=Object.entries(d.tracks).sort((a,b)=>b[1]-a[1])[0];
  const insights=[
    d.bestDay>=40?`${d.bestDay} applications in your best day — that is not a job search, that is a campaign.`
      :`${d.applications} applications over ${d.months} month${d.months===1?"":"s"}: steady beats sporadic.`,
    top&&top[1]?`Your heaviest track carried ${top[1]} applications. Depth there will read as intent, not scatter.`:"Add a track breakdown to see where your effort really went.",
    d.interviews?`${d.interviews} interviews from ${d.applications} applications (${rate}% response rate) — the funnel is working, protect interview prep time.`
      :"Outcomes pending is not failure; it is the lag every high-volume search has. Keep the pipeline warm.",
  ];
  return{headline:d.sample?"63 real shots. Zero shortcuts.":"Your year, in numbers.",
    roast:d.rejections>d.applications/2?"Your inbox has seen things. The rejections folder deserves its own Wrapped."
      :"You applied like the ATS owed you money. Respectfully: it might.",
    insights,
    nextMoves:["Follow up on every application older than 10 days with one short, human note.",
      "Turn your strongest track into two shipped, demoable projects before the next batch.",
      "Ask one person per week for a referral — referrals convert where cold applications stall."],
    source:"fallback"};
}

export function parseAi(text){
  const m=String(text||"").match(/\{[\s\S]*\}/); if(!m)throw new Error("no json");
  const o=JSON.parse(m[0]);
  const arr=v=>Array.isArray(v)?v.map(x=>s(x,220)).filter(Boolean).slice(0,3):[];
  const out={headline:s(o.headline,120),roast:s(o.roast,220),insights:arr(o.insights),nextMoves:arr(o.nextMoves),source:"ai-gateway"};
  if(!out.headline||out.insights.length<2)throw new Error("incomplete");
  return out;
}

export default async(req)=>{
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  const text=await req.text();
  if(text.length>8192)return json({error:"Payload too large"},413);
  let d; try{d=sanitize(JSON.parse(text));}catch{return json({error:"Invalid JSON"},400);}
  if(!process.env.OPENAI_BASE_URL||!process.env.OPENAI_API_KEY)
    return json({...fallbackInsights(d),note:"Netlify AI Gateway not active in this environment — showing built-in insights."});
  try{
    const {default:OpenAI}=await import("openai");
    const client=new OpenAI(); // credentials auto-injected by Netlify AI Gateway
    const completion=await client.chat.completions.create({
      model:process.env.INSIGHTS_MODEL||"gpt-4o-mini",
      max_tokens:500,temperature:0.8,
      messages:[
        {role:"system",content:"You write a witty, kind year-in-review for a job seeker. Reply with ONLY JSON: {\"headline\":string,\"roast\":string,\"insights\":[3 strings],\"nextMoves\":[3 strings]}. Roast gently, never cruelly. Use only the numbers given; never invent outcomes. If sample=true, outcomes are pending — say so honestly."},
        {role:"user",content:`Stats: ${JSON.stringify(d)}`},
      ]});
    return json(parseAi(completion.choices?.[0]?.message?.content));
  }catch(e){
    return json({...fallbackInsights(d),note:"AI Gateway unavailable right now — showing built-in insights."});
  }
};
export const config={path:"/.netlify/functions/insights"};

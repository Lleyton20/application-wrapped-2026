import {DEMO,compute,normalize,parseImport,summaryText} from "/logic.mjs";
const $=s=>document.querySelector(s), form=$("#form"); let current=compute(DEMO);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(c){current=c;$("#card").innerHTML=`
<span class="tag">${c.demo?"DEMO DATA":"APPLICATION WRAPPED 2026"}</span>
<h2>${esc(c.name)}</h2><div class="persona">✨ ${esc(c.persona)}</div>
<p>Chasing <b>${esc(c.topRole)}</b> · Dream: <b>${esc(c.dreamCompany)}</b></p>
<div class="stats">
<div class="stat"><b>${c.applications}</b><span>Applications</span></div>
<div class="stat"><b>${c.interviews}</b><span>Interviews</span></div>
<div class="stat"><b>${c.offers}</b><span>Offers</span></div>
<div class="stat"><b>${c.responseRate}%</b><span>Response rate</span></div>
<div class="stat"><b>${c.referrals}</b><span>Referrals</span></div>
<div class="stat"><b>${c.perMonth}/mo</b><span>Applications pace</span></div></div>
<ul>${c.insights.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
<div class="quote"><b>Proudest:</b> ${esc(c.proud||"Still writing this chapter.")}<br><b>Lesson:</b> ${esc(c.lesson||"Keep going.")}</div>`}
function fromForm(){return compute(Object.fromEntries(new FormData(form)))}
form.addEventListener("input",()=>render(fromForm()));
$("#demoBtn").onclick=()=>{render(compute(DEMO));$("#modeNote").textContent="Showing clearly-labeled demo data. Use your numbers to make it yours."};
$("#ownBtn").onclick=()=>$("#editor").scrollIntoView({behavior:"smooth"});
$("#importBtn").onclick=()=>{try{const d=parseImport($("#importText").value);for(const[k,v]of Object.entries(d)){if(form.elements[k])form.elements[k].value=v}render(compute(d));$("#importMsg").textContent="Imported ✓"}catch(e){$("#importMsg").textContent=e.message}};
$("#copyBtn").onclick=async()=>{await navigator.clipboard.writeText(summaryText(current));$("#saveMsg").textContent="Summary copied ✓"};
$("#saveBtn").onclick=async()=>{const payload=normalize(current);$("#saveMsg").textContent="Saving…";
 try{const r=await fetch("/.netlify/functions/wrapped",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  const data=await r.json().catch(()=>({}));
  if(r.ok&&data.id){const url=`${location.origin}${location.pathname}?id=${data.id}`;await navigator.clipboard.writeText(url);$("#saveMsg").innerHTML=`Saved to Netlify Database ✓ Share link copied: <a href="${url}">${url}</a>`;return}
  throw new Error(data.error||"Database unavailable here");
 }catch(e){localStorage.setItem("wrapped",JSON.stringify(payload));$("#saveMsg").textContent=`Netlify Database not reachable in this environment (${e.message}). Saved locally in your browser instead — deploy on Netlify to enable share links.`}};
$("#pngBtn").onclick=()=>{const c=current,x=$("#canvas").getContext("2d");const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#00dc82");g.addColorStop(.55,"#0aa6ff");g.addColorStop(1,"#7c3aed");x.fillStyle=g;x.fillRect(0,0,1080,1350);x.fillStyle="#04150d";x.font="800 54px system-ui";x.fillText("Application Wrapped 2026",70,120);x.font="900 92px system-ui";x.fillText(c.name.slice(0,18),70,250);x.font="800 58px system-ui";x.fillText(c.persona,70,340);
 const rows=[[c.applications,"Applications"],[c.interviews,"Interviews"],[c.offers,"Offers"],[c.responseRate+"%","Response rate"],[c.referrals,"Referrals"],[c.rejections,"Rejections survived"]];
 rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),px=70+col*480,py=450+row*230;x.fillStyle="#ffffffdd";x.beginPath();x.roundRect(px,py,440,190,32);x.fill();x.fillStyle="#04150d";x.font="900 84px system-ui";x.fillText(String(r[0]),px+36,py+100);x.font="700 34px system-ui";x.fillText(r[1],px+36,py+155)});
 x.font="700 36px system-ui";x.fillText("#NetlifyUnwrapped",70,1260);
 const a=document.createElement("a");a.download="application-wrapped-2026.png";a.href=$("#canvas").toDataURL("image/png");a.click()};
(async()=>{const id=new URLSearchParams(location.search).get("id");
 if(id){try{const r=await fetch(`/.netlify/functions/wrapped?id=${encodeURIComponent(id)}`);const d=await r.json();if(r.ok){render(compute(d.wrapped));$("#modeNote").textContent="Loaded a shared Wrapped from Netlify Database.";return}}catch{}}
 render(compute(DEMO))})();

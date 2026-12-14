import {DEMO,REAL_SAMPLE,compute,normalize,parseImport,summaryText,archetypeFor,predict2027,compareToAverage,buildSlides} from "/logic.mjs";
const $=s=>document.querySelector(s), form=$("#form"); let current=compute(REAL_SAMPLE);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el,target){if(reduced||target<2){el.textContent=target;return}const t0=performance.now();
 const tick=t=>{const p=Math.min(1,(t-t0)/700);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
function render(c){current=c;const a=archetypeFor(c),p=predict2027(c);
 const tag=c.sample?"REAL SAMPLE · ANONYMIZED AGGREGATE":c.demo?"DEMO DATA":"APPLICATION WRAPPED 2026";
 $("#card").innerHTML=`
<span class="tag">${tag}</span>
<h2>${esc(c.name)}</h2><div class="persona">${a.emoji} ${esc(a.name)} <span class="persona-sub">· ${esc(c.persona)}</span></div>
<p class="arche">${esc(a.blurb)}</p>
<p>Chasing <b>${esc(c.topRole)}</b> · Dream: <b>${esc(c.dreamCompany)}</b></p>
<div class="stats">
<div class="stat"><b data-count="${c.applications}">0</b><span>Applications</span></div>
<div class="stat"><b data-count="${c.interviews}">0</b><span>Interviews</span></div>
<div class="stat"><b data-count="${c.offers}">0</b><span>Offers</span></div>
<div class="stat"><b>${c.bestDay||"—"}</b><span>Busiest day</span></div>
<div class="stat"><b>${c.streak?c.streak+"d":"—"}</b><span>Best streak</span></div>
<div class="stat"><b>${c.perMonth}/mo</b><span>Pace</span></div></div>
<div class="pct"><div class="pct-head"><b>${c.percentile}th percentile</b><span>by application volume · illustrative benchmark (~25 = typical seeker)</span></div>
<div class="bar"><i style="width:${c.percentile}%"></i></div></div>
${c.trackTotal?`<h3 class="cardh">Track breakdown</h3>${c.trackShares.map(t=>`
<div class="track"><span>${t.label}</span><div class="bar trackbar"><i style="width:${t.share}%;background:${t.color}"></i></div><b>${t.count} · ${t.share}%</b></div>`).join("")}`:""}
<h3 class="cardh">You vs the average seeker</h3>
${compareToAverage(c).map(r=>`<div class="track"><span>${r.label}</span><div class="bar trackbar"><i style="width:${Math.min(100,r.avg?r.you/Math.max(r.you,r.avg)*100:0)}%"></i></div><b>${r.you}${r.unit} vs ${r.avg}${r.unit}${r.multiple>1?` · ${r.multiple}×`:""}</b></div>`).join("")}
${c.badges.length?`<div class="badges">${c.badges.map(b=>`<span>${esc(b)}</span>`).join("")}</div>`:""}
<ul>${c.insights.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
<div class="predict"><b>🔮 2027 prediction:</b> ~${p.projectedInterviews} interviews and ~${p.projectedOffers} offer${p.projectedOffers===1?"":"s"} in 6 months at your pace. <span>${esc(p.note)}</span></div>
<div class="quote"><b>Proudest:</b> ${esc(c.proud||"Still writing this chapter.")}<br><b>Lesson:</b> ${esc(c.lesson||"Keep going.")}</div>`;
 document.querySelectorAll("[data-count]").forEach(el=>countUp(el,+el.dataset.count));}
function fillForm(d){const flat={...d,...d.tracks};for(const[k,v]of Object.entries(flat)){if(form.elements[k])form.elements[k].value=v}}
function fromForm(){return compute(Object.fromEntries(new FormData(form)))}
form.addEventListener("input",()=>render(fromForm()));
$("#realBtn").onclick=()=>{fillForm(REAL_SAMPLE);render(compute(REAL_SAMPLE));$("#modeNote").textContent="Real anonymized aggregate: 63 applications across SWE/ML/Data/Security in one Dec 2026 push. Outcomes pending — no invented results.";confetti()};
$("#demoBtn").onclick=()=>{fillForm(DEMO);render(compute(DEMO));$("#modeNote").textContent="Showing clearly-labeled demo data. Use your numbers to make it yours."};
$("#ownBtn").onclick=()=>$("#editor").scrollIntoView({behavior:"smooth"});
$("#importBtn").onclick=()=>{try{const d=parseImport($("#importText").value);fillForm(d);render(compute(d));$("#importMsg").textContent="Imported ✓"}catch(e){$("#importMsg").textContent=e.message}};
$("#copyBtn").onclick=async()=>{await navigator.clipboard.writeText(summaryText(current));$("#saveMsg").textContent="Summary copied ✓"};
$("#saveBtn").onclick=async()=>{const payload=normalize(current);$("#saveMsg").textContent="Saving…";
 try{const r=await fetch("/.netlify/functions/wrapped",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  const data=await r.json().catch(()=>({}));
  if(r.ok&&data.id){const url=`${location.origin}${location.pathname}?id=${data.id}`;await navigator.clipboard.writeText(url);$("#saveMsg").innerHTML=`Saved to Netlify Database ✓ Share link copied: <a href="${url}">${url}</a>`;loadGallery();confetti();return}
  throw new Error(data.error||"Database unavailable here");
 }catch(e){localStorage.setItem("wrapped",JSON.stringify(payload));$("#saveMsg").textContent=`Netlify Database not reachable in this environment (${e.message}). Saved locally in your browser instead — deploy on Netlify to enable share links.`}};
$("#aiBtn").onclick=async()=>{const out=$("#aiOut");out.innerHTML="<p class='note'>Asking Netlify AI Gateway…</p>";
 try{const r=await fetch("/.netlify/functions/insights",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(normalize(current))});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"insights unavailable");
  out.innerHTML=`<h3>${esc(d.headline)}</h3><p class="roast">🔥 ${esc(d.roast)}</p>
  <ul>${d.insights.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
  <b>Next moves</b><ol>${d.nextMoves.map(i=>`<li>${esc(i)}</li>`).join("")}</ol>
  <p class="note">${d.source==="ai-gateway"?"Generated via Netlify AI Gateway.":esc(d.note||"Built-in insights (AI Gateway unavailable).")}</p>`;
 }catch(e){out.innerHTML=`<p class="note">Insights unavailable here (${esc(e.message)}). Deploy on Netlify to enable AI Gateway.</p>`}};
// --- Story mode ---
let slides=[],slideIdx=0;
function showSlide(i){slideIdx=Math.max(0,Math.min(slides.length-1,i));const s=slides[slideIdx];
 $("#storyBars").innerHTML=slides.map((_,j)=>`<i class="${j<=slideIdx?"on":""}"></i>`).join("");
 const el=$("#storySlide");el.style.setProperty("--accent",s.accent);
 el.innerHTML=`<p class="kicker">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><div class="big">${esc(s.big)}</div><p class="unit">${esc(s.unit)}</p><p class="body">${esc(s.body)}</p>`;
 el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop");
 $("#storyNext").textContent=slideIdx===slides.length-1?"Finish 🎉":"Next →";
 if(slideIdx===slides.length-1)confetti();}
$("#storyBtn").onclick=()=>{slides=buildSlides(current);$("#story").hidden=false;document.body.style.overflow="hidden";showSlide(0)};
function closeStory(){$("#story").hidden=true;document.body.style.overflow=""}
$("#storyClose").onclick=closeStory;
$("#storyNext").onclick=()=>slideIdx===slides.length-1?closeStory():showSlide(slideIdx+1);
$("#storyPrev").onclick=()=>showSlide(slideIdx-1);
$("#storySlide").onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showSlide(slideIdx+(e.clientX-r.left>r.width/2?1:-1))};
addEventListener("keydown",e=>{if($("#story").hidden)return;
 if(e.key==="ArrowRight"||e.key===" ")showSlide(slideIdx+1);
 if(e.key==="ArrowLeft")showSlide(slideIdx-1);
 if(e.key==="Escape")closeStory();});
// --- Confetti (tiny, dependency-free) ---
function confetti(){if(reduced)return;const cv=$("#confetti"),x=cv.getContext("2d");
 cv.hidden=false;cv.width=innerWidth;cv.height=innerHeight;
 const colors=["#00dc82","#0aa6ff","#7c3aed","#ffb020","#ffffff"];
 const parts=Array.from({length:140},()=>({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.4,
  w:6+Math.random()*7,h:8+Math.random()*10,vy:2.4+Math.random()*3.4,vx:-1.6+Math.random()*3.2,
  rot:Math.random()*Math.PI,vr:-.12+Math.random()*.24,c:colors[Math.floor(Math.random()*colors.length)]}));
 const t0=performance.now();
 (function frame(t){x.clearRect(0,0,cv.width,cv.height);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
  if(t-t0<2600)requestAnimationFrame(frame);else cv.hidden=true})(t0)}
// --- PNG export: full card + per-slide ---
function wrapText(x,text,px,py,maxW,lh,maxLines=4){const words=String(text).split(" ");let line="",lines=0;
 for(const w of words){if(x.measureText(line+" "+w).width>maxW&&line){x.fillText(line,px,py);py+=lh;line=w;if(++lines>=maxLines)return py}else line=line?line+" "+w:w}
 if(line)x.fillText(line,px,py);return py+lh}
function download(canvas,name){const a=document.createElement("a");a.download=name;a.href=canvas.toDataURL("image/png");a.click()}
$("#pngBtn").onclick=()=>{const c=current,a=archetypeFor(c),x=$("#canvas").getContext("2d");
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#00dc82");g.addColorStop(.55,"#0aa6ff");g.addColorStop(1,"#7c3aed");
 x.fillStyle=g;x.fillRect(0,0,1080,1350);x.fillStyle="#04150d";
 x.font="800 50px system-ui";x.fillText("🎁 Application Wrapped 2026",70,110);
 x.font="900 88px system-ui";wrapText(x,c.name,70,220,940,96,2);
 x.font="800 54px system-ui";x.fillText(`${a.emoji} ${a.name}`,70,420);
 const rows=[[c.applications,"Applications"],[c.bestDay||"—","Busiest day"],[c.percentile+"th","Percentile*"],[c.interviews,"Interviews"],[c.offers,"Offers"],[c.topTrack?c.topTrack.label:"—","Top track"]];
 rows.forEach((r,i)=>{const col=i%2,row=Math.floor(i/2),px=70+col*480,py=480+row*215;
  x.fillStyle="#ffffffdd";x.beginPath();x.roundRect(px,py,440,175,32);x.fill();x.fillStyle="#04150d";
  x.font="900 64px system-ui";x.fillText(String(r[0]).slice(0,12),px+34,py+88);x.font="700 32px system-ui";x.fillText(r[1],px+34,py+140)});
 x.font="700 34px system-ui";x.fillText("#NetlifyUnwrapped · *illustrative benchmark",70,1270);
 download($("#canvas"),"application-wrapped-2026.png")};
$("#storyPng").onclick=()=>{const s=slides[slideIdx],x=$("#canvas").getContext("2d");
 const g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,"#07140f");g.addColorStop(1,s.accent);
 x.fillStyle=g;x.fillRect(0,0,1080,1350);x.fillStyle="#ffffff";
 x.font="800 40px system-ui";x.fillText(s.kicker,70,150);
 x.font="900 76px system-ui";let y=wrapText(x,s.title,70,270,940,88,3);
 x.font="900 150px system-ui";y=wrapText(x,s.big,70,y+130,940,160,2);
 x.font="700 44px system-ui";y=wrapText(x,s.unit,70,y+30,940,56,2);
 x.font="500 40px system-ui";wrapText(x,s.body,70,y+50,940,54,5);
 x.font="700 34px system-ui";x.fillText("Application Wrapped 2026 · #NetlifyUnwrapped",70,1270);
 download($("#canvas"),`wrapped-slide-${slideIdx+1}.png`)};
// --- Gallery / leaderboard ---
async function loadGallery(){const out=$("#galleryOut");
 try{const r=await fetch("/.netlify/functions/wrapped?gallery=1");const d=await r.json();
  if(!r.ok||!d.gallery?.length)throw new Error("empty");
  out.innerHTML=d.gallery.map((g,i)=>`<div class="board-row"><b>#${i+1}</b><span>${esc(g.name)}${g.sample?" · real sample":""}</span><span>${g.applications} apps</span><span>${g.interviews} interviews</span><span>${g.offers} offers</span><a href="?id=${esc(g.id)}">View →</a></div>`).join("");
 }catch{out.innerHTML=`<div class="board-row"><b>#1</b><span>A Real 2026 Search · real sample</span><span>63 apps</span><span>outcomes pending</span><span>4 tracks</span></div>
 <p class="note">Live leaderboard loads from Netlify Database once deployed — save your Wrapped to claim a spot.</p>`}}
(async()=>{const id=new URLSearchParams(location.search).get("id");
 if(id){try{const r=await fetch(`/.netlify/functions/wrapped?id=${encodeURIComponent(id)}`);const d=await r.json();
  if(r.ok){fillForm(normalize(d.wrapped));render(compute(d.wrapped));$("#modeNote").textContent="Loaded a shared Wrapped from Netlify Database.";loadGallery();return}}catch{}}
 fillForm(REAL_SAMPLE);render(compute(REAL_SAMPLE));loadGallery()})();

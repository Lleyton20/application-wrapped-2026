import {DEMO,REAL_SAMPLE,compute,normalize,parseImport,summaryText,archetypeFor,predict2027,compareToAverage,buildSlides} from "/logic.mjs";
const $=s=>document.querySelector(s), form=$("#form"); let current=compute(REAL_SAMPLE);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
// Spring count-up: overshoots the target, then settles (elastic-out).
function countUp(el,target){if(reduced||target<2){el.textContent=target;return}const t0=performance.now(),dur=1100;
 const elastic=p=>p===0?0:p===1?1:Math.pow(2,-9*p)*Math.sin((p*9-.75)*(2*Math.PI/3))+1;
 const tick=t=>{const p=Math.min(1,(t-t0)/dur);el.textContent=Math.max(0,Math.round(target*elastic(p)));
  el.style.transform=p<1?`scale(${1+Math.sin(p*Math.PI)*.22}) rotate(${Math.sin(p*Math.PI*2)*3}deg)`:"";
  if(p<1)requestAnimationFrame(tick);else{el.textContent=target;el.style.transform=""}};requestAnimationFrame(tick)}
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
function showSlide(i){const next=Math.max(0,Math.min(slides.length-1,i)),dir=next>=slideIdx?1:-1;slideIdx=next;const s=slides[slideIdx];
 $("#storyBars").innerHTML=slides.map((_,j)=>`<i class="${j<=slideIdx?"on":""}"></i>`).join("");$("#storyBars").setAttribute("aria-label",`Slide ${slideIdx+1} of ${slides.length}`);
 const el=$("#storySlide");el.style.setProperty("--accent",s.accent);
 el.innerHTML=`<p class="kicker">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><div class="big">${esc(s.big)}</div><p class="unit">${esc(s.unit)}</p><p class="body">${esc(s.body)}</p>`;
 el.classList.remove("pop","pop-back");void el.offsetWidth;el.classList.add(dir>=0?"pop":"pop-back");
 if(!reduced&&slideIdx>0&&slideIdx<slides.length-1)confettiBurst(innerWidth*(dir>0?.82:.18),innerHeight*.3,26);
 $("#storyNext").textContent=slideIdx===slides.length-1?"Finish 🎉":"Next →";
 if(slideIdx===slides.length-1)confetti();}
$("#storyBtn").onclick=()=>{slides=buildSlides(current);$("#story").hidden=false;document.body.style.overflow="hidden";showSlide(0)};
function closeStory(){$("#story").hidden=true;document.body.style.overflow="";$("#storyBtn").focus()}
$("#storyClose").onclick=closeStory;
$("#storyNext").onclick=()=>slideIdx===slides.length-1?closeStory():showSlide(slideIdx+1);
$("#storyPrev").onclick=()=>showSlide(slideIdx-1);
$("#storySlide").onclick=e=>{const r=e.currentTarget.getBoundingClientRect();showSlide(slideIdx+(e.clientX-r.left>r.width/2?1:-1))};
addEventListener("keydown",e=>{if($("#story").hidden)return;
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();showSlide(slideIdx+1)}
 else if(e.key===" "&&!/BUTTON/.test(document.activeElement?.tagName||"")){e.preventDefault();showSlide(slideIdx+1)}
 else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();showSlide(slideIdx-1)}
 else if(e.key==="Home"){e.preventDefault();showSlide(0)}
 else if(e.key==="End"){e.preventDefault();showSlide(slides.length-1)}
 else if(e.key==="Escape")closeStory();
 else if(e.key==="Tab"){const f=[$("#storyClose"),$("#storyPrev"),$("#storyPng"),$("#storyNext")];
  const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}
  else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
// --- Confetti (tiny, dependency-free): rain + physics bursts ---
const CONFETTI_COLORS=["#00dc82","#0aa6ff","#7c3aed","#ffb020","#ff4ecd","#ffffff"];
let confettiParts=[],confettiRunning=false;
function confettiLoop(){if(confettiRunning)return;confettiRunning=true;
 const cv=$("#confetti"),x=cv.getContext("2d");cv.hidden=false;cv.width=innerWidth;cv.height=innerHeight;
 (function frame(){x.clearRect(0,0,cv.width,cv.height);
  confettiParts=confettiParts.filter(p=>p.y<cv.height+40&&p.life>0);
  for(const p of confettiParts){p.vy+=p.g;p.vx*=.99;p.x+=p.vx+Math.sin(p.rot*3)*.8;p.y+=p.vy;p.rot+=p.vr;p.life--;
   x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.c;x.globalAlpha=Math.min(1,p.life/40);
   if(p.shape===0)x.fillRect(-p.w/2,-p.h/2,p.w,p.h);
   else if(p.shape===1){x.beginPath();x.arc(0,0,p.w/2,0,7);x.fill()}
   else{x.beginPath();for(let i=0;i<5;i++){const a=i*2*Math.PI/5-Math.PI/2;x[i?"lineTo":"moveTo"](Math.cos(a)*p.w*.7,Math.sin(a)*p.w*.7)}x.closePath();x.fill()}
   x.restore()}
  if(confettiParts.length)requestAnimationFrame(frame);
  else{cv.hidden=true;confettiRunning=false}})()}
function spawn(n,make){for(let i=0;i<n;i++)confettiParts.push(make());confettiLoop()}
function confetti(){if(reduced)return;
 spawn(170,()=>({x:Math.random()*innerWidth,y:-30-Math.random()*innerHeight*.45,
  w:6+Math.random()*8,h:8+Math.random()*11,vy:2.2+Math.random()*3.4,vx:-1.8+Math.random()*3.6,g:.045,
  rot:Math.random()*Math.PI,vr:-.14+Math.random()*.28,shape:Math.floor(Math.random()*3),life:260,
  c:CONFETTI_COLORS[Math.floor(Math.random()*CONFETTI_COLORS.length)]}))}
function confettiBurst(cx,cy,n=70){if(reduced)return;
 spawn(n,()=>{const a=Math.random()*Math.PI*2,sp=3+Math.random()*9;
  return{x:cx,y:cy,w:6+Math.random()*8,h:8+Math.random()*10,
   vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-4,g:.24,rot:Math.random()*Math.PI,vr:-.3+Math.random()*.6,
   shape:Math.floor(Math.random()*3),life:130,
   c:CONFETTI_COLORS[Math.floor(Math.random()*CONFETTI_COLORS.length)]}})}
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

// --- Crazy UI FX: marquee tickers, 3D tilt, cursor sparkles, button bursts ---
(()=>{const items=["🎁 APPLICATION WRAPPED 2026","63 APPS · 1 DAY 🔥","4 TRACKS 🎯","YOUR ARCHETYPE AWAITS 🎭",
 "AI ROAST INSIDE 🤖","2027 PREDICTION 🔮","SAVE · SHARE · FLEX 🏆","NETLIFY DATABASE + AI GATEWAY ⚡"];
 const html=items.map(t=>`<span>${t}</span><span>✦</span>`).join("");
 for(const id of["#tickerTrack","#tickerTrack2"]){const el=$(id);if(el)el.innerHTML=html+html}
 if(reduced)return;
 const fine=matchMedia("(pointer: fine)").matches;
 // 3D tilt with spring-back (desktop only; transform cleared on leave so CSS hover rules resume)
 if(fine)for(const sel of["#card",".panel",".cols div"]){
  document.querySelectorAll(sel).forEach(el=>{
   el.addEventListener("pointermove",e=>{const r=el.getBoundingClientRect(),
     px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
     el.style.transition="transform .12s ease-out";
     el.style.transform=`rotateX(${(-py*7).toFixed(2)}deg) rotateY(${(px*9).toFixed(2)}deg) translateY(-4px) scale(1.012)`});
   el.addEventListener("pointerleave",()=>{el.style.transition="transform .9s cubic-bezier(.34,1.8,.4,1)";el.style.transform=""})})}
 // Cursor sparkle trail (throttled, desktop only)
 if(fine){let last=0;const glyphs=["✦","✨","⭐","💫"];
  addEventListener("pointermove",e=>{const now=performance.now();if(now-last<70)return;last=now;
   const s=document.createElement("span");s.className="sparkle";s.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
   s.style.left=e.clientX+"px";s.style.top=e.clientY+"px";document.body.appendChild(s);
   setTimeout(()=>s.remove(),920)},{passive:true})}
 // Confetti burst from every primary-button tap
 document.querySelectorAll("button.primary").forEach(b=>b.addEventListener("click",e=>{
  const r=b.getBoundingClientRect();
  confettiBurst(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2,44)}));
 // Welcome burst once the hero lands
 setTimeout(()=>confettiBurst(innerWidth*.5,innerHeight*.32,90),650);
})();

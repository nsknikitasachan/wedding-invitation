const $=id=>document.getElementById(id), c=window.weddingConfig;
function text(id,v){const e=$(id);if(e)e.textContent=v??""}
function init(){
 const b=c.brideName||"Bride's Name",g=c.groomName||"Groom's Name";
 text("brideHero",b);text("brideCard",b);text("groomHero",g);text("groomCard",g);
 text("heroDate",c.weddingDateDisplay);text("cardDate",c.weddingDateDisplay);text("weekday",c.weddingWeekday);
 const d=new Date(c.weddingDateTime);text("monthYear",isNaN(d)?"MONTH YEAR":d.toLocaleDateString("en-IN",{month:"long",year:"numeric"}).toUpperCase());
 text("venueName",c.venueName);text("venueAddress",c.venueAddress);text("venueDateTime",`${c.weddingDateDisplay} · ${c.ceremonyTime}`);
 text("closingNames",`${b} & ${g}`);text("footerNames",`${b} & ${g}`);$("mapLink").href=c.mapUrl||"https://www.google.com/maps";
 const grid=$("eventGrid");(c.events||[]).forEach(ev=>{const card=document.createElement("article");card.className="event-card";
  if(ev.image){const img=document.createElement("img");img.className="event-image";img.src=ev.image;img.alt=ev.name+" celebration decor";card.appendChild(img)}
  const body=document.createElement("div");body.className="event-card-content";card.appendChild(body);
  for(const [tag,cls,val] of [["div","icon",ev.icon||"✦"],["h3","",ev.name],["p","",ev.description],["p","event-date",[ev.date,ev.time].filter(Boolean).join(" · ")],["p","",ev.venue]]){if(!val)continue;const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=val;body.appendChild(el)}grid.appendChild(card)});
 updateTimer();setInterval(updateTimer,1000);
}
function updateTimer(){const target=new Date(c.weddingDateTime),now=Date.now();if(isNaN(target))return;let ms=target-now;if(ms<=0){["days","hours","minutes","seconds"].forEach(id=>text(id,"00"));return}const vals=[Math.floor(ms/86400000),Math.floor(ms%86400000/3600000),Math.floor(ms%3600000/60000),Math.floor(ms%60000/1000)];["days","hours","minutes","seconds"].forEach((id,i)=>text(id,String(vals[i]).padStart(2,"0")))}
function reveal(){ $("envelopeScreen").classList.add("hidden");$("invitation").classList.remove("hidden");$("invitation").scrollIntoView({behavior:"smooth"})}
const bgMusic=$("bgMusic"), musicToggle=$("musicToggle");
function setMusicState(playing){if(musicToggle){musicToggle.textContent=playing?"Ⅱ  MUSIC ON":"♫  PLAY MUSIC";musicToggle.setAttribute("aria-pressed",playing?"true":"false")}}
async function startMusic(){if(!bgMusic)return;try{await bgMusic.play();setMusicState(true)}catch(e){setMusicState(false)}}
if(musicToggle)musicToggle.addEventListener("click",async()=>{if(!bgMusic)return;if(bgMusic.paused)await startMusic();else{bgMusic.pause();setMusicState(false)}});
$("openInvite").addEventListener("click",()=>{startMusic();$("home").classList.add("hidden");$("envelopeScreen").classList.remove("hidden");scrollTo(0,0)});
$("envelopeButton").addEventListener("click",()=>{$("envelopeButton").classList.add("open");setTimeout(reveal,1050)});
$("skipEnvelope").addEventListener("click",reveal);$("backToTop").addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));init();

// Simple mouse/finger scratch interaction for the four small closing-card photos.
function initScratchGallery(){
 document.querySelectorAll(".closing-scratch").forEach(frame=>{
  const canvas=frame.querySelector(".scratch-cover");
  const img=frame.querySelector("img");
  if(!canvas||!img)return;
  const ctx=canvas.getContext("2d");
  let drawing=false,cleared=false;
  function paint(){
   const r=frame.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const dpr=Math.min(window.devicePixelRatio||1,2);
   canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   const g=ctx.createLinearGradient(0,0,r.width,r.height);
   g.addColorStop(0,"#ead9b8");g.addColorStop(.5,"#caa45f");g.addColorStop(1,"#ead9b8");
   ctx.globalCompositeOperation="source-over";ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);
   // Print the prompt on the scratch foil itself so it disappears as the user scratches.
   const label="SCRATCH TO REVEAL";
   const fontSize=Math.max(11,Math.min(16,r.width*0.038));
   ctx.save();
   ctx.globalCompositeOperation="source-over";
   ctx.fillStyle="rgba(78,57,28,.82)";
   ctx.font=`600 ${fontSize}px Georgia, serif`;
   ctx.textAlign="center";
   ctx.textBaseline="middle";
   ctx.shadowColor="rgba(255,248,230,.55)";
   ctx.shadowBlur=3;
   ctx.fillText(label,r.width/2,r.height/2);
   ctx.restore();
  }
  function scratch(e){
   if(!drawing||cleared)return;
   const r=canvas.getBoundingClientRect();
   ctx.globalCompositeOperation="destination-out";
   ctx.beginPath();ctx.arc(e.clientX-r.left,e.clientY-r.top,13,0,Math.PI*2);ctx.fill();
   // Clear the foil after a modest amount of scratching; avoid expensive full-canvas pixel scans.
   scratch.strokes=(scratch.strokes||0)+1;
   if(scratch.strokes>42){cleared=true;canvas.classList.add("is-cleared")}
  }
  canvas.addEventListener("pointerdown",e=>{if(cleared)return;drawing=true;canvas.setPointerCapture(e.pointerId);scratch(e);e.preventDefault()});
  canvas.addEventListener("pointermove",e=>{if(drawing){scratch(e);e.preventDefault()}});
  const stop=()=>drawing=false;
  canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);canvas.addEventListener("lostpointercapture",stop);
  if(img.complete)paint();else img.addEventListener("load",paint,{once:true});
  if("ResizeObserver"in window){const ro=new ResizeObserver(()=>{if(!cleared)paint()});ro.observe(frame)}
 });
}
window.addEventListener("load",initScratchGallery);

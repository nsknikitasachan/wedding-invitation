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

// Mouse, finger and stylus scratching for the memory gallery.
function initScratchGallery(){
 document.querySelectorAll(".scratch-frame").forEach(frame=>{
  const canvas=frame.querySelector(".scratch-cover");
  const img=frame.querySelector("img");
  if(!canvas||!img)return;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  let drawing=false, cleared=false, lastCheck=0;
  function paintCover(){
   const rect=frame.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   const dpr=Math.min(window.devicePixelRatio||1,2);
   canvas.width=Math.round(rect.width*dpr);
   canvas.height=Math.round(rect.height*dpr);
   canvas.style.width=rect.width+"px";
   canvas.style.height=rect.height+"px";
   ctx.setTransform(dpr,0,0,dpr,0,0);
   const w=rect.width,h=rect.height;
   const grad=ctx.createLinearGradient(0,0,w,h);
   grad.addColorStop(0,"#e8d3a7");
   grad.addColorStop(.5,"#c9a45e");
   grad.addColorStop(1,"#ead9b5");
   ctx.globalCompositeOperation="source-over";
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
   // Subtle foil texture and centered instruction.
   ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1;
   for(let x=-h;x<w;x+=18){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+h,h);ctx.stroke()}
   ctx.strokeStyle="rgba(120,82,30,.18)";
   ctx.strokeRect(9,9,w-18,h-18);
   ctx.fillStyle="#fff8e8";ctx.textAlign="center";ctx.textBaseline="middle";
   ctx.font="500 11px Montserrat, Arial, sans-serif";
   ctx.fillText("✦  SCRATCH TO REVEAL  ✦",w/2,h/2);
   ctx.font="18px Georgia,serif";ctx.fillText("♡",w/2,h/2+25);
  }
  function point(e){
   const r=canvas.getBoundingClientRect();
   return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function erase(e){
   if(!drawing||cleared)return;
   const p=point(e);
   ctx.save();
   ctx.globalCompositeOperation="destination-out";
   ctx.beginPath();ctx.arc(p.x,p.y,19,0,Math.PI*2);ctx.fill();
   ctx.restore();
   const now=Date.now();
   if(now-lastCheck>450){lastCheck=now;checkProgress()}
  }
  function checkProgress(){
   if(cleared)return;
   try{
    const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let transparent=0,total=0;
    // Sample every 16th pixel to keep checks light on phones.
    for(let i=3;i<data.length;i+=64){total++;if(data[i]<40)transparent++}
    if(total&&transparent/total>.48){
     cleared=true;canvas.classList.add("is-cleared");
    }
   }catch(err){}
  }
  canvas.addEventListener("pointerdown",e=>{
   if(cleared)return;
   drawing=true;canvas.setPointerCapture?.(e.pointerId);erase(e);e.preventDefault();
  });
  canvas.addEventListener("pointermove",e=>{if(drawing){erase(e);e.preventDefault()}});
  const stop=()=>{drawing=false;checkProgress()};
  canvas.addEventListener("pointerup",stop);
  canvas.addEventListener("pointercancel",stop);
  canvas.addEventListener("lostpointercapture",stop);
  if(img.complete)paintCover();else img.addEventListener("load",paintCover,{once:true});
  if("ResizeObserver" in window){
   const ro=new ResizeObserver(()=>{if(!cleared)paintCover()});ro.observe(frame);
  }else window.addEventListener("resize",()=>{if(!cleared)paintCover()});
 });
}
window.addEventListener("load",initScratchGallery);

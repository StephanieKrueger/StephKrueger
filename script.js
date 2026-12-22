const year=document.querySelector("#year");if(year)year.textContent=new Date().getFullYear();
const loading=document.querySelector("#loading-screen");
window.addEventListener("load",()=>window.setTimeout(()=>{loading?.classList.add("is-done");document.body.classList.add("page-ready");},950));
const cursor=document.querySelector(".custom-cursor");
if(cursor&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 let x=0,y=0,cx=0,cy=0;window.addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;cursor.classList.add("is-active");});
 const tick=()=>{cx+=(x-cx)*.22;cy+=(y-cy)*.22;cursor.style.left=cx+"px";cursor.style.top=cy+"px";requestAnimationFrame(tick);};tick();
 document.querySelectorAll("a,button").forEach(el=>{el.addEventListener("pointerenter",()=>cursor.classList.add("is-hover"));el.addEventListener("pointerleave",()=>cursor.classList.remove("is-hover"));});
}
let audioContext=null,ambientNodes=null;
function startAmbient(){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;audioContext=audioContext||new Ctx();if(audioContext.state==="suspended")audioContext.resume();const master=audioContext.createGain();master.gain.value=.012;master.connect(audioContext.destination);const a=audioContext.createOscillator(),b=audioContext.createOscillator(),filter=audioContext.createBiquadFilter();a.type="sine";b.type="sine";a.frequency.value=110;b.frequency.value=164.81;filter.type="lowpass";filter.frequency.value=380;a.connect(filter);b.connect(filter);filter.connect(master);a.start();b.start();ambientNodes={a,b,master};}
function stopAmbient(){if(!ambientNodes)return;const nodes=ambientNodes;nodes.master.gain.setTargetAtTime(0,audioContext.currentTime,.18);window.setTimeout(()=>{try{nodes.a.stop();nodes.b.stop();}catch(e){}},900);ambientNodes=null;}
document.querySelectorAll(".sound-toggle").forEach(btn=>btn.addEventListener("click",()=>{const on=btn.getAttribute("aria-pressed")==="true";if(on){stopAmbient();btn.setAttribute("aria-pressed","false");btn.textContent="Sound off";}else{startAmbient();btn.setAttribute("aria-pressed","true");btn.textContent="Sound on";}}));

const enterButton=document.querySelector("#enter-site");
const year=document.querySelector("#year");
if(year)year.textContent=new Date().getFullYear();
if(enterButton){enterButton.addEventListener("click",()=>{document.body.classList.remove("is-loading");document.body.classList.add("is-entered");window.setTimeout(()=>document.querySelector("#main")?.focus({preventScroll:true}),700);});}
const meadow=document.querySelector(".meadow");
if(meadow&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 meadow.addEventListener("pointermove",event=>{const r=meadow.getBoundingClientRect();const x=(event.clientX-r.left)/r.width-.5;const y=(event.clientY-r.top)/r.height-.5;const bg=meadow.querySelector(".scene-image");if(bg)bg.style.transform=`scale(1.04) translate(${x*-8}px,${y*-6}px)`;});
 meadow.addEventListener("pointerleave",()=>{const bg=meadow.querySelector(".scene-image");if(bg)bg.style.transform="scale(1.04)";});
}
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");io.unobserve(entry.target);}}),{threshold:.12});
 document.querySelectorAll(".project-card,.about-teaser,.contact-strip").forEach(el=>io.observe(el));
}

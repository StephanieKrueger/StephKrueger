const inquiryForm=document.querySelector("#inquiry-form");
const formStatus=document.querySelector("#form-status");
const submitButton=inquiryForm.querySelector('button[type="submit"]');
const FORMSPREE_ENDPOINT="https://formspree.io/f/xwlbropp";
const CONTACT_EMAIL="hello@stephkrueger.com";
document.querySelector("#year").textContent=new Date().getFullYear();
if(FORMSPREE_ENDPOINT)formStatus.innerHTML='Send it right from here. I reply within two business days. <a href="privacy.html">Privacy</a>';
inquiryForm.addEventListener("submit",async event=>{
 event.preventDefault();if(!inquiryForm.reportValidity())return;
 const formData=new FormData(inquiryForm);const subject=`Project inquiry from ${formData.get("name")}`;
 if(!FORMSPREE_ENDPOINT){const body=[`Name: ${formData.get("name")}`,`Email: ${formData.get("email")}`,`Project type: ${formData.get("project-type")}`,`Budget: ${formData.get("budget")}`,`Timeline: ${formData.get("timeline")}`,"",formData.get("project")].join("\n");formStatus.textContent="Your email app is opening with your inquiry. If it doesn't open, email "+CONTACT_EMAIL;window.location.href=`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;return;}
 formData.set("subject",subject);submitButton.disabled=true;formStatus.textContent="Sending your inquiry...";
 try{const response=await fetch(FORMSPREE_ENDPOINT,{method:"POST",body:formData,headers:{Accept:"application/json"}});if(!response.ok)throw new Error("Form submission failed");inquiryForm.reset();formStatus.textContent="Thank you, it is on its way. I will be in touch within two business days.";}
 catch(error){formStatus.textContent="That did not send. Please email me directly at "+CONTACT_EMAIL+" and I will pick it up from there.";}
 finally{submitButton.disabled=false;}
});
const lightbox=document.querySelector("#lightbox"),lightboxImage=document.querySelector("#lightbox-image"),lightboxTitle=document.querySelector("#lightbox-title");
document.querySelectorAll("[data-lightbox]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();const img=link.querySelector("img");lightboxImage.src=link.getAttribute("href");lightboxImage.alt=img?img.alt:"";lightboxTitle.textContent=link.dataset.title||"";lightbox.showModal();}));
lightbox.querySelector(".lightbox-close").addEventListener("click",()=>lightbox.close());
lightbox.querySelector(".lightbox-cta").addEventListener("click",()=>lightbox.close());
lightbox.addEventListener("click",event=>{if(event.target===lightbox)lightbox.close();});
// Gentle pointer response: the botanical composition follows the visitor's cursor by a few pixels.
const meadow=document.querySelector(".meadow"),wreath=document.querySelector(".meadow-wreath");
if(meadow&&wreath&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 meadow.addEventListener("pointermove",event=>{const r=meadow.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;wreath.style.translate=`${x*10}px ${y*8}px`;});
 meadow.addEventListener("pointerleave",()=>{wreath.style.translate="0 0";});
}
// Reveal project chapters gently as they enter view.
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target);}}),{threshold:.08});
 document.querySelectorAll(".project,.case-note,.about-copy,.services-section,.contact-intro,.inquiry-form").forEach(el=>observer.observe(el));
}

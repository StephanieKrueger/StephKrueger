const inquiryForm = document.querySelector("#inquiry-form");
const formStatus = document.querySelector("#form-status");
const submitButton = inquiryForm.querySelector('button[type="submit"]');

// Formspree endpoint for the inquiry form (free tier). If this is ever
// emptied, the form falls back to its old mailto behavior.
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xwlbropp";
const CONTACT_EMAIL = "hello@stephkrueger.com";

document.querySelector("#year").textContent = new Date().getFullYear();

if (FORMSPREE_ENDPOINT) {
  formStatus.innerHTML = 'Send it right from here. I reply within two business days. <a href="privacy.html">Privacy</a>';
}

inquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!inquiryForm.reportValidity()) return;

  const formData = new FormData(inquiryForm);
  const subject = `Project inquiry from ${formData.get("name")}`;

  if (!FORMSPREE_ENDPOINT) {
    const body = [
      `Name: ${formData.get("name")}`,
      `Email: ${formData.get("email")}`,
      `Project type: ${formData.get("project-type")}`,
      `Budget: ${formData.get("budget")}`,
      `Timeline: ${formData.get("timeline")}`,
      "",
      formData.get("project"),
    ].join("\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    formStatus.textContent = "Your email app is opening with your inquiry. If it doesn't open, check your browser's email settings.";
    window.location.href = mailto;
    return;
  }

  formData.set("subject", subject);
  submitButton.disabled = true;
  formStatus.textContent = "Sending your inquiry...";

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) throw new Error(`Formspree responded ${response.status}`);

    inquiryForm.reset();
    formStatus.textContent = "Thank you, it is on its way. I will be in touch within two business days.";
  } catch (error) {
    // Keep the visitor's words in the form and give them a direct route.
    formStatus.textContent = `That did not send. Please email me directly at ${CONTACT_EMAIL} and I will pick it up from there.`;
  } finally {
    submitButton.disabled = false;
  }
});

// Reveal sections as they enter the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Highlight the nav item for the section currently in view.
const navLinks = document.querySelectorAll(".main-nav a");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${entry.target.id}`) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  });
}, { rootMargin: "-40% 0px -55% 0px" });
["work", "about", "contact"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

// Lightbox for the flyer concepts.
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxTitle = document.querySelector("#lightbox-title");
document.querySelectorAll("[data-lightbox]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const img = link.querySelector("img");
    lightboxImage.src = link.getAttribute("href");
    lightboxImage.alt = img ? img.alt : "";
    lightboxTitle.textContent = link.dataset.title || "";
    lightbox.showModal();
  });
});
lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.querySelector(".lightbox-cta").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});


// A little sparkle trail, because whimsy. (Desktop pointers only.)
if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let lastSparkle = 0;
  const sparkles = ["✦", "✧", "❀", "·"];
  addEventListener("pointermove", (event) => {
    const now = performance.now();
    if (now - lastSparkle < 90) return;
    lastSparkle = now;
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
    sparkle.style.left = `${event.clientX + (Math.random() * 18 - 9)}px`;
    sparkle.style.top = `${event.clientY + (Math.random() * 18 - 9)}px`;
    sparkle.style.fontSize = `${10 + Math.random() * 10}px`;
    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 1000);
  });
}


// Ambient petal rain with visibility & scroll awareness (Staff Room approved).
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const canvas = document.querySelector("#petal-canvas");
  const ctx = canvas.getContext("2d");
  let petals = [];
  let isAnimating = false;
  let animationFrameId = null;
  const petalColors = ["rgba(216,194,195,.75)", "rgba(201,154,160,.65)", "rgba(243,210,122,.55)", "rgba(255,248,231,.8)"];
  function sizeCanvas() { canvas.width = innerWidth; canvas.height = innerHeight; }
  sizeCanvas(); addEventListener("resize", sizeCanvas);
  function spawnPetal(anywhere = false) {
    return { x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight : -20,
      r: 3 + Math.random() * 6, speed: .45 + Math.random() * 1.05,
      sway: Math.random() * Math.PI * 2, spin: (Math.random() - .5) * .04,
      color: petalColors[Math.floor(Math.random() * petalColors.length)] };
  }
  for (let i = 0; i < 42; i++) petals.push(spawnPetal(true));
  function drawPetals() {
    if (!isAnimating || document.hidden) { animationFrameId = null; return; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    petals = petals.map((p) => {
      p.y += p.speed; p.sway += .012; p.x += Math.sin(p.sway) * .7;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.sway);
      ctx.fillStyle = p.color; ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      return p.y > innerHeight + 24 ? spawnPetal() : p;
    });
    animationFrameId = requestAnimationFrame(drawPetals);
  }
  function startAnimation() {
    if (isAnimating && !animationFrameId && !document.hidden) {
      animationFrameId = requestAnimationFrame(drawPetals);
    }
  }
  const heroSection = document.querySelector(".hero");
  if (heroSection) {
    const heroObserver = new IntersectionObserver((entries) => {
      isAnimating = entries[0].isIntersecting;
      if (isAnimating) startAnimation();
      else if (animationFrameId) { cancelAnimationFrame(animationFrameId); animationFrameId = null; }
    }, { threshold: 0 });
    heroObserver.observe(heroSection);
  } else { isAnimating = true; startAnimation(); }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && isAnimating) startAnimation();
  });
}

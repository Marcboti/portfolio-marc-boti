
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(opened));
    toggle.textContent = opened ? "✕" : "☰";
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "☰";
  }));
}
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

const fieldSlideshow = document.querySelector("[data-field-slideshow]");
if (fieldSlideshow) {
  const slidesByGroup = new Map();
  Array.from(fieldSlideshow.querySelectorAll("[data-field-slide]")).forEach((slide, index) => {
    const group = slide.dataset.slideGroup || `slide-${index}`;
    if (!slidesByGroup.has(group)) slidesByGroup.set(group, []);
    slidesByGroup.get(group).push(slide);
  });

  const slides = [];
  let previousGroup = "";
  while (slidesByGroup.size) {
    const remainingCount = Array.from(slidesByGroup.values())
      .reduce((total, groupSlides) => total + groupSlides.length, 0);
    const maxRemainingGroupSize = Math.ceil((remainingCount - 1) / 2);
    const candidates = Array.from(slidesByGroup.entries()).filter(([group]) => {
      if (group === previousGroup) return false;
      return Array.from(slidesByGroup.entries()).every(([otherGroup, groupSlides]) => (
        groupSlides.length - Number(otherGroup === group) <= maxRemainingGroupSize
      ));
    });

    if (!candidates.length) {
      throw new Error("Unable to order slideshow images without adjacent duplicates.");
    }

    const [group, groupSlides] = candidates[Math.floor(Math.random() * candidates.length)];
    const selected = Math.floor(Math.random() * groupSlides.length);
    slides.push(groupSlides.splice(selected, 1)[0]);
    if (!groupSlides.length) slidesByGroup.delete(group);
    previousGroup = group;
  }

  slides.forEach(slide => fieldSlideshow.appendChild(slide));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;
  let timer;

  const loadSlideImage = slide => {
    const image = slide.querySelector("img");
    if (image.dataset.src) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }
  };

  const showSlide = index => {
    activeIndex = (index + slides.length) % slides.length;
    loadSlideImage(slides[activeIndex]);
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.setAttribute("aria-label", `${slideIndex + 1} sur ${slides.length}`);
    });
    loadSlideImage(slides[(activeIndex + 1) % slides.length]);
  };

  const updateTimer = () => {
    window.clearInterval(timer);
    if (!reducedMotion.matches) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
    }
  };

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", updateTimer);
  } else {
    reducedMotion.addListener(updateTimer);
  }
  showSlide(activeIndex);
  updateTimer();
}

const partnerToggle = document.querySelector(".partner-toggle");
const partnerMarquee = document.querySelector(".partner-marquee");
if (partnerToggle && partnerMarquee) {
  partnerToggle.addEventListener("click", () => {
    const paused = partnerToggle.getAttribute("aria-pressed") !== "true";
    partnerToggle.setAttribute("aria-pressed", String(paused));
    partnerToggle.textContent = paused ? "Reprendre le défilement" : "Mettre en pause le défilement";
    partnerMarquee.classList.toggle("is-paused", paused);
  });
}

const map = document.querySelector(".tour-map");
if (map) {
  const cityDetails = {
    korhogo: {
      name: "Korhogo",
      status: "Édition réalisée",
      description: "Première étape du Digital Tour : environ 100 jeunes sensibilisés et formés."
    },
    daloa: {
      name: "Daloa",
      status: "Édition réalisée",
      description: "La deuxième édition a rassemblé 214 étudiants à l’Université Jean Lorougnon Guédé."
    },
    agboville: {
      name: "Agboville",
      status: "Prochaine étape",
      description: "Ville annoncée pour une prochaine édition du Digital Tour."
    },
    bondoukou: {
      name: "Bondoukou",
      status: "Prochaine étape",
      description: "Ville annoncée pour une prochaine édition du Digital Tour."
    }
  };
  const cityName = map.querySelector("[data-city-name]");
  const cityStatus = map.querySelector("[data-city-status]");
  const cityDescription = map.querySelector("[data-city-description]");

  map.querySelectorAll("[data-city]").forEach(marker => {
    marker.addEventListener("click", () => {
      const city = cityDetails[marker.dataset.city];
      if (!city) return;

      map.querySelectorAll("[data-city]").forEach(item => {
        item.setAttribute("aria-pressed", String(item === marker));
      });
      cityName.textContent = city.name;
      cityStatus.textContent = city.status;
      cityDescription.textContent = city.description;
    });
  });
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  document.documentElement.classList.add("reveal-animations");
  revealElements.forEach(el => observer.observe(el));
} else {
  revealElements.forEach(el => el.classList.add("visible"));
}

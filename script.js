// ========================================
// 1. MOBILE NAVIGATION
// ========================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navItems = document.querySelectorAll(".nav-link");

function setMenuState(isOpen) {
    if (!menuToggle || !navLinks) return;

    navLinks.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    const icon = menuToggle.querySelector("i");
    if (icon) {
        icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    } else {
        menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    }
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", event => {
        event.stopPropagation();
        setMenuState(!navLinks.classList.contains("active"));
    });

    navItems.forEach(link => {
        link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("click", event => {
        if (!navLinks.classList.contains("active")) return;
        if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
            setMenuState(false);
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navLinks.classList.contains("active")) {
            setMenuState(false);
            menuToggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768 && navLinks.classList.contains("active")) {
            setMenuState(false);
        }
    });
}


// ========================================
// 2. THEME TOGGLE (LIGHT / DARK)
// ========================================

const themeToggle = document.getElementById("themeToggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (themeToggle) {
        const isDark = theme === "dark";
        themeToggle.innerHTML = isDark
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }

    if (themeMeta) {
        themeMeta.setAttribute("content", theme === "dark" ? "#0F100F" : "#FAFAFA");
    }
}

applyTheme(document.documentElement.getAttribute("data-theme") || "light");

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        try {
            localStorage.setItem("portfolio-theme", next);
        } catch (e) {
            // Storage unavailable; apply for this session only
        }
        applyTheme(next);
    });
}


// ========================================
// 3. SCROLL PROGRESS, HEADER & ACTIVE LINK
// ========================================

const header = document.getElementById("header");
const scrollProgress = document.getElementById("scrollProgress");
const sections = document.querySelectorAll("main section[id]");
const navSectionIds = new Set(
    Array.from(navItems).map(link => link.getAttribute("href").slice(1))
);

let scrollTicking = false;

function handleScrollUI() {
    const scrollY = window.scrollY;
    const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

    // Header elevation
    if (header) {
        header.classList.toggle("scrolled", scrollY > 12);
    }

    // Progress bar
    if (scrollProgress) {
        const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
        scrollProgress.style.width = `${progress}%`;
    }

    // Active navigation link (skip sections without a nav item so highlight never drops)
    let currentSection = "home";

    if (docHeight > 0 && scrollY >= docHeight - 20) {
        currentSection = "contact";
    } else {
        sections.forEach(section => {
            const id = section.getAttribute("id");
            if (!navSectionIds.has(id)) return;

            if (scrollY >= section.offsetTop - 150) {
                currentSection = id;
            }
        });
    }

    navItems.forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${currentSection}`
        );
    });

    scrollTicking = false;
}

window.addEventListener(
    "scroll",
    () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(handleScrollUI);
            scrollTicking = true;
        }
    },
    { passive: true }
);

handleScrollUI();


// ========================================
// 4. SCROLL REVEAL ANIMATIONS
// ========================================

const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealGroups = [
    ".section-heading",
    ".about-main",
    ".about-info",
    ".skill-card",
    ".experience-card",
    ".education-card",
    ".project-card",
    ".strength-card",
    ".contact-info",
    ".contact-form"
];

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealGroups.forEach(selector => {
        document.querySelectorAll(selector).forEach((el, index) => {
            el.classList.add("reveal");
            el.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 65}ms`);
            observer.observe(el);
        });
    });
}


// ========================================
// 5. TOAST NOTIFICATION
// ========================================

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// ========================================
// 6. DYNAMIC COPYRIGHT YEAR
// ========================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// ========================================
// 7. CONTACT FORM
// ========================================

const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

// Contact form recipient email
const recipientEmail = "m.arunkrish077@gmail.com";

if (contactForm && formNote) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !subject || !message) {
            formNote.textContent = "Please complete all fields.";
            showToast("Please complete all required fields.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            formNote.textContent = "Please enter a valid email address.";
            showToast("Please enter a valid email address.");
            return;
        }

        const mailSubject = encodeURIComponent(subject);
        const mailBody = encodeURIComponent(
            `Name: ${name}\n` +
            `Email: ${email}\n\n` +
            `Message:\n${message}`
        );

        const mailURL =
            `mailto:${recipientEmail}?subject=${mailSubject}&body=${mailBody}`;

        formNote.textContent =
            "Opening your email application. Please send the prepared message.";
        showToast("Opening your email client...");

        window.location.href = mailURL;
    });
}


// ========================================
// 8. SMOOTH SCROLLING & DEMO LINK GUARD
// ========================================

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (event) {
        const targetId = this.getAttribute("href");

        if (targetId === "#") {
            event.preventDefault();
            if (this.classList.contains("demo-link")) {
                showToast("Live demo link will be added soon.");
            }
            return;
        }

        const target = document.querySelector(targetId);

        if (target) {
            event.preventDefault();
            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        }
    });
});


// ========================================
// 9. CERTIFICATE PREVIEW MODAL
// ========================================

const certModal = document.getElementById("certModal");
const certModalImg = document.getElementById("certModalImg");
const certModalBody = certModal ? certModal.querySelector(".cert-modal-body") : null;
const certModalTitle = document.getElementById("certModalTitle");
const certModalMeta = document.getElementById("certModalMeta");
const certModalLink = document.getElementById("certModalLink");
const certTriggers = document.querySelectorAll(".cert-trigger");
const certImageCache = new Map();
let lastCertTrigger = null;
let certLoadToken = 0;

function preloadCertificate(src) {
    if (!src || certImageCache.has(src)) return;
    const preImg = new Image();
    preImg.decoding = "async";
    preImg.src = src;
    certImageCache.set(src, preImg);
}

// Preload all certificate images in the background so opening is instant
certTriggers.forEach(trigger => {
    preloadCertificate(trigger.dataset.certSrc);
});

function showModalImage(imgEl, bodyEl, src, alt, getToken, expectedToken) {
    if (!imgEl) return;

    if (bodyEl) {
        bodyEl.classList.remove("is-loaded");
        bodyEl.classList.add("is-loading");
    }

    // Clear the previous bitmap immediately so it never flashes before the new image loads
    imgEl.onload = null;
    imgEl.onerror = null;
    imgEl.removeAttribute("src");
    imgEl.alt = alt;

    const reveal = () => {
        if (getToken() !== expectedToken) return;
        if (bodyEl) {
            bodyEl.classList.remove("is-loading");
            bodyEl.classList.add("is-loaded");
        }
    };

    const fail = () => {
        if (getToken() !== expectedToken) return;
        if (bodyEl) {
            bodyEl.classList.remove("is-loading");
            bodyEl.classList.remove("is-loaded");
        }
        showToast("Could not load image preview.");
    };

    imgEl.onload = () => {
        if (typeof imgEl.decode === "function") {
            imgEl.decode().then(reveal).catch(reveal);
        } else {
            reveal();
        }
    };
    imgEl.onerror = fail;
    imgEl.src = src;

    if (imgEl.complete && imgEl.naturalWidth > 0) {
        reveal();
    }
}

function clearModalImage(imgEl, bodyEl) {
    if (imgEl) {
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.removeAttribute("src");
    }
    if (bodyEl) {
        bodyEl.classList.remove("is-loading", "is-loaded");
    }
}

function openCertModal(trigger) {
    if (!certModal || !certModalImg) return;

    const src = trigger.dataset.certSrc;
    const title = trigger.dataset.certTitle || "Certificate";
    const meta = trigger.dataset.certMeta || "";
    const token = ++certLoadToken;

    lastCertTrigger = trigger;
    if (certModalTitle) certModalTitle.textContent = title;
    if (certModalMeta) certModalMeta.textContent = meta;
    if (certModalLink) certModalLink.href = src;

    certModal.classList.add("open");
    certModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    showModalImage(certModalImg, certModalBody, src, title, () => certLoadToken, token);

    const closeBtn = certModal.querySelector(".cert-modal-close");
    if (closeBtn) closeBtn.focus();
}

function closeCertModal() {
    if (!certModal || !certModal.classList.contains("open")) return;

    certLoadToken += 1;
    certModal.classList.remove("open");
    certModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    clearModalImage(certModalImg, certModalBody);

    if (lastCertTrigger) {
        lastCertTrigger.focus();
        lastCertTrigger = null;
    }
}

if (certModal) {
    certTriggers.forEach(trigger => {
        trigger.addEventListener("click", () => openCertModal(trigger));
    });

    certModal.querySelectorAll("[data-cert-close]").forEach(el => {
        el.addEventListener("click", closeCertModal);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && certModal.classList.contains("open")) {
            closeCertModal();
        }
    });
}


// ========================================
// 10. PROFILE IMAGE FALLBACK
// ========================================

const heroImageWrap = document.querySelector(".hero-image");
const profileImage = document.querySelector(".hero-image img");

function showProfileFallback() {
    if (heroImageWrap) {
        heroImageWrap.classList.add("img-missing");
    }
}

if (profileImage) {
    profileImage.addEventListener("error", showProfileFallback);

    // Handle images that already failed before the listener attached
    if (profileImage.complete && profileImage.naturalWidth === 0) {
        showProfileFallback();
    }
}


// ========================================
// 11. INTERACTIVE CARD SPOTLIGHT & HERO PARALLAX
// ========================================

if (!prefersReducedMotion) {
    const spotlightCards = document.querySelectorAll(
        ".skill-card, .project-card, .experience-card, .strength-card"
    );

    spotlightCards.forEach(card => {
        card.addEventListener("pointermove", event => {
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty("--mx", `${x}%`);
            card.style.setProperty("--my", `${y}%`);
        });
    });

    if (heroImageWrap) {
        const heroSection = document.getElementById("home");
        if (heroSection) {
            heroSection.addEventListener("pointermove", event => {
                if (window.innerWidth < 992) return;
                const rect = heroSection.getBoundingClientRect();
                const moveX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
                const moveY = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
                heroImageWrap.style.translate = `${moveX}px ${moveY}px`;
            });

            heroSection.addEventListener("pointerleave", () => {
                heroImageWrap.style.translate = "";
            });
        }
    }
}


// ========================================
// 12. PROJECT IMAGE SLIDERS & LIGHTBOX
// ========================================

const projectLightbox = document.getElementById("projectLightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxBody = projectLightbox ? projectLightbox.querySelector(".cert-modal-body") : null;
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxMeta = document.getElementById("lightboxMeta");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let activeLightboxState = null;
let lightboxLoadToken = 0;

function renderLightboxSlide() {
    if (!activeLightboxState || !lightboxImg) return;
    const { slides, index, projectTitle } = activeLightboxState;
    const slide = slides[index];
    const img = slide.querySelector("img");
    const caption = slide.dataset.caption || `Screenshot ${index + 1}`;
    const src = img.getAttribute("src");
    const token = ++lightboxLoadToken;

    if (lightboxTitle) lightboxTitle.textContent = projectTitle;
    if (lightboxMeta) lightboxMeta.textContent = `${caption} (${index + 1} / ${slides.length})`;

    showModalImage(
        lightboxImg,
        lightboxBody,
        src,
        `${projectTitle} – ${caption}`,
        () => lightboxLoadToken,
        token
    );
}

function openProjectLightbox(slider, startIndex) {
    if (!projectLightbox || !lightboxImg) return;
    const allSlides = Array.from(slider.querySelectorAll(".slider-slide"));
    const loadedSlides = allSlides.filter(s => !s.classList.contains("img-missing"));
    if (!loadedSlides.length) return;

    const clickedSlide = allSlides[startIndex];
    const mappedIndex = Math.max(0, loadedSlides.indexOf(clickedSlide));
    const card = slider.closest(".project-card");
    const projectTitle = card && card.querySelector("h3")
        ? card.querySelector("h3").textContent.trim()
        : "Project Screenshot";

    activeLightboxState = {
        slides: loadedSlides,
        index: mappedIndex,
        projectTitle,
        trigger: clickedSlide
    };

    const showNav = loadedSlides.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = showNav ? "flex" : "none";
    if (lightboxNext) lightboxNext.style.display = showNav ? "flex" : "none";

    renderLightboxSlide();
    projectLightbox.classList.add("open");
    projectLightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    const closeBtn = projectLightbox.querySelector(".cert-modal-close");
    if (closeBtn) closeBtn.focus();
}

function closeProjectLightbox() {
    if (!projectLightbox || !projectLightbox.classList.contains("open")) return;
    lightboxLoadToken += 1;
    projectLightbox.classList.remove("open");
    projectLightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    clearModalImage(lightboxImg, lightboxBody);
    activeLightboxState = null;
}

if (projectLightbox) {
    projectLightbox.querySelectorAll("[data-lightbox-close]").forEach(el => {
        el.addEventListener("click", closeProjectLightbox);
    });

    if (lightboxPrev) {
        lightboxPrev.addEventListener("click", () => {
            if (!activeLightboxState) return;
            const len = activeLightboxState.slides.length;
            activeLightboxState.index = (activeLightboxState.index - 1 + len) % len;
            renderLightboxSlide();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener("click", () => {
            if (!activeLightboxState) return;
            const len = activeLightboxState.slides.length;
            activeLightboxState.index = (activeLightboxState.index + 1) % len;
            renderLightboxSlide();
        });
    }

    document.addEventListener("keydown", event => {
        if (!projectLightbox.classList.contains("open")) return;
        if (event.key === "Escape") {
            closeProjectLightbox();
        } else if (event.key === "ArrowLeft" && lightboxPrev) {
            lightboxPrev.click();
        } else if (event.key === "ArrowRight" && lightboxNext) {
            lightboxNext.click();
        }
    });
}

document.querySelectorAll(".project-slider").forEach(slider => {
    const track = slider.querySelector(".slider-track");
    const slides = Array.from(slider.querySelectorAll(".slider-slide"));
    const prevBtn = slider.querySelector(".slider-prev");
    const nextBtn = slider.querySelector(".slider-next");
    const dotsContainer = slider.querySelector(".slider-dots");
    const captionEl = slider.querySelector(".slider-caption");
    const counterEl = slider.querySelector(".slider-counter");
    const autoplayDelay = Number(slider.dataset.autoplay) || 0;

    if (!track || !slides.length) return;

    let current = 0;
    let autoplayTimer = null;

    // Graceful placeholder fallback for screenshots not added yet
    slides.forEach((slide, idx) => {
        const img = slide.querySelector("img");
        if (!img) return;

        const markMissing = () => slide.classList.add("img-missing");
        img.addEventListener("error", markMissing);
        if (img.complete && img.naturalWidth === 0) {
            markMissing();
        }

        img.addEventListener("click", () => {
            if (!slide.classList.contains("img-missing")) {
                openProjectLightbox(slider, idx);
            }
        });
    });

    // Build dot indicators
    const dots = slides.map((slide, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
        dot.setAttribute("aria-selected", idx === 0 ? "true" : "false");
        dot.addEventListener("click", () => goTo(idx, true));
        if (dotsContainer) dotsContainer.appendChild(dot);
        return dot;
    });

    function goTo(index, userAction = false) {
        current = (index + slides.length) % slides.length;
        track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;

        const caption = slides[current].dataset.caption || `Slide ${current + 1}`;
        if (captionEl) captionEl.textContent = caption;
        if (counterEl) counterEl.textContent = `${current + 1} / ${slides.length}`;

        dots.forEach((dot, idx) => {
            const active = idx === current;
            dot.classList.toggle("active", active);
            dot.setAttribute("aria-selected", active ? "true" : "false");
        });

        if (userAction) {
            restartAutoplay();
        }
    }

    function startAutoplay() {
        if (prefersReducedMotion || !autoplayDelay || autoplayTimer) return;
        autoplayTimer = window.setInterval(() => goTo(current + 1), autoplayDelay);
    }

    function stopAutoplay() {
        if (!autoplayTimer) return;
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
    }

    function restartAutoplay() {
        stopAutoplay();
        startAutoplay();
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1, true));

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const viewport = slider.querySelector(".slider-viewport");
    if (viewport) {
        viewport.addEventListener("touchstart", e => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        viewport.addEventListener("touchend", e => {
            touchEndX = e.changedTouches[0].screenX;
            const delta = touchStartX - touchEndX;
            if (Math.abs(delta) > 45) {
                goTo(delta > 0 ? current + 1 : current - 1, true);
            }
        }, { passive: true });
    }

    // Keyboard navigation when focused inside slider
    slider.setAttribute("tabindex", "0");
    slider.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") goTo(current - 1, true);
        if (e.key === "ArrowRight") goTo(current + 1, true);
    });

    // Pause autoplay on hover/focus
    slider.addEventListener("mouseenter", stopAutoplay);
    slider.addEventListener("mouseleave", startAutoplay);
    slider.addEventListener("focusin", stopAutoplay);
    slider.addEventListener("focusout", startAutoplay);

    goTo(0);
    startAutoplay();
});

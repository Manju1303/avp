// Inline Lucide SVGs for dynamic UI controls (zero external JS dependency)
const SVG_ICONS = {
    chevronUp: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    menu: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    loader: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide animate-spin" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>'
};

// Toast notification helper (replaces alert() for better UX)
function showToast(message, type = 'success') {
    const existing = document.getElementById('amch-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'amch-toast';
    toast.style.cssText = `
        position: fixed; top: 20px; right: 20px; z-index: 99999;
        background: ${type === 'success' ? '#16a34a' : '#dc2626'};
        color: #fff; padding: 14px 20px; border-radius: 10px;
        font-family: Inter, sans-serif; font-size: 14px; font-weight: 500;
        max-width: 320px; box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        transform: translateX(120%); transition: transform 0.3s ease;
        line-height: 1.5; cursor: pointer;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });
    const hide = () => { toast.style.transform = 'translateX(120%)'; setTimeout(() => toast.remove(), 300); };
    setTimeout(hide, 4000);
    toast.addEventListener('click', hide);
}

// Arockia Medical Centre, Emergency & Trauma Care - Main JS
document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const topbar = document.querySelector('.topbar');

    const getHeaderOffset = () => {
        const headerH = header ? header.offsetHeight : 76;
        const topbarH = (topbar && getComputedStyle(topbar).display !== 'none') ? topbar.offsetHeight : 0;
        return headerH + topbarH + 8;
    };

    // 1. Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offsetPosition = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
                window.scrollTo({
                    top: Math.max(0, offsetPosition),
                    behavior: 'smooth'
                });
            }
        });
    });

    // 2. Scroll-triggered animations (GPU-composited smooth reveal)
    const revealElements = document.querySelectorAll(
        '.section-title, .google-reviews-badge, ' +
        '.speciality-card, .dept-card, .facility-card, .affordable-card, ' +
        '.emergency-card, .elderly-feature, .why-card, .info-item, .tech-item, .testimonial-card'
    );

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    el.classList.add('visible');
                    observer.unobserve(el);
                    setTimeout(() => { el.style.transitionDelay = ''; }, 650);
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -20px 0px'
        });

        const cols = window.innerWidth > 1150 ? 4 : (window.innerWidth > 640 ? 2 : 1);
        revealElements.forEach((el, index) => {
            if (!el.classList.contains('section-title') && !el.classList.contains('google-reviews-badge')) {
                el.style.transitionDelay = `${(index % cols) * 0.06}s`;
            }
            observer.observe(el);
        });
    } else {
        revealElements.forEach(el => el.classList.add('visible'));
    }

    // 3. Hero Slider Logic
    const slides = document.querySelectorAll('.hero .slide');
    const dotsContainer = document.getElementById('sliderDots');
    let currentSlide = 0;
    let slideInterval;

    if (slides.length > 0 && dotsContainer) {
        const dots = [];
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `dot ${i === 0 ? 'active' : ''}`;
            dot.setAttribute('aria-label', `Show slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
            dots.push(dot);
        });

        const goToSlide = (n) => {
            slides[currentSlide].classList.remove('active');
            dots[currentSlide].classList.remove('active');
            currentSlide = (n + slides.length) % slides.length;
            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
            resetInterval();
        };

        const nextSlide = () => goToSlide(currentSlide + 1);

        const resetInterval = () => {
            clearInterval(slideInterval);
            if (!document.hidden) {
                slideInterval = setInterval(nextSlide, 5000);
            }
        };

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(slideInterval);
            } else {
                resetInterval();
            }
        });

        resetInterval();
    }

    // 4. Back to Top Button
    const backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.className = 'back-to-top';
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.innerHTML = SVG_ICONS.chevronUp;
    document.body.appendChild(backToTop);

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 5. Consolidated rAF-throttled Passive Scroll Handler (Header + Floating Controls + ScrollSpy)
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navItems = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const whatsappFloat = document.querySelector('.whatsapp-float');
    let sectionOffsets = [];
    let lastScrolled = null;
    let lastWhatsappVisible = null;
    let lastBackToTop = null;
    let lastActiveId = null;
    let scrollTicking = false;

    const computeSectionOffsets = () => {
        sectionOffsets = sections.map(section => ({
            id: section.getAttribute('id'),
            top: section.offsetTop
        }));
    };

    const handleScrollFrame = () => {
        scrollTicking = false;
        const y = window.scrollY;

        if (header) {
            const isScrolled = y > 50;
            if (isScrolled !== lastScrolled) {
                header.classList.toggle('scrolled', isScrolled);
                lastScrolled = isScrolled;
            }
        }

        if (whatsappFloat) {
            const showWhatsapp = y > 140;
            if (showWhatsapp !== lastWhatsappVisible) {
                whatsappFloat.classList.toggle('visible', showWhatsapp);
                lastWhatsappVisible = showWhatsapp;
            }
        }

        const showBackToTop = y > 800;
        if (showBackToTop !== lastBackToTop) {
            backToTop.classList.toggle('visible', showBackToTop);
            lastBackToTop = showBackToTop;
        }

        const pwaBanner = document.getElementById('pwa-install-banner');
        if (pwaBanner) {
            pwaBanner.classList.toggle('visible', y > 260);
            pwaBanner.classList.toggle('shifted', showBackToTop);
        }

        const spyY = y + 180;
        let current = sectionOffsets.length ? sectionOffsets[0].id : '';
        for (let i = 0; i < sectionOffsets.length; i++) {
            if (spyY >= sectionOffsets[i].top) {
                current = sectionOffsets[i].id;
            } else {
                break;
            }
        }

        if (current !== lastActiveId) {
            lastActiveId = current;
            navItems.forEach(item => {
                item.classList.toggle('active', item.getAttribute('href') === `#${current}`);
            });
        }
    };

    const onScroll = () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(handleScrollFrame);
        }
    };

    computeSectionOffsets();
    handleScrollFrame();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('load', () => {
        computeSectionOffsets();
        handleScrollFrame();
    });
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            computeSectionOffsets();
            handleScrollFrame();
        }, 150);
    }, { passive: true });

    // 6. Mobile Menu Logic
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    const navOverlay = document.getElementById('navOverlay');

    if (mobileMenuBtn && navLinks && navOverlay) {
        const toggleMenu = (forceClose = false) => {
            const shouldOpen = forceClose ? false : !navLinks.classList.contains('open');
            navLinks.classList.toggle('open', shouldOpen);
            navOverlay.classList.toggle('open', shouldOpen);
            document.body.style.overflow = shouldOpen ? 'hidden' : '';
            mobileMenuBtn.innerHTML = shouldOpen ? SVG_ICONS.x : SVG_ICONS.menu;
        };

        mobileMenuBtn.addEventListener('click', () => toggleMenu(false));
        navOverlay.addEventListener('click', () => toggleMenu(true));

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('open')) toggleMenu(true);
            });
        });
    }

    // 7. Form Submission Handling
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;

            const formData = new FormData(contactForm);
            const phone = formData.get('Phone');
            const phoneRegex = /^[0-9]{10,15}$/;

            if (phone && !phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
                showToast('Please enter a valid 10-digit phone number.', 'error');
                return;
            }

            btn.innerHTML = `${SVG_ICONS.loader} Sending...`;
            btn.disabled = true;

            fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: { 'Accept': 'application/json' }
            })
            .then(response => {
                if (response.ok) {
                    showToast('Thank you! Your appointment request has been sent successfully.', 'success');
                    contactForm.reset();
                } else {
                    showToast('Submission failed. Please try again or call us directly.', 'error');
                }
            })
            .catch(() => showToast('Network error. Please check your connection.', 'error'))
            .finally(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            });
        });
    }
});

// 8. PWA Service Worker Registration & Custom Install Prompt
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .catch(err => console.error('PWA Service Worker registration failed:', err));
    });
}

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    try {
        if (localStorage.getItem('amch_pwa_dismissed') === '1') return;
    } catch (_) {}

    const mountBanner = () => {
        if (!deferredPrompt || document.getElementById('pwa-install-banner')) return;
        const banner = document.createElement('div');
        banner.id = 'pwa-install-banner';
        banner.className = 'pwa-install-banner' + (window.scrollY > 260 ? ' visible' : '') + (window.scrollY > 800 ? ' shifted' : '');
        banner.innerHTML = `
            <img src="icons/icon-192.png" alt="Arockia Hospital" width="38" height="38">
            <div class="pwa-install-info">
                <div class="pwa-install-title">Install Arockia App</div>
                <div class="pwa-install-sub">24/7 quick access</div>
            </div>
            <button id="pwa-install-btn" class="pwa-install-btn" type="button">Install</button>
            <button id="pwa-close-btn" class="pwa-close-btn" type="button" aria-label="Close install banner">&times;</button>
        `;
        document.body.appendChild(banner);

        document.getElementById('pwa-install-btn').addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                await deferredPrompt.userChoice;
                deferredPrompt = null;
            }
            banner.remove();
        });

        document.getElementById('pwa-close-btn').addEventListener('click', () => {
            try { localStorage.setItem('amch_pwa_dismissed', '1'); } catch (_) {}
            banner.remove();
        });
    };

    mountBanner();
});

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
        transform: translateX(120%); transition: transform 0.35s ease;
        line-height: 1.5; cursor: pointer;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });
    const hide = () => { toast.style.transform = 'translateX(120%)'; setTimeout(() => toast.remove(), 350); };
    setTimeout(hide, 4000);
    toast.addEventListener('click', hide);
}

// Arockia Medical Centre, Emergency & Trauma Care - Main JS
// Optimized for performance, accessibility, and smooth user experience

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

    // 2. Scroll-triggered animations (Reveal on Scroll)
    const revealElements = document.querySelectorAll(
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
                    // Clear stagger delay after reveal so hover transitions stay snappy
                    setTimeout(() => { el.style.transitionDelay = ''; }, 900);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -30px 0px'
        });

        const cols = window.innerWidth > 992 ? 3 : (window.innerWidth > 600 ? 2 : 1);
        revealElements.forEach((el, index) => {
            el.style.transitionDelay = `${(index % cols) * 0.08}s`;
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
    backToTop.innerHTML = '<i data-lucide="chevron-up"></i>';
    document.body.appendChild(backToTop);

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // 5. Consolidated rAF-throttled Passive Scroll Handler (Header + Back-to-Top + ScrollSpy)
    const sections = Array.from(document.querySelectorAll('section[id]'));
    const navItems = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    let sectionOffsets = [];
    let lastScrolled = null;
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

        const showBackToTop = y > 800;
        if (showBackToTop !== lastBackToTop) {
            backToTop.classList.toggle('visible', showBackToTop);
            lastBackToTop = showBackToTop;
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

            const icon = mobileMenuBtn.querySelector('i, svg');
            if (icon) {
                mobileMenuBtn.innerHTML = `<i data-lucide="${shouldOpen ? 'x' : 'menu'}"></i>`;
                if (window.lucide) lucide.createIcons({ root: mobileMenuBtn });
            }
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

            btn.innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i> Sending...';
            btn.disabled = true;
            if (window.lucide) lucide.createIcons({ root: btn });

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
                if (window.lucide) lucide.createIcons({ root: btn });
            });
        });
    }

    // Initialize icons
    if (window.lucide) {
        lucide.createIcons();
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

    if (!document.getElementById('pwa-install-banner')) {
        const banner = document.createElement('div');
        banner.id = 'pwa-install-banner';
        banner.className = 'pwa-install-banner';
        banner.innerHTML = `
            <img src="icons/icon-192.png" alt="Arockia Hospital" width="42" height="42">
            <div class="pwa-install-info">
                <div class="pwa-install-title">Install Arockia Hospital App</div>
                <div class="pwa-install-sub">Quick 24/7 access &amp; offline support</div>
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
            banner.remove();
        });
    }
});

// Inline Lucide SVGs for dynamic UI controls
const SVG_ICONS = {
    chevronUp: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    menu: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    loader: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide animate-spin" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>'
};

function showToast(message, type = 'success') {
    const existing = document.getElementById('amch-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'amch-toast';
    toast.setAttribute('role', 'status');
    toast.style.cssText = `
        position: fixed; top: 20px; right: 20px; z-index: 99999;
        background: ${type === 'success' ? '#087E83' : '#C62828'};
        color: #fff; padding: 14px 18px; border-radius: 10px;
        font-family: Inter, sans-serif; font-size: 14px; font-weight: 500;
        max-width: 340px; box-shadow: 0 12px 28px rgba(18,51,74,0.22);
        transform: translateX(120%); transition: transform 0.28s ease;
        line-height: 1.5; cursor: pointer;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });
    const hide = () => { toast.style.transform = 'translateX(120%)'; setTimeout(() => toast.remove(), 280); };
    setTimeout(hide, 5000);
    toast.addEventListener('click', hide);
}

document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const topbar = document.querySelector('.topbar');
    const pageLoadTime = Date.now();

    const getHeaderOffset = () => {
        const headerH = header ? header.offsetHeight : 74;
        const topbarH = (topbar && getComputedStyle(topbar).display !== 'none') ? topbar.offsetHeight : 0;
        return headerH + topbarH + 10;
    };

    // 1. Smooth Anchor Scrolling & Department Pre-Selection
    const deptSelect = document.getElementById('departmentSelect');
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;

            const dept = this.getAttribute('data-dept');
            if (dept && deptSelect) {
                deptSelect.value = dept;
            }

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

    // 2. Restrained Scroll Reveal Animations (subtle per-row stagger, clears delay after reveal)
    const revealElements = Array.from(document.querySelectorAll('.reveal'));
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    el.classList.add('visible');
                    observer.unobserve(el);
                    setTimeout(() => { el.style.transitionDelay = ''; }, 700);
                }
            });
        }, {
            threshold: 0.01,
            rootMargin: '0px 0px 40px 0px'
        });

        revealElements.forEach((el) => {
            const parent = el.parentElement;
            if (parent && (parent.classList.contains('specialities-grid') || parent.classList.contains('facilities-grid') || parent.classList.contains('gallery-grid') || parent.classList.contains('trust-grid'))) {
                const idx = Array.prototype.indexOf.call(parent.children, el);
                const cols = parent.classList.contains('specialities-grid') || parent.classList.contains('trust-grid') ? 4 : 3;
                el.style.transitionDelay = `${(idx % cols) * 65}ms`;
            }
            observer.observe(el);
        });
    } else {
        revealElements.forEach(el => el.classList.add('visible'));
    }

    // 2b. Hero Four-Slide Accessible Carousel
    const initHeroSlideshow = () => {
        const slideshow = document.getElementById('heroSlideshow');
        if (!slideshow) return;

        const slides = Array.from(slideshow.querySelectorAll('.hero-slide'));
        const dots = Array.from(slideshow.querySelectorAll('.hero-slider-dot'));
        const prevBtn = document.getElementById('heroPrevBtn');
        const nextBtn = document.getElementById('heroNextBtn');
        if (slides.length < 2) return;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let currentIndex = 0;
        let autoplayTimer = null;
        let isHovered = false;
        let isFocused = false;
        let touchStartX = 0;
        let touchStartY = 0;

        const goToSlide = (nextIdx) => {
            const targetIdx = (nextIdx + slides.length) % slides.length;
            if (targetIdx === currentIndex) return;

            slides[currentIndex].classList.remove('is-active');
            slides[currentIndex].setAttribute('aria-hidden', 'true');
            if (dots[currentIndex]) {
                dots[currentIndex].classList.remove('is-active');
                dots[currentIndex].setAttribute('aria-selected', 'false');
            }

            currentIndex = targetIdx;
            slides[currentIndex].classList.add('is-active');
            slides[currentIndex].setAttribute('aria-hidden', 'false');
            if (dots[currentIndex]) {
                dots[currentIndex].classList.add('is-active');
                dots[currentIndex].setAttribute('aria-selected', 'true');
            }
        };

        const stopAutoplay = () => {
            if (autoplayTimer !== null) {
                clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        };

        const startAutoplay = () => {
            stopAutoplay();
            if (isHovered || isFocused || document.hidden || reducedMotionQuery.matches) return;
            autoplayTimer = setInterval(() => {
                goToSlide(currentIndex + 1);
            }, 5000);
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                goToSlide(currentIndex - 1);
                startAutoplay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                goToSlide(currentIndex + 1);
                startAutoplay();
            });
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                goToSlide(idx);
                startAutoplay();
            });
        });

        slideshow.addEventListener('mouseenter', () => {
            isHovered = true;
            stopAutoplay();
        });

        slideshow.addEventListener('mouseleave', () => {
            isHovered = false;
            startAutoplay();
        });

        slideshow.addEventListener('focusin', () => {
            isFocused = true;
            stopAutoplay();
        });

        slideshow.addEventListener('focusout', (e) => {
            if (!slideshow.contains(e.relatedTarget)) {
                isFocused = false;
                startAutoplay();
            }
        });

        slideshow.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToSlide(currentIndex - 1);
                startAutoplay();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToSlide(currentIndex + 1);
                startAutoplay();
            }
        });

        slideshow.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        slideshow.addEventListener('touchend', (e) => {
            if (e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
                goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
                startAutoplay();
            }
        }, { passive: true });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoplay();
            } else {
                startAutoplay();
            }
        });

        if (typeof reducedMotionQuery.addEventListener === 'function') {
            reducedMotionQuery.addEventListener('change', startAutoplay);
        }

        startAutoplay();
    };
    initHeroSlideshow();

    // 3. Back to Top Button & Consolidated Passive ScrollSpy
    const backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.className = 'back-to-top';
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.innerHTML = SVG_ICONS.chevronUp;
    document.body.appendChild(backToTop);

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navItems = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const whatsappFloat = document.querySelector('.desktop-whatsapp-float');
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
            const isScrolled = y > 40;
            if (isScrolled !== lastScrolled) {
                header.classList.toggle('scrolled', isScrolled);
                lastScrolled = isScrolled;
            }
        }

        if (whatsappFloat) {
            const showWa = y > 220;
            if (showWa !== lastWhatsappVisible) {
                whatsappFloat.classList.toggle('visible', showWa);
                lastWhatsappVisible = showWa;
            }
        }

        const showTop = y > 700;
        if (showTop !== lastBackToTop) {
            backToTop.classList.toggle('visible', showTop);
            lastBackToTop = showTop;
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
                const href = item.getAttribute('href');
                const isMatch = href === `#${current}` || (current === 'contact' && href === '#appointment');
                item.classList.toggle('active', isMatch);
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

    // 4. Mobile Menu Navigation
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    const navOverlay = document.getElementById('navOverlay');

    if (mobileMenuBtn && navLinks && navOverlay) {
        const setMenuOpen = (open) => {
            navLinks.classList.toggle('open', open);
            navOverlay.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
            mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
            mobileMenuBtn.innerHTML = open ? SVG_ICONS.x : SVG_ICONS.menu;
        };

        mobileMenuBtn.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
        navOverlay.addEventListener('click', () => setMenuOpen(false));
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('open')) setMenuOpen(false);
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                setMenuOpen(false);
                mobileMenuBtn.focus();
            }
        });
    }

    // 5. Gallery Lightbox
    const lightbox = document.getElementById('galleryLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
    let activePhotoIdx = 0;
    let lastFocusedEl = null;

    if (lightbox && lightboxImg && galleryCards.length > 0) {
        const showPhoto = (idx) => {
            activePhotoIdx = (idx + galleryCards.length) % galleryCards.length;
            const card = galleryCards[activePhotoIdx];
            const src = card.getAttribute('data-full');
            const caption = card.getAttribute('data-caption') || '';
            const thumbImg = card.querySelector('img');
            lightboxImg.src = src;
            lightboxImg.alt = thumbImg ? thumbImg.alt : caption;
            lightboxCaption.textContent = caption;
        };

        const openLightbox = (idx, triggerEl) => {
            lastFocusedEl = triggerEl || document.activeElement;
            showPhoto(idx);
            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (lightboxClose) lightboxClose.focus();
        };

        const closeLightbox = () => {
            lightbox.classList.remove('open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            lightboxImg.src = '';
            if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
                lastFocusedEl.focus();
            }
        };

        galleryCards.forEach((card, idx) => {
            card.addEventListener('click', () => openLightbox(idx, card));
        });

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', () => showPhoto(activePhotoIdx - 1));
        if (lightboxNext) lightboxNext.addEventListener('click', () => showPhoto(activePhotoIdx + 1));

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('open')) return;
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') showPhoto(activePhotoIdx - 1);
            else if (e.key === 'ArrowRight') showPhoto(activePhotoIdx + 1);
        });
    }

    // 6. Appointment Form Validation, Duplicate Protection & Backend Confirmation
    const form = document.getElementById('appointmentForm');
    const dateInput = document.getElementById('preferredDate');
    const statusBox = document.getElementById('formStatus');
    const submitBtn = document.getElementById('appointmentSubmitBtn');

    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        dateInput.min = `${yyyy}-${mm}-${dd}`;
    }

    if (form && submitBtn) {
        let isSubmitting = false;
        let lastSubmittedFingerprint = '';
        let lastSubmittedTime = 0;

        const setStatus = (msg, type) => {
            if (!statusBox) return;
            statusBox.textContent = msg;
            statusBox.className = 'form-status ' + (type === 'success' ? 'is-success' : 'is-error');
        };

        const clearFieldErrors = () => {
            form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
        };

        const markInvalid = (el, msg) => {
            if (el) {
                el.classList.add('invalid');
                el.focus();
            }
            setStatus(msg, 'error');
            showToast(msg, 'error');
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            clearFieldErrors();
            if (statusBox) statusBox.className = 'form-status';

            if (isSubmitting) return;

            // Honeypot & basic bot timing check
            const honey = form.querySelector('input[name="_honey"]');
            if (honey && honey.value.trim() !== '') {
                setStatus('Unable to submit request. Please call 95665 66205 directly.', 'error');
                return;
            }
            if (Date.now() - pageLoadTime < 1500) {
                setStatus('Please review your appointment details before submitting.', 'error');
                return;
            }

            const nameEl = document.getElementById('patientName');
            const phoneEl = document.getElementById('patientPhone');
            const emailEl = document.getElementById('patientEmail');
            const deptEl = document.getElementById('departmentSelect');
            const msgEl = document.getElementById('patientMessage');

            const name = nameEl.value.trim();
            const rawPhone = phoneEl.value.trim();
            const digits = rawPhone.replace(/[\s\-()+]/g, '');
            const normalizedPhone = digits.replace(/^(91|0)/, '');
            const email = emailEl ? emailEl.value.trim() : '';
            const prefDate = dateInput ? dateInput.value : '';
            const dept = deptEl.value;
            const message = msgEl.value.trim();

            if (name.length < 2) {
                markInvalid(nameEl, 'Please enter the patient name (at least 2 characters).');
                return;
            }
            if (!/^[6-9][0-9]{9}$/.test(normalizedPhone)) {
                markInvalid(phoneEl, 'Please enter a valid 10-digit Indian mobile number.');
                return;
            }
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                markInvalid(emailEl, 'Please enter a valid email address or leave it blank.');
                return;
            }
            if (!prefDate || (dateInput.min && prefDate < dateInput.min)) {
                markInvalid(dateInput, 'Please select today or a future appointment date.');
                return;
            }
            if (!dept) {
                markInvalid(deptEl, 'Please select a department.');
                return;
            }
            if (message.length < 5) {
                markInvalid(msgEl, 'Please briefly describe your concern or preferred timing.');
                return;
            }

            // Prevent duplicate identical submissions within 60 seconds
            const fingerprint = `${name}|${normalizedPhone}|${prefDate}|${dept}|${message}`;
            if (fingerprint === lastSubmittedFingerprint && (Date.now() - lastSubmittedTime) < 60000) {
                setStatus('This appointment request was already submitted. Please call 95665 66205 if you need to update it.', 'error');
                return;
            }

            const formData = new FormData(form);
            formData.set('Phone', normalizedPhone);
            if (!email) formData.delete('email');

            const originalHTML = submitBtn.innerHTML;
            isSubmitting = true;
            submitBtn.disabled = true;
            submitBtn.innerHTML = `${SVG_ICONS.loader} <span>Submitting Request...</span>`;

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                let payload = null;
                try { payload = await response.json(); } catch (_) {}

                const confirmed = response.ok && (!payload || (payload.success !== false && payload.success !== 'false'));
                if (confirmed) {
                    lastSubmittedFingerprint = fingerprint;
                    lastSubmittedTime = Date.now();
                    const okMsg = 'Appointment request received. Our hospital desk will contact you shortly to confirm your slot.';
                    setStatus(okMsg, 'success');
                    showToast(okMsg, 'success');
                    form.reset();
                } else {
                    const errMsg = (payload && payload.message)
                        ? payload.message
                        : 'Could not confirm booking submission. Please call +91 95665 66205 directly.';
                    setStatus(errMsg, 'error');
                    showToast(errMsg, 'error');
                }
            } catch (_) {
                const netMsg = 'Network error while submitting your request. Please call +91 95665 66205 directly.';
                setStatus(netMsg, 'error');
                showToast(netMsg, 'error');
            } finally {
                isSubmitting = false;
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalHTML;
            }
        });
    }
});

// 7. PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .catch(err => console.error('PWA Service Worker registration failed:', err));
    });
}

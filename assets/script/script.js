// Safe localStorage helper to prevent Safari SecurityError / QuotaExceededError in Private Mode, file:// origin, and storage quotas
const safeStorage = {
    getItem: (key) => {
        try {
            return window.localStorage ? window.localStorage.getItem(key) : null;
        } catch {
            return null;
        }
    },
    setItem: (key, value) => {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch {
            // Ignore storage errors when site data is restricted
        }
    },
    removeItem: (key) => {
        try {
            if (window.localStorage) {
                window.localStorage.removeItem(key);
            }
        } catch {
            // Ignore storage errors
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('.panel-link, .mobile-nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const hamburgerMenu = document.getElementById('hamburger-menu');
    const sidePanel = document.getElementById('side-panel');
    const panelNav = sidePanel ? sidePanel.querySelector('.panel-nav') : null;
    const mobileHeader = document.getElementById('mobile-header');
    const mobileNav = document.getElementById('mobile-nav');
    const mainContent = document.querySelector('main');
    const siteFooter = document.querySelector('.site-footer');

    let isScrollingToSection = false;
    let scrollTimeout = null;

    // Helper to lock/unlock scroll and modal semantics on mobile based on navigation menu visibility
    const updateBodyScrollLock = () => {
        const isMenuVisible = Boolean(
            window.innerWidth <= 768 &&
            sidePanel &&
            sidePanel.classList.contains('active') &&
            !sidePanel.classList.contains('header-hidden')
        );

        document.body.classList.toggle('nav-menu-open', isMenuVisible);

        if (sidePanel) {
            if (isMenuVisible) {
                sidePanel.setAttribute('role', 'dialog');
                sidePanel.setAttribute('aria-modal', 'true');
            } else {
                sidePanel.removeAttribute('role');
                sidePanel.removeAttribute('aria-modal');
            }
        }

        if (mainContent) mainContent.inert = isMenuVisible;
        if (siteFooter) siteFooter.inert = isMenuVisible;
    };

    // Branding Logo click logic to toggle navigation panel
    const logoLink = document.querySelector('.logo-link');
    if (logoLink && sidePanel) {
        logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.innerWidth <= 768) {
                sidePanel.classList.toggle('active');
            } else {
                sidePanel.classList.toggle('logo-hidden');
            }
            updateBodyScrollLock();
        });
    }

    // Close mobile side panel when clicking its backdrop area or pressing Escape
    if (sidePanel) {
        sidePanel.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && (!panelNav || !panelNav.contains(e.target))) {
                sidePanel.classList.remove('active');
                updateBodyScrollLock();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && window.innerWidth <= 768 && sidePanel && sidePanel.classList.contains('active')) {
            sidePanel.classList.remove('active');
            updateBodyScrollLock();
            if (logoLink) logoLink.focus();
        }
    });

    // Touch swipe gestures for closing mobile panel (slide by finger to go back)
    let touchStartY = 0;
    let touchCurrentY = 0;
    let isDragging = false;

    if (sidePanel && panelNav) {
        sidePanel.addEventListener('touchstart', (e) => {
            if (window.innerWidth <= 768 && sidePanel.classList.contains('active')) {
                touchStartY = e.touches[0].clientY;
                touchCurrentY = touchStartY;
                isDragging = true;
                panelNav.style.transition = 'none'; // Disable transition during drag
            }
        }, { passive: true });

        sidePanel.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            touchCurrentY = e.touches[0].clientY;
            const diffY = touchCurrentY - touchStartY;

            // Only allow dragging upwards (negative diffY)
            if (diffY < 0) {
                panelNav.style.transform = `translateY(${diffY}px)`;
            }
        }, { passive: true });

        sidePanel.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            panelNav.style.transition = ''; // Restore transitions

            const diffY = touchCurrentY - touchStartY;
            // Close if dragged up by more than 60px
            if (diffY < -60) {
                sidePanel.classList.remove('active');
                updateBodyScrollLock();
            }

            // Snap back or transition out completely
            panelNav.style.transform = '';
        });
    }

    // Hamburger Dropdown (Options Menu) Logic
    const hamburgerDropdown = document.getElementById('hamburger-dropdown');

    if (hamburgerMenu && hamburgerDropdown) {
        hamburgerMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            hamburgerDropdown.classList.toggle('active');
            const isExpanded = hamburgerDropdown.classList.contains('active');
            hamburgerMenu.setAttribute('aria-expanded', isExpanded);
            hamburgerMenu.setAttribute('aria-label', isExpanded ? 'Close menu' : 'Open menu');
            hamburgerMenu.classList.toggle('open', isExpanded);

            // Hide/Show navigation panel with the hamburger menu toggle on mobile
            if (window.innerWidth <= 768 && sidePanel) {
                if (isExpanded) {
                    sidePanel.classList.add('header-hidden');
                    updateBodyScrollLock();
                } else {
                    const currentScrollY = window.scrollY;
                    if (currentScrollY <= headerThreshold || currentScrollY < lastScrollY) {
                        sidePanel.classList.remove('header-hidden');
                        updateBodyScrollLock();
                    }
                }
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!hamburgerDropdown.contains(e.target)) {
                const wasActive = hamburgerDropdown.classList.contains('active');
                hamburgerDropdown.classList.remove('active');
                hamburgerMenu.setAttribute('aria-expanded', 'false');
                hamburgerMenu.setAttribute('aria-label', 'Open menu');
                hamburgerMenu.classList.remove('open');

                // Restore navigation panel visibility if menu was closed
                if (wasActive && window.innerWidth <= 768 && sidePanel) {
                    const currentScrollY = window.scrollY;
                    if (currentScrollY <= headerThreshold || currentScrollY < lastScrollY) {
                        sidePanel.classList.remove('header-hidden');
                        updateBodyScrollLock();
                    }
                }
            }
        });
    }



    // Scroll to section on click
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetContent = document.getElementById(targetId);

            if (targetContent) {
                // Temporarily disable hiding header during smooth scroll
                isScrollingToSection = true;
                if (scrollTimeout) clearTimeout(scrollTimeout);

                // Update active state immediately on all matching buttons
                tabButtons.forEach(btn => {
                    if (btn.getAttribute('data-target') === targetId) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });

                if (mobileHeader) {
                    mobileHeader.classList.remove('header-hidden');
                    if (window.scrollY > 20) {
                        mobileHeader.classList.add('scrolling-up');
                    }
                }

                if (mobileNav) {
                    mobileNav.classList.remove('nav-hidden');
                }

                if (targetId === 'contact') {
                    const contactLayout = targetContent.querySelector('.contact-layout') || targetContent;
                    contactLayout.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    targetContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }

                // Auto-close navigation panel on mobile section click
                if (window.innerWidth <= 768 && sidePanel) {
                    sidePanel.classList.remove('active');
                    updateBodyScrollLock();
                }

                // Reset scrolling to section flag when scroll ends
                const handleScrollEnd = () => {
                    isScrollingToSection = false;
                    window.removeEventListener('scrollend', handleScrollEnd);
                };
                window.addEventListener('scrollend', handleScrollEnd);

                scrollTimeout = setTimeout(() => {
                    isScrollingToSection = false;
                    window.removeEventListener('scrollend', handleScrollEnd);
                }, 1500);
            }
        });
    });

    // Update active tab based on scroll position using Intersection Observer
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -70% 0px', // Trigger when section is in top 30% of viewport
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');

                // Update active on all matching desktop & mobile buttons
                tabButtons.forEach(btn => {
                    if (btn.getAttribute('data-target') === activeId) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });
            }
        });
    }, observerOptions);

    tabContents.forEach(section => {
        observer.observe(section);
    });

    // Force scroll to top on refresh with smooth animation
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // Smooth scroll to top on load/refresh
    window.addEventListener('load', () => {
        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            updateBodyScrollLock();
        }, 100);
    });

    // Header & Side Panel Visibility on Scroll (requestAnimationFrame optimized)
    let lastScrollY = window.scrollY;
    const headerThreshold = 80;
    let scrollTicking = false;

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                const currentScrollY = window.scrollY;

                // Background logic - separate from visibility
                if (currentScrollY > 10) { // Small threshold for background
                    if (mobileHeader) mobileHeader.classList.add('header-floating');
                } else {
                    if (mobileHeader) mobileHeader.classList.remove('header-floating');
                }

                // Visibility toggle logic
                if (isScrollingToSection) {
                    if (mobileHeader) {
                        mobileHeader.classList.remove('header-hidden');
                    }
                    if (sidePanel) {
                        sidePanel.classList.remove('header-hidden');
                    }
                    if (mobileNav) {
                        mobileNav.classList.remove('nav-hidden');
                    }
                } else if (currentScrollY > lastScrollY && currentScrollY > headerThreshold) {
                    // Scrolling Down (Drag/Scroll Upward) - Hide
                    if (mobileHeader) {
                        mobileHeader.classList.add('header-hidden');
                        mobileHeader.classList.remove('scrolling-up');
                    }
                    if (sidePanel) {
                        sidePanel.classList.add('header-hidden');
                    }
                    if (mobileNav) {
                        mobileNav.classList.add('nav-hidden');
                    }
                } else if (currentScrollY < lastScrollY) {
                    // Scrolling Up (Drag/Scroll Downward) - Show
                    if (mobileHeader) {
                        mobileHeader.classList.remove('header-hidden');
                        // Apply floating background style only when scrolled away from top
                        if (currentScrollY > 20) {
                            mobileHeader.classList.add('scrolling-up');
                        } else {
                            mobileHeader.classList.remove('scrolling-up');
                        }
                    }
                    if (sidePanel) {
                        sidePanel.classList.remove('header-hidden');
                    }
                    if (mobileNav) {
                        mobileNav.classList.remove('nav-hidden');
                    }
                }

                // Always reveal nav when near the top of the page
                if (currentScrollY <= headerThreshold && mobileNav) {
                    mobileNav.classList.remove('nav-hidden');
                }

                // Close options dropdown on scroll
                if (hamburgerDropdown && hamburgerDropdown.classList.contains('active')) {
                    hamburgerDropdown.classList.remove('active');
                    if (hamburgerMenu) {
                        hamburgerMenu.setAttribute('aria-expanded', 'false');
                        hamburgerMenu.setAttribute('aria-label', 'Open menu');
                        hamburgerMenu.classList.remove('open');
                    }
                    // Restore navigation panel visibility if we auto-closed it on scroll
                    if (window.innerWidth <= 768 && sidePanel) {
                        if (currentScrollY <= headerThreshold || currentScrollY < lastScrollY) {
                            sidePanel.classList.remove('header-hidden');
                        }
                    }
                }

                updateBodyScrollLock();
                lastScrollY = currentScrollY;
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    // Touch drag tracking for mobile bottom navigation bar (drag upward to hide, drag downward to reveal)
    let touchDragStartY = 0;
    let touchDragStartX = 0;

    window.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length > 0) {
            touchDragStartY = e.touches[0].clientY;
            touchDragStartX = e.touches[0].clientX;
        }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
        if (!e.touches || e.touches.length === 0 || isScrollingToSection || !mobileNav) return;
        const currentY = e.touches[0].clientY;
        const currentX = e.touches[0].clientX;
        const diffY = currentY - touchDragStartY;
        const diffX = Math.abs(currentX - touchDragStartX);

        // Detect vertical drag when vertical movement is greater than horizontal
        if (Math.abs(diffY) > diffX && Math.abs(diffY) > 12) {
            if (diffY < -12 && window.scrollY > headerThreshold) {
                // Dragging upward (moving down into content) -> Hide nav bar
                mobileNav.classList.add('nav-hidden');
            } else if (diffY > 12) {
                // Dragging downward (moving up towards top) -> Show nav bar
                mobileNav.classList.remove('nav-hidden');
            }
        }
    }, { passive: true });

    // Direct swipe on bottom nav bar itself
    if (mobileNav) {
        let navBarTouchStartY = 0;
        mobileNav.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length > 0) {
                navBarTouchStartY = e.touches[0].clientY;
            }
        }, { passive: true });

        mobileNav.addEventListener('touchmove', (e) => {
            if (!e.touches || e.touches.length === 0) return;
            const diffY = e.touches[0].clientY - navBarTouchStartY;
            // Swiping downward on the bottom bar hides it
            if (diffY > 15) {
                mobileNav.classList.add('nav-hidden');
            }
        }, { passive: true });
    }

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = safeStorage.getItem('theme');
    const initialTheme = savedTheme || 'dark'; // Defaults to dark theme

    // Function to update theme appearance (meta tags and toggle icon/text)
    const updateThemeAppearance = (theme) => {
        const isDark = theme === 'dark';
        const themeColor = isDark ? '#151922' : '#fcfbf5';

        // Sync color-scheme meta tag for native browser UI
        let colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
        if (!colorSchemeMeta) {
            colorSchemeMeta = document.createElement('meta');
            colorSchemeMeta.name = 'color-scheme';
            document.head.appendChild(colorSchemeMeta);
        }
        colorSchemeMeta.content = isDark ? 'dark' : 'light';

        // Replace theme-color meta tag unconditionally so mobile browsers repaint toolbar/status bar
        document.querySelectorAll('meta[name="theme-color"]').forEach(meta => meta.remove());
        const newThemeColorMeta = document.createElement('meta');
        newThemeColorMeta.name = 'theme-color';
        newThemeColorMeta.content = themeColor;
        document.head.appendChild(newThemeColorMeta);

        // Keep iOS status bar style in sync
        const statusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
        if (statusBarMeta) {
            statusBarMeta.setAttribute('content', isDark ? 'black-translucent' : 'default');
        }

        // Update Theme Toggle Icon and Text
        if (themeToggle) {
            const textSpan = themeToggle.querySelector('.menu-item-text');
            const iconSpan = themeToggle.querySelector('.menu-item-icon');
            if (textSpan) {
                textSpan.textContent = isDark ? 'Light Mode' : 'Dark Mode';
            }
            if (iconSpan) {
                iconSpan.innerHTML = isDark
                    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="menu-icon"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`
                    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="menu-icon"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
            }
        }
    };

    // Apply initial theme
    document.documentElement.setAttribute('data-theme', initialTheme);
    updateThemeAppearance(initialTheme);

    // Stay in sync when theme changes in another tab
    window.addEventListener('storage', (e) => {
        if (e.key === 'theme') {
            const syncedTheme = e.newValue || 'dark';
            document.documentElement.setAttribute('data-theme', syncedTheme);
            updateThemeAppearance(syncedTheme);
        }
    });

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const runner = () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

                document.documentElement.setAttribute('data-theme', newTheme);
                safeStorage.setItem('theme', newTheme);
                updateThemeAppearance(newTheme);

                // Close menu after selection
                if (hamburgerDropdown) {
                    hamburgerDropdown.classList.remove('active');
                    if (hamburgerMenu) {
                        hamburgerMenu.setAttribute('aria-expanded', 'false');
                        hamburgerMenu.setAttribute('aria-label', 'Open menu');
                        hamburgerMenu.classList.remove('open');
                    }
                }
            };

            // SMOOTH THEME CHANGE REVEAL
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !document.startViewTransition) {
                runner();
                return;
            }

            // Suppress all existing transitions during capture to avoid "ghosting"
            document.documentElement.classList.add('theme-transitioning');

            const transition = document.startViewTransition(runner);

            // Clean up when transition finishes
            transition.finished.finally(() => {
                document.documentElement.classList.remove('theme-transitioning');
            });
        });
    }

    // Calm Mode Ambient Instrumental Engine (Warm Felt Piano / Rhodes + Soft Pad)
    const createCalmAudioEngine = () => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
            return {
                setEffectEnabled: () => { },
                setMediaPaused: () => { }
            };
        }

        const CHORD_DURATION = 6.4; // seconds per chord (calm, unhurried pace)
        const FADE_IN_SECONDS = 2.0;
        const FADE_OUT_SECONDS = 0.85;

        // Warm Fmaj9 -> Dm9 -> Bbmaj9 -> C6/9 progression
        const progression = [
            {
                pad: [174.61, 261.63, 329.63, 392.00], // F3, C4, E4, G4
                bass: 174.61,
                keys: [220.00, 261.63, 329.63, 392.00, 440.00, 523.25]
            },
            {
                pad: [146.83, 220.00, 261.63, 329.63], // D3, A3, C4, E4
                bass: 146.83,
                keys: [174.61, 220.00, 261.63, 329.63, 349.23, 440.00]
            },
            {
                pad: [116.54, 174.61, 261.63, 293.66], // Bb2, F3, C4, D4
                bass: 116.54,
                keys: [233.08, 261.63, 293.66, 349.23, 440.00, 523.25]
            },
            {
                pad: [130.81, 196.00, 293.66, 329.63], // C3, G3, D4, E4
                bass: 130.81,
                keys: [196.00, 220.00, 293.66, 329.63, 392.00, 440.00]
            }
        ];

        let ctx = null;
        let masterGain = null;
        let dryBus = null;
        let reverbSend = null;
        let delaySend = null;

        let isEffectEnabled = false;
        let isMediaPaused = false;
        let currentSession = null;
        let sessionCounter = 0;
        let chordIndex = 0;
        let barCount = 0;
        let lastMelodicFreq = null;
        let suspendTimer = null;
        let unlockListenersAttached = false;

        const createReverbImpulse = (audioCtx, duration = 3.2, decay = 2.6) => {
            const sampleRate = audioCtx.sampleRate;
            const length = Math.floor(sampleRate * duration);
            const impulse = audioCtx.createBuffer(2, length, sampleRate);

            for (let ch = 0; ch < 2; ch++) {
                const data = impulse.getChannelData(ch);
                let prev = 0;
                for (let i = 0; i < length; i++) {
                    const progress = i / length;
                    const attack = Math.min(1, i / (sampleRate * 0.025));
                    const envelope = attack * Math.pow(1 - progress, decay);
                    const white = Math.random() * 2 - 1;
                    prev = prev * 0.65 + white * 0.35;
                    data[i] = prev * envelope;
                }
            }
            return impulse;
        };

        const ensureGraph = () => {
            if (ctx) return true;
            try {
                ctx = new AudioCtx();
            } catch (err) {
                return false;
            }

            masterGain = ctx.createGain();
            masterGain.gain.setValueAtTime(0.68, ctx.currentTime);

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.setValueAtTime(-18, ctx.currentTime);
            compressor.knee.setValueAtTime(18, ctx.currentTime);
            compressor.ratio.setValueAtTime(3, ctx.currentTime);
            compressor.attack.setValueAtTime(0.02, ctx.currentTime);
            compressor.release.setValueAtTime(0.25, ctx.currentTime);

            const masterFilter = ctx.createBiquadFilter();
            masterFilter.type = 'lowpass';
            masterFilter.frequency.setValueAtTime(2100, ctx.currentTime);
            masterFilter.Q.setValueAtTime(0.5, ctx.currentTime);

            dryBus = ctx.createGain();
            dryBus.gain.setValueAtTime(0.72, ctx.currentTime);

            // Warm dark hall reverb
            const convolver = ctx.createConvolver();
            convolver.buffer = createReverbImpulse(ctx, 3.2, 2.6);

            const reverbFilter = ctx.createBiquadFilter();
            reverbFilter.type = 'lowpass';
            reverbFilter.frequency.setValueAtTime(1350, ctx.currentTime);

            const reverbReturn = ctx.createGain();
            reverbReturn.gain.setValueAtTime(0.55, ctx.currentTime);

            reverbSend = ctx.createGain();
            reverbSend.gain.setValueAtTime(0.42, ctx.currentTime);
            reverbSend.connect(convolver);
            convolver.connect(reverbFilter);
            reverbFilter.connect(reverbReturn);
            reverbReturn.connect(masterFilter);

            // Subtle warm stereo echo
            const delayNode = ctx.createDelay(1.0);
            delayNode.delayTime.setValueAtTime(0.42, ctx.currentTime);

            const delayFilter = ctx.createBiquadFilter();
            delayFilter.type = 'lowpass';
            delayFilter.frequency.setValueAtTime(900, ctx.currentTime);

            const delayFeedback = ctx.createGain();
            delayFeedback.gain.setValueAtTime(0.24, ctx.currentTime);

            const delayReturn = ctx.createGain();
            delayReturn.gain.setValueAtTime(0.32, ctx.currentTime);

            delaySend = ctx.createGain();
            delaySend.gain.setValueAtTime(0.18, ctx.currentTime);
            delaySend.connect(delayNode);
            delayNode.connect(delayFilter);
            delayFilter.connect(delayFeedback);
            delayFeedback.connect(delayNode);
            delayFilter.connect(delayReturn);
            delayReturn.connect(masterFilter);

            dryBus.connect(masterFilter);
            masterFilter.connect(compressor);
            compressor.connect(masterGain);
            masterGain.connect(ctx.destination);

            return true;
        };

        const registerSessionNode = (session, node, cleanupTarget = null) => {
            session.nodes.add(node);
            if (cleanupTarget) {
                cleanupTarget.onended = () => {
                    session.nodes.delete(node);
                    try {
                        node.disconnect();
                    } catch (e) {
                        // Node already disconnected
                    }
                };
            }
        };

        const playPadChord = (session, frequencies, startTime, duration) => {
            if (!ctx || !session.active) return;

            const padFilter = ctx.createBiquadFilter();
            padFilter.type = 'lowpass';
            padFilter.Q.setValueAtTime(0.55, startTime);
            padFilter.frequency.setValueAtTime(300, startTime);
            padFilter.frequency.linearRampToValueAtTime(580, startTime + duration * 0.45);
            padFilter.frequency.linearRampToValueAtTime(320, startTime + duration + 2.5);

            const padGain = ctx.createGain();
            const totalDuration = duration + 2.8;
            padGain.gain.setValueAtTime(0.0001, startTime);
            padGain.gain.linearRampToValueAtTime(0.068, startTime + 2.2);
            padGain.gain.setValueAtTime(0.068, startTime + duration - 0.2);
            padGain.gain.exponentialRampToValueAtTime(0.0001, startTime + totalDuration);

            const padDry = ctx.createGain();
            padDry.gain.setValueAtTime(0.45, startTime);
            const padWet = ctx.createGain();
            padWet.gain.setValueAtTime(0.75, startTime);

            padFilter.connect(padGain);
            padGain.connect(padDry);
            padGain.connect(padWet);
            padDry.connect(session.dryOut);
            padWet.connect(session.reverbOut);

            const perVoiceScale = 1 / Math.max(frequencies.length, 1);

            frequencies.forEach((freq) => {
                const voiceGain = ctx.createGain();
                voiceGain.gain.setValueAtTime(perVoiceScale, startTime);
                voiceGain.connect(padFilter);

                const oscTriangle = ctx.createOscillator();
                oscTriangle.type = 'triangle';
                oscTriangle.frequency.setValueAtTime(freq, startTime);
                oscTriangle.detune.setValueAtTime(-4, startTime);

                const oscSine = ctx.createOscillator();
                oscSine.type = 'sine';
                oscSine.frequency.setValueAtTime(freq, startTime);
                oscSine.detune.setValueAtTime(4, startTime);

                const triMix = ctx.createGain();
                triMix.gain.setValueAtTime(0.45, startTime);
                const sineMix = ctx.createGain();
                sineMix.gain.setValueAtTime(0.55, startTime);

                oscTriangle.connect(triMix);
                oscSine.connect(sineMix);
                triMix.connect(voiceGain);
                sineMix.connect(voiceGain);

                oscTriangle.start(startTime);
                oscSine.start(startTime);
                oscTriangle.stop(startTime + totalDuration + 0.05);
                oscSine.stop(startTime + totalDuration + 0.05);

                registerSessionNode(session, oscTriangle, oscTriangle);
                registerSessionNode(session, oscSine, oscSine);
            });
        };

        const playKeyNote = (session, freq, startTime, duration = 3.8, velocity = 0.75, pan = 0) => {
            if (!ctx || !session.active) return;

            const noteFilter = ctx.createBiquadFilter();
            noteFilter.type = 'lowpass';
            noteFilter.Q.setValueAtTime(0.6, startTime);
            const initialCutoff = Math.min(freq * 4.0, 1550);
            const settledCutoff = Math.max(freq * 1.25, 320);
            noteFilter.frequency.setValueAtTime(initialCutoff, startTime);
            noteFilter.frequency.exponentialRampToValueAtTime(settledCutoff, startTime + Math.min(1.6, duration * 0.6));

            const noteGain = ctx.createGain();
            const peakGain = Math.max(0.001, 0.115 * velocity);
            noteGain.gain.setValueAtTime(0.0001, startTime);
            noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.034);
            noteGain.gain.exponentialRampToValueAtTime(Math.max(0.0005, peakGain * 0.32), startTime + Math.min(0.78, duration * 0.35));
            noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

            // Fundamental sine + warm 2nd harmonic + gentle Rhodes tine transient
            const oscFundamental = ctx.createOscillator();
            oscFundamental.type = 'sine';
            oscFundamental.frequency.setValueAtTime(freq, startTime);
            const g1 = ctx.createGain();
            g1.gain.setValueAtTime(0.78, startTime);

            const oscHarmonic = ctx.createOscillator();
            oscHarmonic.type = 'triangle';
            oscHarmonic.frequency.setValueAtTime(freq * 2, startTime);
            const g2 = ctx.createGain();
            g2.gain.setValueAtTime(0.15, startTime);
            g2.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.4, duration * 0.45));

            const oscTine = ctx.createOscillator();
            oscTine.type = 'sine';
            oscTine.frequency.setValueAtTime(freq * 3, startTime);
            const g3 = ctx.createGain();
            g3.gain.setValueAtTime(0.035, startTime);
            g3.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.12);

            oscFundamental.connect(g1);
            oscHarmonic.connect(g2);
            oscTine.connect(g3);
            g1.connect(noteFilter);
            g2.connect(noteFilter);
            g3.connect(noteFilter);
            noteFilter.connect(noteGain);

            let outputNode = noteGain;
            if (typeof ctx.createStereoPanner === 'function') {
                const panner = ctx.createStereoPanner();
                panner.pan.setValueAtTime(Math.max(-0.5, Math.min(0.5, pan)), startTime);
                noteGain.connect(panner);
                outputNode = panner;
            }

            outputNode.connect(session.dryOut);
            outputNode.connect(session.reverbOut);
            outputNode.connect(session.delayOut);

            oscFundamental.start(startTime);
            oscHarmonic.start(startTime);
            oscTine.start(startTime);

            oscFundamental.stop(startTime + duration + 0.05);
            oscHarmonic.stop(startTime + duration + 0.05);
            oscTine.stop(startTime + 0.18);

            registerSessionNode(session, oscFundamental, oscFundamental);
            registerSessionNode(session, oscHarmonic, oscHarmonic);
            registerSessionNode(session, oscTine, oscTine);
        };

        const pickMelodicNote = (pool, preferredIndices) => {
            const candidates = preferredIndices
                .map(i => pool[i])
                .filter(f => f && f !== lastMelodicFreq);
            const chosen = candidates.length > 0
                ? candidates[Math.floor(Math.random() * candidates.length)]
                : pool[preferredIndices[0]];
            lastMelodicFreq = chosen;
            return chosen;
        };

        const scheduleBar = (session) => {
            if (!ctx || !session.active || currentSession !== session) return;

            const chord = progression[chordIndex];
            const baseTime = ctx.currentTime + 0.06;
            const humanize = () => (Math.random() - 0.5) * 0.07;

            playPadChord(session, chord.pad, baseTime, CHORD_DURATION);

            // Soft felt-piano / Rhodes phrasing
            if (barCount % 2 === 0) {
                playKeyNote(session, chord.bass, baseTime + 0.04, 4.4, 0.72, -0.18);
                playKeyNote(session, chord.keys[1], baseTime + 0.12, 3.8, 0.62, -0.06);
                playKeyNote(session, pickMelodicNote(chord.keys, [2, 3]), baseTime + 1.55 + humanize(), 3.6, 0.58, 0.1);
                playKeyNote(session, pickMelodicNote(chord.keys, [4, 5]), baseTime + 3.25 + humanize(), 3.5, 0.54, 0.2);
                if (Math.random() < 0.7) {
                    playKeyNote(session, pickMelodicNote(chord.keys, [2, 3]), baseTime + 4.9 + humanize(), 3.1, 0.42, 0.14);
                }
            } else {
                playKeyNote(session, chord.bass, baseTime + 0.04, 4.4, 0.7, -0.18);
                playKeyNote(session, chord.keys[2], baseTime + 0.14, 3.9, 0.6, -0.04);
                playKeyNote(session, pickMelodicNote(chord.keys, [4, 5]), baseTime + 1.85 + humanize(), 3.6, 0.56, 0.22);
                playKeyNote(session, pickMelodicNote(chord.keys, [1, 3]), baseTime + 3.6 + humanize(), 3.4, 0.5, 0.08);
                if (Math.random() < 0.6) {
                    playKeyNote(session, pickMelodicNote(chord.keys, [3, 4]), baseTime + 5.1 + humanize(), 3.0, 0.4, 0.18);
                }
            }

            chordIndex = (chordIndex + 1) % progression.length;
            barCount++;

            session.timer = setTimeout(() => scheduleBar(session), CHORD_DURATION * 1000);
        };

        const detachUnlockListeners = () => {
            if (!unlockListenersAttached) return;
            unlockListenersAttached = false;
            document.removeEventListener('pointerdown', handleGestureUnlock, true);
            document.removeEventListener('keydown', handleGestureUnlock, true);
            document.removeEventListener('touchstart', handleGestureUnlock, true);
        };

        const handleGestureUnlock = (e) => {
            // Avoid starting audio for a split second if user is clicking the toggle to pause effects
            if (e && e.target && e.target.closest && e.target.closest('#animation-toggle')) {
                return;
            }
            detachUnlockListeners();
            if (isEffectEnabled && !isMediaPaused && !currentSession) {
                startSession();
            }
        };

        const attachUnlockListeners = () => {
            if (unlockListenersAttached) return;
            unlockListenersAttached = true;
            document.addEventListener('pointerdown', handleGestureUnlock, true);
            document.addEventListener('keydown', handleGestureUnlock, true);
            document.addEventListener('touchstart', handleGestureUnlock, true);
        };

        const stopSession = (fadeSeconds = FADE_OUT_SECONDS) => {
            const session = currentSession;
            currentSession = null;

            if (!session) return;
            session.active = false;
            if (session.timer) {
                clearTimeout(session.timer);
                session.timer = null;
            }

            if (ctx) {
                session.fadeToZero(fadeSeconds);
            }

            setTimeout(() => {
                session.nodes.forEach((node) => {
                    try {
                        node.stop();
                    } catch (e) {
                        // Already stopped
                    }
                    try {
                        node.disconnect();
                    } catch (e) {
                        // Already disconnected
                    }
                });
                session.nodes.clear();
                try {
                    session.dryOut.disconnect();
                    session.reverbOut.disconnect();
                    session.delayOut.disconnect();
                } catch (e) {
                    // Already disconnected
                }
            }, fadeSeconds * 1000 + 150);

            if (suspendTimer) clearTimeout(suspendTimer);
            suspendTimer = setTimeout(() => {
                if (!currentSession && ctx && ctx.state === 'running') {
                    ctx.suspend().catch(() => { });
                }
            }, fadeSeconds * 1000 + 1000);
        };

        const startSession = () => {
            if (currentSession) return;
            if (!ensureGraph()) return;

            if (suspendTimer) {
                clearTimeout(suspendTimer);
                suspendTimer = null;
            }

            const beginPlayback = () => {
                if (!isEffectEnabled || isMediaPaused || currentSession) return;

                const now = ctx.currentTime;
                const sDry = ctx.createGain();
                const sReverb = ctx.createGain();
                const sDelay = ctx.createGain();
                sDry.gain.setValueAtTime(0.0001, now);
                sReverb.gain.setValueAtTime(0.0001, now);
                sDelay.gain.setValueAtTime(0.0001, now);

                sDry.gain.linearRampToValueAtTime(1.0, now + FADE_IN_SECONDS);
                sReverb.gain.linearRampToValueAtTime(1.0, now + FADE_IN_SECONDS);
                sDelay.gain.linearRampToValueAtTime(1.0, now + FADE_IN_SECONDS);

                sDry.connect(dryBus);
                sReverb.connect(reverbSend);
                sDelay.connect(delaySend);

                const session = {
                    id: ++sessionCounter,
                    active: true,
                    dryOut: sDry,
                    reverbOut: sReverb,
                    delayOut: sDelay,
                    nodes: new Set(),
                    timer: null,
                    fadeToZero: (fadeDur) => {
                        const t = ctx.currentTime;
                        [sDry, sReverb, sDelay].forEach((g) => {
                            g.gain.cancelScheduledValues(t);
                            g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t);
                            g.gain.linearRampToValueAtTime(0.0001, t + fadeDur);
                        });
                    }
                };

                currentSession = session;
                scheduleBar(session);
            };

            if (ctx.state === 'suspended') {
                ctx.resume().then(() => {
                    detachUnlockListeners();
                    beginPlayback();
                }).catch(() => {
                    attachUnlockListeners();
                });
            } else {
                detachUnlockListeners();
                beginPlayback();
            }
        };

        const syncPlayback = (fromUserGesture = false) => {
            const shouldPlay = isEffectEnabled && !isMediaPaused;
            if (shouldPlay) {
                if (!fromUserGesture && (!ctx || ctx.state === 'suspended')) {
                    attachUnlockListeners();
                    return;
                }
                startSession();
            } else {
                detachUnlockListeners();
                stopSession(isMediaPaused ? 0.5 : FADE_OUT_SECONDS);
            }
        };

        return {
            setEffectEnabled: (enabled, fromUserGesture = false) => {
                isEffectEnabled = Boolean(enabled);
                syncPlayback(fromUserGesture);
            },
            setMediaPaused: (paused, fromUserGesture = true) => {
                isMediaPaused = Boolean(paused);
                syncPlayback(fromUserGesture);
            }
        };
    };

    const calmAudio = createCalmAudioEngine();

    // Animation Toggle Logic
    const animationToggle = document.getElementById('animation-toggle');
    const animationStatusKey = 'animation_hidden';

    const updateAnimationState = (isHidden, fromUserGesture = false) => {
        if (isHidden) {
            document.documentElement.classList.add('motion-hidden');
            if (animationToggle) {
                const textSpan = animationToggle.querySelector('.menu-item-text');
                const iconSpan = animationToggle.querySelector('.menu-item-icon');
                if (textSpan) textSpan.textContent = 'Play Effect';
                if (iconSpan) {
                    iconSpan.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="menu-icon"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
                }
            }
            calmAudio.setEffectEnabled(false, fromUserGesture);

            // Immediately clear any active cursor light tail canvas
            const trailCanvas = document.getElementById('custom-cursor-trail');
            if (trailCanvas && trailCanvas.getContext) {
                const trailCtx = trailCanvas.getContext('2d');
                if (trailCtx) {
                    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
                }
            }

            if (window.__bgLiquidBubbles && typeof window.__bgLiquidBubbles.stop === 'function') {
                window.__bgLiquidBubbles.stop();
            } else if (window.__bgAbstractLines && typeof window.__bgAbstractLines.stop === 'function') {
                window.__bgAbstractLines.stop();
            }

            if (window.__processLoop && typeof window.__processLoop.stop === 'function') {
                window.__processLoop.stop();
            }
        } else {
            document.documentElement.classList.remove('motion-hidden');
            if (animationToggle) {
                const textSpan = animationToggle.querySelector('.menu-item-text');
                const iconSpan = animationToggle.querySelector('.menu-item-icon');
                if (textSpan) textSpan.textContent = 'Stop Effect';
                if (iconSpan) {
                    iconSpan.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="menu-icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>`;
                }
            }
            calmAudio.setEffectEnabled(true, fromUserGesture);

            if (window.__bgLiquidBubbles && typeof window.__bgLiquidBubbles.start === 'function') {
                window.__bgLiquidBubbles.start();
            } else if (window.__bgAbstractLines && typeof window.__bgAbstractLines.start === 'function') {
                window.__bgAbstractLines.start();
            }

            if (window.__processLoop && typeof window.__processLoop.start === 'function') {
                window.__processLoop.start();
            }
        }
    };

    // Apply initial animation state (Play Effect active by default)
    let isAnimationHidden = safeStorage.getItem(animationStatusKey) === 'true';
    if (safeStorage.getItem('play_effect_initialized') !== 'v2') {
        safeStorage.setItem('play_effect_initialized', 'v2');
        safeStorage.setItem(animationStatusKey, 'false');
        isAnimationHidden = false;
    }
    updateAnimationState(isAnimationHidden, false);

    if (animationToggle) {
        animationToggle.addEventListener('click', () => {
            const isCurrentlyHidden = document.documentElement.classList.contains('motion-hidden');
            const newState = !isCurrentlyHidden;

            updateAnimationState(newState, true);
            safeStorage.setItem(animationStatusKey, newState);

            // Close dropdown
            if (hamburgerDropdown) {
                hamburgerDropdown.classList.remove('active');
                if (hamburgerMenu) {
                    hamburgerMenu.setAttribute('aria-expanded', 'false');
                    hamburgerMenu.setAttribute('aria-label', 'Open menu');
                    hamburgerMenu.classList.remove('open');
                }
            }
        });
    }

    // Update layout states on window resize
    window.addEventListener('resize', () => {
        if (sidePanel) {
            sidePanel.classList.remove('active');
            sidePanel.classList.remove('logo-hidden');
        }
        updateBodyScrollLock();
    }, { passive: true });

    // Carousel Logic Helper
    const setupCarousel = (options) => {
        const {
            containerSelector,
            trackSelector,
            slideSelector,
            prevBtnSelector,
            nextBtnSelector,
            counterSelector
        } = options;

        const container = document.querySelector(containerSelector);
        if (!container) return null;

        const track = container.querySelector(trackSelector);
        const slides = Array.from(track ? track.querySelectorAll(slideSelector) : []);
        const prevButtons = container.querySelectorAll(prevBtnSelector);
        const nextButtons = container.querySelectorAll(nextBtnSelector);
        const counters = container.querySelectorAll(counterSelector);

        if (!track || slides.length === 0) return null;

        let currentIndex = 0;

        const updateSlide = (index) => {
            currentIndex = (index + slides.length) % slides.length;

            slides.forEach((slide, idx) => {
                slide.classList.toggle('active', idx === currentIndex);
            });

            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            counters.forEach(counter => {
                counter.textContent = `${currentIndex + 1} / ${slides.length}`;
            });
        };

        nextButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                updateSlide(currentIndex + 1);
            });
        });

        prevButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                updateSlide(currentIndex - 1);
            });
        });

        // Touch swipe gestures
        let startX = 0;
        let isSwiping = false;

        track.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length === 1) {
                startX = e.touches[0].clientX;
                isSwiping = true;
            }
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            if (!isSwiping) return;
            isSwiping = false;
            const endX = e.changedTouches[0].clientX;
            const diffX = endX - startX;
            if (diffX > 50) {
                updateSlide(currentIndex - 1);
            } else if (diffX < -50) {
                updateSlide(currentIndex + 1);
            }
        }, { passive: true });

        // Initialize display
        updateSlide(0);

        return {
            getIndex: () => currentIndex,
            setIndex: (i) => updateSlide(i),
            count: slides.length
        };
    };

    // Initialize Banner Carousel
    const bannerCarousel = setupCarousel({
        containerSelector: '.banner-display-carousel',
        trackSelector: '.banner-carousel-track',
        slideSelector: '.carousel-slide',
        prevBtnSelector: '.banner-prev-btn, .prev-btn',
        nextBtnSelector: '.banner-next-btn, .next-btn',
        counterSelector: '.banner-slide-counter, .slide-counter'
    });

    // Initialize Quick Display Carousel
    const quickCarousel = setupCarousel({
        containerSelector: '.quick-display-carousel',
        trackSelector: '.quick-carousel-track',
        slideSelector: '.quick-carousel-slide',
        prevBtnSelector: '.quick-prev-btn',
        nextBtnSelector: '.quick-next-btn',
        counterSelector: '.quick-slide-counter'
    });

    // Case Study View Switcher Logic (Desktop Only)
    const worksSection = document.getElementById('works');
    const viewsWrapper = worksSection ? worksSection.querySelector('.case-study-views-wrapper') : null;
    let isViewTransitioning = false;

    const setWorksView = (view, targetIndex = null) => {
        if (!worksSection || isViewTransitioning) return;

        const currentView = worksSection.classList.contains('view-quick') ? 'quick' : 'banner';
        if (currentView === view) {
            if (view === 'banner' && typeof targetIndex === 'number' && bannerCarousel) {
                bannerCarousel.setIndex(targetIndex);
            } else if (view === 'quick' && typeof targetIndex === 'number' && quickCarousel) {
                quickCarousel.setIndex(Math.floor(targetIndex / 3));
            }
            return;
        }

        const isQuick = view === 'quick';
        const currentCarousel = worksSection.querySelector(isQuick ? '.banner-display-carousel' : '.quick-display-carousel');
        const nextCarousel = worksSection.querySelector(isQuick ? '.quick-display-carousel' : '.banner-display-carousel');

        // Check if user prefers reduced motion or motion is hidden
        const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            document.documentElement.classList.contains('motion-hidden');

        // Fast switch for reduced motion or fallback
        if (isReducedMotion || !currentCarousel || !nextCarousel || !viewsWrapper) {
            worksSection.classList.toggle('view-quick', isQuick);
            worksSection.classList.toggle('view-banner', !isQuick);

            if (isQuick && bannerCarousel && quickCarousel) {
                const targetQuickPage = typeof targetIndex === 'number' ? Math.floor(targetIndex / 3) : Math.floor(bannerCarousel.getIndex() / 3);
                quickCarousel.setIndex(targetQuickPage);
            } else if (!isQuick && bannerCarousel && quickCarousel) {
                const targetSlide = typeof targetIndex === 'number' ? targetIndex : quickCarousel.getIndex() * 3;
                bannerCarousel.setIndex(targetSlide);
            }
            return;
        }

        // Smooth professional cross-fade & height transition
        isViewTransitioning = true;

        // 1. Lock initial height to prevent any layout shifts
        const currentHeight = currentCarousel.offsetHeight;
        viewsWrapper.style.minHeight = `${currentHeight}px`;

        // 2. Animate out the active view
        currentCarousel.classList.add('view-fade-out');

        setTimeout(() => {
            // 3. Switch active view classes
            currentCarousel.classList.remove('view-fade-out');
            worksSection.classList.toggle('view-quick', isQuick);
            worksSection.classList.toggle('view-banner', !isQuick);

            // Sync slide positions across views
            if (isQuick && bannerCarousel && quickCarousel) {
                const targetQuickPage = typeof targetIndex === 'number' ? Math.floor(targetIndex / 3) : Math.floor(bannerCarousel.getIndex() / 3);
                quickCarousel.setIndex(targetQuickPage);
            } else if (!isQuick && bannerCarousel && quickCarousel) {
                const targetSlide = typeof targetIndex === 'number' ? targetIndex : quickCarousel.getIndex() * 3;
                bannerCarousel.setIndex(targetSlide);
            }

            // 4. Animate container height smoothly to new target height
            const nextHeight = nextCarousel.offsetHeight;
            viewsWrapper.style.transition = 'min-height 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
            viewsWrapper.style.minHeight = `${nextHeight}px`;

            // 5. Animate in the new view
            nextCarousel.classList.add('view-fade-in');

            setTimeout(() => {
                nextCarousel.classList.remove('view-fade-in');
                viewsWrapper.style.minHeight = '';
                viewsWrapper.style.transition = '';
                isViewTransitioning = false;
            }, 360);

        }, 180);
    };

    // Quick Card Expand to Banner View Buttons
    const expandBtns = document.querySelectorAll('.expand-btn');
    expandBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const projectIndex = parseInt(btn.getAttribute('data-project-index'), 10);
            if (!isNaN(projectIndex)) {
                setWorksView('banner', projectIndex);
            }
        });
    });

    // Banner Card Return to Quick Cards View Buttons
    const returnBtns = document.querySelectorAll('.return-btn');
    returnBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const projectIndex = parseInt(btn.getAttribute('data-project-index'), 10);
            if (!isNaN(projectIndex)) {
                setWorksView('quick', projectIndex);
            } else {
                setWorksView('quick');
            }
        });
    });

    // Modal Logic for multiple projects
    const modal = document.getElementById('project-modal');
    const projectVideo = document.getElementById('project-video');
    const videoSource = projectVideo ? projectVideo.querySelector('source') : null;
    const closeModalBtn = document.querySelector('.close-modal');

    const openModal = (videoUrl) => {
        if (modal && projectVideo) {
            if (videoSource) {
                videoSource.src = videoUrl;
            }
            projectVideo.src = videoUrl;
            projectVideo.style.display = 'block';
            calmAudio.setMediaPaused(true, true);
            projectVideo.load();
            projectVideo.play().catch(() => { });

            modal.classList.add('open');
        }
    };

    const closeModal = () => {
        if (modal) {
            modal.classList.remove('open');
        }
        if (projectVideo) {
            projectVideo.pause();
            projectVideo.currentTime = 0;
            projectVideo.removeAttribute('src');
            if (videoSource) {
                videoSource.removeAttribute('src');
            }
            projectVideo.load();
            projectVideo.style.display = 'none';
        }
        calmAudio.setMediaPaused(false, true);
    };

    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal && modal.classList.contains('open')) {
            closeModal();
        }
    });

    if (projectVideo) {
        projectVideo.addEventListener('play', () => {
            calmAudio.setMediaPaused(true, true);
        });
    }

    // Event delegation for opening project video modal across all project views
    document.addEventListener('click', (e) => {
        const button = e.target && e.target.closest ? e.target.closest('.open-project-modal') : null;
        if (button) {
            const videoUrl = button.getAttribute('data-video-url');
            if (videoUrl) {
                openModal(videoUrl);
            }
        }
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    // Back to Top Button
    const backToTopBtn = document.getElementById('back-to-top');

    if (backToTopBtn) {
        // Smooth scroll to top on click
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Custom Interactive Cursor System with Light Tail - Active on default mouse cursor, disabled on mouse interaction
    const isMouseEffectEnabled = true;
    const cursorDot = document.getElementById('custom-cursor-dot');
    const cursorRing = document.getElementById('custom-cursor-ring');
    const cursorTrail = document.getElementById('custom-cursor-trail');

    // Check for pointer device (exclude pure touch devices like mobile phones)
    const isTouchOnlyDevice = () => {
        try {
            const hasTouchOnly = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
            const hasCoarseOnly = window.matchMedia && !window.matchMedia('(pointer: fine)').matches && navigator.maxTouchPoints > 2;
            return hasTouchOnly || hasCoarseOnly;
        } catch (e) {
            return false;
        }
    };

    if (isMouseEffectEnabled && cursorDot && cursorRing && !isTouchOnlyDevice()) {
        document.documentElement.classList.add('has-custom-cursor');
        let mouseX = -100;
        let mouseY = -100;
        let ringX = -100;
        let ringY = -100;
        let dotX = -100;
        let dotY = -100;
        let isCursorActive = false;
        let isLoopRunning = false;

        let ctx = cursorTrail ? cursorTrail.getContext('2d') : null;

        const resizeCanvas = () => {
            if (cursorTrail) {
                cursorTrail.width = window.innerWidth;
                cursorTrail.height = window.innerHeight;
            }
        };

        // Debounce utility to optimize resize events
        const debounce = (func, delay) => {
            let timeout;
            return (...args) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => func(...args), delay);
            };
        };

        if (cursorTrail) {
            resizeCanvas();
            window.addEventListener('resize', debounce(resizeCanvas, 100));
        }

        const trailHistory = [];
        const maxTrailLength = 20;
        const particles = [];
        let lastMouseX = -100;
        let lastMouseY = -100;

        const getAccentRGB = () => {
            const rgb = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
            return rgb || '226, 114, 58';
        };

        const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

        const startRenderLoop = () => {
            if (!isLoopRunning) {
                isLoopRunning = true;
                requestAnimationFrame(renderCursor);
            }
        };

        // Event Delegation for Hover Target Detection (with safety type checks - video excluded so custom cursor stays visible)
        const interactiveSelector = 'a, button, input, textarea, select, [role="button"], .process-hotspot, .process-node, .logo-trigger, .logo-link, .hamburger-menu, .menu-item, .panel-link, .mobile-nav-btn, .btn-outline, .open-project-modal, .nav-btn, .expand-btn, .return-btn, .contact-value, .social-icon-btn, .pwa-install, .back-to-top, .tab-btn, .filter-chip, .btn, .nav-link, .close-modal, .safari-install-close, .pwa-install-close, .pwa-btn-dismiss, .pwa-btn-install';

        const handlePointerMove = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!isCursorActive || !document.body.classList.contains('cursor-active')) {
                isCursorActive = true;
                document.body.classList.add('cursor-active');
                if (ringX === -100) {
                    ringX = mouseX;
                    ringY = mouseY;
                    dotX = mouseX;
                    dotY = mouseY;
                    lastMouseX = mouseX;
                    lastMouseY = mouseY;
                }
            }

            // Immediately evaluate hover state on pointer move (handles Safari dropped mouseout)
            const targetEl = e.target;
            const isHoveringInteractive = !!(targetEl && targetEl.closest && targetEl.closest(interactiveSelector));

            if (isHoveringInteractive) {
                if (!document.body.classList.contains('cursor-hover')) {
                    document.body.classList.add('cursor-hover');
                    if (ctx && cursorTrail) {
                        ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);
                    }
                    trailHistory.length = 0;
                    particles.length = 0;
                }
            } else {
                if (document.body.classList.contains('cursor-hover')) {
                    document.body.classList.remove('cursor-hover');
                }
            }

            startRenderLoop();
        };

        const activateCursor = () => {
            isCursorActive = true;
            if (!document.body.classList.contains('cursor-active')) {
                document.body.classList.add('cursor-active');
            }
            startRenderLoop();
        };

        const deactivateCursor = (e) => {
            if (!e || !e.relatedTarget) {
                isCursorActive = false;
                document.body.classList.remove('cursor-active');
                document.body.classList.remove('cursor-hover');
            }
        };

        if (window.PointerEvent) {
            window.addEventListener('pointermove', handlePointerMove, { passive: true });
        } else {
            window.addEventListener('mousemove', handlePointerMove, { passive: true });
        }

        // Multi-level viewport listeners for Safari entry, exit, and tab switching
        window.addEventListener('mouseleave', deactivateCursor);
        document.addEventListener('mouseleave', deactivateCursor);
        document.documentElement.addEventListener('mouseleave', deactivateCursor);

        window.addEventListener('mouseenter', activateCursor);
        document.addEventListener('mouseenter', activateCursor);
        document.documentElement.addEventListener('mouseenter', activateCursor);

        window.addEventListener('focus', activateCursor);
        window.addEventListener('blur', () => {
            isCursorActive = false;
            document.body.classList.remove('cursor-active');
            document.body.classList.remove('cursor-hover');
        });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                activateCursor();
            } else {
                isCursorActive = false;
                document.body.classList.remove('cursor-active');
                document.body.classList.remove('cursor-hover');
            }
        });

        // Re-evaluate hover target when scrolling (especially useful on Safari)
        window.addEventListener('scroll', () => {
            if (mouseX >= 0 && mouseY >= 0 && isCursorActive) {
                const el = document.elementFromPoint(mouseX, mouseY);
                if (el) {
                    const isOver = !!(el.closest && el.closest(interactiveSelector));
                    if (isOver) {
                        if (!document.body.classList.contains('cursor-hover')) {
                            document.body.classList.add('cursor-hover');
                        }
                    } else {
                        if (document.body.classList.contains('cursor-hover')) {
                            document.body.classList.remove('cursor-hover');
                        }
                    }
                }
            }
        }, { passive: true });

        window.addEventListener('mousedown', () => {
            document.body.classList.add('cursor-click');
        });

        window.addEventListener('mouseup', () => {
            document.body.classList.remove('cursor-click');
        });

        document.body.addEventListener('mouseover', (e) => {
            if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
                document.body.classList.add('cursor-hover');
                if (ctx && cursorTrail) {
                    ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);
                }
                trailHistory.length = 0;
                particles.length = 0;
            }
        });

        document.body.addEventListener('mouseout', (e) => {
            if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
                const relatedTarget = e.relatedTarget;
                if (!relatedTarget || !(relatedTarget instanceof Element) || !relatedTarget.closest || !relatedTarget.closest(interactiveSelector)) {
                    document.body.classList.remove('cursor-hover');
                }
            }
        });

        // Render loop for smooth cursor interpolation and glowing light tail (on-demand optimized)
        const renderCursor = () => {
            if (!isCursorActive) {
                // If inactive, clear canvas, reset arrays and stop the loop
                if (ctx && cursorTrail) {
                    ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);
                }
                trailHistory.length = 0;
                particles.length = 0;
                isLoopRunning = false;
                return;
            }

            // Dot follows closely with high precision
            dotX = lerp(dotX, mouseX, 0.4);
            dotY = lerp(dotY, mouseY, 0.4);
            cursorDot.style.left = `${dotX}px`;
            cursorDot.style.top = `${dotY}px`;

            // Ring follows with smooth lerp delay
            ringX = lerp(ringX, mouseX, 0.15);
            ringY = lerp(ringY, mouseY, 0.15);
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;

            if (ctx && cursorTrail) {
                const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
                const isHovering = document.body.classList.contains('cursor-hover');

                if (isMotionHidden || isHovering) {
                    ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);
                    trailHistory.length = 0;
                    particles.length = 0;
                } else {
                    ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);

                    // Add point to trail history
                    trailHistory.unshift({ x: dotX, y: dotY });
                    if (trailHistory.length > maxTrailLength) {
                        trailHistory.pop();
                    }

                    // Check mouse movement speed to spawn light tail particles
                    const dx = mouseX - lastMouseX;
                    const dy = mouseY - lastMouseY;
                    const dist = Math.hypot(dx, dy);

                    if (dist > 1.5) {
                        const count = Math.min(Math.floor(dist / 5), 3) + 1;
                        for (let i = 0; i < count; i++) {
                            particles.push({
                                x: dotX + (Math.random() - 0.5) * 6,
                                y: dotY + (Math.random() - 0.5) * 6,
                                vx: (Math.random() - 0.5) * 1.2 - dx * 0.04,
                                vy: (Math.random() - 0.5) * 1.2 - dy * 0.04,
                                size: Math.random() * 2.5 + 1.5,
                                alpha: 1,
                                maxLife: Math.random() * 18 + 18,
                                life: 0
                            });
                        }
                    }
                    lastMouseX = mouseX;
                    lastMouseY = mouseY;

                    const accentRGB = getAccentRGB();

                    // 1. Draw glowing continuous light ribbon tail
                    if (trailHistory.length > 2) {
                        ctx.save();
                        ctx.shadowBlur = 10;
                        ctx.shadowColor = `rgba(${accentRGB}, 0.8)`;
                        ctx.lineCap = 'round';
                        ctx.lineJoin = 'round';

                        for (let i = 0; i < trailHistory.length - 1; i++) {
                            const p1 = trailHistory[i];
                            const p2 = trailHistory[i + 1];
                            const progress = i / trailHistory.length;
                            const alpha = (1 - progress) * 0.65;
                            const width = (1 - progress) * 4 + 0.5;

                            ctx.beginPath();
                            ctx.moveTo(p1.x, p1.y);
                            ctx.lineTo(p2.x, p2.y);
                            ctx.strokeStyle = `rgba(${accentRGB}, ${alpha})`;
                            ctx.lineWidth = width;
                            ctx.stroke();
                        }
                        ctx.restore();
                    }

                    // 2. Draw glowing light particles tail
                    for (let i = particles.length - 1; i >= 0; i--) {
                        const p = particles[i];
                        p.life++;
                        p.x += p.vx;
                        p.y += p.vy;
                        const lifeProgress = p.life / p.maxLife;
                        p.alpha = 1 - lifeProgress;
                        p.size *= 0.96;

                        if (lifeProgress >= 1 || p.size <= 0.2) {
                            particles.splice(i, 1);
                            continue;
                        }

                        ctx.save();
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                        ctx.fillStyle = `rgba(${accentRGB}, ${p.alpha * 0.85})`;
                        ctx.shadowBlur = 8;
                        ctx.shadowColor = `rgba(${accentRGB}, ${p.alpha})`;
                        ctx.fill();
                        ctx.restore();
                    }
                }
            }

            // Check if cursor has fully settled and particle tails have faded out
            const isIdle =
                Math.abs(dotX - mouseX) < 0.1 &&
                Math.abs(dotY - mouseY) < 0.1 &&
                Math.abs(ringX - mouseX) < 0.1 &&
                Math.abs(ringY - mouseY) < 0.1 &&
                particles.length === 0 &&
                trailHistory.length <= 1;

            if (isIdle) {
                // Snap to exact coordinates and pause requestAnimationFrame loop until next mouse movement
                dotX = mouseX;
                dotY = mouseY;
                ringX = mouseX;
                ringY = mouseY;
                cursorDot.style.left = `${dotX}px`;
                cursorDot.style.top = `${dotY}px`;
                cursorRing.style.left = `${ringX}px`;
                cursorRing.style.top = `${ringY}px`;
                if (ctx && cursorTrail) {
                    ctx.clearRect(0, 0, cursorTrail.width, cursorTrail.height);
                }
                trailHistory.length = 0;
                isLoopRunning = false;
                return;
            }

            requestAnimationFrame(renderCursor);
        };

        requestAnimationFrame(renderCursor);
    }

    // Contact links touch shift micro-interaction for mobile devices
    const contactLinks = document.querySelectorAll('.contact-value');
    contactLinks.forEach(link => {
        let touchTimer = null;

        link.addEventListener('touchstart', () => {
            if (touchTimer) clearTimeout(touchTimer);
            link.classList.add('touch-active');
        }, { passive: true });

        const endTouch = () => {
            if (touchTimer) clearTimeout(touchTimer);
            touchTimer = setTimeout(() => {
                link.classList.remove('touch-active');
            }, 250);
        };

        link.addEventListener('touchend', endTouch, { passive: true });
        link.addEventListener('touchcancel', () => {
            if (touchTimer) clearTimeout(touchTimer);
            link.classList.remove('touch-active');
        }, { passive: true });
        link.addEventListener('touchmove', () => {
            if (touchTimer) clearTimeout(touchTimer);
            link.classList.remove('touch-active');
        }, { passive: true });
    });

    // -------------------------------------------------------------------------
    // Design Process Diagram Node & Tooltip Interactions (Looping Auto-Play)
    // -------------------------------------------------------------------------
    const processStageTrack = document.querySelector('.process-stage-track');
    if (processStageTrack) {
        const hotspots = processStageTrack.querySelectorAll('.process-hotspot');
        const nodes = processStageTrack.querySelectorAll('.process-node');
        const steps = ['1', '2', '3', '4', '5'];
        let currentStepIndex = 0;
        let autoLoopTimer = null;
        let isUserInteracting = false;
        let resumeDelayTimer = null;
        let isTrackInView = true;
        const STEP_INTERVAL_MS = 3000; // 3 seconds slow pacing per step

        const activateStep = (step, isUserAction = false) => {
            hotspots.forEach(h => {
                const matches = h.getAttribute('data-step') === step;
                if (matches) {
                    h.classList.add(isUserAction ? 'hovered' : 'active');
                } else {
                    h.classList.remove('hovered', 'active');
                }
            });
            nodes.forEach(n => {
                const matches = n.getAttribute('data-step') === step;
                if (matches) {
                    n.classList.add(isUserAction ? 'hovered' : 'active');
                } else {
                    n.classList.remove('hovered', 'active');
                }
            });
        };

        const deactivateAll = () => {
            hotspots.forEach(h => h.classList.remove('hovered', 'active'));
            nodes.forEach(n => n.classList.remove('hovered', 'active'));
        };

        const isMotionHidden = () => {
            return document.documentElement.classList.contains('motion-hidden');
        };

        const playNextStep = () => {
            if (isUserInteracting || isMotionHidden() || !isTrackInView) return;
            activateStep(steps[currentStepIndex], false);
            currentStepIndex = (currentStepIndex + 1) % steps.length;
        };

        const startAutoLoop = () => {
            stopAutoLoop();
            if (isMotionHidden()) return;
            playNextStep();
            autoLoopTimer = setInterval(playNextStep, STEP_INTERVAL_MS);
        };

        const stopAutoLoop = () => {
            if (autoLoopTimer) {
                clearInterval(autoLoopTimer);
                autoLoopTimer = null;
            }
        };

        const pauseForInteraction = () => {
            isUserInteracting = true;
            stopAutoLoop();
            if (resumeDelayTimer) {
                clearTimeout(resumeDelayTimer);
                resumeDelayTimer = null;
            }
        };

        const resumeAfterInteraction = () => {
            if (resumeDelayTimer) clearTimeout(resumeDelayTimer);
            resumeDelayTimer = setTimeout(() => {
                isUserInteracting = false;
                if (!isMotionHidden() && isTrackInView) {
                    startAutoLoop();
                }
            }, 1800);
        };

        // User interaction handlers on nodes
        nodes.forEach(node => {
            const step = node.getAttribute('data-step');
            node.addEventListener('mouseenter', () => {
                pauseForInteraction();
                currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                activateStep(step, true);
            });
            node.addEventListener('mouseleave', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            node.addEventListener('focus', () => {
                pauseForInteraction();
                currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                activateStep(step, true);
            });
            node.addEventListener('blur', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            node.addEventListener('click', (e) => {
                e.stopPropagation();
                pauseForInteraction();
                const hotspot = processStageTrack.querySelector(`.process-hotspot[data-step="${step}"]`);
                const isAlreadyHovered = hotspot && hotspot.classList.contains('hovered');
                deactivateAll();
                if (!isAlreadyHovered) {
                    currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                    activateStep(step, true);
                }
                resumeAfterInteraction();
            });
            node.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    pauseForInteraction();
                    const hotspot = processStageTrack.querySelector(`.process-hotspot[data-step="${step}"]`);
                    const isAlreadyHovered = hotspot && hotspot.classList.contains('hovered');
                    deactivateAll();
                    if (!isAlreadyHovered) {
                        currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                        activateStep(step, true);
                    }
                    resumeAfterInteraction();
                }
            });
        });

        // User interaction handlers on hotspots
        hotspots.forEach(hotspot => {
            const step = hotspot.getAttribute('data-step');
            hotspot.addEventListener('mouseenter', () => {
                pauseForInteraction();
                currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                activateStep(step, true);
            });
            hotspot.addEventListener('mouseleave', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            hotspot.addEventListener('focus', () => {
                pauseForInteraction();
                currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                activateStep(step, true);
            });
            hotspot.addEventListener('blur', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            hotspot.addEventListener('click', (e) => {
                e.stopPropagation();
                pauseForInteraction();
                const isAlreadyHovered = hotspot.classList.contains('hovered');
                deactivateAll();
                if (!isAlreadyHovered) {
                    currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                    activateStep(step, true);
                }
                resumeAfterInteraction();
            });
            hotspot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    pauseForInteraction();
                    const isAlreadyHovered = hotspot.classList.contains('hovered');
                    deactivateAll();
                    if (!isAlreadyHovered) {
                        currentStepIndex = (steps.indexOf(step) + 1) % steps.length;
                        activateStep(step, true);
                    }
                    resumeAfterInteraction();
                }
            });
        });

        document.addEventListener('click', (e) => {
            if (!processStageTrack.contains(e.target)) {
                if (isUserInteracting) {
                    deactivateAll();
                    resumeAfterInteraction();
                }
            }
        });

        // Tab visibility handling
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoLoop();
            } else if (!isUserInteracting && !isMotionHidden() && isTrackInView) {
                startAutoLoop();
            }
        });

        // Viewport intersection handling to save cycles
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isTrackInView = entry.isIntersecting;
                    if (isTrackInView) {
                        if (!isUserInteracting && !isMotionHidden()) {
                            startAutoLoop();
                        }
                    } else {
                        stopAutoLoop();
                        if (!isUserInteracting) {
                            deactivateAll();
                        }
                    }
                });
            }, { threshold: 0.15 });
            observer.observe(processStageTrack);
        } else {
            if (!isMotionHidden()) {
                startAutoLoop();
            }
        }

        window.__processLoop = {
            start: startAutoLoop,
            stop: () => {
                stopAutoLoop();
                deactivateAll();
            }
        };
    }

    // -------------------------------------------------------------------------
    // Liquid Bubbles Background Canvas Animation with Cursor Touch Burst
    // -------------------------------------------------------------------------
    const initLiquidBubblesBackground = () => {
        const canvas = document.getElementById('bg-abstract-canvas');
        if (!canvas) return null;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return null;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let animFrameId = null;
        let isRunning = false;
        let lastTimestamp = 0;
        let time = 0;

        // Pointer tracking for cursor touch & burst
        const mouse = { x: -1000, y: -1000, active: false };
        const lastMouse = { x: -1000, y: -1000 };
        let mouseInactivityTimer = null;
        let scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        let targetScrollY = scrollY;

        // Theme tracking
        let isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';

        // Web Audio subtle pop synthesis (pleasant, ultra-soft bubble pop)
        let audioCtx = null;
        let lastPopSoundTime = 0;
        const playPopSound = (pitchMultiplier = 1) => {
            const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
            if (isMotionHidden) return;
            const now = performance.now();
            if (now - lastPopSoundTime < 40) return; // Rate-limit to prevent acoustic crowding
            lastPopSoundTime = now;

            try {
                if (!audioCtx) {
                    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                    if (AudioContextClass) {
                        audioCtx = new AudioContextClass();
                    }
                }
                if (!audioCtx || audioCtx.state !== 'running') return;

                const t = audioCtx.currentTime;
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();

                const startFreq = (460 + Math.random() * 150) * pitchMultiplier;
                const endFreq = (120 + Math.random() * 45) * pitchMultiplier;

                osc.type = 'sine';
                osc.frequency.setValueAtTime(startFreq, t);
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + 0.038);

                gain.gain.setValueAtTime(0.0001, t);
                gain.gain.linearRampToValueAtTime(0.022, t + 0.004);
                gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

                osc.connect(gain);
                gain.connect(audioCtx.destination);

                osc.start(t);
                osc.stop(t + 0.045);
            } catch (err) {
                // Ignore audio errors gracefully
            }
        };

        const tryResumeAudio = () => {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) {
                    audioCtx = new AudioContextClass();
                }
            }
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume().catch(() => { });
            }
        };

        // Active bubbles and burst effects
        const bubbles = [];
        const bursts = [];

        // Helper: distance squared from point (px, py) to line segment (x1, y1) -> (x2, y2)
        const distToSegmentSq = (px, py, x1, y1, x2, y2) => {
            const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
            if (l2 === 0) {
                const dx = px - x1;
                const dy = py - y1;
                return dx * dx + dy * dy;
            }
            let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
            t = Math.max(0, Math.min(1, t));
            const projX = x1 + t * (x2 - x1);
            const projY = y1 + t * (y2 - y1);
            const dx = px - projX;
            const dy = py - projY;
            return dx * dx + dy * dy;
        };

        // Create a single bubble
        const createBubble = (initialY = null) => {
            const depth = Math.random(); // 0 (far background) to 1 (near foreground)
            // Bigger orange liquid bubbles: radii from ~18px to 54px
            const r = 18 + depth * 28 + Math.random() * 8;
            const x = Math.random() * (width || window.innerWidth || 800);
            const y = initialY !== null ? initialY : (height + r + Math.random() * 60);

            // Upward drift speed: larger bubbles float with graceful buoyancy
            const vy = -(0.28 + depth * 0.38 + Math.random() * 0.20);
            const vx = (Math.random() - 0.5) * 0.25;

            return {
                x,
                y,
                r,
                baseR: r,
                vx,
                vy,
                depth,
                // Liquid surface tension wobble properties
                wobblePhase: Math.random() * Math.PI * 2,
                wobbleSpeed: 1.6 + Math.random() * 1.6,
                wobbleAmount: 0.08 + Math.random() * 0.06,
                seed: Math.random() * Math.PI * 2,
                // Horizontal sway
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.5 + Math.random() * 0.7,
                swayAmp: 0.40 + Math.random() * 0.70,
                // Touch hit margin
                touchMargin: 8,
                // Optical properties
                opacity: 0.16 + depth * 0.20
            };
        };

        // Initialize bubble population
        const setupBubbles = () => {
            bubbles.length = 0;
            const area = width * height;
            // Responsive count for bigger bubbles: between 16 (mobile) and 38 (desktop)
            const count = Math.max(16, Math.min(38, Math.floor(area / 44000)));

            for (let i = 0; i < count; i++) {
                // Distribute evenly vertically across canvas on init
                const initialY = Math.random() * (height + 100);
                bubbles.push(createBubble(initialY));
            }
        };

        // Trigger burst / blast on cursor touch
        const burstBubble = (b, index) => {
            // Remove bubble from active list
            bubbles.splice(index, 1);

            // Generate blast particles (liquid droplets)
            const particleCount = Math.floor(10 + b.depth * 8); // 10 to 18 droplets
            const droplets = [];
            for (let i = 0; i < particleCount; i++) {
                const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
                const speed = 2.0 + Math.random() * 4.0 + b.depth * 1.5;
                droplets.push({
                    x: b.x,
                    y: b.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: 1.5 + Math.random() * 2.2 * (b.r / 30),
                    baseR: 1.5 + Math.random() * 2.2 * (b.r / 30),
                    drag: 0.935,
                    gravity: 0.06
                });
            }

            bursts.push({
                x: b.x,
                y: b.y,
                r: b.r,
                maxRingR: b.r * (2.1 + Math.random() * 0.4),
                droplets,
                duration: 440, // ms
                elapsed: 0,
                opacity: b.opacity,
                depth: b.depth
            });

            // Trigger soft pleasant bubble pop audio
            playPopSound(1.1 - b.depth * 0.35);

            // Schedule a new bubble to enter from bottom after a brief natural gap
            setTimeout(() => {
                if (isRunning && bubbles.length < 38) {
                    bubbles.push(createBubble());
                }
            }, 120 + Math.random() * 450);
        };

        const resize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);

            if (bubbles.length === 0) {
                setupBubbles();
            } else {
                // Ensure proper count if resized between desktop / mobile
                const area = width * height;
                const targetCount = Math.max(16, Math.min(38, Math.floor(area / 44000)));
                while (bubbles.length < targetCount) {
                    bubbles.push(createBubble(Math.random() * height));
                }
                while (bubbles.length > targetCount + 4) {
                    bubbles.pop();
                }
            }

            if (!isRunning) {
                render(lastTimestamp || performance.now());
            }
        };

        const updateTheme = () => {
            const attr = document.documentElement.getAttribute('data-theme');
            isDarkTheme = attr === 'dark' || (!attr && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        };

        // Render one full frame
        const render = (timestamp) => {
            if (lastTimestamp === 0) lastTimestamp = timestamp;
            const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
            lastTimestamp = timestamp;
            time += delta;

            ctx.clearRect(0, 0, width, height);

            // Scroll parallax easing
            scrollY += (targetScrollY - scrollY) * 0.08;
            const scrollDelta = (targetScrollY - scrollY) * 0.05;

            // Fetch dynamic accent color from CSS
            const accentRGB = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '226, 114, 58';
            const accentLightRGB = getComputedStyle(document.documentElement).getPropertyValue('--accent-light-rgb').trim() || '255, 216, 188';

            // Check collision with cursor path (from lastMouse to mouse)
            const hasCursor = mouse.active && mouse.x >= -50 && mouse.y >= -50;
            const checkCollision = hasCursor;
            const mX = mouse.x;
            const mY = mouse.y;
            const lastMX = lastMouse.x >= -50 ? lastMouse.x : mX;
            const lastMY = lastMouse.y >= -50 ? lastMouse.y : mY;

            // 1. Update and Draw Active Liquid Bubbles
            for (let i = bubbles.length - 1; i >= 0; i--) {
                const b = bubbles[i];

                // Position update
                b.y += b.vy;
                // Horizontal sinusoidal liquid sway
                const sway = Math.sin(time * b.swaySpeed + b.swayPhase) * b.swayAmp;
                b.x += b.vx + sway;
                // Subtle scroll parallax
                b.y -= scrollDelta * (0.2 + b.depth * 0.4);

                // Liquid surface tension harmonic wobble
                const wobble = Math.sin(time * b.wobbleSpeed + b.wobblePhase);
                const rx = b.r * (1 + wobble * b.wobbleAmount);
                const ry = b.r * (1 - wobble * b.wobbleAmount);

                // Cursor proximity interaction & blast check
                let proximityDist = 9999;
                let touched = false;

                if (checkCollision) {
                    const hitDistSq = distToSegmentSq(b.x, b.y, lastMX, lastMY, mX, mY);
                    const touchThreshold = b.r + b.touchMargin;

                    if (hitDistSq <= touchThreshold * touchThreshold) {
                        touched = true;
                    } else {
                        // Proximity elastic deformation
                        const dx = b.x - mX;
                        const dy = b.y - mY;
                        proximityDist = Math.sqrt(dx * dx + dy * dy);
                        if (proximityDist < b.r + 45) {
                            // Gentle liquid push-away before contact
                            const pushForce = (1 - proximityDist / (b.r + 45)) * 1.5;
                            b.x += (dx / proximityDist) * pushForce;
                            b.y += (dy / proximityDist) * pushForce;
                        }
                    }
                }

                if (touched) {
                    burstBubble(b, i);
                    continue;
                }

                // If bubble drifted above top viewport, respawn at bottom
                if (b.y < -b.r - 20) {
                    bubbles[i] = createBubble();
                    continue;
                }

                // Keep horizontal bounds wrapping gracefully
                if (b.x < -b.r - 10) b.x = width + b.r + 5;
                if (b.x > width + b.r + 10) b.x = -b.r - 5;

                // --- Draw the Liquid Bubble ---
                const alpha = b.opacity;
                ctx.save();
                ctx.translate(b.x, b.y);

                // Fluid tilt aligned with horizontal sway and drift
                const tilt = Math.sin(time * b.swaySpeed + b.swayPhase) * 0.12 + (b.vx * 0.35);
                ctx.rotate(tilt);

                const baseR = b.r;
                const pointCount = 12;
                const pts = [];
                const tWobble = time * b.wobbleSpeed + b.wobblePhase;
                const wobble1 = b.wobbleAmount;
                const wobble2 = wobble1 * 0.65;
                const wobble3 = wobble1 * 0.40;

                // Build organic liquid contour with multi-harmonic surface tension ripples
                for (let k = 0; k < pointCount; k++) {
                    const angle = (k / pointCount) * Math.PI * 2;
                    // Harmonics: 2-lobe surface tension + 3-lobe liquid ripple + 1-lobe buoyancy breathing
                    const h1 = Math.sin(2 * angle + tWobble) * wobble1;
                    const h2 = Math.cos(3 * angle - tWobble * 0.85 + b.seed) * wobble2;
                    const h3 = Math.sin(angle + time * 1.1) * wobble3;

                    let rad = baseR * (1 + h1 + h2 + h3);

                    // Elastic fluid indentation when cursor approaches
                    if (checkCollision && proximityDist < baseR + 55) {
                        const worldAngle = angle + tilt;
                        const ptX = b.x + Math.cos(worldAngle) * rad;
                        const ptY = b.y + Math.sin(worldAngle) * rad;
                        const distToCursor = Math.hypot(ptX - mX, ptY - mY);
                        if (distToCursor < 42) {
                            const indent = (1 - distToCursor / 42) * (baseR * 0.24);
                            rad -= indent;
                        }
                    }

                    pts.push({
                        x: Math.cos(angle) * rad,
                        y: Math.sin(angle) * rad
                    });
                }

                // Smooth organic spline contour through midpoints
                ctx.beginPath();
                const midX0 = (pts[0].x + pts[pointCount - 1].x) * 0.5;
                const midY0 = (pts[0].y + pts[pointCount - 1].y) * 0.5;
                ctx.moveTo(midX0, midY0);
                for (let p = 0; p < pointCount; p++) {
                    const next = pts[(p + 1) % pointCount];
                    const midX = (pts[p].x + next.x) * 0.5;
                    const midY = (pts[p].y + next.y) * 0.5;
                    ctx.quadraticCurveTo(pts[p].x, pts[p].y, midX, midY);
                }
                ctx.closePath();

                // Liquid Body - Soft Translucent Radial Gradient (Unified Subtle Brand Palette with accent-light #ffd8bc)
                const dotColorRGB = accentLightRGB;
                const grad = ctx.createRadialGradient(-baseR * 0.25, -baseR * 0.25, baseR * 0.06, 0, 0, baseR);
                if (isDarkTheme) {
                    grad.addColorStop(0, `rgba(${dotColorRGB}, ${0.04 * alpha})`);
                    grad.addColorStop(0.70, `rgba(${accentRGB}, ${0.08 * alpha})`);
                    grad.addColorStop(1, `rgba(${accentRGB}, ${0.18 * alpha})`);
                } else {
                    grad.addColorStop(0, `rgba(${dotColorRGB}, ${0.06 * alpha})`);
                    grad.addColorStop(0.70, `rgba(${accentRGB}, ${0.06 * alpha})`);
                    grad.addColorStop(1, `rgba(${accentRGB}, ${0.16 * alpha})`);
                }
                ctx.fillStyle = grad;
                ctx.fill();

                // Fluid Outer Membrane (Surface tension boundary stroke)
                ctx.lineWidth = Math.max(0.8, 1.0 + b.depth * 0.6);
                ctx.strokeStyle = isDarkTheme
                    ? `rgba(${accentRGB}, ${0.25 * alpha})`
                    : `rgba(${accentRGB}, ${0.20 * alpha})`;
                ctx.stroke();

                // Specular sheen inside bubbles matched to accent-light: #ffd8bc (RGB 255, 216, 188)
                const specX = -baseR * 0.30;
                const specY = -baseR * 0.30;
                const specR = baseR * 0.30;
                const specGrad = ctx.createRadialGradient(specX, specY, 0, specX, specY, specR);
                specGrad.addColorStop(0, `rgba(${dotColorRGB}, ${0.60 * alpha})`);
                specGrad.addColorStop(0.50, `rgba(${dotColorRGB}, ${0.20 * alpha})`);
                specGrad.addColorStop(1, `rgba(${dotColorRGB}, 0)`);

                ctx.beginPath();
                ctx.arc(specX, specY, specR, 0, Math.PI * 2);
                ctx.fillStyle = specGrad;
                ctx.fill();

                // Crisp micro-pinpoint gleam / dot inside bubble matched to accent-light: #ffd8bc
                ctx.beginPath();
                ctx.arc(specX * 1.05, specY * 1.05, Math.max(1.0, baseR * 0.05), 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${dotColorRGB}, ${0.80 * alpha})`;
                ctx.fill();

                ctx.restore();
            }

            // Update lastMouse tracking
            lastMouse.x = mX;
            lastMouse.y = mY;

            // 2. Update and Draw Burst Effects (Shockwave, Droplets, Pop Flash)
            const deltaMs = delta * 1000;
            for (let j = bursts.length - 1; j >= 0; j--) {
                const burst = bursts[j];
                burst.elapsed += deltaMs;
                const progress = Math.min(1, burst.elapsed / burst.duration);

                if (progress >= 1) {
                    bursts.splice(j, 1);
                    continue;
                }

                ctx.save();

                // A. Instant pop flash at burst center (matched to accent-light #ffd8bc)
                const burstDotRGB = accentLightRGB;
                if (progress < 0.25) {
                    const flashProgress = progress / 0.25;
                    const flashOpacity = (1 - flashProgress) * 0.35 * burst.opacity;
                    const flashRadius = burst.r * (1 + flashProgress * 0.8);
                    const flashGrad = ctx.createRadialGradient(burst.x, burst.y, 0, burst.x, burst.y, flashRadius);
                    flashGrad.addColorStop(0, `rgba(${burstDotRGB}, ${flashOpacity})`);
                    flashGrad.addColorStop(1, `rgba(${accentRGB}, 0)`);

                    ctx.beginPath();
                    ctx.arc(burst.x, burst.y, flashRadius, 0, Math.PI * 2);
                    ctx.fillStyle = flashGrad;
                    ctx.fill();
                }

                // B. Expanding Brand Liquid Shockwave Ring (soft opacity)
                const ringEase = 1 - Math.pow(1 - progress, 2); // easeOutQuad
                const currentRingR = burst.r + (burst.maxRingR - burst.r) * ringEase;
                const ringOpacity = (1 - progress) * 0.35 * burst.opacity;
                const ringWidth = Math.max(0.5, (1 - progress) * 1.8);

                ctx.beginPath();
                ctx.arc(burst.x, burst.y, currentRingR, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(${accentRGB}, ${ringOpacity})`;
                ctx.lineWidth = ringWidth;
                ctx.stroke();

                // C. Liquid Droplets Splashing Outward
                for (let k = 0; k < burst.droplets.length; k++) {
                    const d = burst.droplets[k];
                    d.x += d.vx;
                    d.y += d.vy;
                    d.vx *= d.drag;
                    d.vy = d.vy * d.drag + d.gravity;

                    const dropR = Math.max(0.4, d.baseR * (1 - progress * 0.65));
                    const dropAlpha = (1 - progress) * burst.opacity * 0.50;

                    ctx.beginPath();
                    ctx.arc(d.x, d.y, dropR, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${accentRGB}, ${dropAlpha})`;
                    ctx.fill();

                    // Tiny droplet glint matched to accent-light #ffd8bc
                    if (dropR > 1.0) {
                        ctx.beginPath();
                        ctx.arc(d.x - dropR * 0.3, d.y - dropR * 0.3, dropR * 0.35, 0, Math.PI * 2);
                        ctx.fillStyle = `rgba(${burstDotRGB}, ${dropAlpha * 0.75})`;
                        ctx.fill();
                    }
                }

                ctx.restore();
            }
        };

        const loop = (timestamp) => {
            if (!isRunning) return;
            render(timestamp);
            animFrameId = requestAnimationFrame(loop);
        };

        const start = () => {
            if (isRunning) return;
            const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
            if (isMotionHidden) return;

            isRunning = true;
            lastTimestamp = 0;
            animFrameId = requestAnimationFrame(loop);
        };

        const stop = () => {
            if (!isRunning) return;
            isRunning = false;
            if (animFrameId) {
                cancelAnimationFrame(animFrameId);
                animFrameId = null;
            }
            ctx.clearRect(0, 0, width, height);
        };

        // Pointer, Scroll & Visibility Event Listeners
        const onPointerMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;

            tryResumeAudio();

            if (mouseInactivityTimer) clearTimeout(mouseInactivityTimer);
            mouseInactivityTimer = setTimeout(() => {
                mouse.active = false;
            }, 3000);
        };

        const onPointerDown = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
            tryResumeAudio();
        };

        const onPointerLeave = () => {
            mouse.active = false;
            mouse.x = -1000;
            mouse.y = -1000;
            lastMouse.x = -1000;
            lastMouse.y = -1000;
        };

        const onScroll = () => {
            targetScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        };

        const onVisibilityChange = () => {
            if (document.hidden) {
                if (isRunning) {
                    cancelAnimationFrame(animFrameId);
                    animFrameId = null;
                    isRunning = false;
                }
            } else {
                const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
                if (!isMotionHidden) {
                    start();
                }
            }
        };

        let resizeTimer = null;
        const onResize = () => {
            if (resizeTimer) clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 100);
        };

        // Initialize dimensions and bind events
        updateTheme();
        resize();

        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerdown', onPointerDown, { passive: true });
        window.addEventListener('pointerleave', onPointerLeave, { passive: true });
        window.addEventListener('pointerup', onPointerLeave, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);

        // React to dynamic theme changes and motion toggle on <html>
        const themeObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (mutation.attributeName === 'data-theme') {
                    updateTheme();
                    if (!isRunning) render(lastTimestamp || performance.now());
                } else if (mutation.attributeName === 'class') {
                    const isHidden = document.documentElement.classList.contains('motion-hidden');
                    if (isHidden && isRunning) {
                        stop();
                    } else if (!isHidden && !isRunning) {
                        start();
                    }
                }
            }
        });
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'class']
        });

        // Check initial motion state
        const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isExplicitlyActive = safeStorage.getItem('animation_hidden') === 'false';
        const isInitiallyHidden = document.documentElement.classList.contains('motion-hidden');

        if (!isInitiallyHidden && (!prefersReducedMotion || isExplicitlyActive)) {
            start();
        } else {
            // Render 1 static frame for graceful preview
            render(0);
        }

        const controller = { start, stop, resize, render };
        window.__bgLiquidBubbles = controller;
        window.__bgAbstractLines = controller; // For backward compatibility with existing toggle hooks
        return controller;
    };

    // Initialize background liquid bubbles canvas animation
    initLiquidBubblesBackground();

});

// Service Worker Registration for PWA (Independent of DOMContentLoaded)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
            .then(reg => console.log('Service Worker: Registered successfully with scope:', reg.scope))
            .catch(err => console.error('Service Worker: Registration failed:', err));
    });
}

// PWA Installation Handling
let deferredPrompt;
const pwaInstallBtn = document.getElementById('pwa-install');
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

// Function to initialize PWA install modal event listeners
const initPWAInstallModal = (modal) => {
    if (!modal || modal.dataset.initialized === 'true') return;
    modal.dataset.initialized = 'true';

    const closeBtn = modal.querySelector('#pwa-install-close');
    const dismissBtn = modal.querySelector('#pwa-dismiss-btn');
    const installBtn = modal.querySelector('#pwa-install-action-btn');
    const guideEl = modal.querySelector('#pwa-install-guide');

    const closeModal = () => {
        modal.classList.remove('open');
        if (guideEl) {
            guideEl.style.display = 'none';
            guideEl.innerHTML = '';
        }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
            closeModal();
        }
    });

    if (installBtn) {
        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`User response to the install prompt: ${outcome}`);
                deferredPrompt = null;
                if (pwaInstallBtn) {
                    pwaInstallBtn.style.display = 'none';
                }
                closeModal();
            } else {
                const isMac = /Mac/i.test(navigator.userAgent) && !/iPhone|iPad|iPod/i.test(navigator.userAgent);
                const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

                if (guideEl) {
                    if (isSafari && isMac) {
                        guideEl.innerHTML = 'In Safari, click the <strong>Share</strong> icon (or File menu) and select <strong>Add to Dock</strong>.';
                    } else if (isSafari && isIOS) {
                        guideEl.innerHTML = 'Tap the <strong>Share</strong> icon in Safari toolbar and select <strong>Add to Home Screen</strong>.';
                    } else if (!isSafari && isMac) {
                        guideEl.innerHTML = 'Click the <strong>Install</strong> icon in the address bar (or menu ⋮) to install.';
                    } else {
                        guideEl.innerHTML = 'Open your browser menu (⋮) and tap <strong>Install App</strong> or <strong>Add to Home Screen</strong>.';
                    }
                    guideEl.style.display = 'block';
                }
            }
        });
    }
};

// Initialize modal listeners if already present in DOM
const existingModal = document.getElementById('pwa-install-modal');
if (existingModal) {
    initPWAInstallModal(existingModal);
}

// Function to show PWA installation instructions or browser prompt modal
const showPWAInstallModal = () => {
    let modal = document.getElementById('pwa-install-modal');

    if (!modal) {
        // Create modal container
        modal = document.createElement('div');
        modal.id = 'pwa-install-modal';
        modal.className = 'pwa-install-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'pwa-install-title');

        modal.innerHTML = `
            <div class="pwa-install-content">
                <div class="pwa-install-header">
                    <div class="pwa-install-icon-wrapper">
                        <img src="assets/image/pwa-icon.png" alt="Portfolio Icon" class="pwa-app-icon" width="56" height="56">
                    </div>
                    <h3 id="pwa-install-title" class="pwa-install-title">Install this Portfolio</h3>
                </div>
                <div class="pwa-install-body">
                    <p class="pwa-install-desc">Quick home-screen access and offline browsing.</p>
                    <div id="pwa-install-guide" class="pwa-install-guide" style="display: none;"></div>
                </div>
                <div class="pwa-install-actions">
                    <button type="button" class="btn pwa-btn-dismiss" id="pwa-dismiss-btn">Dismiss</button>
                    <button type="button" class="btn pwa-btn-install" id="pwa-install-action-btn">Install</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    initPWAInstallModal(modal);
    modal.classList.add('open');
};

// Show the install button on page load if not already installed/standalone
if (!isStandalone && pwaInstallBtn) {
    pwaInstallBtn.style.display = 'flex';
}

const isMobile = window.innerWidth <= 768;
const isFirstTime = !safeStorage.getItem('pwa_prompt_shown');

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;

    // Update UI to notify the user they can install the PWA (only if not Safari)
    if (pwaInstallBtn && !isSafari) {
        pwaInstallBtn.style.display = 'flex';
    }

    // Auto-prompt on first mobile load
    if (isMobile && isFirstTime && !isStandalone) {
        safeStorage.setItem('pwa_prompt_shown', 'true');
        setTimeout(() => {
            showPWAInstallModal();
        }, 3000);
    }
});

// For mobile Safari: beforeinstallprompt never fires, so we trigger modal manually after page load
if (isMobile && isFirstTime && !isStandalone && isSafari) {
    safeStorage.setItem('pwa_prompt_shown', 'true');
    window.addEventListener('load', () => {
        setTimeout(() => {
            showPWAInstallModal();
        }, 3000);
    });
}

if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', () => {
        showPWAInstallModal();
    });
}

window.addEventListener('appinstalled', (event) => {
    console.log('PWA was installed');
    if (pwaInstallBtn) {
        pwaInstallBtn.style.display = 'none';
    }
    deferredPrompt = null;
});

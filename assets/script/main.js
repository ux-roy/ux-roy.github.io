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
    let lastScrollY = window.scrollY;
    const headerThreshold = 80;

    const setActiveNavTarget = (targetId) => {
        tabButtons.forEach(btn => {
            const isMatch = btn.getAttribute('data-target') === targetId;
            btn.classList.toggle('active', isMatch);
            if (isMatch) {
                btn.setAttribute('aria-current', 'true');
            } else {
                btn.removeAttribute('aria-current');
            }
        });
    };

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
        if (mobileNav) mobileNav.inert = isMenuVisible;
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

    const closeHamburgerDropdown = ({ restoreFocus = false } = {}) => {
        if (!hamburgerDropdown || !hamburgerDropdown.classList.contains('active')) return;
        hamburgerDropdown.classList.remove('active');
        if (hamburgerMenu) {
            hamburgerMenu.setAttribute('aria-expanded', 'false');
            hamburgerMenu.setAttribute('aria-label', 'Open menu');
            hamburgerMenu.classList.remove('open');
            if (restoreFocus) hamburgerMenu.focus();
        }

        if (window.innerWidth <= 768 && sidePanel) {
            const currentScrollY = window.scrollY;
            if (currentScrollY <= headerThreshold || currentScrollY < lastScrollY) {
                sidePanel.classList.remove('header-hidden');
                updateBodyScrollLock();
            }
        }
    };

    if (hamburgerMenu && hamburgerDropdown) {
        const menuItems = Array.from(hamburgerDropdown.querySelectorAll('[role="menuitem"]'));

        hamburgerMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            const willExpand = !hamburgerDropdown.classList.contains('active');
            hamburgerDropdown.classList.toggle('active', willExpand);
            hamburgerMenu.setAttribute('aria-expanded', String(willExpand));
            hamburgerMenu.setAttribute('aria-label', willExpand ? 'Close menu' : 'Open menu');
            hamburgerMenu.classList.toggle('open', willExpand);

            // Hide/Show navigation panel with the hamburger menu toggle on mobile
            if (window.innerWidth <= 768 && sidePanel) {
                if (willExpand) {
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

        hamburgerDropdown.addEventListener('keydown', (e) => {
            if (!hamburgerDropdown.classList.contains('active')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeHamburgerDropdown({ restoreFocus: true });
                return;
            }
            if (menuItems.length > 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault();
                const currentIdx = menuItems.indexOf(document.activeElement);
                const dir = e.key === 'ArrowDown' ? 1 : -1;
                const nextIdx = currentIdx === -1
                    ? (dir === 1 ? 0 : menuItems.length - 1)
                    : (currentIdx + dir + menuItems.length) % menuItems.length;
                menuItems[nextIdx].focus();
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!hamburgerDropdown.contains(e.target)) {
                closeHamburgerDropdown();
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
                setActiveNavTarget(targetId);

                if (mobileHeader) {
                    mobileHeader.classList.remove('header-hidden');
                    if (window.scrollY > 20) {
                        mobileHeader.classList.add('scrolling-up');
                    }
                }

                if (mobileNav) {
                    mobileNav.classList.remove('nav-hidden');
                }

                targetContent.scrollIntoView({ behavior: 'smooth', block: 'start' });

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
                setActiveNavTarget(activeId);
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

    // Smooth scroll to top on load/refresh (unless navigating to an explicit section hash)
    window.addEventListener('load', () => {
        setTimeout(() => {
            const hashId = window.location.hash ? window.location.hash.slice(1) : '';
            const hashTarget = hashId ? document.getElementById(hashId) : null;
            if (hashTarget) {
                setActiveNavTarget(hashId);
                hashTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (!document.body.classList.contains('details-page')) {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
            updateBodyScrollLock();
        }, 100);
    });

    // Header & Side Panel Visibility on Scroll (requestAnimationFrame optimized)
    let scrollTicking = false;

    if (mobileHeader || sidePanel || mobileNav || hamburgerDropdown) {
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
                        closeHamburgerDropdown();
                    }

                    updateBodyScrollLock();
                    lastScrollY = currentScrollY;
                    scrollTicking = false;
                });
                scrollTicking = true;
            }
        }, { passive: true });
    }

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
    const initialTheme = savedTheme === 'light' ? 'light' : 'dark'; // Defaults to dark theme
    if (!savedTheme) {
        safeStorage.setItem('theme', 'dark');
    }

    // Function to update theme appearance (meta tags and toggle icon/text)
    const updateThemeAppearance = (theme) => {
        const isDark = theme === 'dark';
        const themeColor = isDark ? '#0B1426' : '#F0F7FF';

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

        // Update Theme Toggle State and Accessible Labels
        if (themeToggle) {
            const stateLabel = isDark ? 'Theme: Dark Night' : 'Theme: Day Light';
            themeToggle.setAttribute('aria-label', stateLabel);
            themeToggle.setAttribute('title', 'Theme');
            themeToggle.classList.toggle('is-active', !isDark);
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
                closeHamburgerDropdown();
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
                animationToggle.setAttribute('aria-label', 'Motion: Zen Mode');
                animationToggle.setAttribute('title', 'Motion');
                animationToggle.classList.remove('is-active');
            }
            calmAudio.setEffectEnabled(false, fromUserGesture);

            if (window.__bgTopoPattern && typeof window.__bgTopoPattern.stop === 'function') {
                window.__bgTopoPattern.stop();
            } else if (window.__bgAbstractLines && typeof window.__bgAbstractLines.stop === 'function') {
                window.__bgAbstractLines.stop();
            }

            if (window.__processLoop && typeof window.__processLoop.stop === 'function') {
                window.__processLoop.stop();
            }

            if (window.__heroTypedRole && typeof window.__heroTypedRole.stop === 'function') {
                window.__heroTypedRole.stop();
            }
        } else {
            document.documentElement.classList.remove('motion-hidden');
            if (animationToggle) {
                animationToggle.setAttribute('aria-label', 'Motion: Play Pop');
                animationToggle.setAttribute('title', 'Motion');
                animationToggle.classList.add('is-active');
            }
            if (animationToggle) {
                calmAudio.setEffectEnabled(true, fromUserGesture);
            }

            if (window.__bgTopoPattern && typeof window.__bgTopoPattern.start === 'function') {
                window.__bgTopoPattern.start();
            } else if (window.__bgAbstractLines && typeof window.__bgAbstractLines.start === 'function') {
                window.__bgAbstractLines.start();
            }

            if (window.__processLoop && typeof window.__processLoop.start === 'function') {
                window.__processLoop.start();
            }

            if (window.__heroTypedRole && typeof window.__heroTypedRole.start === 'function') {
                window.__heroTypedRole.start();
            }
        }
    };

    // Apply initial animation state (Pop Motion active by default unless OS prefers reduced motion)
    const prefersReducedMotionInit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isAnimationHidden = safeStorage.getItem(animationStatusKey) === 'true';
    if (safeStorage.getItem('pop_motion_initialized') !== 'v3') {
        safeStorage.setItem('pop_motion_initialized', 'v3');
        isAnimationHidden = Boolean(prefersReducedMotionInit);
        safeStorage.setItem(animationStatusKey, isAnimationHidden ? 'true' : 'false');
    } else if (prefersReducedMotionInit && safeStorage.getItem('animation_user_set') !== 'true') {
        isAnimationHidden = true;
    }
    updateAnimationState(isAnimationHidden, false);

    if (animationToggle) {
        animationToggle.addEventListener('click', () => {
            const isCurrentlyHidden = document.documentElement.classList.contains('motion-hidden');
            const newState = !isCurrentlyHidden;

            safeStorage.setItem('animation_user_set', 'true');
            safeStorage.setItem(animationStatusKey, newState);
            updateAnimationState(newState, true);

            // Close dropdown
            closeHamburgerDropdown();
        });
    }

    // Update layout states on window resize (avoid closing mobile drawer on vertical viewport-bar jitters)
    window.addEventListener('resize', () => {
        if (sidePanel) {
            if (window.innerWidth > 768) {
                sidePanel.classList.remove('active');
            } else {
                sidePanel.classList.remove('logo-hidden');
            }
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
            counterSelector,
            cardSelector,
            getCardsPerSlide,
            onSlideChange
        } = options;

        const container = document.querySelector(containerSelector);
        if (!container) return null;

        const track = container.querySelector(trackSelector);
        let slides = Array.from(track ? track.querySelectorAll(slideSelector) : []);
        const prevButtons = container.querySelectorAll(prevBtnSelector);
        const nextButtons = container.querySelectorAll(nextBtnSelector);
        const counters = container.querySelectorAll(counterSelector);

        if (!track || slides.length === 0) return null;

        const cards = cardSelector ? Array.from(track.querySelectorAll(cardSelector)) : [];
        let currentGroupSize = typeof getCardsPerSlide === 'function' ? getCardsPerSlide() : 0;
        let currentIndex = 0;

        const updateSlide = (index, triggerCallback = true) => {
            currentIndex = (index + slides.length) % slides.length;

            slides.forEach((slide, idx) => {
                const isActive = idx === currentIndex;
                slide.classList.toggle('active', isActive);
                slide.inert = !isActive;
            });

            track.style.transform = `translateX(-${currentIndex * 100}%)`;

            counters.forEach(counter => {
                counter.textContent = `${currentIndex + 1} / ${slides.length}`;
            });

            if (triggerCallback && typeof onSlideChange === 'function') {
                onSlideChange(slides[currentIndex], currentIndex);
            }
        };

        const rebuildSlides = (groupSize, targetCardIndex = 0) => {
            if (!groupSize || cards.length === 0) return;

            track.innerHTML = '';
            const nextSlides = [];
            for (let i = 0; i < cards.length; i += groupSize) {
                const slide = document.createElement('div');
                slide.className = 'carousel-slide quick-carousel-slide';
                const grid = document.createElement('div');
                grid.className = 'quick-display-grid';
                cards.slice(i, i + groupSize).forEach(card => grid.appendChild(card));
                slide.appendChild(grid);
                track.appendChild(slide);
                nextSlides.push(slide);
            }
            slides = nextSlides;

            const targetSlideIndex = Math.floor(targetCardIndex / groupSize);
            track.style.transition = 'none';
            updateSlide(targetSlideIndex, false);
            void track.offsetWidth;
            track.style.transition = '';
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

        // Touch swipe gestures (horizontal intent only so vertical scrolling stays smooth)
        let startX = 0;
        let startY = 0;
        let isSwiping = false;

        track.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches.length === 1) {
                startX = e.touches[0].clientX;
                startY = e.touches[0].clientY;
                isSwiping = true;
            }
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            if (!isSwiping) return;
            isSwiping = false;
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const diffX = endX - startX;
            const diffY = endY - startY;
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    updateSlide(currentIndex - 1);
                } else {
                    updateSlide(currentIndex + 1);
                }
            }
        }, { passive: true });

        if (typeof getCardsPerSlide === 'function' && cards.length > 0) {
            if (currentGroupSize !== 3) {
                rebuildSlides(currentGroupSize, 0);
            } else {
                updateSlide(0, false);
            }

            window.addEventListener('resize', () => {
                const nextGroupSize = getCardsPerSlide();
                if (nextGroupSize !== currentGroupSize) {
                    const firstVisibleCardIndex = currentIndex * currentGroupSize;
                    currentGroupSize = nextGroupSize;
                    rebuildSlides(nextGroupSize, firstVisibleCardIndex);
                }
            }, { passive: true });
        } else {
            // Initialize display without firing slide-change animation while hidden
            updateSlide(0, false);
        }

        return {
            getIndex: () => currentIndex,
            setIndex: (i) => updateSlide(i, true),
            getCount: () => slides.length
        };
    };

    // Initialize Quick Display Carousel (3 cards/slide on desktop, 1 card/slide on mobile)
    const quickCards = Array.from(document.querySelectorAll('.quick-card'));
    const activeCardKpiAnims = new WeakMap();

    const parseCardKpiMetric = (rawText) => {
        const match = rawText.trim().match(/^([+-]\s*)?(\d+(?:\.\d+)?)(.*)$/);
        if (!match) return null;
        return {
            raw: rawText.trim(),
            prefix: match[1] || '',
            target: parseFloat(match[2]),
            decimals: (match[2].split('.')[1] || '').length,
            suffix: match[3] || ''
        };
    };

    const stopCardKpiAnimation = (card) => {
        const cancels = activeCardKpiAnims.get(card);
        if (cancels) {
            cancels.forEach(cancel => cancel());
            activeCardKpiAnims.delete(card);
        }
        card.querySelectorAll('.quick-kpi-value').forEach(el => {
            if (el.dataset.statTarget) {
                el.textContent = el.dataset.statTarget;
            }
            el.style.minInlineSize = '';
        });
    };

    const animateCardKpis = (card) => {
        stopCardKpiAnimation(card);
        const isReducedMotion =
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
            document.documentElement.classList.contains('motion-hidden');

        const kpiEls = Array.from(card.querySelectorAll('.quick-kpi-value'));
        if (kpiEls.length === 0) return;

        const cancels = [];
        activeCardKpiAnims.set(card, cancels);

        kpiEls.forEach((el, idx) => {
            const raw = el.dataset.statTarget || el.textContent.trim();
            el.dataset.statTarget = raw;
            const parsed = parseCardKpiMetric(raw);

            if (!parsed || isReducedMotion) {
                el.textContent = raw;
                el.style.minInlineSize = '';
                return;
            }

            el.textContent = raw;
            const targetWidth = Math.ceil(el.getBoundingClientRect().width);
            if (targetWidth > 0) {
                el.style.minInlineSize = `${targetWidth}px`;
            }

            const duration = 1100;
            const delay = 140 + idx * 100;
            let rafId = null;
            let startTime = null;
            let cancelled = false;

            cancels.push(() => {
                cancelled = true;
                if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            });

            el.textContent = `${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}`;

            const step = (timestamp) => {
                if (cancelled) return;
                if (startTime === null) startTime = timestamp + delay;
                const elapsed = timestamp - startTime;
                if (elapsed < 0) {
                    rafId = requestAnimationFrame(step);
                    return;
                }
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const currentVal = parsed.target * eased;
                el.textContent = `${parsed.prefix}${currentVal.toFixed(parsed.decimals)}${parsed.suffix}`;
                if (progress < 1) {
                    rafId = requestAnimationFrame(step);
                } else {
                    el.textContent = parsed.raw;
                    el.style.minInlineSize = '';
                }
            };

            rafId = requestAnimationFrame(step);
        });
    };

    const setCardFlipped = (card, flipped, { focusTarget = false } = {}) => {
        const front = card.querySelector('.quick-card-front');
        const back = card.querySelector('.quick-card-back');
        const mediaBtn = card.querySelector('.quick-card-media-btn');

        card.classList.toggle('is-flipped', flipped);
        if (front) front.inert = flipped;
        if (back) {
            back.inert = !flipped;
            if (flipped) {
                back.setAttribute('tabindex', '0');
            } else {
                back.removeAttribute('tabindex');
            }
        }

        if (flipped) {
            animateCardKpis(card);
            if (focusTarget && back) back.focus();
        } else {
            stopCardKpiAnimation(card);
            if (focusTarget && mediaBtn) mediaBtn.focus();
        }
    };

    const syncQuickCardFlipResponsiveness = () => {
        const isDesktop = window.innerWidth > 768;
        quickCards.forEach(card => {
            const mediaBtn = card.querySelector('.quick-card-media-btn');
            if (mediaBtn) {
                if (isDesktop) {
                    mediaBtn.removeAttribute('tabindex');
                } else {
                    mediaBtn.setAttribute('tabindex', '-1');
                }
            }
            if (!isDesktop && card.classList.contains('is-flipped')) {
                setCardFlipped(card, false);
            }
        });
    };

    quickCards.forEach(card => {
        const mediaBtn = card.querySelector('.quick-card-media-btn');
        const back = card.querySelector('.quick-card-back');

        if (mediaBtn) {
            mediaBtn.addEventListener('click', (e) => {
                if (window.innerWidth <= 768) return;
                setCardFlipped(card, true, { focusTarget: e.detail === 0 });
            });
        }

        if (back) {
            back.addEventListener('click', (e) => {
                if (e.target && e.target.closest('a, button')) return;
                setCardFlipped(card, false);
            });

            back.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
                    e.preventDefault();
                    setCardFlipped(card, false, { focusTarget: true });
                }
            });
        }
    });

    syncQuickCardFlipResponsiveness();
    window.addEventListener('resize', syncQuickCardFlipResponsiveness, { passive: true });

    const quickCarousel = setupCarousel({
        containerSelector: '.quick-display-carousel',
        trackSelector: '.quick-carousel-track',
        slideSelector: '.quick-carousel-slide',
        prevBtnSelector: '.quick-prev-btn',
        nextBtnSelector: '.quick-next-btn',
        counterSelector: '.quick-slide-counter',
        cardSelector: '.quick-card',
        getCardsPerSlide: () => (window.innerWidth <= 768 ? 1 : 3),
        onSlideChange: () => {
            quickCards.forEach(card => {
                if (card.classList.contains('is-flipped')) {
                    setCardFlipped(card, false);
                }
            });
        }
    });

    // Full Case Study Links -> Slide / Push Transition to Details Page
    const fullCaseStudyLinks = document.querySelectorAll('.full-case-study-btn');
    fullCaseStudyLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

            try {
                window.sessionStorage && window.sessionStorage.setItem('vt_nav', 'forward');
            } catch {
                // Ignore storage errors
            }

            const supportsCrossDocVT = 'onpagereveal' in window && window.location.protocol !== 'file:';
            const reduceMotion = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
                document.documentElement.classList.contains('motion-hidden');

            if (!supportsCrossDocVT && !reduceMotion) {
                e.preventDefault();
                const targetUrl = link.getAttribute('href');
                if (!targetUrl) return;

                try {
                    window.sessionStorage && window.sessionStorage.setItem('vt_fallback_enter', 'forward');
                } catch {
                    // Ignore storage errors
                }

                document.documentElement.classList.add('page-fallback-exit');
                window.setTimeout(() => {
                    window.location.href = targetUrl;
                }, 380);
            }
        });
    });

    // Shared modal inert/focus helper for custom dialog overlays
    let lastModalTrigger = null;
    const setBackgroundInertForModal = (isOpen) => {
        document.body.classList.toggle('modal-open', isOpen);
        [mobileHeader, sidePanel, mobileNav, mainContent, siteFooter].forEach((el) => {
            if (el) el.inert = isOpen;
        });
        if (!isOpen) {
            updateBodyScrollLock();
        }
    };

    // Modal Logic for multiple projects
    const modal = document.getElementById('play-video');
    const projectVideo = document.getElementById('project-video');
    const videoSource = projectVideo ? projectVideo.querySelector('source') : null;
    const closeModalBtn = document.querySelector('.close-modal');

    const openModal = (videoUrl, triggerEl = null) => {
        if (modal && projectVideo) {
            lastModalTrigger = triggerEl || document.activeElement;
            const cardTitle = triggerEl?.closest?.('.quick-card')?.querySelector?.('.quick-card-title')?.textContent?.trim();
            const detailTitle = triggerEl?.id === 'insight-watch-btn'
                ? document.getElementById('insight-title')?.textContent?.trim()
                : '';
            const projectTitle = cardTitle || detailTitle;
            modal.setAttribute('aria-label', projectTitle ? `${projectTitle} video preview` : 'Project video preview');
            if (videoSource) {
                videoSource.src = videoUrl;
            }
            projectVideo.src = videoUrl;
            projectVideo.style.display = 'block';
            calmAudio.setMediaPaused(true, true);
            projectVideo.load();
            projectVideo.play().catch(() => { });

            modal.classList.add('open');
            setBackgroundInertForModal(true);
            if (closeModalBtn) {
                closeModalBtn.focus();
            }
        }
    };

    const closeModal = () => {
        if (modal) {
            modal.classList.remove('open');
            modal.setAttribute('aria-label', 'Project video preview');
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
        setBackgroundInertForModal(false);
        if (lastModalTrigger && typeof lastModalTrigger.focus === 'function' && lastModalTrigger.isConnected) {
            lastModalTrigger.focus();
        }
        lastModalTrigger = null;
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
                openModal(videoUrl, button);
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

    // Custom Interactive Cursor System - Active on default mouse cursor, disabled on mouse interaction
    const isMouseEffectEnabled = true;
    const cursorDot = document.getElementById('custom-cursor-dot');
    const cursorRing = document.getElementById('custom-cursor-ring');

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

        const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

        // Pop Mode Cursor Effects Controller (disabled in Zen mode & reduced motion)
        const reducedMotionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        const isPopCursorActive = () => (
            !document.documentElement.classList.contains('motion-hidden') &&
            !(reducedMotionMq && reducedMotionMq.matches)
        );

        const fxCanvas = document.createElement('canvas');
        fxCanvas.id = 'custom-cursor-fx';
        fxCanvas.setAttribute('aria-hidden', 'true');
        if (cursorRing.parentNode) {
            cursorRing.parentNode.insertBefore(fxCanvas, cursorRing);
        } else {
            document.body.appendChild(fxCanvas);
        }
        const fxCtx = fxCanvas.getContext('2d', { alpha: true });

        let fxWidth = 0;
        let fxHeight = 0;
        let fxDpr = 1;
        const resizeFxCanvas = () => {
            if (!fxCtx) return;
            fxWidth = window.innerWidth;
            fxHeight = window.innerHeight;
            fxDpr = Math.min(window.devicePixelRatio || 1, 2);
            fxCanvas.width = Math.round(fxWidth * fxDpr);
            fxCanvas.height = Math.round(fxHeight * fxDpr);
            fxCtx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
        };
        resizeFxCanvas();
        window.addEventListener('resize', resizeFxCanvas, { passive: true });

        let fxColors = {
            lightCoralRGB: '255, 166, 166',
            isDark: true
        };
        const syncFxColors = () => {
            const attr = document.documentElement.getAttribute('data-theme');
            const isDark = attr !== 'light';
            const styles = getComputedStyle(document.documentElement);
            fxColors = {
                lightCoralRGB: styles.getPropertyValue('--cursor-light-rgb').trim() || (isDark ? '255, 166, 166' : '242, 124, 117'),
                isDark
            };
        };
        syncFxColors();

        const TRAIL_LIFESPAN = 220;
        const MAX_TRAIL_POINTS = 16;
        const MAX_BUBBLES = 96;
        const MAX_RIPPLES = 12;
        const trailPoints = [];
        const clickRipples = [];
        const bubbles = [];
        let lastBubbleX = -100;
        let lastBubbleY = -100;
        let isFxLoopRunning = false;

        const clearFxState = () => {
            trailPoints.length = 0;
            clickRipples.length = 0;
            bubbles.length = 0;
            lastBubbleX = -100;
            lastBubbleY = -100;
            isFxLoopRunning = false;
            if (cursorRing.style.transform) {
                cursorRing.style.transform = '';
            }
            if (fxCtx) {
                fxCtx.clearRect(0, 0, fxWidth, fxHeight);
            }
        };

        const pushBubble = (bubble) => {
            if (bubbles.length >= MAX_BUBBLES) {
                bubbles.shift();
            }
            bubbles.push(bubble);
        };

        const spawnMoveBubbles = (x, y, dx, dy, now) => {
            const dist = Math.hypot(dx, dy);
            const count = dist > 28 ? 3 : 2;
            const baseAngle = Math.atan2(dy, dx) + Math.PI;
            for (let i = 0; i < count; i++) {
                const spread = (Math.random() - 0.5) * 1.7;
                const speed = 0.35 + Math.random() * 0.9;
                pushBubble({
                    x: x + (Math.random() - 0.5) * 10,
                    y: y + (Math.random() - 0.5) * 10,
                    vx: Math.cos(baseAngle + spread) * speed,
                    vy: Math.sin(baseAngle + spread) * speed - 0.18,
                    size: 2.3 + Math.random() * 2.8,
                    startTime: now,
                    duration: 520 + Math.random() * 240,
                    phase: Math.random() * Math.PI * 2
                });
            }
        };

        const spawnClickBurst = (x, y, isOverInteractive) => {
            if (!fxCtx || !isPopCursorActive()) return;
            const now = performance.now();

            const pushRipple = (ripple) => {
                if (clickRipples.length >= MAX_RIPPLES) {
                    clickRipples.shift();
                }
                clickRipples.push(ripple);
            };

            pushRipple({
                x,
                y,
                startTime: now,
                duration: isOverInteractive ? 420 : 480,
                maxRadius: isOverInteractive ? 26 : 38,
                lineWidth: 1.5
            });

            pushRipple({
                x,
                y,
                startTime: now + 70,
                duration: isOverInteractive ? 480 : 560,
                maxRadius: isOverInteractive ? 34 : 50,
                lineWidth: 1.15
            });

            const bubbleCount = isOverInteractive ? 7 : 10;
            for (let i = 0; i < bubbleCount; i++) {
                const angle = (Math.PI * 2 * i) / bubbleCount + (Math.random() - 0.5) * 0.45;
                const speed = (isOverInteractive ? 1.2 : 1.75) + Math.random() * 1.6;
                pushBubble({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 0.25,
                    size: 2.6 + Math.random() * 3.2,
                    startTime: now,
                    duration: 540 + Math.random() * 220,
                    phase: angle
                });
            }

            startFxLoop();
        };

        const startFxLoop = () => {
            if (!fxCtx || isFxLoopRunning || !isPopCursorActive()) return;
            isFxLoopRunning = true;
            requestAnimationFrame(renderFx);
        };

        const renderFx = (now) => {
            if (!fxCtx || !isPopCursorActive()) {
                clearFxState();
                return;
            }

            fxCtx.clearRect(0, 0, fxWidth, fxHeight);

            while (trailPoints.length > 0 && now - trailPoints[0].time > TRAIL_LIFESPAN) {
                trailPoints.shift();
            }

            // Silky Tapered Kinetic Trail Ribbon (Lighter Coral)
            if (trailPoints.length > 1) {
                fxCtx.lineCap = 'round';
                fxCtx.lineJoin = 'round';
                const maxTrailAlpha = fxColors.isDark ? 0.24 : 0.2;
                for (let i = 1; i < trailPoints.length; i++) {
                    const p0 = trailPoints[i - 1];
                    const p1 = trailPoints[i];
                    const ageRatio = 1 - (now - p1.time) / TRAIL_LIFESPAN;
                    if (ageRatio <= 0) continue;
                    const progress = i / (trailPoints.length - 1);
                    const segAlpha = Math.max(0, ageRatio * progress * maxTrailAlpha);
                    fxCtx.strokeStyle = `rgba(${fxColors.lightCoralRGB}, ${segAlpha.toFixed(3)})`;
                    fxCtx.lineWidth = 0.6 + progress * 2.0;
                    fxCtx.beginPath();
                    fxCtx.moveTo(p0.x, p0.y);
                    fxCtx.lineTo(p1.x, p1.y);
                    fxCtx.stroke();
                }
            }

            // Concentric Pulse Ripples on Click (Lighter Coral)
            for (let i = clickRipples.length - 1; i >= 0; i--) {
                const r = clickRipples[i];
                const elapsed = now - r.startTime;
                if (elapsed < 0) continue;
                const p = elapsed / r.duration;
                if (p >= 1) {
                    clickRipples.splice(i, 1);
                    continue;
                }
                const ease = 1 - Math.pow(1 - p, 3);
                const radius = 5 + (r.maxRadius - 5) * ease;
                const alpha = Math.pow(1 - p, 2) * (fxColors.isDark ? 0.56 : 0.48);
                fxCtx.strokeStyle = `rgba(${fxColors.lightCoralRGB}, ${alpha.toFixed(3)})`;
                fxCtx.lineWidth = Math.max(0.5, r.lineWidth * (1 - p * 0.55));
                fxCtx.beginPath();
                fxCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
                fxCtx.stroke();
            }

            // Floating Lighter-Coral Bubbles
            for (let i = bubbles.length - 1; i >= 0; i--) {
                const b = bubbles[i];
                const elapsed = now - b.startTime;
                const p = elapsed / b.duration;
                if (p >= 1) {
                    bubbles.splice(i, 1);
                    continue;
                }
                b.x += b.vx + Math.sin(now * 0.008 + b.phase) * 0.22;
                b.y += b.vy;
                b.vx *= 0.94;
                b.vy = b.vy * 0.94 - 0.016;

                const fadeIn = Math.min(1, p * 5);
                const fadeOut = Math.pow(1 - p, 1.45);
                const alpha = fadeIn * fadeOut * (fxColors.isDark ? 0.84 : 0.76);
                const radius = b.size * (0.92 + p * 0.28);

                // Delicate translucent bubble body
                fxCtx.fillStyle = `rgba(${fxColors.lightCoralRGB}, ${(alpha * 0.14).toFixed(3)})`;
                fxCtx.beginPath();
                fxCtx.arc(b.x, b.y, radius, 0, Math.PI * 2);
                fxCtx.fill();

                // Crisp bubble rim
                fxCtx.strokeStyle = `rgba(${fxColors.lightCoralRGB}, ${(alpha * 0.82).toFixed(3)})`;
                fxCtx.lineWidth = 1.05;
                fxCtx.beginPath();
                fxCtx.arc(b.x, b.y, radius, 0, Math.PI * 2);
                fxCtx.stroke();

                // Tiny inner specular highlight dot
                const glintRadius = Math.max(0.55, radius * 0.22);
                fxCtx.fillStyle = `rgba(${fxColors.lightCoralRGB}, ${(alpha * 0.68).toFixed(3)})`;
                fxCtx.beginPath();
                fxCtx.arc(b.x - radius * 0.34, b.y - radius * 0.34, glintRadius, 0, Math.PI * 2);
                fxCtx.fill();
            }

            const hasActiveFx =
                trailPoints.length > 0 ||
                clickRipples.length > 0 ||
                bubbles.length > 0;

            if (!hasActiveFx) {
                isFxLoopRunning = false;
                fxCtx.clearRect(0, 0, fxWidth, fxHeight);
                return;
            }

            requestAnimationFrame(renderFx);
        };

        const fxObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (mutation.attributeName === 'data-theme') {
                    syncFxColors();
                } else if (mutation.attributeName === 'class') {
                    if (!isPopCursorActive()) {
                        clearFxState();
                    } else if (isCursorActive) {
                        syncFxColors();
                        startFxLoop();
                    }
                }
            }
        });
        fxObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['data-theme', 'class']
        });

        if (reducedMotionMq && typeof reducedMotionMq.addEventListener === 'function') {
            reducedMotionMq.addEventListener('change', () => {
                if (!isPopCursorActive()) {
                    clearFxState();
                } else if (isCursorActive) {
                    startFxLoop();
                }
            });
        }

        const startRenderLoop = () => {
            if (!isLoopRunning) {
                isLoopRunning = true;
                requestAnimationFrame(renderCursor);
            }
        };

        // Event Delegation for Hover Target Detection (with safety type checks - video excluded so custom cursor stays visible)
        const interactiveSelector = 'a, button, summary, input, textarea, select, [role="button"], .sidebar-group-trigger, .process-hotspot, .process-node, .logo-trigger, .logo-link, .hamburger-menu, .menu-item, .panel-link, .mobile-nav-btn, .btn-outline, .open-project-modal, .more-details-btn, .nav-btn, .contact-value, .social-icon-btn, .pwa-install, .back-to-top, .btn, .nav-link, .close-modal, .pwa-install-close, .pwa-btn-dismiss, .pwa-btn-install, .quick-card-back';

        const handlePointerMove = (e) => {
            if (e.pointerType === 'touch') return;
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
                    lastBubbleX = mouseX;
                    lastBubbleY = mouseY;
                }
            }

            // Immediately evaluate hover state on pointer move (handles Safari dropped mouseout)
            const targetEl = e.target;
            const isHoveringInteractive = !!(targetEl && targetEl.closest && targetEl.closest(interactiveSelector));

            if (isHoveringInteractive) {
                if (!document.body.classList.contains('cursor-hover')) {
                    document.body.classList.add('cursor-hover');
                }
            } else {
                if (document.body.classList.contains('cursor-hover')) {
                    document.body.classList.remove('cursor-hover');
                }
            }

            if (isPopCursorActive()) {
                const now = performance.now();
                if (!isHoveringInteractive) {
                    const lastPt = trailPoints[trailPoints.length - 1];
                    if (!lastPt || Math.hypot(mouseX - lastPt.x, mouseY - lastPt.y) >= 2) {
                        trailPoints.push({ x: mouseX, y: mouseY, time: now });
                        if (trailPoints.length > MAX_TRAIL_POINTS) {
                            trailPoints.shift();
                        }
                    }

                    const bubbleDx = mouseX - lastBubbleX;
                    const bubbleDy = mouseY - lastBubbleY;
                    if (Math.hypot(bubbleDx, bubbleDy) >= 12) {
                        spawnMoveBubbles(mouseX, mouseY, bubbleDx, bubbleDy, now);
                        lastBubbleX = mouseX;
                        lastBubbleY = mouseY;
                    }
                }
                startFxLoop();
            }

            startRenderLoop();
        };

        const activateCursor = () => {
            isCursorActive = true;
            if (!document.body.classList.contains('cursor-active')) {
                document.body.classList.add('cursor-active');
            }
            startRenderLoop();
            if (isPopCursorActive()) {
                startFxLoop();
            }
        };

        const deactivateCursor = (e) => {
            if (!e || !e.relatedTarget) {
                isCursorActive = false;
                document.body.classList.remove('cursor-active');
                document.body.classList.remove('cursor-hover');
                trailPoints.length = 0;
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
            clearFxState();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                activateCursor();
            } else {
                isCursorActive = false;
                document.body.classList.remove('cursor-active');
                document.body.classList.remove('cursor-hover');
                clearFxState();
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

        if (window.PointerEvent) {
            window.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'touch') return;
                document.body.classList.add('cursor-click');
                spawnClickBurst(e.clientX, e.clientY, document.body.classList.contains('cursor-hover'));
            }, { passive: true });
            window.addEventListener('pointerup', () => {
                document.body.classList.remove('cursor-click');
            }, { passive: true });
        } else {
            window.addEventListener('mousedown', (e) => {
                document.body.classList.add('cursor-click');
                spawnClickBurst(e.clientX, e.clientY, document.body.classList.contains('cursor-hover'));
            });
            window.addEventListener('mouseup', () => {
                document.body.classList.remove('cursor-click');
            });
        }

        document.body.addEventListener('mouseover', (e) => {
            if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
                document.body.classList.add('cursor-hover');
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

        // Render loop for smooth cursor interpolation (on-demand optimized)
        const renderCursor = () => {
            if (!isCursorActive) {
                isLoopRunning = false;
                if (cursorRing.style.transform) {
                    cursorRing.style.transform = '';
                }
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

            // Velocity-reactive elastic stretch in Pop mode
            const vx = mouseX - ringX;
            const vy = mouseY - ringY;
            const speed = Math.hypot(vx, vy);
            if (
                isPopCursorActive() &&
                !document.body.classList.contains('cursor-click') &&
                !document.body.classList.contains('cursor-hover') &&
                speed > 1.2
            ) {
                const angle = Math.atan2(vy, vx);
                const stretch = Math.min(speed * 0.011, 0.34);
                const sx = (1 + stretch).toFixed(3);
                const sy = (1 - stretch * 0.42).toFixed(3);
                cursorRing.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(3)}rad) scale(${sx}, ${sy})`;
            } else if (cursorRing.style.transform) {
                cursorRing.style.transform = '';
            }

            // Check if cursor has fully settled
            const isIdle =
                Math.abs(dotX - mouseX) < 0.1 &&
                Math.abs(dotY - mouseY) < 0.1 &&
                Math.abs(ringX - mouseX) < 0.1 &&
                Math.abs(ringY - mouseY) < 0.1;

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
                if (cursorRing.style.transform) {
                    cursorRing.style.transform = '';
                }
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
    // Design Process Diagram Node, Tooltip & Path Animation (Synchronized)
    // -------------------------------------------------------------------------
    const processStageTrack = document.querySelector('.process-stage-track');
    if (processStageTrack) {
        const hotspots = processStageTrack.querySelectorAll('.process-hotspot');
        const nodes = processStageTrack.querySelectorAll('.process-node');
        let isUserInteracting = false;
        let resumeDelayTimer = null;
        let isTrackInView = true;
        let currentSyncedStep = '1';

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

        const syncTooltipStep = (step) => {
            currentSyncedStep = step;
            if (!isUserInteracting && !isMotionHidden() && isTrackInView) {
                activateStep(step, false);
            }
        };

        const pauseForInteraction = () => {
            isUserInteracting = true;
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
                    activateStep(currentSyncedStep, false);
                }
            }, 1800);
        };

        // User interaction handlers on nodes
        nodes.forEach(node => {
            const step = node.getAttribute('data-step');
            node.addEventListener('mouseenter', () => {
                pauseForInteraction();
                activateStep(step, true);
            });
            node.addEventListener('mouseleave', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            node.addEventListener('focus', () => {
                pauseForInteraction();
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
                activateStep(step, true);
            });
            hotspot.addEventListener('mouseleave', () => {
                deactivateAll();
                resumeAfterInteraction();
            });
            hotspot.addEventListener('focus', () => {
                pauseForInteraction();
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
                    activateStep(step, true);
                }
                resumeAfterInteraction();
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

        // ---------------------------------------------------------------------
        // Process Traveler Animated Dot
        // ---------------------------------------------------------------------
        const createProcessTraveler = () => {
            const svg = processStageTrack.querySelector('.process-diagram-svg');
            const travelerLayer = svg ? svg.querySelector('.process-traveler-layer') : null;
            const guidesGroup = svg ? svg.querySelector('.process-motion-guides') : null;
            if (!svg || !travelerLayer || !guidesGroup) {
                return { start: () => { }, pause: () => { }, restart: () => { } };
            }

            const SVG_NS = 'http://www.w3.org/2000/svg';
            const PARTICLE_COUNT = 7;
            const DOT_RADIUS = 8.0;
            const node5 = svg.querySelector('.process-node[data-step="5"]');

            const setForwardRipple = (active) => {
                if (!node5) return;
                node5.classList.toggle('emit-forward-ripple', active);
            };

            const reducedMotionMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
            const prefersReducedMotion = () => !!(reducedMotionMQ && reducedMotionMQ.matches);

            /** Pre-sample an SVG path element into a uniform arc-length lookup table. */
            const buildGuideSampler = (pathEl) => {
                if (!pathEl || typeof pathEl.getTotalLength !== 'function') return null;
                const total = pathEl.getTotalLength();
                if (!total || !Number.isFinite(total)) return null;
                const count = Math.max(120, Math.min(900, Math.ceil(total / 3)));
                const coords = new Float32Array((count + 1) * 2);
                for (let i = 0; i <= count; i++) {
                    const pt = pathEl.getPointAtLength((i / count) * total);
                    coords[i * 2] = pt.x;
                    coords[i * 2 + 1] = pt.y;
                }
                return { total, count, coords };
            };

            const sampleAt = (guide, len) => {
                const clamped = Math.max(0, Math.min(guide.total, len));
                const f = (clamped / guide.total) * guide.count;
                const i0 = Math.floor(f);
                const i1 = Math.min(guide.count, i0 + 1);
                const frac = f - i0;
                const x = guide.coords[i0 * 2] + (guide.coords[i1 * 2] - guide.coords[i0 * 2]) * frac;
                const y = guide.coords[i0 * 2 + 1] + (guide.coords[i1 * 2 + 1] - guide.coords[i0 * 2 + 1]) * frac;
                return [x, y];
            };

            const guides = {
                tangled: buildGuideSampler(guidesGroup.querySelector('[data-guide="tangled"]')),
                splits: Array.from({ length: 7 }, (_, i) =>
                    buildGuideSampler(guidesGroup.querySelector(`[data-guide="split-${i}"]`))
                ),
                straight35: buildGuideSampler(guidesGroup.querySelector('[data-guide="straight-3-5"]')),
                revert54: buildGuideSampler(guidesGroup.querySelector('[data-guide="revert-5-4"]')),
                revert43: buildGuideSampler(guidesGroup.querySelector('[data-guide="revert-4-3"]'))
            };

            if (!guides.tangled || guides.splits.some(s => !s) || !guides.straight35 || !guides.revert54 || !guides.revert43) {
                return { start: () => { }, pause: () => { }, restart: () => { } };
            }

            const STEM_END = 64.13;
            const MERGE_START = 342.417;

            const createSvgEl = (tag, attrs) => {
                const el = document.createElementNS(SVG_NS, tag);
                for (const [k, v] of Object.entries(attrs)) {
                    el.setAttribute(k, v);
                }
                return el;
            };

            const createParticle = () => {
                const dot = createSvgEl('circle', {
                    class: 'process-cursor-dot',
                    r: String(DOT_RADIUS),
                    style: 'display:none;'
                });
                travelerLayer.appendChild(dot);
                return { dot, visible: false };
            };

            const particles = Array.from({ length: PARTICLE_COUNT }, createParticle);

            const hideParticle = (p) => {
                if (p.visible) {
                    p.dot.style.display = 'none';
                    p.visible = false;
                }
            };

            const hideAllParticles = () => {
                particles.forEach(hideParticle);
            };

            const renderParticle = (p, [hx, hy], opacity = 1, scale = 1) => {
                if (opacity <= 0.005) {
                    hideParticle(p);
                    return;
                }
                if (!p.visible) {
                    p.dot.style.display = '';
                    p.visible = true;
                }

                p.dot.setAttribute('opacity', opacity.toFixed(3));
                p.dot.setAttribute('cx', hx.toFixed(2));
                p.dot.setAttribute('cy', hy.toFixed(2));
                p.dot.setAttribute('r', (DOT_RADIUS * scale).toFixed(2));
            };

            // Timeline milestones (ms) — extra slow pacing, synchronized tooltips, loops continuously
            const T_PHASE1_END = 15500;                     // 1. Tangled line -> Stage 1 to 2
            const T_PHASE2_END = T_PHASE1_END + 5200;       // 2. Divide into 7 -> Stage 2 to 3
            const T_PHASE3_END = T_PHASE2_END + 6200;       // 3. Straight arrow -> Stage 3 to 5
            const T_PHASE4A_END = T_PHASE3_END + 4600;      // 4a. Revert Stage 5 -> 4
            const T_PHASE4B_END = T_PHASE4A_END + 4600;     // 4b. Revert Stage 4 -> 3
            const T_PHASE5_END = T_PHASE4B_END + 6200;      // 5. Continue Stage 3 -> 5 again
            const T_FADE5_END = T_PHASE5_END + 450;         // Fade out gently at Stage 5
            const T_CYCLE_TOTAL = T_FADE5_END + 3300;       // Hold at Stage 5 so all 4 Wi-Fi ripple arcs complete slowly

            let rafId = null;
            let startTimestamp = null;
            let pausedElapsed = 0;
            let lastElapsed = 0;

            const renderFrame = (elapsed) => {
                const t = elapsed % T_CYCLE_TOTAL;
                setForwardRipple(t >= T_PHASE5_END);

                // Phase 1: Tangled line end point -> Stage 1 to 2
                if (t < T_PHASE1_END) {
                    const p = t / T_PHASE1_END;
                    const pt = sampleAt(guides.tangled, p * guides.tangled.total);
                    const fadeIn = Math.min(1, t / 450);
                    renderParticle(particles[0], pt, fadeIn, 1);
                    for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    syncTooltipStep(t < T_PHASE1_END - 350 ? '1' : '2');
                    return;
                }

                // Phase 2: Divide into 7 parts and follow stroke paths 2 -> 3
                if (t < T_PHASE2_END) {
                    const p = (t - T_PHASE1_END) / (T_PHASE2_END - T_PHASE1_END);
                    syncTooltipStep(p < 0.86 ? '2' : '3');
                    if (p < 0.14) {
                        const u = p / 0.14;
                        const pt = sampleAt(guides.splits[0], u * STEM_END);
                        renderParticle(particles[0], pt, 1, 1);
                        for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    } else if (p < 0.78) {
                        const u = (p - 0.14) / 0.64;
                        const splitScale = 0.74 + 0.26 * Math.max(0, 1 - Math.sin(u * Math.PI) * 1.15);
                        const branchFadeIn = Math.min(1, u / 0.08);
                        const branchFadeOut = Math.min(1, (1 - u) / 0.08);
                        const branchAlpha = Math.min(branchFadeIn, branchFadeOut);

                        const pt0 = sampleAt(guides.splits[0], STEM_END + u * (MERGE_START - STEM_END));
                        renderParticle(particles[0], pt0, 1, splitScale);

                        for (let i = 1; i < PARTICLE_COUNT; i++) {
                            const g = guides.splits[i];
                            const pt = sampleAt(g, u * g.total);
                            renderParticle(particles[i], pt, 0.92 * branchAlpha, splitScale);
                        }
                    } else {
                        const u = (p - 0.78) / 0.22;
                        const pt = sampleAt(guides.splits[0], MERGE_START + u * (guides.splits[0].total - MERGE_START));
                        renderParticle(particles[0], pt, 1, 1);
                        for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    }
                    return;
                }

                // Phase 3: Straight arrow Stage 3 -> 4 -> 5
                if (t < T_PHASE3_END) {
                    for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    const p = (t - T_PHASE2_END) / (T_PHASE3_END - T_PHASE2_END);
                    syncTooltipStep(p < 0.44 ? '3' : (p < 0.93 ? '4' : '5'));
                    const pt = sampleAt(guides.straight35, p * guides.straight35.total);
                    renderParticle(particles[0], pt, 1, 1);
                    return;
                }

                // Phase 4a: Reverting Stage 5 -> 4 (top dashed arc)
                if (t < T_PHASE4A_END) {
                    for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    const p = (t - T_PHASE3_END) / (T_PHASE4A_END - T_PHASE3_END);
                    syncTooltipStep(p < 0.84 ? '5' : '4');
                    const pt = sampleAt(guides.revert54, p * guides.revert54.total);
                    renderParticle(particles[0], pt, 1, 1);
                    return;
                }

                // Phase 4b: Reverting Stage 4 -> 3 (bottom dashed arc)
                if (t < T_PHASE4B_END) {
                    for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    const p = (t - T_PHASE4A_END) / (T_PHASE4B_END - T_PHASE4A_END);
                    syncTooltipStep(p < 0.84 ? '4' : '3');
                    const pt = sampleAt(guides.revert43, p * guides.revert43.total);
                    renderParticle(particles[0], pt, 1, 1);
                    return;
                }

                // Phase 5: Continue Stage 3 -> 5 again and settle at Stage 5
                if (t < T_FADE5_END) {
                    for (let i = 1; i < PARTICLE_COUNT; i++) hideParticle(particles[i]);
                    const dt = t - T_PHASE4B_END;
                    const travelDur = T_PHASE5_END - T_PHASE4B_END;
                    const fadeDur = T_FADE5_END - T_PHASE5_END;
                    const p = Math.min(1, dt / travelDur);
                    syncTooltipStep(p < 0.44 ? '3' : (p < 0.93 ? '4' : '5'));
                    const pt = sampleAt(guides.straight35, p * guides.straight35.total);
                    const fadeOut = dt <= travelDur ? 1 : Math.max(0, 1 - (dt - travelDur) / fadeDur);
                    renderParticle(particles[0], pt, fadeOut, 1);
                    return;
                }

                hideAllParticles();
                syncTooltipStep('5');
            };

            const tick = (now) => {
                if (startTimestamp === null) {
                    startTimestamp = now - pausedElapsed;
                }
                if (isMotionHidden() || prefersReducedMotion() || document.hidden || !isTrackInView) {
                    pause();
                    return;
                }
                const elapsed = now - startTimestamp;
                lastElapsed = elapsed;
                renderFrame(elapsed);
                rafId = window.requestAnimationFrame(tick);
            };

            const start = () => {
                if (isMotionHidden() || prefersReducedMotion() || document.hidden || !isTrackInView) {
                    return;
                }
                if (rafId !== null) return;
                startTimestamp = null;
                rafId = window.requestAnimationFrame(tick);
            };

            const pause = () => {
                if (rafId !== null) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                    pausedElapsed = lastElapsed % T_CYCLE_TOTAL;
                }
                startTimestamp = null;
                setForwardRipple(false);
                hideAllParticles();
            };

            const restart = () => {
                pause();
                pausedElapsed = 0;
                lastElapsed = 0;
                currentSyncedStep = '1';
                start();
            };

            if (reducedMotionMQ && typeof reducedMotionMQ.addEventListener === 'function') {
                reducedMotionMQ.addEventListener('change', (e) => {
                    if (e.matches) {
                        pause();
                        deactivateAll();
                    } else if (!isMotionHidden() && isTrackInView && !document.hidden) {
                        start();
                    }
                });
            }

            return { start, pause, restart };
        };

        const processTraveler = createProcessTraveler();

        // Tab visibility handling
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                processTraveler.pause();
            } else if (!isMotionHidden() && isTrackInView) {
                processTraveler.start();
            }
        });

        // Viewport intersection handling to save cycles
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    isTrackInView = entry.isIntersecting;
                    if (isTrackInView) {
                        if (!isMotionHidden()) {
                            processTraveler.start();
                        }
                    } else {
                        processTraveler.pause();
                        if (!isUserInteracting) {
                            deactivateAll();
                        }
                    }
                });
            }, { threshold: 0.15 });
            observer.observe(processStageTrack);
        } else {
            if (!isMotionHidden()) {
                processTraveler.start();
            }
        }

        window.__processLoop = {
            start: () => {
                processTraveler.restart();
            },
            stop: () => {
                processTraveler.pause();
                deactivateAll();
            }
        };
    }

    // -------------------------------------------------------------------------
    // Topographic Contour Background Canvas Animation (Theme-Adaptive)
    // -------------------------------------------------------------------------
    const initTopographicBackground = () => {
        const canvas = document.getElementById('bg-canvas');
        if (!canvas) return null;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return null;

        const overlayCanvas = document.getElementById('hero-pattern-overlay');
        const overlayCtx = overlayCanvas ? overlayCanvas.getContext('2d', { alpha: true }) : null;
        const heroFrame = overlayCanvas ? overlayCanvas.closest('.hero-profile-frame') : null;
        const heroImg = heroFrame ? heroFrame.querySelector('.hero-profile-img') : null;
        const forcedColorsMq = window.matchMedia ? window.matchMedia('(forced-colors: active)') : null;

        const isDetailsPage = document.body.classList.contains('details-page');
        const mobileDetailsMq = isDetailsPage && window.matchMedia
            ? window.matchMedia('(max-width: 768px)')
            : null;
        const isBackgroundDisabled = () => Boolean(mobileDetailsMq && mobileDetailsMq.matches);

        // Compact 3D Simplex Noise generator for organic topographic elevation
        const createSimplex3D = () => {
            const F3 = 1 / 3;
            const G3 = 1 / 6;
            const grad3 = [
                [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
                [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
                [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]
            ];
            const p = [
                151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
                140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148,
                247, 120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32,
                57, 177, 33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175,
                74, 165, 71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122,
                60, 211, 133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54,
                65, 25, 63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169,
                200, 196, 135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64,
                52, 217, 226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212,
                207, 206, 59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213,
                119, 248, 152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9,
                129, 22, 39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104,
                218, 246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
                81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
                184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
                222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180
            ];
            const perm = new Uint8Array(512);
            const permMod12 = new Uint8Array(512);
            for (let i = 0; i < 512; i++) {
                perm[i] = p[i & 255];
                permMod12[i] = perm[i] % 12;
            }

            return (xin, yin, zin) => {
                let n0, n1, n2, n3;
                const s = (xin + yin + zin) * F3;
                const i = Math.floor(xin + s);
                const j = Math.floor(yin + s);
                const k = Math.floor(zin + s);
                const t = (i + j + k) * G3;
                const x0 = xin - (i - t);
                const y0 = yin - (j - t);
                const z0 = zin - (k - t);

                let i1, j1, k1, i2, j2, k2;
                if (x0 >= y0) {
                    if (y0 >= z0) {
                        i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0;
                    } else if (x0 >= z0) {
                        i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1;
                    } else {
                        i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1;
                    }
                } else {
                    if (y0 < z0) {
                        i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1;
                    } else if (x0 < z0) {
                        i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1;
                    } else {
                        i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0;
                    }
                }

                const x1 = x0 - i1 + G3;
                const y1 = y0 - j1 + G3;
                const z1 = z0 - k1 + G3;
                const x2 = x0 - i2 + 2 * G3;
                const y2 = y0 - j2 + 2 * G3;
                const z2 = z0 - k2 + 2 * G3;
                const x3 = x0 - 1 + 3 * G3;
                const y3 = y0 - 1 + 3 * G3;
                const z3 = z0 - 1 + 3 * G3;

                const ii = i & 255;
                const jj = j & 255;
                const kk = k & 255;

                let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
                if (t0 < 0) n0 = 0;
                else {
                    const g0 = grad3[permMod12[ii + perm[jj + perm[kk]]]];
                    t0 *= t0;
                    n0 = t0 * t0 * (g0[0] * x0 + g0[1] * y0 + g0[2] * z0);
                }

                let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
                if (t1 < 0) n1 = 0;
                else {
                    const g1 = grad3[permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]]];
                    t1 *= t1;
                    n1 = t1 * t1 * (g1[0] * x1 + g1[1] * y1 + g1[2] * z1);
                }

                let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
                if (t2 < 0) n2 = 0;
                else {
                    const g2 = grad3[permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]]];
                    t2 *= t2;
                    n2 = t2 * t2 * (g2[0] * x2 + g2[1] * y2 + g2[2] * z2);
                }

                let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
                if (t3 < 0) n3 = 0;
                else {
                    const g3 = grad3[permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]]];
                    t3 *= t3;
                    n3 = t3 * t3 * (g3[0] * x3 + g3[1] * y3 + g3[2] * z3);
                }

                return 32 * (n0 + n1 + n2 + n3);
            };
        };

        const simplex3D = createSimplex3D();

        let width = 0;
        let height = 0;
        let dpr = 1;
        let cellSize = 14;
        let cols = 0;
        let rows = 0;
        let field = new Float32Array(0);

        let animFrameId = null;
        let isRunning = false;
        let lastTimestamp = 0;
        let time = 0;
        const FORMATION_DURATION = 2.65;
        let formationElapsed = 0;
        let formationActive = false;

        // Subtle pointer ripple & scroll parallax state
        const mouse = { x: -1000, y: -1000, active: false };
        let smoothMouseX = -1000;
        let smoothMouseY = -1000;
        let cursorStrength = 0;
        let mouseInactivityTimer = null;
        let scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        let targetScrollY = scrollY;

        // Theme palette cache synced with CSS variables
        let lastThemeAttr = null;
        let themeColors = {
            lineRGB: '148, 205, 255',
            lineAlpha: 0.04,
            indexAlpha: 0.068,
            accentRGB: '255, 107, 107',
            accentAlpha: 0.16
        };

        const updateTheme = () => {
            const attr = document.documentElement.getAttribute('data-theme');
            const isDark = attr === 'dark' || (!attr && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
            const styles = getComputedStyle(document.documentElement);

            themeColors = {
                lineRGB: styles.getPropertyValue('--topo-line-rgb').trim() || (isDark ? '148, 205, 255' : '11, 30, 62'),
                lineAlpha: parseFloat(styles.getPropertyValue('--topo-line-alpha')) || 0.04,
                indexAlpha: parseFloat(styles.getPropertyValue('--topo-index-alpha')) || 0.068,
                accentRGB: styles.getPropertyValue('--topo-accent-rgb').trim() || styles.getPropertyValue('--accent-rgb').trim() || (isDark ? '255, 107, 107' : '242, 124, 117'),
                accentAlpha: parseFloat(styles.getPropertyValue('--topo-accent-alpha')) || 0.16
            };
            lastThemeAttr = attr || (isDark ? 'dark' : 'light');
        };

        // Evenly spaced contour elevation thresholds matching organic map density
        const CONTOUR_LEVELS = [
            -0.78, -0.65, -0.52, -0.39, -0.26, -0.13,
            0.0,
            0.13, 0.26, 0.39, 0.52, 0.65, 0.78
        ];

        const HERO_LOAD_DURATION = 4.2;
        const HERO_INTRO_DOCK_DELAY = 0.28;
        let heroLoadElapsed = 0;
        let heroLoadState = 'done'; // 'waiting-intro' | 'waiting-image' | 'loading' | 'done'
        let heroIntroWaitElapsed = 0;
        let heroImgReady = Boolean(heroImg && heroImg.complete && heroImg.naturalWidth > 0);
        let heroImgFailed = false;
        let smoothHeroScrollVis = 1;
        let heroScrollInit = false;

        // Reusable offscreen canvases for contour-masked hero image loader & scroll dissolve
        const heroMaskCanvas = document.createElement('canvas');
        const heroMaskCtx = heroMaskCanvas.getContext('2d', { alpha: true });
        const heroPortraitCanvas = document.createElement('canvas');
        const heroPortraitCtx = heroPortraitCanvas.getContext('2d', { alpha: true });
        let heroMaskImageData = null;
        let heroElevGrid = new Float32Array(0);
        let heroGridW = 0;
        let heroGridH = 0;

        const clearHeroClasses = () => {
            if (!heroFrame) return;
            heroFrame.classList.remove('is-topo-active', 'is-topo-dissolved', 'is-topo-masked');
        };

        const clearHeroOverlay = () => {
            if (overlayCanvas && overlayCtx && overlayCanvas.width > 0 && overlayCanvas.height > 0) {
                overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
            }
        };

        const sampleTopoField = (vx, vy) => {
            if (cols < 2 || rows < 2 || field.length === 0) return 0;
            const gx = vx / cellSize;
            const gy = vy / cellSize;
            const c0 = Math.max(0, Math.min(cols - 2, Math.floor(gx)));
            const r0 = Math.max(0, Math.min(rows - 2, Math.floor(gy)));
            const tx = Math.max(0, Math.min(1, gx - c0));
            const ty = Math.max(0, Math.min(1, gy - r0));
            const row0 = r0 * cols;
            const row1 = (r0 + 1) * cols;
            const v00 = field[row0 + c0];
            const v10 = field[row0 + c0 + 1];
            const v01 = field[row1 + c0];
            const v11 = field[row1 + c0 + 1];
            const top = v00 + (v10 - v00) * tx;
            const bot = v01 + (v11 - v01) * tx;
            return top + (bot - top) * ty;
        };

        const traceHeroContourLevel = (targetCtx, grid, gw, gh, rectW, rectH, level) => {
            const sx = rectW / (gw - 1);
            const sy = rectH / (gh - 1);
            targetCtx.beginPath();

            const seg = (x0, y0, v0, v1, v2, v3, eA, eB) => {
                const x1 = x0 + sx;
                const y1 = y0 + sy;
                let ax, ay, bx, by;
                if (eA === 0) { ax = x0 + interpEdge(v0, v1, level) * sx; ay = y0; }
                else if (eA === 1) { ax = x1; ay = y0 + interpEdge(v1, v2, level) * sy; }
                else if (eA === 2) { ax = x0 + interpEdge(v3, v2, level) * sx; ay = y1; }
                else { ax = x0; ay = y0 + interpEdge(v0, v3, level) * sy; }

                if (eB === 0) { bx = x0 + interpEdge(v0, v1, level) * sx; by = y0; }
                else if (eB === 1) { bx = x1; by = y0 + interpEdge(v1, v2, level) * sy; }
                else if (eB === 2) { bx = x0 + interpEdge(v3, v2, level) * sx; by = y1; }
                else { bx = x0; by = y0 + interpEdge(v0, v3, level) * sy; }

                targetCtx.moveTo(ax, ay);
                targetCtx.lineTo(bx, by);
            };

            for (let r = 0; r < gh - 1; r++) {
                const rOff = r * gw;
                const nOff = (r + 1) * gw;
                const y0 = r * sy;
                for (let c = 0; c < gw - 1; c++) {
                    const v0 = grid[rOff + c];
                    const v1 = grid[rOff + c + 1];
                    const v2 = grid[nOff + c + 1];
                    const v3 = grid[nOff + c];
                    const minV = Math.min(v0, v1, v2, v3);
                    if (level < minV) continue;
                    const maxV = Math.max(v0, v1, v2, v3);
                    if (level > maxV) continue;

                    const idx =
                        (v0 >= level ? 8 : 0) |
                        (v1 >= level ? 4 : 0) |
                        (v2 >= level ? 2 : 0) |
                        (v3 >= level ? 1 : 0);
                    if (idx === 0 || idx === 15) continue;

                    const x0 = c * sx;
                    switch (idx) {
                        case 1: case 14: seg(x0, y0, v0, v1, v2, v3, 3, 2); break;
                        case 2: case 13: seg(x0, y0, v0, v1, v2, v3, 2, 1); break;
                        case 3: case 12: seg(x0, y0, v0, v1, v2, v3, 3, 1); break;
                        case 4: case 11: seg(x0, y0, v0, v1, v2, v3, 0, 1); break;
                        case 6: case 9: seg(x0, y0, v0, v1, v2, v3, 0, 2); break;
                        case 7: case 8: seg(x0, y0, v0, v1, v2, v3, 0, 3); break;
                        case 5: {
                            if ((v0 + v1 + v2 + v3) * 0.25 >= level) {
                                seg(x0, y0, v0, v1, v2, v3, 0, 3);
                                seg(x0, y0, v0, v1, v2, v3, 2, 1);
                            } else {
                                seg(x0, y0, v0, v1, v2, v3, 0, 1);
                                seg(x0, y0, v0, v1, v2, v3, 3, 2);
                            }
                            break;
                        }
                        case 10: {
                            if ((v0 + v1 + v2 + v3) * 0.25 >= level) {
                                seg(x0, y0, v0, v1, v2, v3, 0, 1);
                                seg(x0, y0, v0, v1, v2, v3, 3, 2);
                            } else {
                                seg(x0, y0, v0, v1, v2, v3, 0, 3);
                                seg(x0, y0, v0, v1, v2, v3, 2, 1);
                            }
                            break;
                        }
                    }
                }
            }
            targetCtx.stroke();
        };

        const computeHeroScrollVisibility = (rect) => {
            const winScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
            const docTop = rect.top + winScrollY;
            const vh = window.innerHeight || height || 1;
            const dissolveStart = Math.max(16, docTop - vh * 0.14);
            const dissolveDist = Math.max(420, Math.min(rect.height * 1.15, vh * 0.85));
            const rawP = (winScrollY - dissolveStart) / dissolveDist;
            const clampedP = rawP < 0 ? 0 : (rawP > 1 ? 1 : rawP);
            const easedP = clampedP * clampedP * (3 - 2 * clampedP);
            return 1 - easedP;
        };

        const ensureHeroElevGrid = (rectW, rectH) => {
            const gw = Math.max(44, Math.min(84, Math.ceil(rectW / 7)));
            const gh = Math.max(54, Math.min(108, Math.ceil(rectH / 7)));
            if (gw !== heroGridW || gh !== heroGridH) {
                heroGridW = gw;
                heroGridH = gh;
                heroElevGrid = new Float32Array(gw * gh);
                heroMaskCanvas.width = gw;
                heroMaskCanvas.height = gh;
                heroMaskImageData = heroMaskCtx ? heroMaskCtx.createImageData(gw, gh) : null;
            }
        };

        const copyBgContoursToHero = (rect, targetW, targetH, passes, alphaScale) => {
            const clipLeft = Math.max(0, rect.left);
            const clipTop = Math.max(0, rect.top);
            const clipRight = Math.min(width, rect.right);
            const clipBottom = Math.min(height, rect.bottom);
            const clipW = clipRight - clipLeft;
            const clipH = clipBottom - clipTop;
            if (clipW <= 0 || clipH <= 0 || alphaScale <= 0.005) return;

            const srcScaleX = canvas.width / width;
            const srcScaleY = canvas.height / height;
            const dstScaleX = targetW / rect.width;
            const dstScaleY = targetH / rect.height;

            const sx = clipLeft * srcScaleX;
            const sy = clipTop * srcScaleY;
            const sw = clipW * srcScaleX;
            const sh = clipH * srcScaleY;
            const dx = (clipLeft - rect.left) * dstScaleX;
            const dy = (clipTop - rect.top) * dstScaleY;
            const dw = clipW * dstScaleX;
            const dh = clipH * dstScaleY;

            overlayCtx.save();
            overlayCtx.globalAlpha = Math.max(0, Math.min(1, alphaScale));
            for (let p = 0; p < passes; p++) {
                overlayCtx.drawImage(canvas, sx, sy, sw, sh, dx, dy, dw, dh);
            }
            overlayCtx.restore();
        };

        const syncHeroOverlay = (delta = 0, advance = false) => {
            if (!overlayCanvas || !overlayCtx || width <= 0 || height <= 0 || canvas.width <= 0 || canvas.height <= 0) {
                return;
            }
            if (isBackgroundDisabled() || (forcedColorsMq && forcedColorsMq.matches)) {
                clearHeroOverlay();
                clearHeroClasses();
                return;
            }

            const rect = overlayCanvas.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;

            const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
            const targetW = Math.round(rect.width * dpr);
            const targetH = Math.round(rect.height * dpr);
            if (overlayCanvas.width !== targetW || overlayCanvas.height !== targetH) {
                overlayCanvas.width = targetW;
                overlayCanvas.height = targetH;
            }

            const canUseEffect = !isMotionHidden && heroImg && !heroImgFailed;

            // Compute scroll visibility directly from frame's viewport position
            const targetScrollVis = canUseEffect ? computeHeroScrollVisibility(rect) : 1;
            if (!heroScrollInit || !advance) {
                smoothHeroScrollVis = targetScrollVis;
                heroScrollInit = true;
            } else {
                smoothHeroScrollVis += (targetScrollVis - smoothHeroScrollVis) * Math.min(1, delta * 2.2);
                if (Math.abs(targetScrollVis - smoothHeroScrollVis) < 0.002) {
                    smoothHeroScrollVis = targetScrollVis;
                }
            }

            // Advance the hero topographic contour image loader state machine
            if (!canUseEffect) {
                heroLoadState = 'done';
            } else if (advance && heroLoadState !== 'done') {
                const html = document.documentElement;
                if (heroLoadState === 'waiting-intro') {
                    const introHolding = (html.classList.contains('intro-pending') || html.classList.contains('intro-active')) &&
                        !html.classList.contains('intro-docking');
                    if (!introHolding) {
                        heroIntroWaitElapsed += delta;
                        if (heroIntroWaitElapsed >= HERO_INTRO_DOCK_DELAY) {
                            heroLoadState = heroImgReady ? 'loading' : 'waiting-image';
                        }
                    }
                } else if (heroLoadState === 'waiting-image') {
                    if (heroImgReady) {
                        heroLoadState = 'loading';
                    }
                } else if (heroLoadState === 'loading') {
                    heroLoadElapsed += delta;
                    if (heroLoadElapsed >= HERO_LOAD_DURATION) {
                        heroLoadElapsed = HERO_LOAD_DURATION;
                        heroLoadState = 'done';
                    }
                }
            }

            // Compute eased loader progress (0 -> 1)
            let loadProgress = 1;
            if (canUseEffect && heroLoadState !== 'done') {
                if (heroLoadState === 'loading') {
                    const rawP = Math.max(0, Math.min(1, heroLoadElapsed / HERO_LOAD_DURATION));
                    loadProgress = rawP * rawP * (3 - 2 * rawP);
                } else {
                    loadProgress = 0;
                }
            }

            const reveal = loadProgress * smoothHeroScrollVis;
            overlayCtx.clearRect(0, 0, targetW, targetH);

            // Static mode / reduced motion / image error: show crisp native <img> + matching bg contour lines
            if (!canUseEffect || (heroLoadState === 'done' && smoothHeroScrollVis >= 0.997)) {
                clearHeroClasses();
                copyBgContoursToHero(rect, targetW, targetH, 3, 1);
                return;
            }

            // Completely scrolled past hero: disappear cleanly into the background contours
            if (smoothHeroScrollVis <= 0.005) {
                if (heroFrame) {
                    heroFrame.classList.remove('is-topo-active', 'is-topo-masked');
                    heroFrame.classList.add('is-topo-dissolved');
                }
                return;
            }

            // Active contour loader reveal OR scroll-driven topographic dissolve
            if (heroFrame) {
                heroFrame.classList.remove('is-topo-dissolved');
                heroFrame.classList.add('is-topo-active');
                heroFrame.classList.toggle('is-topo-masked', heroImgReady);
            }

            ensureHeroElevGrid(rect.width, rect.height);
            const gw = heroGridW;
            const gh = heroGridH;

            // Blend exact background simplex topographic heightfield with soft portrait radial focus
            const thresh = 1.14 - reveal * 1.32; // 1.14 (hidden) -> -0.18 (fully revealed)
            const soft = 0.06;
            const data = heroMaskImageData ? heroMaskImageData.data : null;

            for (let r = 0; r < gh; r++) {
                const v = r / (gh - 1);
                const vy = rect.top + v * rect.height;
                const dy = (v - 0.36) * 0.92;
                const rOff = r * gw;

                for (let c = 0; c < gw; c++) {
                    const u = c / (gw - 1);
                    const vx = rect.left + u * rect.width;
                    const dx = (u - 0.5) * 1.12;
                    const dist = Math.hypot(dx, dy);
                    const radial = Math.max(0, 1 - dist / 0.94);

                    const topo = sampleTopoField(vx, vy);
                    const topoNorm = Math.max(0, Math.min(1, (topo + 0.82) / 1.64));
                    const elev = topoNorm * 0.48 + radial * 0.52;
                    heroElevGrid[rOff + c] = elev;

                    if (data) {
                        const tEdge = Math.max(0, Math.min(1, (elev - (thresh - soft)) / (soft * 2)));
                        const alpha = tEdge * tEdge * (3 - 2 * tEdge);
                        const pIdx = (rOff + c) * 4;
                        data[pIdx] = 255;
                        data[pIdx + 1] = 255;
                        data[pIdx + 2] = 255;
                        data[pIdx + 3] = Math.round(alpha * 255);
                    }
                }
            }

            // 1. Copy exact matching background contour lines across the portrait silhouette
            const contourVisScale = Math.min(1, smoothHeroScrollVis / 0.28);
            const basePasses = reveal < 0.85 ? 4 : 3;
            overlayCtx.globalCompositeOperation = 'source-over';
            copyBgContoursToHero(rect, targetW, targetH, basePasses, contourVisScale);

            // 2. Draw crisp topographic contour lines tracing the exact active reveal/dissolve elevation front
            const isWaitingLoader = !heroImgReady || heroLoadState === 'waiting-intro' || heroLoadState === 'waiting-image';
            const edgeFade = isWaitingLoader
                ? contourVisScale * 0.72
                : Math.pow(Math.sin(Math.max(0, Math.min(1, reveal)) * Math.PI), 0.65) * contourVisScale;

            if (edgeFade > 0.015) {
                overlayCtx.save();
                overlayCtx.scale(dpr, dpr);
                overlayCtx.lineCap = 'round';
                overlayCtx.lineJoin = 'round';

                if (isWaitingLoader) {
                    // Subtle animated topographic wireframe rings while profile image decodes
                    const phase = (time * 0.45) % 0.14;
                    overlayCtx.lineWidth = 1.05;
                    overlayCtx.strokeStyle = `rgba(${themeColors.lineRGB}, ${(0.24 * edgeFade).toFixed(4)})`;
                    for (let lv = 0.22 + phase; lv < 0.96; lv += 0.14) {
                        traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, lv);
                    }
                    const pulseLv = 0.25 + ((Math.sin(time * 2.2) * 0.5 + 0.5) * 0.58);
                    overlayCtx.lineWidth = 1.25;
                    overlayCtx.strokeStyle = `rgba(${themeColors.accentRGB}, ${(0.34 * edgeFade).toFixed(4)})`;
                    traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, pulseLv);
                } else {
                    // Subtle companion contour lines flanking the active reveal/dissolve boundary (matching bg spacing)
                    overlayCtx.lineWidth = 0.95;
                    overlayCtx.strokeStyle = `rgba(${themeColors.lineRGB}, ${(0.28 * edgeFade).toFixed(4)})`;
                    traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, thresh - 0.13);
                    traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, thresh + 0.13);

                    // Primary matching topographic ridge line in theme contour color
                    overlayCtx.lineWidth = 1.15;
                    overlayCtx.strokeStyle = `rgba(${themeColors.lineRGB}, ${(0.42 * edgeFade).toFixed(4)})`;
                    traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, thresh);

                    // Subtle accent crest right on the active elevation boundary (matches background radial formation)
                    overlayCtx.lineWidth = 1.25;
                    overlayCtx.strokeStyle = `rgba(${themeColors.accentRGB}, ${(0.42 * edgeFade).toFixed(4)})`;
                    traceHeroContourLevel(overlayCtx, heroElevGrid, gw, gh, rect.width, rect.height, thresh);
                }

                overlayCtx.restore();
            }

            // 3. Clip contour lines once to the brush-stroke alpha silhouette of profile.webp
            if (heroImgReady) {
                overlayCtx.globalCompositeOperation = 'destination-in';
                overlayCtx.drawImage(heroImg, 0, 0, targetW, targetH);

                // 4. Composite contour-masked portrait UNDER the contour lines with single native alpha (no alpha^2 blink)
                if (heroMaskCtx && heroMaskImageData && heroPortraitCtx && reveal > 0.004) {
                    heroMaskCtx.putImageData(heroMaskImageData, 0, 0);

                    if (heroPortraitCanvas.width !== targetW || heroPortraitCanvas.height !== targetH) {
                        heroPortraitCanvas.width = targetW;
                        heroPortraitCanvas.height = targetH;
                    }

                    heroPortraitCtx.globalCompositeOperation = 'source-over';
                    heroPortraitCtx.clearRect(0, 0, targetW, targetH);
                    heroPortraitCtx.imageSmoothingEnabled = true;
                    heroPortraitCtx.imageSmoothingQuality = 'high';
                    heroPortraitCtx.drawImage(heroMaskCanvas, 0, 0, targetW, targetH);
                    heroPortraitCtx.globalCompositeOperation = 'source-in';
                    heroPortraitCtx.drawImage(heroImg, 0, 0, targetW, targetH);
                    heroPortraitCtx.globalCompositeOperation = 'source-over';

                    // Gentle final opacity whisper as scroll dissolve reaches zero
                    const portraitOpacity = smoothHeroScrollVis < 0.22 ? (smoothHeroScrollVis / 0.22) : 1;
                    overlayCtx.save();
                    overlayCtx.globalCompositeOperation = 'destination-over';
                    overlayCtx.globalAlpha = portraitOpacity;
                    overlayCtx.drawImage(heroPortraitCanvas, 0, 0, targetW, targetH);
                    overlayCtx.restore();
                }

                overlayCtx.globalCompositeOperation = 'source-over';
            }
        };

        const resize = () => {
            if (isBackgroundDisabled()) {
                if (width > 0 && height > 0) {
                    ctx.clearRect(0, 0, width, height);
                }
                clearHeroOverlay();
                return;
            }

            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.scale(dpr, dpr);

            cellSize = width < 640 ? 13 : (width > 1600 ? 15 : 14);
            cols = Math.ceil(width / cellSize) + 2;
            rows = Math.ceil(height / cellSize) + 2;
            field = new Float32Array(cols * rows);

            if (!isRunning) {
                render(lastTimestamp, false);
            }
        };

        // Linear edge interpolation helper
        const interpEdge = (a, b, level) => {
            const denom = b - a;
            if (Math.abs(denom) < 1e-6) return 0.5;
            const t = (level - a) / denom;
            return t < 0 ? 0 : (t > 1 ? 1 : t);
        };

        // Append Marching Squares segments for a single cell & contour level
        const traceCellSegments = (x0, y0, size, v0, v1, v2, v3, level) => {
            const idx =
                (v0 >= level ? 8 : 0) |
                (v1 >= level ? 4 : 0) |
                (v2 >= level ? 2 : 0) |
                (v3 >= level ? 1 : 0);

            if (idx === 0 || idx === 15) return;

            const x1 = x0 + size;
            const y1 = y0 + size;

            // Lazy-computed edge intersection points:
            // 0 = top, 1 = right, 2 = bottom, 3 = left
            const drawSeg = (eA, eB) => {
                let ax, ay, bx, by;
                if (eA === 0) {
                    ax = x0 + interpEdge(v0, v1, level) * size;
                    ay = y0;
                } else if (eA === 1) {
                    ax = x1;
                    ay = y0 + interpEdge(v1, v2, level) * size;
                } else if (eA === 2) {
                    ax = x0 + interpEdge(v3, v2, level) * size;
                    ay = y1;
                } else {
                    ax = x0;
                    ay = y0 + interpEdge(v0, v3, level) * size;
                }

                if (eB === 0) {
                    bx = x0 + interpEdge(v0, v1, level) * size;
                    by = y0;
                } else if (eB === 1) {
                    bx = x1;
                    by = y0 + interpEdge(v1, v2, level) * size;
                } else if (eB === 2) {
                    bx = x0 + interpEdge(v3, v2, level) * size;
                    by = y1;
                } else {
                    bx = x0;
                    by = y0 + interpEdge(v0, v3, level) * size;
                }

                ctx.moveTo(ax, ay);
                ctx.lineTo(bx, by);
            };

            switch (idx) {
                case 1:
                case 14:
                    drawSeg(3, 2);
                    break;
                case 2:
                case 13:
                    drawSeg(2, 1);
                    break;
                case 3:
                case 12:
                    drawSeg(3, 1);
                    break;
                case 4:
                case 11:
                    drawSeg(0, 1);
                    break;
                case 6:
                case 9:
                    drawSeg(0, 2);
                    break;
                case 7:
                case 8:
                    drawSeg(0, 3);
                    break;
                case 5: {
                    const center = (v0 + v1 + v2 + v3) * 0.25;
                    if (center >= level) {
                        drawSeg(0, 3);
                        drawSeg(2, 1);
                    } else {
                        drawSeg(0, 1);
                        drawSeg(3, 2);
                    }
                    break;
                }
                case 10: {
                    const center = (v0 + v1 + v2 + v3) * 0.25;
                    if (center >= level) {
                        drawSeg(0, 1);
                        drawSeg(3, 2);
                    } else {
                        drawSeg(0, 3);
                        drawSeg(2, 1);
                    }
                    break;
                }
            }
        };

        const traceRegionContours = (cStart, cEnd, rStart, rEnd, isMajorPass) => {
            ctx.beginPath();
            for (let lvlIdx = 0; lvlIdx < CONTOUR_LEVELS.length; lvlIdx++) {
                const isMajor = (lvlIdx % 3 === 0);
                if (isMajor !== isMajorPass) continue;

                const level = CONTOUR_LEVELS[lvlIdx];
                for (let r = rStart; r < rEnd; r++) {
                    const rowOffset = r * cols;
                    const nextRowOffset = (r + 1) * cols;
                    const y0 = r * cellSize;

                    for (let c = cStart; c < cEnd; c++) {
                        const v0 = field[rowOffset + c];
                        const v1 = field[rowOffset + c + 1];
                        const v2 = field[nextRowOffset + c + 1];
                        const v3 = field[nextRowOffset + c];

                        // Fast min/max rejection before Marching Squares
                        const minV = Math.min(v0, v1, v2, v3);
                        if (level < minV) continue;
                        const maxV = Math.max(v0, v1, v2, v3);
                        if (level > maxV) continue;

                        traceCellSegments(c * cellSize, y0, cellSize, v0, v1, v2, v3, level);
                    }
                }
            }
            ctx.stroke();
        };

        const render = (timestamp, advance = isRunning) => {
            let delta = 0;
            if (advance) {
                if (lastTimestamp === 0) lastTimestamp = timestamp;
                delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
                lastTimestamp = timestamp;
                time += delta;

                if (formationActive) {
                    formationElapsed += delta;
                    if (formationElapsed >= FORMATION_DURATION) {
                        formationActive = false;
                    }
                }
            } else {
                lastTimestamp = 0;
            }

            // Keep theme colors synced immediately even during View Transitions
            const currentThemeAttr = document.documentElement.getAttribute('data-theme') || 'dark';
            if (currentThemeAttr !== lastThemeAttr) {
                updateTheme();
            }

            if (advance) {
                // Smooth scroll parallax
                scrollY += (targetScrollY - scrollY) * 0.08;

                // Smooth cursor ripple easing
                const targetStrength = mouse.active ? 1 : 0;
                cursorStrength += (targetStrength - cursorStrength) * (mouse.active ? 0.14 : 0.05);
                if (mouse.active) {
                    if (smoothMouseX < -500) {
                        smoothMouseX = mouse.x;
                        smoothMouseY = mouse.y;
                    } else {
                        smoothMouseX += (mouse.x - smoothMouseX) * 0.18;
                        smoothMouseY += (mouse.y - smoothMouseY) * 0.18;
                    }
                }
            }

            const hasCursorEffect = advance && cursorStrength > 0.015 && smoothMouseX > -300 && smoothMouseY > -300;
            const cursorRadius = 210;
            const cursorRadiusSq = cursorRadius * cursorRadius;

            // Evaluate smooth domain-warped elevation heightfield
            const scale = 0.0029;
            const driftX = time * 0.008;
            const driftY = time * 0.0045 + scrollY * 0.00055;
            const zTime = time * 0.018;
            const warpZ = zTime * 0.65;

            const formP = formationActive ? Math.min(1, formationElapsed / FORMATION_DURATION) : 1;
            const formEased = formationActive ? (1 - Math.pow(1 - formP, 2.8)) : 1;
            const ampScale = formationActive ? (0.3 + 0.7 * formEased) : 1;

            for (let r = 0; r < rows; r++) {
                const py = r * cellSize;
                const ny = py * scale + driftY;
                const rowOffset = r * cols;
                const dy = py - smoothMouseY;
                const dySq = dy * dy;
                const withinY = hasCursorEffect && dySq < cursorRadiusSq;

                for (let c = 0; c < cols; c++) {
                    const px = c * cellSize;
                    const nx = px * scale + driftX;

                    // Domain warp produces smooth curving ridges & concentric organic islands
                    const warpX = simplex3D(nx * 0.62 + 3.1, ny * 0.62 + 7.4, warpZ) * 0.42;
                    const warpY = simplex3D(nx * 0.62 - 5.2, ny * 0.62 + 1.9, warpZ + 11.7) * 0.42;
                    let val = simplex3D(nx + warpX, ny + warpY, zTime) * ampScale;

                    if (withinY) {
                        const dx = px - smoothMouseX;
                        const dSq = dx * dx + dySq;
                        if (dSq < cursorRadiusSq) {
                            val += cursorStrength * 0.22 * Math.exp(-dSq / 7800);
                        }
                    }

                    field[rowOffset + c] = val;
                }
            }

            ctx.clearRect(0, 0, width, height);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const cMax = cols - 1;
            const rMax = rows - 1;

            if (formationActive) {
                const cx = width * 0.5;
                const cy = height * 0.5;
                const maxR = Math.max(240, Math.hypot(cx, cy));
                const waveR = Math.max(1, formEased * maxR * 1.38);
                const crestHalf = Math.max(56, maxR * 0.25);
                const revealInner = Math.max(0, waveR - crestHalf * 0.9);
                const revealOuter = Math.max(revealInner + 1, waveR + crestHalf * 0.95);

                const makeRevealGrad = (alpha) => {
                    const grad = ctx.createRadialGradient(cx, cy, revealInner, cx, cy, revealOuter);
                    grad.addColorStop(0, `rgba(${themeColors.lineRGB}, ${alpha})`);
                    grad.addColorStop(0.55, `rgba(${themeColors.lineRGB}, ${(alpha * 0.48).toFixed(4)})`);
                    grad.addColorStop(1, `rgba(${themeColors.lineRGB}, 0)`);
                    return grad;
                };

                // 1. Minor contour lines (smooth radial formation)
                ctx.lineWidth = 1.0;
                ctx.strokeStyle = makeRevealGrad(themeColors.lineAlpha);
                traceRegionContours(0, cMax, 0, rMax, false);

                // 2. Major index contour lines (smooth radial formation)
                ctx.lineWidth = 1.25;
                ctx.strokeStyle = makeRevealGrad(themeColors.indexAlpha);
                traceRegionContours(0, cMax, 0, rMax, true);

                // 2b. Subtle accent-color crest gliding along the expanding formation edge
                const crestFade = (1 - Math.max(0, (formP - 0.68) / 0.32)) * Math.min(1, formP * 4.2);
                if (crestFade > 0.01) {
                    const g0 = Math.max(0, waveR - crestHalf);
                    const g1 = Math.max(g0 + 1, waveR + crestHalf);
                    const crestGrad = ctx.createRadialGradient(cx, cy, g0, cx, cy, g1);
                    const peakA = themeColors.accentAlpha * 0.88 * crestFade;
                    crestGrad.addColorStop(0, `rgba(${themeColors.accentRGB}, 0)`);
                    crestGrad.addColorStop(0.5, `rgba(${themeColors.accentRGB}, ${peakA.toFixed(4)})`);
                    crestGrad.addColorStop(1, `rgba(${themeColors.accentRGB}, 0)`);

                    ctx.lineWidth = 1.15;
                    ctx.strokeStyle = crestGrad;
                    traceRegionContours(0, cMax, 0, rMax, false);
                    traceRegionContours(0, cMax, 0, rMax, true);
                }
            } else {
                // 1. Minor contour lines
                ctx.lineWidth = 1.0;
                ctx.strokeStyle = `rgba(${themeColors.lineRGB}, ${themeColors.lineAlpha})`;
                traceRegionContours(0, cMax, 0, rMax, false);

                // 2. Major index contour lines
                ctx.lineWidth = 1.25;
                ctx.strokeStyle = `rgba(${themeColors.lineRGB}, ${themeColors.indexAlpha})`;
                traceRegionContours(0, cMax, 0, rMax, true);
            }

            // 3. Subtle localized accent highlight around active pointer
            if (hasCursorEffect) {
                const cStart = Math.max(0, Math.floor((smoothMouseX - cursorRadius) / cellSize));
                const cEnd = Math.min(cMax, Math.ceil((smoothMouseX + cursorRadius) / cellSize));
                const rStart = Math.max(0, Math.floor((smoothMouseY - cursorRadius) / cellSize));
                const rEnd = Math.min(rMax, Math.ceil((smoothMouseY + cursorRadius) / cellSize));

                if (cEnd > cStart && rEnd > rStart) {
                    const accentGrad = ctx.createRadialGradient(
                        smoothMouseX, smoothMouseY, 0,
                        smoothMouseX, smoothMouseY, cursorRadius
                    );
                    const peakAlpha = themeColors.accentAlpha * cursorStrength;
                    accentGrad.addColorStop(0, `rgba(${themeColors.accentRGB}, ${peakAlpha})`);
                    accentGrad.addColorStop(0.55, `rgba(${themeColors.accentRGB}, ${peakAlpha * 0.4})`);
                    accentGrad.addColorStop(1, `rgba(${themeColors.accentRGB}, 0)`);

                    ctx.lineWidth = 1.25;
                    ctx.strokeStyle = accentGrad;
                    traceRegionContours(cStart, cEnd, rStart, rEnd, false);
                    traceRegionContours(cStart, cEnd, rStart, rEnd, true);
                }
            }

            syncHeroOverlay(delta, advance);
        };

        const loop = (timestamp) => {
            if (!isRunning) return;
            render(timestamp, true);
            animFrameId = requestAnimationFrame(loop);
        };

        const start = () => {
            if (isRunning) return;
            if (isBackgroundDisabled()) return;
            const isMotionHidden = document.documentElement.classList.contains('motion-hidden');
            if (isMotionHidden) return;

            isRunning = true;
            lastTimestamp = 0;
            animFrameId = requestAnimationFrame(loop);
        };

        const stop = () => {
            const disabled = isBackgroundDisabled();
            if (!isRunning && !disabled) return;
            isRunning = false;
            if (animFrameId) {
                cancelAnimationFrame(animFrameId);
                animFrameId = null;
            }
            // Reset transient pointer ripple and render the paused static surface
            formationActive = false;
            formationElapsed = FORMATION_DURATION;
            heroLoadState = 'done';
            heroLoadElapsed = HERO_LOAD_DURATION;
            mouse.active = false;
            cursorStrength = 0;
            if (mouseInactivityTimer) {
                clearTimeout(mouseInactivityTimer);
                mouseInactivityTimer = null;
            }
            if (disabled) {
                if (width > 0 && height > 0) {
                    ctx.clearRect(0, 0, width, height);
                }
                clearHeroOverlay();
                clearHeroClasses();
            } else {
                render(0, false);
            }
        };

        // Pointer, Scroll & Visibility Event Listeners
        const onPointerMove = (e) => {
            if (!isRunning) return;
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;

            if (mouseInactivityTimer) clearTimeout(mouseInactivityTimer);
            mouseInactivityTimer = setTimeout(() => {
                mouse.active = false;
            }, 3000);
        };

        const onPointerLeave = () => {
            mouse.active = false;
        };

        const onScroll = () => {
            targetScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
            if (!isRunning && !isBackgroundDisabled()) {
                syncHeroOverlay(0, false);
            }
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

        // Check initial motion state
        const shouldRunAnimation = () => {
            const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const isExplicitlyActive =
                safeStorage.getItem('animation_user_set') === 'true' &&
                safeStorage.getItem('animation_hidden') === 'false';
            const isHidden = document.documentElement.classList.contains('motion-hidden');
            return !isHidden && (!prefersReducedMotion || isExplicitlyActive);
        };

        // Initialize dimensions and bind events
        updateTheme();
        const runOnLoad = !isBackgroundDisabled() && shouldRunAnimation();
        const hasIntroActive = document.documentElement.classList.contains('intro-active') ||
            document.documentElement.classList.contains('intro-pending');
        formationActive = runOnLoad && document.documentElement.classList.contains('intro-active');
        formationElapsed = 0;

        // Configure hero profile topographic contour loader on initial load
        if (overlayCanvas && heroImg && runOnLoad && !(forcedColorsMq && forcedColorsMq.matches)) {
            const initRect = overlayCanvas.getBoundingClientRect();
            const initiallyVisible = initRect.height > 0 && computeHeroScrollVisibility(initRect) > 0.25;
            if (initiallyVisible) {
                heroLoadElapsed = 0;
                heroIntroWaitElapsed = 0;
                heroLoadState = hasIntroActive ? 'waiting-intro' : (heroImgReady ? 'loading' : 'waiting-image');
            } else {
                heroLoadState = 'done';
            }

            if (!heroImgReady) {
                heroImg.addEventListener('load', () => {
                    heroImgReady = Boolean(heroImg.naturalWidth > 0);
                    if (heroLoadState === 'waiting-image') {
                        heroLoadState = 'loading';
                    }
                    if (!isRunning && !isBackgroundDisabled()) {
                        render(lastTimestamp, false);
                    }
                }, { once: true });
                heroImg.addEventListener('error', () => {
                    heroImgFailed = true;
                    heroLoadState = 'done';
                    clearHeroClasses();
                    clearHeroOverlay();
                }, { once: true });
            }
        } else {
            heroLoadState = 'done';
            clearHeroClasses();
        }

        if (!isBackgroundDisabled()) {
            resize();
        }

        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerleave', onPointerLeave, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
        document.addEventListener('visibilitychange', onVisibilityChange);

        // React to dynamic theme changes and motion toggle on <html>
        const themeObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (mutation.attributeName === 'data-theme') {
                    updateTheme();
                    if (!isRunning && !isBackgroundDisabled()) render(0, false);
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

        if (!isBackgroundDisabled()) {
            if (runOnLoad) {
                start();
            } else {
                // Render 1 static frame for paused surface
                render(0, false);
            }
        }

        if (mobileDetailsMq) {
            const onMobileDetailsChange = () => {
                if (isBackgroundDisabled()) {
                    stop();
                } else {
                    resize();
                    if (shouldRunAnimation()) {
                        start();
                    }
                }
            };
            if (typeof mobileDetailsMq.addEventListener === 'function') {
                mobileDetailsMq.addEventListener('change', onMobileDetailsChange);
            } else if (typeof mobileDetailsMq.addListener === 'function') {
                mobileDetailsMq.addListener(onMobileDetailsChange);
            }
        }

        const controller = { start, stop, resize, render };
        window.__bgTopoPattern = controller;
        window.__bgAbstractLines = controller; // For backward compatibility with existing toggle hooks
        return controller;
    };

    // First-Visit Signature Monoline Draw -> Header Dock Intro Loader
    const initIntroLoader = () => {
        const html = document.documentElement;
        const loader = document.getElementById('intro-loader');
        if (!loader) {
            html.classList.remove('intro-pending', 'intro-active', 'intro-drawing', 'intro-docking');
            return;
        }

        const mark = loader.querySelector('.intro-loader-mark');
        const targetLogo = document.querySelector('.floating-header .site-logo');

        const cleanupClasses = () => {
            html.classList.remove('intro-pending', 'intro-active', 'intro-drawing', 'intro-docking');
        };

        const destroy = () => {
            cleanupClasses();
            if (loader.parentNode) loader.remove();
        };

        if (!html.classList.contains('intro-pending')) {
            destroy();
            return;
        }

        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const explicitlyPop = safeStorage.getItem('animation_user_set') === 'true' &&
            safeStorage.getItem('animation_hidden') === 'false';
        const motionBlocked = html.classList.contains('motion-hidden') || (prefersReduced && !explicitlyPop);

        if (!mark || !targetLogo || motionBlocked || document.hidden || window.scrollY > 4) {
            destroy();
            return;
        }

        // Mark as shown for this browsing session so navigating back from case studies skips it
        try {
            if (window.sessionStorage) {
                window.sessionStorage.setItem('skr_intro_shown', '1');
            }
        } catch {
            // Ignore storage errors when site data is restricted
        }

        let finished = false;
        let raf1 = null;
        let raf2 = null;
        let dockTimer = null;
        let endTimer = null;
        let safetyTimer = null;

        const DRAW_HOLD_MS = 2150;
        const DOCK_DURATION_MS = 920;
        const MAX_TOTAL_MS = 4200;

        const finish = () => {
            if (finished) return;
            finished = true;
            if (raf1 !== null) cancelAnimationFrame(raf1);
            if (raf2 !== null) cancelAnimationFrame(raf2);
            clearTimeout(dockTimer);
            clearTimeout(endTimer);
            clearTimeout(safetyTimer);
            loader.removeEventListener('pointerdown', onSkip);
            document.removeEventListener('keydown', onKeySkip);
            document.removeEventListener('visibilitychange', onVisibility);
            destroy();
        };

        const onSkip = () => finish();
        const onKeySkip = (e) => {
            if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
                finish();
            }
        };
        const onVisibility = () => {
            if (document.hidden) finish();
        };

        const startDock = () => {
            if (finished) return;
            const markRect = mark.getBoundingClientRect();
            const targetRect = targetLogo.getBoundingClientRect();

            if (!markRect.width || !targetRect.width) {
                finish();
                return;
            }

            const dx = (targetRect.left + targetRect.width * 0.5) - (markRect.left + markRect.width * 0.5);
            const dy = (targetRect.top + targetRect.height * 0.5) - (markRect.top + markRect.height * 0.5);
            const scale = targetRect.width / markRect.width;

            mark.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            html.classList.add('intro-docking');

            endTimer = setTimeout(finish, DOCK_DURATION_MS);
        };

        html.classList.add('intro-active');
        loader.addEventListener('pointerdown', onSkip, { passive: true });
        document.addEventListener('keydown', onKeySkip);
        document.addEventListener('visibilitychange', onVisibility);

        raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(() => {
                if (finished) return;
                html.classList.add('intro-drawing');
                dockTimer = setTimeout(startDock, DRAW_HOLD_MS);
            });
        });

        safetyTimer = setTimeout(finish, MAX_TOTAL_MS);
    };

    initIntroLoader();

    // Initialize background topographic contour canvas animation
    initTopographicBackground();

    // Hero Role Designation Typed Animation
    const initHeroTypedRole = () => {
        const typedEl = document.getElementById('hero-typed-role');
        if (!typedEl) return null;

        const roleContainer = typedEl.closest('.role-title');
        const roleListEl = document.getElementById('hero-role-list');
        const normalizeRole = (value) => value.replace(/\s+/g, ' ').trim();
        const parsedRoles = (roleListEl ? roleListEl.textContent : '')
            .split(',')
            .map(normalizeRole)
            .filter(Boolean);
        const fallbackRole = normalizeRole(typedEl.textContent || '');
        const roles = parsedRoles.length > 0
            ? parsedRoles
            : (fallbackRole ? [fallbackRole] : ['Senior Product Designer']);

        const reducedMotionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
        const canAnimate = () => (
            !document.documentElement.classList.contains('motion-hidden') &&
            !(reducedMotionMq && reducedMotionMq.matches)
        );

        const TIMING = {
            initialHold: 3800,
            roleHold: 4200,
            exitBase: 950,
            exitStagger: 90,
            swapGap: 180
        };

        let roleIndex = 0;
        let timerId = null;
        let enterRafId = null;
        let isRunning = false;

        const clearTimers = () => {
            if (timerId !== null) {
                clearTimeout(timerId);
                timerId = null;
            }
            if (enterRafId !== null) {
                cancelAnimationFrame(enterRafId);
                enterRafId = null;
            }
        };

        const renderRoleWords = (text) => {
            const words = text.split(' ').filter(Boolean);
            const fragment = document.createDocumentFragment();
            words.forEach((word, index) => {
                const span = document.createElement('span');
                span.className = 'quote-word';
                span.style.setProperty('--word-i', index);
                span.textContent = word;
                fragment.appendChild(span);
                if (index < words.length - 1) {
                    fragment.appendChild(document.createTextNode(' '));
                }
            });
            typedEl.textContent = '';
            typedEl.appendChild(fragment);
        };

        const stop = () => {
            isRunning = false;
            clearTimers();
            typedEl.classList.remove('is-visible', 'is-exiting');
            if (roleContainer) {
                roleContainer.classList.remove('is-role-animated');
            }
            typedEl.textContent = roles[roleIndex];
        };

        const scheduleExit = (delay) => {
            clearTimers();
            timerId = setTimeout(() => {
                if (!isRunning || document.hidden || !canAnimate()) {
                    if (!canAnimate()) stop();
                    return;
                }

                const currentWords = roles[roleIndex].split(' ').filter(Boolean).length;
                const exitDuration = TIMING.exitBase + Math.max(0, currentWords - 1) * TIMING.exitStagger + TIMING.swapGap;

                typedEl.classList.remove('is-visible');
                typedEl.classList.add('is-exiting');

                timerId = setTimeout(() => {
                    if (!isRunning || document.hidden || !canAnimate()) {
                        if (!canAnimate()) stop();
                        return;
                    }

                    roleIndex = (roleIndex + 1) % roles.length;
                    typedEl.classList.remove('is-exiting', 'is-visible');
                    renderRoleWords(roles[roleIndex]);

                    // Trigger blur-to-sharp entrance on next paint
                    enterRafId = requestAnimationFrame(() => {
                        enterRafId = requestAnimationFrame(() => {
                            enterRafId = null;
                            if (!isRunning || !canAnimate()) return;
                            typedEl.classList.add('is-visible');
                            scheduleExit(TIMING.roleHold);
                        });
                    });
                }, exitDuration);
            }, delay);
        };

        const start = () => {
            if (isRunning || !canAnimate()) return;
            isRunning = true;
            if (roleContainer) {
                roleContainer.classList.add('is-role-animated');
            }
            typedEl.classList.remove('is-exiting');
            renderRoleWords(roles[roleIndex]);
            typedEl.classList.add('is-visible');
            if (!document.hidden) {
                scheduleExit(TIMING.initialHold);
            }
        };

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearTimers();
            } else if (isRunning && canAnimate()) {
                typedEl.classList.remove('is-exiting');
                typedEl.classList.add('is-visible');
                scheduleExit(2000);
            }
        });

        if (reducedMotionMq) {
            const onMotionPrefChange = () => {
                if (canAnimate()) {
                    start();
                } else {
                    stop();
                }
            };
            if (typeof reducedMotionMq.addEventListener === 'function') {
                reducedMotionMq.addEventListener('change', onMotionPrefChange);
            } else if (typeof reducedMotionMq.addListener === 'function') {
                reducedMotionMq.addListener(onMotionPrefChange);
            }
        }

        if (canAnimate()) {
            start();
        } else {
            stop();
        }

        const controller = { start, stop };
        window.__heroTypedRole = controller;
        return controller;
    };

    initHeroTypedRole();

    // Contact Quote Word-by-Word Reveal Animation
    const initContactQuoteAnimation = () => {
        const quote = document.querySelector('.contact-quote');
        if (!quote) return;

        const rawText = quote.textContent.replace(/\s+/g, ' ').trim();
        if (!rawText) return;

        const words = rawText.split(' ');
        const fragment = document.createDocumentFragment();
        words.forEach((word, index) => {
            const span = document.createElement('span');
            span.className = 'quote-word';
            span.style.setProperty('--word-i', index);
            span.textContent = word;
            fragment.appendChild(span);
            if (index < words.length - 1) {
                fragment.appendChild(document.createTextNode(' '));
            }
        });
        quote.textContent = '';
        quote.appendChild(fragment);
        quote.classList.add('is-split');

        if (!('IntersectionObserver' in window)) {
            quote.classList.add('is-visible');
            return;
        }

        const quoteObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    quote.classList.add('is-visible');
                } else {
                    quote.classList.remove('is-visible');
                }
            });
        }, { threshold: 0.25 });

        quoteObserver.observe(quote);
    };

    initContactQuoteAnimation();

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
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isMac = /Mac/i.test(navigator.userAgent) && !isIOS;
const isAndroid = /Android/i.test(navigator.userAgent);
const isFirefox = /Firefox|FxiOS/i.test(navigator.userAgent);
const isSafari = /^((?!chrome|crios|fxios|edgios|opios|android|edg|opr|firefox).)*safari/i.test(navigator.userAgent);
const isWebKitMac = isMac && /AppleWebKit/i.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(navigator.userAgent);
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

const getPwaInstallGuideHtml = () => {
    if (isSafari && isMac || isWebKitMac) {
        return 'Go to <strong>File &gt; Add to Dock</strong>, or click the <strong>Share</strong> icon and select <strong>Add to Dock</strong>.';
    }
    if (isIOS) {
        return 'Tap the <strong>Share</strong> icon and select <strong>Add to Home Screen</strong>.';
    }
    if (isFirefox && !isAndroid) {
        return 'Open your browser menu or bookmark this page for quick access.';
    }
    if (isMac) {
        return 'Click the <strong>Install</strong> icon in the address bar (or menu <strong>⋮</strong>) to install.';
    }
    return 'Open your browser menu (<strong>⋮</strong>) and tap <strong>Install App</strong> or <strong>Add to Home Screen</strong>.';
};

// Function to initialize PWA install modal event listeners
let lastPwaTrigger = null;
const setPwaBackgroundInert = (isOpen) => {
    document.body.classList.toggle('modal-open', isOpen);
    document.body.classList.toggle('pwa-modal-open', isOpen);
    ['mobile-header', 'side-panel', 'mobile-nav'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.inert = isOpen;
    });
    const mainEl = document.querySelector('main');
    const footerEl = document.querySelector('.site-footer');
    if (mainEl) mainEl.inert = isOpen;
    if (footerEl) footerEl.inert = isOpen;
};

const initPWAInstallModal = (modal) => {
    if (!modal || modal.dataset.initialized === 'true') return;
    modal.dataset.initialized = 'true';

    const closeBtn = modal.querySelector('#pwa-install-close');
    const dismissBtn = modal.querySelector('#pwa-dismiss-btn');
    const installBtn = modal.querySelector('#pwa-install-action-btn');
    const guideEl = modal.querySelector('#pwa-install-guide');

    const closeModal = () => {
        modal.classList.remove('open');
        modal.classList.remove('is-manual-install');
        if (guideEl) {
            guideEl.innerHTML = '';
        }
        if (installBtn) {
            installBtn.hidden = false;
        }
        setPwaBackgroundInert(false);
        if (lastPwaTrigger && typeof lastPwaTrigger.focus === 'function' && lastPwaTrigger.isConnected) {
            lastPwaTrigger.focus();
        }
        lastPwaTrigger = null;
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
            } else if (guideEl) {
                guideEl.innerHTML = getPwaInstallGuideHtml();
                installBtn.hidden = true;
                modal.classList.add('is-manual-install');
                if (dismissBtn) dismissBtn.focus();
            }
        });
    }
};

// Initialize modal listeners if already present in DOM
const existingModal = document.getElementById('install-app');
if (existingModal) {
    initPWAInstallModal(existingModal);
}

// Function to show PWA installation instructions or browser prompt modal
const showPWAInstallModal = (triggerEl = null) => {
    const projectModal = document.getElementById('play-video');
    if (projectModal && projectModal.classList.contains('open')) return;

    let modal = document.getElementById('install-app');

    if (!modal) {
        // Create modal container
        modal = document.createElement('div');
        modal.id = 'install-app';
        modal.className = 'install-app';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Install app');

        modal.innerHTML = `
            <div class="pwa-install-content">
                <div class="pwa-install-header">
                    <div class="pwa-install-icon-wrapper">
                        <img src="assets/image/pwa-icon.png" alt="Portfolio Icon" class="pwa-app-icon" width="56" height="56">
                    </div>
                </div>
                <div class="pwa-install-body">
                    <p class="pwa-install-desc">Stay Connected Anytime, Even Offline</p>
                    <div id="pwa-install-guide" class="pwa-install-guide"></div>
                </div>
                <div class="pwa-install-actions">
                    <button type="button" class="btn pwa-btn-dismiss" id="pwa-dismiss-btn">Dismiss</button>
                    <button type="button" class="btn pwa-btn-install" id="pwa-install-action-btn">Install</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    const useManualGuide = isSafari || isWebKitMac || !deferredPrompt;
    const guideEl = modal.querySelector('#pwa-install-guide');
    const installBtn = modal.querySelector('#pwa-install-action-btn');

    if (useManualGuide) {
        if (guideEl) {
            guideEl.innerHTML = getPwaInstallGuideHtml();
        }
        if (installBtn) {
            installBtn.hidden = true;
        }
        modal.classList.add('is-manual-install');
    } else {
        if (guideEl) {
            guideEl.innerHTML = '';
        }
        if (installBtn) {
            installBtn.hidden = false;
        }
        modal.classList.remove('is-manual-install');
    }

    lastPwaTrigger = triggerEl || document.activeElement;
    initPWAInstallModal(modal);
    modal.classList.add('open');
    setPwaBackgroundInert(true);
    const focusTarget = useManualGuide
        ? modal.querySelector('#pwa-dismiss-btn')
        : (modal.querySelector('#pwa-install-action-btn') || modal.querySelector('#pwa-dismiss-btn'));
    if (focusTarget) focusTarget.focus();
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
        showPWAInstallModal(pwaInstallBtn);
    });
}

window.addEventListener('appinstalled', (event) => {
    console.log('PWA was installed');
    if (pwaInstallBtn) {
        pwaInstallBtn.style.display = 'none';
    }
    deferredPrompt = null;
});

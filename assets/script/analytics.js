/* ========================================================================== */
/* Portfolio GA4 Analytics & Engagement Tracking                              */
/* Strictly non-PII: never sends emails, phone numbers, names, or form text.  */
/* ========================================================================== */
(() => {
    'use strict';

    const MEASUREMENT_ID = 'G-75585JRV2G';
    const VISIT_COUNT_KEY = 'skr_ga_visit_count';
    const SESSION_SEEN_KEY = 'skr_ga_session_seen';
    const SCROLL_MILESTONES = [25, 50, 75, 90, 100];
    const VIDEO_MILESTONES = [25, 50, 75, 100];
    const MAX_ERRORS_PER_PAGE = 5;

    const isDetailsPage = document.body
        ? document.body.classList.contains('details-page')
        : /details\.html/i.test(window.location.pathname);
    const pageType = isDetailsPage ? 'case_study' : 'home';

    let interactionsCount = 0;
    let errorCount = 0;
    let lastNavHint = 'initial';
    let currentSection = null;
    let currentSectionLabel = '';
    let currentSectionEnteredAt = 0;
    let currentStudySlug = null;
    let currentStudyTitle = '';
    let currentStudyEnteredAt = 0;
    let pageVisibleAt = document.hidden ? 0 : Date.now();
    let totalActiveMs = 0;
    let lastSummarySignature = '';
    let maxScrollOverall = 0;
    let contextScrollMax = 0;
    let contextScrollFired = new Set();
    let videoMilestonesFired = new Set();
    let activeVideoMeta = { video_file: '', study_slug: '', trigger_location: 'unknown', started: false };
    let sectionsViewed = new Set();
    let studiesViewed = new Set();
    let scrollRafPending = false;

    /* ---------------------------------------------------------------------- */
    /* Helpers                                                                */
    /* ---------------------------------------------------------------------- */
    function clip(value, maxLen) {
        const str = value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
        return str.length > maxLen ? str.slice(0, maxLen) : str;
    }

    function safeStorageGet(storage, key) {
        try {
            return storage.getItem(key);
        } catch {
            return null;
        }
    }

    function safeStorageSet(storage, key, val) {
        try {
            storage.setItem(key, val);
        } catch {
            // Ignore restricted storage
        }
    }

    function isDebugMode() {
        try {
            return /[?&]ga_debug=1(?:&|$)/.test(window.location.search);
        } catch {
            return false;
        }
    }

    function track(eventName, params) {
        try {
            if (typeof window.gtag !== 'function') return;
            const clean = {};
            if (params && typeof params === 'object') {
                Object.keys(params).forEach((key) => {
                    const val = params[key];
                    if (val === undefined || val === null || val === '') return;
                    if (typeof val === 'number' || typeof val === 'boolean') {
                        clean[key] = val;
                    } else {
                        clean[key] = clip(val, 100);
                    }
                });
            }
            if (isDebugMode()) {
                clean.debug_mode = true;
            }
            window.gtag('event', clip(eventName, 40), clean);
        } catch {
            // Analytics must never break site UX
        }
    }

    function getHostname(urlStr) {
        if (!urlStr) return 'direct';
        try {
            const parsed = new URL(urlStr, window.location.origin);
            return clip(parsed.hostname.replace(/^www\./i, ''), 60) || 'direct';
        } catch {
            return 'unknown';
        }
    }

    function getFileName(pathStr) {
        if (!pathStr) return '';
        try {
            const clean = pathStr.split('?')[0].split('#')[0];
            const parts = clean.split('/');
            return clip(decodeURIComponent(parts[parts.length - 1] || ''), 80);
        } catch {
            return clip(pathStr, 80);
        }
    }

    function getDeviceClass() {
        const w = window.innerWidth || document.documentElement.clientWidth || 0;
        if (w < 640) return 'mobile';
        if (w < 1024) return 'tablet';
        return 'desktop';
    }

    function getDisplayMode() {
        try {
            if (window.navigator.standalone === true) return 'pwa_standalone';
            if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
                return 'pwa_standalone';
            }
        } catch {
            // Ignore
        }
        return 'browser';
    }

    function getThemeMode() {
        return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }

    function getSystemScheme() {
        try {
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
                return 'light';
            }
        } catch {
            // Ignore
        }
        return 'dark';
    }

    function getMotionMode() {
        if (document.documentElement.classList.contains('motion-hidden')) return 'hidden';
        try {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                return 'reduced';
            }
        } catch {
            // Ignore
        }
        return 'enabled';
    }

    function getConnectionType() {
        try {
            const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            return conn && conn.effectiveType ? clip(conn.effectiveType, 20) : 'unknown';
        } catch {
            return 'unknown';
        }
    }

    function getTimezone() {
        try {
            return clip(Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown', 36);
        } catch {
            return 'unknown';
        }
    }

    function getVisitState() {
        const existingRaw = safeStorageGet(window.localStorage, VISIT_COUNT_KEY);
        const existing = parseInt(existingRaw || '0', 10);
        const safeExisting = Number.isFinite(existing) && existing >= 0 ? existing : 0;
        const alreadyCountedSession = safeStorageGet(window.sessionStorage, SESSION_SEEN_KEY) === '1';

        let visitNumber = safeExisting;
        if (!alreadyCountedSession) {
            visitNumber = safeExisting + 1;
            safeStorageSet(window.localStorage, VISIT_COUNT_KEY, String(visitNumber));
            safeStorageSet(window.sessionStorage, SESSION_SEEN_KEY, '1');
        } else if (visitNumber === 0) {
            visitNumber = 1;
        }

        return {
            visitNumber,
            isReturning: visitNumber > 1 ? 'yes' : 'no'
        };
    }

    function getStudySlugFromUrl() {
        try {
            const params = new URLSearchParams(window.location.search);
            const slug = params.get('study');
            return slug ? clip(slug.toLowerCase(), 40) : 'omni-p3';
        } catch {
            return 'omni-p3';
        }
    }

    function getUtmParams() {
        const out = {};
        try {
            const params = new URLSearchParams(window.location.search);
            ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((key) => {
                const val = params.get(key);
                if (val) out[key] = clip(val, 80);
            });
        } catch {
            // Ignore
        }
        return out;
    }

    function getScrollPercent() {
        const doc = document.documentElement;
        const scrollTop = window.scrollY || doc.scrollTop || 0;
        const scrollHeight = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0);
        const viewportH = window.innerHeight || doc.clientHeight || 0;
        const maxScrollable = scrollHeight - viewportH;
        if (maxScrollable <= 10) return 100;
        return Math.min(100, Math.max(0, Math.round((scrollTop / maxScrollable) * 100)));
    }

    function getActiveSecondsSince(timestamp) {
        if (!timestamp) return 0;
        return Math.max(0, Math.round((Date.now() - timestamp) / 1000));
    }

    function getTotalActiveSeconds() {
        const runningMs = pageVisibleAt ? Math.max(0, Date.now() - pageVisibleAt) : 0;
        return Math.round((totalActiveMs + runningMs) / 1000);
    }

    /* ---------------------------------------------------------------------- */
    /* Visitor Context & User Properties                                      */
    /* ---------------------------------------------------------------------- */
    function initVisitorContext() {
        const visit = getVisitState();
        const themeMode = getThemeMode();
        const motionMode = getMotionMode();
        const systemScheme = getSystemScheme();
        const displayMode = getDisplayMode();
        const deviceClass = getDeviceClass();
        const touchCapable = (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) ? 'yes' : 'no';
        const timezone = getTimezone();
        const language = clip(navigator.language || 'unknown', 36);
        const entryReferrer = getHostname(document.referrer);
        const connectionType = getConnectionType();
        const viewportSize = `${window.innerWidth || 0}x${window.innerHeight || 0}`;
        const screenSize = window.screen ? `${window.screen.width || 0}x${window.screen.height || 0}` : '0x0';
        const orientation = (window.innerWidth || 0) >= (window.innerHeight || 0) ? 'landscape' : 'portrait';
        const dpr = Number((window.devicePixelRatio || 1).toFixed(2));
        const colorDepth = window.screen && window.screen.colorDepth ? window.screen.colorDepth : 0;
        const hardwareThreads = navigator.hardwareConcurrency || 0;

        try {
            if (typeof window.gtag === 'function') {
                window.gtag('set', 'user_properties', {
                    theme_mode: themeMode,
                    motion_mode: motionMode,
                    system_scheme: systemScheme,
                    display_mode: displayMode,
                    device_class: deviceClass,
                    touch_capable: touchCapable,
                    returning_visitor: visit.isReturning,
                    visitor_timezone: timezone,
                    browser_language: language,
                    entry_referrer: entryReferrer,
                    connection_type: connectionType
                });
            }
        } catch {
            // Ignore
        }

        const utm = getUtmParams();
        track('visitor_context', Object.assign({
            page_type: pageType,
            theme_mode: themeMode,
            motion_mode: motionMode,
            system_scheme: systemScheme,
            display_mode: displayMode,
            device_class: deviceClass,
            orientation,
            viewport_size: viewportSize,
            screen_size: screenSize,
            device_pixel_ratio: dpr,
            color_depth: colorDepth,
            hardware_threads: hardwareThreads,
            connection_type: connectionType,
            touch_capable: touchCapable,
            visit_number: visit.visitNumber,
            returning_visitor: visit.isReturning,
            entry_referrer: entryReferrer
        }, utm));
    }

    /* ---------------------------------------------------------------------- */
    /* Scroll Depth Tracking                                                  */
    /* ---------------------------------------------------------------------- */
    function resetContextScroll() {
        contextScrollMax = 0;
        contextScrollFired = new Set();
    }

    function evaluateScrollDepth() {
        scrollRafPending = false;
        const pct = getScrollPercent();
        if (pct > maxScrollOverall) maxScrollOverall = pct;
        if (pct > contextScrollMax) contextScrollMax = pct;

        const contextId = isDetailsPage ? (currentStudySlug || 'omni-p3') : (currentSection || 'about');
        SCROLL_MILESTONES.forEach((milestone) => {
            if (pct >= milestone && !contextScrollFired.has(milestone)) {
                contextScrollFired.add(milestone);
                track('scroll_milestone', {
                    percent_scrolled: milestone,
                    page_type: pageType,
                    context_id: contextId
                });
            }
        });
    }

    function initScrollTracking() {
        window.addEventListener('scroll', () => {
            if (scrollRafPending) return;
            scrollRafPending = true;
            window.requestAnimationFrame(evaluateScrollDepth);
        }, { passive: true });
    }

    /* ---------------------------------------------------------------------- */
    /* Virtual Pageviews & Section / Case Study Engagement                    */
    /* ---------------------------------------------------------------------- */
    function sendVirtualPageView(virtualPath, virtualTitle) {
        try {
            if (typeof window.gtag !== 'function') return;
            const payload = {
                page_location: `${window.location.origin}${virtualPath}`,
                page_path: virtualPath,
                page_title: clip(virtualTitle, 100),
                send_to: MEASUREMENT_ID
            };
            if (isDebugMode()) payload.debug_mode = true;
            window.gtag('event', 'page_view', payload);
        } catch {
            // Ignore
        }
    }

    function flushCurrentContextEngagement(transportType) {
        if (document.hidden && !transportType) return;

        if (!isDetailsPage && currentSection) {
            const engagedSeconds = getActiveSecondsSince(currentSectionEnteredAt);
            if (engagedSeconds >= 1) {
                const payload = {
                    section_name: currentSection,
                    section_label: currentSectionLabel,
                    engaged_seconds: engagedSeconds,
                    max_scroll_percent: contextScrollMax
                };
                if (transportType) payload.transport_type = transportType;
                track('section_engagement', payload);
            }
        }

        if (isDetailsPage && currentStudySlug) {
            const engagedSeconds = getActiveSecondsSince(currentStudyEnteredAt);
            if (engagedSeconds >= 1) {
                const payload = {
                    study_slug: currentStudySlug,
                    study_title: currentStudyTitle,
                    engaged_seconds: engagedSeconds,
                    max_scroll_percent: contextScrollMax
                };
                if (transportType) payload.transport_type = transportType;
                track('case_study_engagement', payload);
            }
        }
    }

    function getActiveHomeSection() {
        return document.querySelector('.tab-content.active') || document.getElementById('about');
    }

    function recordHomeSection(sectionEl, isInitial) {
        if (!sectionEl || !sectionEl.id) return;
        const nextId = clip(sectionEl.id, 40);
        if (nextId === currentSection && !isInitial) return;

        if (!isInitial && currentSection) {
            flushCurrentContextEngagement();
            resetContextScroll();
        }

        const label = clip(sectionEl.getAttribute('aria-label') || nextId, 60);
        const navMethod = isInitial ? 'initial' : (lastNavHint || 'section_switch');
        currentSection = nextId;
        currentSectionLabel = label;
        currentSectionEnteredAt = Date.now();
        sectionsViewed.add(nextId);
        lastNavHint = 'section_switch';

        track('section_view', {
            section_name: nextId,
            section_label: label,
            navigation_method: navMethod
        });

        if (!isInitial) {
            sendVirtualPageView(`/#${nextId}`, `Suman Kanti Roy — ${label}`);
        }
    }

    function initHomeSectionTracking() {
        const tabs = Array.from(document.querySelectorAll('.tab-content'));
        if (!tabs.length) return;

        recordHomeSection(getActiveHomeSection(), true);

        const observer = new MutationObserver(() => {
            const active = getActiveHomeSection();
            if (active && active.id !== currentSection) {
                recordHomeSection(active, false);
            }
        });

        tabs.forEach((tab) => {
            observer.observe(tab, { attributes: true, attributeFilter: ['class'] });
        });

        window.addEventListener('hashchange', () => {
            lastNavHint = 'hash';
            const active = getActiveHomeSection();
            if (active && active.id !== currentSection) {
                recordHomeSection(active, false);
            }
        });
    }

    function recordCaseStudy(slug, navMethod, isInitial) {
        const safeSlug = clip(slug || getStudySlugFromUrl(), 40);
        if (safeSlug === currentStudySlug && !isInitial) return;

        if (!isInitial && currentStudySlug) {
            flushCurrentContextEngagement();
            resetContextScroll();
        }

        const titleEl = document.getElementById('insight-title');
        const title = clip(titleEl ? titleEl.textContent : safeSlug, 60);
        currentStudySlug = safeSlug;
        currentStudyTitle = title;
        currentStudyEnteredAt = Date.now();
        studiesViewed.add(safeSlug);

        track('case_study_view', {
            study_slug: safeSlug,
            study_title: title,
            navigation_method: navMethod || 'unknown'
        });

        if (!isInitial) {
            sendVirtualPageView(`/details.html?study=${encodeURIComponent(safeSlug)}`, `Case Study: ${title}`);
        }
    }

    function initCaseStudyTracking() {
        recordCaseStudy(getStudySlugFromUrl(), 'initial', true);

        const originalPushState = window.history.pushState;
        if (typeof originalPushState === 'function') {
            window.history.pushState = function () {
                const result = originalPushState.apply(this, arguments);
                const nextSlug = getStudySlugFromUrl();
                const method = lastNavHint || 'pushstate';
                lastNavHint = 'pushstate';
                window.setTimeout(() => recordCaseStudy(nextSlug, method, false), 50);
                return result;
            };
        }

        window.addEventListener('popstate', () => {
            const nextSlug = getStudySlugFromUrl();
            window.setTimeout(() => recordCaseStudy(nextSlug, 'history', false), 50);
        });
    }

    /* ---------------------------------------------------------------------- */
    /* Video Modal & Playback Tracking                                        */
    /* ---------------------------------------------------------------------- */
    function initVideoTracking() {
        const video = document.getElementById('project-video');
        if (!video) return;

        video.addEventListener('play', () => {
            if (!activeVideoMeta.video_file) {
                activeVideoMeta.video_file = getFileName(video.currentSrc || video.getAttribute('src') || '');
            }
            if (!activeVideoMeta.started) {
                activeVideoMeta.started = true;
                videoMilestonesFired = new Set();
                track('video_start', {
                    video_file: activeVideoMeta.video_file,
                    study_slug: activeVideoMeta.study_slug || currentStudySlug || 'unknown',
                    duration_seconds: Math.round(video.duration || 0)
                });
            }
        });

        video.addEventListener('timeupdate', () => {
            const duration = video.duration;
            if (!duration || !Number.isFinite(duration)) return;
            const pct = Math.min(100, Math.round((video.currentTime / duration) * 100));
            VIDEO_MILESTONES.forEach((milestone) => {
                if (pct >= milestone && !videoMilestonesFired.has(milestone)) {
                    videoMilestonesFired.add(milestone);
                    track('video_progress', {
                        video_file: activeVideoMeta.video_file,
                        study_slug: activeVideoMeta.study_slug || currentStudySlug || 'unknown',
                        percent: milestone,
                        duration_seconds: Math.round(duration)
                    });
                }
            });
        });

        video.addEventListener('ended', () => {
            track('video_complete', {
                video_file: activeVideoMeta.video_file,
                study_slug: activeVideoMeta.study_slug || currentStudySlug || 'unknown',
                duration_seconds: Math.round(video.duration || 0)
            });
        });
    }

    /* ---------------------------------------------------------------------- */
    /* Delegated Click & Interaction Tracking                                 */
    /* ---------------------------------------------------------------------- */
    function getContextLocation() {
        return isDetailsPage ? (currentStudySlug || 'details') : (currentSection || 'about');
    }

    function initClickTracking() {
        document.addEventListener('click', (event) => {
            const target = event.target && event.target.closest ? event.target : null;
            if (!target) return;

            // Theme toggle
            const themeBtn = target.closest('#theme-toggle');
            if (themeBtn) {
                interactionsCount += 1;
                window.setTimeout(() => {
                    const nextTheme = getThemeMode();
                    try {
                        window.gtag && window.gtag('set', 'user_properties', { theme_mode: nextTheme });
                    } catch {
                        // Ignore
                    }
                    track('theme_toggle', { to_theme: nextTheme, page_type: pageType });
                }, 0);
                return;
            }

            // Motion / animation toggle
            const animBtn = target.closest('#animation-toggle');
            if (animBtn) {
                interactionsCount += 1;
                window.setTimeout(() => {
                    const nextMotion = getMotionMode();
                    try {
                        window.gtag && window.gtag('set', 'user_properties', { motion_mode: nextMotion });
                    } catch {
                        // Ignore
                    }
                    track('motion_toggle', { to_state: nextMotion, page_type: pageType });
                }, 0);
                return;
            }

            // Home navigation panels
            const panelBtn = target.closest('.panel-link[data-target]');
            if (panelBtn) {
                interactionsCount += 1;
                lastNavHint = 'desktop_nav';
                track('nav_click', {
                    nav_area: 'desktop_panel',
                    target_label: clip(panelBtn.getAttribute('data-target') || panelBtn.textContent, 40)
                });
                return;
            }

            const mobileBtn = target.closest('.mobile-nav-btn[data-target]');
            if (mobileBtn) {
                interactionsCount += 1;
                lastNavHint = 'mobile_nav';
                track('nav_click', {
                    nav_area: 'mobile_nav',
                    target_label: clip(mobileBtn.getAttribute('data-target') || mobileBtn.getAttribute('aria-label'), 40)
                });
                return;
            }

            // Logo / Return to portfolio links
            const logoLink = target.closest('.logo-link, .sidebar-logo-link');
            if (logoLink) {
                interactionsCount += 1;
                track('nav_click', { nav_area: 'logo', target_label: 'home' });
                return;
            }

            const backPortfolioLink = target.closest('.details-back-link, .sidebar-back-btn');
            if (backPortfolioLink) {
                interactionsCount += 1;
                track('nav_click', {
                    nav_area: 'back_to_portfolio',
                    target_label: currentStudySlug || 'portfolio'
                });
                return;
            }

            // Details page sidebar & pager switching
            const studyNavItem = target.closest('.studies-nav-list [data-study]');
            if (studyNavItem) {
                interactionsCount += 1;
                lastNavHint = 'sidebar';
                return;
            }

            const pagerCard = target.closest('.pager-card[data-study-target]');
            if (pagerCard) {
                interactionsCount += 1;
                lastNavHint = 'pager';
                return;
            }

            const mobileStudiesToggle = target.closest('#mobile-studies-toggle');
            if (mobileStudiesToggle) {
                interactionsCount += 1;
                track('nav_click', { nav_area: 'sidebar_studies_toggle', target_label: currentStudySlug || 'menu' });
                return;
            }

            // Video modal triggers
            const videoTrigger = target.closest('.open-project-modal[data-video-url], [data-video-url]');
            if (videoTrigger) {
                interactionsCount += 1;
                const videoUrl = videoTrigger.getAttribute('data-video-url') || '';
                const card = videoTrigger.closest('.quick-card');
                const studySlug = card
                    ? clip(card.getAttribute('data-study') || '', 40)
                    : (currentStudySlug || 'unknown');
                const triggerLocation = card ? 'work_card' : 'details_hero';
                activeVideoMeta = {
                    video_file: getFileName(videoUrl),
                    study_slug: studySlug,
                    trigger_location: triggerLocation,
                    started: false
                };
                videoMilestonesFired = new Set();
                track('video_modal_open', {
                    video_file: activeVideoMeta.video_file,
                    study_slug: studySlug,
                    trigger_location: triggerLocation
                });
                return;
            }

            // Case study card actions
            const fullStudyBtn = target.closest('a[href*="details.html?study="]');
            if (fullStudyBtn && !isDetailsPage) {
                interactionsCount += 1;
                const card = fullStudyBtn.closest('.quick-card');
                const href = fullStudyBtn.getAttribute('href') || '';
                const slugMatch = href.match(/study=([^&#]+)/i);
                const slug = slugMatch ? decodeURIComponent(slugMatch[1]) : (card ? card.getAttribute('data-study') : 'unknown');
                const titleEl = card ? card.querySelector('.quick-card-title') : null;
                track('case_study_card_click', {
                    study_slug: clip(slug, 40),
                    study_title: clip(titleEl ? titleEl.textContent : slug, 60),
                    action: 'open_insights'
                });
                return;
            }

            const cardMediaBtn = target.closest('.quick-card-media-btn');
            if (cardMediaBtn) {
                interactionsCount += 1;
                const card = cardMediaBtn.closest('.quick-card');
                const titleEl = card ? card.querySelector('.quick-card-title') : null;
                track('case_study_card_click', {
                    study_slug: clip(card ? card.getAttribute('data-study') : 'unknown', 40),
                    study_title: clip(titleEl ? titleEl.textContent : 'unknown', 60),
                    action: 'flip_card'
                });
                return;
            }

            // Live prototype button
            const liveBtn = target.closest('#insight-live-btn, .insight-live-btn');
            if (liveBtn) {
                interactionsCount += 1;
                track('live_prototype_click', {
                    study_slug: currentStudySlug || 'unknown',
                    study_title: currentStudyTitle || 'unknown',
                    destination_domain: getHostname(liveBtn.getAttribute('href') || '')
                });
                return;
            }

            // Process hotspots
            const hotspot = target.closest('.process-hotspot[data-step]');
            if (hotspot) {
                interactionsCount += 1;
                track('process_step_click', {
                    step_number: clip(hotspot.getAttribute('data-step'), 10),
                    step_label: clip(hotspot.getAttribute('aria-label') || '', 60)
                });
                return;
            }

            // TOC section jumps on details page
            const tocLink = target.closest('.toc-link[href^="#"]');
            if (tocLink) {
                interactionsCount += 1;
                track('toc_section_click', {
                    study_slug: currentStudySlug || 'unknown',
                    target_section: clip((tocLink.getAttribute('href') || '').replace('#', ''), 40)
                });
                return;
            }

            // PWA buttons
            if (target.closest('#pwa-install')) {
                interactionsCount += 1;
                track('pwa_install_open', { page_type: pageType });
                return;
            }
            if (target.closest('#pwa-dismiss-btn')) {
                interactionsCount += 1;
                track('pwa_install_dismiss', { page_type: pageType });
                return;
            }
            if (target.closest('#pwa-install-action-btn')) {
                interactionsCount += 1;
                track('pwa_install_action', { page_type: pageType });
                return;
            }

            // Back to top
            if (target.closest('#back-to-top')) {
                interactionsCount += 1;
                track('back_to_top_click', {
                    page_type: pageType,
                    context_id: getContextLocation(),
                    from_scroll_percent: getScrollPercent()
                });
                return;
            }

            // Generic anchor links: contact (no PII), resume download, social, outbound
            const anchor = target.closest('a[href]');
            if (!anchor) return;
            const href = anchor.getAttribute('href') || '';

            if (/^tel:/i.test(href)) {
                interactionsCount += 1;
                track('contact_click', { contact_method: 'phone', section_name: getContextLocation() });
                return;
            }

            if (/^mailto:/i.test(href)) {
                interactionsCount += 1;
                track('contact_click', { contact_method: 'email', section_name: getContextLocation() });
                return;
            }

            if (anchor.hasAttribute('download') || /\.pdf(?:[?#]|$)/i.test(href)) {
                interactionsCount += 1;
                track('resume_download', {
                    file_name: getFileName(anchor.getAttribute('download') || href),
                    section_name: getContextLocation()
                });
                return;
            }

            if (anchor.classList.contains('social-icon-btn')) {
                interactionsCount += 1;
                track('social_click', {
                    platform: clip(anchor.getAttribute('aria-label') || anchor.getAttribute('data-tooltip') || 'social', 30),
                    destination_domain: getHostname(href)
                });
                return;
            }

            if (/^https?:\/\//i.test(href)) {
                try {
                    const parsed = new URL(href, window.location.origin);
                    if (parsed.origin !== window.location.origin) {
                        interactionsCount += 1;
                        track('outbound_click', {
                            destination_domain: clip(parsed.hostname.replace(/^www\./i, ''), 60),
                            link_label: clip(anchor.getAttribute('aria-label') || anchor.textContent || 'external_link', 60),
                            section_name: getContextLocation()
                        });
                    }
                } catch {
                    // Ignore malformed URLs
                }
            }
        });
    }

    /* ---------------------------------------------------------------------- */
    /* PWA Lifecycle & Error Tracking                                         */
    /* ---------------------------------------------------------------------- */
    function initPwaTracking() {
        window.addEventListener('beforeinstallprompt', () => {
            track('pwa_prompt_available', { page_type: pageType });
        });
        window.addEventListener('appinstalled', () => {
            track('pwa_app_installed', { page_type: pageType });
            try {
                window.gtag && window.gtag('set', 'user_properties', { display_mode: 'pwa_standalone' });
            } catch {
                // Ignore
            }
        });
    }

    function initErrorTracking() {
        window.addEventListener('error', (event) => {
            if (errorCount >= MAX_ERRORS_PER_PAGE) return;
            errorCount += 1;
            track('js_error', {
                error_message: clip(event.message || 'Unknown error', 100),
                source_file: getFileName(event.filename || ''),
                line_number: event.lineno || 0
            });
        });

        window.addEventListener('unhandledrejection', (event) => {
            if (errorCount >= MAX_ERRORS_PER_PAGE) return;
            errorCount += 1;
            const reason = event.reason && event.reason.message
                ? event.reason.message
                : String(event.reason || 'Unhandled rejection');
            track('js_error', {
                error_message: clip(reason, 100),
                source_file: 'promise',
                line_number: 0
            });
        });
    }

    /* ---------------------------------------------------------------------- */
    /* Session Engagement Summary (Beacon on Hide / Exit)                     */
    /* ---------------------------------------------------------------------- */
    function sendSessionSummary() {
        const engagedSeconds = getTotalActiveSeconds();
        const sig = `${engagedSeconds}:${maxScrollOverall}:${sectionsViewed.size}:${studiesViewed.size}:${interactionsCount}`;
        if (sig === lastSummarySignature) return;
        lastSummarySignature = sig;

        flushCurrentContextEngagement('beacon');

        track('session_summary', {
            page_type: pageType,
            engaged_seconds: engagedSeconds,
            max_scroll_percent: maxScrollOverall,
            sections_viewed_count: sectionsViewed.size,
            studies_viewed_count: studiesViewed.size,
            interactions_count: interactionsCount,
            transport_type: 'beacon'
        });
    }

    function initLifecycleTracking() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (pageVisibleAt) {
                    totalActiveMs += Math.max(0, Date.now() - pageVisibleAt);
                    pageVisibleAt = 0;
                }
                sendSessionSummary();
                currentSectionEnteredAt = 0;
                currentStudyEnteredAt = 0;
            } else {
                pageVisibleAt = Date.now();
                if (!isDetailsPage) currentSectionEnteredAt = Date.now();
                if (isDetailsPage) currentStudyEnteredAt = Date.now();
            }
        });

        window.addEventListener('pagehide', () => {
            if (pageVisibleAt) {
                totalActiveMs += Math.max(0, Date.now() - pageVisibleAt);
                pageVisibleAt = 0;
            }
            sendSessionSummary();
        });
    }

    /* ---------------------------------------------------------------------- */
    /* Bootstrap                                                              */
    /* ---------------------------------------------------------------------- */
    function init() {
        initVisitorContext();
        initScrollTracking();
        initClickTracking();
        initVideoTracking();
        initPwaTracking();
        initErrorTracking();
        initLifecycleTracking();

        if (isDetailsPage) {
            initCaseStudyTracking();
        } else {
            initHomeSectionTracking();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();

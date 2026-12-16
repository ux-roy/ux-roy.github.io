/**
 * Case Study Details Page Controller
 * Handles master-detail switching, URL history routing, accessible live announcements,
 * and progressive-enhancement Scrollspy for the in-page section TOC.
 */
document.addEventListener('DOMContentLoaded', () => {
    /* ====================================================================== */
    /* Case Studies Data Repository (01 - 06)                                 */
    /* ====================================================================== */
    const CASE_STUDIES = [
        /* ------------------------------------------------------------------ */
        /* 01 / 06 — Omni P3 (Retail Warehouse Operation)                     */
        /* ------------------------------------------------------------------ */
        {
            slug: 'omni-p3',
            indexLabel: '01 / 06',
            title: 'Omni P3',
            subtitle: 'Retail Warehouse Operation',
            tags: ['Retail Operations', 'Inventory Automation'],
            detailsGrid: [
                {
                    title: 'CONTEXT',
                    tag: '(Pain Points)',
                    tagModifier: 'context',
                    items: [
                        'Poor batch and inventory tracking.',
                        'Outdated batch visibility system.',
                        'High reprinting and operational cost.',
                        'Frequent stockouts on retail floors.'
                    ]
                },
                {
                    title: 'ACTION',
                    tag: '(Design fixes)',
                    tagModifier: 'action',
                    items: [
                        'Streamlined tasks by scanning.',
                        'Clear dashboard for all user group.',
                        'Mobile-first approach rush hours.',
                        'Boosting all batches print & publish.'
                    ]
                },
                {
                    title: 'RESULTS',
                    tag: '(Real impact)',
                    tagModifier: 'results',
                    items: [
                        'Show only essentials in the UI.',
                        'Increase productivity by 10% ~ 15%.',
                        'Achieved targeted adoption 25%.',
                        'More 20% customer engagements.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'User Experience Designer' },
                { label: 'Team', value: 'PM, 2 UX, 5 Engineers' },
                { label: 'Duration', value: '4 Months (2025)' },
                { label: 'Domain', value: 'Retail & E-Commerce' },
                { label: 'Platform', value: 'Handheld Scanner' },
                { label: 'Tools', value: 'Figma, Miro, Design Tokens' }
            ],
            summary:
                'Streamlining retail back-office workflows through intelligent automation and strategic UX, bridging the gap between complex data and daily operations. Designed to elevate hardware barcode scanning into a single-action command surface so floor teams resolve inventory and restocking batches in seconds.',
            kpis: [
                { value: '+ 25%', label: 'Target Adoption' },
                { value: '+ 15%', label: 'Productivity Uplift' },
                { value: '35%', label: 'User Engagement' }
            ],
            coverImage: 'assets/image/cover-1.webp',
            coverAlt: 'Omni P3 retail warehouse interface showcase',
            videoUrl: 'assets/video/Case-Study-1_OmniP3.mp4',
            demoUrl:
                'https://www.figma.com/proto/LNqzdOWYVn9aCoGYjjdSPA/1_Retail_Prototype?node-id=1-5135&p=f&viewport=323%2C293%2C0.03&t=pV8YwGgkXcfvjpV4-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1%3A5124&page-id=0%3A1',
            contextLead:
                'Store associates and backroom leads were navigating fragmented legacy screens during peak replenishment windows, leading to missed batches, label reprints, and floor stockouts.',
            painPoints: [
                'Poor batch and inventory tracking across backroom and floor zones.',
                'Outdated batch visibility system obscuring real-time stock status.',
                'High reprinting volume driving avoidable operational costs.',
                'Frequent stockouts on retail floors during peak rush hours.'
            ],
            researchLead:
                'Shadowing floor associates and store leads revealed that operational errors rarely came from user error—they came from dense data tables and multi-step lookups performed while physically handling stock.',
            researchQuote:
                '“Associates don’t manage databases on the floor—they resolve one urgent batch at a time under strict time pressure.”',
            findings: [
                {
                    title: 'Primary User',
                    body: 'Store and warehouse associates operating handheld scanners in motion.'
                },
                {
                    title: 'Core Friction',
                    body: 'Multi-screen manual lookups needed just to verify and reprint one batch.'
                },
                {
                    title: 'Opportunity',
                    body: 'Elevate barcode scanning into the primary command trigger for instant resolution.'
                }
            ],
            decisionsLead:
                'Every operational bottleneck was mapped to an architectural simplification—reducing cognitive load while tailoring screen density to each user group.',
            decisions: [
                {
                    friction: 'Slow multi-step batch lookup during peak floor hours.',
                    action: 'Streamlined quick tasks via instant scan-to-action triggers.'
                },
                {
                    friction: 'Overcrowded desktop dashboards confusing distinct user roles.',
                    action: 'Cleaner role-scoped views surfacing only actionable batch states.'
                },
                {
                    friction: 'Sequential single-label printing slowing morning replenishment.',
                    action: 'One-tap bulk batch print and publish with clear exception flags.'
                }
            ],
            pillars: [
                {
                    title: 'Scan-First Quick Tasks',
                    body: 'Bypassed manual search forms so scanning a tag immediately opens stock adjustments and print queues.'
                },
                {
                    title: 'Role-Aware Dashboards',
                    body: 'Separated high-level exception monitoring for supervisors from rapid execution cards for floor staff.'
                },
                {
                    title: 'Mobile-First Rush Ergonomics',
                    body: 'Placed primary controls in natural thumb zones with high-contrast status chips for warehouse lighting.'
                },
                {
                    title: 'Bulk Batch Print & Publish',
                    body: 'Consolidated batch review, validation, and print dispatch into one predictable confirmation step.'
                }
            ],
            impactLead:
                'Post-rollout benchmarks confirmed sharp drops in interface clutter alongside measurable gains in store floor adoption and replenishment velocity.',
            impacts: [
                'Reduced interface clutter by surfacing only essential operational signals.',
                'Increased task productivity across store floor workflows by 10% – 15%.',
                'Achieved 25% targeted platform adoption across pilot retail teams.',
                'Improved downstream customer engagement by 20%+ through better shelf availability.'
            ],
            reflection:
                'Designing for physical retail proved that removing optionality often creates more speed than adding features. Elevating hardware scanning into a first-class UI trigger eliminated entire layers of navigation.'
        },
        /* ------------------------------------------------------------------ */
        /* 02 / 06 — PrintAR (Augmented Reality Platform)                     */
        /* ------------------------------------------------------------------ */
        {
            slug: 'printar',
            indexLabel: '02 / 06',
            title: 'PrintAR',
            subtitle: 'Augmented Reality Platform',
            tags: ['Spatial AR App', 'Hybrid IoT System'],
            detailsGrid: [
                {
                    title: 'Pain points',
                    tag: '(Context)',
                    tagModifier: 'context',
                    items: [
                        'Confusing text-heavy PDF manuals.',
                        'Unable to find available printers.',
                        'High volume of IT support tickets.',
                        'Frequently reactive support tickets.'
                    ]
                },
                {
                    title: 'Design fixes',
                    tag: '(Action)',
                    tagModifier: 'action',
                    items: [
                        'Replace manual with interactive AR.',
                        'Displays real-time "Printer Health".',
                        'Spatial navigation to active printer.',
                        'AR-guided self trouble shooting.'
                    ]
                },
                {
                    title: 'Real impact',
                    tag: '(Results)',
                    tagModifier: 'results',
                    items: [
                        '80% reduction IT supports.',
                        '4x faster printer discovery.',
                        'Boosted hands-on user confidence.',
                        '24/7 predictive self-service alerts.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'Usability Design Engineer' },
                { label: 'Team', value: 'PM, 2 UX, 4 Mobile Eng' },
                { label: 'Duration', value: '5 Months (2022)' },
                { label: 'Domain', value: 'Spatial AR & IoT' },
                { label: 'Platform', value: 'AR Connected Printers' },
                { label: 'Tools', value: 'Figma, ARKit, Hercules' }
            ],
            summary:
                'AR-powered platform for real-time virtual augmentation and spatial print fleet management that offers cleaner navigation and reduces IT intervention. Replaces dense troubleshooting manuals with spatial printer discovery and live 3D AR guidance so employees resolve hardware issues without IT tickets.',
            kpis: [
                { value: '- 80%', label: 'Support Tickets' },
                { value: '4x', label: 'Faster Discovery' },
                { value: '100%', label: 'Self-Resolution' }
            ],
            coverImage: 'assets/image/cover-2.webp',
            coverAlt: 'PrintAR spatial augmented reality platform preview',
            videoUrl: 'assets/video/Case-Study-2_PrintAR.mp4',
            demoUrl: 'https://printwithar.onhercules.app/',
            contextLead:
                'Enterprise employees frequently wasted time locating available printers across large office floors and decoding cryptic hardware error codes from text-heavy PDF manuals.',
            painPoints: [
                'Confusing text-heavy PDF manuals disconnected from physical hardware.',
                'Inability to locate nearby available printers in multi-floor offices.',
                'High volume of repetitive Tier-1 IT support tickets.',
                'Reactive maintenance culture causing unexpected device downtime.'
            ],
            researchLead:
                'Observing office workers and IT helpdesk logs showed that over two-thirds of printer escalations were simple consumables or paper-path issues users felt nervous touching without visual certainty.',
            researchQuote:
                '“Users don’t want a 40-page troubleshooting manual—they want the device itself to show them which latch to open.”',
            findings: [
                {
                    title: 'Primary User',
                    body: 'Hybrid office employees seeking fast, unassisted print and scan completion.'
                },
                {
                    title: 'Core Friction',
                    body: 'Mapping abstract error codes in a PDF to physical compartments on a printer.'
                },
                {
                    title: 'Opportunity',
                    body: 'Overlay live 3D spatial guidance and real-time printer health directly onto the environment.'
                }
            ],
            decisionsLead:
                'Replaced documentation-first troubleshooting with spatial, camera-anchored guidance and live IoT telemetry.',
            decisions: [
                {
                    friction: 'Text-heavy PDF manuals causing hesitation and support calls.',
                    action: 'Replaced static manuals with interactive 3D AR step-by-step overlays.'
                },
                {
                    friction: 'Employees wandering hallways looking for an active, stocked printer.',
                    action: 'Spatial navigation with live “Printer Health” readiness badges.'
                },
                {
                    friction: 'Recurring reactive tickets for routine tray, toner, and jam fixes.',
                    action: 'AR-guided self-troubleshooting with predictive service alerts.'
                }
            ],
            pillars: [
                {
                    title: 'Interactive 3D AR Guidance',
                    body: 'Anchors animated step markers directly onto physical printer bays, removing guesswork during jams or toner swaps.'
                },
                {
                    title: 'Real-Time Printer Health',
                    body: 'Surfaces toner levels, paper status, and queue load before a user walks across the building.'
                },
                {
                    title: 'Spatial Indoor Discovery',
                    body: 'Guides users directly to the nearest healthy device with minimal visual distraction.'
                },
                {
                    title: 'Predictive Self-Service Alerts',
                    body: 'Flags upcoming supply thresholds early so teams resolve issues proactively 24/7.'
                }
            ],
            impactLead:
                'Combining spatial navigation with visual AR self-help dramatically shifted support load from IT queues to confident user self-resolution.',
            impacts: [
                'Achieved an 80% reduction in IT support escalations.',
                'Enabled 4x faster in-premise printer discovery across office zones.',
                'Boosted hands-on user confidence during hardware interactions.',
                'Delivered 24/7 predictive self-service alerts across connected fleets.'
            ],
            reflection:
                'Spatial UI works best when it stays quiet until context demands it. Showing a single highlighted hinge in 3D space communicates faster than five paragraphs of technical copy.'
        },
        /* ------------------------------------------------------------------ */
        /* 03 / 06 — SyncOpus (Intelligent Task Automation)                   */
        /* ------------------------------------------------------------------ */
        {
            slug: 'syncopus',
            indexLabel: '03 / 06',
            title: 'SyncOpus',
            subtitle: 'Intelligent Task Automation',
            tags: ['AI Productivity', 'Workflow Automation'],
            detailsGrid: [
                {
                    title: 'Pain points',
                    tag: '(Context)',
                    tagModifier: 'context',
                    items: [
                        'Fragmented task and workflows.',
                        'Poor real-time progress visibility.',
                        'Delayed risk & blocker identification.',
                        'Inefficient dependency tracking.'
                    ]
                },
                {
                    title: 'Design fixes',
                    tag: '(Action)',
                    tagModifier: 'action',
                    items: [
                        'Built role-based dashboard layout.',
                        'Designed task creation & tracking.',
                        'Integrated AI-driven task priority.',
                        'Centralized notifications & actions.'
                    ]
                },
                {
                    title: 'Real impact',
                    tag: '(Results)',
                    tagModifier: 'results',
                    items: [
                        'Improved team-wise visibility.',
                        'Faster risk & action identification.',
                        'Role based unified navigation.',
                        'Enhanced productivity by 20%.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'Senior Product Designer' },
                { label: 'Team', value: 'PM, UX Lead, 4 Engineers' },
                { label: 'Duration', value: '3 Months (2024)' },
                { label: 'Domain', value: 'Enterprise SaaS & GenAI' },
                { label: 'Platform', value: 'B2B Web Application' },
                { label: 'Tools', value: 'Figma, Lovable, Claude' }
            ],
            summary:
                'An enterprise productivity tool that streamlines project execution, improves team visibility, and accelerates the decision-making process. Unites dependency mapping, explainable AI prioritization, and role-adaptive alerts into one calm workspace that surfaces delivery risks early.',
            kpis: [
                { value: '+ 40%', label: 'Team Visibility' },
                { value: '2.5x', label: 'Faster Risk ID' },
                { value: '+ 30%', label: 'AI Productivity' }
            ],
            coverImage: 'assets/image/cover-3.webp',
            coverAlt: 'SyncOpus intelligent task automation workspace preview',
            videoUrl: 'assets/video/Case-Study-3_SyncOpus.mp4',
            demoUrl: 'https://opusengine.lovable.app',
            contextLead:
                'Cross-functional delivery teams were losing hours reconciling scattered status threads, hidden task dependencies, and late-breaking blockers across disconnected tools.',
            painPoints: [
                'Fragmented tasks and workflows split across multiple channels.',
                'Poor real-time progress visibility for leads and contributors.',
                'Delayed identification of delivery risks and cross-team blockers.',
                'Inefficient manual dependency tracking across sprint cycles.'
            ],
            researchLead:
                'Interviews with engineering managers and delivery leads showed that teams didn’t lack data—they lacked signal hierarchy. Critical blockers were buried alongside routine status updates.',
            researchQuote:
                '“By the time a dependency slip shows up in a weekly status deck, three downstream teams are already blocked.”',
            findings: [
                {
                    title: 'Primary User',
                    body: 'Product leads, engineers, and program managers coordinating parallel workstreams.'
                },
                {
                    title: 'Core Friction',
                    body: 'Important blocker signals diluted inside noisy notification feeds and flat task lists.'
                },
                {
                    title: 'Opportunity',
                    body: 'Pair role-based workspace framing with transparent AI prioritization and risk surfacing.'
                }
            ],
            decisionsLead:
                'Designed a calm, human-in-the-loop automation model where AI surfaces priorities and risks while keeping users firmly in control of execution.',
            decisions: [
                {
                    friction: 'Generic project views forcing every role through identical clutter.',
                    action: 'Built role-based dashboard layouts tailored to contributor vs. lead needs.'
                },
                {
                    friction: 'Manual triage slowing sprint planning and daily standups.',
                    action: 'Integrated AI-driven task prioritization with clear rationale tags.'
                },
                {
                    friction: 'Missed blocker handoffs across fragmented notification channels.',
                    action: 'Centralized actionable notifications with direct inline resolution controls.'
                }
            ],
            pillars: [
                {
                    title: 'Role-Based Unified Navigation',
                    body: 'Adapts workspace summaries automatically so contributors see next actions while leads see cross-team health.'
                },
                {
                    title: 'Explainable AI Prioritization',
                    body: 'Ranks tasks by dependency impact and deadline proximity with transparent reasoning users can override.'
                },
                {
                    title: 'Visual Dependency & Risk Radar',
                    body: 'Highlights cascading blockers early before they stall downstream milestones.'
                },
                {
                    title: 'Centralized Action Stream',
                    body: 'Turns passive alerts into one-click approvals, reassignments, and status confirmations.'
                }
            ],
            impactLead:
                'Teams adopting SyncOpus gained immediate clarity over dependencies and caught delivery risks significantly earlier in each cycle.',
            impacts: [
                'Improved team-wide project visibility by 40% across active initiatives.',
                'Accelerated risk and blocker identification by 2.5x.',
                'Unified fragmented tools under a single role-based navigation model.',
                'Boosted execution productivity by 30% through focused AI workflow support.'
            ],
            reflection:
                'Enterprise AI succeeds when it behaves like a calm chief of staff rather than a noisy chatbot—surfacing the right three decisions at the start of the day.'
        },
        /* ------------------------------------------------------------------ */
        /* 04 / 06 — Continuum (Healthcare & Lab Integrity)                   */
        /* ------------------------------------------------------------------ */
        {
            slug: 'continuum',
            indexLabel: '04 / 06',
            title: 'Continuum',
            subtitle: 'Healthcare & Lab Integrity',
            tags: ['Clinical HealthTech', 'Data Integrity'],
            detailsGrid: [
                {
                    title: 'Pain points',
                    tag: '(Context)',
                    tagModifier: 'context',
                    items: [
                        'Massive data & strict compliance.',
                        'High error rate in manual data entry.',
                        'No actionable feedback for errors.',
                        'Researchers fatigue and burnout.'
                    ]
                },
                {
                    title: 'Design fixes',
                    tag: '(Action)',
                    tagModifier: 'action',
                    items: [
                        'Integrated real-time validation.',
                        'Autofocus to resolve input errors.',
                        'Sticky headers for large datasets.',
                        'Quick inline auto-corrections.'
                    ]
                },
                {
                    title: 'Real impact',
                    tag: '(Results)',
                    tagModifier: 'results',
                    items: [
                        '95% error free faster data recall.',
                        'Zero unsaved data due to errors.',
                        'Enhanced technician productivity.',
                        'Inline suggestive auto-corrections.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'Senior UX Consultant' },
                { label: 'Team', value: 'UX, 3 Eng, Lab SMEs' },
                { label: 'Duration', value: '6 Months' },
                { label: 'Domain', value: 'Healthcare & Life Science' },
                { label: 'Platform', value: 'Desktop Web Application' },
                { label: 'Tools', value: 'Figma, Replit, Miro' }
            ],
            summary:
                'Replaced manual lab entry with real-time validation and automated tracking, delivering 100% audit-ready data integrity and high-value analysis. Eliminates manual entry rework in compliance-critical labs through inline keystroke validation, sticky dataset context, and instant error autofocus.',
            kpis: [
                { value: '100%', label: 'Data Privacy' },
                { value: '95%', label: 'Error Recovery' },
                { value: '100%', label: 'Audit-Ready' }
            ],
            coverImage: 'assets/image/cover-4.webp',
            coverAlt: 'Continuum clinical laboratory data integrity platform preview',
            videoUrl: 'assets/video/Case-Study-4_Continuum.mp4',
            demoUrl: 'https://dataintegrity--roysumankanti.replit.app/',
            contextLead:
                'Clinical researchers handling massive, compliance-critical datasets suffered from silent validation failures, lost unsaved entries, and severe visual fatigue across long shifts.',
            painPoints: [
                'Massive datasets requiring strict regulatory and audit compliance.',
                'High error rates during repetitive manual laboratory data entry.',
                'Delayed or non-actionable feedback when validation checks failed.',
                'Researcher fatigue and burnout from hunting errors across huge tables.'
            ],
            researchLead:
                'Observing lab technicians revealed that post-submit error banners forced users to scroll hundreds of rows hunting for invalid cells—frequently leading to lost work and frustration.',
            researchQuote:
                '“In regulated lab workflows, catching a formatting mismatch after submission isn’t validation—it’s rework.”',
            findings: [
                {
                    title: 'Primary User',
                    body: 'Clinical lab technicians and research analysts entering high-volume assay records.'
                },
                {
                    title: 'Core Friction',
                    body: 'Losing row/column context inside wide datasets and silent failures on save.'
                },
                {
                    title: 'Opportunity',
                    body: 'Shift validation inline in real time with smart autofocus and non-destructive auto-save.'
                }
            ],
            decisionsLead:
                'Designed a resilient data-entry architecture built around continuous feedback, spatial anchoring, and zero data loss.',
            decisions: [
                {
                    friction: 'Post-submit errors forcing manual hunting through hundreds of rows.',
                    action: 'Real-time cell validation paired with smart autofocus straight to errors.'
                },
                {
                    friction: 'Users losing column meaning when scrolling deep into multi-assay tables.',
                    action: 'Sticky column and specimen headers preserving continuous visual orientation.'
                },
                {
                    friction: 'Repetitive unit and formatting typos slowing technician throughput.',
                    action: 'Quick inline suggestive auto-corrections with one-key acceptance.'
                }
            ],
            pillars: [
                {
                    title: 'Real-Time Inline Validation',
                    body: 'Flags out-of-range values and format mismatches immediately at keystroke level with clear recovery hints.'
                },
                {
                    title: 'Smart Error Autofocus',
                    body: 'Jumps directly to the exact invalid cell with a clear corrective prompt, cutting recovery time dramatically.'
                },
                {
                    title: 'Sticky Dataset Headers',
                    body: 'Anchors key sample IDs and column headers during horizontal and vertical scroll across large tables.'
                },
                {
                    title: 'Inline Suggestive Auto-Correction',
                    body: 'Proposes compliant unit conversions and standard formats without interrupting keyboard-first entry.'
                }
            ],
            impactLead:
                'Continuum transformed fragile, error-prone manual entry into a calm, audit-ready workflow trusted by compliance-driven lab teams.',
            impacts: [
                'Delivered 95% error-free data recall and faster error recovery.',
                'Eliminated unsaved data loss caused by validation interruptions.',
                'Significantly improved lab technician throughput and reduced fatigue.',
                'Maintained 100% audit-ready traceability and strict data privacy.'
            ],
            reflection:
                'In data-dense clinical tools, micro-ergonomics—keyboard flow, sticky context, and forgiving inline recovery—matter far more than decorative UI.'
        },
        /* ------------------------------------------------------------------ */
        /* 05 / 06 — VeloCare (Automobile Service Application)                */
        /* ------------------------------------------------------------------ */
        {
            slug: 'velocare',
            indexLabel: '05 / 06',
            title: 'VeloCare',
            subtitle: 'Automobile Service Application',
            tags: ['Connected Mobility', 'Autotech Service'],
            detailsGrid: [
                {
                    title: 'Pain points',
                    tag: '(Context)',
                    tagModifier: 'context',
                    items: [
                        'Forget routine maintenance.',
                        'Unauthorised services taken.',
                        'Technicians face productivity issues.',
                        'Less transparency repairs.'
                    ]
                },
                {
                    title: 'Design fixes',
                    tag: '(Action)',
                    tagModifier: 'action',
                    items: [
                        'Unified bookings and scheduling.',
                        'Advanced maintenance reminders.',
                        'Live repair tracking build trust.',
                        'Automates invoicing and payments.'
                    ]
                },
                {
                    title: 'Real impact',
                    tag: '(Results)',
                    tagModifier: 'results',
                    items: [
                        'Direct communication channel.',
                        'QR code 45% faster processing time.',
                        'Auto-invoicing & generate reports.',
                        'Improved diagnosis accuracy.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'Product & UX Designer' },
                { label: 'Team', value: 'PM, 2 UX, 4 Engineers' },
                { label: 'Duration', value: '4 Months' },
                { label: 'Domain', value: 'Automotive Ecosystem' },
                { label: 'Platform', value: 'Mobile & Browser Web' },
                { label: 'Tools', value: 'Adobe XD, Illustrator, Miro' }
            ],
            summary:
                'A single application unifying consumers, technicians, and garage owners to reduce fragmented touch points and eliminate operational silos. Synchronizes vehicle owners, bay technicians, and garage managers on one real-time platform with QR intake and transparent repair approvals.',
            kpis: [
                { value: '+ 45%', label: 'Faster Processing' },
                { value: '90%', label: 'Diagnosis Accuracy' },
                { value: '3-in-1', label: 'Unified Platform' }
            ],
            coverImage: 'assets/image/cover-5.webp',
            coverAlt: 'VeloCare connected automobile service application preview',
            videoUrl: 'assets/video/Case-Study-5_VeloCare.mp4',
            demoUrl: 'https://xd.adobe.com/view/6f2db149-662e-45cf-9a78-014a693affc7-3a7e/',
            contextLead:
                'Vehicle servicing suffered from distrust and delays: owners missed routine maintenance or feared unauthorized add-ons, while technicians juggled paper job cards and slow handoffs.',
            painPoints: [
                'Car owners forgetting routine preventive maintenance intervals.',
                'Unauthorized or poorly communicated repairs eroding customer trust.',
                'Technicians facing productivity bottlenecks from disconnected tools.',
                'Lack of real-time repair visibility between garage bays and vehicle owners.'
            ],
            researchLead:
                'Interviews across drivers, mechanics, and service advisors uncovered a shared trust gap: owners wanted transparent proof before approving work, while technicians wanted faster intake without phone tag.',
            researchQuote:
                '“Transparency turns an anxious garage visit into a predictable, trusted maintenance experience.”',
            findings: [
                {
                    title: 'Primary Users',
                    body: 'Three interdependent roles: vehicle owners, bay technicians, and garage owners.'
                },
                {
                    title: 'Core Friction',
                    body: 'Manual phone approvals and paper job sheets creating multi-hour bay bottlenecks.'
                },
                {
                    title: 'Opportunity',
                    body: 'QR-powered vehicle check-in paired with live diagnostic milestones and auto-invoicing.'
                }
            ],
            decisionsLead:
                'Unified three disconnected workflows into one synchronized state machine—so every scan or inspection update propagates cleanly across all three roles.',
            decisions: [
                {
                    friction: 'Missed maintenance schedules and fragmented phone bookings.',
                    action: 'Unified booking flows with intelligent mileage & interval reminders.'
                },
                {
                    friction: 'Distrust over hidden repairs and unclear workshop timelines.',
                    action: 'Live repair stage tracking with photo/diagnostic approval checkpoints.'
                },
                {
                    friction: 'Manual check-in and slow end-of-day billing reconciliation.',
                    action: 'QR code intake and automated digital invoicing and service reports.'
                }
            ],
            pillars: [
                {
                    title: 'Unified Bookings & Reminders',
                    body: 'Automates preventive service alerts and lets owners reserve slots with transparent baseline estimates.'
                },
                {
                    title: 'QR-Accelerated Bay Intake',
                    body: 'Technicians scan a vehicle QR tag to pull complete service history and diagnostic checklists in seconds.'
                },
                {
                    title: 'Live Repair Trust Timeline',
                    body: 'Gives owners real-time stage updates and explicit digital sign-off before any additional work begins.'
                },
                {
                    title: 'Automated Invoicing & Reports',
                    body: 'Generates itemized bills, digital payment links, and verified service logs immediately upon bay sign-off.'
                }
            ],
            impactLead:
                'Connecting all three stakeholders on one real-time platform dramatically accelerated workshop throughput and improved diagnostic confidence.',
            impacts: [
                'Established a direct, transparent communication channel between owners and garages.',
                'Cut check-in and job processing time by 45% via QR workflows.',
                'Automated invoicing and digital vehicle health report generation.',
                'Elevated diagnostic accuracy to 90% with structured technician checklists.'
            ],
            reflection:
                'Multi-sided platforms fail when they optimize only for the consumer app. Giving bay technicians a frictionless, greasy-hands-friendly intake flow unlocked the transparency owners valued.'
        },
        /* ------------------------------------------------------------------ */
        /* 06 / 06 — Hype & Vibe (Connected Social Community)                 */
        /* ------------------------------------------------------------------ */
        {
            slug: 'hype-and-vibe',
            indexLabel: '06 / 06',
            title: 'Hype & Vibe',
            subtitle: 'Connected Social Community',
            tags: ['Proximity Networking', 'Local Discovery'],
            detailsGrid: [
                {
                    title: 'Pain points',
                    tag: '(Context)',
                    tagModifier: 'context',
                    items: [
                        'Superficial feeds & algorithmic noise.',
                        'Difficulty finding local peer groups.',
                        'Fatigue and performance pressure.',
                        'Lack of safe, intent-driven meetups.'
                    ]
                },
                {
                    title: 'Design fixes',
                    tag: '(Action)',
                    tagModifier: 'action',
                    items: [
                        'Activity-first proximity circles.',
                        'Zero-noise minimalist chat interface.',
                        'Easy to join and event coordination.',
                        'Privacy-first safety controls.'
                    ]
                },
                {
                    title: 'Real impact',
                    tag: '(Results)',
                    tagModifier: 'results',
                    items: [
                        '65% increase in signup activity.',
                        '40% reduction in fatigue & churn.',
                        '3x faster community onboarding.',
                        '85%+ satisfaction & safety rating.'
                    ]
                }
            ],
            specs: [
                { label: 'Role', value: 'Lead Product Designer' },
                { label: 'Team', value: 'PM, UX, 3 Mobile Eng' },
                { label: 'Duration', value: '3 Months' },
                { label: 'Domain', value: 'Social Media Networking' },
                { label: 'Platform', value: 'Android & iOS (API)' },
                { label: 'Tools', value: 'Adobe XD, Photoshop, Miro' }
            ],
            summary:
                'Meet nearby people shared same interests and activities in a zero-noise space built for genuine connection without the pressure to perform. Shifts social discovery away from performative feeds toward lightweight, privacy-safe proximity circles built around shared real-world activities.',
            kpis: [
                { value: '+ 65%', label: 'Activity Signups' },
                { value: '- 40%', label: 'Digital Fatigue' },
                { value: '3x', label: 'Faster Onboarding' }
            ],
            coverImage: 'assets/image/cover-6.webp',
            coverAlt: 'Hype and Vibe intentional local social community app preview',
            videoUrl: 'assets/video/Case-Study-6_Hype&Vibe.mp4',
            demoUrl: 'https://xd.adobe.com/view/6f2db149-662e-45cf-9a78-014a693affc7-3a7e/',
            contextLead:
                'Modern social platforms reward endless scrolling and curated performance, leaving urban newcomers and hobbyists fatigued and struggling to form genuine local friendships.',
            painPoints: [
                'Superficial algorithmic feeds prioritizing engagement over real connection.',
                'High friction discovering trustworthy local peer groups around shared hobbies.',
                'Social fatigue and anxiety caused by follower counts and public performance.',
                'Lack of privacy-preserving, intent-driven meetup coordination.'
            ],
            researchLead:
                'Generative interviews with young professionals and community organizers showed people rarely wanted “more chats”—they wanted low-pressure, activity-anchored plans happening nearby this week.',
            researchQuote:
                '“People don’t want another profile to polish—they want an easy way to join a Saturday morning run or sketch club nearby.”',
            findings: [
                {
                    title: 'Primary User',
                    body: 'City residents and hobbyists seeking authentic offline activities without social-media burnout.'
                },
                {
                    title: 'Core Friction',
                    body: 'Endless small-talk DMs that never translate into an actual real-world plan.'
                },
                {
                    title: 'Opportunity',
                    body: 'Center the entire IA around time-bound activities, proximity circles, and verified safety.'
                }
            ],
            decisionsLead:
                'Intentionally stripped away vanity metrics—likes, public follower tallies, and infinite feeds—to center every screen on real-world participation.',
            decisions: [
                {
                    friction: 'Algorithmic feed noise burying genuine local events.',
                    action: 'Activity-first proximity discovery circles filtered by shared interests.'
                },
                {
                    friction: 'Overwhelming group chats causing notification burnout.',
                    action: 'Zero-noise minimalist chat scoped strictly to active meetup coordination.'
                },
                {
                    friction: 'Safety hesitation when meeting new people offline.',
                    action: 'Privacy-first visibility controls and verified community safety checks.'
                }
            ],
            pillars: [
                {
                    title: 'Activity-First Discovery Circles',
                    body: 'Replaces profile swiping with lightweight local plans organized by interest, distance, and time.'
                },
                {
                    title: 'Zero-Noise Minimalist Chat',
                    body: 'Keeps conversations focused on logistics—where, when, and who’s in—and quietly archives past events.'
                },
                {
                    title: 'Frictionless 3x Onboarding',
                    body: 'Guides newcomers from picking three real-world interests to their first nearby activity in under a minute.'
                },
                {
                    title: 'Privacy & Verified Safety Controls',
                    body: 'Uses approximate proximity zones instead of exact coordinates until members mutually confirm.'
                }
            ],
            impactLead:
                'Removing performative social mechanics created measurable gains in real-world activity participation while cutting digital fatigue.',
            impacts: [
                'Drove a 65% increase in local activity signups.',
                'Reduced reported digital fatigue and early churn by 40%.',
                'Delivered 3x faster local community onboarding.',
                'Achieved an 85%+ user satisfaction and perceived safety rating.'
            ],
            reflection:
                'Good consumer UX doesn’t maximize screen time—it respects attention and gets users off their phones into meaningful real-world moments.'
        }
    ];

    /* ====================================================================== */
    /* DOM Element References                                                 */
    /* ====================================================================== */
    const navItems = Array.from(document.querySelectorAll('.study-nav-item'));
    const articleEl = document.getElementById('insights-article');
    const liveRegion = document.getElementById('study-live-region');
    const insightToc = document.getElementById('insight-toc');
    const reflectionSection = document.getElementById('sec-reflection');
    const insightPager = document.querySelector('.insight-pager');
    const insightsMainEl = document.getElementById('study-insights');
    const detailsShellEl = document.querySelector('.details-shell');

    const getTocAnchorOffset = () => {
        const tocHeight = insightToc ? Math.round(insightToc.getBoundingClientRect().height) : 81;
        const sectionGap = parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--toc-section-gap')
        ) || 48;
        return tocHeight + sectionGap;
    };

    const syncReflectionSpacer = () => {
        if (!reflectionSection || !insightPager || !articleEl) return;
        const anchorOffset = getTocAnchorOffset();
        const articleGap = parseFloat(getComputedStyle(articleEl).rowGap) || 40;
        const mainBottomPad = insightsMainEl
            ? parseFloat(getComputedStyle(insightsMainEl).paddingBlockEnd) || 0
            : 0;
        const shellBottomPad = detailsShellEl
            ? parseFloat(getComputedStyle(detailsShellEl).paddingBlockEnd) || 0
            : 0;

        const naturalBelowReflection =
            reflectionSection.offsetHeight +
            articleGap +
            insightPager.offsetHeight +
            mainBottomPad +
            shellBottomPad;

        const requiredBelowReflection = window.innerHeight - anchorOffset;
        const spacerPx = Math.max(0, Math.ceil(requiredBelowReflection - naturalBelowReflection));
        insightPager.style.setProperty('--takeaways-pager-gap', `${spacerPx}px`);
    };

    let syncScrollspyLayout = null;

    const syncTocLayout = () => {
        if (insightToc) {
            const tocHeight = Math.round(insightToc.getBoundingClientRect().height);
            document.documentElement.style.setProperty('--toc-height', `${tocHeight}px`);
        }
        syncReflectionSpacer();
        if (syncScrollspyLayout) {
            syncScrollspyLayout();
        }
    };

    // Elements to populate dynamically when switching case studies
    const els = {
        index: document.getElementById('insight-index'),
        tags: document.getElementById('insight-tags'),
        watchBtn: document.getElementById('insight-watch-btn'),
        liveBtn: document.getElementById('insight-live-btn'),
        subtitle: document.getElementById('insight-subtitle'),
        title: document.getElementById('insight-title'),
        detailsGrid: document.getElementById('project-details-grid'),
        specs: document.getElementById('insight-specs'),
        summary: document.getElementById('insight-summary'),
        kpis: document.getElementById('insight-kpis'),
        coverImg: document.getElementById('insight-cover-img'),
        contextLead: document.getElementById('context-lead'),
        painPoints: document.getElementById('context-pain-points'),
        researchLead: document.getElementById('research-lead'),
        researchQuote: document.getElementById('research-quote'),
        findings: document.getElementById('research-findings'),
        decisionsLead: document.getElementById('decisions-lead'),
        decisionsMatrix: document.getElementById('decisions-matrix'),
        pillars: document.getElementById('craft-pillars'),
        impactLead: document.getElementById('impact-lead'),
        impacts: document.getElementById('impact-list'),
        reflection: document.getElementById('reflection-text'),
        pagerPrev: document.getElementById('pager-prev'),
        pagerPrevTitle: document.getElementById('pager-prev-title'),
        pagerNext: document.getElementById('pager-next'),
        pagerNextTitle: document.getElementById('pager-next-title')
    };

    /* ====================================================================== */
    /* URL Routing & Safe DOM Helpers                                         */
    /* ====================================================================== */
    // Resolve active study index from ?study=<slug> or legacy ?project=<index>, defaulting to 0
    const getStudyIndexFromUrl = () => {
        const params = new URLSearchParams(window.location.search);
        const slug = params.get('study');
        if (slug) {
            const idx = CASE_STUDIES.findIndex((s) => s.slug === slug);
            if (idx !== -1) return idx;
        }
        const projectParam = params.get('project');
        if (projectParam !== null) {
            const parsed = parseInt(projectParam, 10);
            if (!Number.isNaN(parsed) && parsed >= 0 && parsed < CASE_STUDIES.length) {
                return parsed;
            }
        }
        return 0;
    };

    // Remove all child nodes safely without using innerHTML
    const clearNode = (node) => {
        if (!node) return;
        while (node.firstChild) {
            node.removeChild(node.firstChild);
        }
    };

    // Build an element with optional className and plain textContent (XSS-safe)
    const createEl = (tag, className, text) => {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (typeof text === 'string') el.textContent = text;
        return el;
    };

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const SPEC_ICON_SHAPES = {
        Role: [
            ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }],
            ['circle', { cx: '12', cy: '7', r: '4' }]
        ],
        Team: [
            ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
            ['circle', { cx: '9', cy: '7', r: '4' }],
            ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
            ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }]
        ],
        Duration: [
            ['circle', { cx: '12', cy: '12', r: '10' }],
            ['polyline', { points: '12 6 12 12 16 14' }]
        ],
        Domain: [
            ['path', { d: 'm12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z' }],
            ['path', { d: 'm2 12 8.58 3.91a2 2 0 0 0 1.66 0L20.8 12' }],
            ['path', { d: 'm2 17 8.58 3.91a2 2 0 0 0 1.66 0L20.8 17' }]
        ],
        Platform: [
            ['rect', { width: '20', height: '14', x: '2', y: '3', rx: '2' }],
            ['line', { x1: '8', x2: '16', y1: '21', y2: '21' }],
            ['line', { x1: '12', x2: '12', y1: '17', y2: '21' }]
        ],
        Tools: [
            ['path', { d: 'M12 19l7-7 3 3-7 7-3-3z' }],
            ['path', { d: 'M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z' }],
            ['path', { d: 'M2 2l7.586 7.586' }],
            ['circle', { cx: '11', cy: '11', r: '2' }]
        ]
    };

    const createSpecIcon = (label) => {
        const shapes = SPEC_ICON_SHAPES[label];
        if (!shapes) return null;
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'spec-icon');
        svg.setAttribute('width', '14');
        svg.setAttribute('height', '14');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.8');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        shapes.forEach(([tag, attrs]) => {
            const shape = document.createElementNS(SVG_NS, tag);
            Object.entries(attrs).forEach(([key, val]) => shape.setAttribute(key, val));
            svg.appendChild(shape);
        });
        return svg;
    };

    /* ====================================================================== */
    /* Takeaways KPI Numerical Count-Up Animation                             */
    /* ====================================================================== */
    const activeKpiAnimations = new Set();
    let hasAnimatedKpis = false;
    let suppressKpiTrigger = false;
    let kpiObserver = null;
    let kpiScrollResetCleanup = null;

    const parseKpiMetric = (rawText) => {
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

    const stopKpisAnimation = () => {
        activeKpiAnimations.forEach((cancel) => cancel());
        activeKpiAnimations.clear();
        if (!els.kpis) return;
        els.kpis.querySelectorAll('.kpi-value').forEach((el) => {
            if (el.dataset.statTarget) {
                el.textContent = el.dataset.statTarget;
            }
            el.style.minInlineSize = '';
        });
    };

    const animateKpis = () => {
        if (!els.kpis) return;
        stopKpisAnimation();

        const isReducedMotion =
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
            document.documentElement.classList.contains('motion-hidden');

        const kpiEls = Array.from(els.kpis.querySelectorAll('.kpi-value'));
        if (kpiEls.length === 0) return;

        kpiEls.forEach((el, idx) => {
            const raw = el.dataset.statTarget || el.textContent.trim();
            el.dataset.statTarget = raw;
            const parsed = parseKpiMetric(raw);

            if (!parsed || isReducedMotion || el.getClientRects().length === 0) {
                el.textContent = raw;
                el.style.minInlineSize = '';
                return;
            }

            // Lock target width before counting up so neighboring cards stay aligned
            el.textContent = raw;
            const targetWidth = Math.ceil(el.getBoundingClientRect().width);
            if (targetWidth > 0) {
                el.style.minInlineSize = `${targetWidth}px`;
            }

            const duration = 1400;
            const delay = idx * 120;
            let rafId = null;
            let startTime = null;
            let cancelled = false;

            const cancel = () => {
                cancelled = true;
                if (rafId !== null) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                }
            };
            activeKpiAnimations.add(cancel);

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
                    activeKpiAnimations.delete(cancel);
                }
            };

            rafId = requestAnimationFrame(step);
        });
    };

    const armKpiObserver = () => {
        if (!els.kpis || !kpiObserver || suppressKpiTrigger || hasAnimatedKpis) return;
        kpiObserver.unobserve(els.kpis);
        kpiObserver.observe(els.kpis);
    };

    if (els.kpis && 'IntersectionObserver' in window) {
        kpiObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !hasAnimatedKpis && !suppressKpiTrigger) {
                        hasAnimatedKpis = true;
                        animateKpis();
                        kpiObserver.unobserve(els.kpis);
                    }
                });
            },
            { threshold: 0.25 }
        );
    }

    if ('MutationObserver' in window) {
        const kpiMotionObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                if (
                    mutation.attributeName === 'class' &&
                    document.documentElement.classList.contains('motion-hidden')
                ) {
                    stopKpisAnimation();
                    break;
                }
            }
        });
        kpiMotionObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });
    }

    /* ====================================================================== */
    /* Case Study Renderer                                                    */
    /* ====================================================================== */
    const populateStudy = (studyIndex) => {
        const study = CASE_STUDIES[studyIndex] || CASE_STUDIES[0];
        const prevIndex = (studyIndex - 1 + CASE_STUDIES.length) % CASE_STUDIES.length;
        const nextIndex = (studyIndex + 1) % CASE_STUDIES.length;
        const prevStudy = CASE_STUDIES[prevIndex];
        const nextStudy = CASE_STUDIES[nextIndex];

        // Update Document Title
        document.title = `${study.title} — Case Study ✦ Suman Kanti Roy`;

        // Update Left Sidebar Active State
        navItems.forEach((item) => {
            const isActive = item.getAttribute('data-study') === study.slug;
            item.classList.toggle('active', isActive);
            if (isActive) {
                item.setAttribute('aria-current', 'true');
            } else {
                item.removeAttribute('aria-current');
            }
        });

        // Header & Hero
        if (els.tags) {
            clearNode(els.tags);
            study.tags.forEach((tag) => {
                els.tags.appendChild(createEl('span', 'meta-pill', tag));
            });
        }
        if (els.watchBtn) {
            if (study.videoUrl) {
                els.watchBtn.setAttribute('data-video-url', study.videoUrl);
                els.watchBtn.hidden = false;
            } else {
                els.watchBtn.removeAttribute('data-video-url');
                els.watchBtn.hidden = true;
            }
        }
        if (els.liveBtn) {
            if (study.demoUrl) {
                els.liveBtn.href = study.demoUrl;
                els.liveBtn.hidden = false;
            } else {
                els.liveBtn.removeAttribute('href');
                els.liveBtn.hidden = true;
            }
        }
        if (els.index) els.index.textContent = study.indexLabel;
        if (els.subtitle) els.subtitle.textContent = study.subtitle;
        if (els.title) els.title.textContent = study.title;
        if (els.detailsGrid && Array.isArray(study.detailsGrid)) {
            clearNode(els.detailsGrid);
            study.detailsGrid.forEach((col) => {
                const colEl = createEl('div', `detail-col detail-col--${col.tagModifier}`);
                const header = createEl('div', 'detail-header-wrapper');

                const heading = createEl('h2', 'detail-title');
                heading.appendChild(document.createTextNode(`${col.title} `));
                heading.appendChild(
                    createEl('span', `detail-title-tag detail-title-tag--${col.tagModifier}`, col.tag)
                );
                header.appendChild(heading);
                colEl.appendChild(header);

                const list = createEl('ul', 'detail-list');
                col.items.forEach((itemText) => {
                    list.appendChild(createEl('li', '', itemText));
                });
                colEl.appendChild(list);
                els.detailsGrid.appendChild(colEl);
            });
        }

        // Specs Strip
        if (els.specs) {
            clearNode(els.specs);
            study.specs.forEach((spec) => {
                const wrapper = createEl('div', 'spec-item');
                const dt = createEl('dt');
                const icon = createSpecIcon(spec.label);
                if (icon) dt.appendChild(icon);
                dt.appendChild(createEl('span', '', spec.label));
                wrapper.appendChild(dt);
                wrapper.appendChild(createEl('dd', '', spec.value));
                els.specs.appendChild(wrapper);
            });
        }

        // Executive Summary
        if (els.summary) {
            els.summary.textContent = study.summary;
        }

        // KPIs
        if (els.kpis) {
            stopKpisAnimation();
            hasAnimatedKpis = false;
            clearNode(els.kpis);
            study.kpis.forEach((kpi) => {
                const card = createEl('div', 'kpi-card');
                const valEl = createEl('strong', 'kpi-value', kpi.value);
                valEl.dataset.statTarget = kpi.value;
                card.appendChild(valEl);
                card.appendChild(createEl('span', 'kpi-label', kpi.label));
                els.kpis.appendChild(card);
            });
            armKpiObserver();
        }

        // Cover Image
        if (els.coverImg) {
            els.coverImg.src = study.coverImage;
            els.coverImg.alt = study.coverAlt;
        }

        // 01 Context
        if (els.contextLead) els.contextLead.textContent = study.contextLead;
        if (els.painPoints) {
            clearNode(els.painPoints);
            study.painPoints.forEach((pt) => {
                els.painPoints.appendChild(createEl('li', '', pt));
            });
        }

        // 02 Research
        if (els.researchLead) els.researchLead.textContent = study.researchLead;
        if (els.researchQuote) els.researchQuote.textContent = study.researchQuote;
        if (els.findings) {
            clearNode(els.findings);
            study.findings.forEach((item) => {
                const card = createEl('div', 'finding-card');
                card.appendChild(createEl('p', 'finding-kicker', item.title));
                card.appendChild(createEl('p', '', item.body));
                els.findings.appendChild(card);
            });
        }

        // 03 Decisions
        if (els.decisionsLead) els.decisionsLead.textContent = study.decisionsLead;
        if (els.decisionsMatrix) {
            clearNode(els.decisionsMatrix);
            study.decisions.forEach((d) => {
                const row = createEl('div', 'decision-row');

                const prob = createEl('div', 'decision-problem');
                prob.appendChild(createEl('span', 'decision-tag', 'Friction'));
                prob.appendChild(createEl('p', '', d.friction));

                const act = createEl('div', 'decision-action');
                act.appendChild(createEl('span', 'decision-tag accent', 'Decision'));
                act.appendChild(createEl('p', '', d.action));

                row.appendChild(prob);
                row.appendChild(act);
                els.decisionsMatrix.appendChild(row);
            });
        }

        // 04 Pillars
        if (els.pillars) {
            clearNode(els.pillars);
            study.pillars.forEach((pillar) => {
                const item = createEl('div', 'pillar-item');
                item.appendChild(createEl('h3', '', pillar.title));
                item.appendChild(createEl('p', '', pillar.body));
                els.pillars.appendChild(item);
            });
        }

        // 05 Impact
        if (els.impactLead) els.impactLead.textContent = study.impactLead;
        if (els.impacts) {
            clearNode(els.impacts);
            study.impacts.forEach((imp) => {
                els.impacts.appendChild(createEl('li', '', imp));
            });
        }

        // 06 Reflection
        if (els.reflection) els.reflection.textContent = study.reflection;
        syncTocLayout();

        // Bottom Sequential Pager
        if (els.pagerPrev && els.pagerPrevTitle) {
            els.pagerPrev.href = `details.html?study=${prevStudy.slug}`;
            els.pagerPrev.setAttribute('data-study-target', prevStudy.slug);
            els.pagerPrevTitle.textContent = prevStudy.title;
        }
        if (els.pagerNext && els.pagerNextTitle) {
            els.pagerNext.href = `details.html?study=${nextStudy.slug}`;
            els.pagerNext.setAttribute('data-study-target', nextStudy.slug);
            els.pagerNextTitle.textContent = nextStudy.title;
        }

        // Announce switch politely for screen readers
        if (liveRegion) {
            liveRegion.textContent = `Loaded case study ${study.indexLabel}: ${study.title}, ${study.subtitle}.`;
        }
    };

    /* ====================================================================== */
    /* Master-Detail Study Switching & History Sync                           */
    /* ====================================================================== */
    let currentStudyIndex = getStudyIndexFromUrl();
    let switchTimer = null;

    const selectStudy = (slug, { pushHistory = true, scrollTop = true } = {}) => {
        const nextIndex = CASE_STUDIES.findIndex((s) => s.slug === slug);
        if (nextIndex === -1) return;

        // Sync ?study=<slug> in URL and clear stale section hash
        if (pushHistory) {
            const url = new URL(window.location.href);
            url.searchParams.set('study', slug);
            url.hash = '';
            window.history.pushState({ study: slug }, '', url.toString());
        }

        const isReducedMotion =
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
            document.documentElement.classList.contains('motion-hidden');

        // Cancel any pending fade-out swap when switching rapidly
        if (switchTimer) {
            clearTimeout(switchTimer);
            switchTimer = null;
        }

        if (kpiScrollResetCleanup) {
            kpiScrollResetCleanup();
            kpiScrollResetCleanup = null;
        }

        const shouldGuardScrollToTop = scrollTop && window.scrollY > 80;
        if (shouldGuardScrollToTop) {
            suppressKpiTrigger = true;
            if (els.kpis && kpiObserver) {
                kpiObserver.unobserve(els.kpis);
            }
        }

        const releaseKpiScrollGuard = () => {
            if (!shouldGuardScrollToTop) return;
            let fallbackTimer = null;
            const finishGuard = () => {
                window.removeEventListener('scroll', onScrollCheck);
                document.removeEventListener('scrollend', finishGuard);
                if (fallbackTimer !== null) {
                    clearTimeout(fallbackTimer);
                    fallbackTimer = null;
                }
                suppressKpiTrigger = false;
                kpiScrollResetCleanup = null;
                armKpiObserver();
            };
            const onScrollCheck = () => {
                if (window.scrollY <= 80) {
                    finishGuard();
                }
            };
            kpiScrollResetCleanup = () => {
                window.removeEventListener('scroll', onScrollCheck);
                document.removeEventListener('scrollend', finishGuard);
                if (fallbackTimer !== null) {
                    clearTimeout(fallbackTimer);
                    fallbackTimer = null;
                }
                suppressKpiTrigger = false;
            };
            window.addEventListener('scroll', onScrollCheck, { passive: true });
            document.addEventListener('scrollend', finishGuard, { passive: true });
            fallbackTimer = setTimeout(finishGuard, 900);
        };

        currentStudyIndex = nextIndex;

        // Swap immediately without fade animation when reduced motion is enabled
        if (isReducedMotion || !articleEl) {
            populateStudy(nextIndex);
            if (scrollTop) {
                window.scrollTo({ top: 0, behavior: 'auto' });
            }
            if (shouldGuardScrollToTop) {
                suppressKpiTrigger = false;
                armKpiObserver();
            }
            return;
        }

        // Brief fade-out -> swap DOM -> fade-in transition
        articleEl.classList.add('is-switching');
        switchTimer = setTimeout(() => {
            switchTimer = null;
            populateStudy(nextIndex);
            window.requestAnimationFrame(() => {
                articleEl.classList.remove('is-switching');
            });
            if (scrollTop) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                releaseKpiScrollGuard();
            }
        }, 200);
    };

    // Initial render
    populateStudy(currentStudyIndex);

    /* ====================================================================== */
    /* Sidebar, Pager & Browser History Event Handlers                        */
    /* ====================================================================== */

    // Mobile collapsed Case Studies dropdown toggle
    const mobileStudiesToggle = document.getElementById('mobile-studies-toggle');
    const sidebarAccordions = document.getElementById('sidebar-accordions');
    const sidebarInner = document.querySelector('.studies-sidebar-inner');
    const sidebarGroup = sidebarAccordions ? sidebarAccordions.querySelector('.sidebar-group') : null;

    const setMobileStudiesMenuOpen = (isOpen, { restoreFocus = false } = {}) => {
        if (!mobileStudiesToggle || !sidebarAccordions) return;
        if (isOpen && sidebarGroup) {
            sidebarGroup.open = true;
        }
        sidebarAccordions.classList.toggle('is-open', isOpen);
        mobileStudiesToggle.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen && restoreFocus) {
            mobileStudiesToggle.focus();
        }
    };

    if (mobileStudiesToggle && sidebarAccordions) {
        mobileStudiesToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !sidebarAccordions.classList.contains('is-open');
            setMobileStudiesMenuOpen(isOpen);
        });

        document.addEventListener('click', (e) => {
            if (!sidebarAccordions.classList.contains('is-open')) return;
            if (sidebarInner && !sidebarInner.contains(e.target)) {
                setMobileStudiesMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebarAccordions.classList.contains('is-open')) {
                e.preventDefault();
                setMobileStudiesMenuOpen(false, { restoreFocus: true });
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && sidebarAccordions.classList.contains('is-open')) {
                setMobileStudiesMenuOpen(false);
            }
        }, { passive: true });
    }

    // Left sidebar navigation clicks (preserve modifier-key new tab clicks)
    navItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            setMobileStudiesMenuOpen(false);
            const slug = item.getAttribute('data-study');
            if (slug && CASE_STUDIES[currentStudyIndex]?.slug !== slug) {
                selectStudy(slug, { pushHistory: true, scrollTop: true });
            } else if (window.scrollY > 40) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        // Up/Down arrow convenience in sidebar list
        item.addEventListener('keydown', (e) => {
            const idx = navItems.indexOf(item);
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                const next = navItems[(idx + 1) % navItems.length];
                if (next) next.focus();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const prev = navItems[(idx - 1 + navItems.length) % navItems.length];
                if (prev) prev.focus();
            }
        });
    });

    // Bottom Prev / Next pager clicks
    [els.pagerPrev, els.pagerNext].forEach((pagerLink) => {
        if (!pagerLink) return;
        pagerLink.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            const slug = pagerLink.getAttribute('data-study-target');
            if (slug) {
                selectStudy(slug, { pushHistory: true, scrollTop: true });
            }
        });
    });

    // Mark backward navigation direction for cross-document view transitions
    document.querySelectorAll('.details-back-link, .sidebar-logo-link, .sidebar-back-btn, .sidebar-contact-link').forEach((backLink) => {
        backLink.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            try {
                window.sessionStorage && window.sessionStorage.setItem('vt_nav', 'backward');
            } catch {
                // Ignore storage errors
            }
        });
    });

    // WCAG 1.4.13 Escape-dismissible behavior for Back-to-Portfolio tooltip
    const detailsTopPill = document.querySelector('.details-top-pill');
    const detailsBackLink = detailsTopPill ? detailsTopPill.querySelector('.details-back-link') : null;
    if (detailsTopPill && detailsBackLink) {
        const clearTooltipDismiss = () => detailsTopPill.classList.remove('tooltip-dismissed');
        detailsTopPill.addEventListener('mouseleave', clearTooltipDismiss);
        detailsBackLink.addEventListener('blur', clearTooltipDismiss);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && (detailsTopPill.matches(':hover') || document.activeElement === detailsBackLink)) {
                detailsTopPill.classList.add('tooltip-dismissed');
            }
        });
    }

    // Browser Back / Forward support
    window.addEventListener('popstate', () => {
        const idx = getStudyIndexFromUrl();
        if (idx !== currentStudyIndex) {
            selectStudy(CASE_STUDIES[idx].slug, { pushHistory: false, scrollTop: true });
        }
    });

    /* ====================================================================== */
    /* Sticky TOC State & Progressive-Enhancement Fallbacks                   */
    /* ====================================================================== */
    // Sticky Scrollspy Bar State Detection (adds .is-stuck once pinned at top),
    // dynamic --toc-height sync, and trailing spacer so the last section
    // (#sec-reflection) can scroll all the way to the Scrollspy anchor line.
    if (insightToc || reflectionSection) {
        syncTocLayout();
        if ('ResizeObserver' in window) {
            const tocLayoutObserver = new ResizeObserver(syncTocLayout);
            if (insightToc) tocLayoutObserver.observe(insightToc);
            if (reflectionSection) tocLayoutObserver.observe(reflectionSection);
            if (insightPager) tocLayoutObserver.observe(insightPager);
        }
        window.addEventListener('resize', syncTocLayout, { passive: true });

        if (insightToc && 'IntersectionObserver' in window) {
            const tocStickyObserver = new IntersectionObserver(
                ([entry]) => {
                    const isStuck = entry.intersectionRatio < 1 && entry.boundingClientRect.top <= 1;
                    insightToc.classList.toggle('is-stuck', isStuck);
                },
                { threshold: [1], rootMargin: '-1px 0px 0px 0px' }
            );
            tocStickyObserver.observe(insightToc);
        }
    }

    // Progressive-Enhancement Smooth Accordion Transition (Fallback when interpolate-size is unsupported)
    const supportsNativeDetailsAnim =
        typeof CSS !== 'undefined' &&
        CSS.supports &&
        CSS.supports('interpolate-size: allow-keywords');

    if (!supportsNativeDetailsAnim) {
        document.querySelectorAll('.sidebar-group').forEach((detailsEl) => {
            const summaryEl = detailsEl.querySelector(':scope > summary');
            const bodyEl = detailsEl.querySelector(':scope > .sidebar-group-body');
            if (!summaryEl || !bodyEl || typeof detailsEl.animate !== 'function') return;

            let activeAnim = null;
            let pendingOpenState = detailsEl.open;
            summaryEl.addEventListener('click', (e) => {
                const reduceMotion =
                    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
                    document.documentElement.classList.contains('motion-hidden');
                if (reduceMotion) return;

                e.preventDefault();
                if (activeAnim) {
                    activeAnim.cancel();
                } else {
                    pendingOpenState = detailsEl.open;
                }

                const isOpening = !pendingOpenState;
                pendingOpenState = isOpening;
                const startHeight = `${detailsEl.offsetHeight}px`;

                if (isOpening) {
                    detailsEl.open = true;
                }

                const summaryHeight = summaryEl.offsetHeight;
                const targetHeight = isOpening
                    ? `${summaryHeight + bodyEl.offsetHeight}px`
                    : `${summaryHeight}px`;

                detailsEl.style.overflow = 'hidden';
                activeAnim = detailsEl.animate(
                    { blockSize: [startHeight, targetHeight] },
                    { duration: 260, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
                );

                activeAnim.onfinish = () => {
                    if (!isOpening) detailsEl.open = false;
                    detailsEl.style.overflow = '';
                    activeAnim = null;
                    pendingOpenState = detailsEl.open;
                };
                activeAnim.oncancel = () => {
                    detailsEl.style.overflow = '';
                    activeAnim = null;
                };
            });
        });
    }

    // Scrollspy for In-Page Insights TOC (Native scroll-target-group + scroll/horizontal bar sync)
    const tocLinks = Array.from(document.querySelectorAll('#insight-toc .toc-link'));
    const insightSections = Array.from(document.querySelectorAll('.insight-section'));

    if (tocLinks.length > 0 && insightSections.length > 0) {
        const supportsScrollTargetGroup =
            typeof CSS !== 'undefined' &&
            CSS.supports &&
            CSS.supports('scroll-target-group: auto');

        let scrollSpyRaf = null;
        let pendingForceTocScroll = false;
        let lastCenteredTocHref = null;

        const scrollActiveTocLinkIntoView = (activeLink, force = false) => {
            if (!insightToc || !activeLink) return;
            if (insightToc.scrollWidth <= insightToc.clientWidth + 1) return;

            const href = activeLink.getAttribute('href');
            if (!force && href === lastCenteredTocHref) return;
            lastCenteredTocHref = href;

            const tocRect = insightToc.getBoundingClientRect();
            const linkRect = activeLink.getBoundingClientRect();
            const targetScrollLeft =
                insightToc.scrollLeft +
                (linkRect.left - tocRect.left) -
                (tocRect.width - linkRect.width) / 2;

            const maxScrollLeft = Math.max(0, insightToc.scrollWidth - insightToc.clientWidth);
            const clampedLeft = Math.min(maxScrollLeft, Math.max(0, targetScrollLeft));

            if (Math.abs(insightToc.scrollLeft - clampedLeft) < 2) return;

            const reduceMotion =
                (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
                document.documentElement.classList.contains('motion-hidden');

            insightToc.scrollTo({
                left: clampedLeft,
                behavior: reduceMotion ? 'auto' : 'smooth'
            });
        };

        const getComputedActiveTocLink = () => {
            const anchorOffset = getTocAnchorOffset();
            const atBottom =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

            let activeSection = insightSections[0];
            if (atBottom) {
                activeSection = insightSections[insightSections.length - 1];
            } else {
                for (const section of insightSections) {
                    if (section.getBoundingClientRect().top <= anchorOffset + 2) {
                        activeSection = section;
                    } else {
                        break;
                    }
                }
            }

            const activeId = activeSection.getAttribute('id');
            return tocLinks.find((link) => link.getAttribute('href') === `#${activeId}`) || tocLinks[0];
        };

        const updateActiveTocLink = () => {
            scrollSpyRaf = null;
            const forceTocScroll = pendingForceTocScroll;
            pendingForceTocScroll = false;

            const nativeCurrent = supportsScrollTargetGroup
                ? document.querySelector('#insight-toc a:target-current')
                : null;
            const activeLink = nativeCurrent || getComputedActiveTocLink();

            tocLinks.forEach((link) => {
                const isActive = link === activeLink;
                link.classList.toggle('target-current', !nativeCurrent && isActive);
                if (isActive) {
                    link.setAttribute('aria-current', 'true');
                } else {
                    link.removeAttribute('aria-current');
                }
            });

            scrollActiveTocLinkIntoView(activeLink, forceTocScroll);
        };

        const scheduleTocUpdate = ({ forceTocScroll = false } = {}) => {
            if (forceTocScroll) {
                pendingForceTocScroll = true;
            }
            if (scrollSpyRaf === null) {
                scrollSpyRaf = window.requestAnimationFrame(updateActiveTocLink);
            }
        };

        syncScrollspyLayout = () => scheduleTocUpdate({ forceTocScroll: true });

        updateActiveTocLink();
        window.addEventListener('scroll', () => scheduleTocUpdate(), { passive: true });
        document.addEventListener('scrollend', () => scheduleTocUpdate(), { passive: true });
        window.addEventListener('resize', () => scheduleTocUpdate({ forceTocScroll: true }), { passive: true });
    }
});

/**
 * App.jsx — NexusAI Platform Landing Page
 * Hackathon Frontend Battle — Round 1 (Oceanic Noir Design Theme)
 *
 * Architecture Notes:
 * - Feature 1: Performance-Isolated Switcher. Currency & billing cycle state is stored in refs.
 *   DOM nodes are surgically updated via textContent to strictly bypass React re-renders.
 * - Feature 2: Bento-to-Accordion view transition with context lock. Uses window resize event
 *   to programmatically transfer desktop active bento index into mobile accordion state.
 * - Zero pre-built UI/animation libraries used. Native CSS transitions and WAAPI.
 */

import { useEffect, useRef, useCallback, useState } from "react";

// ─── SVG Assets ─────────────────────────────────────────────────────────────
import arrowPath from "./assets/svg/arrow-path.svg";
import arrowTrendingUp from "./assets/svg/arrow-trending-up.svg";
import chartPie from "./assets/svg/chart-pie.svg";
import chevronDown from "./assets/svg/chevron-down.svg";
import cog8Tooth from "./assets/svg/cog-8-tooth.svg";
import cube16Solid from "./assets/svg/cube-16-solid.svg";
import chevronLeft from "./assets/svg/chevron-left.svg";
import chevronRight from "./assets/svg/chevron-right.svg";
import searchIcon from "./assets/svg/search.svg";
import xMark from "./assets/svg/x-mark.svg";

// ─── Pricing Configuration Matrix ───────────────────────────────────────────
// Base rate USD monthly: Starter $29, Pro $79, Enterprise $199
// Annual discount: 20% off monthly rate
// Regional tariffs: INR = base * 83 * 0.85, EUR = base * 0.92 * 0.95
const PRICING_MATRIX = (() => {
    const tiers = {
        starter: { usd: 29, label: "Starter" },
        pro: { usd: 79, label: "Pro" },
        enterprise: { usd: 199, label: "Enterprise" },
    };
    const tariff = { usd: 1, inr: 83 * 0.85, eur: 0.92 * 0.95 };
    const symbols = { usd: "$", inr: "₹", eur: "€" };
    const annualMultiplier = 0.8; // 20% off

    const matrix = {};
    for (const [key, tier] of Object.entries(tiers)) {
        matrix[key] = {};
        for (const [cur, rate] of Object.entries(tariff)) {
            const monthly = tier.usd * rate;
            const annual = monthly * annualMultiplier;
            matrix[key][cur] = {
                monthly: {
                    display: `${symbols[cur]}${Math.round(monthly).toLocaleString()}`,
                    period: "/mo",
                },
                annual: {
                    display: `${symbols[cur]}${Math.round(annual).toLocaleString()}`,
                    period: "/mo, billed annually",
                },
            };
        }
    }
    return matrix;
})();

// ─── Feature Showcase Content ───────────────────────────────────────────────
const FEATURES = [
    {
        id: 0,
        label: "Neural Pipeline",
        icon: cog8Tooth,
        size: "large", // Spans 2 cols on Bento Grid
        headline: "Self-healing data pipelines",
        body: "Autonomous AI agents monitor, diagnose, and repair your data flows in real time—eliminating manual intervention entirely.",
        spin: true
    },
    {
        id: 1,
        label: "Semantic Routing",
        icon: chartPie,
        size: "small",
        headline: "Context-aware data routing",
        body: "Dynamic graph-based routing learns from your schema evolution and re-paths streams without downtime.",
        spin: false
    },
    {
        id: 2,
        label: "Zero-Latency Sync",
        icon: arrowPath,
        size: "small",
        headline: "Sub-10ms synchronisation",
        body: "Edge-deployed inference nodes keep source and destination datasets in perfect lockstep at wire speed.",
        spin: false
    },
    {
        id: 3,
        label: "Compliance Shield",
        icon: cube16Solid,
        size: "small",
        headline: "Regulation-ready by default",
        body: "Built-in GDPR, HIPAA, and SOC 2 compliance layers automatically redact, encrypt, and audit every record.",
        spin: false
    },
    {
        id: 4,
        label: "Visual Observatory",
        icon: searchIcon,
        size: "small",
        headline: "Full-stack observability",
        body: "Unified dashboards surface lineage, throughput, and anomaly heatmaps across every pipeline stage.",
        spin: false
    },
];

// ─── Component: Loader ──────────────────────────────────────────────────────
export function Loader() {
    useEffect(() => {
        const bar = document.getElementById("entry-loader-bar");
        if (bar) {
            bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
                duration: 380,
                easing: "cubic-bezier(0.4, 0, 0.2, 1)",
                fill: "forwards",
            }).finished.then(() => {
                const screen = document.getElementById("entry-loader-screen");
                if (screen) {
                    screen.style.opacity = "0";
                    setTimeout(() => {
                        screen.style.display = "none";
                    }, 200);
                }
            });
        }
    }, []);

    return (
        <div id="entry-loader-screen" role="progressbar" aria-hidden="true">
            <div id="entry-loader-bar" />
        </div>
    );
}

// ─── Component: Navbar ──────────────────────────────────────────────────────
export function Navbar() {
    useEffect(() => {
        const nav = document.getElementById("main-nav");
        const onScroll = () => {
            if (nav) nav.classList.toggle("nav-scrolled", window.scrollY > 20);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header>
            <nav id="main-nav" aria-label="Primary navigation">
                <a href="/" className="nav-brand" aria-label="NexusAI home">
                    <img src={cube16Solid} className="nav-logo-icon" alt="" />
                    <span className="nav-logo-text">NexusAI</span>
                </a>
                <ul className="nav-links">
                    <li><a href="#features">Features</a></li>
                    <li><a href="#pricing">Pricing</a></li>
                    <li><a href="#testimonials">Customers</a></li>
                    <li><a href="#contact">Docs</a></li>
                </ul>
                <a href="#pricing" className="nav-cta">Start free</a>
            </nav>
        </header>
    );
}

// ─── Component: Hero ────────────────────────────────────────────────────────
export function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-heading">
            <p className="hero-eyebrow reveal">
                <span className="hero-eyebrow-dot" aria-hidden="true" />
                Now in Public Beta — Join 12,000+ teams
            </p>
            <h1 id="hero-heading" className="hero-headline reveal">
                Automate Everything. <span className="gradient-text">Ship 10× Faster.</span>
            </h1>
            <p className="hero-sub reveal">
                NexusAI is the AI-native data automation platform that connects,
                transforms, and monitors your critical pipelines — so your team
                can focus on what matters.
            </p>
            <div className="hero-ctas reveal">
                <a href="#pricing" className="btn-primary">
                    Get started free
                    <span aria-hidden="true">→</span>
                </a>
                <a href="#features" className="btn-secondary">
                    <span aria-hidden="true">▷</span>
                    Watch demo
                </a>
            </div>
            <div className="hero-stats reveal" aria-label="Key metrics">
                <div className="hero-stat">
                    <div className="hero-stat-num-wrapper">
                        <img src={arrowTrendingUp} className="hero-stat-icon" alt="" />
                        <span className="hero-stat-num">10×</span>
                    </div>
                    <span className="hero-stat-label">Faster pipelines</span>
                </div>
                <div className="hero-divider" aria-hidden="true" />
                <div className="hero-stat">
                    <span className="hero-stat-num">99.99%</span>
                    <span className="hero-stat-label">Uptime SLA</span>
                </div>
                <div className="hero-divider" aria-hidden="true" />
                <div className="hero-stat">
                    <span className="hero-stat-num">12K+</span>
                    <span className="hero-stat-label">Active teams</span>
                </div>
                <div className="hero-divider" aria-hidden="true" />
                <div className="hero-stat">
                    <span className="hero-stat-num">&lt;10ms</span>
                    <span className="hero-stat-label">Sync latency</span>
                </div>
            </div>

            {/* 3D Perspective Grid Background */}
            <div className="perspective-grid-container" aria-hidden="true">
                <div className="perspective-grid" />
            </div>
        </section>
    );
}

// ─── Component: LogoStrip ───────────────────────────────────────────────────
export function LogoStrip() {
    const logos = ["Stripe", "Notion", "Linear", "Vercel", "Figma", "Supabase", "Planetscale", "Resend"];
    return (
        <div className="logo-strip" aria-label="Trusted by companies including">
            <div className="logo-strip-track" aria-hidden="true">
                {[...logos, ...logos].map((name, i) => (
                    <span key={i} className="logo-item">{name}</span>
                ))}
            </div>
        </div>
    );
}

// ─── Component: Features (Bento + Accordion) ────────────────────────────────
export function Features({ activeFeatureRef }) {
    const isMobileRef = useRef(false);

    const handleBentoEnter = useCallback((id) => {
        if (isMobileRef.current) return;
        activeFeatureRef.current = id;
        document.querySelectorAll(".bento-cell").forEach((el) => {
            el.classList.toggle("bento-active", Number(el.dataset.id) === id);
        });
    }, [activeFeatureRef]);

    const handleBentoLeave = useCallback(() => {
        if (isMobileRef.current) return;
        document.querySelectorAll(".bento-cell").forEach((el) => {
            el.classList.remove("bento-active");
        });
    }, []);

    const toggleAccordion = useCallback((id) => {
        const isOpen = activeFeatureRef.current === id;
        activeFeatureRef.current = isOpen ? null : id;

        document.querySelectorAll(".accordion-item").forEach((el) => {
            const elId = Number(el.dataset.id);
            const body = el.querySelector(".accordion-body");
            const arrow = el.querySelector(".accordion-arrow");
            if (elId === id && !isOpen) {
                body.style.maxHeight = body.scrollHeight + "px";
                body.style.opacity = "1";
                el.classList.add("accordion-open");
                if (arrow) arrow.style.transform = "rotate(180deg)";
            } else {
                body.style.maxHeight = "0";
                body.style.opacity = "0";
                el.classList.remove("accordion-open");
                if (arrow) arrow.style.transform = "rotate(0deg)";
            }
        });
    }, [activeFeatureRef]);

    useEffect(() => {
        const MQ = window.matchMedia("(max-width: 767px)");

        const onResize = (e) => {
            const wasMobile = isMobileRef.current;
            isMobileRef.current = e.matches;

            if (!wasMobile && e.matches) {
                // Desktop → Mobile: context transfer index to accordion open state
                const active = activeFeatureRef.current;
                requestAnimationFrame(() => {
                    if (active !== null) toggleAccordion(active);
                });
            }
            if (wasMobile && !e.matches) {
                document.querySelectorAll(".accordion-body").forEach((body) => {
                    body.style.maxHeight = "0";
                    body.style.opacity = "0";
                });
                document.querySelectorAll(".accordion-item").forEach((el) => {
                    el.classList.remove("accordion-open");
                });
                document.querySelectorAll(".accordion-arrow").forEach((el) => {
                    el.style.transform = "rotate(0deg)";
                });
            }
        };

        isMobileRef.current = MQ.matches;
        MQ.addEventListener("change", onResize);
        return () => MQ.removeEventListener("change", onResize);
    }, [toggleAccordion, activeFeatureRef]);

    return (
        <section id="features" className="section" aria-labelledby="features-heading">
            <p className="section-eyebrow reveal">Platform capabilities</p>
            <h2 id="features-heading" className="section-title reveal">
                Built for scale.<br />Designed for speed.
            </h2>
            <p className="section-desc reveal">
                Every layer of the stack is optimised so your data flows arrive
                clean, fast, and ready to power the decisions that drive growth.
            </p>

            <div
                className="bento-grid reveal"
                role="list"
                aria-label="Feature highlights"
                onMouseLeave={handleBentoLeave}
            >
                {FEATURES.map((f) => (
                    <article
                        key={f.id}
                        className={`bento-cell tilt-target${f.size === "large" ? " bento-cell-large" : ""}`}
                        data-id={f.id}
                        role="listitem"
                        tabIndex={0}
                        aria-label={f.headline}
                        onMouseEnter={() => handleBentoEnter(f.id)}
                        onFocus={() => handleBentoEnter(f.id)}
                        onBlur={handleBentoLeave}
                    >
                        <div className="glare-effect" />
                        <div className="bento-icon-wrapper">
                            <img src={f.icon} className={`bento-icon ${f.spin ? "spin-hover" : ""}`} alt="" />
                        </div>
                        <p className="bento-label">{f.label}</p>
                        <h3 className="bento-headline">{f.headline}</h3>
                        <p className="bento-body">{f.body}</p>
                    </article>
                ))}
            </div>

            {/* Accordion List — Visible on Mobile */}
            <div className="accordion-list reveal" role="list" aria-label="Feature highlights">
                {FEATURES.map((f) => (
                    <div key={f.id} className="accordion-item" data-id={f.id} role="listitem">
                        <button
                            className="accordion-trigger"
                            aria-expanded="false"
                            aria-controls={`accordion-body-${f.id}`}
                            onClick={() => toggleAccordion(f.id)}
                        >
                            <span className="accordion-trigger-left">
                                <img src={f.icon} className="accordion-trigger-icon" alt="" />
                                {f.headline}
                            </span>
                            <img src={chevronDown} className="accordion-arrow" alt="" />
                        </button>
                        <div
                            id={`accordion-body-${f.id}`}
                            className="accordion-body"
                            role="region"
                            aria-label={f.headline}
                        >
                            <div className="accordion-body-inner">{f.body}</div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ─── Component: Pricing (Performance Isolated) ──────────────────────────────
export function Pricing({ billingRef, currencyRef, updatePriceNodes }) {
    const handleBillingToggle = (cycle) => {
        if (billingRef.current === cycle) return;
        billingRef.current = cycle;
        document.querySelectorAll(".billing-btn").forEach((btn) => {
            btn.classList.toggle("billing-active", btn.dataset.cycle === cycle);
        });
        updatePriceNodes();
    };

    const handleCurrencyChange = (e) => {
        currencyRef.current = e.target.value;
        updatePriceNodes();
    };

    return (
        <section id="pricing" aria-labelledby="pricing-heading">
            <div className="section">
                <p className="section-eyebrow reveal">Pricing</p>
                <h2 id="pricing-heading" className="section-title reveal">
                    Transparent, scalable plans
                </h2>
                <p className="section-desc reveal">
                    Pay only for what you use. Every plan includes a 14-day free trial,
                    no credit card required.
                </p>

                {/* Pricing controls */}
                <div className="pricing-controls reveal" role="group" aria-label="Billing options">
                    {/* Billing toggle */}
                    <div className="billing-toggle" role="group" aria-label="Billing cycle">
                        <button
                            className="billing-btn billing-active"
                            data-cycle="monthly"
                            aria-pressed="true"
                            onClick={(e) => {
                                handleBillingToggle("monthly");
                                e.currentTarget.setAttribute("aria-pressed", "true");
                                e.currentTarget.nextSibling.setAttribute("aria-pressed", "false");
                            }}
                        >
                            Monthly
                        </button>
                        <button
                            className="billing-btn"
                            data-cycle="annual"
                            aria-pressed="false"
                            onClick={(e) => {
                                handleBillingToggle("annual");
                                e.currentTarget.setAttribute("aria-pressed", "true");
                                e.currentTarget.previousSibling.setAttribute("aria-pressed", "false");
                            }}
                        >
                            Annual
                            <span id="billing-badge" aria-live="polite"></span>
                        </button>
                    </div>

                    {/* Currency selector */}
                    <div className="currency-selector-wrapper">
                        <select
                            id="currency-select"
                            className="currency-select"
                            onChange={handleCurrencyChange}
                            defaultValue="usd"
                            aria-label="Select currency"
                        >
                            <option value="usd">🇺🇸 USD ($)</option>
                            <option value="inr">🇮🇳 INR (₹)</option>
                            <option value="eur">🇪🇺 EUR (€)</option>
                        </select>
                    </div>
                </div>

                {/* Pricing Grid */}
                <div className="pricing-grid" role="list" aria-label="Pricing plans">
                    {/* Starter */}
                    <article className="pricing-card tilt-target" role="listitem" aria-labelledby="tier-starter">
                        <div className="glare-effect" />
                        <p className="pricing-tier-label" id="tier-starter">Starter</p>
                        <div className="pricing-price-row">
                            <span className="pricing-price" id="price-starter" aria-live="polite">$29</span>
                        </div>
                        <p className="pricing-period" id="period-starter" aria-live="polite">/mo</p>
                        <p className="pricing-desc">Perfect for indie developers and small projects ramping up.</p>
                        <div className="pricing-divider" aria-hidden="true" />
                        <ul className="pricing-features" aria-label="Starter plan features">
                            <li className="feature-item"><span className="check-bullet">✓</span>5 active pipelines</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>100K records/month</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>3 data connectors</li>
                            <li className="feature-item muted-feature"><img src={xMark} className="feature-x" alt="" />Standard support</li>
                            <li className="feature-item muted-feature"><img src={xMark} className="feature-x" alt="" />Basic observability</li>
                        </ul>
                        <button className="pricing-cta pricing-cta-outline" type="button">Start free trial</button>
                    </article>

                    {/* Pro */}
                    <article className="pricing-card pricing-card-featured tilt-target" role="listitem" aria-labelledby="tier-pro" aria-label="Pro plan — recommended">
                        <div className="glare-effect" />
                        <span className="pricing-featured-badge" aria-label="Most popular plan">Most Popular</span>
                        <p className="pricing-tier-label" id="tier-pro">Pro</p>
                        <div className="pricing-price-row">
                            <span className="pricing-price" id="price-pro" aria-live="polite">$79</span>
                        </div>
                        <p className="pricing-period" id="period-pro" aria-live="polite">/mo</p>
                        <p className="pricing-desc">For growing teams that need reliability and advanced tooling.</p>
                        <div className="pricing-divider" aria-hidden="true" />
                        <ul className="pricing-features" aria-label="Pro plan features">
                            <li className="feature-item"><span className="check-bullet">✓</span>50 active pipelines</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>5M records/month</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Unlimited connectors</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Priority support</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Full observability suite</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>GDPR compliance layer</li>
                        </ul>
                        <button className="pricing-cta pricing-cta-solid" type="button">Start free trial</button>
                    </article>

                    {/* Enterprise */}
                    <article className="pricing-card tilt-target" role="listitem" aria-labelledby="tier-enterprise">
                        <div className="glare-effect" />
                        <p className="pricing-tier-label" id="tier-enterprise">Enterprise</p>
                        <div className="pricing-price-row">
                            <span className="pricing-price" id="price-enterprise" aria-live="polite">$199</span>
                        </div>
                        <p className="pricing-period" id="period-enterprise" aria-live="polite">/mo</p>
                        <p className="pricing-desc">Custom infrastructure and SLA guarantees for mission-critical workloads.</p>
                        <div className="pricing-divider" aria-hidden="true" />
                        <ul className="pricing-features" aria-label="Enterprise plan features">
                            <li className="feature-item"><span className="check-bullet">✓</span>Unlimited pipelines</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Unlimited records</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Dedicated infrastructure</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>24/7 dedicated support</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>Custom SLA (99.99%)</li>
                            <li className="feature-item"><span className="check-bullet">✓</span>SOC 2 + HIPAA ready</li>
                        </ul>
                        <button className="pricing-cta pricing-cta-outline" type="button">Contact sales</button>
                    </article>
                </div>
            </div>
        </section>
    );
}

// ─── Component: Testimonials ────────────────────────────────────────────────
export function Testimonials() {
    const stories = [
        {
            quote: "Chooosing to pursue my degree at Edusity was one of the best decision I'have ever made. The supportive community,state-of-the-art facilities,and commitment to academic excellence have truly exceeded my expectations.",
            name: "William Jackson", role: "Edusity, USA",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80"
        },
        {
            quote: "Chooosing to pursue my degree at Edusity was one of the best decision I'have ever made. The supportive community,state-of-the-art facilities,and commitment to academic excellence have truly exceeded my expectations.",
            name: "William Jackson", role: "Edusity, USA",
            avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80"
        },
        {
            quote: "Chooosing to pursue my degree at Edusity was one of the best decision I'have ever made. The supportive community,state-of-the-art facilities,and commitment to academic excellence have truly exceeded my expectations.",
            name: "Emily Watson", role: "Edusity, UK",
            avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80"
        },
        {
            quote: "Chooosing to pursue my degree at Edusity was one of the best decision I'have ever made. The supportive community,state-of-the-art facilities,and commitment to academic excellence have truly exceeded my expectations.",
            name: "Liam O'Connor", role: "Edusity, Ireland",
            avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80"
        }
    ];

    const [activeIndex, setActiveIndex] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Max index is length - 1 for mobile (shows 1 card), and length - 2 for desktop (shows 2 cards)
    const maxIndex = isMobile ? stories.length - 1 : stories.length - 2;

    const nextSlide = () => {
        setActiveIndex((prev) => Math.min(prev + 1, maxIndex));
    };

    const prevSlide = () => {
        setActiveIndex((prev) => Math.max(prev - 1, 0));
    };

    return (
        <section id="testimonials" className="section" aria-labelledby="testimonials-heading">
            <p className="section-eyebrow reveal" style={{ textAlign: "center" }}>Testimonials</p>
            <h2 id="testimonials-heading" className="section-title reveal" style={{ textAlign: "center", marginBottom: "3rem" }}>
                What Student Says
            </h2>

            <div className="testimonials-slider-wrapper reveal">
                <button 
                    className="slider-arrow slider-arrow-left" 
                    onClick={prevSlide}
                    disabled={activeIndex === 0}
                    aria-label="Previous testimonial"
                >
                    <img src={chevronLeft} alt="" />
                </button>

                <div className="slider-window">
                    <div 
                        className="testimonials-track" 
                        style={{ transform: `translateX(-${activeIndex * (isMobile ? 100 : 50)}%)` }}
                    >
                        {stories.map((t, i) => (
                            <div key={i} className="testimonial-card-wrapper">
                                <article className="testimonial-card" role="listitem" aria-label={`Testimonial from ${t.name}`}>
                                    <header className="testimonial-card-header">
                                        <div className="testimonial-avatar-wrapper">
                                            <img src={t.avatar} className="testimonial-avatar-img" alt={t.name} />
                                        </div>
                                        <div className="testimonial-author-meta">
                                            <h4 className="testimonial-author-name">{t.name}</h4>
                                            <p className="testimonial-author-role">{t.role}</p>
                                        </div>
                                    </header>

                                    <blockquote className="testimonial-quote">{t.quote}</blockquote>
                                </article>
                            </div>
                        ))}
                    </div>
                </div>

                <button 
                    className="slider-arrow slider-arrow-right" 
                    onClick={nextSlide}
                    disabled={activeIndex >= maxIndex}
                    aria-label="Next testimonial"
                >
                    <img src={chevronRight} alt="" />
                </button>
            </div>
        </section>
    );
}

// ─── Component: CTA ─────────────────────────────────────────────────────────
export function CTA() {
    return (
        <section id="contact" className="cta-section" aria-labelledby="cta-heading">
            <div className="cta-box reveal">
                <p className="section-eyebrow" style={{ marginBottom: "0.75rem" }}>Get started today</p>
                <h2 id="cta-heading" className="section-title" style={{ margin: "0 auto 1rem" }}>
                    Your data, automated.<br />Start building in minutes.
                </h2>
                <p className="section-desc" style={{ margin: "0 auto 2rem" }}>
                    14-day free trial. No credit card. Cancel anytime.
                </p>
                <div className="hero-ctas" style={{ marginBottom: 0 }}>
                    <a href="#pricing" className="btn-primary">Start for free</a>
                    <a href="#features" className="btn-secondary">Talk to sales</a>
                </div>
            </div>
        </section>
    );
}

// ─── Component: Footer ──────────────────────────────────────────────────────
export function Footer() {
    return (
        <footer>
            <div className="footer-brand">
                <img src={cube16Solid} className="footer-logo-icon" alt="" />
                <span className="footer-logo-text">NexusAI</span>
            </div>
            <p className="footer-copy">
                © {new Date().getFullYear()} NexusAI, Inc. All rights reserved.
            </p>
            <nav aria-label="Footer links">
                <ul className="footer-links">
                    <li><a href="/privacy">Privacy</a></li>
                    <li><a href="/terms">Terms</a></li>
                    <li><a href="/security">Security</a></li>
                    <li><a href="/status">Status</a></li>
                </ul>
            </nav>
        </footer>
    );
}

// ─── Main App Component ─────────────────────────────────────────────────────
export default function App() {
    // Refs — avoid re-renders for interactive state
    const billingRef = useRef("monthly");
    const currencyRef = useRef("usd");
    const activeFeatureRef = useRef(null);

    // Surgical pricing update callback
    const updatePriceNodes = useCallback(() => {
        const billing = billingRef.current;
        const cur = currencyRef.current;
        ["starter", "pro", "enterprise"].forEach((tier) => {
            const data = PRICING_MATRIX[tier][cur][billing];
            const priceEl = document.getElementById(`price-${tier}`);
            const periodEl = document.getElementById(`period-${tier}`);
            if (priceEl) priceEl.textContent = data.display;
            if (periodEl) periodEl.textContent = data.period;
        });
        const badge = document.getElementById("billing-badge");
        if (badge) {
            badge.textContent = billing === "annual" ? "Save 20%" : "";
        }
    }, []);

    // Entry staggered animations reveal trigger + 3D Tilt controller
    useEffect(() => {
        const reveals = document.querySelectorAll(".reveal");
        reveals.forEach((el, i) => {
            setTimeout(() => el.classList.add("revealed"), 80 + i * 60);
        });
        updatePriceNodes();

        // High-performance surgical 3D tilt and glare spotlight handlers
        const handlePointerMove = (e) => {
            const target = e.target.closest(".tilt-target");
            if (!target) return;

            const rect = target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const xc = rect.width / 2;
            const yc = rect.height / 2;
            const rotateY = ((x - xc) / xc) * 10; // Max 10 deg tilt
            const rotateX = -((y - yc) / yc) * 10;

            target.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;

            const glare = target.querySelector(".glare-effect");
            if (glare) {
                glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 200, 1, 0.1), transparent 50%)`;
                glare.style.opacity = "1";
            }
        };

        const handlePointerLeave = (e) => {
            const target = e.target.closest(".tilt-target");
            if (!target) return;
            
            target.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
            const glare = target.querySelector(".glare-effect");
            if (glare) {
                glare.style.opacity = "0";
            }
        };

        document.addEventListener("pointermove", handlePointerMove);
        document.addEventListener("pointerout", handlePointerLeave);
        return () => {
            document.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerout", handlePointerLeave);
        };
    }, [updatePriceNodes]);

    return (
        <>
            {/* ── Custom Theme CSS ────────────────────────────────────────────── */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

                *, *::before, *::after {
                    box-sizing: border-box;
                    margin: 0;
                    padding: 0;
                }

                :root {
                    /* Color Palette: Oceanic Noir Design Theme */
                    --bg-darkest: #172B36;             /* Oceanic Noir */
                    --bg-dark: #114C5A;                /* Nocturnal Expedition */
                    --bg-card: #1E3440;                /* Soft Oceanic Card Background */
                    --bg-card-depth: #0E1F29;          /* Deep Shadow/Depth Color */
                    --accent-yellow: #FFC801;          /* Forsythia */
                    --accent-orange: #FF9932;          /* Deep Saffron */
                    --text-primary: #F1F6F4;           /* Arctic Powder */
                    --text-muted: #D9E8E2;              /* Mystic Mint */
                    --border: #2A4250;                 /* Deep Teal Border */
                    --border-light: #3D5A6C;

                    /* Typography */
                    --font-display: 'JetBrains Mono', ui-monospace, monospace;
                    --font-body: 'Inter', system-ui, -apple-system, sans-serif;

                    /* Easing & Speeds (Hackathon Specs) */
                    --ease-out: cubic-bezier(0, 0, 0.2, 1);
                    --ease-inout: cubic-bezier(0.4, 0, 0.2, 1);
                    --dur-micro: 180ms;                /* Micro-interactions (150ms - 200ms) */
                    --dur-layout: 360ms;               /* Structural Reflows (300ms - 400ms) */
                }

                html {
                    scroll-behavior: smooth;
                }

                body {
                    background: var(--bg-darkest);
                    color: var(--text-primary);
                    font-family: var(--font-body);
                    font-size: 16px;
                    line-height: 1.6;
                    overflow-x: hidden;
                    -webkit-font-smoothing: antialiased;
                }

                /* ── 3D Grid & Tilt Glare Styles ── */
                .perspective-grid-container {
                    position: absolute;
                    bottom: 0; left: 0; right: 0;
                    height: 400px;
                    overflow: hidden;
                    pointer-events: none;
                    z-index: 1;
                    mask-image: linear-gradient(to top, rgba(0,0,0,1), transparent);
                    -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,1), transparent);
                }
                .perspective-grid {
                    width: 200%; height: 200%;
                    margin-left: -50%;
                    background-image: 
                        linear-gradient(to right, rgba(42, 66, 80, 0.25) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(42, 66, 80, 0.25) 1px, transparent 1px);
                    background-size: 60px 60px;
                    transform: perspective(600px) rotateX(60deg) translateY(-20%);
                    animation: grid-scroll 25s linear infinite;
                }
                @keyframes grid-scroll {
                    from { background-position: 0 0; }
                    to { background-position: 0 1000px; }
                }

                .tilt-target {
                    position: relative;
                    transform-style: preserve-3d;
                    transition: transform var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out);
                    will-change: transform;
                }
                .glare-effect {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    opacity: 0;
                    transition: opacity var(--dur-micro) var(--ease-out);
                    z-index: 5;
                }

                /* ── Entry Loader ── */
                #entry-loader-screen {
                    position: fixed;
                    inset: 0;
                    background: var(--bg-darkest);
                    z-index: 9999;
                    transition: opacity 200ms var(--ease-out);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                #entry-loader-bar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 4px;
                    background: linear-gradient(90deg, var(--accent-orange), var(--accent-yellow));
                    transform-origin: left;
                }

                /* ── Reveal Animation ── */
                .reveal {
                    opacity: 0;
                    transform: translateY(20px);
                    transition: opacity 400ms var(--ease-out), transform 400ms var(--ease-out);
                }
                .revealed {
                    opacity: 1;
                    transform: translateY(0);
                }

                /* ── Navigation ── */
                #main-nav {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    z-index: 100;
                    padding: 1.25rem 2rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    transition: background var(--dur-micro) var(--ease-out),
                                border-color var(--dur-micro) var(--ease-out),
                                box-shadow var(--dur-micro) var(--ease-out);
                    border-bottom: 1px solid transparent;
                }
                #main-nav.nav-scrolled {
                    background: rgba(23, 43, 54, 0.9);
                    backdrop-filter: blur(12px);
                    border-color: var(--border);
                    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
                }
                .nav-brand {
                    display: flex;
                    align-items: center;
                    gap: 0.625rem;
                    text-decoration: none;
                }
                .nav-logo-icon {
                    width: 28px;
                    height: 28px;
                }
                .nav-logo-text {
                    font-family: var(--font-display);
                    font-size: 1.35rem;
                    font-weight: 800;
                    letter-spacing: -0.02em;
                    background: linear-gradient(135deg, var(--accent-yellow), var(--accent-orange));
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .nav-links {
                    display: flex;
                    gap: 2rem;
                    list-style: none;
                }
                .nav-links a {
                    color: var(--text-muted);
                    text-decoration: none;
                    font-size: 0.9rem;
                    font-weight: 500;
                    transition: color var(--dur-micro) var(--ease-out);
                }
                .nav-links a:hover {
                    color: var(--accent-yellow);
                }
                .nav-cta {
                    padding: 0.5rem 1.25rem;
                    background: linear-gradient(135deg, var(--accent-orange), var(--accent-yellow));
                    color: var(--bg-darkest);
                    border: none;
                    border-radius: 8px;
                    font-family: var(--font-body);
                    font-size: 0.875rem;
                    font-weight: 700;
                    cursor: pointer;
                    text-decoration: none;
                    transition: transform var(--dur-micro) var(--ease-out),
                                box-shadow var(--dur-micro) var(--ease-out);
                }
                .nav-cta:hover {
                    transform: translateY(-1px);
                    box-shadow: 0 4px 15px rgba(255, 200, 1, 0.3);
                }

                /* ── Hero ── */
                .hero {
                    min-height: 100vh;
                    padding: 9rem 2rem 5rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    position: relative;
                }
                .hero::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background:
                        radial-gradient(circle at 50% 15%, rgba(17, 76, 90, 0.4) 0%, transparent 60%),
                        radial-gradient(circle at 80% 60%, rgba(255, 153, 50, 0.05) 0%, transparent 50%);
                    pointer-events: none;
                    z-index: 1;
                }
                .hero-eyebrow {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.375rem 1rem;
                    background: rgba(17, 76, 90, 0.4);
                    border: 1px solid var(--border);
                    border-radius: 100px;
                    font-family: var(--font-display);
                    font-size: 0.75rem;
                    font-weight: 600;
                    letter-spacing: 0.05em;
                    color: var(--accent-yellow);
                    margin-bottom: 1.75rem;
                    z-index: 2;
                }
                .hero-eyebrow-dot {
                    width: 6px;
                    height: 6px;
                    background: var(--accent-orange);
                    border-radius: 50%;
                    animation: pulse-dot 2s infinite;
                }
                @keyframes pulse-dot {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(0.85); }
                }
                .hero-headline {
                    font-family: var(--font-display);
                    font-size: clamp(2.5rem, 5.5vw, 4.5rem);
                    font-weight: 800;
                    line-height: 1.1;
                    letter-spacing: -0.02em;
                    max-width: 18ch;
                    margin: 0 auto 1.5rem;
                    z-index: 2;
                }
                .hero-headline .gradient-text {
                    background: linear-gradient(135deg, var(--accent-yellow) 20%, var(--accent-orange) 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                .hero-sub {
                    color: var(--text-muted);
                    font-size: clamp(1rem, 1.8vw, 1.15rem);
                    max-width: 52ch;
                    margin: 0 auto 2.5rem;
                    line-height: 1.7;
                    z-index: 2;
                }
                .hero-ctas {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 1rem;
                    justify-content: center;
                    margin-bottom: 4rem;
                    z-index: 2;
                }
                .btn-primary {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.875rem 2rem;
                    background: linear-gradient(135deg, var(--accent-orange), var(--accent-yellow));
                    color: var(--bg-darkest);
                    border: none;
                    border-radius: 10px;
                    font-family: var(--font-body);
                    font-size: 0.9375rem;
                    font-weight: 700;
                    cursor: pointer;
                    text-decoration: none;
                    transition: transform var(--dur-micro) var(--ease-out),
                                box-shadow var(--dur-micro) var(--ease-out);
                }
                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 25px rgba(255, 200, 1, 0.4);
                }
                .btn-secondary {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.875rem 2rem;
                    background: transparent;
                    color: var(--text-primary);
                    border: 1px solid var(--border);
                    border-radius: 10px;
                    font-family: var(--font-body);
                    font-size: 0.9375rem;
                    font-weight: 600;
                    cursor: pointer;
                    text-decoration: none;
                    transition: border-color var(--dur-micro) var(--ease-out),
                                background var(--dur-micro) var(--ease-out),
                                transform var(--dur-micro) var(--ease-out);
                }
                .btn-secondary:hover {
                    border-color: var(--accent-yellow);
                    background: rgba(255, 200, 1, 0.05);
                    transform: translateY(-1px);
                }
                .hero-stats {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0 3rem;
                    justify-content: center;
                    z-index: 2;
                }
                .hero-stat {
                    text-align: center;
                }
                .hero-stat-num-wrapper {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.4rem;
                }
                .hero-stat-icon {
                    width: 20px;
                    height: 20px;
                }
                .hero-stat-num {
                    display: block;
                    font-family: var(--font-display);
                    font-size: 2rem;
                    font-weight: 800;
                    color: var(--accent-yellow);
                }
                .hero-stat-label {
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    font-weight: 400;
                }
                .hero-divider {
                    width: 1px;
                    height: 40px;
                    background: var(--border);
                    align-self: center;
                }

                /* ── Section wrapper ── */
                .section {
                    padding: 6rem 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }
                .section-eyebrow {
                    font-family: var(--font-display);
                    font-size: 0.75rem;
                    font-weight: 700;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    color: var(--accent-orange);
                    margin-bottom: 1rem;
                }
                .section-title {
                    font-family: var(--font-display);
                    font-size: clamp(1.75rem, 3.5vw, 2.75rem);
                    font-weight: 800;
                    letter-spacing: -0.02em;
                    line-height: 1.15;
                    margin-bottom: 1rem;
                }
                .section-desc {
                    color: var(--text-muted);
                    max-width: 54ch;
                    line-height: 1.7;
                    margin-bottom: 3.5rem;
                }

                /* ── Bento Grid ── */
                .bento-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    grid-template-rows: auto auto;
                    gap: 1.25rem;
                    transition: all var(--dur-layout) var(--ease-inout);
                }
                .bento-cell {
                    background: var(--bg-card);
                    border: 1px solid var(--border);
                    border-radius: 16px;
                    padding: 2.25rem;
                    cursor: pointer;
                    transition:
                        border-color var(--dur-micro) var(--ease-out),
                        background var(--dur-micro) var(--ease-out),
                        transform var(--dur-micro) var(--ease-out),
                        box-shadow var(--dur-micro) var(--ease-out);
                    position: relative;
                    overflow: hidden;
                }
                .bento-cell::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(135deg, rgba(255, 200, 1, 0.03), transparent);
                    opacity: 0;
                    transition: opacity var(--dur-micro) var(--ease-out);
                }
                .bento-cell:hover,
                .bento-cell.bento-active {
                    border-color: var(--accent-yellow);
                    transform: translateY(-3px);
                    box-shadow: 0 10px 30px rgba(17, 76, 90, 0.3);
                }
                .bento-cell:hover::after,
                .bento-cell.bento-active::after {
                    opacity: 1;
                }
                .bento-cell-large {
                    grid-column: span 2;
                }
                .bento-icon-wrapper {
                    width: 44px;
                    height: 44px;
                    background: rgba(17, 76, 90, 0.5);
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 1.25rem;
                    border: 1px solid var(--border);
                    transform-style: preserve-3d;
                    transition: transform var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out);
                }
                .bento-cell:hover .bento-icon-wrapper {
                    transform: translateZ(20px) rotateX(10deg) rotateY(-10deg);
                    border-color: var(--accent-yellow);
                    box-shadow: -4px 4px 15px rgba(255, 200, 1, 0.2);
                }
                .bento-icon {
                    width: 24px;
                    height: 24px;
                }
                .spin-hover {
                    transition: transform 0.6s ease;
                }
                .bento-cell:hover .spin-hover {
                    transform: rotate(45deg);
                }
                .bento-label {
                    font-family: var(--font-display);
                    font-size: 0.7rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    color: var(--accent-yellow);
                    margin-bottom: 0.5rem;
                }
                .bento-headline {
                    font-family: var(--font-display);
                    font-size: 1.2rem;
                    font-weight: 700;
                    margin-bottom: 0.625rem;
                }
                .bento-body {
                    color: var(--text-muted);
                    font-size: 0.9rem;
                    line-height: 1.65;
                }

                /* ── Accordion List (Mobile Features) ── */
                .accordion-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .accordion-item {
                    background: var(--bg-card);
                    border: 1px solid var(--border);
                    border-radius: 12px;
                    overflow: hidden;
                    transition: border-color var(--dur-layout) var(--ease-inout);
                }
                .accordion-item.accordion-open {
                    border-color: var(--accent-yellow);
                }
                .accordion-trigger {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 1.25rem;
                    background: none;
                    border: none;
                    color: var(--text-primary);
                    font-family: var(--font-display);
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    text-align: left;
                    transition: color var(--dur-micro) var(--ease-out);
                }
                .accordion-trigger:hover {
                    color: var(--accent-yellow);
                }
                .accordion-trigger-left {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                .accordion-trigger-icon {
                    width: 22px;
                    height: 22px;
                }
                .accordion-arrow {
                    width: 16px;
                    height: 16px;
                    transition: transform var(--dur-micro) var(--ease-out);
                }
                .accordion-body {
                    max-height: 0;
                    overflow: hidden;
                    opacity: 0;
                    transition:
                        max-height var(--dur-layout) var(--ease-inout),
                        opacity var(--dur-layout) var(--ease-inout);
                    padding: 0 1.25rem;
                }
                .accordion-body-inner {
                    padding-bottom: 1.25rem;
                    color: var(--text-muted);
                    font-family: var(--font-body);
                    font-size: 0.9rem;
                    line-height: 1.7;
                }

                /* ── Pricing ── */
                .pricing-controls {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 1rem;
                    margin-bottom: 2.5rem;
                }
                .billing-toggle {
                    display: inline-flex;
                    background: var(--bg-card-depth);
                    border: 1px solid var(--border);
                    border-radius: 10px;
                    padding: 4px;
                    gap: 4px;
                    position: relative;
                }
                .billing-btn {
                    padding: 0.5rem 1.25rem;
                    background: none;
                    border: none;
                    border-radius: 8px;
                    font-family: var(--font-body);
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--text-muted);
                    cursor: pointer;
                    transition:
                        background var(--dur-micro) var(--ease-out),
                        color var(--dur-micro) var(--ease-out);
                    position: relative;
                }
                .billing-btn.billing-active {
                    background: linear-gradient(135deg, var(--accent-orange), var(--accent-yellow));
                    color: var(--bg-darkest);
                }
                #billing-badge {
                    position: absolute;
                    top: -8px;
                    right: -2px;
                    background: var(--accent-yellow);
                    color: var(--bg-darkest);
                    font-family: var(--font-display);
                    font-size: 0.6rem;
                    font-weight: 800;
                    padding: 1px 5px;
                    border-radius: 4px;
                }
                .currency-selector-wrapper {
                    position: relative;
                }
                .currency-select {
                    appearance: none;
                    background: var(--bg-card-depth);
                    border: 1px solid var(--border);
                    border-radius: 8px;
                    color: var(--text-primary);
                    font-family: var(--font-body);
                    font-size: 0.875rem;
                    font-weight: 600;
                    padding: 0.5rem 2.5rem 0.5rem 1rem;
                    cursor: pointer;
                    outline: none;
                    transition: border-color var(--dur-micro) var(--ease-out);
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M6 8L1 3h10z' fill='%23D9E8E2'/%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 0.75rem center;
                }
                .currency-select:hover, .currency-select:focus {
                    border-color: var(--accent-yellow);
                }
                .pricing-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1.5rem;
                }
                .pricing-card {
                    background: var(--bg-card);
                    border: 1px solid var(--border);
                    border-radius: 20px;
                    padding: 2.25rem;
                    position: relative;
                    overflow: hidden;
                    transition:
                        border-color var(--dur-micro) var(--ease-out),
                        transform var(--dur-micro) var(--ease-out),
                        box-shadow var(--dur-micro) var(--ease-out);
                }
                .pricing-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.2);
                }
                .pricing-card-featured {
                    border-color: var(--accent-yellow);
                    background: linear-gradient(160deg, rgba(17, 76, 90, 0.3), var(--bg-card) 60%);
                }
                .pricing-card-featured:hover {
                    box-shadow: 0 16px 40px rgba(255, 200, 1, 0.1);
                }
                .pricing-featured-badge {
                    position: absolute;
                    top: 1.25rem;
                    right: 1.25rem;
                    background: var(--accent-yellow);
                    color: var(--bg-darkest);
                    font-family: var(--font-display);
                    font-size: 0.65rem;
                    font-weight: 700;
                    letter-spacing: 0.05em;
                    padding: 3px 10px;
                    border-radius: 100px;
                    text-transform: uppercase;
                }
                .pricing-tier-label {
                    font-family: var(--font-display);
                    font-size: 0.8rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    color: var(--accent-orange);
                    margin-bottom: 0.75rem;
                }
                .pricing-price-row {
                    display: flex;
                    align-items: baseline;
                    gap: 0.25rem;
                    margin-bottom: 0.25rem;
                }
                .pricing-price {
                    font-family: var(--font-display);
                    font-size: 2.75rem;
                    font-weight: 800;
                    letter-spacing: -0.02em;
                }
                .pricing-period {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                    font-weight: 400;
                }
                .pricing-desc {
                    font-size: 0.875rem;
                    color: var(--text-muted);
                    margin-bottom: 1.75rem;
                    line-height: 1.5;
                }
                .pricing-divider {
                    height: 1px;
                    background: var(--border);
                    margin-bottom: 1.75rem;
                }
                .pricing-features {
                    list-style: none;
                    margin-bottom: 2rem;
                }
                .pricing-features li {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 0.9rem;
                    color: var(--text-muted);
                    padding: 0.5rem 0;
                }
                .check-bullet {
                    color: var(--accent-yellow);
                    font-weight: 800;
                    flex-shrink: 0;
                }
                .feature-x {
                    width: 14px;
                    height: 14px;
                    flex-shrink: 0;
                    opacity: 0.4;
                }
                .muted-feature {
                    opacity: 0.65;
                }
                .pricing-cta {
                    width: 100%;
                    padding: 0.875rem;
                    border-radius: 10px;
                    font-family: var(--font-body);
                    font-size: 0.9375rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition:
                        transform var(--dur-micro) var(--ease-out),
                        box-shadow var(--dur-micro) var(--ease-out),
                        background var(--dur-micro) var(--ease-out);
                }
                .pricing-cta-outline {
                    background: transparent;
                    border: 1px solid var(--border-light);
                    color: var(--text-primary);
                }
                .pricing-cta-outline:hover {
                    border-color: var(--accent-yellow);
                    background: rgba(255, 200, 1, 0.05);
                    transform: translateY(-1px);
                }
                .pricing-cta-solid {
                    background: linear-gradient(135deg, var(--accent-orange), var(--accent-yellow));
                    border: none;
                    color: var(--bg-darkest);
                }
                .pricing-cta-solid:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(255, 200, 1, 0.35);
                }

                /* ── Social Proof (Slider Carousel) ── */
                #testimonials {
                    max-width: none;
                    background: #F8F9FA;
                    width: 100%;
                    padding: 6rem 0;
                }
                #testimonials .section-eyebrow {
                    color: #122a90;
                    font-family: var(--font-body);
                    font-size: 0.8rem;
                    font-weight: 700;
                    letter-spacing: 0.08em;
                    margin-bottom: 0.75rem;
                }
                #testimonials .section-title {
                    color: #000F38;
                    font-family: var(--font-body);
                    font-size: clamp(2rem, 4vw, 2.75rem);
                    font-weight: 800;
                    letter-spacing: -0.01em;
                }
                .testimonials-slider-wrapper {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                    position: relative;
                    padding: 0 3.5rem;
                }
                .slider-window {
                    overflow: hidden;
                    width: 100%;
                }
                .testimonials-track {
                    display: flex;
                    transition: transform 380ms cubic-bezier(0.4, 0, 0.2, 1);
                    will-change: transform;
                }
                .testimonial-card-wrapper {
                    flex: 0 0 50%;
                    padding: 0.75rem;
                    box-sizing: border-box;
                }
                @media (max-width: 767px) {
                    .testimonial-card-wrapper {
                        flex: 0 0 100%;
                    }
                    .testimonials-slider-wrapper {
                        padding: 0 1.5rem;
                        gap: 1rem;
                    }
                }
                .slider-arrow {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: #122a90;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: background var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out), opacity var(--dur-micro) var(--ease-out);
                    flex-shrink: 0;
                    z-index: 10;
                }
                .slider-arrow:hover:not(:disabled) {
                    background: #1e3a8a;
                    transform: scale(1.08);
                }
                .slider-arrow:disabled {
                    opacity: 0.35;
                    cursor: not-allowed;
                }
                .slider-arrow img {
                    width: 20px;
                    height: 20px;
                    filter: brightness(0) invert(1);
                }
                .testimonial-card {
                    background: #ffffff;
                    border: none;
                    border-radius: 12px;
                    padding: 2.5rem;
                    min-height: 260px;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
                    text-align: left;
                }
                .testimonial-card-header {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                    margin-bottom: 1.5rem;
                }
                .testimonial-avatar-wrapper {
                    width: 65px;
                    height: 65px;
                    border-radius: 50%;
                    border: 3.5px solid #122a90;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    background: #e2e8f0;
                    flex-shrink: 0;
                }
                .testimonial-avatar-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .testimonial-author-meta {
                    display: flex;
                    flex-direction: column;
                    text-align: left;
                }
                .testimonial-author-name {
                    font-family: var(--font-body);
                    font-size: 1.05rem;
                    font-weight: 700;
                    color: #122a90;
                    margin-bottom: 0.15rem;
                }
                .testimonial-author-role {
                    font-family: var(--font-body);
                    font-size: 0.8rem;
                    color: #555555;
                }
                .testimonial-quote {
                    font-family: var(--font-body);
                    font-size: 0.95rem;
                    line-height: 1.6;
                    color: #555555;
                    font-style: normal;
                    text-align: left;
                }

                /* ── Logo Strip ── */
                .logo-strip {
                    border-top: 1px solid var(--border);
                    border-bottom: 1px solid var(--border);
                    padding: 2.25rem 0;
                    overflow: hidden;
                    position: relative;
                }
                .logo-strip-track {
                    display: flex;
                    gap: 5rem;
                    align-items: center;
                    animation: marquee 28s linear infinite;
                    width: max-content;
                }
                @keyframes marquee {
                    from { transform: translateX(0); }
                    to { transform: translateX(-50%); }
                }
                .logo-item {
                    font-family: var(--font-display);
                    font-size: 1.1rem;
                    font-weight: 800;
                    color: var(--border-light);
                    letter-spacing: 0.05em;
                    white-space: nowrap;
                    transition: color var(--dur-micro) var(--ease-out);
                }
                .logo-item:hover {
                    color: var(--text-muted);
                }

                /* ── CTA Section ── */
                .cta-section {
                    text-align: center;
                    padding: 6rem 2rem;
                    position: relative;
                }
                .cta-section::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle at 50% 50%, rgba(17, 76, 90, 0.25), transparent 70%);
                    pointer-events: none;
                }
                .cta-box {
                    max-width: 720px;
                    margin: 0 auto;
                    background: var(--bg-card);
                    border: 1px solid var(--border);
                    border-radius: 24px;
                    padding: 4.5rem 3rem;
                    position: relative;
                }

                /* ── Footer ── */
                footer {
                    border-top: 1px solid var(--border);
                    padding: 3rem 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: space-between;
                    align-items: center;
                    gap: 1.5rem;
                }
                .footer-brand {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .footer-logo-icon {
                    width: 24px;
                    height: 24px;
                }
                .footer-logo-text {
                    font-family: var(--font-display);
                    font-size: 1.15rem;
                    font-weight: 800;
                    color: var(--accent-yellow);
                }
                .footer-copy {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                }
                .footer-links {
                    display: flex;
                    gap: 1.5rem;
                    list-style: none;
                }
                .footer-links a {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                    text-decoration: none;
                    transition: color var(--dur-micro) var(--ease-out);
                }
                .footer-links a:hover {
                    color: var(--accent-yellow);
                }

                /* ── Breakpoints ── */
                @media (max-width: 1024px) {
                    .pricing-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                    .pricing-grid > :last-child {
                        grid-column: span 2;
                    }
                    .testimonials-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                    .bento-grid {
                        grid-template-columns: 1fr 1fr;
                    }
                    .bento-cell-large {
                        grid-column: span 2;
                    }
                }
                @media (max-width: 767px) {
                    #main-nav {
                        padding: 1rem 1.25rem;
                    }
                    .nav-links {
                        display: none;
                    }
                    .hero {
                        padding: 7rem 1.25rem 4rem;
                    }
                    .hero-stats {
                        gap: 0 1.5rem;
                    }
                    .hero-divider {
                        height: 30px;
                    }
                    .section {
                        padding: 4rem 1.25rem;
                    }
                    .pricing-controls {
                        flex-direction: column;
                        align-items: flex-start;
                    }
                    .pricing-grid {
                        grid-template-columns: 1fr;
                    }
                    .pricing-grid > :last-child {
                        grid-column: span 1;
                    }
                    .testimonials-grid {
                        grid-template-columns: 1fr;
                    }
                    .bento-grid {
                        display: none;
                    }
                    .cta-box {
                        padding: 2.5rem 1.5rem;
                    }
                    footer {
                        flex-direction: column;
                        text-align: center;
                    }
                    .footer-links {
                        justify-content: center;
                    }
                }
                @media (min-width: 768px) {
                    .accordion-list {
                        display: none;
                    }
                }

                /* ── a11y focus ── */
                :focus-visible {
                    outline: 2px solid var(--accent-yellow);
                    outline-offset: 3px;
                }

                /* ── Scrollbars ── */
                ::-webkit-scrollbar {
                    width: 6px;
                }
                ::-webkit-scrollbar-track {
                    background: var(--bg-darkest);
                }
                ::-webkit-scrollbar-thumb {
                    background: var(--bg-dark);
                    border-radius: 3px;
                }
            `}</style>

            {/* Entry Animation Loader */}
            <Loader />

            {/* Navbar Header */}
            <Navbar />

            {/* Layout Main */}
            <main>
                {/* Hero Section */}
                <Hero />

                {/* Customers Scrolling Strip */}
                <LogoStrip />

                {/* Bento to Accordion Features */}
                <Features activeFeatureRef={activeFeatureRef} />

                {/* Performance-Isolated Pricing Table */}
                <Pricing
                    billingRef={billingRef}
                    currencyRef={currencyRef}
                    updatePriceNodes={updatePriceNodes}
                />

                {/* Testimonial Section */}
                <Testimonials />

                {/* Call-to-action Section */}
                <CTA />
            </main>

            {/* Brand Footer */}
            <Footer />
        </>
    );
}
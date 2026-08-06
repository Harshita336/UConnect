// ============================================================
// LandingPage.jsx — Main landing page component for UConnect
// This file builds the entire landing page using React.
// It is divided into sections: Navbar, Hero, Trusted By,
// Why UConnect, Platform Benefits, Platform Preview,
// Why Invest, Pricing, Testimonials, CTA, and Footer.
// ============================================================

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // For navigating to other pages (e.g. /login)
import './LandingPage.css'; // All the styles for this page

// -------------------------------------------------------
// DATA ARRAYS — These hold the content for each section.
// Keeping data separate from JSX makes it easy to update.
// -------------------------------------------------------

// List of universities shown in the "Trusted By" scrolling marquee
const universities = [
  { name: 'Harvard University', letter: 'H', color: '#c5303c' },
  { name: 'Cambridge University', letter: 'C', color: '#10b981' },
  { name: 'Yale University', letter: 'Y', color: '#3b82f6' },
  { name: 'Princeton University', letter: 'P', color: '#e63946' },
  { name: 'Columbia University', letter: 'C', color: '#8b5cf6' },
  { name: 'Stanford University', letter: 'S', color: '#f59e0b' },
  { name: 'MIT', letter: 'M', color: '#1a2332' },
  { name: 'Oxford University', letter: 'O', color: '#14b8a6' },
];

// Cards for the "Why UConnect" section — 4 feature highlights
const whyCards = [
  {
    icon: 'fa-users',         // FontAwesome icon class
    iconClass: 'community',   // CSS class for background color
    title: 'Community Learning',
    desc: 'Students ask questions and share knowledge across departments, building a vibrant peer-learning ecosystem.',
    linkColor: 'blue',        // Color of the "Learn more" link
  },
  {
    icon: 'fa-th-large',
    iconClass: 'classroom',
    title: 'Classroom Management',
    desc: 'Teachers manage assignments, lectures, and announcements from one organized, intuitive dashboard.',
    linkColor: 'blue',
  },
  {
    icon: 'fa-shield-alt',
    iconClass: 'secure',
    title: 'Secure University Network',
    desc: 'Only verified students and faculty can access the system, ensuring a trusted academic environment.',
    linkColor: 'red',
  },
  {
    icon: 'fa-handshake',
    iconClass: 'collab',
    title: 'Collaborative Learning',
    desc: 'Students and teachers interact seamlessly in one connected academic environment built for growth.',
    linkColor: 'green',
  },
];

// Cards for the "Platform Benefits" section — 6 feature cards in a grid
const benefitCards = [
  {
    tag: 'Community',           // Small label shown at the top of the card
    tagClass: 'community',      // CSS class for the label color
    tagIcon: 'fa-question-circle',
    title: 'Student Q&A Discussions',
    desc: 'A community where students post questions and get answers from peers and seniors across all departments.',
  },
  {
    tag: 'Resources',
    tagClass: 'resources',
    tagIcon: 'fa-cloud-upload-alt',
    title: 'Assignment & Resource Sharing',
    desc: 'Upload and access notes, assignments, and lecture materials with ease, organized by course.',
  },
  {
    tag: 'Classroom',
    tagClass: 'classroom',
    tagIcon: 'fa-chalkboard',
    title: 'Lecture Materials & Notes',
    desc: 'Faculty can publish structured lecture notes and course materials directly to enrolled students.',
  },
  {
    tag: 'Discussion',
    tagClass: 'discussion',
    tagIcon: 'fa-comments',
    title: 'Discussion Threads for Courses',
    desc: 'Topic-based academic discussions tied to each course, enabling focused and organized conversations.',
  },
  {
    tag: 'Communication',
    tagClass: 'communication',
    tagIcon: 'fa-satellite-dish',
    title: 'Faculty & Student Communication',
    desc: 'Built-in messaging and announcement tools keep everyone connected and informed in real time.',
  },
  {
    tag: 'Network',
    tagClass: 'network',
    tagIcon: 'fa-project-diagram',
    title: 'Cross-Department Collaboration',
    desc: 'Students from different faculties collaborate on shared interests, projects, and academic goals.',
  },
];

// Cards for the "Why Invest" section — 4 cards with stat badges
const investCards = [
  {
    icon: 'fa-chart-line',
    iconClass: 'trend',
    stat: '+68%',              // Stat badge shown in top-right of card
    statClass: 'green',
    title: 'Improves Student Engagement',
    desc: 'Drive higher participation rates with interactive discussions, peer learning, and real-time collaboration tools.',
    label: 'Engagement increase', // Bottom label text
    labelClass: 'green',
  },
  {
    icon: 'fa-building',
    iconClass: 'central',
    stat: '1',
    statClass: 'blue',
    title: 'Centralized Digital Campus',
    desc: 'Replace scattered tools with a single unified platform — less friction, more focus on learning.',
    label: 'Unified platform',
    labelClass: 'blue',
  },
  {
    icon: 'fa-users',
    iconClass: 'collab',
    stat: '3×',
    statClass: 'red',
    title: 'Better Collaboration',
    desc: 'Foster meaningful connections between students and faculty through structured communication spaces.',
    label: 'Faster communication',
    labelClass: 'red',
  },
  {
    icon: 'fa-layer-group',
    iconClass: 'tools',
    stat: '6+',
    statClass: 'teal',
    title: 'Reduces Tool Reliance',
    desc: 'Eliminate the cost and complexity of managing multiple platforms — UConnect covers everything.',
    label: 'Tools replaced',
    labelClass: 'teal',
  },
];

// Pricing plans — 3 tiers with prices in Indian Rupees (₹)
const pricingPlans = [
  {
    tier: 'Starter',
    tierClass: 'starter',
    price: '24,999',           // Price displayed (₹ symbol added in JSX)
    subtitle: 'Best for small universities',
    featured: false,           // If true, card gets a red border + "Most Popular" badge
    checkColor: 'blue',        // Color of the checkmark icons
    features: [
      'Student community portal',
      'Basic classroom management',
      'Up to 2,000 users',
      'Email support',
      'Core analytics',
    ],
  },
  {
    tier: 'Professional',
    tierClass: 'professional',
    price: '49,999',
    subtitle: 'Best for growing universities',
    featured: true,            // This is the highlighted/recommended plan
    checkColor: 'red',
    features: [
      'Everything in Starter',
      'Advanced classroom tools',
      'Analytics dashboard',
      'Up to 10,000 users',
      'Priority support',
    ],
  },
  {
    tier: 'Enterprise',
    tierClass: 'enterprise',
    price: 'Custom',
    subtitle: 'Best for large universities',
    featured: false,
    checkColor: 'gray',
    isCustom: true,            // Flag to show "Custom Pricing" instead of a number
    features: [
      'Unlimited users',
      'Full analytics suite',
      'Advanced integrations',
      'Dedicated support team',
      'Custom deployment',
    ],
  },
];

// Testimonials — 3 quote cards from users
const testimonials = [
  {
    quote:
      '"UConnect transformed how our faculty interacts with students. The classroom management and discussion portal have dramatically improved academic engagement across all departments."',
    name: 'Dr. Sarah Mitchell',
    role: 'Dean of Students',
    roleColor: 'blue',         // Color for the role text
    uni: 'Oxford University',
  },
  {
    quote:
      '"The Q&A community is incredible. I got answers to my programming questions from seniors within minutes. It feels like Reddit but built for my actual university coursework."',
    name: 'Alex Thompson',
    role: 'Computer Science Student',
    roleColor: 'blue',
    uni: 'MIT',
  },
  {
    quote:
      '"Finally, one platform for everything! Assignments, class notes, professor communications, and study groups — all in one beautiful interface. I can\'t imagine campus life without it."',
    name: 'Priya Sharma',
    role: 'Final Year Engineering Student',
    roleColor: 'red',
    uni: 'Stanford University',
  },
];

// ============================================================
// MAIN COMPONENT — LandingPage
// ============================================================
function LandingPage() {
  // useNavigate lets us redirect to other routes (like /login)
  const navigate = useNavigate();

  // ----------------------------------------------------------
  // SCROLL-REVEAL EFFECT
  // This watches elements with class "lp-reveal" and adds the
  // "visible" class when they scroll into view, triggering a
  // fade-in + slide-up animation defined in CSS.
  // ----------------------------------------------------------
  useEffect(() => {
    const reveals = document.querySelectorAll('.lp-reveal');
    if (!reveals.length) return;

    // IntersectionObserver fires when elements enter the viewport
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible'); // Trigger the animation
            io.unobserve(e.target);            // Stop watching once animated
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    // Start observing all reveal elements
    reveals.forEach((el) => io.observe(el));

    // Cleanup: stop observing when component unmounts
    return () => io.disconnect();
  }, []);

  // ----------------------------------------------------------
  // JSX — The actual page layout
  // ----------------------------------------------------------
  return (
    <div className="landing-page">

      {/* ========== NAVBAR ========== */}
      {/* Fixed at the top of the page. Contains logo, nav links, and CTA button. */}
      <nav className="lp-navbar">
        {/* Logo — graduation cap icon + "UConnect" text */}
        <a href="#" className="lp-logo">
          <div className="lp-logo-icon">
            <i className="fas fa-graduation-cap"></i>
          </div>
          <span className="lp-logo-text">UConnect</span>
        </a>

        {/* Navigation links — each links to a section on this page */}
        <ul className="lp-nav-links">
          <li><a href="#home">Home</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#why">Why UConnect</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#community">Community</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        {/* CTA button — navigates to login page */}
        <a
          className="lp-nav-cta"
          href="#"
          onClick={(e) => { e.preventDefault(); navigate('/login'); }}
        >
          Request University Access
        </a>
      </nav>

      {/* ========== HERO SECTION ========== */}
      {/* The big intro section at the top with heading, description, and CTA buttons */}
      <section className="lp-hero" id="home">
        <div className="lp-hero-content">
          {/* Left side — text content */}
          <div className="lp-hero-left">
            {/* Small badge above the heading */}
            <div className="lp-badge">University-Exclusive Platform</div>

            {/* Main heading */}
            <h1 className="lp-hero-heading">
              The Digital Hub{' '}
              <span className="highlight">for<br />Your University</span>
            </h1>

            {/* Description text */}
            <p className="lp-hero-desc">
              UConnect connects classrooms, discussions, and academic
              collaboration in one unified platform built exclusively for
              universities.
            </p>

            {/* Two CTA buttons */}
            <div className="lp-hero-buttons">
              <button
                className="lp-btn-primary"
                onClick={() => navigate('/login')}
              >
                Get Started <span>→</span>
              </button>

              <button className="lp-btn-secondary">
                <span className="lp-play-icon">
                  <i className="fas fa-play"></i>
                </span>
                Watch Demo
              </button>
            </div>
          </div>

          {/* Right side — Dashboard mockup with floating stat cards */}
          <div className="lp-hero-right">
            {/* Floating card: Students count */}
            <div className="lp-float-card lp-float-students">
              <div className="lp-float-icon" style={{ background: '#1a2332' }}>
                <i className="fas fa-user-graduate"></i>
              </div>
              <div>
                <div className="lp-float-number">12,400+ Students</div>
                <div className="lp-float-label">Active this week</div>
              </div>
            </div>

            {/* Floating card: Classrooms count */}
            <div className="lp-float-card lp-float-classrooms">
              <div className="lp-float-icon" style={{ background: '#3b82f6' }}>
                <i className="fas fa-chalkboard-teacher"></i>
              </div>
              <div>
                <div className="lp-float-number">340 Classrooms</div>
                <div className="lp-float-label">Currently live</div>
              </div>
            </div>

            {/* Dashboard mockup — a fake dashboard UI built with CSS */}
            <div className="lp-dashboard-mockup">
              {/* Browser-like dots at the top (red, yellow, green) */}
              <div className="lp-dashboard-header">
                <span className="lp-dash-dot red"></span>
                <span className="lp-dash-dot yellow"></span>
                <span className="lp-dash-dot green"></span>
              </div>
              {/* Placeholder lines and cards to look like a dashboard */}
              <div className="lp-dashboard-body">
                <div className="lp-dash-line w80"></div>
                <div className="lp-dash-line w60"></div>
                <div className="lp-dash-line w70"></div>
                <div className="lp-dash-line w40"></div>
                <div className="lp-dash-cards">
                  <div className="lp-dash-card blue"></div>
                  <div className="lp-dash-card orange"></div>
                  <div className="lp-dash-card green"></div>
                </div>
                <div className="lp-dash-line w50"></div>
                <div className="lp-dash-line w80"></div>
              </div>
              <div className="lp-dashboard-label">UConnect Dashboard</div>
            </div>

            {/* Floating card: Discussions count */}
            <div className="lp-float-card lp-float-discussions">
              <div className="lp-float-icon" style={{ background: '#e63946' }}>
                <i className="fas fa-comments"></i>
              </div>
              <div>
                <div className="lp-float-number">58K Discussions</div>
                <div className="lp-float-label">Answered by peers</div>
              </div>
            </div>

            {/* Floating card: Universities count */}
            <div className="lp-float-card lp-float-universities">
              <div className="lp-float-icon" style={{ background: '#10b981' }}>
                <i className="fas fa-university"></i>
              </div>
              <div>
                <div className="lp-float-number">95 Universities</div>
                <div className="lp-float-label">On the platform</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats bar at the bottom of the hero — shows key numbers */}
        <div className="lp-stats-bar">
          <div className="lp-stat-item">
            <div className="lp-stat-number">95+</div>
            <div className="lp-stat-label">Universities</div>
          </div>
          <div className="lp-stat-item">
            <div className="lp-stat-number">500K+</div>
            <div className="lp-stat-label">Students</div>
          </div>
          <div className="lp-stat-item">
            <div className="lp-stat-number">99.9%</div>
            <div className="lp-stat-label">Uptime</div>
          </div>
        </div>
      </section>

      {/* ========== TRUSTED BY SECTION ========== */}
      {/* Scrolling marquee of university logos/badges */}
      <section className="lp-trusted">
        <div className="lp-trusted-title">
          Trusted by Universities and Student Communities Worldwide
        </div>
        {/* The marquee auto-scrolls horizontally using CSS animation */}
        <div className="lp-marquee-wrap">
          <div className="lp-marquee-track">
            {/* We duplicate the array to create a seamless infinite scroll */}
            {[...universities, ...universities].map((u, i) => (
              <div className="lp-uni-badge" key={i}>
                {/* Colored circle with the university's first letter */}
                <div className="lp-uni-dot" style={{ background: u.color }}>
                  {u.letter}
                </div>
                <span className="lp-uni-name">{u.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== WHY UCONNECT SECTION ========== */}
      {/* 4 feature cards explaining why universities choose UConnect */}
      {/* lp-reveal class triggers fade-in animation on scroll */}
      <section className="lp-section lp-reveal" id="why">
        <div className="lp-section-badge red">WHY UCONNECT</div>
        <h2 className="lp-section-heading">Why Universities Choose UConnect</h2>
        <p className="lp-section-desc">
          One platform that powers every aspect of university life — from
          classroom management to peer learning.
        </p>

        {/* Grid of 4 cards — each rendered from the whyCards array */}
        <div className="lp-why-grid">
          {whyCards.map((card, i) => (
            <div className="lp-why-card" key={i}>
              {/* Icon with colored background */}
              <div className={`lp-why-icon ${card.iconClass}`}>
                <i className={`fas ${card.icon}`}></i>
              </div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
              {/* "Learn more" link with a small dot */}
              <a href="#" className={`lp-learn-more ${card.linkColor}`}>
                <span className={`lp-learn-dot ${card.linkColor}`}></span>
                Learn more →
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ========== PLATFORM BENEFITS SECTION ========== */}
      {/* 6 feature cards in a 3×2 grid showing platform capabilities */}
      <section className="lp-benefits-section lp-reveal" id="features">
        <div className="lp-benefits-inner">
          <div className="lp-section-badge blue">PLATFORM BENEFITS</div>
          <h2 className="lp-section-heading">Built for the Modern University</h2>
          <p className="lp-section-desc">
            Every tool your university needs to elevate academic engagement and
            student success.
          </p>

          {/* Grid of 6 benefit cards */}
          <div className="lp-benefits-grid">
            {benefitCards.map((card, i) => (
              <div className="lp-benefit-card" key={i}>
                {/* Tag label at the top (e.g. "Community", "Resources") */}
                <div className={`lp-benefit-tag ${card.tagClass}`}>
                  <i className={`fas ${card.tagIcon} lp-benefit-tag-icon`}></i>
                  {card.tag}
                </div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== PLATFORM PREVIEW SECTION ========== */}
      {/* A browser mockup showing what the UConnect dashboard looks like */}
      <section className="lp-preview-section lp-reveal">
        <div className="lp-preview-inner">
          <div className="lp-section-badge green">PLATFORM PREVIEW</div>
          <h2 className="lp-section-heading lp-preview-heading">
            Everything Your University Needs{' '}
            <span className="highlight">in One Platform</span>
          </h2>
          <p className="lp-section-desc">
            A unified digital campus experience built for modern academic life.
          </p>

          {/* Fake browser window */}
          <div className="lp-browser-mockup">
            {/* Browser top bar with dots, URL, and action buttons */}
            <div className="lp-browser-bar">
              <div className="lp-browser-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="lp-browser-url">
                <i className="fas fa-search" style={{ marginRight: 6, fontSize: 10, opacity: 0.5 }}></i>
                app.uconnect.edu
              </div>
              <div className="lp-browser-actions">
                <div className="lp-browser-action-dot">
                  <i className="fas fa-bell"></i>
                </div>
                <div className="lp-browser-action-dot" style={{ background: '#e63946', color: 'white' }}>
                  A
                </div>
              </div>
            </div>

            {/* Dashboard content inside the browser */}
            <div className="lp-preview-app">
              {/* Left sidebar with navigation */}
              <div className="lp-preview-sidebar">
                <div className="lp-preview-sidebar-logo">UConnect</div>
                <div className="lp-preview-nav-items">
                  <div className="lp-preview-nav-item active">
                    <i className="fas fa-chart-line"></i> Dashboard
                    <span style={{ marginLeft: 'auto', fontSize: 10, opacity: 0.5 }}>›</span>
                  </div>
                  <div className="lp-preview-nav-item">
                    <i className="fas fa-chalkboard"></i> Classrooms
                  </div>
                  <div className="lp-preview-nav-item">
                    <i className="fas fa-comments"></i> Community
                  </div>
                </div>
              </div>

              {/* Main content area with welcome message and stat cards */}
              <div className="lp-preview-main">
                <div className="lp-preview-welcome">
                  <h3>Welcome back, Alex 👋</h3>
                  <p>Here's what's happening on campus today.</p>
                </div>
                {/* 3 stat cards showing courses, discussions, tasks */}
                <div className="lp-preview-stats">
                  <div className="lp-preview-stat-card blue-light">
                    <i className="fas fa-chalkboard-teacher"></i>
                    <div>
                      <div className="lp-preview-stat-num">8</div>
                      <div className="lp-preview-stat-label">Active Courses</div>
                    </div>
                  </div>
                  <div className="lp-preview-stat-card red-light">
                    <i className="fas fa-comment-dots"></i>
                    <div>
                      <div className="lp-preview-stat-num">42</div>
                      <div className="lp-preview-stat-label">Open Discussions</div>
                    </div>
                  </div>
                  <div className="lp-preview-stat-card green-light">
                    <i className="fas fa-tasks"></i>
                    <div>
                      <div className="lp-preview-stat-num">5</div>
                      <div className="lp-preview-stat-label">Pending Tasks</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== WHY INVEST SECTION ========== */}
      {/* 4 cards showing ROI / value propositions with stat badges */}
      <section className="lp-invest-section">
        <div className="lp-invest-inner lp-reveal">
          <div className="lp-section-badge blue">WHY INVEST</div>
          <h2 className="lp-section-heading lp-invest-heading">
            Why Universities Invest in{' '}
            <span className="highlight">UConnect</span>
          </h2>
          <p className="lp-section-desc">
            Proven results that transform campus engagement and academic outcomes.
          </p>

          {/* Grid of 4 invest cards */}
          <div className="lp-invest-grid">
            {investCards.map((card, i) => (
              <div className="lp-invest-card" key={i}>
                {/* Top row: icon on left, stat badge on right */}
                <div className="lp-invest-icon-row">
                  <div className={`lp-invest-icon ${card.iconClass}`}>
                    <i className={`fas ${card.icon}`}></i>
                  </div>
                  <span className={`lp-invest-stat-badge ${card.statClass}`}>
                    {card.stat}
                  </span>
                </div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
                {/* Colored label at the bottom */}
                <span className={`lp-invest-label ${card.labelClass}`}>
                  {card.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== PRICING SECTION ========== */}
      {/* 3 pricing cards: Starter, Professional (featured), Enterprise */}
      {/* All prices are shown in Indian Rupees (₹) */}
      <section className="lp-pricing-section lp-reveal" id="pricing">
        <div className="lp-pricing-inner">
          <div className="lp-section-badge green">PRICING</div>
          <h2 className="lp-section-heading">UConnect Management Plans</h2>
          <p className="lp-section-desc">
            Flexible pricing for universities of all sizes.
          </p>

          {/* 3-column pricing grid */}
          <div className="lp-pricing-grid">
            {pricingPlans.map((plan, i) => (
              <div
                className={`lp-price-card ${plan.featured ? 'featured' : ''}`}
                key={i}
              >
                {/* "Most Popular" badge — only shown on the featured plan */}
                {plan.featured && (
                  <div className="lp-price-popular">
                    <i className="fas fa-star"></i> Most Popular
                  </div>
                )}

                {/* Tier label (Starter / Professional / Enterprise) */}
                <div className={`lp-price-tier ${plan.tierClass}`}>
                  {plan.tier}
                </div>

                {/* Price amount — shows "Custom Pricing" or "₹XX,XXX / month" */}
                <div className="lp-price-amount">
                  {plan.isCustom ? (
                    <>
                      <span className="lp-price-value">Custom</span>
                      <span className="lp-price-period">Pricing</span>
                    </>
                  ) : (
                    <>
                      <span className="lp-price-currency">₹</span>
                      <span className="lp-price-value">{plan.price}</span>
                      <span className="lp-price-period">/ month</span>
                    </>
                  )}
                </div>
                <div className="lp-price-subtitle">{plan.subtitle}</div>

                {/* Feature checklist */}
                <ul className="lp-price-features">
                  {plan.features.map((f, j) => (
                    <li key={j}>
                      <i className={`fas fa-check-circle lp-check ${plan.checkColor}`}></i>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA button — primary (red) for featured, outline for others */}
                <button
                  className={`lp-price-btn ${plan.featured ? 'primary' : 'outline'}`}
                  onClick={() => navigate('/login')}
                >
                  {plan.isCustom ? 'Contact Sales' : 'Get Started'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== TESTIMONIALS SECTION ========== */}
      {/* 3 quote cards from university users */}
      <section className="lp-testimonials-section">
        <div className="lp-testimonials-inner lp-reveal">
          <div className="lp-section-badge blue">TESTIMONIALS</div>
          <h2 className="lp-section-heading lp-testimonials-heading">
            What Universities Say{' '}
            <span className="highlight">About UConnect</span>
          </h2>

          {/* 3-column testimonial grid */}
          <div className="lp-testimonials-grid">
            {testimonials.map((t, i) => (
              <div className="lp-testimonial-card" key={i}>
                {/* Top row: 5 stars + quote icon */}
                <div className="lp-testimonial-top">
                  <div className="lp-stars">
                    {[...Array(5)].map((_, s) => (
                      <i className="fas fa-star" key={s}></i>
                    ))}
                  </div>
                  <div className="lp-quote-icon">❝</div>
                </div>

                {/* The actual quote text */}
                <blockquote>{t.quote}</blockquote>

                {/* Divider line */}
                <div className="lp-testimonial-divider"></div>

                {/* Author info: avatar, name, role, university */}
                <div className="lp-testimonial-author">
                  <div className="lp-author-avatar">
                    <i className="fas fa-user"></i>
                  </div>
                  <div>
                    <div className="lp-author-name">{t.name}</div>
                    <div className={`lp-author-role ${t.roleColor}`}>
                      {t.role}
                    </div>
                    <div className="lp-author-uni">{t.uni}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========== CTA (CALL TO ACTION) SECTION ========== */}
      {/* Final push to get users to sign up */}
      <section className="lp-cta-section lp-reveal" id="contact">
        <div className="lp-cta-inner">
          {/* Icon at the top */}
          <div className="lp-cta-icon">
            <i className="fas fa-graduation-cap"></i>
          </div>

          {/* Heading */}
          <h2 className="lp-cta-heading">
            Transform Your University's{' '}
            <span className="highlight">Digital Experience</span>
          </h2>

          {/* Description */}
          <p className="lp-cta-desc">
            Join 95+ universities already using UConnect to build thriving
            academic communities and transform how students and faculty
            collaborate.
          </p>

          {/* Two CTA buttons */}
          <div className="lp-cta-buttons">
            <button
              className="lp-btn-primary"
              onClick={() => navigate('/login')}
            >
              Request Demo <span>→</span>
            </button>
            <button
              className="lp-btn-secondary"
              onClick={() => navigate('/login')}
            >
              Request University Access
            </button>
          </div>

          {/* Trust badges — small icons with text */}
          <div className="lp-cta-trust">
            <div className="lp-cta-trust-item">
              <i className="fas fa-lock" style={{ color: '#f59e0b' }}></i>
              Secure &amp; Encrypted
            </div>
            <div className="lp-cta-trust-item">
              <i className="fas fa-check-square" style={{ color: '#10b981' }}></i>
              University Verified
            </div>
            <div className="lp-cta-trust-item">
              <i className="fas fa-rocket" style={{ color: '#e63946' }}></i>
              30-Day Free Trial
            </div>
          </div>
        </div>
      </section>

      {/* ========== FOOTER ========== */}
      {/* Dark navy footer with logo, links, and social icons */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          {/* Top part: 4-column grid (brand + 3 link columns) */}
          <div className="lp-footer-top">
            {/* Brand column — logo, description, social icons */}
            <div className="lp-footer-brand">
              <div className="lp-footer-logo">
                <div className="lp-logo-icon">
                  <i className="fas fa-graduation-cap"></i>
                </div>
                UConnect
              </div>
              <p>
                The unified digital campus platform built exclusively for
                universities and academic communities.
              </p>
              {/* Social media icons */}
              <div className="lp-footer-socials">
                <a href="#"><i className="fab fa-twitter"></i></a>
                <a href="#"><i className="fab fa-linkedin-in"></i></a>
                <a href="#"><i className="fab fa-github"></i></a>
                <a href="#"><i className="fab fa-instagram"></i></a>
              </div>
            </div>

            {/* Product links column */}
            <div className="lp-footer-col">
              <h4>Product</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#">Integrations</a></li>
                <li><a href="#">Changelog</a></li>
              </ul>
            </div>

            {/* Resources links column */}
            <div className="lp-footer-col">
              <h4>Resources</h4>
              <ul>
                <li><a href="#">Documentation</a></li>
                <li><a href="#">API Reference</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Status</a></li>
              </ul>
            </div>

            {/* Company links column */}
            <div className="lp-footer-col">
              <h4>Company</h4>
              <ul>
                <li><a href="#">About</a></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#">Partners</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom bar — copyright + legal links */}
          <div className="lp-footer-bottom">
            <span>© 2026 UConnect. All rights reserved.</span>
            <div className="lp-footer-bottom-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

// Export the component so it can be used in App.jsx
export default LandingPage;

import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { calculateAnnualIncomeTax } from '../utils/taxEngine.js';
import { formatINR } from '../utils/formatters.js';

const FAQ_ITEMS = [
  {
    q: 'Who is eligible for Section 44ADA 50% presumptive tax?',
    a: 'Indian resident freelancers in specified professions (software engineering, design, consulting, technical/legal/medical) with gross annual receipts up to ₹75 Lakhs (if cash receipts are ≤ 5%).',
  },
  {
    q: 'Do I need to charge 18% GST to US/EU clients?',
    a: 'No. Services exported outside India qualify as Zero-Rated Supplies (0% GST). TaxPulse Pro automatically detects client country and applies 0% Export GST or 18% Domestic GST.',
  },
  {
    q: 'How does the dynamic UPI QR code work?',
    a: 'Add your UPI ID in Settings & Bank. Every domestic invoice automatically generates an instant scannable UPI QR code for GPay, PhonePe, or Paytm with zero gateway fees.',
  },
  {
    q: 'Can I export my invoices and expenses for my Chartered Accountant?',
    a: 'Yes! One click on "Export Report (CSV)" downloads a clean audit-ready spreadsheet with all invoices, INR conversions, GST totals, and categorized expenses.',
  },
];

export default function LandingPage({ onOpenAuth, onGoToDashboard }) {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [annualIncome, setAnnualIncome] = useState(2400000);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  const sim = useMemo(() => {
    const regular = calculateAnnualIncomeTax(annualIncome);
    const presumptive = annualIncome * 0.5;
    const tax44ADA = calculateAnnualIncomeTax(presumptive);
    const savings = Math.max(0, regular.totalTaxLiability - tax44ADA.totalTaxLiability);
    const pctSaved =
      regular.totalTaxLiability > 0
        ? Math.round((savings / regular.totalTaxLiability) * 100)
        : 0;
    const regRate = annualIncome > 0 ? ((regular.totalTaxLiability / annualIncome) * 100).toFixed(1) : '0.0';
    const adaRate = annualIncome > 0 ? ((tax44ADA.totalTaxLiability / annualIncome) * 100).toFixed(1) : '0.0';

    return { regular, presumptive, tax44ADA, savings, pctSaved, regRate, adaRate };
  }, [annualIncome]);

  return (
    <div id="landingScreen" className="landing-screen">
      {/* STICKY GLASS HEADER */}
      <header className="landing-header">
        <div className="landing-container landing-nav-inner">
          <a href="#" className="landing-brand">
            <span className="landing-brand-icon">⚡</span>
            <span className="landing-brand-text">
              TaxPulse <span className="badge-pro">PRO</span>
            </span>
          </a>

          <nav className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#calculator">Tax Simulator</a>
            <a href="#comparison">Compare</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="landing-nav-actions">
            <div className="live-ticker-chip">
              <span className="pulse-dot"></span>
              <span>USD $1 = ₹95.20</span>
            </div>

            {isAuthenticated ? (
              <button className="btn-gradient-sm" onClick={onGoToDashboard}>
                Go to Dashboard →
              </button>
            ) : (
              <>
                <button className="btn-ghost-sm" onClick={() => onOpenAuth('login')}>
                  Sign In
                </button>
                <button className="btn-gradient-sm" onClick={() => onOpenAuth('signup')}>
                  Get Started Free →
                </button>
              </>
            )}

            <button
              className="landing-mobile-toggle"
              aria-label="Toggle navigation"
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="landing-mobile-menu open" style={{ display: 'flex' }}>
          <a href="#features" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Features
          </a>
          <a href="#calculator" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Tax Simulator
          </a>
          <a href="#comparison" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Compare
          </a>
          <a href="#pricing" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            Pricing
          </a>
          <a href="#faq" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
            FAQ
          </a>
          <div className="mobile-menu-actions">
            {!isAuthenticated && (
              <button
                className="btn-ghost btn-block"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
              >
                Sign In
              </button>
            )}
            <button
              className="btn-gradient btn-block"
              onClick={() => {
                setMobileMenuOpen(false);
                isAuthenticated ? onGoToDashboard() : onOpenAuth('signup');
              }}
            >
              {isAuthenticated ? 'Go to Dashboard →' : 'Get Started Free →'}
            </button>
          </div>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="landing-hero">
        <div className="landing-hero-bg">
          <div className="hero-glow glow-1"></div>
          <div className="hero-glow glow-2"></div>
          <div className="hero-grid-pattern"></div>
        </div>

        <div className="landing-container hero-content">
          <div className="hero-badge-pill">
            <span className="badge-sparkle">✨</span>
            <span>FY 2026–27 Section 44ADA Presumptive Scheme Active</span>
            <span className="badge-divider">•</span>
            <span className="badge-accent">50% Flat Tax Deduction</span>
          </div>

          <h1 className="hero-title">
            Invoicing, Global Payments &amp; Tax Optimization.
            <br />
            <span className="gradient-text">Built for Independent Tech Talent.</span>
          </h1>

          <p className="hero-subtitle">
            Bill clients across 7 currencies with 0% export GST, collect domestic payments with
            dynamic on-screen UPI QR codes, track deductible expenses with AI, and legally cut your
            taxes under Section 44ADA.
          </p>

          <div className="hero-cta-group">
            <button
              className="btn-gradient btn-hero"
              onClick={() => (isAuthenticated ? onGoToDashboard() : onOpenAuth('signup'))}
            >
              <span>{isAuthenticated ? 'Open Workspace' : 'Start Free Workspace'}</span>
              <span className="cta-arrow">→</span>
            </button>
            <a href="#calculator" className="btn-hero-secondary">
              <span className="btn-icon">🧮</span>
              <span>Calculate Tax Savings</span>
            </a>
          </div>

          <div className="hero-trust-bar">
            <div className="trust-item">
              <span className="trust-icon">🏛️</span>
              <span>
                <strong>Section 44ADA</strong> 50% Presumptive Scheme
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">🌐</span>
              <span>
                <strong>7 Currencies</strong> Live Auto-Conversion
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">📱</span>
              <span>
                <strong>Dynamic UPI QR</strong> Instant Settlement
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">🤖</span>
              <span>
                <strong>AI NLP</strong> Smart Bill Classification
              </span>
            </div>
            <div className="trust-item">
              <span className="trust-icon">☁️</span>
              <span>
                <strong>MongoDB Atlas</strong> Live Cloud Cluster
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SECTION 44ADA TAX SIMULATOR */}
      <section id="calculator" className="landing-calculator-section">
        <div className="landing-container">
          <div className="section-header-center">
            <div className="section-kicker">🧮 LIVE FY 2026–27 TAX SIMULATOR</div>
            <h2 className="section-heading">See How Much Tax Section 44ADA Saves You</h2>
            <p className="section-desc">
              Slide to your annual freelance revenue to compare Standard New Regime slabs vs.
              Section 44ADA 50% Presumptive Taxation.
            </p>
          </div>

          <div className="calc-card">
            <div className="calc-slider-header">
              <label htmlFor="simIncomeSlider">Annual Gross Freelance Income (INR)</label>
              <div className="calc-income-display">{formatINR(annualIncome)}</div>
            </div>

            <input
              id="simIncomeSlider"
              type="range"
              min={400000}
              max={7500000}
              step={100000}
              value={annualIncome}
              onChange={(e) => setAnnualIncome(Number(e.target.value))}
              className="calc-range-slider"
              style={{ width: '100%', accentColor: '#6366f1', cursor: 'pointer' }}
            />

            <div className="calc-comparison-grid" style={{ marginTop: '1.5rem' }}>
              <div className="calc-box calc-box-standard">
                <div className="calc-box-badge">Without Section 44ADA</div>
                <div className="calc-results">
                  <div className="res-row">
                    <span>Taxable Income (100%):</span>
                    <strong>{formatINR(annualIncome)}</strong>
                  </div>
                  <div className="res-row">
                    <span>Tax Payable:</span>
                    <strong className="text-rose">{formatINR(sim.regular.totalTaxLiability)}</strong>
                  </div>
                  <div className="res-row">
                    <span>Effective Tax Rate:</span>
                    <span>{sim.regRate}%</span>
                  </div>
                </div>
              </div>

              <div className="calc-box calc-box-44ada">
                <div className="calc-box-badge badge-emerald">With Section 44ADA (50% Flat)</div>
                <div className="calc-results">
                  <div className="res-row">
                    <span>Declared Profit (50%):</span>
                    <strong className="text-emerald">{formatINR(sim.presumptive)}</strong>
                  </div>
                  <div className="res-row">
                    <span>Tax Payable (after Sec 87A):</span>
                    <strong className="text-emerald">{formatINR(sim.tax44ADA.totalTaxLiability)}</strong>
                  </div>
                  <div className="res-row">
                    <span>Effective Tax Rate:</span>
                    <span className="text-emerald">{sim.adaRate}%</span>
                  </div>
                </div>
                {sim.tax44ADA.rebate87A > 0 && (
                  <p className="calc-explainer">
                    ✅ 100% full tax rebate applied under Section 87A!
                  </p>
                )}
              </div>
            </div>

            <div className="calc-savings-banner">
              <div className="savings-content">
                <span className="savings-badge">💰 YOUR ESTIMATED ANNUAL TAX SAVINGS</span>
                <div className="savings-value-row">
                  <span className="savings-number">{formatINR(sim.savings)}</span>
                  <span className="savings-percent">{sim.pctSaved}% Tax Cut</span>
                </div>
                <p className="savings-desc">
                  By declaring presumptive income under Section 44ADA, you keep{' '}
                  {formatINR(sim.savings)} in your bank account every year.
                </p>
              </div>
              <button
                className="btn-gradient btn-calc-cta"
                onClick={() => (isAuthenticated ? onGoToDashboard() : onOpenAuth('signup'))}
              >
                Claim These Savings in TaxPulse Pro →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO FEATURES GRID */}
      <section id="features" className="landing-features-section">
        <div className="landing-container">
          <div className="section-header-center">
            <div className="section-kicker">⚡ POWERFUL FINTECH CAPABILITIES</div>
            <h2 className="section-heading">Everything Independent Contractors Need</h2>
            <p className="section-desc">
              Engineered specifically for international client invoicing, Indian GST laws, Section
              44ADA compliance, and AI-powered expense tracking.
            </p>
          </div>

          <div className="bento-grid">
            <div className="bento-card bento-wide">
              <div className="bento-badge">GLOBAL INVOICING</div>
              <h3 className="bento-title">Multi-Currency Invoicing &amp; 0% Export GST</h3>
              <p className="bento-desc">
                Bill clients worldwide in USD, EUR, GBP, AED, CAD, and SGD. Automatic INR
                conversion and 0% Zero-Rated Export GST vs. 18% Domestic Indian GST.
              </p>
              <div className="bento-rates-pills">
                <span className="rate-pill">🇺🇸 USD $1 = ₹95.20</span>
                <span className="rate-pill">🇪🇺 EUR €1 = ₹103.50</span>
                <span className="rate-pill">🇬🇧 GBP £1 = ₹121.80</span>
                <span className="rate-pill">🇦🇪 AED 1 = ₹25.92</span>
                <span className="rate-pill">🇸🇬 SGD 1 = ₹71.40</span>
              </div>
            </div>

            <div className="bento-card">
              <div className="bento-badge">DOMESTIC PAYMENTS</div>
              <h3 className="bento-title">Dynamic UPI Payment QR Codes</h3>
              <p className="bento-desc">
                Generate scannable UPI QR codes right on domestic invoices for instant bank
                settlement with zero gateway cuts.
              </p>
              <div className="bento-icon-visual">📱 UPI QR Ready</div>
            </div>

            <div className="bento-card">
              <div className="bento-badge">AI AUTOMATION</div>
              <h3 className="bento-title">Smart AI Expense Classifier</h3>
              <p className="bento-desc">
                NLP heuristic engine parses descriptions and maps them to deductible tax categories
                with confidence scores.
              </p>
              <div className="bento-icon-visual">✨ 98% AI Match</div>
            </div>

            <div className="bento-card">
              <div className="bento-badge">AUDIT READINESS</div>
              <h3 className="bento-title">Multer Bill &amp; Receipt Storage</h3>
              <p className="bento-desc">
                Attach receipts and PDFs directly to expense records for instant CA audit
                verification.
              </p>
              <div className="bento-icon-visual">🧾 Cloud Vault</div>
            </div>

            <div className="bento-card">
              <div className="bento-badge">RISK MITIGATION</div>
              <h3 className="bento-title">Client Payment Reliability Score</h3>
              <p className="bento-desc">
                Evaluates payment terms and overdue history to compute a client credit risk score.
              </p>
              <div className="bento-icon-visual">🛡️ Credit Risk 94/100</div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPARISON SECTION */}
      <section id="comparison" className="landing-comparison-section">
        <div className="landing-container">
          <div className="section-header-center">
            <div className="section-kicker">⚖️ WHY TAXPULSE PRO</div>
            <h2 className="section-heading">Built for Indian Freelancers, Not Generic Templates</h2>
          </div>
          <div className="calc-comparison-grid">
            <div className="card">
              <h3 style={{ marginBottom: '0.75rem' }}>Generic Invoicing Tools</h3>
              <ul style={{ listStyle: 'none', color: 'var(--text-muted)', display: 'grid', gap: '0.5rem' }}>
                <li>❌ No Section 44ADA 50% presumptive calculator</li>
                <li>❌ Manual USD/EUR to INR conversion</li>
                <li>❌ No Export 0% GST vs 18% Domestic GST logic</li>
                <li>❌ No AI expense categorization</li>
              </ul>
            </div>
            <div className="card" style={{ borderColor: 'rgba(99,102,241,0.4)' }}>
              <h3 style={{ marginBottom: '0.75rem', color: 'var(--accent-cyan)' }}>TaxPulse Pro</h3>
              <ul style={{ listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
                <li>✅ Live FY 2026–27 Section 44ADA &amp; Sec 87A engine</li>
                <li>✅ Automatic 7-currency INR conversion</li>
                <li>✅ Dynamic UPI QR codes + 1-click CA CSV export</li>
                <li>✅ AI expense NLP &amp; client payment risk scoring</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="landing-pricing-section">
        <div className="landing-container">
          <div className="section-header-center">
            <div className="section-kicker">💎 TRANSPARENT PRICING</div>
            <h2 className="section-heading">Start Free, Scale With Your Practice</h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem' }}>
              <span style={{ color: !annualBilling ? 'var(--text-main)' : 'var(--text-muted)' }}>Monthly</span>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '0.35rem 0.9rem' }}
                onClick={() => setAnnualBilling((v) => !v)}
              >
                {annualBilling ? 'Annual (Save 20%)' : 'Monthly'}
              </button>
            </div>
          </div>

          <div className="calc-comparison-grid" style={{ maxWidth: '860px', margin: '0 auto' }}>
            <div className="card">
              <h3>Starter Freelancer</h3>
              <div style={{ fontSize: '2rem', fontWeight: 800, margin: '0.75rem 0' }}>₹0 / forever</div>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Full invoicing, 7 currencies, Section 44ADA engine &amp; CSV export.
              </p>
              <button
                className="btn-outline btn-block"
                onClick={() => (isAuthenticated ? onGoToDashboard() : onOpenAuth('signup'))}
              >
                Get Started Free
              </button>
            </div>

            <div className="card" style={{ borderColor: 'rgba(99,102,241,0.5)' }}>
              <h3>Pro Studio</h3>
              <div style={{ fontSize: '2rem', fontWeight: 800, margin: '0.75rem 0' }}>
                {annualBilling ? '₹399 / mo' : '₹499 / mo'}
              </div>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Unlimited AI risk checks, receipt vault, Socket.IO live sync &amp; priority CA reports.
              </p>
              <button
                className="btn-gradient btn-block"
                onClick={() => (isAuthenticated ? onGoToDashboard() : onOpenAuth('signup'))}
              >
                Launch Pro Workspace →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="landing-faq-section" style={{ paddingBottom: '4rem' }}>
        <div className="landing-container" style={{ maxWidth: '820px' }}>
          <div className="section-header-center">
            <div className="section-kicker">❓ FREQUENTLY ASKED QUESTIONS</div>
            <h2 className="section-heading">Everything You Need to Know</h2>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="card"
                style={{ cursor: 'pointer' }}
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: '1rem' }}>{item.q}</h4>
                  <span>{openFaq === idx ? '−' : '+'}</span>
                </div>
                {openFaq === idx && (
                  <p style={{ marginTop: '0.65rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

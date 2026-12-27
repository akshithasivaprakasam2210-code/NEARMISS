import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Camera,
  Gauge,
  CheckCircle2,
  ArrowRight,
  Construction,
  Zap,
  Droplets,
  Building2,
  Flame,
  LightbulbOff,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import heroCity from '../assets/hero-city.jpg';
import { categoryApi, dashboardApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

const ICON_MAP = {
  construction: Construction,
  zap: Zap,
  droplets: Droplets,
  'building-2': Building2,
  flame: Flame,
  'lightbulb-off': LightbulbOff,
  'shield-alert': ShieldAlert,
  'alert-triangle': AlertTriangle,
};

export function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    dashboardApi.getPublicSummary().then(setSummary).catch(() => {});
    categoryApi.getAll().then(setCategories).catch(() => {});
  }, []);

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--canvas)' }}>
      {/* Navigation */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span className="brand-mark">
              <ShieldAlert size={20} strokeWidth={2.4} />
            </span>
            <span className="brand-text">
              <span className="brand-name">NEARMISS</span>
              <span className="brand-sub">Public Hazard Platform</span>
            </span>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn btn-primary btn-sm">
                <span>Open Dashboard</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline-light btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <img src={heroCity} alt="Modern illuminated city intersection at dusk" className="landing-hero-bg" />
        <div className="landing-hero-scrim" />
        <div className="landing-hero-inner">
          <div>
            <span className="hero-eyebrow">Proactive Public Safety Intelligence</span>
            <h1 className="hero-title">Stop accidents before they happen.</h1>
            <p className="hero-copy">
              NEARMISS empowers citizens to report dangerous infrastructure, electrical, drainage,
              and roadway conditions early. Every report receives an automated risk score, admin
              verification, and accountable department resolution tracking.
            </p>
            <div className="hero-actions">
              <Link to={isAuthenticated ? '/reports/new' : '/register'} className="btn btn-primary btn-lg">
                <span>Report a Hazard</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="btn btn-outline-light btn-lg">
                Admin &amp; Citizen Sign In
              </Link>
            </div>
          </div>

          <div className="hero-metrics-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#E2E8F0', letterSpacing: '0.03em' }}>
                LIVE PLATFORM METRICS
              </span>
              <ShieldCheck size={18} color="#FDBA74" />
            </div>
            <div className="hero-metric-grid">
              <div className="hero-metric-item">
                <div className="hero-metric-val">{summary ? summary.totalReports : '—'}</div>
                <div className="hero-metric-lbl">Hazards Logged</div>
              </div>
              <div className="hero-metric-item">
                <div className="hero-metric-val" style={{ color: '#86EFAC' }}>
                  {summary ? summary.resolvedReports : '—'}
                </div>
                <div className="hero-metric-lbl">Resolved Safely</div>
              </div>
              <div className="hero-metric-item">
                <div className="hero-metric-val" style={{ color: '#FDBA74' }}>
                  {summary ? summary.activeHighRisk : '—'}
                </div>
                <div className="hero-metric-lbl">High &amp; Critical Risk</div>
              </div>
              <div className="hero-metric-item">
                <div className="hero-metric-val">{summary ? summary.categoryCount : '—'}</div>
                <div className="hero-metric-lbl">Risk Categories</div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#94A3B8', margin: '14px 0 0' }}>
              Metrics queried live from the NEARMISS MySQL database.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="landing-section">
        <div className="section-heading">
          <h2>How Proactive Prevention Works</h2>
          <p>A structured three-stage workflow turning early citizen observations into rapid municipal action.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Camera size={22} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>1. Document the Hazard</h3>
            <p style={{ color: 'var(--slate-600)', margin: 0, fontSize: 14 }}>
              Submit precise locations, GPS coordinates, severity observations, exposure levels, and
              photographic evidence from any device in under two minutes.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'var(--accent-orange)' }}>
              <Gauge size={22} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>2. Automated Risk Scoring</h3>
            <p style={{ color: 'var(--slate-600)', margin: 0, fontSize: 14 }}>
              A modular rule-based engine scores every report from 0–100 across category weight,
              severity, impact, and public exposure to prioritize Low, Medium, High, and Critical risks.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon" style={{ background: 'var(--accent-teal)' }}>
              <CheckCircle2 size={22} />
            </div>
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>3. Verify, Assign &amp; Resolve</h3>
            <p style={{ color: 'var(--slate-600)', margin: 0, fontSize: 14 }}>
              Administrators verify reports, dispatch responsible civic departments, maintain an
              immutable status history, and notify citizens at every milestone.
            </p>
          </div>
        </div>
      </section>

      {/* Monitored Categories */}
      <section style={{ background: 'var(--surface)', borderTop: '1px solid var(--slate-200)', borderBottom: '1px solid var(--slate-200)' }}>
        <div className="landing-section">
          <div className="section-heading">
            <h2>Monitored Hazard Categories</h2>
            <p>Each category carries a calibrated baseline risk weight and default responding municipal department.</p>
          </div>

          <div className="categories-grid">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.iconName] || AlertTriangle;
              return (
                <div className="category-card" key={cat.id}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 9,
                        background: 'var(--slate-100)',
                        color: 'var(--navy-900)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={19} />
                    </span>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-orange)' }}>
                      Weight {cat.baseRiskWeight}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{cat.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--slate-500)', margin: '0 0 10px' }}>
                    {cat.description}
                  </p>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--navy-700)' }}>
                    {cat.defaultDepartment}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div
          style={{
            maxWidth: 1220,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="brand-mark" style={{ width: 30, height: 30 }}>
              <ShieldAlert size={16} />
            </span>
            <span style={{ color: '#FFFFFF', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
              NEARMISS
            </span>
            <span style={{ fontSize: 13 }}>— Proactive Public Hazard Reporting &amp; Risk Identification</span>
          </div>
          <div style={{ fontSize: 12.5 }}>Spring Boot · React · MySQL · Rule-Based Risk Engine</div>
        </div>
      </footer>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, Mail, ArrowRight } from 'lucide-react';
import heroCity from '../assets/hero-city.jpg';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/formatters';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      showToast(`Welcome back, ${user.fullName}.`, 'success');
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      setError(getApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => {
    setForm({ email, password });
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src={heroCity} alt="" className="auth-visual-bg" />
        <div className="auth-visual-scrim" />
        <div className="auth-visual-content">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span className="brand-mark">
              <ShieldAlert size={20} />
            </span>
            <span className="brand-name" style={{ fontSize: 18 }}>NEARMISS</span>
          </Link>
        </div>

        <div className="auth-visual-content" style={{ maxWidth: 460 }}>
          <h2 style={{ color: '#FFFFFF', fontSize: 32, lineHeight: 1.18, marginBottom: 14 }}>
            Proactive public safety starts with visibility.
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: 15, lineHeight: 1.65 }}>
            Sign in to report potential hazards, inspect live risk assessments, or manage civic
            department dispatch and resolution timelines.
          </p>
        </div>

        <div className="auth-visual-content" style={{ fontSize: 12.5, color: '#94A3B8' }}>
          Protected with BCrypt password hashing &amp; stateless JWT authorization.
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Sign in to NEARMISS</h1>
          <p style={{ color: 'var(--slate-500)', margin: '0 0 24px', fontSize: 14 }}>
            Enter your credentials to access your safety portal.
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 22 }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  id="login-password"
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              id="login-submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <p style={{ textAlign: 'center', margin: '20px 0 0', fontSize: 13.5, color: 'var(--slate-600)' }}>
            New citizen reporter?{' '}
            <Link to="/register" style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>
              Create an account
            </Link>
          </p>

          <div className="demo-creds-box">
            <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: 4 }}>
              Demo Accounts (Seeded in MySQL)
            </div>
            <div>Click to prefill credentials for quick evaluation:</div>
            <div>
              <button
                type="button"
                className="demo-cred-btn"
                onClick={() => fillDemo('priya@nearmiss.org', 'Citizen@123')}
              >
                Citizen Demo
              </button>
              <button
                type="button"
                className="demo-cred-btn"
                onClick={() => fillDemo('admin@nearmiss.gov', 'Admin@123')}
              >
                Administrator Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import heroCity from '../assets/hero-city.jpg';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/formatters';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters long.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      });
      showToast(`Account created. Welcome, ${user.fullName}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      setServerError(getApiError(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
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
            Help make your neighborhood safer.
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: 15, lineHeight: 1.65 }}>
            Register as a citizen reporter to submit hazard photos, view transparent risk scores,
            and receive real-time status notifications as teams resolve issues.
          </p>
        </div>

        <div className="auth-visual-content" style={{ fontSize: 12.5, color: '#94A3B8' }}>
          Citizen accounts only view and manage their own submitted reports.
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Create Citizen Account</h1>
          <p style={{ color: 'var(--slate-500)', margin: '0 0 22px', fontSize: 14 }}>
            Join NEARMISS to report public hazards proactively.
          </p>

          {serverError && (
            <div className="alert alert-error" role="alert">
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="reg-name">
                Full Name <span className="req">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                className={`form-input ${errors.fullName ? 'invalid' : ''}`}
                placeholder="e.g., Arjun Rao"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="reg-email">
                Email Address <span className="req">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                className={`form-input ${errors.email ? 'invalid' : ''}`}
                placeholder="arjun@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="reg-phone">Phone Number (optional)</label>
              <input
                id="reg-phone"
                type="tel"
                className="form-input"
                placeholder="+91-98765-43210"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="reg-password">
                Password <span className="req">*</span>
              </label>
              <input
                id="reg-password"
                type="password"
                className={`form-input ${errors.password ? 'invalid' : ''}`}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" htmlFor="reg-confirm">
                Confirm Password <span className="req">*</span>
              </label>
              <input
                id="reg-confirm"
                type="password"
                className={`form-input ${errors.confirmPassword ? 'invalid' : ''}`}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 18px' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <p style={{ textAlign: 'center', margin: '18px 0 0', fontSize: 13.5, color: 'var(--slate-600)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

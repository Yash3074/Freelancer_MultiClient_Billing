import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess }) {
  const { login, register, authLoading } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState(initialMode);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await login(loginEmail.trim(), loginPass);
      onClose();
      onSuccess?.();
    } catch (err) {
      toast.error(err.message || 'Sign in failed.');
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await register({
        name: signupName.trim(),
        email: signupEmail.trim(),
        password: signupPass,
      });
      onClose();
      onSuccess?.();
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    toast.info(`Password recovery instructions sent to ${forgotEmail.trim()} (if registered).`);
    setMode('login');
  };

  return (
    <div
      className="auth-wrapper modal-open"
      style={{ background: 'rgba(7, 11, 20, 0.94)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="auth-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="auth-card" style={{ background: 'rgba(15, 23, 42, 0.98)' }}>
        <button
          className="auth-close-btn"
          type="button"
          aria-label="Close modal"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="auth-header">
          <div className="auth-logo">⚡</div>
          <h1>
            TaxPulse{' '}
            <span
              style={{
                fontSize: '0.9rem',
                fontWeight: 700,
                color: 'var(--accent-cyan)',
                verticalAlign: 'middle',
                background: 'rgba(34,211,238,0.1)',
                padding: '2px 8px',
                borderRadius: '12px',
                border: '1px solid rgba(34,211,238,0.3)',
              }}
            >
              PRO
            </span>
          </h1>
          <p className="auth-subtitle">Freelancer Invoicing &amp; Tax Portal</p>
        </div>

        {mode === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="loginEmail">Email Address</label>
              <input
                type="email"
                id="loginEmail"
                required
                placeholder="alex@freelance.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="loginPass">Password</label>
              <input
                type="password"
                id="loginPass"
                required
                placeholder="••••••••"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-gradient btn-block" disabled={authLoading}>
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
            <div className="auth-toggle">
              <span onClick={() => setMode('forgot')}>Forgot Password?</span>
              <span onClick={() => setMode('signup')}>Create New Account</span>
            </div>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label htmlFor="signupName">Full Name</label>
              <input
                type="text"
                id="signupName"
                required
                placeholder="Alex Rivera"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="signupEmail">Email Address</label>
              <input
                type="email"
                id="signupEmail"
                required
                placeholder="alex@freelance.com"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="signupPass">Password</label>
              <input
                type="password"
                id="signupPass"
                required
                placeholder="Min. 6 characters"
                minLength={6}
                value={signupPass}
                onChange={(e) => setSignupPass(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-gradient btn-block" disabled={authLoading}>
              {authLoading ? 'Creating Account...' : 'Create Account'}
            </button>
            <div className="auth-toggle">
              <span onClick={() => setMode('login')}>Already have an account? Sign In</span>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot}>
            <div className="form-group">
              <label htmlFor="forgotEmail">Enter Registered Email</label>
              <input
                type="email"
                id="forgotEmail"
                required
                placeholder="alex@freelance.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-gradient btn-block">
              Recover Password
            </button>
            <div className="auth-toggle">
              <span onClick={() => setMode('login')}>Back to Sign In</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const stats = [
  { value: '500+', label: 'Students' },
  { value: '120+', label: 'Events' },
  { value: '98%', label: 'Match rate' },
];

const testimonials = [
  { name: 'Kavya S.', text: 'Found my study buddy in 5 mins!', avatar: 'K' },
  { name: 'Roshan M.', text: 'Never attended events alone again', avatar: 'R' },
];

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [focused, setFocused] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(form.email, form.password);
    if (result.success) navigate('/dashboard');
    else setError(result.message);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes orb-float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.05); }
          66% { transform: translate(-20px, 15px) scale(0.97); }
        }
        @keyframes grid-scroll {
          0% { transform: translateY(0); }
          100% { transform: translateY(40px); }
        }
        @keyframes card-float {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-8px) rotate(-1deg); }
        }
        @keyframes card-float-2 {
          0%, 100% { transform: translateY(0) rotate(2deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        .login-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          color: #F8F8FF;
          padding: 0.9rem 1.1rem;
          font-size: 0.95rem;
          transition: all 0.25s;
          outline: none;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .login-input:focus {
          border-color: #7C3AED;
          background: rgba(124,58,237,0.08);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
        }
        .login-input::placeholder { color: rgba(248,248,255,0.25); }
        .social-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          color: rgba(248,248,255,0.6);
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .social-btn:hover {
          background: rgba(255,255,255,0.07);
          color: #F8F8FF;
          border-color: rgba(255,255,255,0.15);
        }
        .sign-in-btn {
          width: 100%;
          padding: 0.95rem;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #7C3AED 0%, #EC4899 100%);
          color: #fff;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s;
          font-family: 'Plus Jakarta Sans', sans-serif;
          letter-spacing: -0.01em;
          box-shadow: 0 4px 24px rgba(124,58,237,0.4);
          position: relative;
          overflow: hidden;
        }
        .sign-in-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.2s;
        }
        .sign-in-btn:hover::before { opacity: 1; }
        .sign-in-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 40px rgba(124,58,237,0.55); }
        .sign-in-btn:active { transform: translateY(0); }
        .sign-in-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .floating-card {
          background: rgba(15,15,26,0.85);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          padding: 1rem 1.25rem;
          backdrop-filter: blur(20px);
          position: absolute;
        }
        @media (max-width: 768px) {
          .login-grid { grid-template-columns: 1fr !important; }
          .left-panel { display: none !important; }
        }
      `}</style>

      {/* ── LEFT PANEL ───────────────────────── */}
      <div className="left-panel" style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem',
        background: 'linear-gradient(135deg, #080812 0%, #0F0820 100%)',
      }}>
        {/* Animated orbs */}
        <div style={{
          position: 'absolute', top: '15%', left: '10%',
          width: 320, height: 320, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)',
          animation: 'orb-float 8s ease-in-out infinite',
          filter: 'blur(40px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '5%',
          width: 240, height: 240, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 70%)',
          animation: 'orb-float 10s 2s ease-in-out infinite',
          filter: 'blur(40px)',
        }} />
        <div style={{
          position: 'absolute', top: '60%', left: '30%',
          width: 160, height: 160, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)',
          animation: 'orb-float 7s 1s ease-in-out infinite',
          filter: 'blur(30px)',
        }} />

        {/* Grid pattern */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(124,58,237,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          animation: 'grid-scroll 4s linear infinite',
          opacity: 0.5,
        }} />

        {/* Content */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Logo */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              background: 'rgba(124,58,237,0.15)',
              border: '1px solid rgba(124,58,237,0.25)',
              borderRadius: '99px', padding: '0.4rem 1rem',
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: '#7C3AED',
                boxShadow: '0 0 10px rgba(124,58,237,0.8)',
                position: 'relative',
              }}>
                <div style={{
                  position: 'absolute', inset: -3, borderRadius: '50%',
                  border: '1px solid rgba(124,58,237,0.5)',
                  animation: 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
                }} />
              </div>
              <span style={{ fontSize: '0.78rem', color: '#A78BFA', fontWeight: 600 }}>
                SLIIT Campus Platform
              </span>
            </div>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: 'clamp(2.2rem, 3.5vw, 3rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            marginBottom: '1.25rem',
          }}>
            Stop attending<br />
            events{' '}
            <span style={{
              background: 'linear-gradient(135deg, #A78BFA, #EC4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>alone.</span>
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: 'rgba(248,248,255,0.5)',
            lineHeight: 1.7,
            marginBottom: '2.5rem',
            maxWidth: 380,
          }}>
            MatchU connects you with students who share your interests — so every campus event is better with a buddy.
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '3rem' }}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <div style={{
                  fontSize: '1.8rem', fontWeight: 800,
                  background: 'linear-gradient(135deg, #fff, rgba(255,255,255,0.7))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.03em',
                }}>{value}</div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(248,248,255,0.35)', fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Floating testimonial cards */}
          <div style={{ position: 'relative', height: 120 }}>
            <div className="floating-card" style={{
              top: 0, left: 0, maxWidth: 220,
              animation: 'card-float 5s ease-in-out infinite',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, color: '#fff',
                }}>K</div>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#F8F8FF' }}>Kavya S.</span>
                <div style={{ marginLeft: 'auto', fontSize: '0.7rem', color: '#F59E0B' }}>★★★★★</div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.5)', lineHeight: 1.5 }}>
                "Found my study buddy in 5 mins!"
              </p>
            </div>

            <div className="floating-card" style={{
              bottom: 0, right: 20, maxWidth: 200,
              animation: 'card-float-2 6s 1s ease-in-out infinite',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #06B6D4, #7C3AED)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, color: '#fff',
                }}>R</div>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#F8F8FF' }}>Roshan M.</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.5)', lineHeight: 1.5 }}>
                "Never went to an event alone again 🎉"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL (Login Form) ──────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'rgba(8,8,18,0.6)',
        borderLeft: '1px solid rgba(255,255,255,0.04)',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Form header */}
          <div style={{ marginBottom: '2rem', animation: 'fadeUp 0.5s ease forwards' }}>
            <h2 style={{
              fontSize: '1.9rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              marginBottom: '0.4rem',
            }}>Welcome back 👋</h2>
            <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.95rem' }}>
              Sign in to find your event buddy
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 10,
              padding: '0.8rem 1rem',
              marginBottom: '1.25rem',
              fontSize: '0.88rem',
              color: '#FCA5A5',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              animation: 'fadeUp 0.3s ease forwards',
            }}>
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ animation: 'fadeUp 0.5s 0.1s ease both' }}>
              <label style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'rgba(248,248,255,0.6)',
              }}>Email address</label>
              <input
                className="login-input"
                type="email"
                required
                placeholder="you@sliit.lk"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div style={{ animation: 'fadeUp 0.5s 0.2s ease both' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'rgba(248,248,255,0.6)' }}>Password</label>
              </div>
              <input
                className="login-input"
                type="password"
                required
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div style={{ animation: 'fadeUp 0.5s 0.3s ease both' }}>
              <button type="submit" className="sign-in-btn" disabled={loading}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                    <span style={{
                      width: 16, height: 16, borderRadius: '50%',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      animation: 'spin 0.8s linear infinite',
                      display: 'inline-block',
                    }} />
                    Signing in...
                  </span>
                ) : 'Sign In →'}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            margin: '1.5rem 0',
            animation: 'fadeUp 0.5s 0.4s ease both',
          }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize: '0.8rem', color: 'rgba(248,248,255,0.25)', fontWeight: 500 }}>New to MatchU?</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Register CTA */}
          <div style={{ animation: 'fadeUp 0.5s 0.5s ease both' }}>
            <Link to="/register">
              <button style={{
                width: '100%',
                padding: '0.9rem',
                borderRadius: 12,
                border: '1px solid rgba(124,58,237,0.3)',
                background: 'rgba(124,58,237,0.08)',
                color: '#A78BFA',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
              }}
              onMouseEnter={e => { e.target.style.background = 'rgba(124,58,237,0.15)'; e.target.style.borderColor = 'rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.target.style.background = 'rgba(124,58,237,0.08)'; e.target.style.borderColor = 'rgba(124,58,237,0.3)'; }}
              >
                Create your account ✨
              </button>
            </Link>
          </div>

          {/* Interest tags */}
          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 12,
            animation: 'fadeUp 0.5s 0.6s ease both',
          }}>
            <p style={{ fontSize: '0.75rem', color: 'rgba(248,248,255,0.25)', marginBottom: '0.6rem', fontWeight: 500 }}>
              FIND BUDDIES FOR
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {['🏀 Sports', '🎵 Music', '💻 Tech', '🎨 Art', '🎮 Gaming', '📸 Photography'].map(tag => (
                <span key={tag} style={{
                  padding: '0.25rem 0.65rem',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 99,
                  fontSize: '0.75rem',
                  color: 'rgba(248,248,255,0.4)',
                  fontWeight: 500,
                }}>{tag}</span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

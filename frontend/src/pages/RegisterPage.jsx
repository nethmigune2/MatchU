import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const INTERESTS = [
  { id: 'sports', label: 'Sports', emoji: '🏀' },
  { id: 'music', label: 'Music', emoji: '🎵' },
  { id: 'tech', label: 'Tech', emoji: '💻' },
  { id: 'art', label: 'Art', emoji: '🎨' },
  { id: 'gaming', label: 'Gaming', emoji: '🎮' },
  { id: 'photography', label: 'Photography', emoji: '📸' },
  { id: 'food', label: 'Food', emoji: '🍜' },
  { id: 'other', label: 'Other', emoji: '✨' },
];

const steps = ['Account', 'Profile', 'Interests'];

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', email: '', password: '', faculty: '', year: '', interests: [],
  });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const toggleInterest = (id) => {
    setForm(prev => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter(i => i !== id)
        : [...prev.interests, id],
    }));
  };

  const nextStep = () => {
    setError('');
    if (step === 0) {
      if (!form.name.trim() || form.name.trim().length < 2) return setError('Name must be at least 2 characters');
      if (!form.email.trim()) return setError('Email is required');
      if (!form.email.includes('@')) return setError('Enter a valid email address');
      if (form.password.length < 6) return setError('Password must be at least 6 characters');
    }
    if (step === 1) {
      if (!form.faculty) return setError('Please select your faculty');
      if (!form.year) return setError('Please select your year');
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setError('');
    if (form.interests.length === 0) return setError('Select at least one interest for buddy matching');
    const result = await register(form);
    if (result.success) navigate('/dashboard');
    else setError(result.message);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
    }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes orb-float { 0%,100%{transform:translate(0,0);} 50%{transform:translate(20px,-15px);} }
        .reg-input {
          width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
          border-radius:12px; color:#F8F8FF; padding:0.85rem 1.1rem; font-size:0.95rem;
          transition:all 0.2s; outline:none; font-family:'Plus Jakarta Sans',sans-serif;
        }
        .reg-input:focus { border-color:#7C3AED; background:rgba(124,58,237,0.08); box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .reg-input::placeholder { color:rgba(248,248,255,0.25); }
        .interest-btn {
          display:flex; flex-direction:column; align-items:center; gap:0.4rem;
          padding:0.85rem 0.5rem; border-radius:14px; border:1px solid rgba(255,255,255,0.07);
          background:rgba(255,255,255,0.03); cursor:pointer; transition:all 0.2s;
          font-family:'Plus Jakarta Sans',sans-serif; color:rgba(248,248,255,0.5); font-size:0.78rem; font-weight:500;
        }
        .interest-btn:hover { border-color:rgba(124,58,237,0.3); background:rgba(124,58,237,0.06); }
        .interest-btn.selected {
          border-color:rgba(124,58,237,0.6); background:rgba(124,58,237,0.15);
          color:#A78BFA; box-shadow:0 0 16px rgba(124,58,237,0.2);
        }
        .next-btn {
          width:100%; padding:0.95rem; border-radius:12px; border:none;
          background:linear-gradient(135deg,#7C3AED 0%,#EC4899 100%);
          color:#fff; font-size:1rem; font-weight:700; cursor:pointer;
          transition:all 0.25s; font-family:'Plus Jakarta Sans',sans-serif;
          box-shadow:0 4px 24px rgba(124,58,237,0.4); letter-spacing:-0.01em;
        }
        .next-btn:hover { transform:translateY(-2px); box-shadow:0 8px 40px rgba(124,58,237,0.55); }
        .next-btn:disabled { opacity:0.4; cursor:not-allowed; transform:none; }
      `}</style>

      {/* Background orbs */}
      <div style={{ position:'fixed', top:'10%', right:'10%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.12) 0%,transparent 70%)', filter:'blur(40px)', animation:'orb-float 8s ease-in-out infinite', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:'15%', left:'5%', width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%)', filter:'blur(30px)', animation:'orb-float 10s 2s ease-in-out infinite', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:480, position:'relative', zIndex:1 }}>

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2rem', animation:'fadeUp 0.4s ease forwards' }}>
          <Link to="/login">
            <h1 style={{ fontSize:'1.8rem', fontWeight:800, letterSpacing:'-0.03em' }}>
              Match<span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>U</span>
            </h1>
          </Link>
          <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.85rem', marginTop:'0.3rem' }}>Campus Buddy Finder</p>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom:'2rem', animation:'fadeUp 0.4s 0.1s ease both' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.75rem' }}>
            {steps.map((s, i) => (
              <div key={s} style={{ display:'flex', alignItems:'center', gap:'0.5rem', flex:1, justifyContent: i < steps.length - 1 ? 'flex-start' : 'flex-end' }}>
                <div style={{
                  width:28, height:28, borderRadius:'50%',
                  background: i <= step ? 'linear-gradient(135deg,#7C3AED,#EC4899)' : 'rgba(255,255,255,0.06)',
                  border: i === step ? '2px solid #A78BFA' : '1px solid rgba(255,255,255,0.1)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'0.75rem', fontWeight:700,
                  color: i <= step ? '#fff' : 'rgba(248,248,255,0.3)',
                  transition:'all 0.3s',
                  boxShadow: i === step ? '0 0 16px rgba(124,58,237,0.5)' : 'none',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span style={{ fontSize:'0.8rem', color: i <= step ? 'rgba(248,248,255,0.7)' : 'rgba(248,248,255,0.25)', fontWeight: i === step ? 600 : 400 }}>{s}</span>
                {i < steps.length - 1 && (
                  <div style={{ flex:1, height:1, background: i < step ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.06)', margin:'0 0.5rem', transition:'background 0.3s' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <div style={{
          background:'rgba(255,255,255,0.02)',
          border:'1px solid rgba(255,255,255,0.07)',
          borderRadius:24,
          padding:'2rem',
          backdropFilter:'blur(20px)',
          animation:'fadeUp 0.4s 0.2s ease both',
          position:'relative',
          overflow:'hidden',
        }}>
          {/* Top border glow */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg,transparent,rgba(124,58,237,0.4),transparent)' }} />

          {/* Error */}
          {error && (
            <div style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:10, padding:'0.75rem 1rem', marginBottom:'1.25rem', fontSize:'0.88rem', color:'#FCA5A5', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Step 0 — Account */}
          {step === 0 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Create your account</h2>
                <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.88rem' }}>Join thousands of SLIIT students</p>
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.83rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>Full Name *</label>
                <input className="reg-input" placeholder="Your full name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} />
                {form.name.length > 0 && form.name.length < 2 && <p style={{ fontSize:'0.78rem', color:'#FCA5A5', marginTop:'0.3rem' }}>Name must be at least 2 characters</p>}
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.83rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>Email *</label>
                <input className="reg-input" type="email" placeholder="you@sliit.lk" value={form.email} onChange={e => setForm({...form, email:e.target.value})} />
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.83rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>Password * <span style={{ fontWeight:400, color:'rgba(248,248,255,0.25)' }}>(min. 6 characters)</span></label>
                <input className="reg-input" type="password" placeholder="Create a strong password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} />
                {form.password.length > 0 && form.password.length < 6 && <p style={{ fontSize:'0.78rem', color:'#FCA5A5', marginTop:'0.3rem' }}>Password must be at least 6 characters</p>}
              </div>
              <button className="next-btn" onClick={nextStep} type="button">Continue →</button>
            </div>
          )}

          {/* Step 1 — Profile */}
          {step === 1 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Your profile</h2>
                <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.88rem' }}>Help us personalize your experience</p>
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.83rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>Faculty *</label>
                <select className="reg-input" value={form.faculty} onChange={e => setForm({...form, faculty:e.target.value})}>
                  <option value="">Select your faculty</option>
                  <option>Faculty of Computing</option>
                  <option>Faculty of Engineering</option>
                  <option>Faculty of Business</option>
                  <option>Faculty of Science</option>
                  <option>Faculty of Humanities</option>
                </select>
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.83rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>Academic Year *</label>
                <select className="reg-input" value={form.year} onChange={e => setForm({...form, year:e.target.value})}>
                  <option value="">Select your year</option>
                  {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button type="button" onClick={() => setStep(0)} style={{ flex:1, padding:'0.9rem', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(248,248,255,0.5)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.95rem', fontWeight:600 }}>← Back</button>
                <button className="next-btn" style={{ flex:2 }} onClick={nextStep} type="button">Continue →</button>
              </div>
            </div>
          )}

          {/* Step 2 — Interests */}
          {step === 2 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div>
                <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Your interests</h2>
                <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.88rem' }}>We'll match you with compatible buddies</p>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'0.6rem' }}>
                {INTERESTS.map(({ id, label, emoji }) => (
                  <button
                    key={id}
                    type="button"
                    className={`interest-btn ${form.interests.includes(id) ? 'selected' : ''}`}
                    onClick={() => toggleInterest(id)}
                  >
                    <span style={{ fontSize:'1.4rem' }}>{emoji}</span>
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              {form.interests.length > 0 && (
                <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:'#10B981' }} />
                  <span style={{ fontSize:'0.8rem', color:'#10B981', fontWeight:600 }}>{form.interests.length} interest{form.interests.length > 1 ? 's' : ''} selected</span>
                </div>
              )}
              {form.interests.length === 0 && (
                <p style={{ fontSize:'0.8rem', color:'rgba(248,248,255,0.25)' }}>Select at least one to continue</p>
              )}
              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button type="button" onClick={() => setStep(1)} style={{ flex:1, padding:'0.9rem', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(248,248,255,0.5)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.95rem', fontWeight:600 }}>← Back</button>
                <button className="next-btn" style={{ flex:2 }} onClick={handleSubmit} disabled={loading || form.interests.length === 0} type="button">
                  {loading ? 'Creating account...' : 'Join MatchU 🎉'}
                </button>
              </div>
            </div>
          )}
        </div>

        <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.88rem', color:'rgba(248,248,255,0.3)', animation:'fadeUp 0.5s 0.4s ease both' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'#A78BFA', fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Star, Zap, AlertCircle, ArrowRight } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Students' },
  { value: '120+', label: 'Events' },
  { value: '98%', label: 'Match rate' },
];

function StarRating({ count = 5 }) {
  return (
    <span style={{ display: 'inline-flex', gap: 1 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={10} fill="#F59E0B" stroke="none" />
      ))}
    </span>
  );
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const fillDemoData = () => {
    setForm({ email: 'nethmi20020622@gmail.com', password: 'nethmi123' });
    toast.info('Demo data filled! Click Sign In to continue.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Email and password are required');
      return;
    }
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success('Welcome back! 👋');
      navigate('/dashboard');
    } else if (result.requiresVerification) {
      toast.info('Please verify your email first. A code has been sent!');
      navigate('/verify-email', { state: { email: result.email } });
    } else {
      setError(result.message || 'Login failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes orb-float { 0%,100%{transform:translate(0,0) scale(1);} 33%{transform:translate(30px,-20px) scale(1.05);} 66%{transform:translate(-20px,15px) scale(0.97);} }
        @keyframes grid-scroll { 0%{transform:translateY(0);} 100%{transform:translateY(40px);} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px);} to{opacity:1;transform:translateY(0);} }
        @keyframes ping { 0%{transform:scale(1);opacity:1;} 75%,100%{transform:scale(2);opacity:0;} }
        .login-input { width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:12px; color:#F8F8FF; padding:0.9rem 1.1rem; font-size:0.95rem; transition:all 0.25s; outline:none; font-family:inherit; box-sizing:border-box; }
        .login-input:focus { border-color:#7C3AED; background:rgba(124,58,237,0.08); box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .login-input::placeholder { color:rgba(248,248,255,0.25); }
        .sign-in-btn { width:100%; padding:0.95rem; border-radius:12px; border:none; background:linear-gradient(135deg,#7C3AED 0%,#EC4899 100%); color:#fff; font-size:1rem; font-weight:700; cursor:pointer; transition:all 0.25s; font-family:inherit; box-shadow:0 4px 24px rgba(124,58,237,0.4); display:flex; align-items:center; justify-content:center; gap:0.5rem; }
        .sign-in-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 40px rgba(124,58,237,0.55); }
        .sign-in-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .demo-btn { width:100%; padding:0.8rem; border-radius:12px; border:1px dashed rgba(124,58,237,0.4); background:rgba(124,58,237,0.06); color:#A78BFA; font-size:0.88rem; font-weight:600; cursor:pointer; transition:all 0.2s; font-family:inherit; display:flex; align-items:center; justify-content:center; gap:0.5rem; }
        .demo-btn:hover { background:rgba(124,58,237,0.12); border-color:rgba(124,58,237,0.6); }
      `}</style>

      {/* LEFT PANEL */}
      <div style={{ position:'relative', overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'center', padding:'3rem', background:'linear-gradient(135deg,#080812 0%,#0f0820 100%)' }}>
        <div style={{ position:'absolute', top:'15%', left:'10%', width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.25) 0%,transparent 70%)', animation:'orb-float 8s ease-in-out infinite', filter:'blur(40px)' }} />
        <div style={{ position:'absolute', bottom:'20%', right:'5%', width:240, height:240, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.2) 0%,transparent 70%)', animation:'orb-float 10s 2s ease-in-out infinite', filter:'blur(40px)' }} />
        <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(124,58,237,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.05) 1px,transparent 1px)', backgroundSize:'40px 40px', animation:'grid-scroll 4s linear infinite', opacity:0.5 }} />

        <div style={{ position:'relative', zIndex:1 }}>
          <div style={{ marginBottom:'1.75rem' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', background:'rgba(124,58,237,0.15)', border:'1px solid rgba(124,58,237,0.25)', borderRadius:'99px', padding:'0.4rem 1rem' }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'#7C3AED', boxShadow:'0 0 10px rgba(124,58,237,0.8)', position:'relative' }}>
                <div style={{ position:'absolute', inset:-3, borderRadius:'50%', border:'1px solid rgba(124,58,237,0.5)', animation:'ping 2s cubic-bezier(0,0,0.2,1) infinite' }} />
              </div>
              <span style={{ fontSize:'0.78rem', color:'#A78BFA', fontWeight:600 }}>SLIIT Campus Platform</span>
            </div>
          </div>

          <h1 style={{ fontSize:'clamp(2rem,3.5vw,2.8rem)', fontWeight:800, lineHeight:1.1, letterSpacing:'-0.03em', marginBottom:'1rem' }}>
            Stop attending<br />events{' '}
            <span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>alone.</span>
          </h1>
          <p style={{ fontSize:'0.97rem', color:'rgba(248,248,255,0.5)', lineHeight:1.7, marginBottom:'1.75rem', maxWidth:360 }}>
            MatchU connects you with students who share your interests.
          </p>

          <div style={{ display:'flex', gap:'2rem', marginBottom:'2rem' }}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <div style={{ fontSize:'1.8rem', fontWeight:800, color:'#fff', letterSpacing:'-0.03em' }}>{value}</div>
                <div style={{ fontSize:'0.78rem', color:'rgba(248,248,255,0.35)', fontWeight:500 }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
            <div style={{ background:'rgba(15,15,26,0.9)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.72rem', fontWeight:700, color:'#fff', flexShrink:0 }}>K</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.82rem', fontWeight:600, color:'#F8F8FF' }}>Kavya S.</span>
                  <StarRating />
                </div>
                <p style={{ fontSize:'0.76rem', color:'rgba(248,248,255,0.45)', marginTop:2 }}>"Found my study buddy in 5 mins!"</p>
              </div>
            </div>
            <div style={{ background:'rgba(15,15,26,0.9)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#06B6D4,#7C3AED)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.72rem', fontWeight:700, color:'#fff', flexShrink:0 }}>R</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.82rem', fontWeight:600, color:'#F8F8FF' }}>Roshan M.</span>
                  <StarRating count={4} />
                </div>
                <p style={{ fontSize:'0.76rem', color:'rgba(248,248,255,0.45)', marginTop:2 }}>"Never went to an event alone again!"</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', background:'rgba(8,8,18,0.6)', borderLeft:'1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ width:'100%', maxWidth:420 }}>
          <div style={{ marginBottom:'2rem', animation:'fadeUp 0.5s ease forwards' }}>
            <h2 style={{ fontSize:'1.9rem', fontWeight:800, letterSpacing:'-0.03em', marginBottom:'0.4rem' }}>Welcome back</h2>
            <p style={{ color:'rgba(248,248,255,0.4)', fontSize:'0.95rem' }}>Sign in to find your event buddy</p>
          </div>

          {error && (
            <div style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:10, padding:'0.8rem 1rem', marginBottom:'1.25rem', fontSize:'0.88rem', color:'#FCA5A5', display:'flex', alignItems:'center', gap:'0.5rem', animation:'fadeUp 0.3s ease forwards' }}>
              <AlertCircle size={15} style={{ flexShrink:0 }} />
              {error}
            </div>
          )}

          {/* ── IMPORTANT: form needs name for browser autofill ── */}
          <form
            onSubmit={handleSubmit}
            autoComplete="on"
            style={{ display:'flex', flexDirection:'column', gap:'1rem' }}
          >
            <div style={{ animation:'fadeUp 0.5s 0.1s ease both' }}>
              <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>
                Email address
              </label>
              <input
                className="login-input"
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="you@gmail.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div style={{ animation:'fadeUp 0.5s 0.2s ease both' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
                <label style={{ fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize:'0.82rem', color:'#A78BFA', fontWeight:600 }}>Forgot password?</Link>
              </div>
              <input
                className="login-input"
                type="password"
                name="password"
                autoComplete="current-password"
                required
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div style={{ animation:'fadeUp 0.5s 0.3s ease both', display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              <button type="submit" className="sign-in-btn" disabled={loading}>
                {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={16} /></>}
              </button>
              <button type="button" className="demo-btn" onClick={fillDemoData}>
                <Zap size={14} />
                Fill Demo Data
              </button>
            </div>
          </form>

          <div style={{ display:'flex', alignItems:'center', gap:'1rem', margin:'1.5rem 0', animation:'fadeUp 0.5s 0.4s ease both' }}>
            <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize:'0.8rem', color:'rgba(248,248,255,0.25)', fontWeight:500 }}>New to MatchU?</span>
            <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.06)' }} />
          </div>

          <div style={{ animation:'fadeUp 0.5s 0.5s ease both' }}>
            <Link to="/register">
              <button
                style={{ width:'100%', padding:'0.9rem', borderRadius:12, border:'1px solid rgba(124,58,237,0.3)', background:'rgba(124,58,237,0.08)', color:'#A78BFA', fontSize:'0.95rem', fontWeight:600, cursor:'pointer', transition:'all 0.2s', fontFamily:'inherit' }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(124,58,237,0.15)'; e.currentTarget.style.borderColor='rgba(124,58,237,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(124,58,237,0.08)'; e.currentTarget.style.borderColor='rgba(124,58,237,0.3)'; }}
              >
                Create your account ✨
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

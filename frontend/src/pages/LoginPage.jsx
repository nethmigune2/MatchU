import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Star, Zap, AlertCircle, ArrowRight } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Students' },
  { value: '120+', label: 'Events'   },
  { value: '98%',  label: 'Match rate' },
];

/* SVG illustration: abstract connection network */
function HeroIllustration() {
  return (
    <svg viewBox="0 0 420 300" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 400, opacity: 0.85 }}>
      {/* Glow blobs */}
      <ellipse cx="210" cy="150" rx="160" ry="120" fill="url(#blob1)" />
      <ellipse cx="320" cy="80"  rx="80"  ry="60"  fill="url(#blob2)" />

      {/* Connection lines */}
      <line x1="105" y1="150" x2="210" y2="100" stroke="rgba(167,139,250,0.3)" strokeWidth="1.5" strokeDasharray="4 4"/>
      <line x1="210" y1="100" x2="315" y2="150" stroke="rgba(167,139,250,0.3)" strokeWidth="1.5" strokeDasharray="4 4"/>
      <line x1="210" y1="100" x2="210" y2="220" stroke="rgba(236,72,153,0.25)" strokeWidth="1.5" strokeDasharray="4 4"/>
      <line x1="105" y1="150" x2="210" y2="220" stroke="rgba(6,182,212,0.2)"   strokeWidth="1.5" strokeDasharray="4 4"/>
      <line x1="315" y1="150" x2="210" y2="220" stroke="rgba(6,182,212,0.2)"   strokeWidth="1.5" strokeDasharray="4 4"/>
      <line x1="160" y1="68"  x2="210" y2="100" stroke="rgba(167,139,250,0.2)" strokeWidth="1"   strokeDasharray="3 5"/>
      <line x1="280" y1="58"  x2="315" y2="150" stroke="rgba(236,72,153,0.2)"  strokeWidth="1"   strokeDasharray="3 5"/>
      <line x1="55"  y1="200" x2="105" y2="150" stroke="rgba(6,182,212,0.2)"   strokeWidth="1"   strokeDasharray="3 5"/>
      <line x1="360" y1="210" x2="315" y2="150" stroke="rgba(167,139,250,0.2)" strokeWidth="1"   strokeDasharray="3 5"/>

      {/* Avatar nodes */}
      {/* Centre – large */}
      <circle cx="210" cy="100" r="32" fill="rgba(124,58,237,0.15)" stroke="rgba(124,58,237,0.5)" strokeWidth="1.5"/>
      <circle cx="210" cy="100" r="24" fill="url(#av1)"/>
      <text x="210" y="105" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="Plus Jakarta Sans,sans-serif">K</text>

      {/* Left */}
      <circle cx="105" cy="150" r="26" fill="rgba(6,182,212,0.12)" stroke="rgba(6,182,212,0.4)" strokeWidth="1.5"/>
      <circle cx="105" cy="150" r="19" fill="url(#av2)"/>
      <text x="105" y="155" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="Plus Jakarta Sans,sans-serif">R</text>

      {/* Right */}
      <circle cx="315" cy="150" r="26" fill="rgba(236,72,153,0.12)" stroke="rgba(236,72,153,0.4)" strokeWidth="1.5"/>
      <circle cx="315" cy="150" r="19" fill="url(#av3)"/>
      <text x="315" y="155" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" fontFamily="Plus Jakarta Sans,sans-serif">A</text>

      {/* Bottom */}
      <circle cx="210" cy="220" r="22" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.35)" strokeWidth="1.5"/>
      <circle cx="210" cy="220" r="16" fill="url(#av4)"/>
      <text x="210" y="225" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="Plus Jakarta Sans,sans-serif">N</text>

      {/* Satellite nodes */}
      <circle cx="160" cy="68"  r="14" fill="rgba(124,58,237,0.1)" stroke="rgba(124,58,237,0.3)" strokeWidth="1"/>
      <text x="160" y="73" textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(248,248,255,0.6)" fontFamily="Plus Jakarta Sans,sans-serif">S</text>
      <circle cx="280" cy="58"  r="14" fill="rgba(236,72,153,0.1)" stroke="rgba(236,72,153,0.3)" strokeWidth="1"/>
      <text x="280" y="63" textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(248,248,255,0.6)" fontFamily="Plus Jakarta Sans,sans-serif">M</text>
      <circle cx="55"  cy="200" r="12" fill="rgba(6,182,212,0.1)"  stroke="rgba(6,182,212,0.3)"  strokeWidth="1"/>
      <text x="55"  y="205" textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(248,248,255,0.6)" fontFamily="Plus Jakarta Sans,sans-serif">T</text>
      <circle cx="360" cy="210" r="12" fill="rgba(167,139,250,0.1)" stroke="rgba(167,139,250,0.3)" strokeWidth="1"/>
      <text x="360" y="215" textAnchor="middle" fontSize="9" fontWeight="700" fill="rgba(248,248,255,0.6)" fontFamily="Plus Jakarta Sans,sans-serif">J</text>

      {/* Match badge */}
      <rect x="168" y="112" width="84" height="22" rx="11" fill="rgba(16,185,129,0.15)" stroke="rgba(16,185,129,0.4)" strokeWidth="1"/>
      <text x="210" y="127" textAnchor="middle" fontSize="9" fontWeight="700" fill="#10B981" fontFamily="Plus Jakarta Sans,sans-serif">✓ 94% Match</text>

      <defs>
        <radialGradient id="blob1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(124,58,237,0.12)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
        <radialGradient id="blob2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(236,72,153,0.08)"/>
          <stop offset="100%" stopColor="transparent"/>
        </radialGradient>
        <linearGradient id="av1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED"/>
          <stop offset="100%" stopColor="#EC4899"/>
        </linearGradient>
        <linearGradient id="av2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#06B6D4"/>
          <stop offset="100%" stopColor="#7C3AED"/>
        </linearGradient>
        <linearGradient id="av3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EC4899"/>
          <stop offset="100%" stopColor="#F59E0B"/>
        </linearGradient>
        <linearGradient id="av4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F59E0B"/>
          <stop offset="100%" stopColor="#FB923C"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

function StarRating({ count = 5 }) {
  return (
    <span style={{ display:'inline-flex', gap:1 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={10} fill="#F59E0B" stroke="none" />
      ))}
    </span>
  );
}

export default function LoginPage() {
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const toast    = useToast();
  const navigate = useNavigate();

  const fillDemoData = () => {
    setForm({ email: 'nethmi@sliit.lk', password: 'matchu123' });
    toast.info('Demo data filled! Click Sign In to continue.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required'); return; }
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes orb-float  { 0%,100%{transform:translate(0,0) scale(1);} 33%{transform:translate(30px,-20px) scale(1.05);} 66%{transform:translate(-20px,15px) scale(0.97);} }
        @keyframes grid-scroll { 0%{transform:translateY(0);} 100%{transform:translateY(40px);} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px);} to{opacity:1;transform:translateY(0);} }
        @keyframes ping   { 0%{transform:scale(1);opacity:1;} 75%,100%{transform:scale(2);opacity:0;} }
        @keyframes float-svg { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-10px);} }
        .login-input { width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:12px; color:#F8F8FF; padding:0.9rem 1.1rem; font-size:0.95rem; transition:all 0.25s; outline:none; font-family:inherit; box-sizing:border-box; }
        .login-input:focus { border-color:#7C3AED; background:rgba(124,58,237,0.08); box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .login-input::placeholder { color:rgba(248,248,255,0.25); }
        .sign-in-btn { width:100%; padding:0.95rem; border-radius:12px; border:none; background:linear-gradient(135deg,#7C3AED 0%,#EC4899 100%); color:#fff; font-size:1rem; font-weight:700; cursor:pointer; transition:all 0.25s; font-family:inherit; letter-spacing:-0.01em; box-shadow:0 4px 24px rgba(124,58,237,0.4); display:flex; align-items:center; justify-content:center; gap:0.5rem; }
        .sign-in-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 40px rgba(124,58,237,0.55); }
        .sign-in-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .demo-btn { width:100%; padding:0.8rem; border-radius:12px; border:1px dashed rgba(124,58,237,0.4); background:rgba(124,58,237,0.06); color:#A78BFA; font-size:0.88rem; font-weight:600; cursor:pointer; transition:all 0.2s; font-family:inherit; display:flex; align-items:center; justify-content:center; gap:0.5rem; }
        .demo-btn:hover { background:rgba(124,58,237,0.12); border-color:rgba(124,58,237,0.6); }
        @media (max-width:768px) { .login-grid{grid-template-columns:1fr!important;} .left-panel{display:none!important;} }
      `}</style>

      {/* ── LEFT PANEL ── */}
      <div className="left-panel" style={{ position:'relative', overflow:'hidden', display:'flex', flexDirection:'column', justifyContent:'center', padding:'3rem', background:'linear-gradient(135deg,#080812 0%,#0f0820 100%)' }}>
        {/* Background orbs */}
        <div style={{ position:'absolute', top:'15%', left:'10%', width:320, height:320, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.25) 0%,transparent 70%)', animation:'orb-float 8s ease-in-out infinite', filter:'blur(40px)' }} />
        <div style={{ position:'absolute', bottom:'20%', right:'5%', width:240, height:240, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.2) 0%,transparent 70%)', animation:'orb-float 10s 2s ease-in-out infinite', filter:'blur(40px)' }} />
        {/* Grid overlay */}
        <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(124,58,237,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.05) 1px,transparent 1px)', backgroundSize:'40px 40px', animation:'grid-scroll 4s linear infinite', opacity:0.5 }} />

        <div style={{ position:'relative', zIndex:1 }}>
          {/* Badge */}
          <div style={{ marginBottom:'1.75rem' }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', background:'rgba(124,58,237,0.15)', border:'1px solid rgba(124,58,237,0.25)', borderRadius:'99px', padding:'0.4rem 1rem' }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'#7C3AED', boxShadow:'0 0 10px rgba(124,58,237,0.8)', position:'relative' }}>
                <div style={{ position:'absolute', inset:-3, borderRadius:'50%', border:'1px solid rgba(124,58,237,0.5)', animation:'ping 2s cubic-bezier(0,0,0.2,1) infinite' }} />
              </div>
              <span style={{ fontSize:'0.78rem', color:'#A78BFA', fontWeight:600 }}>SLIIT Campus Platform</span>
            </div>
          </div>

          {/* Heading */}
          <h1 style={{ fontSize:'clamp(2rem,3.5vw,2.8rem)', fontWeight:800, lineHeight:1.1, letterSpacing:'-0.03em', marginBottom:'1rem' }}>
            Stop attending<br />events{' '}
            <span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>alone.</span>
          </h1>
          <p style={{ fontSize:'0.97rem', color:'rgba(248,248,255,0.5)', lineHeight:1.7, marginBottom:'1.75rem', maxWidth:360 }}>
            MatchU connects you with students who share your interests — so every campus event is better with a buddy.
          </p>

          {/* Stats row */}
          <div style={{ display:'flex', gap:'2rem', marginBottom:'2rem' }}>
            {stats.map(({ value, label }) => (
              <div key={label}>
                <div style={{ fontSize:'1.8rem', fontWeight:800, color:'#fff', letterSpacing:'-0.03em' }}>{value}</div>
                <div style={{ fontSize:'0.78rem', color:'rgba(248,248,255,0.35)', fontWeight:500 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* SVG Illustration */}
          <div style={{ animation:'float-svg 5s ease-in-out infinite', marginBottom:'1.75rem' }}>
            <HeroIllustration />
          </div>

          {/* Testimonial cards */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
            <div style={{ background:'rgba(15,15,26,0.9)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'10px 14px', backdropFilter:'blur(20px)', display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.72rem', fontWeight:700, color:'#fff', flexShrink:0 }}>K</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <span style={{ fontSize:'0.82rem', fontWeight:600, color:'#F8F8FF' }}>Kavya S.</span>
                  <StarRating />
                </div>
                <p style={{ fontSize:'0.76rem', color:'rgba(248,248,255,0.45)', marginTop:2 }}>"Found my study buddy in 5 mins!"</p>
              </div>
            </div>
            <div style={{ background:'rgba(15,15,26,0.9)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'10px 14px', backdropFilter:'blur(20px)', display:'flex', alignItems:'center', gap:'0.75rem' }}>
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

      {/* ── RIGHT PANEL ── */}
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

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div style={{ animation:'fadeUp 0.5s 0.1s ease both' }}>
              <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>Email address</label>
              <input className="login-input" type="email" required placeholder="you@sliit.lk" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>

            <div style={{ animation:'fadeUp 0.5s 0.2s ease both' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.5rem' }}>
                <label style={{ fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize:'0.82rem', color:'#A78BFA', fontWeight:600 }}>Forgot password?</Link>
              </div>
              <input className="login-input" type="password" required placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>

            <div style={{ animation:'fadeUp 0.5s 0.3s ease both', display:'flex', flexDirection:'column', gap:'0.6rem' }}>
              <button type="submit" className="sign-in-btn" disabled={loading}>
                {loading ? 'Signing in…' : <><span>Sign In</span><ArrowRight size={16} /></>}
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
              <button style={{ width:'100%', padding:'0.9rem', borderRadius:12, border:'1px solid rgba(124,58,237,0.3)', background:'rgba(124,58,237,0.08)', color:'#A78BFA', fontSize:'0.95rem', fontWeight:600, cursor:'pointer', transition:'all 0.2s', fontFamily:'inherit' }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(124,58,237,0.15)'; e.currentTarget.style.borderColor='rgba(124,58,237,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(124,58,237,0.08)'; e.currentTarget.style.borderColor='rgba(124,58,237,0.3)'; }}>
                Create your account ✨
              </button>
            </Link>
          </div>

          <div style={{ marginTop:'2rem', padding:'1rem', background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderRadius:12, animation:'fadeUp 0.5s 0.6s ease both' }}>
            <p style={{ fontSize:'0.75rem', color:'rgba(248,248,255,0.25)', marginBottom:'0.6rem', fontWeight:500 }}>FIND BUDDIES FOR</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
              {['🏀 Sports','🎵 Music','💻 Tech','🎨 Art','🎮 Gaming','📸 Photography'].map(tag => (
                <span key={tag} style={{ padding:'0.25rem 0.65rem', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:99, fontSize:'0.75rem', color:'rgba(248,248,255,0.4)', fontWeight:500 }}>{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

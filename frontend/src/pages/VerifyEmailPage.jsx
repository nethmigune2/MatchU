import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function VerifyEmailPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [emailInput, setEmailInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Get email from navigation state OR let user type it
  const emailFromState = location.state?.email || '';
  const [email, setEmail] = useState(emailFromState);

  useEffect(() => {
    // Focus first OTP box if we have email
    if (email) {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [email]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length > 0) {
      const newOtp = ['', '', '', '', '', ''];
      pasted.split('').forEach((digit, i) => {
        if (i < 6) newOtp[i] = digit;
      });
      setOtp(newOtp);
      const focusIndex = Math.min(pasted.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (!email) return setError('Please enter your email address first');
    if (otpString.length !== 6) return setError('Please enter the complete 6-digit code');

    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/verify-email', { email, otp: otpString });
      setSuccess('Email verified! Redirecting... 🎉');
      localStorage.setItem('matchu_token', data.token);
      localStorage.setItem('matchu_user', JSON.stringify(data));
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code. Please try again.');
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return setError('Please enter your email address');
    setResendLoading(true);
    setError('');
    try {
      await api.post('/auth/resend-verification', { email });
      setSuccess('New code sent to your email!');
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => { setSuccess(''); inputRefs.current[0]?.focus(); }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error resending code');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: '#080812' }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px);} to{opacity:1;transform:translateY(0);} }
        .otp-box { width:52px; height:64px; text-align:center; font-size:1.8rem; font-weight:800; border-radius:14px; border:2px solid rgba(255,255,255,0.1); background:rgba(255,255,255,0.05); color:#F8F8FF; outline:none; transition:all 0.2s; font-family:inherit; }
        .otp-box:focus { border-color:#7C3AED; background:rgba(124,58,237,0.12); box-shadow:0 0 0 4px rgba(124,58,237,0.15); }
        .otp-box.has-value { border-color:rgba(124,58,237,0.6); background:rgba(124,58,237,0.1); }
        .verify-btn { width:100%; padding:1rem; border-radius:14px; border:none; background:linear-gradient(135deg,#7C3AED,#EC4899); color:#fff; font-size:1.05rem; font-weight:700; cursor:pointer; transition:all 0.25s; font-family:inherit; letter-spacing:-0.01em; box-shadow:0 4px 24px rgba(124,58,237,0.4); }
        .verify-btn:hover { transform:translateY(-2px); box-shadow:0 8px 40px rgba(124,58,237,0.55); }
        .verify-btn:disabled { opacity:0.4; cursor:not-allowed; transform:none; }
        .email-input { width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:12px; color:#F8F8FF; padding:0.85rem 1rem; font-size:0.95rem; outline:none; transition:all 0.2s; font-family:inherit; }
        .email-input:focus { border-color:#7C3AED; background:rgba(124,58,237,0.08); box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .email-input::placeholder { color:rgba(248,248,255,0.25); }
      `}</style>

      {/* Background */}
      <div style={{ position:'fixed', top:'20%', left:'15%', width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.12) 0%,transparent 70%)', filter:'blur(30px)', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:'20%', right:'10%', width:160, height:160, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.1) 0%,transparent 70%)', filter:'blur(25px)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:440, animation:'fadeUp 0.5s ease forwards' }}>

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <Link to="/login" style={{ textDecoration:'none' }}>
            <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.03em', color:'#F8F8FF' }}>
              Match<span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>U</span>
            </h1>
          </Link>
        </div>

        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:24, padding:'2rem', position:'relative', overflow:'hidden' }}>
          {/* Top glow line */}
          <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg,transparent,rgba(124,58,237,0.5),transparent)' }} />

          {/* Icon + title */}
          <div style={{ textAlign:'center', marginBottom:'1.75rem' }}>
            <div style={{ width:68, height:68, borderRadius:20, background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.25)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', fontSize:'2rem' }}>
              📧
            </div>
            <h2 style={{ fontSize:'1.5rem', fontWeight:800, color:'#F8F8FF', letterSpacing:'-0.02em', marginBottom:'0.5rem' }}>
              Verify your email
            </h2>
            <p style={{ color:'rgba(248,248,255,0.4)', fontSize:'0.9rem', lineHeight:1.6 }}>
              Enter the 6-digit code sent to your email
            </p>
          </div>

          {/* Success */}
          {success && (
            <div style={{ background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:12, padding:'0.85rem 1rem', marginBottom:'1.25rem', fontSize:'0.9rem', color:'#6EE7B7', textAlign:'center', fontWeight:600 }}>
              ✓ {success}
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:12, padding:'0.85rem 1rem', marginBottom:'1.25rem', fontSize:'0.9rem', color:'#FCA5A5' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Email input — show if no email from state */}
          {!emailFromState && (
            <div style={{ marginBottom:'1.25rem' }}>
              <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.5)' }}>
                Your email address
              </label>
              <input
                className="email-input"
                type="email"
                placeholder="you@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          )}

          {/* Show email being verified */}
          {email && (
            <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
              <span style={{ fontSize:'0.85rem', color:'rgba(248,248,255,0.35)' }}>Code sent to </span>
              <span style={{ fontSize:'0.85rem', color:'#A78BFA', fontWeight:600 }}>{email}</span>
            </div>
          )}

          {/* OTP Input Boxes */}
          <div style={{ display:'flex', gap:'0.6rem', justifyContent:'center', marginBottom:'1.5rem' }} onPaste={handlePaste}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                className={`otp-box ${digit ? 'has-value' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
              />
            ))}
          </div>

          {/* Verify button */}
          <button
            className="verify-btn"
            onClick={handleVerify}
            disabled={loading || otp.join('').length !== 6 || !email}
          >
            {loading ? (
              <span style={{ display:'flex', alignItems:'center', gap:'0.5rem', justifyContent:'center' }}>
                <span style={{ width:16, height:16, borderRadius:'50%', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', animation:'spin 0.8s linear infinite', display:'inline-block' }} />
                Verifying...
              </span>
            ) : 'Verify Email →'}
          </button>

          {/* Resend */}
          <div style={{ textAlign:'center', marginTop:'1.5rem' }}>
            {countdown > 0 ? (
              <p style={{ fontSize:'0.85rem', color:'rgba(248,248,255,0.3)' }}>
                Resend code in{' '}
                <span style={{ color:'#A78BFA', fontWeight:700 }}>{countdown}s</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                disabled={resendLoading}
                style={{ background:'none', border:'none', color:'#A78BFA', fontSize:'0.88rem', fontWeight:600, cursor:'pointer', fontFamily:'inherit', textDecoration:'underline' }}
              >
                {resendLoading ? 'Sending...' : "Didn't receive code? Resend"}
              </button>
            )}
          </div>

          {/* Back to login */}
          <div style={{ textAlign:'center', marginTop:'1rem' }}>
            <Link to="/login" style={{ fontSize:'0.85rem', color:'rgba(248,248,255,0.3)', fontWeight:500 }}>
              ← Back to login
            </Link>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}`}</style>
    </div>
  );
}

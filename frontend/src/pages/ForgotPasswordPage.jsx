import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=newpassword
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const inputRefs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Password strength
  const getStrength = (pwd) => {
    if (!pwd) return { label: '', color: '', width: '0%' };
    if (pwd.length < 6) return { label: 'Too short', color: '#EF4444', width: '20%' };
    if (pwd.length < 8) return { label: 'Weak', color: '#F59E0B', width: '40%' };
    if (pwd.length < 10) return { label: 'Medium', color: '#06B6D4', width: '65%' };
    return { label: 'Strong', color: '#10B981', width: '100%' };
  };
  const strength = getStrength(newPassword);

  // Step 1 - Send OTP
  const handleSendOTP = async () => {
    if (!email.trim()) return setError('Please enter your email address');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address');
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setStep(2);
      setCountdown(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Error sending reset code');
    } finally { setLoading(false); }
  };

  // OTP handlers
  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) { setOtp(pasted.split('')); inputRefs.current[5]?.focus(); }
  };

  // Step 2 - Verify OTP
  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) return setError('Please enter the complete 6-digit code');
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/verify-reset-otp', { email, otp: otpString });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid code');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  // Step 3 - Reset Password
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) return setError('Password must be at least 6 characters');
    if (newPassword !== confirmPassword) return setError('Passwords do not match');
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', { email, otp: otp.join(''), newPassword });
      setSuccess('Password reset successful!');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error resetting password');
    } finally { setLoading(false); }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setCountdown(60);
      setSuccess('New code sent!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error resending code');
    } finally { setLoading(false); }
  };

  const stepIcons = ['📧', '🔢', '🔐'];
  const stepTitles = ['Forgot password', 'Enter reset code', 'Set new password'];
  const stepSubs = [
    "Enter your email and we'll send a reset code",
    `We sent a 6-digit code to ${email}`,
    'Choose a strong new password',
  ];

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
        .otp-input{width:52px;height:60px;text-align:center;font-size:1.6rem;font-weight:800;border-radius:14px;border:1.5px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.04);color:#F8F8FF;outline:none;transition:all 0.2s;font-family:inherit;}
        .otp-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.1);box-shadow:0 0 0 3px rgba(124,58,237,0.15);}
        .otp-input.filled{border-color:rgba(124,58,237,0.5);}
        .fp-input{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F8F8FF;padding:0.9rem 1.1rem;font-size:0.95rem;transition:all 0.2s;outline:none;font-family:inherit;}
        .fp-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.15);}
        .fp-input::placeholder{color:rgba(248,248,255,0.25);}
        .main-btn{width:100%;padding:1rem;border-radius:14px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:1rem;font-weight:700;cursor:pointer;transition:all 0.25s;font-family:inherit;box-shadow:0 4px 24px rgba(124,58,237,0.4);}
        .main-btn:hover{transform:translateY(-2px);box-shadow:0 8px 40px rgba(124,58,237,0.55);}
        .main-btn:disabled{opacity:0.5;cursor:not-allowed;transform:none;}
      `}</style>

      <div style={{ position:'fixed', top:'20%', right:'15%', width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.1) 0%,transparent 70%)', filter:'blur(30px)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:420, animation:'fadeUp 0.5s ease forwards' }}>
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <Link to="/login">
            <h1 style={{ fontSize:'2rem', fontWeight:800, letterSpacing:'-0.03em' }}>
              Match<span style={{ background:'linear-gradient(135deg,#A78BFA,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>U</span>
            </h1>
          </Link>
        </div>

        {/* Step indicator */}
        <div style={{ display:'flex', justifyContent:'center', gap:'0.5rem', marginBottom:'2rem' }}>
          {[1,2,3].map(s => (
            <div key={s} style={{ width: s === step ? 24 : 8, height:8, borderRadius:99, background: s <= step ? 'linear-gradient(135deg,#7C3AED,#EC4899)' : 'rgba(255,255,255,0.1)', transition:'all 0.3s' }} />
          ))}
        </div>

        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:24, padding:'2rem', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:0, left:0, right:0, height:1, background:'linear-gradient(90deg,transparent,rgba(124,58,237,0.4),transparent)' }} />

          <div style={{ textAlign:'center', marginBottom:'1.75rem' }}>
            <div style={{ width:60, height:60, borderRadius:18, background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', fontSize:'1.6rem' }}>
              {stepIcons[step-1]}
            </div>
            <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.4rem' }}>{stepTitles[step-1]}</h2>
            <p style={{ color:'rgba(248,248,255,0.4)', fontSize:'0.88rem' }}>{stepSubs[step-1]}</p>
          </div>

          {success && (
            <div style={{ background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:10, padding:'0.75rem 1rem', marginBottom:'1.25rem', fontSize:'0.88rem', color:'#6EE7B7', textAlign:'center' }}>
              ✓ {success}
            </div>
          )}
          {error && (
            <div style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:10, padding:'0.75rem 1rem', marginBottom:'1.25rem', fontSize:'0.88rem', color:'#FCA5A5' }}>
              ⚠️ {error}
            </div>
          )}

          {/* Step 1 — Email */}
          {step === 1 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>Email address</label>
                <input className="fp-input" type="email" placeholder="you@sliit.lk" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} onKeyDown={e => e.key === 'Enter' && handleSendOTP()} />
              </div>
              <button className="main-btn" onClick={handleSendOTP} disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Code →'}
              </button>
              <div style={{ textAlign:'center' }}>
                <Link to="/login" style={{ fontSize:'0.85rem', color:'rgba(248,248,255,0.4)' }}>← Back to login</Link>
              </div>
            </div>
          )}

          {/* Step 2 — OTP */}
          {step === 2 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div style={{ display:'flex', gap:'0.6rem', justifyContent:'center' }} onPaste={handleOtpPaste}>
                {otp.map((digit, index) => (
                  <input key={index} ref={el => inputRefs.current[index] = el} className={`otp-input ${digit ? 'filled' : ''}`} type="text" inputMode="numeric" maxLength={1} value={digit} onChange={e => handleOtpChange(index, e.target.value)} onKeyDown={e => handleOtpKeyDown(index, e)} />
                ))}
              </div>
              <button className="main-btn" onClick={handleVerifyOTP} disabled={loading || otp.join('').length !== 6}>
                {loading ? 'Verifying...' : 'Verify Code →'}
              </button>
              <div style={{ textAlign:'center' }}>
                {countdown > 0 ? (
                  <p style={{ fontSize:'0.83rem', color:'rgba(248,248,255,0.3)' }}>Resend in <span style={{ color:'#A78BFA', fontWeight:600 }}>{countdown}s</span></p>
                ) : (
                  <button onClick={handleResendOTP} style={{ background:'none', border:'none', color:'#A78BFA', fontSize:'0.85rem', fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
                    Resend code
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 3 — New password */}
          {step === 3 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>New password</label>
                <div style={{ position:'relative' }}>
                  <input className="fp-input" type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters" value={newPassword} onChange={e => { setNewPassword(e.target.value); setError(''); }} style={{ paddingRight:'3rem' }} />
                  <button onClick={() => setShowPassword(!showPassword)} style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'rgba(248,248,255,0.4)', cursor:'pointer', fontSize:'1rem' }}>
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                {/* Strength bar */}
                {newPassword && (
                  <div style={{ marginTop:'0.5rem' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.78rem', marginBottom:'0.3rem' }}>
                      <span style={{ color:'rgba(248,248,255,0.35)' }}>Password strength</span>
                      <span style={{ color:strength.color, fontWeight:600 }}>{strength.label}</span>
                    </div>
                    <div style={{ height:4, background:'rgba(255,255,255,0.06)', borderRadius:99 }}>
                      <div style={{ height:'100%', width:strength.width, background:strength.color, borderRadius:99, transition:'width 0.3s, background 0.3s' }} />
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label style={{ display:'block', marginBottom:'0.5rem', fontSize:'0.85rem', fontWeight:600, color:'rgba(248,248,255,0.6)' }}>Confirm new password</label>
                <input className="fp-input" type="password" placeholder="Re-enter password" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError(''); }} />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p style={{ fontSize:'0.78rem', color:'#FCA5A5', marginTop:'0.3rem' }}>Passwords do not match</p>
                )}
                {confirmPassword && newPassword === confirmPassword && (
                  <p style={{ fontSize:'0.78rem', color:'#10B981', marginTop:'0.3rem' }}>✓ Passwords match</p>
                )}
              </div>
              <button className="main-btn" onClick={handleResetPassword} disabled={loading || newPassword.length < 6 || newPassword !== confirmPassword}>
                {loading ? 'Resetting...' : 'Reset Password ✓'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

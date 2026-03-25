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

// Validation helper functions
const validators = {
  name: (value) => {
    if (!value.trim()) return { valid: false, message: 'Full name is required' };
    if (value.trim().length < 2) return { valid: false, message: 'Name must be at least 2 characters' };
    if (value.trim().length > 50) return { valid: false, message: 'Name cannot exceed 50 characters' };
    if (!/^[a-zA-Z\s]+$/.test(value)) return { valid: false, message: 'Only letters and spaces are allowed' };
    return { valid: true, message: '' };
  },
  email: (value) => {
    if (!value.trim()) return { valid: false, message: 'Email is required' };
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return { valid: false, message: 'Please enter a valid email address' };
    return { valid: true, message: '' };
  },
  password: (value) => {
    if (!value) return { valid: false, message: 'Password is required' };
    if (value.length < 6) return { valid: false, message: 'Password must be at least 6 characters' };
    return { valid: true, message: '' };
  },
  faculty: (value) => {
    if (!value) return { valid: false, message: 'Please select your faculty' };
    return { valid: true, message: '' };
  },
  year: (value) => {
    if (!value) return { valid: false, message: 'Please select your year' };
    return { valid: true, message: '' };
  },
  interests: (value) => {
    if (value.length === 0) return { valid: false, message: 'Select at least one interest' };
    if (value.length > 5) return { valid: false, message: 'Maximum 5 interests allowed' };
    return { valid: true, message: '' };
  },
};

const getPasswordStrength = (password) => {
  if (!password) return { level: 'weak', label: 'Weak', color: '#EF4444' };
  if (password.length < 6) return { level: 'weak', label: 'Weak', color: '#EF4444' };
  if (password.length < 10) return { level: 'medium', label: 'Medium', color: '#F97316' };
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const strength = [hasUpper, hasLower, hasNum, hasSpecial].filter(Boolean).length;
  return strength >= 2 ? { level: 'strong', label: 'Strong', color: '#10B981' } : { level: 'medium', label: 'Medium', color: '#F97316' };
};

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', email: '', password: '', faculty: '', year: '', interests: [],
  });
  const [fieldErrors, setFieldErrors] = useState({
    name: '', email: '', password: '', faculty: '', year: '', interests: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const validateField = (fieldName, value) => {
    const validation = validators[fieldName](value);
    setFieldErrors(prev => ({
      ...prev,
      [fieldName]: validation.message,
    }));
    return validation.valid;
  };

  const handleInputChange = (fieldName, value) => {
    setForm(prev => ({ ...prev, [fieldName]: value }));
    validateField(fieldName, value);
  };

  const toggleInterest = (id) => {
    const newInterests = form.interests.includes(id)
      ? form.interests.filter(i => i !== id)
      : form.interests.length < 5 ? [...form.interests, id] : form.interests;
    
    setForm(prev => ({ ...prev, interests: newInterests }));
    
    if (newInterests.length > 5) {
      setFieldErrors(prev => ({ ...prev, interests: 'Maximum 5 interests allowed' }));
    } else if (newInterests.length === 0) {
      setFieldErrors(prev => ({ ...prev, interests: 'Select at least one interest' }));
    } else {
      setFieldErrors(prev => ({ ...prev, interests: '' }));
    }
  };

  const isStep0Valid = () => {
    const nameValid = validators.name(form.name).valid;
    const emailValid = validators.email(form.email).valid;
    const passwordValid = validators.password(form.password).valid;
    return nameValid && emailValid && passwordValid;
  };

  const isStep1Valid = () => {
    const facultyValid = validators.faculty(form.faculty).valid;
    const yearValid = validators.year(form.year).valid;
    return facultyValid && yearValid;
  };

  const nextStep = () => {
    setError('');
    if (step === 0) {
      validateField('name', form.name);
      validateField('email', form.email);
      validateField('password', form.password);
      if (!isStep0Valid()) return;
    }
    if (step === 1) {
      validateField('faculty', form.faculty);
      validateField('year', form.year);
      if (!isStep1Valid()) return;
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setError('');
    validateField('interests', form.interests);
    if (form.interests.length === 0) return;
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
          width:100%; background:rgba(255,255,255,0.04); border:2px solid rgba(255,255,255,0.08);
          border-radius:12px; color:#F8F8FF; padding:0.85rem 1.1rem; font-size:0.95rem;
          transition:all 0.2s; outline:none; font-family:'Plus Jakarta Sans',sans-serif;
        }
        .reg-input:focus { box-shadow:0 0 0 3px rgba(124,58,237,0.15); }
        .reg-input.valid-input { border-color:#10B981; background:rgba(16,185,129,0.05); }
        .reg-input.invalid-input { border-color:#EF4444; background:rgba(239,68,68,0.05); }
        .reg-input::placeholder { color:rgba(248,248,255,0.25); }
        .field-wrapper { display:flex; flex-direction:column; gap:0.4rem; }
        .field-label { display:flex; align-items:center; justify-content:space-between; font-size:0.83rem; fontWeight:600; color:rgba(248,248,255,0.5); margin-bottom:0.3rem; }
        .field-status { display:flex; align-items:center; gap:0.4rem; font-size:0.75rem; }
        .field-status.valid { color:#10B981; }
        .field-status.invalid { color:#EF4444; }
        .error-message { font-size:0.78rem; color:#FCA5A5; display:flex; align-items:center; gap:0.4rem; }
        .valid-message { font-size:0.78rem; color:#86EFAC; display:flex; align-items:center; gap:0.4rem; }
        .strength-indicator { display:flex; align-items:center; gap:0.6rem; margin-top:0.4rem; }
        .strength-bar { flex:1; height:4px; background:rgba(255,255,255,0.1); border-radius:2px; overflow:hidden; }
        .strength-fill { height:100%; border-radius:2px; transition:all 0.3s; }
        .password-toggle { position:absolute; right:12px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:rgba(248,248,255,0.4); transition:color 0.2s; padding:0.4rem; }
        .password-toggle:hover { color:rgba(248,248,255,0.7); }
        .password-wrapper { position:relative; }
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
        .interest-btn:disabled {
          opacity:0.5; cursor:not-allowed; border-color:rgba(255,255,255,0.07);
          background:rgba(255,255,255,0.03);
        }
        .next-btn {
          width:100%; padding:0.95rem; border-radius:12px; border:none;
          background:linear-gradient(135deg,#7C3AED 0%,#EC4899 100%);
          color:#fff; font-size:1rem; font-weight:700; cursor:pointer;
          transition:all 0.25s; font-family:'Plus Jakarta Sans',sans-serif;
          box-shadow:0 4px 24px rgba(124,58,237,0.4); letter-spacing:-0.01em;
        }
        .next-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 40px rgba(124,58,237,0.55); }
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
            <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div>
                <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Create your account</h2>
                <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.88rem' }}>Join thousands of SLIIT students</p>
              </div>

              {/* Full Name Field */}
              <div className="field-wrapper">
                <div className="field-label">
                  <label>Full Name *</label>
                  {form.name && validators.name(form.name).valid && <span className="field-status valid">✓ Valid</span>}
                </div>
                <input
                  className={`reg-input ${validators.name(form.name).valid && form.name ? 'valid-input' : fieldErrors.name ? 'invalid-input' : ''}`}
                  placeholder="Your full name (e.g., John Doe)"
                  value={form.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                />
                {fieldErrors.name && <div className="error-message">✕ {fieldErrors.name}</div>}
                {form.name && !fieldErrors.name && validators.name(form.name).valid && (
                  <div className="valid-message">✓ Name is valid</div>
                )}
              </div>

              {/* Email Field */}
              <div className="field-wrapper">
                <div className="field-label">
                  <label>Email *</label>
                  {form.email && validators.email(form.email).valid && <span className="field-status valid">✓ Valid</span>}
                </div>
                <input
                  className={`reg-input ${validators.email(form.email).valid && form.email ? 'valid-input' : fieldErrors.email ? 'invalid-input' : ''}`}
                  type="email"
                  placeholder="you@sliit.lk"
                  value={form.email}
                  onChange={e => handleInputChange('email', e.target.value)}
                />
                {fieldErrors.email && <div className="error-message">✕ {fieldErrors.email}</div>}
                {form.email && !fieldErrors.email && validators.email(form.email).valid && (
                  <div className="valid-message">✓ Email is valid</div>
                )}
              </div>

              {/* Password Field */}
              <div className="field-wrapper">
                <div className="field-label">
                  <label>Password *</label>
                  {form.password && validators.password(form.password).valid && <span className="field-status valid">✓ {getPasswordStrength(form.password).label}</span>}
                </div>
                <div className="password-wrapper">
                  <input
                    className={`reg-input ${validators.password(form.password).valid && form.password ? 'valid-input' : fieldErrors.password ? 'invalid-input' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={e => handleInputChange('password', e.target.value)}
                    style={{ paddingRight: '2.5rem' }}
                  />
                  {form.password && (
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  )}
                </div>
                {fieldErrors.password && <div className="error-message">✕ {fieldErrors.password}</div>}
                {form.password && (
                  <div className="strength-indicator">
                    <span style={{ fontSize:'0.75rem', color:'rgba(248,248,255,0.5)' }}>Strength:</span>
                    <div className="strength-bar">
                      <div
                        className="strength-fill"
                        style={{
                          width: getPasswordStrength(form.password).level === 'weak' ? '33%' : getPasswordStrength(form.password).level === 'medium' ? '66%' : '100%',
                          background: getPasswordStrength(form.password).color,
                        }}
                      />
                    </div>
                    <span style={{ fontSize:'0.75rem', color: getPasswordStrength(form.password).color, fontWeight:600 }}>
                      {getPasswordStrength(form.password).label}
                    </span>
                  </div>
                )}
              </div>

              <button
                className="next-btn"
                onClick={nextStep}
                disabled={!isStep0Valid()}
                type="button"
              >
                Continue →
              </button>
            </div>
          )}

          {/* Step 1 — Profile */}
          {step === 1 && (
            <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div>
                <h2 style={{ fontSize:'1.4rem', fontWeight:800, letterSpacing:'-0.02em', marginBottom:'0.3rem' }}>Your profile</h2>
                <p style={{ color:'rgba(248,248,255,0.35)', fontSize:'0.88rem' }}>Help us personalize your experience</p>
              </div>

              {/* Faculty Field */}
              <div className="field-wrapper">
                <div className="field-label">
                  <label>Faculty *</label>
                  {form.faculty && validators.faculty(form.faculty).valid && <span className="field-status valid">✓ Selected</span>}
                </div>
                <select
                  className={`reg-input ${validators.faculty(form.faculty).valid && form.faculty ? 'valid-input' : fieldErrors.faculty ? 'invalid-input' : ''}`}
                  value={form.faculty}
                  onChange={e => handleInputChange('faculty', e.target.value)}
                >
                  <option value="">Select your faculty</option>
                  <option>Faculty of Computing</option>
                  <option>Faculty of Engineering</option>
                  <option>Faculty of Business</option>
                  <option>Faculty of Science</option>
                  <option>Faculty of Humanities</option>
                </select>
                {fieldErrors.faculty && <div className="error-message">✕ {fieldErrors.faculty}</div>}
              </div>

              {/* Year Field */}
              <div className="field-wrapper">
                <div className="field-label">
                  <label>Academic Year *</label>
                  {form.year && validators.year(form.year).valid && <span className="field-status valid">✓ Selected</span>}
                </div>
                <select
                  className={`reg-input ${validators.year(form.year).valid && form.year ? 'valid-input' : fieldErrors.year ? 'invalid-input' : ''}`}
                  value={form.year}
                  onChange={e => handleInputChange('year', e.target.value)}
                >
                  <option value="">Select your year</option>
                  {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
                {fieldErrors.year && <div className="error-message">✕ {fieldErrors.year}</div>}
              </div>

              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  style={{ flex:1, padding:'0.9rem', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(248,248,255,0.5)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.95rem', fontWeight:600 }}
                >
                  ← Back
                </button>
                <button
                  className="next-btn"
                  style={{ flex:2 }}
                  onClick={nextStep}
                  disabled={!isStep1Valid()}
                  type="button"
                >
                  Continue →
                </button>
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

              <div className="field-wrapper">
                <div className="field-label">
                  <label>Select Interests *</label>
                  <span style={{ color: form.interests.length > 0 ? '#A78BFA' : 'rgba(248,248,255,0.5)' }}>
                    {form.interests.length}/5 selected
                  </span>
                </div>

                {fieldErrors.interests && (
                  <div className="error-message">✕ {fieldErrors.interests}</div>
                )}

                <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'0.6rem' }}>
                  {INTERESTS.map(({ id, label, emoji }) => (
                    <button
                      key={id}
                      type="button"
                      className={`interest-btn ${form.interests.includes(id) ? 'selected' : ''}`}
                      onClick={() => toggleInterest(id)}
                      disabled={!form.interests.includes(id) && form.interests.length >= 5}
                      title={!form.interests.includes(id) && form.interests.length >= 5 ? 'Maximum 5 interests allowed' : ''}
                    >
                      <span style={{ fontSize:'1.4rem' }}>{emoji}</span>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {form.interests.length > 0 && (
                  <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:'#10B981' }} />
                    <span style={{ fontSize:'0.8rem', color:'#10B981', fontWeight:600 }}>✓ {form.interests.length} interest{form.interests.length > 1 ? 's' : ''} selected</span>
                  </div>
                )}
              </div>

              <div style={{ display:'flex', gap:'0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{ flex:1, padding:'0.9rem', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(248,248,255,0.5)', cursor:'pointer', fontFamily:'Plus Jakarta Sans,sans-serif', fontSize:'0.95rem', fontWeight:600 }}
                >
                  ← Back
                </button>
                <button
                  className="next-btn"
                  style={{ flex:2 }}
                  onClick={handleSubmit}
                  disabled={loading || form.interests.length === 0}
                  type="button"
                >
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

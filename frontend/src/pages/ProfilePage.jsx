import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/api';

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

const FACULTIES = ['Faculty of Computing', 'Faculty of Engineering', 'Faculty of Business', 'Faculty of Science', 'Faculty of Humanities'];

export default function ProfilePage() {
  const { user } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({ name: '', bio: '', faculty: '', year: '', interests: [] });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', bio: user.bio || '', faculty: user.faculty || '', year: user.year || '', interests: user.interests || [] });
      setPreviewPhoto(user.profilePhoto || null);
    }
  }, [user]);

  const toggleInterest = (id) => {
    setForm(prev => ({ ...prev, interests: prev.interests.includes(id) ? prev.interests.filter(i => i !== id) : [...prev.interests, id] }));
    if (errors.interests) setErrors(p => ({ ...p, interests: '' }));
  };

  const processPhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image too large. Max 2MB.'); return; }
    const reader = new FileReader();
    reader.onload = async (e) => { setPreviewPhoto(e.target.result); await uploadPhoto(e.target.result); };
    reader.readAsDataURL(file);
  };

  const uploadPhoto = async (base64) => {
    setPhotoUploading(true);
    try {
      const response = await api.patch('/users/me/photo', { photoBase64: base64 });
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      stored.profilePhoto = base64;
      localStorage.setItem('matchu_user', JSON.stringify(stored));
      toast.success('Profile photo updated! 🎉');
    } catch (err) {
      console.error('Photo upload failed:', err);
      const errorMessage = err.response?.data?.message ||
                          (err.code === 'ECONNABORTED' ? 'Upload timed out. Please try again.' : 'Failed to upload photo');
      toast.error(errorMessage);
      setPreviewPhoto(user?.profilePhoto || null);
    } finally {
      setPhotoUploading(false);
    }
  };

  const removePhoto = async () => {
    setPreviewPhoto(null);
    setPhotoUploading(true);
    try {
      await api.patch('/users/me/photo', { photoBase64: '' });
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      stored.profilePhoto = '';
      localStorage.setItem('matchu_user', JSON.stringify(stored));
      toast.info('Profile photo removed');
    } catch { toast.error('Failed to remove photo'); }
    finally { setPhotoUploading(false); }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (form.bio.length > 200) errs.bio = 'Bio must be under 200 characters';
    if (form.interests.length === 0) errs.interests = 'Please select at least one interest';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', form);
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      localStorage.setItem('matchu_user', JSON.stringify({ ...stored, ...data }));
      toast.success('Profile saved! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  // Completion steps
  const steps = [
    { label: 'Profile photo', done: !!previewPhoto, icon: '📸' },
    { label: 'Full name', done: !!form.name && form.name.length >= 2, icon: '👤' },
    { label: 'Bio', done: !!form.bio, icon: '✏️' },
    { label: 'Faculty', done: !!form.faculty, icon: '🎓' },
    { label: 'Academic year', done: !!form.year, icon: '📅' },
    { label: 'Interests', done: form.interests.length > 0, icon: '✨' },
  ];
  const completionPct = Math.round((steps.filter(s => s.done).length / steps.length) * 100);

  return (
    <div className="page fade-up" style={{ maxWidth: 700, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        .p-input{width:100%;background:var(--bg-glass);border:1px solid var(--border);border-radius:12px;color:var(--text);padding:0.85rem 1rem;font-size:0.95rem;transition:all 0.2s;outline:none;font-family:inherit;}
        .p-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.12);}
        .p-input::placeholder{color:var(--text-3);}
        .p-input.err{border-color:rgba(239,68,68,0.5);}
        .p-label{display:block;margin-bottom:0.5rem;font-size:0.85rem;font-weight:600;color:var(--text-2);}
        .interest-btn{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:0.85rem 0.5rem;border-radius:14px;border:1px solid var(--border);background:var(--bg-glass);cursor:pointer;transition:all 0.2s;font-family:inherit;color:var(--text-2);font-size:0.78rem;font-weight:500;}
        .interest-btn:hover{border-color:rgba(124,58,237,0.3);background:rgba(124,58,237,0.06);}
        .interest-btn.sel{border-color:rgba(124,58,237,0.6);background:rgba(124,58,237,0.15);color:#A78BFA;}
        .photo-drop{border:2px dashed rgba(124,58,237,0.3);border-radius:14px;padding:1.25rem;text-align:center;cursor:pointer;transition:all 0.2s;background:rgba(124,58,237,0.03);}
        .photo-drop:hover,.photo-drop.drag{border-color:rgba(124,58,237,0.6);background:rgba(124,58,237,0.08);}
        .save-btn{width:100%;padding:1rem;border-radius:14px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:1rem;font-weight:700;cursor:pointer;transition:all 0.25s;font-family:inherit;box-shadow:0 4px 24px rgba(124,58,237,0.4);}
        .save-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 40px rgba(124,58,237,0.55);}
        .save-btn:disabled{opacity:0.5;cursor:not-allowed;}
        .section{background:var(--bg-glass);border:1px solid var(--border);border-radius:20px;padding:1.5rem;margin-bottom:1.25rem;}
        .section-title{font-size:1rem;font-weight:700;color:var(--text);margin-bottom:1.25rem;display:flex;align-items:center;gap:0.5rem;}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>Your Profile</h1>
        <p style={{ color: 'var(--text-3)', fontSize: '0.9rem' }}>A complete profile gets better buddy matches</p>
      </div>

      {/* Completion steps */}
      <div className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span style={{ fontWeight: 700, color: '#A78BFA', fontSize: '0.95rem' }}>Profile completion</span>
          <span style={{ fontWeight: 800, color: '#A78BFA', fontSize: '1.1rem' }}>{completionPct}%</span>
        </div>
        <div style={{ height: 6, background: 'rgba(124,58,237,0.15)', borderRadius: 99, overflow: 'hidden', marginBottom: '1rem' }}>
          <div style={{ height: '100%', width: `${completionPct}%`, background: 'linear-gradient(90deg,#7C3AED,#EC4899)', borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem' }}>
          {steps.map(({ label, done, icon }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', borderRadius: 10, background: done ? 'rgba(16,185,129,0.06)' : 'var(--bg-glass)', border: `1px solid ${done ? 'rgba(16,185,129,0.2)' : 'var(--bg-glass-hover)'}` }}>
              <span style={{ fontSize: '0.9rem' }}>{done ? '✅' : icon}</span>
              <span style={{ fontSize: '0.78rem', color: done ? '#10B981' : 'var(--text-3)', fontWeight: done ? 600 : 400 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Photo section */}
      <div className="section">
        <div className="section-title">📸 Profile Photo</div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Current photo */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ width: 100, height: 100, borderRadius: 20, overflow: 'hidden', border: '2px solid rgba(124,58,237,0.4)', cursor: 'pointer', position: 'relative' }} onClick={() => fileInputRef.current?.click()}>
              {previewPhoto ? (
                <img src={previewPhoto} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>
                  {user?.name?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                <span style={{ fontSize: '1.5rem' }}>📷</span>
              </div>
            </div>
            {photoUploading && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(8,8,18,0.8)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite' }} />
              </div>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 180 }}>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => processPhoto(e.target.files[0])} />
            <div className={`photo-drop ${isDragging ? 'drag' : ''}`} onClick={() => fileInputRef.current?.click()} onDrop={e => { e.preventDefault(); setIsDragging(false); processPhoto(e.dataTransfer.files[0]); }} onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>📸</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', fontWeight: 600, marginBottom: '0.2rem' }}>Click or drag & drop</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>JPG, PNG · Max 2MB</p>
            </div>
            {previewPhoto && (
              <button onClick={removePhoto} disabled={photoUploading} style={{ marginTop: '0.5rem', width: '100%', padding: '0.45rem', borderRadius: 8, border: '1px solid rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.06)', color: '#FCA5A5', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Basic info */}
      <div className="section">
        <div className="section-title">👤 Basic Information</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="p-label">Full Name *</label>
            <input className={`p-input ${errors.name ? 'err' : ''}`} value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setErrors(p => ({ ...p, name: '' })); }} placeholder="Your full name" />
            {errors.name && <p style={{ fontSize: '0.78rem', color: '#FCA5A5', marginTop: '0.3rem' }}>⚠ {errors.name}</p>}
          </div>
          <div>
            <label className="p-label">Bio <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>({form.bio.length}/200)</span></label>
            <textarea className={`p-input ${errors.bio ? 'err' : ''}`} value={form.bio} onChange={e => { setForm({ ...form, bio: e.target.value }); setErrors(p => ({ ...p, bio: '' })); }} placeholder="Tell other students about yourself..." rows={3} style={{ resize: 'vertical', minHeight: 80 }} />
            {errors.bio && <p style={{ fontSize: '0.78rem', color: '#FCA5A5', marginTop: '0.3rem' }}>⚠ {errors.bio}</p>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="p-label">Faculty</label>
              <select className="p-input" value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })}>
                <option value="">Select faculty</option>
                {FACULTIES.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="p-label">Academic Year</label>
              <select className="p-input" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                <option value="">Select year</option>
                {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Interests */}
      <div className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="section-title" style={{ marginBottom: 0 }}>✨ Your Interests *</div>
          {form.interests.length > 0 && (
            <span style={{ fontSize: '0.82rem', color: '#10B981', fontWeight: 600 }}>✓ {form.interests.length} selected</span>
          )}
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: '1rem' }}>Used for buddy matching — the more accurate, the better your matches!</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.6rem', marginBottom: '0.75rem' }}>
          {INTERESTS.map(({ id, label, emoji }) => (
            <button key={id} type="button" className={`interest-btn ${form.interests.includes(id) ? 'sel' : ''}`} onClick={() => toggleInterest(id)}>
              <span style={{ fontSize: '1.4rem' }}>{emoji}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        {errors.interests && <p style={{ fontSize: '0.78rem', color: '#FCA5A5' }}>⚠ {errors.interests}</p>}
      </div>

      <button className="save-btn" onClick={handleSave} disabled={saving}>
        {saving ? (
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
            Saving...
          </span>
        ) : 'Save Profile ✓'}
      </button>
    </div>
  );
}


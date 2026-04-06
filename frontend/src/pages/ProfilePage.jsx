import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../utils/api';

const INTERESTS = [
  { id: 'sports',      label: 'Sports',       emoji: '🏀' },
  { id: 'music',       label: 'Music',        emoji: '🎵' },
  { id: 'tech',        label: 'Tech',         emoji: '💻' },
  { id: 'art',         label: 'Art',          emoji: '🎨' },
  { id: 'gaming',      label: 'Gaming',       emoji: '🎮' },
  { id: 'photography', label: 'Photography',  emoji: '📸' },
  { id: 'food',        label: 'Food',         emoji: '🍜' },
  { id: 'other',       label: 'Other',        emoji: '✨' },
];

export default function ProfilePage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '', bio: '', faculty: '', year: '', interests: [],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Load user data
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        faculty: user.faculty || '',
        year: user.year || '',
        interests: user.interests || [],
      });
      setPreviewPhoto(user.profilePhoto || null);
    }
  }, [user]);

  const toggleInterest = (id) => {
    setForm(prev => ({
      ...prev,
      interests: prev.interests.includes(id)
        ? prev.interests.filter(i => i !== id)
        : [...prev.interests, id],
    }));
    if (errors.interests) setErrors(prev => ({ ...prev, interests: '' }));
  };

  // ── Photo handling ──────────────────────────────────────────────────────
  const processPhoto = (file) => {
    if (!file) return;

    // Validate type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, etc.)');
      return;
    }

    // Validate size — 2MB max
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image too large. Please choose an image under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target.result;
      setPreviewPhoto(base64);
      await uploadPhoto(base64);
    };
    reader.readAsDataURL(file);
  };

  const uploadPhoto = async (base64) => {
    setPhotoUploading(true);
    try {
      await api.patch('/users/me/photo', { photoBase64: base64 });
      // Update localStorage user
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      stored.profilePhoto = base64;
      localStorage.setItem('matchu_user', JSON.stringify(stored));
      toast.success('Profile photo updated! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload photo');
      setPreviewPhoto(user?.profilePhoto || null);
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleFileInput = (e) => processPhoto(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processPhoto(e.dataTransfer.files[0]);
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const removePhoto = async () => {
    setPreviewPhoto(null);
    setPhotoUploading(true);
    try {
      await api.patch('/users/me/photo', { photoBase64: '' });
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      stored.profilePhoto = '';
      localStorage.setItem('matchu_user', JSON.stringify(stored));
      toast.info('Profile photo removed');
    } catch {
      toast.error('Failed to remove photo');
    } finally {
      setPhotoUploading(false);
    }
  };

  // ── Profile save ────────────────────────────────────────────────────────
  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      errs.name = 'Name must be at least 2 characters';
    if (form.bio.length > 200)
      errs.bio = 'Bio must be under 200 characters';
    if (form.interests.length === 0)
      errs.interests = 'Please select at least one interest';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', form);
      // Update localStorage
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      const updated = { ...stored, ...data };
      localStorage.setItem('matchu_user', JSON.stringify(updated));
      toast.success('Profile saved successfully! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  // Profile completion
  const fields = [!!form.name, !!form.bio, form.interests.length > 0, !!form.faculty, !!form.year, !!previewPhoto];
  const completionPct = Math.round((fields.filter(Boolean).length / fields.length) * 100);

  return (
    <div className="page fade-up" style={{ maxWidth: 680, margin: '0 auto' }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        @keyframes spin{from{transform:rotate(0deg);}to{transform:rotate(360deg);}}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.6;}}
        .profile-input{width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F8F8FF;padding:0.85rem 1rem;font-size:0.95rem;transition:all 0.2s;outline:none;font-family:inherit;}
        .profile-input:focus{border-color:#7C3AED;background:rgba(124,58,237,0.08);box-shadow:0 0 0 3px rgba(124,58,237,0.12);}
        .profile-input::placeholder{color:rgba(248,248,255,0.25);}
        .profile-input.error{border-color:rgba(239,68,68,0.5);background:rgba(239,68,68,0.05);}
        .interest-btn{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:0.85rem 0.5rem;border-radius:14px;border:1px solid rgba(255,255,255,0.07);background:rgba(255,255,255,0.03);cursor:pointer;transition:all 0.2s;font-family:inherit;color:rgba(248,248,255,0.5);font-size:0.78rem;font-weight:500;}
        .interest-btn:hover{border-color:rgba(124,58,237,0.3);background:rgba(124,58,237,0.06);}
        .interest-btn.selected{border-color:rgba(124,58,237,0.6);background:rgba(124,58,237,0.15);color:#A78BFA;box-shadow:0 0 16px rgba(124,58,237,0.15);}
        .photo-drop{border:2px dashed rgba(124,58,237,0.3);border-radius:16px;padding:1.5rem;text-align:center;cursor:pointer;transition:all 0.2s;background:rgba(124,58,237,0.04);}
        .photo-drop:hover,.photo-drop.drag{border-color:rgba(124,58,237,0.6);background:rgba(124,58,237,0.1);}
        .save-btn{width:100%;padding:1rem;border-radius:14px;border:none;background:linear-gradient(135deg,#7C3AED,#EC4899);color:#fff;font-size:1rem;font-weight:700;cursor:pointer;transition:all 0.25s;font-family:inherit;box-shadow:0 4px 24px rgba(124,58,237,0.4);}
        .save-btn:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 40px rgba(124,58,237,0.55);}
        .save-btn:disabled{opacity:0.5;cursor:not-allowed;}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.3rem' }}>Your Profile</h1>
        <p style={{ color: 'rgba(248,248,255,0.4)', fontSize: '0.9rem' }}>Update your info to get better buddy matches</p>
      </div>

      {/* Profile completion */}
      <div style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: 16, padding: '1rem 1.25rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <span style={{ fontWeight: 600, color: '#A78BFA' }}>Profile completion</span>
          <span style={{ color: '#A78BFA', fontWeight: 700 }}>{completionPct}%</span>
        </div>
        <div style={{ height: 6, background: 'rgba(124,58,237,0.15)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${completionPct}%`, background: 'linear-gradient(90deg,#7C3AED,#EC4899)', borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.34,1.56,0.64,1)' }} />
        </div>
        {completionPct < 100 && (
          <p style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.35)', marginTop: '0.5rem' }}>
            {!previewPhoto && '📸 Add a profile photo · '}
            {!form.bio && '✏️ Add a bio · '}
            {!form.faculty && '🎓 Add your faculty'}
          </p>
        )}
      </div>

      {/* ── PROFILE PHOTO SECTION ── */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '1.5rem', marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#F8F8FF' }}>Profile Photo</h2>

        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Current photo / avatar */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ width: 96, height: 96, borderRadius: 20, overflow: 'hidden', border: '2px solid rgba(124,58,237,0.4)', position: 'relative', cursor: 'pointer' }}
              onClick={() => fileInputRef.current?.click()}>
              {previewPhoto ? (
                <img src={previewPhoto} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 800, color: '#fff' }}>
                  {user?.name?.charAt(0).toUpperCase() || '?'}
                </div>
              )}
              {/* Hover overlay */}
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = 1}
                onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                <span style={{ fontSize: '1.5rem' }}>📷</span>
              </div>
            </div>
            {/* Upload loading indicator */}
            {photoUploading && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(8,8,18,0.8)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', border: '3px solid rgba(124,58,237,0.3)', borderTopColor: '#7C3AED', animation: 'spin 0.8s linear infinite' }} />
              </div>
            )}
          </div>

          {/* Upload area */}
          <div style={{ flex: 1, minWidth: 200 }}>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileInput} />

            <div
              className={`photo-drop ${isDragging ? 'drag' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>📸</div>
              <p style={{ fontSize: '0.88rem', color: 'rgba(248,248,255,0.6)', fontWeight: 600, marginBottom: '0.3rem' }}>
                Click to upload or drag & drop
              </p>
              <p style={{ fontSize: '0.78rem', color: 'rgba(248,248,255,0.3)' }}>
                JPG, PNG, GIF · Max 2MB
              </p>
            </div>

            {previewPhoto && (
              <button onClick={removePhoto} disabled={photoUploading} style={{ marginTop: '0.6rem', width: '100%', padding: '0.5rem', borderRadius: 10, border: '1px solid rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.06)', color: '#FCA5A5', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── BASIC INFO ── */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '1.5rem', marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: '#F8F8FF' }}>Basic Information</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Name */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(248,248,255,0.5)' }}>
              Full Name *
            </label>
            <input
              className={`profile-input ${errors.name ? 'error' : ''}`}
              value={form.name}
              onChange={e => { setForm({ ...form, name: e.target.value }); setErrors(p => ({ ...p, name: '' })); }}
              placeholder="Your full name"
            />
            {errors.name && <p style={{ fontSize: '0.78rem', color: '#FCA5A5', marginTop: '0.3rem' }}>⚠ {errors.name}</p>}
          </div>

          {/* Bio */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(248,248,255,0.5)' }}>
              Bio <span style={{ color: 'rgba(248,248,255,0.3)', fontWeight: 400 }}>({form.bio.length}/200)</span>
            </label>
            <textarea
              className={`profile-input ${errors.bio ? 'error' : ''}`}
              value={form.bio}
              onChange={e => { setForm({ ...form, bio: e.target.value }); setErrors(p => ({ ...p, bio: '' })); }}
              placeholder="Tell other students about yourself..."
              rows={3}
              style={{ resize: 'vertical', minHeight: 80 }}
            />
            {errors.bio && <p style={{ fontSize: '0.78rem', color: '#FCA5A5', marginTop: '0.3rem' }}>⚠ {errors.bio}</p>}
          </div>

          {/* Faculty + Year */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(248,248,255,0.5)' }}>Faculty</label>
              <select className="profile-input" value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })}>
                <option value="">Select faculty</option>
                <option>Faculty of Computing</option>
                <option>Faculty of Engineering</option>
                <option>Faculty of Business</option>
                <option>Faculty of Science</option>
                <option>Faculty of Humanities</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(248,248,255,0.5)' }}>Academic Year</label>
              <select className="profile-input" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                <option value="">Select year</option>
                {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── INTERESTS ── */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#F8F8FF' }}>Your Interests *</h2>
          {form.interests.length > 0 && (
            <span style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>
              ✓ {form.interests.length} selected
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.6rem', marginBottom: '0.75rem' }}>
          {INTERESTS.map(({ id, label, emoji }) => (
            <button key={id} type="button" className={`interest-btn ${form.interests.includes(id) ? 'selected' : ''}`} onClick={() => toggleInterest(id)}>
              <span style={{ fontSize: '1.4rem' }}>{emoji}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        {errors.interests && <p style={{ fontSize: '0.78rem', color: '#FCA5A5' }}>⚠ {errors.interests}</p>}
      </div>

      {/* Save button */}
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

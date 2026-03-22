import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const INTERESTS = ['sports', 'music', 'tech', 'art', 'gaming', 'photography', 'food', 'other'];
const FACULTIES = [
  'Faculty of Computing',
  'Faculty of Engineering',
  'Faculty of Business',
  'Faculty of Science',
  'Faculty of Humanities',
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    bio: '',
    faculty: '',
    year: '',
    interests: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Load current profile data
  useEffect(() => {
    api.get('/users/me')
      .then(({ data }) => {
        setForm({
          name: data.name || '',
          bio: data.bio || '',
          faculty: data.faculty || '',
          year: data.year || '',
          interests: data.interests || [],
        });
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const toggleInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validations
    if (!form.name.trim()) return setError('Name is required');
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters');
    if (form.interests.length === 0) return setError('Please select at least one interest for buddy matching');
    if (form.bio.length > 200) return setError('Bio must be under 200 characters');

    setSaving(true);
    try {
      await api.patch('/users/me', form);
      setSuccess('Profile updated successfully!');
      // Update local storage user
      const stored = JSON.parse(localStorage.getItem('matchu_user') || '{}');
      localStorage.setItem('matchu_user', JSON.stringify({ ...stored, ...form }));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="page" style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: '4rem' }}>
      Loading profile...
    </div>
  );

  return (
    <div className="page fade-in" style={{ maxWidth: 680 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {/* Avatar */}
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), var(--accent))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.8rem',
          flexShrink: 0, boxShadow: '0 0 0 4px rgba(108,71,255,0.2)',
        }}>
          {form.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{form.name || 'Your Profile'}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            {user?.email}
          </p>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div style={{
          background: 'rgba(34,197,94,0.1)', border: '1px solid var(--success)',
          borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
          marginBottom: '1.25rem', fontSize: '0.9rem', color: 'var(--success)',
        }}>
          ✓ {success}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid var(--error)',
          borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
          marginBottom: '1.25rem', fontSize: '0.9rem', color: 'var(--error)',
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            Basic Information
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Full Name *
              </label>
              <input
                required
                placeholder="Your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={50}
              />
              {form.name.length > 0 && form.name.length < 2 && (
                <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>
                  Name must be at least 2 characters
                </p>
              )}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Bio <span style={{ fontWeight: 400 }}>({form.bio.length}/200)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Tell others about yourself..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                maxLength={200}
                style={{ resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Faculty
                </label>
                <select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })}>
                  <option value="">Select faculty</option>
                  {FACULTIES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Year
                </label>
                <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                  <option value="">Select year</option>
                  {[1, 2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.3rem' }}>
            Your Interests *
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            These are used to match you with compatible buddies. Select at least one.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {INTERESTS.map((interest) => {
              const selected = form.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  style={{
                    padding: '0.45rem 1rem', borderRadius: '99px',
                    fontSize: '0.85rem', border: '1px solid', cursor: 'pointer',
                    transition: 'all 0.15s', textTransform: 'capitalize',
                    borderColor: selected ? 'var(--primary)' : 'var(--border)',
                    background: selected ? 'rgba(108,71,255,0.15)' : 'transparent',
                    color: selected ? 'var(--primary-light)' : 'var(--text-muted)',
                    fontWeight: selected ? 600 : 400,
                  }}
                >
                  {selected && '✓ '}{interest}
                </button>
              );
            })}
          </div>
          {form.interests.length === 0 && (
            <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.75rem' }}>
              Please select at least one interest
            </p>
          )}
          {form.interests.length > 0 && (
            <p style={{ fontSize: '0.78rem', color: 'var(--success)', marginTop: '0.75rem' }}>
              {form.interests.length} interest{form.interests.length > 1 ? 's' : ''} selected
            </p>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-outline"
          >
            ← Back to Dashboard
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ minWidth: 140, justifyContent: 'center' }}
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
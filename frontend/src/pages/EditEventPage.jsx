import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['sports', 'music', 'tech', 'art', 'gaming', 'photography', 'food', 'other'];

export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '', description: '', category: '',
    date: '', location: '', maxParticipants: 20,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [participantCount, setParticipantCount] = useState(0);

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(({ data }) => {
        // Business Rule: Only creator can edit
        if (data.createdBy?._id !== user?._id) {
          alert('You are not authorized to edit this event');
          navigate('/events/my-events');
          return;
        }
        setParticipantCount(data.participants?.length || 0);
        // Format date for datetime-local input
        const dateVal = new Date(data.date).toISOString().slice(0, 16);
        setForm({
          title: data.title || '',
          description: data.description || '',
          category: data.category || '',
          date: dateVal,
          location: data.location || '',
          maxParticipants: data.maxParticipants || 20,
        });
      })
      .catch(() => {
        setError('Event not found');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!form.title.trim()) return setError('Event title is required');
    if (form.title.trim().length < 3) return setError('Title must be at least 3 characters');
    if (!form.description.trim()) return setError('Description is required');
    if (!form.category) return setError('Please select a category');
    if (!form.location.trim()) return setError('Location is required');
    if (new Date(form.date) < new Date()) return setError('Event date must be in the future');
    if (form.maxParticipants < 2 || form.maxParticipants > 20) return setError('Maximum participants must be between 2 and 20');
    if (form.maxParticipants < participantCount) return setError(`Cannot set max participants below current count (${participantCount})`);

    setSaving(true);
    try {
      await api.put(`/events/${id}`, form);
      navigate(`/events/my-events`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating event');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page" style={{ color: 'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="page fade-in" style={{ maxWidth: 600 }}>
      <button onClick={() => navigate('/events/my-events')} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
        ← Back to My Events
      </button>

      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1.5rem' }}>Edit Event</h1>

      <div className="card">
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--error)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--error)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Title */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Event Title * <span style={{ fontSize: '0.75rem' }}>({form.title.length}/100)</span>
            </label>
            <input
              required
              placeholder="e.g. SLIIT Sports Day 2026"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={100}
            />
            {form.title.length > 0 && form.title.length < 3 && (
              <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>Title must be at least 3 characters</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Description * <span style={{ fontSize: '0.75rem' }}>({form.description.length}/500)</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="Describe your event..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={500}
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Category & Max Participants */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Category *</label>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Max Participants * <span style={{ fontSize: '0.75rem' }}>(2-20)</span>
              </label>
              <input
                type="number" required min={2} max={20}
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: parseInt(e.target.value) })}
              />
              {participantCount > 0 && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                  Currently {participantCount} participant{participantCount !== 1 ? 's' : ''} joined
                </p>
              )}
            </div>
          </div>

          {/* Date & Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date & Time *</label>
              <input
                type="datetime-local" required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {form.date && new Date(form.date) < new Date() && (
                <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>Date must be in the future</p>
              )}
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Location *</label>
              <input
                required
                placeholder="e.g. SLIIT Main Hall"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => navigate('/events/my-events')} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
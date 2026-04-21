import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const CATEGORIES = ['sports', 'music', 'tech', 'art', 'gaming', 'photography', 'food', 'other'];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', category: '',
    date: '', location: '', maxParticipants: 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

    setLoading(true);
    try {
      const { data } = await api.post('/events', form);
      navigate(`/events/my-events`);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating event');
    } finally {
      setLoading(false); }
  };

  return (
    <div className="page fade-in" style={{ maxWidth: 600 }}>
      <button onClick={() => navigate('/events/my-events')} className="btn btn-outline btn-sm" style={{ marginBottom: '1.25rem' }}>
        ← Back to My Events
      </button>

      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Create Event</h1>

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
              <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>
                Title must be at least 3 characters
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Description * <span style={{ fontSize: '0.75rem' }}>({form.description.length}/500)</span>
            </label>
            <textarea
              required rows={3}
              placeholder="What is this event about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={500}
              style={{ resize: 'vertical' }}
            />
            {form.description.length === 0 && (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                Required — describe your event
              </p>
            )}
          </div>

          {/* Category & Max Participants */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Category *
              </label>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ textTransform: 'capitalize' }}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Max Participants * <span style={{ fontSize: '0.75rem' }}>(2–20)</span>
              </label>
              <input
                type="number" required min={2} max={20}
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: parseInt(e.target.value) })}
              />
              {(form.maxParticipants < 2 || form.maxParticipants > 20) && (
                <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>
                  Must be between 2 and 20
                </p>
              )}
            </div>
          </div>

          {/* Date & Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Date & Time *
              </label>
              <input
                type="datetime-local" required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
              {form.date && new Date(form.date) < new Date() && (
                <p style={{ fontSize: '0.78rem', color: 'var(--error)', marginTop: '0.3rem' }}>
                  Date must be in the future
                </p>
              )}
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Location *
              </label>
              <input
                required
                placeholder="e.g. SLIIT Main Hall"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit" className="btn btn-primary"
            style={{ justifyContent: 'center', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
}

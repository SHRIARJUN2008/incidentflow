import { useState } from 'react';

const INITIAL_FORM = {
  title: '',
  service: '',
  severity: 'medium',
  assignee: '',
  description: '',
};

export default function IncidentForm({ onSubmit, onClose, submitting }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!form.service.trim()) {
      setError('Affected service is required.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    try {
      await onSubmit({
        title: form.title.trim(),
        service: form.service.trim(),
        severity: form.severity,
        assignee: form.assignee.trim() || 'Unassigned',
        description: form.description.trim(),
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      const detailMsg = err.details?.map((d) => d.message).join(' ');
      setError(detailMsg || err.message);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-incident-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="new-incident-title">Log New Incident</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          {error && <div className="alert alert-error">{error}</div>}

          <label className="field">
            <span>Title *</span>
            <input
              type="text"
              className="input"
              placeholder="e.g., Checkout API 504 timeouts"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>

          <div className="form-row">
            <label className="field">
              <span>Affected Service *</span>
              <input
                type="text"
                className="input"
                placeholder="e.g., payments-api"
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                required
              />
            </label>

            <label className="field">
              <span>Severity</span>
              <select
                className="select"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Assignee</span>
            <input
              type="text"
              className="input"
              placeholder="e.g., Arjun (leave blank for Unassigned)"
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Description *</span>
            <textarea
              className="textarea"
              rows="4"
              placeholder="Describe symptoms, impact, and initial observations..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

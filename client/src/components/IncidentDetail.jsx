import { useEffect, useState } from 'react';

const STATUS_OPTIONS = ['open', 'investigating', 'mitigated', 'resolved'];

export default function IncidentDetail({
  incident,
  onUpdate,
  onAddNote,
  onDelete,
  onClose,
}) {
  const [status, setStatus] = useState(incident.status);
  const [assignee, setAssignee] = useState(incident.assignee);
  const [rootCause, setRootCause] = useState(incident.rootCause || '');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteMessage, setNoteMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatus(incident.status);
    setAssignee(incident.assignee);
    setRootCause(incident.rootCause || '');
    setError('');
  }, [incident]);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onUpdate(incident._id, {
        status,
        assignee: assignee.trim() || 'Unassigned',
        rootCause: rootCause.trim(),
        updatedBy: assignee.trim() || 'Engineer',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!noteAuthor.trim() || noteMessage.trim().length < 2) {
      setError('Provide both your name and an update message (min 2 chars).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onAddNote(incident._id, {
        author: noteAuthor.trim(),
        message: noteMessage.trim(),
      });
      setNoteMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="panel detail-panel" aria-label="Incident Details">
      <div className="detail-header">
        <div>
          <div className="card-top">
            <span className={`badge badge-sev-${incident.severity}`}>{incident.severity}</span>
            <span className={`badge badge-status-${incident.status}`}>{incident.status}</span>
          </div>
          <h2>{incident.title}</h2>
          <p className="detail-service">Affected service: <strong>{incident.service}</strong></p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close detail">
          ✕
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <p className="detail-description">{incident.description}</p>

      <form onSubmit={handleSaveChanges} className="form-stack detail-section">
        <h3>Triage &amp; Resolution</h3>
        <div className="form-row">
          <label className="field">
            <span>Status</span>
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Assignee</span>
            <input
              type="text"
              className="input"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Root Cause / Mitigation Notes</span>
          <textarea
            className="textarea"
            rows="2"
            placeholder="Document root cause or mitigation steps..."
            value={rootCause}
            onChange={(e) => setRootCause(e.target.value)}
          />
        </label>

        <div className="detail-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Updates'}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={async () => {
              if (window.confirm('Are you sure you want to delete this incident? This action cannot be undone.')) {
                await onDelete(incident._id);
              }
            }}
            disabled={saving}
          >
            Delete
          </button>
        </div>
      </form>

      <div className="detail-section">
        <h3>Timeline ({incident.timeline?.length || 0})</h3>
        <ul className="timeline-list">
          {(incident.timeline || [])
            .slice()
            .reverse()
            .map((entry) => (
              <li key={entry._id} className="timeline-item">
                <div className="timeline-meta">
                  <strong>{entry.author}</strong>
                  <span>{new Date(entry.createdAt).toLocaleString()}</span>
                </div>
                <p>{entry.message}</p>
              </li>
            ))}
        </ul>

        <form onSubmit={handleNoteSubmit} className="form-stack note-form">
          <input
            type="text"
            className="input"
            placeholder="Your name"
            value={noteAuthor}
            onChange={(e) => setNoteAuthor(e.target.value)}
          />
          <div className="note-row">
            <input
              type="text"
              className="input"
              placeholder="Add timeline update..."
              value={noteMessage}
              onChange={(e) => setNoteMessage(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary" disabled={saving}>
              Post
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}

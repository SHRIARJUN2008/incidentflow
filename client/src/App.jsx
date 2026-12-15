import { useCallback, useEffect, useState } from 'react';
import {
  addTimelineNote,
  createIncident,
  deleteIncident,
  fetchIncidents,
  updateIncident,
} from './api/incidentApi';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import IncidentDetail from './components/IncidentDetail';
import IncidentForm from './components/IncidentForm';
import IncidentList from './components/IncidentList';
import StatsBar from './components/StatsBar';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({ total: 0, open: 0, critical: 0, resolved: 0 });
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    severity: 'all',
    sort: '-createdAt',
  });
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setErrorBanner('');
    try {
      const res = await fetchIncidents(filters);
      setIncidents(res.data);
      setStats(res.stats);
      setSelectedIncident((prev) =>
        prev ? res.data.find((item) => item._id === prev._id) || null : null
      );
    } catch (err) {
      setErrorBanner(err.message || 'Failed to load incidents.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadIncidents();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadIncidents]);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      const res = await createIncident(payload);
      setShowCreateModal(false);
      await loadIncidents();
      setSelectedIncident(res.data);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (id, payload) => {
    const res = await updateIncident(id, payload);
    setSelectedIncident(res.data);
    await loadIncidents();
  };

  const handleAddNote = async (id, payload) => {
    const res = await addTimelineNote(id, payload);
    setSelectedIncident(res.data);
    await loadIncidents();
  };

  const handleDelete = async (id) => {
    await deleteIncident(id);
    setSelectedIncident(null);
    await loadIncidents();
  };

  return (
    <div className="app-shell">
      <Header onNewIncident={() => setShowCreateModal(true)} />

      <main className="main-content">
        <StatsBar stats={stats} />
        <FilterBar filters={filters} onChange={setFilters} />

        {errorBanner && (
          <div className="alert alert-error">
            <span>{errorBanner}</span>
            <button type="button" className="btn btn-secondary" onClick={loadIncidents}>
              Retry
            </button>
          </div>
        )}

        <div className={`workspace-grid ${selectedIncident ? 'with-detail' : ''}`}>
          <IncidentList
            incidents={incidents}
            selectedId={selectedIncident?._id}
            onSelect={setSelectedIncident}
            loading={loading}
          />

          {selectedIncident && (
            <IncidentDetail
              incident={selectedIncident}
              onUpdate={handleUpdate}
              onAddNote={handleAddNote}
              onDelete={handleDelete}
              onClose={() => setSelectedIncident(null)}
            />
          )}
        </div>
      </main>

      {showCreateModal && (
        <IncidentForm
          onSubmit={handleCreate}
          onClose={() => setShowCreateModal(false)}
          submitting={submitting}
        />
      )}
    </div>
  );
}

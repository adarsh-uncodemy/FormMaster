import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectApi, runApi } from '../api';

const SUITES = [
  { id: 'smoke', label: 'Smoke' },
  { id: 'forms', label: 'Forms' },
  { id: 'validation', label: 'Validation' },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', baseUrl: '' });
  const [busy, setBusy] = useState(false);
  const [runBusy, setRunBusy] = useState(null);
  const [selectedSuites, setSelectedSuites] = useState(['smoke', 'forms']);
  const [message, setMessage] = useState('');

  const load = () =>
    projectApi
      .list()
      .then((d) => setProjects(d.projects || []))
      .catch((err) => setError(err.message));

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await projectApi.create(form);
      setForm({ name: '', description: '', baseUrl: '' });
      setShowForm(false);
      await load();
      setMessage('Project created');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id) => {
    if (!confirm('Delete this project and its runs?')) return;
    try {
      await projectApi.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const launchRun = async (project) => {
    setRunBusy(project._id);
    setMessage('');
    setError('');
    try {
      const { run } = await runApi.create({
        projectId: project._id,
        suites: selectedSuites,
      });
      setMessage(`Run started (${run.status}). Open it from Dashboard when ready.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setRunBusy(null);
    }
  };

  const toggleSuite = (id) => {
    setSelectedSuites((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  if (loading) return <div className="page">Loading projects…</div>;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Projects</h1>
          <p className="muted">Workspaces with a base URL you are authorized to test.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : 'New project'}
        </button>
      </div>

      {message && <div className="alert success">{message}</div>}
      {error && <div className="alert error">{error}</div>}

      {showForm && (
        <form className="card form-grid" onSubmit={onCreate}>
          <h2>Create project</h2>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              maxLength={120}
            />
          </label>
          <label>
            Base URL
            <input
              type="url"
              placeholder="https://example.com"
              value={form.baseUrl}
              onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
              required
            />
          </label>
          <label className="full">
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              maxLength={500}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save project'}
          </button>
        </form>
      )}

      <div className="card">
        <h2>Suite selection for new runs</h2>
        <div className="suite-row">
          {SUITES.map((s) => (
            <label key={s.id} className="check">
              <input
                type="checkbox"
                checked={selectedSuites.includes(s.id)}
                onChange={() => toggleSuite(s.id)}
              />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      {projects.length === 0 ? (
        <p className="muted">No projects yet. Create one to start testing.</p>
      ) : (
        <div className="project-grid">
          {projects.map((p) => (
            <div key={p._id} className="card project-card">
              <h3>{p.name}</h3>
              <p className="mono truncate">{p.baseUrl}</p>
              {p.description && <p className="muted">{p.description}</p>}
              <div className="card-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={runBusy === p._id || selectedSuites.length === 0}
                  onClick={() => launchRun(p)}
                >
                  {runBusy === p._id ? 'Starting…' : 'Run tests'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onDelete(p._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

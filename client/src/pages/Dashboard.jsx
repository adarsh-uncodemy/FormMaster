import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { runApi, projectApi } from '../api';

export default function Dashboard() {
  const [runs, setRuns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([runApi.list(), projectApi.list()])
      .then(([r, p]) => {
        setRuns(r.runs || []);
        setProjects(p.projects || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page">Loading dashboard…</div>;
  if (error) return <div className="page alert error">{error}</div>;

  const recent = runs.slice(0, 8);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Recent test runs and project overview.</p>
        </div>
        <Link to="/projects" className="btn btn-primary">
          Manage projects
        </Link>
      </div>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-label">Projects</span>
          <span className="stat-value">{projects.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total runs</span>
          <span className="stat-value">{runs.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <span className="stat-value">
            {runs.filter((r) => r.status === 'completed').length}
          </span>
        </div>
      </div>

      <section className="card">
        <h2>Recent runs</h2>
        {recent.length === 0 ? (
          <p className="muted">No runs yet. Create a project and launch a test.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Target</th>
                  <th>Status</th>
                  <th>Summary</th>
                  <th>When</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((run) => (
                  <tr key={run._id}>
                    <td className="mono truncate">{run.targetUrl}</td>
                    <td>
                      <span className={`badge status-${run.status}`}>{run.status}</span>
                    </td>
                    <td>
                      {run.summary
                        ? `${run.summary.passed}/${run.summary.total} passed`
                        : '—'}
                    </td>
                    <td>{new Date(run.createdAt).toLocaleString()}</td>
                    <td>
                      <Link to={`/runs/${run._id}`} className="link">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { runApi } from '../api';

export default function RunDetail() {
  const { id } = useParams();
  const [run, setRun] = useState(null);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    runApi
      .get(id)
      .then((d) => {
        setRun(d.run);
        setResults(d.results || []);
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    load().finally(() => setLoading(false));
    const t = setInterval(() => {
      if (run && (run.status === 'queued' || run.status === 'running')) load();
    }, 2500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, run?.status]);

  if (loading) return <div className="page">Loading run…</div>;
  if (error) return <div className="page alert error">{error}</div>;
  if (!run) return null;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link to="/" className="link">
            ← Dashboard
          </Link>
          <h1>Test run</h1>
          <p className="mono">{run.targetUrl}</p>
        </div>
        <span className={`badge status-${run.status}`}>{run.status}</span>
      </div>

      <div className="stats">
        <div className="stat-card">
          <span className="stat-label">Passed</span>
          <span className="stat-value ok">{run.summary?.passed ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Failed</span>
          <span className="stat-value bad">{run.summary?.failed ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Skipped</span>
          <span className="stat-value">{run.summary?.skipped ?? 0}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Duration</span>
          <span className="stat-value">
            {run.durationMs != null ? `${(run.durationMs / 1000).toFixed(1)}s` : '—'}
          </span>
        </div>
      </div>

      {run.errorMessage && <div className="alert error">{run.errorMessage}</div>}

      <section className="card">
        <h2>Case results</h2>
        {results.length === 0 ? (
          <p className="muted">
            {run.status === 'queued' || run.status === 'running'
              ? 'Waiting for results…'
              : 'No case results.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Suite</th>
                  <th>Case</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id}>
                    <td>{r.suite}</td>
                    <td>{r.title}</td>
                    <td>
                      <span className={`badge status-${r.status}`}>{r.status}</span>
                    </td>
                    <td>{r.durationMs} ms</td>
                    <td className="small">
                      {r.errorMessage || (r.metadata && JSON.stringify(r.metadata))}
                      {r.screenshotPath && (
                        <>
                          {' '}
                          <a href={`/${r.screenshotPath}`} target="_blank" rel="noreferrer">
                            screenshot
                          </a>
                        </>
                      )}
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

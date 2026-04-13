import { useMemo, useState, useEffect } from 'react';

const VALID_USER = {
  email: 'admin@example.com',
  password: 'Secure1234'
};

const LOCATIONS = [
  'Living Room',
  'Kitchen',
  'Bedroom',
  'Terrace',
  'Hall'
];

const generateSensorData = () => {
  const rows = [];
  LOCATIONS.forEach((location) => {
    for (let i = 0; i < 100; i += 1) {
      const base = 3.5 + Math.sin(i / 5) * 0.6;
      let current = base + Math.random() * 0.8 - 0.4;

      if (location === 'Kitchen' && i >= 20 && i <= 25) current += 3.5;
      if (location === 'Terrace' && i >= 30 && i <= 33) current += 4.2;
      if (location === 'Hall' && i >= 50 && i <= 52) current += 4.8;

      if (Math.random() < 0.02) current += Math.random() * 3;

      rows.push({
        id: `${location}-${i}`,
        location,
        time: new Date(2025, 0, 1, i).toISOString(),
        current: Number(current.toFixed(3))
      });
    }
  });
  return rows;
};

const classifyMetric = ({ current, anomalyFlag }) => {
  if (current > 6.0) return 'Over-current';
  if (current < 2.0) return 'Suspicious leakage';
  if (anomalyFlag) return 'Suspicious leakage';
  return 'Stable';
};

const detectAnomalies = (rows) => {
  const currentValues = rows.map((row) => row.current);
  const mean = currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length;
  const variance = currentValues.reduce((sum, value) => sum + (value - mean) ** 2, 0) / currentValues.length;
  const standardDeviation = Math.sqrt(variance);

  return rows.map((row) => {
    const anomalyFlag = Math.abs(row.current - mean) > standardDeviation * 1.8;
    const anomaly_type = classifyMetric({ current: row.current, anomalyFlag });
    const alert_message =
      anomaly_type === 'Over-current'
        ? 'Over-current detected. Reduce load and inspect wiring.'
        : anomaly_type === 'Suspicious leakage'
        ? 'Possible current leakage detected. Check insulation and grounding.'
        : 'Current flow is stable and within expected range.';

    return { ...row, anomaly_type, alert_message, anomalous: anomaly_type !== 'Stable' };
  });
};

function formatTime(value) {
  return new Date(value).toLocaleString();
}

function LineChart({ data }) {
  const points = data.map((item, index) => [index * 4, 120 - item.current * 14]);
  const pathData = points.map((p, index) => `${index === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
  return (
    <svg className="line-chart" viewBox={`0 0 ${Math.max(points.length * 4, 320)} 130`} preserveAspectRatio="none">
      <polyline fill="none" stroke="var(--primary-accent)" strokeWidth="3" points={points.map((p) => p.join(',')).join(' ')} />
      <path d={pathData} fill="none" stroke="var(--primary-accent)" opacity="0.3" strokeWidth="6" />
    </svg>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [page, setPage] = useState('Sensor Input');
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [sensorRows, setSensorRows] = useState(() => detectAnomalies(generateSensorData()));
  const [lastRefresh, setLastRefresh] = useState(new Date().toLocaleString());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const locationData = useMemo(
    () => sensorRows.filter((row) => row.location === selectedLocation),
    [sensorRows, selectedLocation]
  );

  const anomalies = useMemo(
    () => locationData.filter((row) => row.anomalous),
    [locationData]
  );

  const statusCounts = useMemo(() => {
    const counts = { Stable: 0, 'Over-current': 0, 'Suspicious leakage': 0 };
    locationData.forEach((row) => {
      counts[row.anomaly_type] += 1;
    });
    return counts;
  }, [locationData]);

  const handleLogin = (event) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === VALID_USER.email && password.trim() === VALID_USER.password) {
      setLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid email or password.');
    }
  };

  const refreshData = () => {
    setSensorRows(detectAnomalies(generateSensorData()));
    setLastRefresh(new Date().toLocaleString());
  };

  if (!loggedIn) {
    return (
      <div className="app-shell">
        <div className="login-panel card">
          <div className="login-header">
            <h1>Smart Home Wiring Security</h1>
            <p>Securely sign in to monitor wiring current flow, detect anomalies, and review safety alerts.</p>
          </div>

          <form className="login-form" onSubmit={handleLogin}>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" required />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            </label>
            <button type="submit" className="solid-button">Login</button>
            {loginError && <div className="error-box">{loginError}</div>}
          </form>

          <aside className="login-note">
            <div className="login-note-inner">
              <h2>Dashboard Benefits</h2>
              <ul>
                <li>Professional home wiring monitoring</li>
                <li>Location-based anomaly detection</li>
                <li>Safety alerts and remediation advice</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar card">
        <div>
          <h1>Home Wiring Anomaly Dashboard</h1>
          <p className="topbar-subtitle">Monitor the health of home wiring sensors, detect unstable current patterns, and get location-based recommendations.</p>
        </div>
        <div className="topbar-actions">
          <div className="actions-row">
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button className="outline-button" onClick={refreshData}>Refresh Sensor Input</button>
          </div>
          <span className="last-refresh">Last refresh: {lastRefresh}</span>
        </div>
      </header>

      <div className="page-layout">
        <aside className="sidebar card">
          <div className="sidebar-block">
            <h2>Navigation</h2>
            <nav>
              {['Sensor Input', 'Anomaly Detection', 'Alerts & Recommendations'].map((item) => (
                <button
                  key={item}
                  className={item === page ? 'nav-button active' : 'nav-button'}
                  onClick={() => setPage(item)}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          <div className="sidebar-block">
            <h3>System Summary</h3>
            <div className="summary-grid">
              <div className="summary-card">
                <span className="summary-label">Alerts</span>
                <strong>{sensorRows.filter((row) => row.anomalous).length}</strong>
              </div>
              <div className="summary-card">
                <span className="summary-label">Locations</span>
                <strong>{LOCATIONS.length}</strong>
              </div>
              <div className="summary-card">
                <span className="summary-label">Records</span>
                <strong>{sensorRows.length}</strong>
              </div>
            </div>
            <div className="location-picker">
              <label>Select location</label>
              <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
                {LOCATIONS.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        <main className="main-panel">
          {page === 'Sensor Input' && (
            <section className="content-card card">
              <div className="content-header">
                <h2>Phase 1: Sensor Input</h2>
                <p>Live wiring sensor data from the selected location.</p>
              </div>
              <div className="status-grid">
                <div className="status-box">
                  <span>Stable readings</span>
                  <strong>{statusCounts.Stable}</strong>
                </div>
                <div className="status-box warning">
                  <span>Over-current</span>
                  <strong>{statusCounts['Over-current']}</strong>
                </div>
                <div className="status-box danger">
                  <span>Leakage alerts</span>
                  <strong>{statusCounts['Suspicious leakage']}</strong>
                </div>
              </div>
              <div className="chart-panel">
                <LineChart data={locationData.slice(-50)} />
              </div>
              <div className="table-panel">
                <h3>Recent sensor measurements</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Current (A)</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {locationData.slice(-12).map((row) => (
                      <tr key={row.id}>
                        <td>{formatTime(row.time)}</td>
                        <td>{row.current.toFixed(3)}</td>
                        <td>{row.anomaly_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === 'Anomaly Detection' && (
            <section className="content-card card">
              <div className="content-header">
                <h2>Phase 2: Anomaly Detection</h2>
                <p>Review unusual current behavior and anomaly patterns for the selected location.</p>
              </div>
              <div className="analysis-grid">
                <div className="detail-card">
                  <span>Total readings</span>
                  <strong>{locationData.length}</strong>
                </div>
                <div className="detail-card">
                  <span>Anomaly rate</span>
                  <strong>{((anomalies.length / locationData.length) * 100).toFixed(1)}%</strong>
                </div>
              </div>
              <div className="chart-panel">
                <LineChart data={locationData.slice(-50)} />
              </div>
              <div className="alerts-panel">
                {anomalies.length === 0 ? (
                  <div className="alert-banner success">Current flow is stable at this location.</div>
                ) : (
                  <>
                    <div className="alert-banner danger">{anomalies.length} anomaly event(s) detected at {selectedLocation}.</div>
                    <table>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>Current</th>
                          <th>Status</th>
                          <th>Message</th>
                        </tr>
                      </thead>
                      <tbody>
                        {anomalies.slice(-12).map((row) => (
                          <tr key={row.id}>
                            <td>{formatTime(row.time)}</td>
                            <td>{row.current.toFixed(3)}</td>
                            <td>{row.anomaly_type}</td>
                            <td>{row.alert_message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </div>
            </section>
          )}

          {page === 'Alerts & Recommendations' && (
            <section className="content-card card">
              <div className="content-header">
                <h2>Phase 3: Alerts & Recommendations</h2>
                <p>See the latest alert details and recommended safety actions for the selected location.</p>
              </div>
              {anomalies.length === 0 ? (
                <div className="alert-banner success">No alert is active for this location. All readings are within safe limits.</div>
              ) : (
                <div className="recommendation-grid">
                  {anomalies.slice(-1).map((alert) => (
                    <div key={alert.id} className="recommendation-card">
                      <h3>Latest alert</h3>
                      <p><strong>Location:</strong> {alert.location}</p>
                      <p><strong>Status:</strong> {alert.anomaly_type}</p>
                      <p><strong>Current:</strong> {alert.current.toFixed(3)} A</p>
                      <p><strong>Message:</strong> {alert.alert_message}</p>
                      <div className="actions-list">
                        {alert.anomaly_type === 'Over-current' ? (
                          <>
                            <p>- Reduce the circuit load immediately.</p>
                            <p>- Unplug or redistribute high-power appliances.</p>
                            <p>- Inspect wiring for overheating.</p>
                          </>
                        ) : (
                          <>
                            <p>- Investigate leakage paths.</p>
                            <p>- Check insulation, grounding, and moisture exposure.</p>
                            <p>- Contact a certified electrician if necessary.</p>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

import './App.css'

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">O</div>
          <span>ORVIA</span>
        </div>

        <nav className="navigation">
          <a href="#" className="nav-item active">
            Overview
          </a>

          <a href="#" className="nav-item">
            Pathways
          </a>

          <a href="#" className="nav-item">
            Monitor
          </a>

          <a href="#" className="nav-item">
            Scenarios
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
          System Active
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">TRANSPLANT OPERATIONS</p>
            <h1>Overview</h1>
          </div>

          <div className="live-status">
            <span className="status-dot"></span>
            LIVE
          </div>
        </header>

        <section className="organ-card">
          <div className="organ-icon">♡</div>

          <div className="organ-info">
            <p className="card-label">ORGAN STATUS</p>
            <h2>Kidney <span>#K174</span></h2>
            <p>Available for simulated allocation</p>
          </div>

          <div className="time-block">
            <p className="card-label">TIME REMAINING</p>
            <strong>06:32:14</strong>
            <span>Simulated window</span>
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="card-label">CURRENT PLAN</p>
              <h2>Transplant Pathway</h2>
            </div>

            <span className="feasible-badge">
              <span className="status-dot"></span>
              FEASIBLE
            </span>
          </div>

          <div className="pathway">
            <div className="pathway-node">
              <div className="node-icon">♡</div>
              <strong>Organ</strong>
              <span>Kidney #K174</span>
            </div>

            <div className="pathway-line"></div>

            <div className="pathway-node">
              <div className="node-icon">→</div>
              <strong>Transport</strong>
              <span>Route A</span>
            </div>

            <div className="pathway-line"></div>

            <div className="pathway-node">
              <div className="node-icon">+</div>
              <strong>Hospital</strong>
              <span>Hospital A</span>
            </div>

            <div className="pathway-line"></div>

            <div className="pathway-node">
              <div className="node-icon">♙</div>
              <strong>Recipient</strong>
              <span>Patient A</span>
            </div>
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel">
            <div className="section-heading">
              <div>
                <p className="card-label">MONITORING</p>
                <h2>System Status</h2>
              </div>
            </div>

            <div className="status-list">
              <div className="status-row">
                <span>Transport</span>
                <strong className="healthy">Operational</strong>
              </div>

              <div className="status-row">
                <span>Hospital capacity</span>
                <strong className="healthy">Available</strong>
              </div>

              <div className="status-row">
                <span>Operating room</span>
                <strong className="healthy">Available</strong>
              </div>

              <div className="status-row">
                <span>Time margin</span>
                <strong className="healthy">Healthy</strong>
              </div>
            </div>
          </div>

          <div className="action-panel">
            <p className="card-label">SIMULATION</p>
            <h2>Test the pathway</h2>
            <p>
              Simulate a disruption and see how ORVIA responds.
            </p>

            <button className="break-button">
              Break the Plan
              <span>→</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App

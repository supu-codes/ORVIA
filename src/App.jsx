import { useState } from 'react'
import './App.css'

function App() {
  const [scenarioBroken, setScenarioBroken] = useState(false)

  const toggleScenario = () => {
    setScenarioBroken(!scenarioBroken)
  }

  return (
    <div className="app">

      {/* SIDEBAR */}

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


      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* HEADER */}

        <header className="topbar">

          <div>

            <p className="eyebrow">
              TRANSPLANT OPERATIONS
            </p>

            <h1>
              Overview
            </h1>

          </div>

          <div className="live-status">

            <span className="status-dot"></span>

            LIVE

          </div>

        </header>


        {/* ORGAN STATUS */}

        <section className="organ-card">

          <div className="organ-icon">
            ♡
          </div>

          <div className="organ-info">

            <p className="card-label">
              ORGAN STATUS
            </p>

            <h2>
              Kidney <span>#K174</span>
            </h2>

            <p>
              Available for simulated allocation
            </p>

          </div>

          <div className="time-block">

            <p className="card-label">
              TIME REMAINING
            </p>

            <strong>
              06:32:14
            </strong>

            <span>
              Simulated window
            </span>

          </div>

        </section>


        {/* PATHWAY */}

        <section className="section">

          <div className="section-heading">

            <div>

              <p className="card-label">
                CURRENT PLAN
              </p>

              <h2>
                Transplant Pathway
              </h2>

            </div>

            <span
              className={`feasible-badge ${
                scenarioBroken ? 'risk' : ''
              }`}
            >

              <span className="status-dot"></span>

              {scenarioBroken
                ? 'PATHWAY AT RISK'
                : 'FEASIBLE'}

            </span>

          </div>


          <div className="pathway">

            <div className="pathway-node">

              <div className="node-icon">
                ♡
              </div>

              <strong>
                Organ
              </strong>

              <span>
                Kidney #K174
              </span>

            </div>


            <div className="pathway-line"></div>


            <div
              className={`pathway-node ${
                scenarioBroken ? 'node-risk' : ''
              }`}
            >

              <div className="node-icon">
                {scenarioBroken ? '⚠' : '→'}
              </div>

              <strong>
                Transport
              </strong>

              <span>
                {scenarioBroken
                  ? 'Disrupted'
                  : 'Route A'}
              </span>

            </div>


            <div className="pathway-line"></div>


            <div className="pathway-node">

              <div className="node-icon">
                +
              </div>

              <strong>
                Hospital
              </strong>

              <span>
                Hospital A
              </span>

            </div>


            <div className="pathway-line"></div>


            <div className="pathway-node">

              <div className="node-icon">
                ♙
              </div>

              <strong>
                Recipient
              </strong>

              <span>
                Patient A
              </span>

            </div>

          </div>

        </section>


        {/* DISRUPTION ANALYSIS */}

        {scenarioBroken && (

          <section className="analysis-card">

            <div className="analysis-header">

              <div>

                <p className="card-label">
                  ORVIA ANALYSIS
                </p>

                <h2>
                  Bottleneck Detected
                </h2>

              </div>

              <span className="risk-label">
                HIGH PRIORITY
              </span>

            </div>


            <div className="analysis-grid">

              <div className="analysis-item">

                <span className="analysis-icon">
                  ⚠
                </span>

                <div>

                  <strong>
                    Transport disruption
                  </strong>

                  <p>
                    Current transport route is unavailable.
                    The original pathway can no longer be
                    completed within the simulated time window.
                  </p>

                </div>

              </div>


              <div className="analysis-item">

                <span className="analysis-icon">
                  ↻
                </span>

                <div>

                  <strong>
                    Alternative identified
                  </strong>

                  <p>
                    ORVIA has identified another transport
                    option that preserves the remaining
                    pathway.
                  </p>

                </div>

              </div>

            </div>


            {/* ALTERNATIVE */}

            <div className="alternative">

              <div>

                <p className="card-label">
                  PROPOSED ALTERNATIVE
                </p>

                <div className="alternative-path">

                  <span>
                    ♡ Organ
                  </span>

                  <span>→</span>

                  <span className="highlight">
                    🚑 Route B
                  </span>

                  <span>→</span>

                  <span>
                    + Hospital A
                  </span>

                  <span>→</span>

                  <span>
                    ♙ Patient A
                  </span>

                </div>

              </div>


              <div className="alternative-status">

                <span className="status-dot"></span>

                Pathway preserved

              </div>

            </div>

          </section>

        )}


        {/* BOTTOM GRID */}

        <section className="bottom-grid">


          {/* SYSTEM STATUS */}

          <div className="panel">

            <div className="section-heading">

              <div>

                <p className="card-label">
                  MONITORING
                </p>

                <h2>
                  System Status
                </h2>

              </div>

            </div>


            <div className="status-list">

              <div className="status-row">

                <span>
                  Transport
                </span>

                <strong
                  className={
                    scenarioBroken
                      ? 'danger'
                      : 'healthy'
                  }
                >

                  {scenarioBroken
                    ? 'Disrupted'
                    : 'Operational'}

                </strong>

              </div>


              <div className="status-row">

                <span>
                  Hospital capacity
                </span>

                <strong className="healthy">
                  Available
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Operating room
                </span>

                <strong className="healthy">
                  Available
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Time margin
                </span>

                <strong
                  className={
                    scenarioBroken
                      ? 'danger'
                      : 'healthy'
                  }
                >

                  {scenarioBroken
                    ? 'Reduced'
                    : 'Healthy'}

                </strong>

              </div>

            </div>

          </div>


          {/* SIMULATION PANEL */}

          <div className="action-panel">

            <p className="card-label">
              SIMULATION
            </p>

            <h2>
              Test the pathway
            </h2>

            <p>
              Introduce a disruption and see how ORVIA
              analyzes the situation and proposes an
              alternative.
            </p>


            {scenarioBroken && (

              <div className="warning-message">

                ⚠ Transport disruption detected.

                <br />

                Pathway requires reassessment.

              </div>

            )}


            <button
              className="break-button"
              onClick={toggleScenario}
            >

              {scenarioBroken
                ? 'Restore the Plan'
                : 'Break the Plan'}

              <span>
                →
              </span>

            </button>

          </div>

        </section>

      </main>

    </div>
  )
}

export default App
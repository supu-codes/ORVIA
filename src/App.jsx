
import { useState } from 'react'
import './App.css'

function App() {
  const [scenario, setScenario] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const runScenario = async (selectedScenario) => {
    setScenario(selectedScenario)
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://127.0.0.1:8000/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          scenario: selectedScenario,
        }),
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()

      setResult(data)
    } catch (err) {
      console.error(err)
      setError(
        'Unable to connect to the ORVIA optimization engine. Make sure the backend is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  const restorePlan = () => {
    setScenario(null)
    setResult(null)
    setError('')
  }

  const scenarioLabels = {
    transport: '🚑 Transport',
    hospital: '🏥 Hospital',
    operating_room: '⚕️ Operating Room',
    delay: '⏱ Delay',
  }

  const isBroken = Boolean(result)

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">
          <div className="logo-mark">O</div>
          <span>ORVIA</span>
        </div>

        <nav className="navigation">
          <a href="#overview" className="nav-item active">
            Overview
          </a>

          <a href="#pathway" className="nav-item">
            Pathways
          </a>

          <a href="#monitor" className="nav-item">
            Monitor
          </a>

          <a href="#scenarios" className="nav-item">
            Scenarios
          </a>
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot"></span>
          System Active
        </div>

      </aside>


      {/* MAIN */}

      <main className="main-content">

        {/* HEADER */}

        <header className="topbar" id="overview">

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
              {result?.organ?.type || 'Kidney'}{' '}
              <span>#{result?.organ?.id || 'K174'}</span>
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


        {/* CURRENT PATHWAY */}

        <section className="section" id="pathway">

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
                isBroken ? 'risk' : ''
              }`}
            >

              <span className="status-dot"></span>

              {isBroken
                ? 'PATHWAY REASSESSED'
                : 'FEASIBLE'}

            </span>

          </div>


          <div className="pathway">

            {/* ORGAN */}

            <div className="pathway-node">

              <div className="node-icon">
                ♡
              </div>

              <strong>
                Organ
              </strong>

              <span>
                {result?.organ?.type || 'Kidney'} #
                {result?.organ?.id || 'K174'}
              </span>

            </div>


            <div className="pathway-line"></div>


            {/* TRANSPORT */}

            <div
              className={`pathway-node ${
                scenario === 'transport' ? 'node-risk' : ''
              }`}
            >

              <div className="node-icon">
                {scenario === 'transport' ? '⚠' : '→'}
              </div>

              <strong>
                Transport
              </strong>

              <span>
                {result?.recommended_route ||
                  'Route A'}
              </span>

            </div>


            <div className="pathway-line"></div>


            {/* HOSPITAL */}

            <div className="pathway-node">

              <div className="node-icon">
                +
              </div>

              <strong>
                Hospital
              </strong>

              <span>
                {result?.destination || 'Hospital A'}
              </span>

            </div>


            <div className="pathway-line"></div>


            {/* RECIPIENT */}

            <div className="pathway-node">

              <div className="node-icon">
                ♙
              </div>

              <strong>
                Recipient
              </strong>

              <span>
                {result?.recipient?.id || 'PATIENT-A'}
              </span>

            </div>

          </div>

        </section>


        {/* BACKEND RESULT */}

        {result && (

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
                {result.scenario?.toUpperCase()}
              </span>

            </div>


            <div className="analysis-grid">

              <div className="analysis-item">

                <span className="analysis-icon">
                  ⚠
                </span>

                <div>

                  <strong>
                    {result.bottleneck?.join(', ') ||
                      'System bottleneck'}
                  </strong>

                  <p>
                    {result.message}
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
                    ORVIA evaluated the remaining feasible
                    pathways and selected the best available
                    alternative.
                  </p>

                </div>

              </div>

            </div>


            {/* SELECTED PATHWAY */}

            <div className="alternative">

              <div>

                <p className="card-label">
                  SELECTED PATHWAY
                </p>

                <div className="alternative-path">

                  <span>
                    ♡ Organ
                  </span>

                  <span>→</span>

                  <span className="highlight">
                    🚑 {result.recommended_route}
                  </span>

                  <span>→</span>

                  <span>
                    + {result.destination}
                  </span>

                  <span>→</span>

                  <span>
                    ♙ {result.recipient?.id}
                  </span>

                </div>

              </div>


              <div className="alternative-status">

                <span className="status-dot"></span>

                Pathway preserved

              </div>

            </div>


            {/* DECISION DETAILS */}

            <div className="decision-details">

              <div>
                <span>Travel time</span>
                <strong>
                  {result.travel_time} min
                </strong>
              </div>

              <div>
                <span>Risk score</span>
                <strong>
                  {result.risk_score}
                </strong>
              </div>

              <div>
                <span>Pathway score</span>
                <strong>
                  {result.pathway_score}
                </strong>
              </div>

            </div>


            {/* ALTERNATIVES */}

            {result.alternatives?.length > 0 && (

              <div className="alternatives-list">

                <p className="card-label">
                  PATHWAY OPTIONS
                </p>

                {result.alternatives.map((option, index) => (

                  <div
                    className="status-row"
                    key={`${option.route}-${index}`}
                  >

                    <span>
                      {option.route}
                    </span>

                    <strong
                      className={
                        option.status === 'selected'
                          ? 'healthy'
                          : option.status === 'unavailable'
                            ? 'danger'
                            : ''
                      }
                    >
                      {option.status}
                    </strong>

                  </div>

                ))}

              </div>

            )}

          </section>

        )}


        {/* MAP */}

        <section className="map-section">

          <div className="section-heading">

            <div>

              <p className="card-label">
                LIVE ROUTE
              </p>

              <h2>
                Pathway Map
              </h2>

            </div>

            <span className="map-status">
              ● {result?.recommended_route || 'Route A'}
            </span>

          </div>


          <div className="map-container">

            <div className="map-overlay">

              <p className="card-label">
                ACTIVE PATHWAY
              </p>

              <strong>
                {result?.recommended_route || 'Route A'}
              </strong>

              <span>
                {result?.travel_time || 36} min
              </span>

            </div>

            <div className="orvia-map">
              {/* Existing Leaflet map component goes here */}
            </div>

          </div>

        </section>


        {/* BOTTOM GRID */}

        <section className="bottom-grid" id="monitor">


          {/* MONITORING */}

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
                    scenario === 'transport'
                      ? 'danger'
                      : 'healthy'
                  }
                >
                  {scenario === 'transport'
                    ? 'Disrupted'
                    : 'Operational'}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Hospital capacity
                </span>

                <strong
                  className={
                    scenario === 'hospital'
                      ? 'danger'
                      : 'healthy'
                  }
                >
                  {scenario === 'hospital'
                    ? 'Unavailable'
                    : 'Available'}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Operating room
                </span>

                <strong
                  className={
                    scenario === 'operating_room'
                      ? 'danger'
                      : 'healthy'
                  }
                >
                  {scenario === 'operating_room'
                    ? 'Unavailable'
                    : 'Available'}
                </strong>

              </div>


              <div className="status-row">

                <span>
                  Time margin
                </span>

                <strong
                  className={
                    scenario === 'delay'
                      ? 'danger'
                      : 'healthy'
                  }
                >
                  {scenario === 'delay'
                    ? 'Reduced'
                    : 'Healthy'}
                </strong>

              </div>

            </div>

          </div>


          {/* SCENARIO LAB */}

          <div
            className="action-panel"
            id="scenarios"
          >

            <p className="card-label">
              SCENARIO LAB
            </p>

            <h2>
              Test the pathway
            </h2>

            <p>
              Introduce a disruption and let ORVIA
              reassess the pathway and identify a
              feasible alternative.
            </p>


            <div className="scenario-buttons">

              <button
                onClick={() => runScenario('transport')}
                disabled={loading}
              >
                🚑 Transport
              </button>

              <button
                onClick={() => runScenario('hospital')}
                disabled={loading}
              >
                🏥 Hospital
              </button>

              <button
                onClick={() => runScenario('operating_room')}
                disabled={loading}
              >
                ⚕️ Operating Room
              </button>

              <button
                onClick={() => runScenario('delay')}
                disabled={loading}
              >
                ⏱ Delay
              </button>

            </div>


            {loading && (

              <div className="simulation-loading">
                <span className="status-dot"></span>
                ORVIA optimization engine analyzing...
              </div>

            )}


            {error && (

              <div className="warning-message">
                ⚠ {error}
              </div>

            )}


            {result && !loading && (

              <button
                className="break-button"
                onClick={restorePlan}
              >
                Restore the Plan
                <span>→</span>
              </button>

            )}

          </div>

        </section>

      </main>

    </div>
  )
}

export default App

